import { useId } from 'react';
import { useTheme } from '../../contexts/theme-context';

interface LoadingEmblemProps {
  size?: number;
  className?: string;
}

/**
 * Branded EventPulse loading emblem.
 * Theme-aware: Antique Gold on Obsidian in dark mode,
 * Petrol Teal / Deep Forest on Porcelain/White in light mode.
 */
export function LoadingEmblem({ size = 112, className = '' }: LoadingEmblemProps) {
  const { resolvedTheme } = useTheme();
  const isLight = resolvedTheme === 'light';
  const uid = useId().replace(/:/g, '');
  const goldGradId = `ep-emblem-gold-${uid}`;
  const ringGradId = `ep-emblem-ring-${uid}`;
  const shimmerGradId = `ep-emblem-shimmer-${uid}`;
  const perfMaskId = `ep-emblem-perfs-${uid}`;
  const emblemClipId = `ep-emblem-clip-${uid}`;

  const ePath =
    'M34 40C34 35.8 37.3 32.8 42.5 32.8C54.5 32.8 68.5 33.2 80 27.6C76.8 35.6 70.4 39.6 60.2 40.5L45.2 41.7V52.1L63 50.8C68.1 50.4 72.3 48.6 75.8 45.7C73.2 53 67.5 56.8 58.6 57.5L45.2 58.5V71.2L62.3 70C70.6 69.4 76.3 66.2 81.4 61.1C77.3 72.6 68 79 54 79.6C45.2 80 38.8 80.9 33.6 84.1C34 73.8 34 56.6 34 40Z';

  const markStart = isLight ? '#245B57' : '#F1DCB4';
  const markMid = isLight ? '#245B57' : '#D4B483';
  const markEnd = isLight ? '#183D38' : '#9A743B';
  const outerRingColor = isLight ? '#245B57' : '#D4B483';
  const shimmerColor = isLight ? '#FFFFFF' : '#F7F4EC';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      data-testid="loading-emblem"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient
          id={goldGradId}
          x1="24"
          y1="22"
          x2="96"
          y2="98"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor={markStart} />
          <stop offset="48%" stopColor={markMid} />
          <stop offset="100%" stopColor={markEnd} />
        </linearGradient>

        <linearGradient
          id={ringGradId}
          x1="14"
          y1="14"
          x2="106"
          y2="106"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor={markMid} stopOpacity="0.9" />
          <stop offset="50%" stopColor={markStart} stopOpacity="0.45" />
          <stop offset="100%" stopColor={markEnd} stopOpacity="0.9" />
        </linearGradient>

        <linearGradient id={shimmerGradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={shimmerColor} stopOpacity="0" />
          <stop offset="50%" stopColor={shimmerColor} stopOpacity="0.5" />
          <stop offset="100%" stopColor={shimmerColor} stopOpacity="0" />
        </linearGradient>

        <mask id={perfMaskId}>
          <rect width="120" height="120" fill="white" />
          <circle cx="38" cy="48" r="2.2" fill="black" />
          <circle cx="38" cy="60" r="2.2" fill="black" />
          <circle cx="38" cy="72" r="2.2" fill="black" />
        </mask>

        <clipPath id={emblemClipId}>
          <path d={ePath} />
        </clipPath>
      </defs>

      {/* Outer subtle ambient halo */}
      <circle
        cx="60"
        cy="60"
        r="51"
        stroke={outerRingColor}
        strokeOpacity="0.18"
        strokeWidth="0.75"
      />

      {/* Animated circular halo ring */}
      <circle
        cx="60"
        cy="60"
        r="46"
        stroke={`url(#${ringGradId})`}
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeDasharray="289"
        transform="rotate(-90 60 60)"
        className="ep-animate-halo-draw"
      />

      {/* Ribbon E monogram optically centered inside the 60,60 halo */}
      <g transform="translate(3.5 3.5)">
        <g mask={`url(#${perfMaskId})`} className="ep-animate-emblem-fade">
          <path d={ePath} fill={`url(#${goldGradId})`} />

          {/* Soft travelling metallic shimmer */}
          <g clipPath={`url(#${emblemClipId})`}>
            <rect
              x="-40"
              y="20"
              width="50"
              height="80"
              transform="skewX(-18)"
              fill={`url(#${shimmerGradId})`}
              className="ep-animate-emblem-shimmer"
            />
          </g>
        </g>
      </g>
    </svg>
  );
}
