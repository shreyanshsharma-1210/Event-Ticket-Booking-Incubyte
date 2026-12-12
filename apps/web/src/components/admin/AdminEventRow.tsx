import { useState, type FormEvent } from 'react';
import type { EventItem } from '../../types/api';
import { formatEventDate } from '../../utils/dates';
import { formatPrice } from '../../utils/money';
import { Alert } from '../ui/Alert';

interface AdminEventRowProps {
  event: EventItem;
  onAddSeats: (eventId: string, seats: number) => Promise<void>;
  onUpdate: (eventId: string, name: string, venue: string, ticketPrice: number) => Promise<void>;
  onDelete: (eventId: string) => Promise<void>;
}

export function AdminEventRow({ event, onAddSeats, onUpdate, onDelete }: AdminEventRowProps) {
  const [seatsInput, setSeatsInput] = useState('10');
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(event.name);
  const [editVenue, setEditVenue] = useState(event.venue);
  const [editPrice, setEditPrice] = useState(String(event.ticketPrice));
  const [rowError, setRowError] = useState<string | null>(null);

  const handleAddSeatsSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setRowError(null);
    const qty = Number(seatsInput);
    if (!Number.isInteger(qty) || qty < 1) {
      setRowError('Please enter at least 1 seat to add.');
      return;
    }
    await onAddSeats(event.id, qty);
  };

  const handleEditSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const price = Number(editPrice);
    if (!editName.trim() || !editVenue.trim() || Number.isNaN(price) || price < 0) return;
    await onUpdate(event.id, editName.trim(), editVenue.trim(), price);
    setEditing(false);
  };

  return (
    <article className="rounded-2xl border border-slate-800 bg-[#111827] p-5 space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase text-[#C7F464]">{event.eventCode}</span>
            <span className="text-xs text-slate-400">• {event.category}</span>
          </div>
          <h3 className="text-lg font-bold text-white">{event.name}</h3>
          <p className="text-xs text-slate-400">
            {event.venue} • {formatEventDate(event.eventDate)}
          </p>
          <p className="mt-1 text-sm text-slate-200">
            {formatPrice(event.ticketPrice)} • <strong>{event.seatsAvailable} seats</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
          >
            {editing ? 'Cancel Edit' : 'Edit'}
          </button>

          {!confirmingDelete ? (
            <button
              type="button"
              onClick={() => setConfirmingDelete(true)}
              className="rounded-lg border border-rose-500/40 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-950/60"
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
                className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-500"
              >
                Confirm Delete
              </button>
              <button
                type="button"
                onClick={() => setConfirmingDelete(false)}
                className="rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs text-slate-300"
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
          className="grid grid-cols-1 gap-3 sm:grid-cols-4 border-t border-slate-800 pt-4"
        >
          <input
            aria-label="Edit event name"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm text-white"
          />
          <input
            aria-label="Edit event venue"
            value={editVenue}
            onChange={(e) => setEditVenue(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm text-white"
          />
          <input
            aria-label="Edit ticket price"
            type="number"
            min="0"
            step="0.01"
            value={editPrice}
            onChange={(e) => setEditPrice(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm text-white"
          />
          <button
            type="submit"
            className="rounded-lg bg-[#C7F464] px-3 py-1.5 text-xs font-bold text-slate-950"
          >
            Save Changes
          </button>
        </form>
      )}

      {rowError && <Alert variant="error">{rowError}</Alert>}

      <form
        onSubmit={handleAddSeatsSubmit}
        noValidate
        className="flex flex-wrap items-end gap-3 border-t border-slate-800 pt-3"
      >
        <div>
          <label
            htmlFor={`add-seats-${event.id}`}
            className="block text-xs font-medium text-slate-400"
          >
            Seats to Add
          </label>
          <input
            id={`add-seats-${event.id}`}
            type="number"
            min={1}
            step={1}
            value={seatsInput}
            onChange={(e) => setSeatsInput(e.target.value)}
            className="mt-1 w-28 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm text-white"
          />
        </div>
        <button
          type="submit"
          className="rounded-lg border border-[#C7F464]/50 px-3.5 py-1.5 text-xs font-bold text-[#C7F464] hover:bg-[#C7F464]/10"
        >
          Add Seats
        </button>
      </form>
    </article>
  );
}
