import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidthClass?: string;
  children: ReactNode;
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  maxWidthClass = 'max-w-lg',
  children,
}: ModalProps) {
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ep-modal-title"
      onClick={onClose}
    >
      <div
        className={`w-full ${maxWidthClass} max-h-[90vh] overflow-y-auto rounded-2xl border border-[var(--ep-border-strong)] bg-[var(--ep-bg-elevated)] p-6 sm:p-8 shadow-[var(--ep-shadow-elevated)] ep-animate-fade-up`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--ep-border-subtle)] pb-4">
          <div>
            <h2
              id="ep-modal-title"
              className="font-display text-2xl font-semibold text-[var(--ep-text-primary)]"
            >
              {title}
            </h2>
            {subtitle && <p className="mt-1 text-sm text-[var(--ep-text-secondary)]">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--ep-border-subtle)] text-[var(--ep-text-secondary)] hover:border-[var(--ep-accent)] hover:bg-[var(--ep-bg-subtle)] hover:text-[var(--ep-text-primary)] focus-visible:outline-2 focus-visible:outline-[var(--ep-accent)] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}
