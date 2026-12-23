import { useState, type FormEvent } from 'react';
import type { EventItem } from '../../types/api';
import { formatEventDate, isEventStarted } from '../../utils/dates';
import { formatPrice } from '../../utils/money';
import { EventArtwork } from '../brand/EventArtwork';
import { Alert } from '../ui/Alert';
import { StatusBadge } from '../ui/StatusBadge';

interface AdminEventRowProps {
  event: EventItem;
  bookingCount?: number;
  ticketsBooked?: number;
  onAddSeats: (eventId: string, seats: number) => Promise<void>;
  onUpdate: (eventId: string, name: string, venue: string, ticketPrice: number) => Promise<void>;
  onTogglePause?: (eventId: string, isPaused: boolean) => Promise<void>;
  onDelete: (eventId: string) => Promise<void>;
}

export function AdminEventRow({
  event,
  bookingCount = 0,
  ticketsBooked = 0,
  onAddSeats,
  onUpdate,
  onTogglePause,
  onDelete,
}: AdminEventRowProps) {
  const [seatsInput, setSeatsInput] = useState('10');
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(event.name);
  const [editVenue, setEditVenue] = useState(event.venue);
  const [editPrice, setEditPrice] = useState(String(event.ticketPrice));
  const [rowError, setRowError] = useState<string | null>(null);

  const started = isEventStarted(event.eventDate);
  const totalSeats = event.seatsAvailable + ticketsBooked;

  const handleAddSeatsSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setRowError(null);
    const qty = Number(seatsInput);
    if (seatsInput === '' || !Number.isInteger(qty) || qty < 1 || qty > 1_000_000) {
      setRowError('Please enter at least 1 seat (up to 1,000,000 whole seats) to add.');
      return;
    }
    await onAddSeats(event.id, qty);
  };

  const handleEditSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setRowError(null);
    const trimmedName = editName.trim();
    const trimmedVenue = editVenue.trim();
    const price = Number(editPrice);

    if (!trimmedName || trimmedName.length > 200) {
      setRowError('Event name is required (max 200 characters).');
      return;
    }
    if (!trimmedVenue || trimmedVenue.length > 200) {
      setRowError('Event venue is required (max 200 characters).');
      return;
    }
    if (editPrice === '' || Number.isNaN(price) || price < 0 || price > 99_999_999.99) {
      setRowError('Ticket price must be between 0 and 99,999,999.99.');
      return;
    }
    await onUpdate(event.id, trimmedName, trimmedVenue, price);
    setEditing(false);
  };

  return (
    <article className="rounded-xl border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-elevated)] p-5 sm:p-6 space-y-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <EventArtwork
            category={event.category}
            eventCode={event.eventCode}
            title={event.name}
            variant="thumb"
            className="shrink-0 rounded-lg border border-[var(--ep-border-subtle)]"
          />
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-meta text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--ep-accent)]">
                {event.eventCode}
              </span>
              <StatusBadge tone="neutral">{event.category}</StatusBadge>
              {event.isPaused && <StatusBadge tone="gold">Paused</StatusBadge>}
              {started ? (
                <StatusBadge tone="neutral">Started</StatusBadge>
              ) : event.seatsAvailable === 0 ? (
                <StatusBadge tone="danger">Sold out</StatusBadge>
              ) : event.seatsAvailable <= 5 ? (
                <StatusBadge tone="gold">Low inventory</StatusBadge>
              ) : (
                <StatusBadge tone="success">Upcoming</StatusBadge>
              )}
            </div>
            <h3 className="font-display text-xl text-[var(--ep-text-primary)]">{event.name}</h3>
            <p className="text-xs text-[var(--ep-text-secondary)]">
              {event.venue} •{' '}
              <span className="font-mono-meta">{formatEventDate(event.eventDate)}</span>
            </p>
            <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-xs text-[var(--ep-text-primary)]">
              <span>
                Price: <strong>{formatPrice(event.ticketPrice)}</strong>
              </span>
              <span>
                Available: <strong>{event.seatsAvailable} seats</strong>
              </span>
              <span>
                Total capacity: <strong>{totalSeats}</strong>
              </span>
              <span>
                Confirmed bookings: <strong>{bookingCount}</strong> ({ticketsBooked} tickets)
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onTogglePause && (
            <button
              type="button"
              onClick={() => onTogglePause(event.id, !event.isPaused)}
              className="rounded-full border border-[var(--ep-border-subtle)] px-4 py-1.5 text-xs font-medium tracking-[0.04em] text-[var(--ep-text-primary)] hover:border-[var(--ep-accent)] transition-colors"
            >
              {event.isPaused ? 'Resume' : 'Pause'}
            </button>
          )}

          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            className="rounded-full border border-[var(--ep-border-subtle)] px-4 py-1.5 text-xs font-medium tracking-[0.04em] text-[var(--ep-text-primary)] hover:border-[var(--ep-accent)] transition-colors"
          >
            {editing ? 'Cancel Edit' : 'Edit'}
          </button>

          {!confirmingDelete ? (
            <button
              type="button"
              onClick={() => setConfirmingDelete(true)}
              className="rounded-full border border-[var(--ep-danger)]/45 px-4 py-1.5 text-xs font-medium tracking-[0.04em] text-[var(--ep-danger)] hover:bg-[var(--ep-danger)]/10 transition-colors"
            >
              Delete
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={async () => {
                  await onDelete(event.id);
                  setConfirmingDelete(false);
                }}
                className="rounded-full bg-[var(--ep-danger)] px-4 py-1.5 text-xs font-semibold tracking-[0.04em] text-white hover:opacity-90"
              >
                Confirm Delete
              </button>
              <button
                type="button"
                onClick={() => setConfirmingDelete(false)}
                className="rounded-full border border-[var(--ep-border-subtle)] px-3.5 py-1.5 text-xs text-[var(--ep-text-secondary)]"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {editing && (
        <form
          onSubmit={handleEditSubmit}
          className="grid gap-3 border-t border-[var(--ep-border-neutral)] pt-4 sm:grid-cols-4"
        >
          <input
            aria-label="Edit event name"
            type="text"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            className="rounded-lg border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-primary)] px-3 py-2 text-sm text-[var(--ep-text-primary)]"
          />
          <input
            aria-label="Edit venue"
            type="text"
            value={editVenue}
            onChange={(e) => setEditVenue(e.target.value)}
            className="rounded-lg border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-primary)] px-3 py-2 text-sm text-[var(--ep-text-primary)]"
          />
          <input
            aria-label="Edit ticket price (INR ₹)"
            type="number"
            min="0"
            step="0.01"
            value={editPrice}
            onChange={(e) => setEditPrice(e.target.value)}
            className="rounded-lg border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-primary)] px-3 py-2 text-sm text-[var(--ep-text-primary)]"
          />
          <button
            type="submit"
            className="rounded-full bg-[var(--ep-accent)] px-5 py-2 text-xs font-semibold tracking-[0.04em] text-[var(--ep-accent-contrast)] hover:bg-[var(--ep-accent-hover)] transition-colors"
          >
            Save Changes
          </button>
        </form>
      )}

      <form
        noValidate
        onSubmit={handleAddSeatsSubmit}
        className="flex flex-wrap items-center gap-3 border-t border-[var(--ep-border-neutral)] pt-4"
      >
        <label
          htmlFor={`add-seats-${event.id}`}
          className="font-mono-meta text-xs uppercase tracking-[0.12em] text-[var(--ep-text-secondary)]"
        >
          Seats to add
        </label>
        <input
          id={`add-seats-${event.id}`}
          type="number"
          min="1"
          step="1"
          value={seatsInput}
          onChange={(e) => setSeatsInput(e.target.value)}
          className="w-24 rounded-lg border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-primary)] px-3 py-1.5 text-sm text-[var(--ep-text-primary)]"
        />
        <button
          type="submit"
          className="rounded-full border border-[var(--ep-border-strong)] px-4 py-1.5 text-xs font-semibold tracking-[0.04em] text-[var(--ep-accent)] hover:bg-[var(--ep-accent)] hover:text-[var(--ep-accent-contrast)] transition-colors"
        >
          + Add Seats
        </button>
      </form>

      {rowError && <Alert variant="error">{rowError}</Alert>}
    </article>
  );
}
