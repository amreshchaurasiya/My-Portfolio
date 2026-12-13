import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import {
  claimFirstAdminPasscode,
  getAdminAuthStatus,
  getAdminDiscoveryPayload,
  getPublicDiscoverySummary,
  getPublicProjectsPayload,
  updateRepoApproval,
  verifyAdminPasscode,
  type ValidCategory,
} from './server/githubDiscovery.ts';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Ephemeral HMAC signing key (in-memory fallback if SESSION_SECRET is unset)
const SESSION_SECRET =
  (process.env.SESSION_SECRET || '').trim() || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 8 * 60 * 60 * 1000;

const VALID_CATEGORIES = new Set<ValidCategory>([
  'fullstack',
  'web',
  'ecommerce',
  'ai-ml',
  'cybersecurity',
  'python-django',
  'academic',
]);

// Simple sliding-window rate limiter for admin auth endpoints
const authAttempts = new Map<string, { count: number; resetAt: number }>();

function checkAuthRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = authAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    authAttempts.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return true;
  }
  if (entry.count >= 12) return false;
  entry.count++;
  return true;
}

function issueSessionToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      iat: Date.now(),
      exp: Date.now() + TOKEN_TTL_MS,
      nonce: crypto.randomBytes(12).toString('hex'),
    }),
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token?: string): boolean {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function extractBearer(req: Request): string | undefined {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return undefined;
  return auth.slice(7).trim();
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearer(req);
  if (!verifySessionToken(token)) {
    res.status(401).json({ error: 'Authentication required for Repository Studio.' });
    return;
  }
  next();
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Public API routes (strictly sanitized — no private repo URLs or unapproved private data)
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/projects', async (_req, res) => {
    try {
      const projects = await getPublicProjectsPayload(false);
      res.json({ projects });
    } catch {
      res.status(500).json({ error: 'Failed to load public project catalogue.' });
    }
  });

  app.get('/api/discovery-summary', async (_req, res) => {
    try {
      const summary = await getPublicDiscoverySummary();
      res.json(summary);
    } catch {
      res.status(500).json({ error: 'Failed to load discovery summary.' });
    }
  });

  // Admin auth status & first-run claim / login
  app.get('/api/admin/status', (req, res) => {
    const status = getAdminAuthStatus();
    const authenticated = verifySessionToken(extractBearer(req));
    res.json({
      hasEnvPasscode: status.hasEnvPasscode,
      hasClaimedPasscode: status.hasClaimedPasscode,
      needsFirstRunSetup: !status.hasEnvPasscode && !status.hasClaimedPasscode,
      hasGithubToken: status.hasGithubToken,
      authenticated,
    });
  });

  app.post('/api/admin/claim', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkAuthRateLimit(ip)) {
      res.status(429).json({ error: 'Too many attempts. Please wait a few minutes.' });
      return;
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 6 || passcode.length > 128) {
      res.status(400).json({ error: 'Passcode must be between 6 and 128 characters.' });
      return;
    }

    const claimed = claimFirstAdminPasscode(passcode);
    if (!claimed) {
      res.status(409).json({
        error: 'Admin passcode is already configured. Please sign in instead.',
      });
      return;
    }

    const token = issueSessionToken();
    res.json({ token, authenticated: true });
  });

  app.post('/api/admin/login', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkAuthRateLimit(ip)) {
      res.status(429).json({ error: 'Too many sign-in attempts. Try again later.' });
      return;
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
    if (!passcode || passcode.length > 128) {
      res.status(400).json({ error: 'Valid passcode is required.' });
      return;
    }

    if (!verifyAdminPasscode(passcode)) {
      res.status(401).json({ error: 'Invalid Repository Studio passcode.' });
      return;
    }

    const token = issueSessionToken();
    res.json({ token, authenticated: true });
  });

  // Protected Repository Studio endpoints
  app.get('/api/admin/discovery', requireAdmin, async (_req, res) => {
    try {
      const payload = await getAdminDiscoveryPayload(false);
      res.json(payload);
    } catch {
      res.status(500).json({ error: 'Failed to inspect GitHub discovery state.' });
    }
  });

  app.post('/api/admin/discovery/refresh', requireAdmin, async (_req, res) => {
    try {
      const payload = await getAdminDiscoveryPayload(true);
      res.json(payload);
    } catch {
      res.status(500).json({ error: 'GitHub refresh failed.' });
    }
  });

  app.put('/api/admin/projects/:slug/approval', requireAdmin, async (req, res) => {
    const slug = String(req.params.slug || '').trim();
    if (!slug || !/^[A-Za-z0-9._-]+$/.test(slug)) {
      res.status(400).json({ error: 'Invalid repository identifier.' });
      return;
    }

    const body = req.body ?? {};
    const category =
      typeof body.category === 'string' && VALID_CATEGORIES.has(body.category as ValidCategory)
        ? (body.category as ValidCategory)
        : undefined;

    const approval = updateRepoApproval(slug, {
      approved: typeof body.approved === 'boolean' ? body.approved : undefined,
      publicTitle: typeof body.publicTitle === 'string' ? body.publicTitle : undefined,
      publicDescription:
        typeof body.publicDescription === 'string' ? body.publicDescription : undefined,
      category,
      liveUrl: typeof body.liveUrl === 'string' ? body.liveUrl : undefined,
      featured: typeof body.featured === 'boolean' ? body.featured : undefined,
    });

    const payload = await getAdminDiscoveryPayload(false);
    res.json({ approval, ...payload });
  });

  // Vite dev middlewares or static production build serving
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Production build missing. Run npm run build.');
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
