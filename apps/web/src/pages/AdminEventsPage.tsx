import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { AdminEventRow } from '../components/admin/AdminEventRow';
import { Alert } from '../components/ui/Alert';
import { Spinner } from '../components/ui/Spinner';
import { useAuth } from '../contexts/auth-context';
import { getErrorMessage } from '../services/apiClient';
import {
  addSeatsToEvent,
  createEvent,
  deleteEvent,
  fetchUpcomingEvents,
  updateEvent,
} from '../services/eventsService';
import type { EventItem } from '../types/api';

export function AdminEventsPage() {
  const { token, logout } = useAuth();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [eventCode, setEventCode] = useState('');
  const [name, setName] = useState('');
  const [venue, setVenue] = useState('');
  const [category, setCategory] = useState('concert');
  const [eventDate, setEventDate] = useState('');
  const [ticketPrice, setTicketPrice] = useState('');
  const [seatsAvailable, setSeatsAvailable] = useState('');

  const loadEvents = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const list = await fetchUpcomingEvents(token, logout);
      setEvents(list);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [token, logout]);

  useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setError(null);
    setNotice(null);

    const priceNum = Number(ticketPrice);
    const seatsNum = Number(seatsAvailable);
    if (
      !eventCode.trim() ||
      !name.trim() ||
      !venue.trim() ||
      !eventDate ||
      Number.isNaN(priceNum) ||
      priceNum < 0 ||
      !Number.isInteger(seatsNum) ||
      seatsNum < 0
    ) {
      setError('Please provide valid event details, non-negative price, and whole-number seats.');
      return;
    }

    try {
      const created = await createEvent(
        token,
        {
          eventCode: eventCode.trim(),
          name: name.trim(),
          venue: venue.trim(),
          category,
          eventDate: new Date(eventDate).toISOString(),
          ticketPrice: priceNum,
          seatsAvailable: seatsNum,
        },
        logout,
      );
      setEvents((prev) => [...prev, created]);
      setEventCode('');
      setName('');
      setVenue('');
      setEventDate('');
      setTicketPrice('');
      setSeatsAvailable('');
      setNotice(`Created event ${created.eventCode}.`);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleAddSeats = async (eventId: string, seats: number) => {
    if (!token) return;
    setError(null);
    setNotice(null);
    try {
      const updated = await addSeatsToEvent(token, eventId, seats, logout);
      setEvents((prev) => prev.map((ev) => (ev.id === eventId ? updated : ev)));
      setNotice(`Added ${seats} seats to ${updated.name}.`);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleUpdate = async (
    eventId: string,
    nextName: string,
    nextVenue: string,
    nextPrice: number,
  ) => {
    if (!token) return;
    setError(null);
    setNotice(null);
    try {
      const updated = await updateEvent(
        token,
        eventId,
        { name: nextName, venue: nextVenue, ticketPrice: nextPrice },
        logout,
      );
      setEvents((prev) => prev.map((ev) => (ev.id === eventId ? updated : ev)));
      setNotice(`Updated ${updated.name}.`);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleDelete = async (eventId: string) => {
    if (!token) return;
    setError(null);
    setNotice(null);
    try {
      await deleteEvent(token, eventId, logout);
      setEvents((prev) => prev.filter((ev) => ev.id !== eventId));
      setNotice('Event deleted.');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-white sm:text-3xl">Admin Event Management</h1>
        <p className="mt-1 text-sm text-slate-400">
          Create upcoming events, adjust details, add seats, or remove unbooked events.
        </p>
      </div>

      {notice && <Alert variant="success">{notice}</Alert>}
      {error && <Alert variant="error">{error}</Alert>}

      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-slate-800 bg-[#111827] p-6 space-y-4"
        noValidate
      >
        <h2 className="text-lg font-bold text-white">Create New Event</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="admin-code" className="block text-xs font-medium text-slate-300">
              Event Code
            </label>
            <input
              id="admin-code"
              value={eventCode}
              onChange={(e) => setEventCode(e.target.value)}
              placeholder="CONF-2026-01"
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label htmlFor="admin-name" className="block text-xs font-medium text-slate-300">
              Event Name
            </label>
            <input
              id="admin-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Tech Summit"
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label htmlFor="admin-venue" className="block text-xs font-medium text-slate-300">
              Venue
            </label>
            <input
              id="admin-venue"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="Bengaluru Arena"
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label htmlFor="admin-category" className="block text-xs font-medium text-slate-300">
              Category
            </label>
            <select
              id="admin-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
            >
              <option value="concert">concert</option>
              <option value="conference">conference</option>
              <option value="sports">sports</option>
              <option value="theatre">theatre</option>
            </select>
          </div>
          <div>
            <label htmlFor="admin-date" className="block text-xs font-medium text-slate-300">
              Event Date
            </label>
            <input
              id="admin-date"
              type="datetime-local"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label htmlFor="admin-price" className="block text-xs font-medium text-slate-300">
              Ticket Price ($)
            </label>
            <input
              id="admin-price"
              type="number"
              min="0"
              step="0.01"
              value={ticketPrice}
              onChange={(e) => setTicketPrice(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label htmlFor="admin-seats" className="block text-xs font-medium text-slate-300">
              Initial Seats
            </label>
            <input
              id="admin-seats"
              type="number"
              min="0"
              step="1"
              value={seatsAvailable}
              onChange={(e) => setSeatsAvailable(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              className="w-full rounded-xl bg-[#C7F464] px-4 py-2 text-sm font-bold text-slate-950 hover:bg-[#d6f887]"
            >
              Create Event
            </button>
          </div>
        </div>
      </form>

      {loading ? (
        <Spinner label="Loading managed events..." />
      ) : (
        <div className="space-y-4">
          {events.map((event) => (
            <AdminEventRow
              key={event.id}
              event={event}
              onAddSeats={handleAddSeats}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
