import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import {
  ProjectItem,
  sortProjectsWithMajorPriority,
} from '../data/portfolioData';
import { CircularGallery, GalleryItem } from './ui/circular-gallery';

interface ProjectGallerySectionProps {
  projects: ProjectItem[];
  onOpenProject: (project: ProjectItem) => void;
}

export function ProjectGallerySection({
  projects,
  onOpenProject,
}: ProjectGallerySectionProps) {
  const [paused, setPaused] = useState(false);
  const [rotationStep, setRotationStep] = useState<{
    delta: number;
    seq: number;
  } | null>(null);

  const orderedWithImages = useMemo(
    () =>
      sortProjectsWithMajorPriority(projects)
        .filter((project) => Boolean(project.cardImage))
        .slice(0, 10),
    [projects],
  );

  const galleryItems: GalleryItem[] = useMemo(
    () =>
      orderedWithImages.map((project) => ({
        id: project.id,
        common: project.title,
        binomial: project.categoryLabel,
        photo: {
          url: project.cardImage || '',
          text: project.cardImageAlt || project.title,
          pos: 'center',
          by: project.technologies.slice(0, 3).join(' · '),
        },
      })),
    [orderedWithImages],
  );

  if (galleryItems.length === 0) return null;

  const stepAngle = 360 / galleryItems.length;

  const handleStep = (direction: -1 | 1) => {
    setRotationStep((prev) => ({
      delta: direction * stepAngle,
      seq: (prev?.seq ?? 0) + 1,
    }));
  };

  const handleItemClick = (item: GalleryItem) => {
    const matched = orderedWithImages.find(
      (project) => project.id === item.id || project.title === item.common,
    );
    if (matched) {
      onOpenProject(matched);
    }
  };

  return (
    <section
      id="showcase"
      className="py-14 md:py-20 scroll-mt-16 overflow-x-clip border-y border-[var(--border-subtle)] bg-[var(--bg-surface)]/45"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[var(--accent-text)] mb-2">
              3D Interactive Showcase
            </p>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
              Circular Project Gallery
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              Scroll, drag horizontally, or click any card in the orbital ring to inspect project details.
            </p>
          </div>

          {/* Interactive ring controls */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleStep(1)}
              aria-label="Rotate gallery left"
              className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent-text)] hover:text-[var(--accent-text)] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Resume gallery rotation' : 'Pause gallery rotation'}
              className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent-text)] hover:text-[var(--accent-text)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {paused ? (
                <>
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Resume</span>
                </>
              ) : (
                <>
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Pause</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => handleStep(-1)}
              aria-label="Rotate gallery right"
              className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent-text)] hover:text-[var(--accent-text)] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* 3D Orbital Stage */}
      <div className="relative w-full h-[360px] sm:h-[430px] md:h-[470px] overflow-hidden">
        <CircularGallery
          items={galleryItems}
          radius={520}
          autoRotateSpeed={0.08}
          paused={paused}
          rotationStep={rotationStep}
          onItemClick={handleItemClick}
        />
      </div>
    </section>
  );
}
