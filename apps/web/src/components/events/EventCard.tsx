import { Calendar, MapPin, Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { EventItem } from '../../types/api';
import { formatEventDate, isEventStarted } from '../../utils/dates';
import { formatPrice } from '../../utils/money';

const categoryGradients: Record<string, string> = {
  concert: 'from-fuchsia-900/70 via-indigo-900/60 to-slate-900',
  conference: 'from-cyan-900/70 via-slate-900 to-slate-950',
  sports: 'from-emerald-900/70 via-teal-950 to-slate-900',
  theatre: 'from-amber-900/70 via-rose-950 to-slate-900',
};

export function EventCard({ event }: { event: EventItem }) {
  const started = isEventStarted(event.eventDate);
  const soldOut = event.seatsAvailable === 0;
  const unavailable = started || soldOut;
  const gradient =
    categoryGradients[event.category.toLowerCase()] ?? 'from-slate-800 via-slate-900 to-slate-950';

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-800 bg-[#111827] transition hover:border-[#C7F464]/50">
      <div
        className={`relative h-36 bg-gradient-to-br ${gradient} p-4 flex flex-col justify-between`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-slate-950/70 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#C7F464] backdrop-blur">
            {event.category}
          </span>
          <span className="rounded-full bg-slate-950/70 px-2.5 py-1 text-xs font-medium text-slate-300">
            {event.eventCode}
          </span>
        </div>
        <div className="flex items-center justify-between text-xs font-semibold text-slate-200">
          <span className="inline-flex items-center gap-1">
            <Ticket className="h-3.5 w-3.5 text-[#C7F464]" aria-hidden="true" />
            {soldOut ? 'Sold out' : `${event.seatsAvailable} seats left`}
          </span>
          <span className="text-base font-extrabold text-white">
            {formatPrice(event.ticketPrice)}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
        <div className="space-y-2">
          <h2 className="text-lg font-bold text-white group-hover:text-[#C7F464] transition-colors">
            {event.name}
          </h2>
          <p className="flex items-center gap-2 text-xs text-slate-300">
            <Calendar className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
            <span>{formatEventDate(event.eventDate)}</span>
          </p>
          <p className="flex items-center gap-2 text-xs text-slate-400">
            <MapPin className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
            <span>{event.venue}</span>
          </p>
        </div>

        {unavailable ? (
          <button
            type="button"
            disabled
            className="w-full rounded-xl border border-slate-700 bg-slate-800/70 px-4 py-2.5 text-sm font-semibold text-slate-400 cursor-not-allowed"
          >
            {started ? 'Event Started' : 'Sold Out'}
          </button>
        ) : (
          <Link
            to={`/events/${event.id}`}
            state={{ event }}
            aria-label={`Book ${event.name}`}
            className="block w-full rounded-xl bg-[#C7F464] px-4 py-2.5 text-center text-sm font-bold text-slate-950 transition hover:bg-[#d6f887] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C7F464]"
          >
            Book Tickets
          </Link>
        )}
      </div>
    </article>
  );
}
