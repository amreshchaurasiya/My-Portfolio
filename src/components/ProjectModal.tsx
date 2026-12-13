import { useEffect, useState } from 'react';
import { X, ArrowUpRight, ZoomIn, ZoomOut, Lock } from 'lucide-react';
import { ProjectItem } from '../data/portfolioData';
import { ResilientImage } from './ResilientImage';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    setZoomed(false);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 md:p-6 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-2xl"
      >
        {/* Sticky modal toolbar */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-4 bg-[var(--bg-surface)]/95 backdrop-blur-sm border-b border-[var(--border-subtle)]">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[var(--accent-text)] truncate">
              {project.kicker}
            </p>
            <h3
              id="project-modal-title"
              className="text-lg md:text-xl font-bold text-[var(--text-primary)] truncate"
            >
              {project.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 md:p-8 space-y-8">
          {/* Project Preview Figure with click-to-zoom when image is present */}
          {project.modalImage ? (
            <figure className="rounded-xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]">
              <div className="relative overflow-hidden">
                <ResilientImage
                  src={project.modalImage}
                  alt={project.modalImageAlt || project.title}
                  fallbackTitle={project.title}
                  onClick={() => setZoomed((z) => !z)}
                  className={`w-full transition-transform duration-300 cursor-zoom-in ${
                    project.isBrandArtwork
                      ? 'max-h-[340px] object-contain p-6 bg-[#090C10]'
                      : 'max-h-[420px] object-contain'
                  } ${zoomed ? 'scale-125 cursor-zoom-out' : 'scale-100'}`}
                />
                <button
                  type="button"
                  onClick={() => setZoomed((z) => !z)}
                  aria-label={zoomed ? 'Reset image zoom' : 'Zoom preview image'}
                  className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#090C10]/85 text-white hover:bg-[#090C10] transition-colors"
                >
                  {zoomed ? (
                    <>
                      <ZoomOut className="w-3.5 h-3.5" />
                      <span>Reset Zoom</span>
                    </>
                  ) : (
                    <>
                      <ZoomIn className="w-3.5 h-3.5" />
                      <span>Zoom</span>
                    </>
                  )}
                </button>
              </div>
              {project.modalCaption && (
                <figcaption className="px-4 py-2.5 text-xs text-[var(--text-muted)] border-t border-[var(--border-subtle)]">
                  {project.modalCaption}
                </figcaption>
              )}
            </figure>
          ) : (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-5 py-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--text-secondary)]">
              <span>
                Repository:{' '}
                <strong className="font-mono-tabular text-[var(--text-primary)]">
                  {project.repoSlug || project.id}
                </strong>
              </span>
              {project.updatedAt && (
                <span className="font-mono-tabular">
                  Updated {new Date(project.updatedAt).toLocaleDateString()}
                </span>
              )}
            </div>
          )}

          {/* 2-Column Case Study Grid */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-7 space-y-6">
              <div>
                <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-2">
                  Overview
                </h4>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  {project.overview}
                </p>
              </div>

              {project.problemAddressed && (
                <div>
                  <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-2">
                    Problem Addressed
                  </h4>
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                    {project.problemAddressed}
                  </p>
                </div>
              )}

              <div>
                <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-2">
                  Main Features
                </h4>
                <ul className="space-y-2 text-sm leading-relaxed text-[var(--text-secondary)] list-disc pl-5">
                  {project.mainFeatures.map((feat) => (
                    <li key={feat}>{feat}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="md:col-span-5 space-y-6">
              <div>
                <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-3">
                  Technologies & Providers
                </h4>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)] font-mono-tabular bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] rounded-xl p-4">
                  {project.technologies.join(' · ')}
                </p>
              </div>

              {(project.implementation || project.howItWorks) && (
                <div>
                  <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-2">
                    {project.howItWorks ? 'How It Works' : 'Implementation'}
                  </h4>
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                    {project.howItWorks || project.implementation}
                  </p>
                </div>
              )}

              {(project.githubUrl || project.liveUrl || project.githubPrivateNote) && (
                <div className="pt-4 border-t border-[var(--border-subtle)] space-y-3">
                  {project.liveUrl?.trim() && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[var(--accent-solid)] hover:bg-[var(--accent-solid-hover)] rounded-lg transition-colors"
                    >
                      <span>View Live Website</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </a>
                  )}
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] hover:border-[var(--accent-text)] hover:text-[var(--accent-text)] rounded-lg transition-colors"
                    >
                      <span>View GitHub Repository</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </a>
                  )}
                  {project.githubPrivateNote && (
                    <p className="flex items-start gap-2 text-xs text-[var(--text-muted)]">
                      <Lock className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                      <span>{project.githubPrivateNote}</span>
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
