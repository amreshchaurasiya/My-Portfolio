import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  PROJECTS,
  PROJECT_MEDIA_BY_SLUG,
  REQUIRED_REPOSITORIES,
  isMajorProject,
  sortProjectsWithMajorPriority,
  type DiscoverySummary,
  type ProjectCategory,
  type ProjectItem,
} from '../src/data/portfolioData.ts';

export type ValidCategory = Exclude<ProjectCategory, 'all'>;

export interface RawDiscoveredRepo {
  slug: string;
  fullName: string;
  owner: string;
  isPrivate: boolean;
  description: string;
  languages: string[];
  topics: string[];
  homepageUrl?: string;
  htmlUrl: string;
  updatedAt: string;
  readmeSummary?: string;
}

export interface RepoApprovalRecord {
  approved: boolean;
  publicTitle?: string;
  publicDescription?: string;
  category?: ValidCategory;
  categories?: ValidCategory[];
  liveUrl?: string;
  featured?: boolean;
  updatedAt: string;
}

interface StudioStoreFile {
  claimedPasswordHash?: string;
  approvals: Record<string, RepoApprovalRecord>;
}

export interface AdminRepoRow {
  slug: string;
  inRequiredList: boolean;
  discoveryStatus: 'public' | 'private' | 'missing';
  owner?: string;
  fullName?: string;
  languages: string[];
  updatedAt?: string;
  rawDescription?: string;
  homepageUrl?: string;
  publicUrl?: string;
  displayedPublicly: boolean;
  pendingApproval: boolean;
  approval: RepoApprovalRecord;
}

const TARGET_OWNERS = ['amreshchaurasiya', 'amreshchaurasiyatechedu'] as const;
const STORE_DIR = path.resolve(process.cwd(), '.studio-data');
const STORE_FILE = path.join(STORE_DIR, 'store.json');
const CACHE_TTL_MS = 10 * 60 * 1000;

let cachedDiscovery: {
  fetchedAt: number;
  bySlug: Map<string, RawDiscoveredRepo>;
  hasToken: boolean;
} | null = null;

function sanitizeHttpUrl(raw?: string | null): string | undefined {
  if (!raw || typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return undefined;
    }
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host === '::1' ||
      host.startsWith('169.254.') ||
      host.startsWith('10.') ||
      host.startsWith('192.168.')
    ) {
      return undefined;
    }
    return trimmed;
  } catch {
    return undefined;
  }
}

function defaultSeededApprovals(): Record<string, RepoApprovalRecord> {
  const now = new Date().toISOString();
  const seeded: Record<string, RepoApprovalRecord> = {};
  for (const proj of PROJECTS) {
    if (
      proj.repoSlug &&
      proj.visibility === 'private' &&
      proj.statusLabel !== 'Pending GitHub Verification'
    ) {
      seeded[proj.repoSlug.toLowerCase()] = {
        approved: true,
        publicTitle: proj.title,
        publicDescription: proj.shortDescription,
        category: proj.category,
        categories: proj.categories ?? [proj.category],
        liveUrl: proj.liveUrl,
        featured: Boolean(proj.featured),
        updatedAt: now,
      };
    }
  }
  return seeded;
}

function readStore(): StudioStoreFile {
  try {
    if (fs.existsSync(STORE_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(STORE_FILE, 'utf8')) as StudioStoreFile;
      return {
        claimedPasswordHash: parsed.claimedPasswordHash,
        approvals: {
          ...defaultSeededApprovals(),
          ...(parsed.approvals ?? {}),
        },
      };
    }
  } catch {
    // Fallback to clean seeded defaults if unreadable
  }
  return { approvals: defaultSeededApprovals() };
}

function writeStore(next: StudioStoreFile): void {
  fs.mkdirSync(STORE_DIR, { recursive: true });
  fs.writeFileSync(STORE_FILE, JSON.stringify(next, null, 2), 'utf8');
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyScryptHash(password: string, stored: string): boolean {
  const [salt, expectedHex] = stored.split(':');
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function getAdminAuthStatus(): {
  hasEnvPasscode: boolean;
  hasClaimedPasscode: boolean;
  hasGithubToken: boolean;
} {
  const envPass = (process.env.ADMIN_PASSWORD || '').trim();
  const store = readStore();
  return {
    hasEnvPasscode: envPass.length > 0,
    hasClaimedPasscode: Boolean(store.claimedPasswordHash),
    hasGithubToken: Boolean((process.env.GITHUB_TOKEN || '').trim()),
  };
}

export function claimFirstAdminPasscode(password: string): boolean {
  const envPass = (process.env.ADMIN_PASSWORD || '').trim();
  if (envPass.length > 0) return false;
  const store = readStore();
  if (store.claimedPasswordHash) return false;
  store.claimedPasswordHash = hashPassword(password);
  writeStore(store);
  return true;
}

export function verifyAdminPasscode(password: string): boolean {
  const envPass = (process.env.ADMIN_PASSWORD || '').trim();
  if (envPass.length > 0) {
    const a = crypto.createHash('sha256').update(password).digest();
    const b = crypto.createHash('sha256').update(envPass).digest();
    return crypto.timingSafeEqual(a, b);
  }
  const store = readStore();
  if (!store.claimedPasswordHash) return false;
  return verifyScryptHash(password, store.claimedPasswordHash);
}

function getGithubHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    'User-Agent': 'amresh-portfolio-discovery',
    Accept: 'application/vnd.github+json',
  };
  const token = (process.env.GITHUB_TOKEN || '').trim();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function fetchPaginatedGithubList(urlBase: string, headers: Record<string, string>): Promise<any[]> {
  const all: any[] = [];
  for (let page = 1; page <= 10; page++) {
    const sep = urlBase.includes('?') ? '&' : '?';
    const res = await fetch(`${urlBase}${sep}per_page=100&page=${page}`, {
      headers,
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) break;
    const batch = (await res.json()) as any[];
    if (!Array.isArray(batch) || batch.length === 0) break;
    all.push(...batch);
    if (batch.length < 100) break;
  }
  return all;
}

function inferCategoriesFromRepo(repo: {
  slug: string;
  description: string;
  languages: string[];
  topics: string[];
  readmeSummary?: string;
}): { primary: ValidCategory; all: ValidCategory[]; label: string } {
  const haystack = `${repo.slug} ${repo.description} ${repo.languages.join(' ')} ${repo.topics.join(' ')} ${repo.readmeSummary ?? ''}`.toLowerCase();
  const langsLower = repo.languages.map((l) => l.toLowerCase());
  const cats = new Set<ValidCategory>();

  if (
    haystack.includes('ecommerce') ||
    haystack.includes('e-commerce') ||
    haystack.includes('clothing') ||
    haystack.includes('menswear') ||
    haystack.includes('storefront') ||
    haystack.includes('shop')
  ) {
    cats.add('ecommerce');
  }
  if (
    haystack.includes('security') ||
    haystack.includes('securescope') ||
    haystack.includes('cyber') ||
    haystack.includes('vulnerability') ||
    haystack.includes('scanner')
  ) {
    cats.add('cybersecurity');
  }
  if (
    haystack.includes('ai') ||
    haystack.includes('machine learning') ||
    haystack.includes('genkit') ||
    haystack.includes('whisper') ||
    haystack.includes('facetrack') ||
    haystack.includes('face') ||
    haystack.includes('nlp') ||
    haystack.includes('truthlens')
  ) {
    cats.add('ai-ml');
  }
  if (
    langsLower.includes('python') ||
    haystack.includes('django') ||
    haystack.includes('flask') ||
    haystack.includes('fastapi') ||
    haystack.includes('pyconnect') ||
    haystack.includes('python-mastery')
  ) {
    cats.add('python-django');
  }
  if (
    haystack.includes('student') ||
    haystack.includes('edusphere') ||
    haystack.includes('management system') ||
    haystack.includes('school erp') ||
    haystack.includes('learning platform')
  ) {
    cats.add('academic');
  }
  if (
    haystack.includes('express') ||
    haystack.includes('mongodb') ||
    haystack.includes('supabase') ||
    haystack.includes('postgresql') ||
    haystack.includes('mysql') ||
    haystack.includes('next.js') ||
    haystack.includes('fastapi') ||
    haystack.includes('django') ||
    haystack.includes('flask')
  ) {
    cats.add('fullstack');
  }
  if (
    langsLower.includes('html') ||
    langsLower.includes('css') ||
    langsLower.includes('javascript') ||
    langsLower.includes('typescript') ||
    haystack.includes('react') ||
    haystack.includes('portfolio') ||
    haystack.includes('plumbing') ||
    haystack.includes('calculator')
  ) {
    cats.add('web');
  }

  if (cats.size === 0) cats.add('web');

  const priority: ValidCategory[] = [
    'cybersecurity',
    'ai-ml',
    'ecommerce',
    'python-django',
    'academic',
    'fullstack',
    'web',
  ];
  const primary = priority.find((c) => cats.has(c)) ?? 'web';
  const labelMap: Record<ValidCategory, string> = {
    fullstack: 'Full-Stack Development',
    web: 'Web Development',
    ecommerce: 'E-Commerce',
    'ai-ml': 'AI / Machine Learning',
    cybersecurity: 'Cybersecurity',
    'python-django': 'Python / Django',
    academic: 'Academic / Management Systems',
  };

  return { primary, all: Array.from(cats), label: labelMap[primary] };
}

function cleanReadmeExcerpt(rawMarkdown: string): string {
  const lines = rawMarkdown
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('#') && !l.startsWith('```'));
  return lines.slice(0, 3).join(' ').slice(0, 260);
}

async function enrichRepo(raw: any, headers: Record<string, string>): Promise<RawDiscoveredRepo> {
  const fullName: string = raw.full_name || `${raw.owner?.login}/${raw.name}`;
  let languages: string[] = raw.language ? [String(raw.language)] : [];
  let readmeSummary = '';

  try {
    const langRes = await fetch(`https://api.github.com/repos/${fullName}/languages`, {
      headers,
      signal: AbortSignal.timeout(5000),
    });
    if (langRes.ok) {
      const langMap = (await langRes.json()) as Record<string, number>;
      const keys = Object.keys(langMap);
      if (keys.length > 0) languages = keys;
    }
  } catch {
    // keep primary language fallback
  }

  try {
    const readmeRes = await fetch(`https://api.github.com/repos/${fullName}/readme`, {
      headers,
      signal: AbortSignal.timeout(5000),
    });
    if (readmeRes.ok) {
      const rj = (await readmeRes.json()) as { content?: string };
      if (rj.content) {
        const decoded = Buffer.from(rj.content, 'base64').toString('utf8');
        readmeSummary = cleanReadmeExcerpt(decoded);
      }
    }
  } catch {
    // ignore missing README
  }

  return {
    slug: String(raw.name),
    fullName,
    owner: String(raw.owner?.login || ''),
    isPrivate: Boolean(raw.private),
    description: String(raw.description || '').trim(),
    languages,
    topics: Array.isArray(raw.topics) ? raw.topics.map(String) : [],
    homepageUrl: sanitizeHttpUrl(raw.homepage),
    htmlUrl: sanitizeHttpUrl(raw.html_url) || `https://github.com/${fullName}`,
    updatedAt: String(raw.updated_at || ''),
    readmeSummary,
  };
}

export async function discoverGithubRepositories(forceRefresh = false): Promise<{
  bySlug: Map<string, RawDiscoveredRepo>;
  hasToken: boolean;
  fetchedAt: number;
}> {
  const token = (process.env.GITHUB_TOKEN || '').trim();
  const hasToken = token.length > 0;

  if (
    !forceRefresh &&
    cachedDiscovery &&
    cachedDiscovery.hasToken === hasToken &&
    Date.now() - cachedDiscovery.fetchedAt < CACHE_TTL_MS
  ) {
    return cachedDiscovery;
  }

  const headers = getGithubHeaders();
  const rawBySlug = new Map<string, any>();

  try {
    // 1. Authenticated user repos (paginated public + private) when GITHUB_TOKEN is available
    if (hasToken) {
      const authRepos = await fetchPaginatedGithubList(
        'https://api.github.com/user/repos?visibility=all&affiliation=owner,collaborator,organization_member&sort=updated',
        headers,
      );
      for (const r of authRepos) {
        if (r?.name) rawBySlug.set(String(r.name).toLowerCase(), r);
      }
    }

    // 2. Paginated public user endpoints for both amreshchaurasiya & amreshchaurasiyatechedu
    for (const owner of TARGET_OWNERS) {
      const pubRepos = await fetchPaginatedGithubList(
        `https://api.github.com/users/${owner}/repos?sort=updated`,
        headers,
      );
      for (const r of pubRepos) {
        if (r?.name && !rawBySlug.has(String(r.name).toLowerCase())) {
          rawBySlug.set(String(r.name).toLowerCase(), r);
        }
      }
    }

    // 3. Direct lookup for any required repository slug not yet discovered
    for (const slug of REQUIRED_REPOSITORIES) {
      if (rawBySlug.has(slug.toLowerCase())) continue;
      for (const owner of TARGET_OWNERS) {
        try {
          const res = await fetch(`https://api.github.com/repos/${owner}/${slug}`, {
            headers,
            signal: AbortSignal.timeout(5000),
          });
          if (res.ok) {
            const repoObj = await res.json();
            if (repoObj?.name) {
              rawBySlug.set(slug.toLowerCase(), repoObj);
              break;
            }
          }
        } catch {
          // ignore transient network errors on optional lookups
        }
      }
    }
  } catch {
    // Preserve graceful fallback snapshot below
  }

  const enrichedMap = new Map<string, RawDiscoveredRepo>();
  const curatedBySlug = new Map<string, ProjectItem>();
  for (const p of PROJECTS) {
    if (p.repoSlug) curatedBySlug.set(p.repoSlug.toLowerCase(), p);
  }

  await Promise.all(
    Array.from(rawBySlug.entries()).map(async ([lowerSlug, raw]) => {
      // Skip extra network calls if we already have curated public metadata + updated_at
      const curated = curatedBySlug.get(lowerSlug);
      if (curated && !raw.private && curated.discoverySource === 'github-api') {
        enrichedMap.set(lowerSlug, {
          slug: String(raw.name),
          fullName: String(raw.full_name),
          owner: String(raw.owner?.login || ''),
          isPrivate: Boolean(raw.private),
          description: curated.shortDescription,
          languages: curated.technologies,
          topics: [],
          homepageUrl: curated.liveUrl ?? sanitizeHttpUrl(raw.homepage),
          htmlUrl: sanitizeHttpUrl(raw.html_url) ?? curated.githubUrl ?? '',
          updatedAt: String(raw.updated_at || curated.updatedAt || ''),
        });
      } else {
        const enriched = await enrichRepo(raw, headers);
        enrichedMap.set(lowerSlug, enriched);
      }
    }),
  );

  // If GitHub API was completely unreachable/rate-limited, seed known verified public repos from snapshot
  if (enrichedMap.size === 0) {
    for (const p of PROJECTS) {
      if (p.repoSlug && p.visibility === 'public') {
        enrichedMap.set(p.repoSlug.toLowerCase(), {
          slug: p.repoSlug,
          fullName: `amreshchaurasiyatechedu/${p.repoSlug}`,
          owner: 'amreshchaurasiyatechedu',
          isPrivate: false,
          description: p.shortDescription,
          languages: p.technologies,
          topics: [],
          homepageUrl: p.liveUrl,
          htmlUrl: p.githubUrl || `https://github.com/amreshchaurasiyatechedu/${p.repoSlug}`,
          updatedAt: p.updatedAt || '',
        });
      }
    }
  }

  cachedDiscovery = {
    fetchedAt: Date.now(),
    bySlug: enrichedMap,
    hasToken,
  };
  return cachedDiscovery;
}

export async function getPublicProjectsPayload(forceRefresh = false): Promise<ProjectItem[]> {
  const { bySlug } = await discoverGithubRepositories(forceRefresh);
  const store = readStore();
  const result: ProjectItem[] = [];
  const seenSlugs = new Set<string>();

  // 1. Curated projects (preserving full architecture case studies, screenshots & verified builds)
  for (const base of PROJECTS) {
    const slugKey = base.repoSlug?.toLowerCase();
    const liveRepo = slugKey ? bySlug.get(slugKey) : undefined;
    const approval = slugKey ? store.approvals[slugKey] : undefined;
    const isPendingTemplate = base.statusLabel === 'Pending GitHub Verification';

    if (slugKey) seenSlugs.add(slugKey);

    // If liveRepo confirms private, NEVER leak private githubUrl or raw private README
    const isPrivate = liveRepo ? liveRepo.isPrivate : base.visibility === 'private';

    if (isPrivate) {
      if (approval && !approval.approved && !isMajorProject(base)) {
        continue;
      }

      const resolvedStatusLabel =
        isPendingTemplate
          ? approval?.approved
            ? 'Approved Private Project'
            : liveRepo
              ? 'Private Repo · Pending Studio Approval'
              : 'Pending GitHub Verification'
          : base.statusLabel;

      const resolvedTechnologies =
        isPendingTemplate && liveRepo && liveRepo.languages.length > 0
          ? liveRepo.languages
          : base.technologies;

      result.push({
        ...base,
        title: approval?.publicTitle || base.title,
        shortDescription: approval?.publicDescription || base.shortDescription,
        category: approval?.category || base.category,
        categories: approval?.categories || base.categories || [base.category],
        statusLabel: resolvedStatusLabel,
        discoverySource: liveRepo ? 'github-api' : base.discoverySource,
        technologies: resolvedTechnologies,
        featured: approval?.featured ?? base.featured,
        liveUrl: sanitizeHttpUrl(approval?.liveUrl) ?? base.liveUrl,
        updatedAt: liveRepo?.updatedAt ?? base.updatedAt,
        visibility: 'private',
        githubUrl: undefined,
        githubPrivateNote:
          base.githubPrivateNote || 'Private repository; source URL withheld for security.',
      });
    } else {
      result.push({
        ...base,
        statusLabel:
          isPendingTemplate && liveRepo
            ? liveRepo.homepageUrl
              ? 'Live Demo & Public Repo'
              : 'Public GitHub Repo'
            : base.statusLabel,
        discoverySource: liveRepo ? 'github-api' : base.discoverySource,
        shortDescription:
          isPendingTemplate && liveRepo?.description
            ? liveRepo.description
            : base.shortDescription,
        technologies:
          isPendingTemplate && liveRepo && liveRepo.languages.length > 0
            ? liveRepo.languages
            : base.technologies,
        updatedAt: liveRepo?.updatedAt ?? base.updatedAt,
        liveUrl: sanitizeHttpUrl(approval?.liveUrl) ?? base.liveUrl ?? liveRepo?.homepageUrl,
        githubUrl: liveRepo ? sanitizeHttpUrl(liveRepo.htmlUrl) : base.githubUrl,
        visibility: 'public',
      });
    }
  }

  // 2. Any newly discovered repositories from GitHub (public, OR private ONLY if explicitly approved!)
  for (const [slugKey, repo] of bySlug.entries()) {
    if (seenSlugs.has(slugKey)) continue;
    const approval = store.approvals[slugKey];

    if (repo.isPrivate && !approval?.approved) {
      continue;
    }

    const inferred = inferCategoriesFromRepo(repo);
    const categories = approval?.categories ?? inferred.all;
    const primaryCat = approval?.category ?? inferred.primary;
    const cleanTitle =
      approval?.publicTitle ||
      repo.slug
        .replace(/[-_]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());

    const safeDesc = repo.isPrivate
      ? approval?.publicDescription || 'Approved repository project built with verified stack.'
      : repo.description ||
        repo.readmeSummary ||
        `${cleanTitle} repository implemented with ${repo.languages.join(', ') || 'web technologies'}.`;

    const slugMedia = PROJECT_MEDIA_BY_SLUG[slugKey];

    result.push({
      id: `gh-${slugKey}`,
      repoSlug: repo.slug,
      title: cleanTitle,
      kicker: `${inferred.label}`,
      category: primaryCat,
      categories,
      categoryLabel: inferred.label,
      statusLabel: repo.isPrivate ? 'Approved Private Project' : 'Public GitHub Repo',
      featured: Boolean(approval?.featured),
      visibility: repo.isPrivate ? 'private' : 'public',
      discoverySource: 'github-api',
      updatedAt: repo.updatedAt,
      shortDescription: safeDesc,
      overview: safeDesc,
      mainFeatures: [
        `Primary stack: ${repo.languages.join(', ') || 'Verified repository source'}.`,
        ...(repo.homepageUrl || approval?.liveUrl ? ['Verified live deployment URL configured.'] : []),
      ],
      technologies: repo.languages.length > 0 ? repo.languages : ['GitHub Repository'],
      ...(slugMedia ?? {}),
      githubUrl: repo.isPrivate ? undefined : sanitizeHttpUrl(repo.htmlUrl),
      githubPrivateNote: repo.isPrivate
        ? 'Private repository; source URL withheld for security.'
        : undefined,
      liveUrl: repo.isPrivate
        ? sanitizeHttpUrl(approval?.liveUrl)
        : sanitizeHttpUrl(repo.homepageUrl ?? approval?.liveUrl),
    });
  }

  return sortProjectsWithMajorPriority(
    result.map((item) => ({
      ...item,
      featured: isMajorProject(item),
    })),
  );
}

export async function getPublicDiscoverySummary(): Promise<DiscoverySummary> {
  const { bySlug, hasToken, fetchedAt } = await discoverGithubRepositories(false);
  const publicProjects = await getPublicProjectsPayload(false);
  const store = readStore();

  let publicDiscovered = 0;
  let privateDiscovered = 0;
  let pendingApproval = 0;

  for (const [slugKey, repo] of bySlug.entries()) {
    if (repo.isPrivate) {
      privateDiscovered++;
      if (!store.approvals[slugKey]?.approved) {
        pendingApproval++;
      }
    } else {
      publicDiscovered++;
    }
  }

  const missingCount = REQUIRED_REPOSITORIES.filter(
    (s) => !bySlug.has(s.toLowerCase()),
  ).length;

  return {
    owner: 'amreshchaurasiya',
    hasGithubToken: hasToken,
    requiredTotal: REQUIRED_REPOSITORIES.length,
    totalDiscovered: bySlug.size,
    publicDiscovered,
    privateDiscovered,
    displayedPublicly: publicProjects.length,
    pendingApproval,
    missingOrInaccessibleCount: missingCount,
    // Public API intentionally withholds unapproved private repo names/slugs
    discoveredSlugs: [],
    missingSlugs: [],
    lastSyncedAt: new Date(fetchedAt).toISOString(),
  };
}

export async function getAdminDiscoveryPayload(forceRefresh = false): Promise<{
  summary: DiscoverySummary;
  rows: AdminRepoRow[];
}> {
  const { bySlug, hasToken, fetchedAt } = await discoverGithubRepositories(forceRefresh);
  const store = readStore();
  const publicProjects = await getPublicProjectsPayload(false);
  const publicSlugs = new Set(
    publicProjects.map((p) => p.repoSlug?.toLowerCase()).filter(Boolean) as string[],
  );

  const requiredSet = new Set(REQUIRED_REPOSITORIES.map((s) => s.toLowerCase()));
  const allSlugs = new Set<string>([
    ...REQUIRED_REPOSITORIES.map((s) => s.toLowerCase()),
    ...Array.from(bySlug.keys()),
  ]);

  const rows: AdminRepoRow[] = [];
  let publicDiscovered = 0;
  let privateDiscovered = 0;
  let pendingApproval = 0;
  const discoveredSlugs: string[] = [];
  const missingSlugs: string[] = [];

  for (const slugKey of allSlugs) {
    const canonicalSlug =
      REQUIRED_REPOSITORIES.find((s) => s.toLowerCase() === slugKey) ??
      bySlug.get(slugKey)?.slug ??
      slugKey;
    const repo = bySlug.get(slugKey);
    const curated = PROJECTS.find((p) => p.repoSlug?.toLowerCase() === slugKey);
    const approval: RepoApprovalRecord = store.approvals[slugKey] ?? {
      approved: Boolean(repo && !repo.isPrivate) || Boolean(curated && curated.visibility !== 'private'),
      publicTitle: curated?.title,
      publicDescription: curated?.shortDescription,
      category: curated?.category,
      categories: curated?.categories,
      liveUrl: curated?.liveUrl,
      featured: curated?.featured,
      updatedAt: repo?.updatedAt || new Date().toISOString(),
    };

    if (repo) {
      discoveredSlugs.push(canonicalSlug);
      if (repo.isPrivate) {
        privateDiscovered++;
        if (!store.approvals[slugKey]?.approved) pendingApproval++;
      } else {
        publicDiscovered++;
      }
    } else if (requiredSet.has(slugKey)) {
      missingSlugs.push(canonicalSlug);
    }

    rows.push({
      slug: canonicalSlug,
      inRequiredList: requiredSet.has(slugKey),
      discoveryStatus: !repo ? 'missing' : repo.isPrivate ? 'private' : 'public',
      owner: repo?.owner,
      fullName: repo?.fullName,
      languages: repo?.languages ?? curated?.technologies ?? [],
      updatedAt: repo?.updatedAt ?? curated?.updatedAt,
      rawDescription: repo?.description || repo?.readmeSummary || curated?.shortDescription,
      homepageUrl: repo?.homepageUrl ?? curated?.liveUrl,
      publicUrl: repo && !repo.isPrivate ? repo.htmlUrl : undefined,
      displayedPublicly: publicSlugs.has(slugKey),
      pendingApproval: Boolean(repo?.isPrivate && !store.approvals[slugKey]?.approved),
      approval,
    });
  }

  return {
    summary: {
      owner: 'amreshchaurasiya',
      hasGithubToken: hasToken,
      requiredTotal: REQUIRED_REPOSITORIES.length,
      totalDiscovered: bySlug.size,
      publicDiscovered,
      privateDiscovered,
      displayedPublicly: publicProjects.length,
      pendingApproval,
      missingOrInaccessibleCount: missingSlugs.length,
      discoveredSlugs,
      missingSlugs,
      lastSyncedAt: new Date(fetchedAt).toISOString(),
    },
    rows,
  };
}

export function updateRepoApproval(
  slug: string,
  patch: {
    approved?: boolean;
    publicTitle?: string;
    publicDescription?: string;
    category?: ValidCategory;
    liveUrl?: string;
    featured?: boolean;
  },
): RepoApprovalRecord {
  const key = slug.trim().toLowerCase();
  const store = readStore();
  const prev = store.approvals[key] ?? {
    approved: false,
    updatedAt: new Date().toISOString(),
  };

  const next: RepoApprovalRecord = {
    approved: typeof patch.approved === 'boolean' ? patch.approved : prev.approved,
    publicTitle:
      typeof patch.publicTitle === 'string'
        ? patch.publicTitle.trim().slice(0, 120)
        : prev.publicTitle,
    publicDescription:
      typeof patch.publicDescription === 'string'
        ? patch.publicDescription.trim().slice(0, 500)
        : prev.publicDescription,
    category: patch.category ?? prev.category,
    categories: patch.category ? [patch.category] : prev.categories,
    liveUrl:
      typeof patch.liveUrl === 'string'
        ? sanitizeHttpUrl(patch.liveUrl)
        : prev.liveUrl,
    featured: typeof patch.featured === 'boolean' ? patch.featured : prev.featured,
    updatedAt: new Date().toISOString(),
  };

  store.approvals[key] = next;
  writeStore(store);
  return next;
}
