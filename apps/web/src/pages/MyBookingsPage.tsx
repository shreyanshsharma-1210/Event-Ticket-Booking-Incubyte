import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, MapPin, QrCode } from 'lucide-react';
import { useAuth } from '../contexts/auth-context';
import { cancelBooking, fetchMyBookings } from '../services/bookingsService';
import { ApiClientError } from '../services/apiClient';
import type { BookingItem } from '../types/api';
import { formatEventDate, isEventStarted } from '../utils/dates';
import { formatPrice } from '../utils/money';
import { DigitalTicketModal } from '../components/bookings/DigitalTicketModal';
import { EventArtwork } from '../components/brand/EventArtwork';
import { Alert } from '../components/ui/Alert';
import { BookingCardSkeleton } from '../components/ui/Skeleton';
import { Spinner } from '../components/ui/Spinner';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useToast } from '../components/ui/toast-context';

type BookingFilterTab = 'all' | 'upcoming' | 'past' | 'cancelled';

export function MyBookingsPage() {
  const { token } = useAuth();
  const { showToast } = useToast();

  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [activeTab, setActiveTab] = useState<BookingFilterTab>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [activeTicketBookingId, setActiveTicketBookingId] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const loadBookings = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchMyBookings(token);
      setBookings(data);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to load your bookings.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  const handleCancel = async (bookingId: string) => {
    if (!token || cancellingId) return;
    setError(null);
    setActionMessage(null);
    setCancellingId(bookingId);
    try {
      const updated = await cancelBooking(token, bookingId);
      setBookings((prev) =>
        prev.map((item) => (item.id === bookingId ? { ...item, ...updated } : item)),
      );
      setActionMessage('Booking cancelled.');
      showToast('Booking cancelled.', 'success');
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to cancel booking.');
    } finally {
      setCancellingId(null);
    }
  };

  const counts = useMemo(() => {
    let upcoming = 0;
    let past = 0;
    let cancelled = 0;
    for (const b of bookings) {
      if (b.status === 'cancelled') {
        cancelled += 1;
      } else if (b.event?.eventDate && isEventStarted(b.event.eventDate)) {
        past += 1;
      } else {
        upcoming += 1;
      }
    }
    return { all: bookings.length, upcoming, past, cancelled };
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    if (activeTab === 'all') return bookings;
    return bookings.filter((b) => {
      if (activeTab === 'cancelled') return b.status === 'cancelled';
      const started = b.event?.eventDate ? isEventStarted(b.event.eventDate) : false;
      if (activeTab === 'past') return b.status === 'confirmed' && started;
      return b.status === 'confirmed' && !started;
    });
  }, [bookings, activeTab]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="border-b border-[var(--ep-border-subtle)] pb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[var(--ep-accent-gold)]">
            Ticket Ledger
          </p>
          <h1 className="mt-2 font-display text-4xl font-semibold text-[var(--ep-text-primary)]">
            My Bookings
          </h1>
          <p className="mt-2 text-sm text-[var(--ep-text-secondary)]">
            Review your confirmed reservations, price-locked receipts, and past or cancelled
            bookings.
          </p>
        </div>
        <Link
          to="/explore"
          className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--ep-accent-gold)] hover:underline"
        >
          Browse More Events
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[var(--ep-border-neutral)] pb-4">
        {(
          [
            ['all', `All (${counts.all})`],
            ['upcoming', `Upcoming (${counts.upcoming})`],
            ['past', `Past (${counts.past})`],
            ['cancelled', `Cancelled (${counts.cancelled})`],
          ] as const
        ).map(([tab, label]) => {
          const active = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              aria-pressed={active}
              onClick={() => setActiveTab(tab)}
              className={`rounded-full border px-4 py-1.5 text-xs font-medium tracking-[0.04em] transition-colors ${
                active
                  ? 'border-[var(--ep-accent)] bg-[var(--ep-accent)] text-[var(--ep-accent-contrast)]'
                  : 'border-[var(--ep-border-subtle)] bg-[var(--ep-bg-elevated)] text-[var(--ep-text-secondary)] hover:border-[var(--ep-border-strong)] hover:text-[var(--ep-text-primary)]'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {actionMessage && <Alert variant="success">{actionMessage}</Alert>}
      {error && <Alert variant="error">{error}</Alert>}

      {loading ? (
        <div className="space-y-4">
          <Spinner label="Loading your bookings" />
          <BookingCardSkeleton />
          <BookingCardSkeleton />
        </div>
      ) : bookings.length === 0 ? (
        <div className="border border-dashed border-[var(--ep-border-strong)] bg-[var(--ep-bg-elevated)] p-12 text-center space-y-4">
          <h2 className="font-display text-2xl font-medium text-[var(--ep-text-primary)]">
            No bookings yet
          </h2>
          <p className="text-sm text-[var(--ep-text-secondary)]">
            Explore upcoming events and reserve your first seat.
          </p>
          <Link
            to="/"
            className="inline-flex h-10 items-center rounded-full bg-[var(--ep-accent)] px-6 text-xs font-semibold tracking-[0.04em] text-[var(--ep-accent-contrast)] hover:bg-[var(--ep-accent-hover)] transition-colors"
          >
            Browse events
          </Link>
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-elevated)] p-10 text-center text-sm text-[var(--ep-text-secondary)]">
          No bookings in this view.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking) => {
            const isCancelled = booking.status === 'cancelled';
            const started = booking.event?.eventDate
              ? isEventStarted(booking.event.eventDate)
              : false;
            const canCancel = !isCancelled && !started;

            return (
              <article
                key={booking.id}
                className="rounded-xl border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-elevated)] p-6 space-y-5"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                    {booking.event && (
                      <EventArtwork
                        category={booking.event.category}
                        eventCode={booking.event.eventCode}
                        title={booking.event.name}
                        variant="thumb"
                        className="shrink-0 border border-[var(--ep-border-subtle)]"
                      />
                    )}
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--ep-accent-gold)]">
                          {booking.event?.eventCode ?? booking.eventId}
                        </span>
                        <StatusBadge
                          tone={isCancelled ? 'danger' : started ? 'neutral' : 'success'}
                        >
                          {isCancelled ? 'Cancelled' : started ? 'Completed' : 'Confirmed'}
                        </StatusBadge>
                      </div>
                      <h2 className="font-display text-2xl font-semibold text-[var(--ep-text-primary)]">
                        {booking.event?.name ?? 'Event'}
                      </h2>
                      {booking.event && (
                        <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-[var(--ep-text-secondary)]">
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="h-3.5 w-3.5 text-[var(--ep-accent-gold)]" />
                            {booking.event.venue}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <CalendarDays className="h-3.5 w-3.5 text-[var(--ep-accent-gold)]" />
                            {formatEventDate(booking.event.eventDate)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    {!isCancelled && (
                      <button
                        type="button"
                        onClick={() => setActiveTicketBookingId(booking.id)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--ep-accent)] bg-[var(--ep-accent)] px-5 py-2 text-xs font-semibold tracking-[0.04em] text-[var(--ep-accent-contrast)] hover:bg-[var(--ep-accent-hover)] transition-colors"
                      >
                        <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>View Ticket</span>
                      </button>
                    )}

                    {canCancel && (
                      <button
                        type="button"
                        disabled={cancellingId === booking.id}
                        onClick={() => handleCancel(booking.id)}
                        className="rounded-full border border-[var(--ep-danger)]/50 px-5 py-2 text-xs font-semibold tracking-[0.04em] text-[var(--ep-danger)] hover:bg-[var(--ep-danger)]/10 disabled:opacity-50 transition-colors"
                      >
                        {cancellingId === booking.id ? 'Cancelling...' : 'Cancel booking'}
                      </button>
                    )}
                  </div>
                </div>

                <dl className="grid gap-4 border-t border-[var(--ep-border-neutral)] pt-4 text-sm sm:grid-cols-4">
                  <div>
                    <dt className="text-[10px] uppercase tracking-[0.18em] text-[var(--ep-text-muted)]">
                      Tickets
                    </dt>
                    <dd className="mt-1 font-medium text-[var(--ep-text-primary)]">
                      {booking.tickets}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] uppercase tracking-[0.18em] text-[var(--ep-text-muted)]">
                      Unit price snapshot
                    </dt>
                    <dd className="mt-1 font-medium text-[var(--ep-text-primary)]">
                      {formatPrice(booking.unitPriceAtBooking)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] uppercase tracking-[0.18em] text-[var(--ep-text-muted)]">
                      Total price
                    </dt>
                    <dd className="mt-1 font-display text-lg font-semibold text-[var(--ep-accent-gold)]">
                      {formatPrice(booking.totalPrice)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] uppercase tracking-[0.18em] text-[var(--ep-text-muted)]">
                      Booked at
                    </dt>
                    <dd className="mt-1 text-xs text-[var(--ep-text-secondary)]">
                      {formatEventDate(booking.bookedAt)}
                    </dd>
                  </div>
                </dl>
              </article>
            );
          })}
        </div>
      )}

      <DigitalTicketModal
        bookingId={activeTicketBookingId}
        open={Boolean(activeTicketBookingId)}
        onClose={() => setActiveTicketBookingId(null)}
      />
    </div>
  );
}
