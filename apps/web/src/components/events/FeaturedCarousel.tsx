import { useEffect, useMemo, useRef, useState, type TouchEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import type { EventItem } from '../../types/api';
import { formatEventDate, isEventStarted } from '../../utils/dates';
import { formatPrice } from '../../utils/money';
import { EventArtwork } from '../brand/EventArtwork';
import { StatusBadge } from '../ui/StatusBadge';

export const CAROUSEL_INTERVAL_MS = 3000;

/**
 * Selects 3-5 eligible upcoming, non-sold-out events, prioritizing variety
 * across categories and cities/venues.
 */
export function selectFeaturedEvents(events: EventItem[], maxSlides = 5): EventItem[] {
  const eligible = events.filter((ev) => !isEventStarted(ev.eventDate) && ev.seatsAvailable > 0);
  if (eligible.length <= maxSlides) {
    return eligible;
  }

  const picked: EventItem[] = [];
  const usedIds = new Set<string>();
  const usedCategories = new Set<string>();

  for (const ev of eligible) {
    if (picked.length >= maxSlides) break;
    const cat = ev.category.toLowerCase();
    if (!usedCategories.has(cat)) {
      picked.push(ev);
      usedIds.add(ev.id);
      usedCategories.add(cat);
    }
  }

  for (const ev of eligible) {
    if (picked.length >= maxSlides) break;
    if (!usedIds.has(ev.id)) {
      picked.push(ev);
      usedIds.add(ev.id);
    }
  }

  return picked;
}

function prefersReducedMotion(): boolean {
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  return false;
}

interface FeaturedCarouselProps {
  events: EventItem[];
}

export function FeaturedCarousel({ events }: FeaturedCarouselProps) {
  const slides = useMemo(() => selectFeaturedEvents(events, 5), [events]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const safeIndex = slides.length > 0 ? activeIndex % slides.length : 0;

  // Including safeIndex resets the 3s autoplay timer whenever the user navigates manually
  useEffect(() => {
    if (slides.length <= 1 || paused || prefersReducedMotion()) {
      return undefined;
    }
    const timer = window.setTimeout(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, CAROUSEL_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [slides.length, paused, safeIndex]);

  if (slides.length === 0) {
    return null;
  }

  const current = slides[safeIndex]!;

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };

  const handleTouchStart = (e: TouchEvent<HTMLElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
    setPaused(true);
  };

  const handleTouchEnd = (e: TouchEvent<HTMLElement>) => {
    if (touchStartX.current !== null) {
      const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
      const delta = endX - touchStartX.current;
      if (Math.abs(delta) > 40) {
        if (delta < 0) goNext();
        else goPrev();
      }
    }
    touchStartX.current = null;
    setPaused(false);
  };

  return (
    <section
      aria-label="Featured events"
      aria-roledescription="carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="space-y-4"
    >
      <div className="overflow-hidden rounded-2xl border border-[var(--ep-border-strong)] bg-[var(--ep-bg-elevated)] shadow-[var(--ep-shadow-elevated)]">
        <div
          key={current.id}
          className="grid transition-opacity duration-500 ease-out ep-animate-fade-up lg:grid-cols-12"
        >
          <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-7 space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <StatusBadge tone="gold">Featured Showcase</StatusBadge>
                <span className="font-mono-meta text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--ep-text-secondary)]">
                  {current.eventCode}
                </span>
                <span className="font-mono-meta text-[11px] uppercase tracking-[0.14em] text-[var(--ep-text-muted)]">
                  {safeIndex + 1} / {slides.length}
                </span>
              </div>

              <Link to={`/events/${current.id}`} className="block group">
                <h1 className="font-display text-3xl leading-[1.08] tracking-[-0.015em] text-[var(--ep-text-primary)] group-hover:text-[var(--ep-accent)] transition-colors sm:text-5xl lg:text-[3.25rem]">
                  {current.name}
                </h1>
              </Link>

              <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-[var(--ep-text-secondary)]">
                <span className="inline-flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[var(--ep-accent)]" />
                  {current.venue}
                </span>
                <span className="font-mono-meta inline-flex items-center gap-2 text-xs">
                  <CalendarDays className="h-4 w-4 text-[var(--ep-accent)]" />
                  {formatEventDate(current.eventDate)}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--ep-border-neutral)] pt-6">
              <div>
                <p className="font-mono-meta text-[10px] uppercase tracking-[0.18em] text-[var(--ep-text-muted)]">
                  Starting from
                </p>
                <p className="text-2xl font-semibold tabular-nums tracking-tight text-[var(--ep-accent)]">
                  {formatPrice(current.ticketPrice)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to={`/events/${current.id}`}
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-[var(--ep-accent)] px-6 text-xs font-semibold tracking-[0.04em] text-[var(--ep-accent-contrast)] hover:bg-[var(--ep-accent-hover)] transition-colors"
                >
                  <span>Reserve Seats</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to={`/events/${current.id}`}
                  className="inline-flex h-11 items-center rounded-full border border-[var(--ep-border-strong)] px-6 text-xs font-medium tracking-[0.04em] text-[var(--ep-text-primary)] hover:border-[var(--ep-accent)] hover:text-[var(--ep-accent)] transition-colors"
                >
                  View Details
                </Link>
              </div>
            </div>
          </div>

          <Link to={`/events/${current.id}`} className="relative block lg:col-span-5">
            <EventArtwork
              category={current.category}
              eventCode={current.eventCode}
              title={current.name}
              variant="hero"
              priority="eager"
            />
            <div className="pointer-events-none absolute top-4 right-4 rounded-full border border-white/25 bg-[#090909]/65 px-3.5 py-1 text-[10px] font-mono-meta uppercase tracking-[0.14em] text-[#F7F4EC] backdrop-blur-md">
              {current.seatsAvailable} seats left
            </div>
          </Link>
        </div>
      </div>

      {slides.length > 1 && (
        <div className="flex items-center justify-between gap-4 px-1">
          <div
            className="flex items-center gap-2"
            role="tablist"
            aria-label="Featured event slides"
          >
            {slides.map((slide, idx) => {
              const active = idx === safeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Show featured event ${idx + 1}: ${slide.name}`}
                  onClick={() => setActiveIndex(idx)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    active
                      ? 'w-7 bg-[var(--ep-accent)]'
                      : 'w-2 bg-[var(--ep-border-strong)] hover:bg-[var(--ep-accent)]/70'
                  }`}
                />
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous featured event"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-elevated)] text-[var(--ep-text-secondary)] hover:border-[var(--ep-accent)] hover:text-[var(--ep-text-primary)] transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next featured event"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-elevated)] text-[var(--ep-text-secondary)] hover:border-[var(--ep-accent)] hover:text-[var(--ep-text-primary)] transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
