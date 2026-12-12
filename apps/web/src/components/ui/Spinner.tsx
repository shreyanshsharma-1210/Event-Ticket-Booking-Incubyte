interface SpinnerProps {
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Page and section-level beat-style progress loader.
 * Keeps route and data-fetch loading distinct from the app-startup SplashLoader.
 */
export function Spinner({ label = 'Loading...', size = 'md' }: SpinnerProps) {
  const paddingClass = size === 'sm' ? 'py-5' : 'py-8';
  const barWidthClass = size === 'lg' ? 'w-48' : 'w-36';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className={`flex flex-col items-center justify-center gap-3 px-6 text-center ${paddingClass}`}
    >
      <div
        className={`relative h-[1.5px] ${barWidthClass} overflow-hidden bg-[var(--ep-border-subtle)]`}
      >
        <div className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-[var(--ep-accent)] to-transparent ep-animate-progress" />
      </div>
      <span className="font-mono-meta text-[11px] uppercase tracking-[0.16em] text-[var(--ep-text-secondary)]">
        {label}
      </span>
    </div>
  );
}
