import { KeyboardEvent, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BrainCircuit,
  ChevronLeft,
  ChevronRight,
  Code2,
  FolderGit2,
  GalleryHorizontalEnd,
  Github,
  Globe,
  GraduationCap,
  Layers,
  LayoutGrid,
  type LucideIcon,
  Search,
  Settings2,
  ShieldCheck,
  ShoppingBag,
  Star,
  Terminal,
  X,
} from 'lucide-react';
import {
  DiscoverySummary,
  PROJECT_CATEGORY_TABS,
  ProjectCategory,
  ProjectItem,
  isMajorProject,
  partitionProjects,
  sortProjectsWithMajorPriority,
} from '../data/portfolioData';
import { ResilientImage } from './ResilientImage';

const CATEGORY_ICONS: Record<ProjectCategory, LucideIcon> = {
  all: Layers,
  fullstack: Code2,
  web: Globe,
  ecommerce: ShoppingBag,
  'ai-ml': BrainCircuit,
  cybersecurity: ShieldCheck,
  'python-django': Terminal,
  academic: GraduationCap,
};

function formatSyncTime(iso?: string): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

interface ProjectsSectionProps {
  projects: ProjectItem[];
  discoverySummary: DiscoverySummary | null;
  searchQuery: string;
  onSearchQueryChange: (val: string) => void;
  selectedCategory: ProjectCategory;
  onSelectCategory: (cat: ProjectCategory) => void;
  onOpenProject: (project: ProjectItem) => void;
  onOpenStudio: () => void;
}

export function ProjectsSection({
  projects,
  discoverySummary,
  searchQuery,
  onSearchQueryChange,
  selectedCategory,
  onSelectCategory,
  onOpenProject,
  onOpenStudio,
}: ProjectsSectionProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'carousel'>('grid');
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const isFiltered = selectedCategory !== 'all' || normalizedQuery.length > 0;
  const formattedSyncTime = formatSyncTime(discoverySummary?.lastSyncedAt);

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const count = PROJECT_CATEGORY_TABS.length;
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % count;
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + count) % count;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = count - 1;

    if (nextIndex !== null) {
      event.preventDefault();
      const targetTab = PROJECT_CATEGORY_TABS[nextIndex];
      onSelectCategory(targetTab.id);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  const matchesCategory = (project: ProjectItem, cat: ProjectCategory) => {
    if (cat === 'all') return true;
    return project.category === cat || Boolean(project.categories?.includes(cat));
  };

  // Always enforce immutable Major Projects priority ordering regardless of input array order or filters
  const priorityOrderedProjects = sortProjectsWithMajorPriority(projects);

  const filteredProjects = sortProjectsWithMajorPriority(
    priorityOrderedProjects.filter((project) => {
      if (!matchesCategory(project, selectedCategory)) return false;
      if (!normalizedQuery) return true;

      return (
        project.title.toLowerCase().includes(normalizedQuery) ||
        project.shortDescription.toLowerCase().includes(normalizedQuery) ||
        project.kicker.toLowerCase().includes(normalizedQuery) ||
        project.categoryLabel.toLowerCase().includes(normalizedQuery) ||
        (project.id === 'click-craft' && 'ccs'.includes(normalizedQuery)) ||
        (project.repoSlug && project.repoSlug.toLowerCase().includes(normalizedQuery)) ||
        project.technologies.some((t) => t.toLowerCase().includes(normalizedQuery))
      );
    }),
  );

  const { majorProjects: majorMatches, otherProjects: otherMatches } =
    partitionProjects(filteredProjects);

  const scrollCarousel = (direction: 'left' | 'right') => {
    const el = carouselRef.current;
    if (!el) return;
    const step = 380;
    el.scrollBy({
      left: direction === 'right' ? step : -step,
      behavior: 'smooth',
    });
  };

  const renderVisualPreview = (project: ProjectItem, isFeatured: boolean) => {
    if (project.cardImage) {
      return (
        <ResilientImage
          src={project.cardImage}
          alt={project.cardImageAlt || project.title}
          fallbackTitle={project.title}
          className="w-full h-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.04] motion-reduce:group-hover:scale-100"
        />
      );
    }

    // Structured neutral repository preview when no image screenshot exists
    return (
      <div
        className={`w-full h-full flex flex-col justify-between p-5 text-left transition-colors duration-200 ${
          isFeatured
            ? 'bg-gradient-to-br from-[#F0F2F6] via-[#FFFFFF] to-[#E6F4F1] dark:from-[#0D1117] dark:via-[#11161F] dark:to-[#0F2422]'
            : 'bg-[var(--bg-surface-subtle)]'
        }`}
      >
        <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
          <span className="inline-flex items-center gap-1.5 font-mono-tabular">
            <FolderGit2 className="w-4 h-4 text-[var(--accent-text)]" aria-hidden="true" />
            <span>{project.repoSlug || project.id}</span>
          </span>
          <span className="font-mono-tabular text-[11px] text-[var(--accent-text)]">
            {project.technologies[0] || 'Repository'}
          </span>
        </div>

        <div>
          <p className="text-base font-bold tracking-tight text-[var(--text-primary)] line-clamp-1">
            {project.title}
          </p>
          <p className="text-xs text-[var(--text-muted)] mt-0.5 line-clamp-1">
            {project.kicker}
          </p>
        </div>
      </div>
    );
  };

  const renderCard = (
    project: ProjectItem,
    index: number,
    isFeatured: boolean,
    isCarousel = false,
  ) => {
    const projectNumber = String(index + 1).padStart(2, '0');

    return (
      <article
        key={`${isCarousel ? 'c-' : ''}${project.id}`}
        data-project-id={project.id}
        data-major-project={isFeatured ? 'true' : 'false'}
        className={`group h-full flex flex-col rounded-xl border overflow-hidden transition-all duration-200 ease-out hover:-translate-y-1 motion-reduce:hover:translate-y-0 ${
          isFeatured
            ? 'border-[var(--border-subtle)] border-t-2 border-t-[var(--accent-text)] bg-[var(--bg-surface)] shadow-sm hover:border-[var(--accent-text)] hover:shadow-[0_14px_34px_rgba(9,12,16,0.14)] dark:hover:shadow-[0_16px_38px_rgba(0,0,0,0.55)]'
            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent-text)] hover:shadow-[0_12px_28px_rgba(9,12,16,0.12)] dark:hover:shadow-[0_14px_32px_rgba(0,0,0,0.45)]'
        } ${isCarousel ? 'snap-start shrink-0 w-[310px] sm:w-[360px]' : 'w-full'}`}
      >
        {/* Consistent 16:9 visual preview container */}
        <button
          type="button"
          onClick={() => onOpenProject(project)}
          aria-label={`Inspect ${project.title} details`}
          className="relative w-full shrink-0 aspect-video overflow-hidden bg-[var(--bg-surface-subtle)] text-left cursor-pointer border-b border-[var(--border-subtle)]"
        >
          {renderVisualPreview(project, isFeatured)}
        </button>

        {/* Card Content (flex-1 + mt-auto pins actions uniformly at bottom) */}
        <div className="p-6 flex-1 flex flex-col">
          {/* Project number, subtle Major label & category */}
          <div className="flex items-center justify-between gap-2 min-h-[24px] mb-2.5">
            <div className="min-w-0 flex items-center gap-x-2 text-xs font-medium text-[var(--text-secondary)]">
              <span className="font-mono-tabular text-[var(--accent-text)] font-semibold shrink-0">
                {projectNumber}
              </span>
              <span aria-hidden="true" className="shrink-0">·</span>
              <span className="truncate">{project.categoryLabel}</span>
            </div>

            {isFeatured && (
              <span className="inline-flex items-center gap-1 rounded-md border border-[var(--accent-gold-text)]/35 bg-[var(--accent-gold-text)]/10 px-2 py-0.5 text-[11px] font-medium text-[var(--accent-gold-text)] whitespace-nowrap shrink-0">
                <Star className="w-3 h-3 fill-current" aria-hidden="true" />
                <span>Major Project</span>
              </span>
            )}
          </div>

          {/* Project title */}
          <h3 className="text-lg font-semibold tracking-tight text-[var(--text-primary)] mb-2 leading-snug group-hover:text-[var(--accent-text)] transition-colors">
            {project.title}
          </h3>

          {/* Verified short description */}
          <p className="text-sm leading-relaxed text-[var(--text-secondary)] line-clamp-3 mb-4">
            {project.shortDescription}
          </p>

          {/* Technology stack */}
          <div className="mb-5">
            <p className="text-xs leading-relaxed text-[var(--text-muted)] font-mono-tabular">
              {project.technologies.slice(0, 6).join(' · ')}
              {project.technologies.length > 6 ? ' · +more' : ''}
            </p>
            {project.statusLabel && (
              <p className="mt-1.5 text-[11px] font-mono-tabular text-[var(--accent-gold-text)]">
                {project.statusLabel}
              </p>
            )}
          </div>

          {/* Action buttons pushed cleanly to card bottom */}
          <div className="mt-auto pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <button
              type="button"
              onClick={() => onOpenProject(project)}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-text)] hover:text-[var(--accent-gold-text)] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>View Details</span>
              <ArrowRight
                className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>

            <div className="flex flex-wrap items-center gap-3 text-xs font-medium">
              {project.liveUrl?.trim() && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[var(--accent-text)] hover:text-[var(--accent-gold-text)] whitespace-nowrap transition-colors"
                >
                  <span>View Live Website</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] whitespace-nowrap transition-colors"
                >
                  <span>GitHub</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>
      </article>
    );
  };

  return (
    <section id="projects" className="py-16 md:py-20 scroll-mt-16">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[var(--accent-text)] mb-2">
              05. Selected Work &amp; GitHub Catalogue
            </p>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-[var(--text-primary)]">
              Projects &amp; Repositories
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
              Core major platforms alongside verified GitHub repositories and curated full-stack, AI, and web builds.
            </p>
          </div>

          {isFiltered && (
            <div className="flex items-center gap-3 text-xs text-[var(--text-secondary)] shrink-0">
              <span>
                Showing{' '}
                <strong className="font-mono-tabular text-[var(--text-primary)]">
                  {filteredProjects.length}
                </strong>{' '}
                of{' '}
                <strong className="font-mono-tabular text-[var(--text-primary)]">
                  {projects.length}
                </strong>{' '}
                matching
              </span>
              <button
                type="button"
                onClick={() => {
                  onSearchQueryChange('');
                  onSelectCategory('all');
                }}
                className="font-semibold text-[var(--accent-text)] hover:text-[var(--accent-gold-text)] transition-colors cursor-pointer"
              >
                Reset
              </button>
            </div>
          )}
        </div>

        {/* Repository Statistics Bar (single-elevation SaaS console strip) */}
        <div className="mb-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 sm:px-5 sm:py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 text-xs">
            {/* Total Verified Projects */}
            <div className="inline-flex items-center gap-2 text-[var(--text-secondary)]">
              <FolderGit2 className="w-4 h-4 text-[var(--accent-text)] shrink-0" aria-hidden="true" />
              <span className="font-mono-tabular text-sm font-semibold text-[var(--text-primary)]">
                {projects.length}
              </span>
              <span>Verified Projects</span>
            </div>

            {discoverySummary && (
              <>
                <span className="hidden sm:inline-block h-4 w-px bg-[var(--border-subtle)]" aria-hidden="true" />

                {/* GitHub Synced Count */}
                <div className="inline-flex items-center gap-2 text-[var(--text-secondary)]">
                  <Github className="w-4 h-4 text-[var(--text-primary)] shrink-0" aria-hidden="true" />
                  <span className="font-mono-tabular text-sm font-semibold text-[var(--text-primary)]">
                    {discoverySummary.totalDiscovered}/{discoverySummary.requiredTotal}
                  </span>
                  <span>Repositories Synced</span>
                </div>

                <span className="hidden sm:inline-block h-4 w-px bg-[var(--border-subtle)]" aria-hidden="true" />

                {/* Synchronization Status Indicator */}
                <div className="inline-flex items-center gap-2 text-[var(--text-secondary)]">
                  <span
                    aria-hidden="true"
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      discoverySummary.hasGithubToken ? 'bg-emerald-500' : 'bg-[var(--accent-text)]'
                    }`}
                  />
                  <span className="font-medium text-[var(--text-primary)]">
                    {discoverySummary.hasGithubToken ? 'GitHub Token Synced' : 'Public GitHub Sync'}
                  </span>
                  {formattedSyncTime && (
                    <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
                      · {formattedSyncTime}
                    </span>
                  )}
                </div>

                {discoverySummary.pendingApproval > 0 && (
                  <>
                    <span className="hidden sm:inline-block h-4 w-px bg-[var(--border-subtle)]" aria-hidden="true" />
                    <span className="font-mono-tabular font-medium text-[var(--accent-gold-text)]">
                      {discoverySummary.pendingApproval} pending Studio approval
                    </span>
                  </>
                )}
              </>
            )}
          </div>

          <div className="flex items-center justify-between lg:justify-end gap-3 pt-2.5 lg:pt-0 border-t lg:border-t-0 border-[var(--border-subtle)]">
            <span className="text-[11px] text-[var(--text-muted)] lg:hidden">
              Manage sync &amp; visibility
            </span>
            <button
              type="button"
              onClick={onOpenStudio}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-text)] hover:text-[var(--accent-text)] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]"
            >
              <Settings2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Repository Studio</span>
            </button>
          </div>
        </div>

        {/* Category Filter Navigation + Search & Layout Controls */}
        <div className="flex flex-col gap-4 mb-9">
          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="flex flex-nowrap md:flex-wrap items-center gap-2 overflow-x-auto md:overflow-visible no-scrollbar pb-1 md:pb-0 -mx-1 px-1 md:mx-0 md:px-0"
          >
            {PROJECT_CATEGORY_TABS.map((tab, index) => {
              const count = projects.filter((p) => matchesCategory(p, tab.id)).length;
              const isActive = selectedCategory === tab.id;
              const Icon = CATEGORY_ICONS[tab.id];

              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[index] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onSelectCategory(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, index)}
                  className={`group inline-flex items-center gap-2 rounded-full border min-h-[40px] px-3.5 py-2 text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)] ${
                    isActive
                      ? 'bg-[var(--accent-solid)] border-[var(--accent-solid)] text-white shadow-[0_2px_10px_rgba(15,118,110,0.28)]'
                      : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent-text)]/60 hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]'
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 shrink-0 transition-colors ${
                      isActive
                        ? 'text-white'
                        : 'text-[var(--text-muted)] group-hover:text-[var(--accent-text)]'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{tab.label}</span>
                  <span
                    className={`inline-flex items-center justify-center rounded-full px-1.5 py-0.5 font-mono-tabular text-[11px] leading-none transition-colors ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-[var(--bg-surface-subtle)] text-[var(--text-muted)] group-hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            {/* Search filter */}
            <div className="relative flex-1 sm:flex-initial min-w-[240px] sm:w-80">
              <Search
                className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchQueryChange(e.target.value)}
                placeholder="Search title, repo, stack..."
                aria-label="Search projects by title or technology"
                className="w-full h-10 pl-9 pr-8 text-sm bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-text)]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchQueryChange('')}
                  aria-label="Clear search filter"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Grid vs Carousel View Switch */}
            <div
              role="group"
              aria-label="Project layout view"
              className="flex items-center gap-1 p-1 bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] rounded-lg"
            >
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-pressed={viewMode === 'grid'}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-[var(--accent-solid)] text-white shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Grid</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('carousel')}
                aria-pressed={viewMode === 'carousel'}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'carousel'
                    ? 'bg-[var(--accent-solid)] text-white shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <GalleryHorizontalEnd className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Carousel</span>
              </button>
            </div>
          </div>
        </div>

        {/* Empty state */}
        {filteredProjects.length === 0 ? (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-12 text-center">
            <p className="text-base font-semibold text-[var(--text-primary)] mb-2">
              No matching projects in this filter yet
            </p>
            <p className="text-sm text-[var(--text-secondary)] mb-5">
              Try clearing your search filter, switching categories, or connecting GITHUB_TOKEN in Repository Studio to discover private repositories.
            </p>
            <button
              type="button"
              onClick={() => {
                onSearchQueryChange('');
                onSelectCategory('all');
              }}
              className="px-4 py-2 text-xs font-semibold text-white bg-[var(--accent-solid)] rounded-lg hover:bg-[var(--accent-solid-hover)] transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="space-y-12">
            {/* Level 1: Major Projects */}
            {majorMatches.length > 0 && (
              <div aria-labelledby="major-projects-heading">
                <div className="flex flex-wrap items-end justify-between gap-3 pb-4 mb-6 border-b border-[var(--border-subtle)]">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className="inline-block w-1.5 h-5 rounded-full bg-[var(--accent-gold-text)]"
                      />
                      <h3
                        id="major-projects-heading"
                        className="text-xl font-bold tracking-tight text-[var(--text-primary)]"
                      >
                        Major Projects
                      </h3>
                    </div>
                    <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                      Selected projects showcasing my development skills and technical experience.
                    </p>
                  </div>
                  <span className="text-xs font-mono-tabular text-[var(--accent-gold-text)] shrink-0">
                    {majorMatches.length} Major {majorMatches.length === 1 ? 'Project' : 'Projects'}
                  </span>
                </div>

                <div
                  data-testid="major-projects-grid"
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-fr items-stretch"
                >
                  {majorMatches.map((project, index) =>
                    renderCard(project, index, true, false),
                  )}
                </div>
              </div>
            )}

            {/* Level 2: Other Projects (preserving every remaining project without duplication) */}
            {otherMatches.length > 0 && (
              <div
                aria-labelledby="other-projects-heading"
                className={
                  majorMatches.length > 0
                    ? 'pt-10 border-t border-[var(--border-subtle)]'
                    : ''
                }
              >
                <div className="flex flex-wrap items-end justify-between gap-3 pb-4 mb-6 border-b border-[var(--border-subtle)]">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className="inline-block w-1.5 h-5 rounded-full bg-[var(--accent-text)]"
                      />
                      <h3
                        id="other-projects-heading"
                        className="text-xl font-bold tracking-tight text-[var(--text-primary)]"
                      >
                        Other Projects
                      </h3>
                    </div>
                    <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                      Explore my other applications, experiments, websites, and development work.
                    </p>
                  </div>
                  <span className="text-xs font-mono-tabular text-[var(--text-muted)] shrink-0">
                    {otherMatches.length} {otherMatches.length === 1 ? 'Project' : 'Projects & Repositories'}
                  </span>
                </div>

                <div
                  data-testid="other-projects-grid"
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-fr items-stretch"
                >
                  {otherMatches.map((project, index) =>
                    renderCard(project, index, false, false),
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Horizontal Carousel View (keeps top 5 Major Projects first) */
          <div className="relative">
            <div className="flex items-center justify-end gap-2 mb-4">
              <button
                type="button"
                onClick={() => scrollCarousel('left')}
                aria-label="Scroll projects left"
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent-text)] hover:text-[var(--accent-text)] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => scrollCarousel('right')}
                aria-label="Scroll projects right"
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent-text)] hover:text-[var(--accent-text)] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div
              ref={carouselRef}
              className="flex gap-6 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2 items-stretch"
            >
              {filteredProjects.map((project, index) =>
                renderCard(project, index, isMajorProject(project), true),
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
