import { FormEvent, useState } from 'react';
import {
  Check,
  Copy,
  Github,
  Instagram,
  Linkedin,
  Mail,
  Send,
} from 'lucide-react';
import { PROFILE } from '../data/portfolioData';

interface ContactFooterProps {
  onNotify: (message: string) => void;
  onOpenStudio?: () => void;
}

const INQUIRY_TOPICS = [
  'Internship / Placement',
  'Full-Stack Project',
  'Freelance Creative / Web',
  'General Inquiry',
];

export function ContactFooter({ onNotify, onOpenStudio }: ContactFooterProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState(INQUIRY_TOPICS[0]);
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState<'email' | 'phone' | null>(null);

  const copyText = async (value: string, type: 'email' | 'phone') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(type);
      onNotify(
        type === 'email' ? 'Email copied to clipboard.' : 'Phone number copied to clipboard.'
      );
      window.setTimeout(() => setCopied(null), 1800);
    } catch {
      onNotify('Unable to copy automatically.');
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanMessage = message.trim();

    if (!cleanName || !cleanEmail || !cleanMessage) {
      onNotify('Please complete your name, email, and message.');
      return;
    }

    const subject = encodeURIComponent(`[${topic}] Portfolio Contact from ${cleanName}`);
    const body = encodeURIComponent(
      `Name: ${cleanName}\nEmail: ${cleanEmail}\nTopic: ${topic}\n\n${cleanMessage}`
    );

    window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
    onNotify('Thank you! Your email client should open with your message ready to send.');
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <>
      {/* CONTACT SECTION */}
      <section id="contact" className="py-16 md:py-20 scroll-mt-16">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-6">
          <div className="mb-10">
            <p className="text-xs font-semibold text-[var(--accent-text)] mb-2">
              08. Connect
            </p>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-[var(--text-primary)]">
              Contact Me
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Contact Info Card */}
            <div className="lg:col-span-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 md:p-8 flex flex-col justify-between gap-6">
              <div>
                <h3 className="text-xl font-semibold text-[var(--text-primary)] mb-3">
                  Get In Touch
                </h3>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)] mb-6">
                  Open to B.Sc. IT internships, entry-level full-stack developer roles, and collaborative web or media projects.
                </p>

                <dl className="space-y-4 text-sm">
                  <div className="border-b border-[var(--border-subtle)] pb-3">
                    <dt className="text-xs text-[var(--text-muted)]">Name</dt>
                    <dd className="font-medium text-[var(--text-primary)] mt-0.5">
                      {PROFILE.fullName}
                    </dd>
                  </div>

                  <div className="border-b border-[var(--border-subtle)] pb-3">
                    <dt className="text-xs text-[var(--text-muted)]">Email</dt>
                    <dd className="flex items-center justify-between gap-2 mt-0.5">
                      <a
                        href={`mailto:${PROFILE.email}`}
                        className="font-medium text-[var(--text-primary)] hover:text-[var(--accent-text)] truncate"
                      >
                        {PROFILE.email}
                      </a>
                      <button
                        type="button"
                        onClick={() => copyText(PROFILE.email, 'email')}
                        aria-label="Copy email"
                        className="p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors"
                      >
                        {copied === 'email' ? (
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </dd>
                  </div>

                  <div className="border-b border-[var(--border-subtle)] pb-3">
                    <dt className="text-xs text-[var(--text-muted)]">Phone</dt>
                    <dd className="flex items-center justify-between gap-2 mt-0.5 font-mono-tabular">
                      <a
                        href={`tel:${PROFILE.phone.replace(/\s+/g, '')}`}
                        className="font-medium text-[var(--text-primary)] hover:text-[var(--accent-text)]"
                      >
                        {PROFILE.phone}
                      </a>
                      <button
                        type="button"
                        onClick={() => copyText(PROFILE.phone, 'phone')}
                        aria-label="Copy phone number"
                        className="p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors"
                      >
                        {copied === 'phone' ? (
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </dd>
                  </div>

                  <div>
                    <dt className="text-xs text-[var(--text-muted)]">College</dt>
                    <dd className="font-medium text-[var(--text-primary)] mt-0.5">
                      {PROFILE.college}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Interactive Contact Composer */}
            <form
              onSubmit={handleSubmit}
              className="lg:col-span-7 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 md:p-8 space-y-5"
            >
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
                  Topic
                </label>
                <div className="flex flex-wrap gap-2">
                  {INQUIRY_TOPICS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTopic(t)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        topic === t
                          ? 'bg-[var(--accent-solid)] text-white border-transparent'
                          : 'bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--accent-text)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
                  >
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your Name"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-text)]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
                  >
                    Your Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Your Email"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-text)]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
                >
                  Your Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Your Message"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-text)]"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[var(--accent-solid)] hover:bg-[var(--accent-solid-hover)] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>Send Message</span>
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* CLEAN FOOTER */}
      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] py-10">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left">
            <h3 className="text-lg font-bold text-[var(--text-primary)]">
              {PROFILE.fullName}
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              {PROFILE.footerSummary}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <a
              href={PROFILE.socials.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
              className="w-10 h-10 rounded-lg border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--accent-text)] hover:border-[var(--accent-text)] transition-colors"
            >
              <Github className="w-4 h-4" />
            </a>
            <a
              href={PROFILE.socials.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn profile"
              className="w-10 h-10 rounded-lg border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--accent-text)] hover:border-[var(--accent-text)] transition-colors"
            >
              <Linkedin className="w-4 h-4" />
            </a>
            <a
              href={PROFILE.socials.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram profile"
              className="w-10 h-10 rounded-lg border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--accent-text)] hover:border-[var(--accent-text)] transition-colors"
            >
              <Instagram className="w-4 h-4" />
            </a>
            <a
              href={PROFILE.socials.email}
              aria-label="Email Amresh Chaurasiya"
              className="w-10 h-10 rounded-lg border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--accent-text)] hover:border-[var(--accent-text)] transition-colors"
            >
              <Mail className="w-4 h-4" />
            </a>
          </div>

          <div className="flex flex-col items-center md:items-end gap-1">
            <p className="text-xs text-[var(--text-muted)]">
              {PROFILE.copyright}
            </p>
            {onOpenStudio && (
              <a
                href="/studio"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenStudio();
                }}
                className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--accent-text)] transition-colors"
              >
                Repository Studio
              </a>
            )}
          </div>
        </div>
      </footer>
    </>
  );
}
