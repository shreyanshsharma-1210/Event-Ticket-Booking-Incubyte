import { Calendar, MapPin, Minus, Plus, Ticket } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { Alert } from '../components/ui/Alert';
import { Spinner } from '../components/ui/Spinner';
import { useAuth } from '../contexts/auth-context';
import { getErrorMessage } from '../services/apiClient';
import { bookEventTickets } from '../services/bookingsService';
import { fetchUpcomingEvents } from '../services/eventsService';
import type { BookingItem, EventItem } from '../types/api';
import { formatEventDate, isEventStarted } from '../utils/dates';
import { calculateTotalCents, formatCents, formatPrice } from '../utils/money';

export function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const stateEvent = (location.state as { event?: EventItem } | null)?.event ?? null;
  const { token, logout } = useAuth();

  const [event, setEvent] = useState<EventItem | null>(stateEvent);
  const [loading, setLoading] = useState(!stateEvent);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [quantityRaw, setQuantityRaw] = useState('1');
  const [submitting, setSubmitting] = useState(false);
  const [bookError, setBookError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingItem | null>(null);

  useEffect(() => {
    if (stateEvent || !token || !id) return;
    let active = true;
    setLoading(true);
    fetchUpcomingEvents(token, logout)
      .then((list) => {
        if (!active) return;
        const found = list.find((e) => e.id === id) ?? null;
        if (!found) {
          setLoadError('Event not found.');
        } else {
          setEvent(found);
        }
      })
      .catch((err) => {
        if (active) setLoadError(getErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, stateEvent, token, logout]);

  if (loading) return <Spinner label="Loading event details..." />;
  if (loadError || !event) {
    return (
      <div className="space-y-4">
        <Alert variant="error">{loadError ?? 'Event not found.'}</Alert>
        <Link to="/" className="text-sm font-semibold text-[#C7F464] hover:underline">
          ← Back to Events
        </Link>
      </div>
    );
  }

  const started = isEventStarted(event.eventDate);
  const soldOut = event.seatsAvailable === 0;
  const unavailable = started || soldOut;

  const parsedQty = Number(quantityRaw);
  const isWholePositive = Number.isInteger(parsedQty) && parsedQty >= 1;
  let qtyError: string | null = null;
  if (!quantityRaw.trim() || !isWholePositive) {
    qtyError = 'Ticket quantity must be a whole number of at least 1.';
  } else if (parsedQty > event.seatsAvailable) {
    qtyError = `Requested quantity exceeds available seats (${event.seatsAvailable}).`;
  }

  const validQuantity = isWholePositive ? parsedQty : 0;
  const totalCents = calculateTotalCents(event.ticketPrice, validQuantity);

  const handleConfirmBooking = async () => {
    if (!token || unavailable || qtyError || submitting) return;
    setSubmitting(true);
    setBookError(null);
    setConfirmedBooking(null);
    try {
      const booking = await bookEventTickets(token, event.id, validQuantity, logout);
      setConfirmedBooking(booking);
      setEvent((prev) =>
        prev
          ? { ...prev, seatsAvailable: Math.max(0, prev.seatsAvailable - booking.tickets) }
          : prev,
      );
      setQuantityRaw('1');
    } catch (err) {
      setBookError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <Link
        to="/"
        className="inline-block text-sm font-semibold text-slate-400 hover:text-[#C7F464]"
      >
        ← Back to Events
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-3xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="bg-gradient-to-br from-indigo-900/70 via-slate-900 to-[#0B0F19] p-6 sm:p-8 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#C7F464]/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#C7F464]">
                {event.category}
              </span>
              <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-medium text-slate-300">
                {event.eventCode}
              </span>
            </div>
            <h1 className="text-3xl font-extrabold text-white sm:text-4xl">{event.name}</h1>
          </div>

          <div className="p-6 sm:p-8 space-y-4 text-sm text-slate-300">
            <p className="flex items-center gap-3">
              <Calendar className="h-5 w-5 text-[#C7F464]" aria-hidden="true" />
              <span>{formatEventDate(event.eventDate)}</span>
            </p>
            <p className="flex items-center gap-3">
              <MapPin className="h-5 w-5 text-[#C7F464]" aria-hidden="true" />
              <span>{event.venue}</span>
            </p>
            <p className="flex items-center gap-3">
              <Ticket className="h-5 w-5 text-[#C7F464]" aria-hidden="true" />
              <span>
                {soldOut ? 'Sold out' : `${event.seatsAvailable} seats currently available`}
              </span>
            </p>
          </div>
        </div>

        <aside className="rounded-3xl border border-slate-800 bg-[#111827] p-6 space-y-5 h-fit">
          <h2 className="text-lg font-bold text-white">Booking Summary</h2>

          {confirmedBooking && (
            <Alert variant="success">
              Booking confirmed! {confirmedBooking.tickets} ticket(s) — Total{' '}
              {formatPrice(confirmedBooking.totalPrice)}.{' '}
              <Link to="/bookings" className="font-bold underline">
                View My Bookings
              </Link>
            </Alert>
          )}
          {bookError && <Alert variant="error">{bookError}</Alert>}

          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-400">Price per ticket</span>
            <span className="font-semibold text-white">{formatPrice(event.ticketPrice)}</span>
          </div>

          <div>
            <label htmlFor="ticket-quantity" className="block text-sm font-medium text-slate-300">
              Ticket Quantity
            </label>
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                aria-label="Decrease tickets"
                disabled={unavailable || parsedQty <= 1}
                onClick={() =>
                  setQuantityRaw(String(Math.max(1, (isWholePositive ? parsedQty : 1) - 1)))
                }
                className="rounded-xl border border-slate-700 p-2.5 text-slate-200 hover:bg-slate-800 disabled:opacity-40"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <input
                id="ticket-quantity"
                type="number"
                min={1}
                max={event.seatsAvailable}
                step={1}
                disabled={unavailable}
                value={quantityRaw}
                onChange={(e) => setQuantityRaw(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-center text-sm font-bold text-white focus:border-[#C7F464] focus:outline-none"
              />
              <button
                type="button"
                aria-label="Increase tickets"
                disabled={unavailable || parsedQty >= event.seatsAvailable}
                onClick={() =>
                  setQuantityRaw(
                    String(Math.min(event.seatsAvailable, (isWholePositive ? parsedQty : 0) + 1)),
                  )
                }
                className="rounded-xl border border-slate-700 p-2.5 text-slate-200 hover:bg-slate-800 disabled:opacity-40"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {!unavailable && qtyError && <Alert variant="error">{qtyError}</Alert>}

          <div className="border-t border-slate-800 pt-4 flex items-center justify-between">
            <span className="text-sm font-medium text-slate-300">Total Price</span>
            <span data-testid="booking-total" className="text-2xl font-extrabold text-[#C7F464]">
              {formatCents(totalCents)}
            </span>
          </div>

          <button
            type="button"
            disabled={unavailable || Boolean(qtyError) || submitting}
            onClick={() => void handleConfirmBooking()}
            className="w-full rounded-xl bg-[#C7F464] px-4 py-3 text-sm font-bold text-slate-950 transition hover:bg-[#d6f887] disabled:bg-slate-800 disabled:text-slate-400 disabled:cursor-not-allowed"
          >
            {submitting
              ? 'Booking...'
              : started
                ? 'Event Started'
                : soldOut
                  ? 'Sold Out'
                  : 'Confirm Booking'}
          </button>
        </aside>
      </div>
    </div>
  );
}
