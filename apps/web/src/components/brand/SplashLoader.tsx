import { LoadingEmblem } from './LoadingEmblem';

interface SplashLoaderProps {
  label?: string;
  tagline?: string;
  fullscreen?: boolean;
  exiting?: boolean;
}

/**
 * Theme-aware EventPulse loading experience.
 * Uses Obsidian & Antique Gold in dark mode and Porcelain/White & Petrol Teal in light mode.
 */
export function SplashLoader({
  label = 'Preparing your experience',
  tagline = 'Find your scene. Discover. Book. Experience.',
  fullscreen = false,
  exiting = false,
}: SplashLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className={`flex flex-col items-center justify-center px-6 text-center transition-opacity duration-300 ${
        fullscreen
          ? 'fixed inset-0 z-50 bg-[var(--ep-bg-primary)]'
          : 'mx-auto my-6 max-w-2xl rounded-2xl border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-elevated)] py-14 shadow-[var(--ep-shadow-elevated)]'
      } ${exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
    >
      <div className="flex flex-col items-center gap-5">
        <LoadingEmblem size={fullscreen ? 116 : 84} />

        <div className="ep-animate-wordmark space-y-2">
          <p className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--ep-text-primary)]">
            Evenue
          </p>
          <p className="text-xs italic tracking-[0.04em] text-[var(--ep-text-secondary)]">
            {tagline}
          </p>
        </div>

        <div className="relative mt-1 h-[1.5px] w-48 overflow-hidden bg-[var(--ep-border-subtle)]">
          <div className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-[var(--ep-accent)] to-transparent ep-animate-progress" />
        </div>

        <p className="font-mono-meta text-[11px] uppercase tracking-[0.18em] text-[var(--ep-accent)]">
          {label}
        </p>
      </div>
    </div>
  );
}
