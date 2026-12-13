import { SKILL_CATEGORIES } from '../data/portfolioData';
import { TechIcon } from './TechIcon';

interface SkillsSectionProps {
  onSelectTechFilter: (tech: string) => void;
}

export function SkillsSection({ onSelectTechFilter }: SkillsSectionProps) {
  return (
    <section id="skills" className="py-16 md:py-20 scroll-mt-16">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold text-[var(--accent-text)] mb-2">
              04. Technology Ecosystem
            </p>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-[var(--text-primary)]">
              Technical Skills
            </h2>
          </div>
          <p className="text-sm text-[var(--text-secondary)] max-w-md">
            Languages, frameworks, databases, and tools actively used across coursework, certifications, and software projects.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-fr items-stretch">
          {SKILL_CATEGORIES.map((category, idx) => (
            <article
              key={category.id}
              data-skill-card
              className="h-full flex flex-col rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 transition-colors duration-150 hover:border-[var(--accent-text)]"
            >
              <div className="mb-5 md:min-h-[84px]">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs font-mono-tabular font-semibold text-[var(--accent-text)]">
                    0{idx + 1}
                  </span>
                  <span className="text-xs font-mono-tabular text-[var(--text-muted)]">
                    {category.items.length} tools
                  </span>
                </div>
                <h3 className="text-lg font-semibold tracking-tight text-[var(--text-primary)]">
                  {category.title}
                </h3>
                <p className="text-xs text-[var(--text-muted)] mt-1">
                  {category.subtitle}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {category.items.map((item) => {
                  const isFilterable = Boolean(item.filterKey);
                  if (isFilterable) {
                    return (
                      <button
                        key={item.name}
                        type="button"
                        onClick={() => onSelectTechFilter(item.filterKey!)}
                        title={`Filter projects by ${item.name}`}
                        className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] hover:border-[var(--accent-text)] text-left transition-colors cursor-pointer group"
                      >
                        <span className="flex items-center gap-3 min-w-0">
                          <TechIcon icon={item.icon} className="w-5 h-5 shrink-0" />
                          <span className="text-sm font-medium text-[var(--text-primary)] truncate">
                            {item.name}
                          </span>
                        </span>
                        <span className="text-[11px] font-medium text-[var(--accent-text)] opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shrink-0">
                          Projects →
                        </span>
                      </button>
                    );
                  }

                  return (
                    <div
                      key={item.name}
                      className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]"
                    >
                      <TechIcon icon={item.icon} className="w-5 h-5 shrink-0" />
                      <span className="text-sm font-medium text-[var(--text-primary)] truncate">
                        {item.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
