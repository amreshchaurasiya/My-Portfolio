import { useCallback, useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import {
  DiscoverySummary,
  PROJECTS,
  ProjectCategory,
  ProjectItem,
  sortProjectsWithMajorPriority,
} from './data/portfolioData';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { AboutEducationExperience } from './components/AboutEducationExperience';
import { SkillsSection } from './components/SkillsSection';
import { ProjectGallerySection } from './components/ProjectGallerySection';
import { ProjectsSection } from './components/ProjectsSection';
import { ProjectModal } from './components/ProjectModal';
import { CredentialsSection } from './components/CredentialsSection';
import { ContactFooter } from './components/ContactFooter';
import { ResumeModal } from './components/ResumeModal';
import { CommandPalette } from './components/CommandPalette';
import { StudioPage } from './components/StudioPage';

export default function App() {
  const [pathname, setPathname] = useState<string>(() => window.location.pathname);

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem('theme') !== 'light';
    } catch {
      return true;
    }
  });

  const [projects, setProjects] = useState<ProjectItem[]>(PROJECTS);
  const [discoverySummary, setDiscoverySummary] = useState<DiscoverySummary | null>(null);

  const [activeNavSection, setActiveNavSection] = useState<string>('about');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [showTopBtn, setShowTopBtn] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [projectCategory, setProjectCategory] = useState<ProjectCategory>('all');
  const [projectSearch, setProjectSearch] = useState('');

  const navigateTo = useCallback((nextPath: string) => {
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setPathname(nextPath);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const refreshCatalog = useCallback(async () => {
    try {
      const [projRes, sumRes] = await Promise.all([
        fetch('/api/projects'),
        fetch('/api/discovery-summary'),
      ]);
      if (projRes.ok) {
        const data = (await projRes.json()) as { projects?: ProjectItem[] };
        if (Array.isArray(data.projects) && data.projects.length > 0) {
          setProjects(sortProjectsWithMajorPriority(data.projects));
        }
      }
      if (sumRes.ok) {
        const sumData = (await sumRes.json()) as DiscoverySummary;
        setDiscoverySummary(sumData);
      }
    } catch {
      // Keep bundled snapshot if backend is temporarily unreachable
    }
  }, []);

  useEffect(() => {
    refreshCatalog();
  }, [refreshCatalog]);

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem('theme', isDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  // Scroll spy & top button visibility
  useEffect(() => {
    if (pathname === '/studio') return;
    const navSections = ['about', 'skills', 'projects', 'credentials'];

    const onScroll = () => {
      setShowTopBtn(window.scrollY > 400);

      const scrollPos = window.scrollY + 140;
      let current = 'about';
      for (const id of navSections) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollPos) {
          current = id;
        }
      }
      setActiveNavSection(current);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  // Original keyboard shortcuts + Quick Jump launcher + Studio shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
        return;
      }

      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        navigateTo('/studio');
        return;
      }

      if (pathname === '/studio') return;

      const target = e.target as HTMLElement | null;
      const isTypingField =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (isTypingField || selectedProject || resumeOpen || commandOpen) return;

      if (e.key === '?') {
        e.preventDefault();
        setCommandOpen(true);
        return;
      }

      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const map: Record<string, string> = {
        h: 'home',
        a: 'about',
        e: 'education',
        x: 'experience',
        s: 'skills',
        g: 'showcase',
        p: 'projects',
        r: 'credentials',
        c: 'contact',
      };

      const key = e.key.toLowerCase();
      if (key === 't') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (map[key]) {
        document.getElementById(map[key])?.scrollIntoView({ behavior: 'smooth' });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pathname, selectedProject, resumeOpen, commandOpen, navigateTo]);

  const handleSelectTechFilter = (tech: string) => {
    setProjectCategory('all');
    setProjectSearch(tech);
    document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
    showToast(`Filtered projects by ${tech}`);
  };

  if (pathname === '/studio') {
    return (
      <StudioPage
        onBackToPortfolio={() => {
          navigateTo('/');
          refreshCatalog();
        }}
        onCatalogUpdated={refreshCatalog}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Header activeSection={activeNavSection} />

      <main className="flex-1">
        <Hero
          isDark={isDark}
          projectCount={projects.length}
          onToggleTheme={() => setIsDark((d) => !d)}
          onOpenResume={() => setResumeOpen(true)}
          onOpenCommandPalette={() => setCommandOpen(true)}
        />

        <AboutEducationExperience onNotify={showToast} />

        <SkillsSection onSelectTechFilter={handleSelectTechFilter} />

        <ProjectGallerySection
          projects={projects}
          onOpenProject={(proj) => setSelectedProject(proj)}
        />

        <ProjectsSection
          projects={projects}
          discoverySummary={discoverySummary}
          searchQuery={projectSearch}
          onSearchQueryChange={setProjectSearch}
          selectedCategory={projectCategory}
          onSelectCategory={setProjectCategory}
          onOpenProject={(proj) => setSelectedProject(proj)}
          onOpenStudio={() => navigateTo('/studio')}
        />

        <CredentialsSection />

        <ContactFooter
          onNotify={showToast}
          onOpenStudio={() => navigateTo('/studio')}
        />
      </main>

      {/* Modals */}
      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      <ResumeModal
        open={resumeOpen}
        onClose={() => setResumeOpen(false)}
        onNotify={showToast}
      />

      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
        onOpenResume={() => setResumeOpen(true)}
        onOpenStudio={() => navigateTo('/studio')}
      />

      {/* Scroll To Top Button */}
      {showTopBtn && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll to top"
          className="fixed bottom-6 right-6 z-30 inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[var(--accent-solid)] hover:bg-[var(--accent-solid-hover)] text-white shadow-lg transition-colors cursor-pointer"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl bg-[#0D1117] dark:bg-[#F3F5F8] text-[#F3F5F8] dark:text-[#0D1117] text-sm font-medium shadow-xl border border-[var(--border-subtle)] whitespace-nowrap"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
