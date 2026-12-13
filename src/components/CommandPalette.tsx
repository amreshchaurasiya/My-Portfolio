import { useEffect } from 'react';
import { X, ArrowRight, Sun, Moon, FileText, Settings2 } from 'lucide-react';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenResume: () => void;
  onOpenStudio?: () => void;
}

const JUMP_ITEMS = [
  { id: 'home', label: 'Home & Hero', keyHint: 'H' },
  { id: 'about', label: 'About Me', keyHint: 'A' },
  { id: 'education', label: 'Education', keyHint: 'E' },
  { id: 'experience', label: 'Experience', keyHint: 'X' },
  { id: 'skills', label: 'Technical Skills', keyHint: 'S' },
  { id: 'showcase', label: 'Circular Project Gallery', keyHint: 'G' },
  { id: 'projects', label: 'Projects Showcase', keyHint: 'P' },
  { id: 'credentials', label: 'Certifications & Strengths', keyHint: 'R' },
  { id: 'contact', label: 'Contact Me', keyHint: 'C' },
];

export function CommandPalette({
  open,
  onClose,
  isDark,
  onToggleTheme,
  onOpenResume,
  onOpenStudio,
}: CommandPaletteProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const jumpTo = (id: string) => {
    onClose();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick navigation and keyboard shortcuts"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-black/65 backdrop-blur-sm p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-subtle)]">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Quick Navigation & Shortcuts
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Press any shortcut key directly on the page to jump
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick navigation"
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3 max-h-[60vh] overflow-y-auto divide-y divide-[var(--border-subtle)]">
          <div className="pb-2 space-y-1">
            {JUMP_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => jumpTo(item.id)}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <ArrowRight className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                  <span>{item.label}</span>
                </span>
                <kbd className="px-2 py-0.5 text-[11px] font-mono-tabular rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-muted)]">
                  {item.keyHint}
                </kbd>
              </button>
            ))}
          </div>

          <div className="pt-2 space-y-1">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenResume();
              }}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                <span>Preview & Download Resume</span>
              </span>
            </button>
            {onOpenStudio && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenStudio();
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Settings2 className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                  <span>Open Repository Studio (/studio)</span>
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                onToggleTheme();
                onClose();
              }}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2">
                {isDark ? (
                  <Sun className="w-3.5 h-3.5 text-[var(--accent-gold-text)]" />
                ) : (
                  <Moon className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                )}
                <span>{isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}</span>
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
