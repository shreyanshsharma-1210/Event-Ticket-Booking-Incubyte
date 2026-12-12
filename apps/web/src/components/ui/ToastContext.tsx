import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { ToastContext, type ToastItem } from './toast-context';

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, variant: ToastItem['variant'] = 'info') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, message, variant }]);
      window.setTimeout(() => {
        dismiss(id);
      }, 4200);
    },
    [dismiss],
  );

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-center justify-between gap-3 rounded-2xl border border-[var(--ep-glass-border)] bg-[var(--ep-glass-bg)] px-4 py-3 text-sm text-[var(--ep-text-primary)] shadow-[var(--ep-shadow-elevated)] backdrop-blur-md ep-animate-fade-up"
          >
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${
                  toast.variant === 'error'
                    ? 'bg-[var(--ep-danger)]'
                    : toast.variant === 'success'
                      ? 'bg-[var(--ep-success)]'
                      : 'bg-[var(--ep-accent-gold)]'
                }`}
              />
              <span>{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Dismiss notification"
              className="text-[var(--ep-text-secondary)] hover:text-[var(--ep-text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
