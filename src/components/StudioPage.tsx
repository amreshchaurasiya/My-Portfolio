import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  RefreshCw,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import {
  DiscoverySummary,
  PROJECT_CATEGORY_TABS,
  ProjectCategory,
} from '../data/portfolioData';

interface AdminRepoRow {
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
  approval: {
    approved: boolean;
    publicTitle?: string;
    publicDescription?: string;
    category?: Exclude<ProjectCategory, 'all'>;
    liveUrl?: string;
    featured?: boolean;
    updatedAt: string;
  };
}

interface AdminStatus {
  hasEnvPasscode: boolean;
  hasClaimedPasscode: boolean;
  needsFirstRunSetup: boolean;
  hasGithubToken: boolean;
  authenticated: boolean;
}

interface StudioPageProps {
  onBackToPortfolio: () => void;
  onCatalogUpdated: () => void;
}

export function StudioPage({ onBackToPortfolio, onCatalogUpdated }: StudioPageProps) {
  // Token kept strictly in React state (never localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [status, setStatus] = useState<AdminStatus | null>(null);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [summary, setSummary] = useState<DiscoverySummary | null>(null);
  const [rows, setRows] = useState<AdminRepoRow[]>([]);
  const [loadingDiscovery, setLoadingDiscovery] = useState(false);
  const [savingSlug, setSavingSlug] = useState<string | null>(null);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editCategory, setEditCategory] = useState<Exclude<ProjectCategory, 'all'>>('fullstack');
  const [editLiveUrl, setEditLiveUrl] = useState('');
  const [editFeatured, setEditFeatured] = useState(false);
  const [studioNotice, setStudioNotice] = useState<string | null>(null);

  const fetchStatus = useCallback(async (authToken: string | null) => {
    try {
      const headers: Record<string, string> = {};
      if (authToken) headers.Authorization = `Bearer ${authToken}`;
      const res = await fetch('/api/admin/status', { headers });
      if (res.ok) {
        const data = (await res.json()) as AdminStatus;
        setStatus(data);
      }
    } catch {
      // ignore transient error
    }
  }, []);

  const loadDiscovery = useCallback(
    async (authToken: string, forceRefresh = false) => {
      setLoadingDiscovery(true);
      try {
        const res = await fetch(
          forceRefresh ? '/api/admin/discovery/refresh' : '/api/admin/discovery',
          {
            method: forceRefresh ? 'POST' : 'GET',
            headers: { Authorization: `Bearer ${authToken}` },
          },
        );
        if (res.status === 401) {
          setToken(null);
          return;
        }
        if (res.ok) {
          const data = (await res.json()) as { summary: DiscoverySummary; rows: AdminRepoRow[] };
          setSummary(data.summary);
          setRows(data.rows);
          if (forceRefresh) {
            setStudioNotice('GitHub discovery synced.');
            onCatalogUpdated();
          }
        }
      } finally {
        setLoadingDiscovery(false);
      }
    },
    [onCatalogUpdated],
  );

  useEffect(() => {
    fetchStatus(token);
  }, [fetchStatus, token]);

  useEffect(() => {
    if (token) {
      loadDiscovery(token, false);
    }
  }, [token, loadDiscovery]);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const endpoint = status?.needsFirstRunSetup ? '/api/admin/claim' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      setPasscodeInput('');
      setToken(data.token);
    } catch {
      setAuthError('Unable to reach server.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleToggleApproval = async (row: AdminRepoRow) => {
    if (!token) return;
    setSavingSlug(row.slug);
    try {
      const res = await fetch(`/api/admin/projects/${encodeURIComponent(row.slug)}/approval`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          approved: !row.approval.approved,
          publicTitle: row.approval.publicTitle || row.slug,
          publicDescription:
            row.approval.publicDescription ||
            row.rawDescription ||
            `Verified software project (${row.slug}).`,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { summary: DiscoverySummary; rows: AdminRepoRow[] };
        setSummary(data.summary);
        setRows(data.rows);
        onCatalogUpdated();
        setStudioNotice(
          !row.approval.approved
            ? `Approved ${row.slug} for public display.`
            : `Hid ${row.slug} from public catalog.`,
        );
      }
    } finally {
      setSavingSlug(null);
    }
  };

  const startEditing = (row: AdminRepoRow) => {
    setEditingSlug(row.slug);
    setEditTitle(row.approval.publicTitle || row.slug);
    setEditDesc(row.approval.publicDescription || row.rawDescription || '');
    setEditCategory(row.approval.category || 'fullstack');
    setEditLiveUrl(row.approval.liveUrl || row.homepageUrl || '');
    setEditFeatured(Boolean(row.approval.featured));
  };

  const saveEdit = async (slug: string) => {
    if (!token) return;
    setSavingSlug(slug);
    try {
      const res = await fetch(`/api/admin/projects/${encodeURIComponent(slug)}/approval`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          approved: true,
          publicTitle: editTitle,
          publicDescription: editDesc,
          category: editCategory,
          liveUrl: editLiveUrl.trim(),
          featured: editFeatured,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { summary: DiscoverySummary; rows: AdminRepoRow[] };
        setSummary(data.summary);
        setRows(data.rows);
        setEditingSlug(null);
        onCatalogUpdated();
        setStudioNotice(`Updated public-safe metadata for ${slug}.`);
      }
    } finally {
      setSavingSlug(null);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <header className="sticky top-0 z-40 liquid-glass-nav liquid-glass-nav--scrolled">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackToPortfolio}
              className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent-text)] hover:text-[var(--accent-text)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Portfolio</span>
            </button>
            <h1 className="text-base sm:text-lg font-bold truncate">
              Repository Studio
            </h1>
          </div>

          {token && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => loadDiscovery(token, true)}
                disabled={loadingDiscovery}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-[var(--accent-solid)] hover:bg-[var(--accent-solid-hover)] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingDiscovery ? 'animate-spin' : ''}`} />
                <span>Sync GitHub</span>
              </button>
              <button
                type="button"
                onClick={() => setToken(null)}
                className="px-3 py-2 text-xs font-medium rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent-gold-text)] hover:text-[var(--accent-gold-text)] transition-colors cursor-pointer"
              >
                Lock
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-[1200px] mx-auto px-5 sm:px-6 py-10">
        {!token ? (
          <div className="max-w-md mx-auto mt-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[var(--accent-text)]/15 text-[var(--accent-text)]">
                <KeyRound className="w-5 h-5" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-[var(--text-primary)]">
                  {status?.needsFirstRunSetup
                    ? 'Initialize Studio Passcode'
                    : 'Sign In to Repository Studio'}
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  {status?.needsFirstRunSetup
                    ? 'Set your first-run admin passcode to manage GitHub discovery and private repo approvals.'
                    : 'Verify your admin passcode to inspect all repositories and private repo approvals.'}
                </p>
              </div>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="studio-passcode"
                  className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                >
                  Admin Passcode
                </label>
                <input
                  id="studio-passcode"
                  type="password"
                  required
                  minLength={6}
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  placeholder="Enter passcode (min 6 characters)"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-text)]"
                />
              </div>

              {authError && (
                <p className="text-xs font-medium text-red-600 dark:text-red-400">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[var(--accent-solid)] hover:bg-[var(--accent-solid-hover)] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
              >
                {authLoading
                  ? 'Verifying...'
                  : status?.needsFirstRunSetup
                    ? 'Claim Studio Access'
                    : 'Unlock Repository Studio'}
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-8">
            {studioNotice && (
              <div className="rounded-lg border border-[var(--accent-text)]/40 bg-[var(--accent-text)]/10 px-4 py-3 text-sm text-[var(--text-primary)] flex items-center justify-between gap-4">
                <span>{studioNotice}</span>
                <button
                  type="button"
                  onClick={() => setStudioNotice(null)}
                  className="text-xs font-medium text-[var(--accent-text)] cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}

            {summary && !summary.hasGithubToken && (
              <div className="rounded-xl border border-[var(--accent-gold-text)]/45 bg-[var(--accent-gold-text)]/10 p-5 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-[var(--accent-gold-text)] shrink-0 mt-0.5" />
                <div className="text-sm text-[var(--text-primary)]">
                  <p className="font-semibold mb-1">
                    GITHUB_TOKEN is not configured in server secrets
                  </p>
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    Unauthenticated discovery can only access public GitHub repositories. Add{' '}
                    <code className="font-mono-tabular">GITHUB_TOKEN</code> (and optionally{' '}
                    <code className="font-mono-tabular">ADMIN_PASSWORD</code>) in AI Studio Secrets, then click{' '}
                    <strong>Sync GitHub</strong> to discover private repositories under{' '}
                    <code className="font-mono-tabular">amreshchaurasiya</code> /{' '}
                    <code className="font-mono-tabular">amreshchaurasiyatechedu</code>.
                  </p>
                </div>
              </div>
            )}

            {/* Discovery Verification Report */}
            {summary && (
              <section aria-label="Discovery report" className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {[
                  { label: 'Target List', value: summary.requiredTotal },
                  { label: 'Discovered (API)', value: summary.totalDiscovered },
                  { label: 'Public Repos', value: summary.publicDiscovered },
                  { label: 'Private Repos', value: summary.privateDiscovered },
                  { label: 'Shown Publicly', value: summary.displayedPublicly },
                  { label: 'Missing / Private No Token', value: summary.missingOrInaccessibleCount },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-4"
                  >
                    <p className="text-[11px] font-medium text-[var(--text-muted)] mb-1">
                      {stat.label}
                    </p>
                    <p className="text-2xl font-bold font-mono-tabular text-[var(--text-primary)]">
                      {stat.value}
                    </p>
                  </div>
                ))}
              </section>
            )}

            {/* Repository List */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-[var(--text-primary)]">
                  Required & Discovered Repositories ({rows.length})
                </h2>
                <span className="text-xs text-[var(--text-secondary)] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[var(--accent-text)]" />
                  <span>Private repo URLs are stripped from all public endpoints</span>
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {rows.map((row) => (
                  <div
                    key={row.slug}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs mb-1">
                          <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                            {row.slug}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              row.discoveryStatus === 'public'
                                ? 'text-emerald-600 dark:text-emerald-400 font-medium'
                                : row.discoveryStatus === 'private'
                                  ? 'text-[var(--accent-gold-text)] font-medium'
                                  : 'text-[var(--text-muted)]'
                            }
                          >
                            {row.discoveryStatus === 'public'
                              ? 'Public on GitHub'
                              : row.discoveryStatus === 'private'
                                ? 'Private on GitHub'
                                : 'Not Discovered via Current Token'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[var(--text-secondary)]">
                            {row.displayedPublicly ? 'Visible on Portfolio' : 'Hidden from Public'}
                          </span>
                        </div>
                        <p className="text-sm text-[var(--text-secondary)]">
                          {row.approval.publicDescription ||
                            row.rawDescription ||
                            'No description discovered yet.'}
                        </p>
                        {row.languages.length > 0 && (
                          <p className="text-xs font-mono-tabular text-[var(--text-muted)] mt-1.5">
                            {row.languages.join(' · ')}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditing(row)}
                          className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent-text)] hover:text-[var(--accent-text)] cursor-pointer"
                        >
                          Edit Public Copy
                        </button>
                        <button
                          type="button"
                          disabled={savingSlug === row.slug}
                          onClick={() => handleToggleApproval(row)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                            row.approval.approved
                              ? 'bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                              : 'bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] border border-[var(--border-subtle)]'
                          }`}
                        >
                          {row.approval.approved ? (
                            <>
                              <Eye className="w-3.5 h-3.5" />
                              <span>Approved</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-3.5 h-3.5" />
                              <span>Approve Publicly</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {editingSlug === row.slug && (
                      <div className="mt-4 pt-4 border-t border-[var(--border-subtle)] grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-medium mb-1">Public-Safe Title</label>
                          <input
                            type="text"
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-primary)]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium mb-1">Category</label>
                          <select
                            value={editCategory}
                            onChange={(e) =>
                              setEditCategory(e.target.value as Exclude<ProjectCategory, 'all'>)
                            }
                            className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-primary)]"
                          >
                            {PROJECT_CATEGORY_TABS.filter((t) => t.id !== 'all').map((t) => (
                              <option key={t.id} value={t.id}>
                                {t.label}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-xs font-medium mb-1">
                            Public-Safe Description (never paste private secrets/README internals)
                          </label>
                          <textarea
                            rows={2}
                            value={editDesc}
                            onChange={(e) => setEditDesc(e.target.value)}
                            className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-primary)]"
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-xs font-medium mb-1">
                            Live Website URL (https://...)
                          </label>
                          <input
                            type="url"
                            value={editLiveUrl}
                            onChange={(e) => setEditLiveUrl(e.target.value)}
                            placeholder="https://example.com"
                            className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-primary)]"
                          />
                        </div>
                        <div className="md:col-span-2 flex items-center justify-between gap-4">
                          <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                            <input
                              type="checkbox"
                              checked={editFeatured}
                              onChange={(e) => setEditFeatured(e.target.checked)}
                            />
                            <span>Mark as highlighted repository</span>
                          </label>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingSlug(null)}
                              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[var(--border-subtle)] cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => saveEdit(row.slug)}
                              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-[var(--accent-solid)] hover:bg-[var(--accent-solid-hover)] rounded-lg cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Save & Approve</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {row.discoveryStatus === 'private' && (
                      <p className="mt-2 flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                        <Lock className="w-3 h-3" />
                        <span>Private repository link is strictly blocked from public API output.</span>
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
