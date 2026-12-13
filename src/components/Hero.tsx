import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Command,
  FileText,
  Github,
  Linkedin,
  Mail,
  Moon,
  Sun,
} from 'lucide-react';
import { HERO_METRICS, PROFILE } from '../data/portfolioData';
import { FollowText } from './FollowText';
import { ResilientImage } from './ResilientImage';

interface HeroProps {
  isDark: boolean;
  projectCount?: number;
  onToggleTheme: () => void;
  onOpenResume: () => void;
  onOpenCommandPalette: () => void;
}

export function Hero({
  isDark,
  projectCount,
  onToggleTheme,
  onOpenResume,
  onOpenCommandPalette,
}: HeroProps) {
  const [roleIndex, setRoleIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(PROFILE.typingRoles[0].length);
  const [isDeleting, setIsDeleting] = useState(false);

  // Subtle typewriter cycle through professional roles (respects prefers-reduced-motion)
  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      setCharIndex(PROFILE.typingRoles[0].length);
      return;
    }

    const current = PROFILE.typingRoles[roleIndex];
    let delay = isDeleting ? 38 : 72;

    if (!isDeleting && charIndex === current.length) {
      delay = 1900;
    } else if (isDeleting && charIndex === 0) {
      delay = 280;
    }

    const timer = window.setTimeout(() => {
      if (!isDeleting && charIndex < current.length) {
        setCharIndex((c) => c + 1);
      } else if (!isDeleting && charIndex === current.length) {
        setIsDeleting(true);
      } else if (isDeleting && charIndex > 0) {
        setCharIndex((c) => c - 1);
      } else {
        setIsDeleting(false);
        setRoleIndex((i) => (i + 1) % PROFILE.typingRoles.length);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [charIndex, isDeleting, roleIndex]);

  const displayedRole = PROFILE.typingRoles[roleIndex].slice(0, charIndex);

  return (
    <section id="home" className="pt-6 pb-14 sm:pt-8 sm:pb-16 md:pt-10 md:pb-20">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-6">
        {/* Utility strip below header for theme switch & keyboard quick-jump */}
        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 pb-5 mb-6 sm:pb-6 sm:mb-8 border-b border-[var(--border-subtle)]">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs md:text-sm text-[var(--text-secondary)]">
            <span className="font-medium text-[var(--text-primary)]">
              {PROFILE.course}
            </span>
            <span aria-hidden="true">·</span>
            <span>{PROFILE.college}</span>
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            <span className="w-full sm:w-auto font-mono-tabular text-xs">
              Mumbai University ({PROFILE.duration})
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenCommandPalette}
              className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg hover:border-[var(--accent-text)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="Open quick navigation and keyboard shortcuts"
            >
              <Command className="w-3.5 h-3.5 text-[var(--accent-text)]" aria-hidden="true" />
              <span>Quick Jump</span>
              <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">?</span>
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg hover:border-[var(--accent-text)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isDark ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-[var(--accent-gold-text)]" aria-hidden="true" />
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-[var(--accent-text)]" aria-hidden="true" />
                  <span>Dark Mode</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Original Horizontal Two-Column Developer Hero (60% Left / 40% Right) */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-8 sm:px-9 sm:py-10 lg:px-12 lg:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-12">
            {/* LEFT COLUMN (~60%): Greeting, Name, Role, Bio & Actions */}
            <div className="lg:col-span-7 min-w-0 flex flex-col justify-center">
              <p className="text-sm sm:text-base font-semibold text-[var(--accent-text)] mb-2">
                {PROFILE.greeting}
              </p>

              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.08] text-[var(--text-primary)] mb-3">
                <FollowText text={PROFILE.fullName} maxOffset={4.5} radius={150} />
              </h1>

              {/* Animated Professional Role */}
              <div className="min-h-[2rem] flex items-center mb-4">
                <p
                  aria-live="polite"
                  className="text-lg sm:text-xl md:text-2xl font-bold text-[var(--accent-gold-text)]"
                >
                  <span>{displayedRole}</span>
                  <span
                    aria-hidden="true"
                    className="inline-block w-[2px] h-5 ml-1 align-middle bg-[var(--accent-gold-text)] animate-pulse"
                  />
                </p>
              </div>

              <p className="text-sm sm:text-base md:text-[17px] leading-relaxed text-[var(--text-secondary)] max-w-xl mb-7">
                {PROFILE.heroBio}
              </p>

              {/* Primary CTA Buttons & Explore Projects Link */}
              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 mb-7">
                <button
                  type="button"
                  onClick={onOpenResume}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[var(--accent-solid)] hover:bg-[var(--accent-solid-hover)] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <FileText className="w-4 h-4" aria-hidden="true" />
                  <span>Download Resume</span>
                </button>

                <a
                  href="#contact"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#0D1117] bg-[var(--accent-gold-bg)] hover:bg-[var(--accent-gold-bg-hover)] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0"
                >
                  <Mail className="w-4 h-4" aria-hidden="true" />
                  <span>Contact Me</span>
                </a>

                <a
                  href="#projects"
                  className="group inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-semibold text-[var(--accent-text)] hover:text-[var(--accent-gold-text)] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Explore Projects</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </a>
              </div>

              {/* GitHub & LinkedIn Social Links */}
              <div className="pt-5 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-6 text-sm text-[var(--text-secondary)]">
                <a
                  href={PROFILE.socials.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-[var(--accent-text)] transition-colors whitespace-nowrap"
                >
                  <Github className="w-4 h-4 text-[var(--accent-text)]" aria-hidden="true" />
                  <span>GitHub</span>
                </a>
                <a
                  href={PROFILE.socials.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-[var(--accent-text)] transition-colors whitespace-nowrap"
                >
                  <Linkedin className="w-4 h-4 text-[var(--accent-text)]" aria-hidden="true" />
                  <span>LinkedIn</span>
                </a>
              </div>
            </div>

            {/* RIGHT COLUMN (~40%): Authentic Circular Profile Photograph */}
            <div className="lg:col-span-5 flex items-center justify-center order-first lg:order-none">
              <div className="w-52 h-52 sm:w-64 sm:h-64 md:w-72 md:h-72 lg:w-80 lg:h-80 rounded-full p-1 bg-gradient-to-br from-[#0F766E] via-[#2DD4BF] to-[#E5A93C] shadow-[0_16px_42px_rgba(9,12,16,0.22)] dark:shadow-[0_18px_46px_rgba(0,0,0,0.65)] shrink-0">
                <div className="w-full h-full rounded-full overflow-hidden bg-[var(--bg-canvas)]">
                  <ResilientImage
                    src={PROFILE.heroImage}
                    alt="Portrait of Amresh Chaurasiya"
                    loading="eager"
                    fallbackTitle="Amresh Chaurasiya"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-column KPI strip below hero split */}
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {HERO_METRICS.map((item, idx) => (
            <div
              key={item.label}
              className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-5 py-4"
            >
              <p className="text-xs font-medium text-[var(--text-secondary)] mb-1">
                {item.label}
              </p>
              <p className="text-2xl font-bold tracking-tight text-[var(--text-primary)] font-mono-tabular">
                {idx === 0 && typeof projectCount === 'number'
                  ? String(projectCount).padStart(2, '0')
                  : item.value}
              </p>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                {item.context}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
