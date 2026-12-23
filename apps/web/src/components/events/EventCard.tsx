import { Link } from 'react-router-dom';
import { CalendarDays, MapPin, ArrowUpRight } from 'lucide-react';
import type { EventItem } from '../../types/api';
import { formatEventDate, isEventStarted } from '../../utils/dates';
import { formatPrice } from '../../utils/money';
import { EventArtwork } from '../brand/EventArtwork';
import { StatusBadge } from '../ui/StatusBadge';

interface EventCardProps {
  event: EventItem;
}

export function EventCard({ event }: EventCardProps) {
  const started = isEventStarted(event.eventDate);
  const soldOut = event.seatsAvailable <= 0;

  return (
    <article className="group flex flex-col justify-between overflow-hidden rounded-xl border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-elevated)] transition-all duration-300 hover:border-[var(--ep-border-strong)]">
      <div>
        <div className="relative overflow-hidden">
          <EventArtwork
            category={event.category}
            eventCode={event.eventCode}
            title={event.name}
            variant="card"
            className="transition-transform duration-500 group-hover:scale-[1.02]"
          />
        </div>

        <div className="p-5 sm:p-6 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="font-mono-meta truncate text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--ep-accent)]">
              {event.eventCode}
            </p>
            {started ? (
              <StatusBadge tone="neutral">Event started</StatusBadge>
            ) : event.isPaused ? (
              <StatusBadge tone="gold">Paused</StatusBadge>
            ) : soldOut ? (
              <StatusBadge tone="danger">SOLD OUT</StatusBadge>
            ) : (
              <StatusBadge tone="success">
                {event.seatsAvailable} {event.seatsAvailable === 1 ? 'seat' : 'seats'} left
              </StatusBadge>
            )}
          </div>

          <h3 className="font-display text-xl leading-snug text-[var(--ep-text-primary)] group-hover:text-[var(--ep-accent)] transition-colors">
            {event.name}
          </h3>

          <div className="space-y-1.5 text-sm text-[var(--ep-text-secondary)]">
            <p className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--ep-accent)]" />
              <span className="truncate">{event.venue}</span>
            </p>
            <p className="font-mono-meta flex items-center gap-2 text-xs">
              <CalendarDays className="h-3.5 w-3.5 shrink-0 text-[var(--ep-accent)]" />
              <span>{formatEventDate(event.eventDate)}</span>
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-[var(--ep-border-neutral)] px-5 py-4 sm:px-6">
        <div>
          <span className="font-mono-meta block text-[10px] uppercase tracking-[0.16em] text-[var(--ep-text-muted)]">
            From
          </span>
          <span className="text-lg font-semibold tabular-nums tracking-tight text-[var(--ep-text-primary)]">
            {formatPrice(event.ticketPrice)}
          </span>
        </div>

        {started || soldOut ? (
          <button
            type="button"
            disabled
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--ep-border-neutral)] bg-[var(--ep-bg-subtle)] px-4 text-xs font-medium tracking-[0.04em] text-[var(--ep-text-muted)] cursor-not-allowed"
          >
            {started ? 'Event started' : 'Sold out'}
          </button>
        ) : (
          <Link
            to={`/events/${event.id}`}
            aria-label={`Book ${event.name}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--ep-border-strong)] bg-transparent px-4 text-xs font-semibold tracking-[0.04em] text-[var(--ep-accent)] hover:bg-[var(--ep-accent)] hover:text-[var(--ep-accent-contrast)] transition-colors"
          >
            <span>View details</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    </article>
  );
}
