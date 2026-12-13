import { Copy, Check, GraduationCap, Briefcase, Calendar, Building2 } from 'lucide-react';
import { useState } from 'react';
import { EDUCATION, EXPERIENCE, PROFILE } from '../data/portfolioData';
import { ResilientImage } from './ResilientImage';

interface AboutEducationExperienceProps {
  onNotify: (message: string) => void;
}

export function AboutEducationExperience({ onNotify }: AboutEducationExperienceProps) {
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null);

  const handleCopy = async (value: string, field: 'email' | 'phone') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      onNotify(field === 'email' ? 'Email copied to clipboard.' : 'Phone number copied to clipboard.');
      window.setTimeout(() => setCopiedField(null), 1800);
    } catch {
      onNotify('Copy failed — please select and copy manually.');
    }
  };

  return (
    <>
      {/* ABOUT SECTION */}
      <section id="about" className="py-16 md:py-20">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-[var(--text-primary)]">
              About Me
            </h2>
            <div
              aria-hidden="true"
              className="w-14 h-[3px] bg-[var(--accent-gold-bg)] mx-auto mt-3 rounded-full"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-5 flex items-center justify-center">
              <div className="w-full aspect-[16/10] rounded-xl overflow-hidden shadow-[0_20px_50px_rgba(9,12,16,0.22)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]">
                <ResilientImage
                  src={PROFILE.aboutImage}
                  alt="Amresh Chaurasiya working on his laptop"
                  fallbackTitle="Amresh Chaurasiya"
                  className="w-full h-full object-cover object-center"
                />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-5">
              <h3 className="text-2xl font-bold text-[var(--accent-text)]">
                Personal Information
              </h3>

              <dl className="space-y-3.5 text-base">
                <div className="flex flex-wrap items-baseline gap-2">
                  <dt className="font-semibold text-[var(--accent-text)]">Name :</dt>
                  <dd className="text-[var(--text-primary)]">{PROFILE.fullName}</dd>
                </div>

                <div className="flex flex-wrap items-baseline gap-2">
                  <dt className="font-semibold text-[var(--accent-text)]">Course :</dt>
                  <dd className="text-[var(--text-primary)]">{PROFILE.course}</dd>
                </div>

                <div className="flex flex-wrap items-baseline gap-2">
                  <dt className="font-semibold text-[var(--accent-text)]">Year :</dt>
                  <dd className="text-[var(--text-primary)]">{PROFILE.year}</dd>
                </div>

                <div className="flex flex-wrap items-baseline gap-2">
                  <dt className="font-semibold text-[var(--accent-text)]">College :</dt>
                  <dd className="text-[var(--text-primary)]">{PROFILE.college}</dd>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <dt className="font-semibold text-[var(--accent-text)]">Email :</dt>
                  <dd className="flex items-center gap-2 text-[var(--text-primary)]">
                    <a
                      href={`mailto:${PROFILE.email}`}
                      className="hover:text-[var(--accent-text)] transition-colors"
                    >
                      {PROFILE.email}
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopy(PROFILE.email, 'email')}
                      aria-label="Copy email address"
                      className="p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors"
                    >
                      {copiedField === 'email' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </dd>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <dt className="font-semibold text-[var(--accent-text)]">Phone :</dt>
                  <dd className="flex items-center gap-2 text-[var(--text-primary)] font-mono-tabular">
                    <a
                      href={`tel:${PROFILE.phone.replace(/\s+/g, '')}`}
                      className="hover:text-[var(--accent-text)] transition-colors"
                    >
                      {PROFILE.phone}
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopy(PROFILE.phone, 'phone')}
                      aria-label="Copy phone number"
                      className="p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors"
                    >
                      {copiedField === 'phone' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </dd>
                </div>
              </dl>

              <p className="pt-3 text-base leading-relaxed text-[var(--text-secondary)] max-w-2xl">
                {PROFILE.aboutGoal}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* EDUCATION & EXPERIENCE */}
      <section id="education" className="py-16 md:py-20 scroll-mt-16">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-6 space-y-16">
          {/* Education Cards */}
          <div>
            <div className="flex items-center gap-3 mb-8">
              <GraduationCap className="w-5 h-5 text-[var(--accent-text)]" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-[var(--accent-text)]">
                  02. Academic Record
                </p>
                <h2 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
                  Education
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {EDUCATION.map((item) => (
                <article
                  key={item.qualification}
                  className="h-full flex flex-col rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 transition-colors duration-150 hover:border-[var(--accent-text)]"
                >
                  <div className="flex items-center justify-between gap-3 text-xs font-mono-tabular mb-4">
                    <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
                      <Calendar className="w-3.5 h-3.5 text-[var(--accent-text)]" aria-hidden="true" />
                      <span>{item.year}</span>
                    </span>
                    <span
                      className={`font-semibold ${
                        item.isPursuing ? 'text-[var(--accent-gold-text)]' : 'text-[var(--accent-text)]'
                      }`}
                    >
                      {item.resultOrStatus}
                    </span>
                  </div>

                  <h3 className="text-lg font-semibold tracking-tight text-[var(--text-primary)] mb-2 leading-snug">
                    {item.qualification}
                  </h3>

                  <p className="text-sm font-medium text-[var(--text-secondary)] mb-1">
                    {item.institute}
                  </p>

                  <p className="mt-auto pt-4 text-xs text-[var(--text-muted)]">
                    {item.boardOrUniversity}
                  </p>
                </article>
              ))}
            </div>
          </div>

          {/* Experience */}
          <div id="experience" className="scroll-mt-24">
            <div className="flex items-center gap-3 mb-8">
              <Briefcase className="w-5 h-5 text-[var(--accent-text)]" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-[var(--accent-text)]">
                  03. Work History
                </p>
                <h2 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
                  Experience
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6">
              {EXPERIENCE.map((exp) => (
                <article
                  key={`${exp.role}-${exp.organization}`}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 md:p-8 transition-colors duration-150 hover:border-[var(--accent-text)]"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-5 mb-5 border-b border-[var(--border-subtle)]">
                    <div>
                      <h3 className="text-xl font-semibold text-[var(--text-primary)]">
                        {exp.role}
                      </h3>
                      <p className="inline-flex items-center gap-2 text-sm font-medium text-[var(--accent-text)] mt-1">
                        <Building2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{exp.organization}</span>
                      </p>
                    </div>

                    <div className="inline-flex items-center gap-2 text-xs font-mono-tabular font-medium text-[var(--text-secondary)]">
                      <Calendar className="w-3.5 h-3.5 text-[var(--accent-gold-text)]" aria-hidden="true" />
                      <span>
                        {exp.year} · {exp.duration}
                      </span>
                    </div>
                  </div>

                  <ul className="space-y-2.5 text-sm md:text-[15px] text-[var(--text-secondary)] list-disc pl-5">
                    {exp.highlights.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
