import { Award, CheckCircle2, Globe2 } from 'lucide-react';
import {
  ACHIEVEMENTS,
  CERTIFICATIONS,
  LANGUAGES_KNOWN,
  STRENGTHS,
} from '../data/portfolioData';

export function CredentialsSection() {
  return (
    <section id="credentials" className="py-16 md:py-20 scroll-mt-16">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-6 space-y-16">
        {/* Certifications */}
        <div id="certifications" className="scroll-mt-24">
          <div className="flex items-center gap-3 mb-8">
            <Award className="w-5 h-5 text-[var(--accent-text)]" aria-hidden="true" />
            <div>
              <p className="text-xs font-semibold text-[var(--accent-text)]">
                06. Verified Learning
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
                Certifications
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {CERTIFICATIONS.map((cert) => (
              <article
                key={cert.title}
                className="h-full flex flex-col justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 transition-colors duration-150 hover:border-[var(--accent-text)]"
              >
                <div>
                  <p className="text-xs font-mono-tabular text-[var(--text-muted)] mb-2">
                    {cert.issuer} · {cert.date}
                  </p>
                  <h3 className="text-lg font-semibold leading-snug text-[var(--text-primary)] mb-2">
                    {cert.title}
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)]">
                    {cert.focus}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Achievements + Strengths + Languages */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Achievements */}
          <div
            id="achievements"
            className="lg:col-span-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 md:p-8 scroll-mt-24"
          >
            <p className="text-xs font-semibold text-[var(--accent-text)] mb-1">
              07. Milestones
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] mb-6">
              Achievements
            </h2>

            <ul className="space-y-3.5">
              {ACHIEVEMENTS.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm md:text-[15px] text-[var(--text-secondary)]"
                >
                  <CheckCircle2
                    className="w-4 h-4 text-[var(--accent-text)] mt-1 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Strengths & Languages Known */}
          <div className="lg:col-span-6 space-y-6">
            <div
              id="strengths"
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 md:p-8 scroll-mt-24"
            >
              <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] mb-5">
                Strengths
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {STRENGTHS.map((strength, idx) => (
                  <div
                    key={strength}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3"
                  >
                    <span className="block text-[11px] font-mono-tabular text-[var(--accent-text)] mb-1">
                      0{idx + 1}
                    </span>
                    <span className="text-sm font-semibold text-[var(--text-primary)]">
                      {strength}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div
              id="languages"
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 md:p-8 scroll-mt-24"
            >
              <div className="flex items-center gap-2.5 mb-5">
                <Globe2 className="w-5 h-5 text-[var(--accent-text)]" aria-hidden="true" />
                <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                  Languages Known
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {LANGUAGES_KNOWN.map((lang) => (
                  <div
                    key={lang.name}
                    className="border-t sm:border-t-0 sm:border-r last:border-r-0 border-[var(--border-subtle)] pt-3 sm:pt-0 sm:pr-4"
                  >
                    <p className="text-base font-semibold text-[var(--text-primary)]">
                      {lang.name}
                    </p>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      {lang.proficiency}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
