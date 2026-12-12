import { useId } from 'react';
import { useTheme } from '../../contexts/theme-context';

interface EventPulseLogoProps {
  variant?: 'full' | 'monogram' | 'wordmark';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  tone?: 'auto' | 'dark' | 'light';
  animated?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: { icon: 28, text: 'text-[19px]' },
  md: { icon: 34, text: 'text-2xl' },
  lg: { icon: 48, text: 'text-3xl' },
  xl: { icon: 72, text: 'text-4xl' },
};

const IMG_HEIGHT_MAP = {
  sm: 'h-7',
  md: 'h-9',
  lg: 'h-12',
  xl: 'h-16',
};

export function EventPulseLogo({
  variant = 'full',
  size = 'md',
  tone = 'auto',
  animated = false,
  className = '',
}: EventPulseLogoProps) {
  const { resolvedTheme } = useTheme();
  const uid = useId().replace(/:/g, '');
  const { icon, text } = SIZE_MAP[size];

  const isLight = tone === 'light' || (tone === 'auto' && resolvedTheme === 'light');

  const wordmarkColor = isLight ? '#172322' : '#F7F4EC';
  const markStart = isLight ? '#245B57' : '#E7CFA4';
  const markMid = isLight ? '#245B57' : '#D4B483';
  const markEnd = isLight ? '#183D38' : '#A98245';

  const gradId = `ep-ribbon-${uid}`;
  const maskId = `ep-perfs-${uid}`;

  const monogram = (
    <svg
      width={icon}
      height={icon}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${animated ? 'ep-animate-monogram' : ''}`}
    >
      <defs>
        <linearGradient id={gradId} x1="10" y1="8" x2="54" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={markStart} />
          <stop offset="50%" stopColor={markMid} />
          <stop offset="100%" stopColor={markEnd} />
        </linearGradient>
        <mask id={maskId}>
          <rect width="64" height="64" fill="white" />
          <circle cx="17" cy="24" r="1.7" fill="black" />
          <circle cx="17" cy="32" r="1.7" fill="black" />
          <circle cx="17" cy="40" r="1.7" fill="black" />
        </mask>
      </defs>
      <g mask={`url(#${maskId})`} transform="translate(0 -1.4)">
        <path
          d="M14 19C14 15.8 16.5 13.5 20.5 13.5C30 13.5 41 13.8 50 9.5C47.5 15.8 42.5 18.8 34.5 19.5L22.5 20.5V28.5L36.5 27.5C40.5 27.2 43.8 25.8 46.5 23.5C44.5 29.2 40 32.2 33 32.8L22.5 33.6V43.5L36 42.5C42.5 42 47 39.5 51 35.5C47.8 44.5 40.5 49.5 29.5 50C22.5 50.3 17.5 51 13.5 53.5C13.8 45.5 14 32 14 19Z"
          fill={`url(#${gradId})`}
        />
      </g>
    </svg>
  );

  if (variant === 'monogram') {
    return (
      <span className={`inline-flex items-center ${className}`} aria-label="Evenue">
        {monogram}
      </span>
    );
  }

  if (variant === 'full') {
    return (
      <span
        className={`inline-flex items-center leading-none ${
          isLight
            ? 'rounded-full bg-[#090909] px-3 py-1 border border-[var(--ep-border-strong)]'
            : ''
        } ${className}`}
      >
        <img
          src="/brand/evenue-logo.png"
          alt="Evenue"
          className={`${IMG_HEIGHT_MAP[size]} w-auto object-contain select-none`}
        />
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-2.5 leading-none ${className}`}>
      <span
        className={`font-display ${text} font-semibold tracking-tight leading-none`}
        style={{ color: wordmarkColor }}
      >
        Evenue
      </span>
    </span>
  );
}
