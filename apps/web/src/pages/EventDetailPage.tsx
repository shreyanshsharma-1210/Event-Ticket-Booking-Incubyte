import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, CheckCircle2, MapPin, Minus, Plus, Ticket } from 'lucide-react';
import { useAuth } from '../contexts/auth-context';
import { fetchUpcomingEvents } from '../services/eventsService';
import { bookEventTickets } from '../services/bookingsService';
import { ApiClientError } from '../services/apiClient';
import type { BookingItem, EventItem } from '../types/api';
import { formatEventDate, isEventStarted } from '../utils/dates';
import { calculateTotalCents, formatCents, formatPrice } from '../utils/money';
import { EventArtwork } from '../components/brand/EventArtwork';
import { DigitalTicketModal } from '../components/bookings/DigitalTicketModal';
import { EventCard } from '../components/events/EventCard';
import { Alert } from '../components/ui/Alert';
import { Modal } from '../components/ui/Modal';
import { Spinner } from '../components/ui/Spinner';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useToast } from '../components/ui/toast-context';

const MAX_TICKETS_PER_BOOKING = 5;

export function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { token } = useAuth();
  const { showToast } = useToast();

  const [event, setEvent] = useState<EventItem | null>(null);
  const [relatedEvents, setRelatedEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [tickets, setTickets] = useState(1);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [pausedModalOpen, setPausedModalOpen] = useState(false);
  const [maxTicketsModalOpen, setMaxTicketsModalOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingItem | null>(null);
  const [successOpen, setSuccessOpen] = useState(false);
  const [ticketModalOpen, setTicketModalOpen] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!token || !id) return;
      setLoading(true);
      setError(null);
      setConfirmedBooking(null);
      setBookingError(null);
      setTickets(1);
      try {
        const list = await fetchUpcomingEvents(token);
        if (!active) return;
        const match = list.find((item) => item.id === id) ?? null;
        if (!match) {
          setError('Event not found.');
        } else {
          setEvent(match);
          const related = list
            .filter((item) => item.id !== match.id && item.seatsAvailable > 0)
            .sort((a, b) =>
              a.category === match.category ? -1 : b.category === match.category ? 1 : 0,
            )
            .slice(0, 3);
          setRelatedEvents(related);
        }
      } catch (err) {
        if (!active) return;
        setError(err instanceof ApiClientError ? err.message : 'Unable to load event details.');
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [id, token]);

  const started = event ? isEventStarted(event.eventDate) : false;
  const soldOut = event ? event.seatsAvailable <= 0 : false;
  const canBook = Boolean(event && !started && !soldOut);

  const totalFormatted = useMemo(() => {
    if (!event) return formatPrice(0);
    return formatCents(calculateTotalCents(event.ticketPrice, tickets));
  }, [event, tickets]);

  const handleOpenReview = () => {
    if (!event || submitting) return;
    setBookingError(null);

    if (event.isPaused) {
      setPausedModalOpen(true);
      return;
    }

    if (!Number.isInteger(tickets) || tickets < 1) {
      setBookingError('Ticket quantity must be at least 1.');
      return;
    }
    if (tickets > MAX_TICKETS_PER_BOOKING) {
      setMaxTicketsModalOpen(true);
      return;
    }
    if (tickets > event.seatsAvailable) {
      setBookingError(`Only ${event.seatsAvailable} seats remain.`);
      return;
    }

    setReviewOpen(true);
  };

  const handleConfirmBooking = async () => {
    if (!token || !event || submitting) return;
    setBookingError(null);

    if (!Number.isInteger(tickets) || tickets < 1) {
      setBookingError('Ticket quantity must be at least 1.');
      setReviewOpen(false);
      return;
    }
    if (tickets > MAX_TICKETS_PER_BOOKING) {
      setReviewOpen(false);
      setMaxTicketsModalOpen(true);
      return;
    }
    if (tickets > event.seatsAvailable) {
      setBookingError(`Only ${event.seatsAvailable} seats remain.`);
      setReviewOpen(false);
      return;
    }

    setSubmitting(true);
    try {
      const booking = await bookEventTickets(token, event.id, tickets);
      setReviewOpen(false);
      setConfirmedBooking(booking);
      setSuccessOpen(true);
      setEvent((prev) =>
        prev ? { ...prev, seatsAvailable: Math.max(0, prev.seatsAvailable - tickets) } : prev,
      );
      showToast('Booking confirmed!', 'success');
    } catch (err) {
      setReviewOpen(false);
      if (err instanceof ApiClientError && err.code === 'EVENT_PAUSED') {
        setEvent((prev) => (prev ? { ...prev, isPaused: true } : prev));
        setPausedModalOpen(true);
        return;
      }
      setBookingError(
        err instanceof ApiClientError ? err.message : 'Booking could not be completed.',
      );
      // Refresh event availability in case seats changed before confirmation
      try {
        const refreshed = await fetchUpcomingEvents(token);
        const updated = refreshed.find((item) => item.id === event.id);
        if (updated) {
          setEvent(updated);
          setTickets((prev) => Math.min(prev, Math.max(1, updated.seatsAvailable)));
        }
      } catch {
        // Ignore secondary refresh errors; primary bookingError is already displayed
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <Spinner label="Preparing event details" size="lg" />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 space-y-4">
        <Alert variant="error">{error ?? 'Event not found.'}</Alert>
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-[var(--ep-accent-gold)] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to events</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-12">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-[var(--ep-text-secondary)] hover:text-[var(--ep-accent-gold)] transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to events</span>
      </Link>

      {/* Editorial Banner & Details */}
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7 space-y-6">
          <div className="overflow-hidden rounded-2xl border border-[var(--ep-border-strong)]">
            <EventArtwork
              category={event.category}
              eventCode={event.eventCode}
              title={event.name}
              variant="banner"
              priority="eager"
            />
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono-meta text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--ep-accent)]">
                {event.eventCode}
              </span>
              <StatusBadge tone="neutral">{event.category}</StatusBadge>
              {event.isPaused && <StatusBadge tone="gold">Paused</StatusBadge>}
              {started ? (
                <StatusBadge tone="neutral">Event started</StatusBadge>
              ) : soldOut ? (
                <StatusBadge tone="danger">Sold out</StatusBadge>
              ) : (
                <StatusBadge tone="success">{event.seatsAvailable} seats available</StatusBadge>
              )}
            </div>

            <h1 className="font-display text-3xl font-semibold leading-tight text-[var(--ep-text-primary)] sm:text-5xl">
              {event.name}
            </h1>

            <div className="grid gap-4 border-y border-[var(--ep-border-subtle)] py-5 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ep-accent-gold)]" />
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--ep-text-muted)]">
                    Venue
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-[var(--ep-text-primary)]">
                    {event.venue}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ep-accent-gold)]" />
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--ep-text-muted)]">
                    Date &amp; Time
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-[var(--ep-text-primary)]">
                    {formatEventDate(event.eventDate)}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2 text-sm leading-relaxed text-[var(--ep-text-secondary)]">
              <h2 className="font-display text-xl font-semibold text-[var(--ep-text-primary)]">
                Experience Overview
              </h2>
              <p>
                Every reservation on Evenue locks your ticket price at booking time and reserves
                seats atomically inside PostgreSQL. Eligible confirmed bookings may be cancelled
                prior to the event start time from your My Bookings ledger.
              </p>
            </div>
          </div>
        </div>

        {/* Checkout & Booking Summary Panel */}
        <aside className="min-w-0 lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-[var(--ep-glass-border)] bg-[var(--ep-glass-bg)] p-6 sm:p-8 shadow-[var(--ep-shadow-elevated)] backdrop-blur-md space-y-6">
            <div className="flex items-baseline justify-between border-b border-[var(--ep-border-subtle)] pb-4">
              <div>
                <p className="font-mono-meta text-[10px] uppercase tracking-[0.18em] text-[var(--ep-text-muted)]">
                  Ticket Price
                </p>
                <p className="font-display text-3xl text-[var(--ep-text-primary)]">
                  {formatPrice(event.ticketPrice)}
                </p>
              </div>
              <span className="font-mono-meta text-xs text-[var(--ep-text-secondary)]">
                {event.seatsAvailable} seats currently available
              </span>
            </div>

            {started && (
              <Alert variant="info">Event started — bookings are closed for this event.</Alert>
            )}
            {!started && soldOut && (
              <Alert variant="error">Sold out — no seats are currently available.</Alert>
            )}

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="ticket-quantity"
                  className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--ep-text-secondary)]"
                >
                  Ticket quantity
                </label>
                <div className="inline-flex items-center overflow-hidden rounded-full border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-elevated)]">
                  <button
                    type="button"
                    aria-label="Decrease tickets"
                    disabled={!canBook || tickets <= 1 || submitting}
                    onClick={() => setTickets((q) => Math.max(1, q - 1))}
                    className="p-2.5 pl-3.5 text-[var(--ep-text-primary)] hover:bg-[var(--ep-bg-subtle)] disabled:opacity-40"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <input
                    id="ticket-quantity"
                    type="number"
                    min={1}
                    max={Math.max(1, event.seatsAvailable)}
                    disabled={!canBook || submitting}
                    value={tickets}
                    onChange={(e) => {
                      const val = Number.parseInt(e.target.value, 10);
                      setTickets(Number.isNaN(val) ? 1 : Math.max(1, val));
                    }}
                    className="font-mono-meta w-12 bg-transparent text-center text-sm font-semibold text-[var(--ep-text-primary)] focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label="Increase tickets"
                    disabled={!canBook || tickets >= event.seatsAvailable || submitting}
                    onClick={() => {
                      if (tickets >= MAX_TICKETS_PER_BOOKING) {
                        setMaxTicketsModalOpen(true);
                        return;
                      }
                      setTickets((q) => Math.min(event.seatsAvailable, q + 1));
                    }}
                    className="p-2.5 pr-3.5 text-[var(--ep-text-primary)] hover:bg-[var(--ep-bg-subtle)] disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="space-y-2 border-t border-[var(--ep-border-neutral)] pt-4 text-sm">
                <div className="flex justify-between text-[var(--ep-text-secondary)]">
                  <span>
                    {tickets} × {formatPrice(event.ticketPrice)}
                  </span>
                  <span>{totalFormatted}</span>
                </div>
                <div className="flex items-baseline justify-between pt-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--ep-text-secondary)]">
                    Total Amount
                  </span>
                  <span
                    data-testid="booking-total"
                    className="font-display text-2xl text-[var(--ep-accent)]"
                  >
                    {totalFormatted}
                  </span>
                </div>
              </div>

              {!started && !soldOut && tickets > event.seatsAvailable && (
                <Alert variant="error">
                  Requested quantity exceeds available seats ({event.seatsAvailable} available).
                </Alert>
              )}

              {bookingError && <Alert variant="error">{bookingError}</Alert>}

              <button
                type="button"
                disabled={
                  !canBook ||
                  submitting ||
                  (tickets > event.seatsAvailable &&
                    event.seatsAvailable <= MAX_TICKETS_PER_BOOKING)
                }
                onClick={handleOpenReview}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--ep-accent)] px-6 text-xs font-semibold tracking-[0.06em] text-[var(--ep-accent-contrast)] hover:bg-[var(--ep-accent-hover)] disabled:cursor-not-allowed disabled:opacity-45 transition-colors"
              >
                <Ticket className="h-4 w-4" />
                <span>{started ? 'Event started' : soldOut ? 'Sold out' : 'Book Tickets'}</span>
              </button>
            </div>

            {confirmedBooking && !successOpen && (
              <div
                role="status"
                className="border border-[var(--ep-success)]/45 bg-[var(--ep-success)]/10 p-4 space-y-3 ep-animate-fade-up"
              >
                <div className="flex items-center gap-2 text-[var(--ep-success)]">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <p className="text-xs font-semibold uppercase tracking-[0.16em]">
                    Booking Confirmed
                  </p>
                </div>
                <div className="space-y-1 text-xs text-[var(--ep-text-primary)]">
                  <p>
                    Reference: <strong className="font-mono">{confirmedBooking.id}</strong>
                  </p>
                  <p>
                    {confirmedBooking.tickets}{' '}
                    {confirmedBooking.tickets === 1 ? 'ticket' : 'tickets'} • Total{' '}
                    <strong>{formatPrice(confirmedBooking.totalPrice)}</strong>
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setTicketModalOpen(true)}
                    className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--ep-accent)] underline underline-offset-4"
                  >
                    View Ticket
                  </button>
                  <Link
                    to="/bookings"
                    className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--ep-text-secondary)] underline underline-offset-4"
                  >
                    My Bookings
                  </Link>
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Related Experiences */}
      {relatedEvents.length > 0 && (
        <section className="space-y-6 border-t border-[var(--ep-border-subtle)] pt-10">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[var(--ep-accent-gold)]">
              Continue Exploring
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-[var(--ep-text-primary)]">
              Related Experiences
            </h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {relatedEvents.map((rel) => (
              <EventCard key={rel.id} event={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Booking Paused Dialog */}
      <Modal
        open={pausedModalOpen}
        onClose={() => setPausedModalOpen(false)}
        title="Booking Paused"
        subtitle={event.name}
      >
        <div className="space-y-5">
          <p className="text-sm text-[var(--ep-text-secondary)]">
            Booking is currently paused for this event.
          </p>
          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => setPausedModalOpen(false)}
              className="h-11 rounded-full bg-[var(--ep-accent)] px-7 text-xs font-semibold tracking-[0.06em] text-[var(--ep-accent-contrast)] hover:bg-[var(--ep-accent-hover)] transition-colors"
            >
              OK
            </button>
          </div>
        </div>
      </Modal>

      {/* Max Tickets Limit Dialog */}
      <Modal
        open={maxTicketsModalOpen}
        onClose={() => {
          setMaxTicketsModalOpen(false);
          setTickets((q) => Math.min(q, MAX_TICKETS_PER_BOOKING));
        }}
        title="Ticket Limit Reached"
        subtitle={`Maximum ${MAX_TICKETS_PER_BOOKING} tickets per booking`}
      >
        <div className="space-y-5">
          <p className="text-sm text-[var(--ep-text-secondary)]">
            Not more than {MAX_TICKETS_PER_BOOKING} tickets can be bought at a time.
          </p>
          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => {
                setMaxTicketsModalOpen(false);
                setTickets((q) => Math.min(q, MAX_TICKETS_PER_BOOKING));
              }}
              className="h-11 rounded-full bg-[var(--ep-accent)] px-7 text-xs font-semibold tracking-[0.06em] text-[var(--ep-accent-contrast)] hover:bg-[var(--ep-accent-hover)] transition-colors"
            >
              OK
            </button>
          </div>
        </div>
      </Modal>

      {/* Booking Review Dialog */}
      <Modal
        open={reviewOpen}
        onClose={() => {
          if (!submitting) setReviewOpen(false);
        }}
        title="Review Your Booking"
        subtitle="Verify your selection before confirming."
      >
        <div className="space-y-5">
          <div className="rounded-xl border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-subtle)] p-4 space-y-2.5">
            <p className="font-display text-xl font-semibold text-[var(--ep-text-primary)]">
              {event.name}
            </p>
            <div className="space-y-1 text-xs text-[var(--ep-text-secondary)]">
              <p className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[var(--ep-accent)]" />
                {event.venue}
              </p>
              <p className="flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5 text-[var(--ep-accent)]" />
                {formatEventDate(event.eventDate)}
              </p>
            </div>
          </div>

          <dl className="space-y-2.5 text-sm">
            <div className="flex justify-between text-[var(--ep-text-secondary)]">
              <dt>Ticket quantity</dt>
              <dd className="font-mono-meta font-semibold text-[var(--ep-text-primary)]">
                {tickets}
              </dd>
            </div>
            <div className="flex justify-between text-[var(--ep-text-secondary)]">
              <dt>Price per ticket</dt>
              <dd className="font-medium text-[var(--ep-text-primary)]">
                {formatPrice(event.ticketPrice)}
              </dd>
            </div>
            <div className="flex items-baseline justify-between border-t border-[var(--ep-border-subtle)] pt-3">
              <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--ep-text-secondary)]">
                Total Amount
              </dt>
              <dd className="font-display text-2xl font-semibold text-[var(--ep-accent)]">
                {totalFormatted}
              </dd>
            </div>
          </dl>

          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={submitting}
              onClick={() => setReviewOpen(false)}
              className="h-11 rounded-full border border-[var(--ep-border-strong)] px-6 text-xs font-semibold tracking-[0.04em] text-[var(--ep-text-primary)] hover:bg-[var(--ep-bg-subtle)] disabled:opacity-45 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={handleConfirmBooking}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[var(--ep-accent)] px-7 text-xs font-semibold tracking-[0.06em] text-[var(--ep-accent-contrast)] hover:bg-[var(--ep-accent-hover)] disabled:cursor-not-allowed disabled:opacity-60 transition-colors"
            >
              {submitting && (
                <span
                  aria-hidden="true"
                  className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
                />
              )}
              <span>{submitting ? 'Confirming...' : 'Confirm Booking'}</span>
            </button>
          </div>
        </div>
      </Modal>

      {/* Booking Confirmed Success Dialog */}
      <Modal
        open={successOpen && Boolean(confirmedBooking)}
        onClose={() => setSuccessOpen(false)}
        title="Booking Confirmed"
        subtitle="Your seats are reserved."
      >
        {confirmedBooking && (
          <div className="space-y-6 text-center">
            <div
              data-testid="booking-success-checkmark"
              className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[var(--ep-success)]/40 bg-[var(--ep-success)]/10 text-[var(--ep-success)]"
            >
              <svg
                className="h-8 w-8"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 13l4 4L19 7" className="ep-animate-checkmark" />
              </svg>
            </div>

            <div className="space-y-2">
              <p className="font-display text-2xl font-semibold text-[var(--ep-text-primary)]">
                {event.name}
              </p>
              <p className="text-xs text-[var(--ep-text-secondary)]">
                {event.venue} • {formatEventDate(event.eventDate)}
              </p>
              <p className="font-mono-meta text-xs text-[var(--ep-text-secondary)]">
                Booking Reference:{' '}
                <strong className="text-[var(--ep-text-primary)]">{confirmedBooking.id}</strong>
              </p>
              <p className="text-sm font-medium text-[var(--ep-text-primary)]">
                {confirmedBooking.tickets} {confirmedBooking.tickets === 1 ? 'ticket' : 'tickets'} •{' '}
                <span className="text-[var(--ep-accent)]">
                  {formatPrice(confirmedBooking.totalPrice)}
                </span>
              </p>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-[var(--ep-border-subtle)] pt-4 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={() => setSuccessOpen(false)}
                className="h-11 rounded-full border border-[var(--ep-border-strong)] px-6 text-xs font-semibold tracking-[0.04em] text-[var(--ep-text-primary)] hover:bg-[var(--ep-bg-subtle)] transition-colors"
              >
                Done
              </button>
              <button
                type="button"
                onClick={() => {
                  setSuccessOpen(false);
                  setTicketModalOpen(true);
                }}
                className="h-11 rounded-full bg-[var(--ep-accent)] px-7 text-xs font-semibold tracking-[0.06em] text-[var(--ep-accent-contrast)] hover:bg-[var(--ep-accent-hover)] transition-colors"
              >
                View Ticket
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Digital QR Ticket Viewer */}
      <DigitalTicketModal
        bookingId={confirmedBooking?.id ?? null}
        open={ticketModalOpen}
        onClose={() => setTicketModalOpen(false)}
      />
    </div>
  );
}
