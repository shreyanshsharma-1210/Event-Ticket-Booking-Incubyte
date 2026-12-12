import { useState } from 'react';
import { getEventImageSrc } from '../../utils/eventImages';

interface EventArtworkProps {
  category: string;
  eventCode?: string;
  title?: string;
  variant?: 'card' | 'hero' | 'banner' | 'thumb';
  priority?: 'eager' | 'lazy';
  className?: string;
}

/**
 * Renders the event's dedicated local photograph with stable dimensions,
 * proper object-cover cropping, and a graceful SVG fallback only when an
 * image is unavailable or fails to load.
 */
export function EventArtwork({
  category,
  eventCode,
  title,
  variant = 'card',
  priority = 'lazy',
  className = '',
}: EventArtworkProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const imageSrc = getEventImageSrc(eventCode, title);
  const normalized = category.trim().toLowerCase();

  const sizeClass =
    variant === 'hero'
      ? 'h-full min-h-[340px]'
      : variant === 'banner'
        ? 'h-64 sm:h-80'
        : variant === 'thumb'
          ? 'h-24 w-36 sm:h-28 sm:w-44'
          : 'h-52 w-full';

  const showPhoto = Boolean(imageSrc) && !imgFailed;

  const getMotif = () => {
    if (
      normalized.includes('music') ||
      normalized.includes('concert') ||
      normalized.includes('festival')
    ) {
      return (
        <>
          <circle cx="320" cy="120" r="145" stroke="#D4B483" strokeOpacity="0.24" strokeWidth="1" />
          <circle cx="320" cy="120" r="95" stroke="#D4B483" strokeOpacity="0.4" strokeWidth="1.2" />
          <path
            d="M60 220 Q160 150 260 205 T460 175"
            stroke="#D4B483"
            strokeOpacity="0.55"
            strokeWidth="1.5"
            fill="none"
          />
        </>
      );
    }
    if (
      normalized.includes('tech') ||
      normalized.includes('ai') ||
      normalized.includes('conference')
    ) {
      return (
        <>
          <rect
            x="230"
            y="36"
            width="168"
            height="168"
            transform="rotate(18 314 120)"
            stroke="#D4B483"
            strokeOpacity="0.32"
            strokeWidth="1.2"
          />
          <circle cx="314" cy="120" r="6" fill="#D4B483" fillOpacity="0.85" />
        </>
      );
    }
    return (
      <>
        <circle cx="330" cy="120" r="110" stroke="#D4B483" strokeOpacity="0.35" strokeWidth="1.2" />
        <polygon
          points="330,30 410,120 330,210 250,120"
          stroke="#F7F4EC"
          strokeOpacity="0.24"
          strokeWidth="1"
          fill="none"
        />
      </>
    );
  };

  return (
    <div
      className={`relative overflow-hidden bg-[#121212] ${sizeClass} ${className}`}
      aria-label={title ? `${title} artwork` : `${category} artwork`}
    >
      {showPhoto ? (
        <img
          src={imageSrc!}
          alt={title ? `${title} — ${category}` : category}
          loading={priority}
          decoding="async"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
        />
      ) : (
        <svg
          viewBox="0 0 480 260"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <rect width="480" height="260" fill="#121212" />
          {getMotif()}
        </svg>
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
      {variant !== 'thumb' && (
        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
          <span className="font-mono-meta inline-flex items-center rounded-full border border-white/25 bg-[#090909]/65 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-[#F7F4EC] backdrop-blur-md">
            {category}
          </span>
        </div>
      )}
    </div>
  );
}
