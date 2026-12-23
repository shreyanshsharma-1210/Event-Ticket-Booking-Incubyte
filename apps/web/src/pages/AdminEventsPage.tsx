import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Search } from 'lucide-react';
import { useAuth } from '../contexts/auth-context';
import {
  addSeatsToEvent,
  createEvent,
  deleteEvent,
  fetchUpcomingEvents,
  setEventPaused,
  updateEvent,
} from '../services/eventsService';
import {
  fetchAdminBookings,
  fetchAdminOverview,
  type AdminBookingItem,
  type AdminOverviewStats,
} from '../services/adminService';
import { ApiClientError } from '../services/apiClient';
import type { EventItem } from '../types/api';
import { formatEventDate, isEventStarted } from '../utils/dates';
import { formatPrice } from '../utils/money';
import { AdminEventRow } from '../components/admin/AdminEventRow';
import { Alert } from '../components/ui/Alert';
import { Spinner } from '../components/ui/Spinner';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useToast } from '../components/ui/toast-context';

type AdminTab = 'overview' | 'events' | 'create' | 'bookings';
type EventStatusFilter = 'all' | 'upcoming' | 'paused' | 'low' | 'sold-out';
type EventSort = 'date-asc' | 'date-desc' | 'price-asc' | 'price-desc' | 'seats-desc';

export function AdminEventsPage() {
  const { token } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [events, setEvents] = useState<EventItem[]>([]);
  const [overview, setOverview] = useState<AdminOverviewStats | null>(null);
  const [bookings, setBookings] = useState<AdminBookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Event filtering
  const [eventSearch, setEventSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<EventStatusFilter>('all');
  const [sortBy, setSortBy] = useState<EventSort>('date-asc');

  // Bookings filtering
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState<'all' | 'confirmed' | 'cancelled'>(
    'all',
  );

  // Create form
  const [eventCode, setEventCode] = useState('');
  const [name, setName] = useState('');
  const [venue, setVenue] = useState('');
  const [category, setCategory] = useState('concert');
  const [eventDate, setEventDate] = useState('');
  const [ticketPrice, setTicketPrice] = useState('');
  const [seatsAvailable, setSeatsAvailable] = useState('');
  const [creating, setCreating] = useState(false);

  const loadDashboard = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const eventsData = await fetchUpcomingEvents(token);
      setEvents(eventsData);

      // Load real admin overview & bookings (fail gracefully if mocked in unit tests)
      const [overviewRes, bookingsRes] = await Promise.allSettled([
        fetchAdminOverview(token),
        fetchAdminBookings(token),
      ]);
      if (overviewRes.status === 'fulfilled' && overviewRes.value) {
        setOverview(overviewRes.value);
      }
      if (bookingsRes.status === 'fulfilled' && Array.isArray(bookingsRes.value)) {
        setBookings(bookingsRes.value);
      }
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to load events.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const computedStats = useMemo(() => {
    const fallbackUpcoming = events.filter((e) => !isEventStarted(e.eventDate)).length;
    const fallbackSoldOut = events.filter((e) => e.seatsAvailable === 0).length;
    return {
      totalEvents: overview?.totalEvents ?? events.length,
      upcomingEvents: overview?.upcomingEvents ?? fallbackUpcoming,
      soldOutEvents: overview?.soldOutEvents ?? fallbackSoldOut,
      totalBookings: overview?.totalBookings ?? bookings.length,
      confirmedBookings:
        overview?.confirmedBookings ?? bookings.filter((b) => b.status === 'confirmed').length,
      cancelledBookings:
        overview?.cancelledBookings ?? bookings.filter((b) => b.status === 'cancelled').length,
      totalTicketsBooked: overview?.totalTicketsBooked ?? 0,
      confirmedSalesTotal: overview?.confirmedSalesTotal ?? 0,
    };
  }, [overview, events, bookings]);

  const categories = useMemo(
    () => Array.from(new Set(events.map((e) => e.category))).sort(),
    [events],
  );

  const filteredEvents = useMemo(() => {
    const q = eventSearch.trim().toLowerCase();
    const cityQ = cityFilter.trim().toLowerCase();
    const filtered = events.filter((ev) => {
      if (q && !ev.name.toLowerCase().includes(q) && !ev.eventCode.toLowerCase().includes(q)) {
        return false;
      }
      if (categoryFilter && ev.category.toLowerCase() !== categoryFilter.toLowerCase()) {
        return false;
      }
      if (cityQ && !ev.venue.toLowerCase().includes(cityQ)) {
        return false;
      }
      if (statusFilter === 'paused' && !ev.isPaused) return false;
      if (statusFilter === 'sold-out' && ev.seatsAvailable !== 0) return false;
      if (statusFilter === 'low' && (ev.seatsAvailable === 0 || ev.seatsAvailable > 5)) {
        return false;
      }
      if (statusFilter === 'upcoming' && isEventStarted(ev.eventDate)) return false;
      return true;
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'date-desc':
          return new Date(b.eventDate).getTime() - new Date(a.eventDate).getTime();
        case 'price-asc':
          return a.ticketPrice - b.ticketPrice;
        case 'price-desc':
          return b.ticketPrice - a.ticketPrice;
        case 'seats-desc':
          return b.seatsAvailable - a.seatsAvailable;
        case 'date-asc':
        default:
          return new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime();
      }
    });
  }, [events, eventSearch, categoryFilter, cityFilter, statusFilter, sortBy]);

  const filteredBookings = useMemo(() => {
    const q = bookingSearch.trim().toLowerCase();
    return bookings.filter((b) => {
      if (bookingStatusFilter !== 'all' && b.status !== bookingStatusFilter) return false;
      if (!q) return true;
      return (
        b.id.toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q) ||
        b.customerEmail.toLowerCase().includes(q) ||
        b.eventName.toLowerCase().includes(q) ||
        b.eventVenue.toLowerCase().includes(q)
      );
    });
  }, [bookings, bookingSearch, bookingStatusFilter]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!token || creating) return;
    setError(null);
    setFeedback(null);

    const trimmedCode = eventCode.trim();
    const trimmedName = name.trim();
    const trimmedVenue = venue.trim();
    const trimmedCategory = category.trim();

    if (!trimmedCode || !trimmedName || !trimmedVenue || !trimmedCategory || !eventDate) {
      setError('All event fields are required.');
      return;
    }
    if (
      trimmedCode.length > 64 ||
      trimmedName.length > 200 ||
      trimmedVenue.length > 200 ||
      trimmedCategory.length > 80
    ) {
      setError('One or more event fields exceed maximum allowed length.');
      return;
    }

    const parsedDate = new Date(eventDate);
    if (Number.isNaN(parsedDate.getTime())) {
      setError('Please provide a valid event date and time.');
      return;
    }
    if (parsedDate.getTime() <= Date.now()) {
      setError('Event date and time must be in the future.');
      return;
    }

    const parsedPrice = Number(ticketPrice);
    const parsedSeats = Number(seatsAvailable);
    if (
      ticketPrice === '' ||
      Number.isNaN(parsedPrice) ||
      parsedPrice < 0 ||
      parsedPrice > 99_999_999.99
    ) {
      setError('Ticket price must be between 0 and 99,999,999.99.');
      return;
    }
    if (
      seatsAvailable === '' ||
      !Number.isInteger(parsedSeats) ||
      parsedSeats < 0 ||
      parsedSeats > 1_000_000
    ) {
      setError('Initial seats must be a non-negative whole number (up to 1,000,000).');
      return;
    }

    setCreating(true);
    try {
      const created = await createEvent(token, {
        eventCode: eventCode.trim(),
        name: name.trim(),
        venue: venue.trim(),
        category: category.trim(),
        eventDate: parsedDate.toISOString(),
        ticketPrice: parsedPrice,
        seatsAvailable: parsedSeats,
      });
      setEvents((prev) => [...prev, created]);
      setEventCode('');
      setName('');
      setVenue('');
      setEventDate('');
      setTicketPrice('');
      setSeatsAvailable('');
      setFeedback(`Event "${created.name}" created.`);
      showToast(`Event "${created.name}" created.`, 'success');
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Failed to create event.');
    } finally {
      setCreating(false);
    }
  };

  const handleAddSeats = async (eventId: string, seats: number) => {
    if (!token) return;
    setError(null);
    setFeedback(null);
    try {
      const updated = await addSeatsToEvent(token, eventId, seats);
      setEvents((prev) => prev.map((ev) => (ev.id === eventId ? updated : ev)));
      setFeedback(`Added ${seats} seats to "${updated.name}".`);
      showToast(`Added ${seats} seats.`, 'success');
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to add seats.');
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
    setFeedback(null);
    try {
      const updated = await updateEvent(token, eventId, {
        name: nextName,
        venue: nextVenue,
        ticketPrice: nextPrice,
      });
      setEvents((prev) => prev.map((ev) => (ev.id === eventId ? updated : ev)));
      setFeedback(
        `Updated "${updated.name}". Historical bookings retain their original booking-time prices.`,
      );
      showToast(`Updated "${updated.name}".`, 'success');
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to update event.');
    }
  };

  const handleTogglePause = async (eventId: string, isPaused: boolean) => {
    if (!token) return;
    setError(null);
    setFeedback(null);
    try {
      const updated = await setEventPaused(token, eventId, isPaused);
      setEvents((prev) => prev.map((ev) => (ev.id === eventId ? updated : ev)));
      const msg = isPaused
        ? `Paused "${updated.name}". Bookings are currently on hold.`
        : `Resumed "${updated.name}". Bookings are now open.`;
      setFeedback(msg);
      showToast(msg, 'info');
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to update pause status.');
    }
  };

  const handleDelete = async (eventId: string) => {
    if (!token) return;
    setError(null);
    setFeedback(null);
    try {
      await deleteEvent(token, eventId);
      setEvents((prev) => prev.filter((ev) => ev.id !== eventId));
      setFeedback('Event deleted.');
      showToast('Event deleted.', 'info');
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to delete event.');
    }
  };

  const inputClass =
    'mt-1.5 w-full rounded-lg border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-primary)] px-3.5 py-2 text-sm text-[var(--ep-text-primary)] focus:border-[var(--ep-accent)] focus:outline-none';
  const labelClass =
    'font-mono-meta block text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--ep-text-secondary)]';

  const showOverviewAndManagement = activeTab === 'overview';

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col gap-4 border-b border-[var(--ep-border-subtle)] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono-meta text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--ep-accent)]">
            Curator Console
          </p>
          <h1 className="mt-2 font-display text-4xl text-[var(--ep-text-primary)]">
            Admin Event Management
          </h1>
          <p className="mt-2 text-sm text-[var(--ep-text-secondary)]">
            Monitor live inventory, manage upcoming experiences, and inspect customer bookings.
          </p>
        </div>

        <Link
          to="/"
          className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--ep-border-strong)] px-5 text-xs font-medium tracking-[0.04em] text-[var(--ep-text-primary)] hover:border-[var(--ep-accent)] hover:text-[var(--ep-accent)] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Return to Store</span>
        </Link>
      </div>

      {/* Admin Sub-Navigation */}
      <nav aria-label="Admin sections" className="flex flex-wrap gap-2">
        {(
          [
            ['overview', 'Overview'],
            ['events', `Manage Events (${events.length})`],
            ['create', 'New Event'],
            ['bookings', `Bookings (${bookings.length})`],
          ] as const
        ).map(([tab, label]) => {
          const active = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              aria-pressed={active}
              onClick={() => setActiveTab(tab)}
              className={`rounded-full border px-5 py-2 text-xs font-medium tracking-[0.04em] transition-colors ${
                active
                  ? 'border-[var(--ep-accent)] bg-[var(--ep-accent)] text-[var(--ep-accent-contrast)]'
                  : 'border-[var(--ep-border-subtle)] bg-[var(--ep-bg-elevated)] text-[var(--ep-text-secondary)] hover:border-[var(--ep-border-strong)] hover:text-[var(--ep-text-primary)]'
              }`}
            >
              {label}
            </button>
          );
        })}
      </nav>

      {feedback && <Alert variant="success">{feedback}</Alert>}
      {error && <Alert variant="error">{error}</Alert>}

      {/* Overview KPIs */}
      {showOverviewAndManagement && (
        <section aria-label="Admin overview" className="space-y-3">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'Total Events', value: String(computedStats.totalEvents) },
              { label: 'Upcoming Events', value: String(computedStats.upcomingEvents) },
              { label: 'Sold-Out Events', value: String(computedStats.soldOutEvents) },
              {
                label: 'Confirmed Bookings',
                value: `${computedStats.confirmedBookings} / ${computedStats.totalBookings}`,
              },
              { label: 'Cancelled Bookings', value: String(computedStats.cancelledBookings) },
              { label: 'Tickets Booked', value: String(computedStats.totalTicketsBooked) },
              {
                label: 'Confirmed Ticket Sales',
                value: formatPrice(computedStats.confirmedSalesTotal),
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-elevated)] p-5"
              >
                <p className="font-mono-meta text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--ep-text-muted)]">
                  {item.label}
                </p>
                <p className="mt-2 font-display text-2xl sm:text-3xl text-[var(--ep-accent)]">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
          <p className="text-xs text-[var(--ep-text-muted)]">
            Confirmed Ticket Sales reflects booking-time totals for confirmed reservations (online
            payment settlement is not integrated).
          </p>
        </section>
      )}

      {/* Create Event Form */}
      {(showOverviewAndManagement || activeTab === 'create') && (
        <section className="rounded-2xl border border-[var(--ep-border-strong)] bg-[var(--ep-bg-elevated)] p-6 sm:p-8 space-y-5">
          <h2 className="font-display text-2xl text-[var(--ep-text-primary)]">Create New Event</h2>
          <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label htmlFor="admin-event-code" className={labelClass}>
                Event code
              </label>
              <input
                id="admin-event-code"
                type="text"
                required
                value={eventCode}
                onChange={(e) => setEventCode(e.target.value)}
                placeholder="CON-2026-01"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="admin-event-name" className={labelClass}>
                Event name
              </label>
              <input
                id="admin-event-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Symphony Night"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="admin-event-venue" className={labelClass}>
                Venue
              </label>
              <input
                id="admin-event-venue"
                type="text"
                required
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                placeholder="NCPA, Mumbai"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="admin-event-category" className={labelClass}>
                Category
              </label>
              <select
                id="admin-event-category"
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={inputClass}
              >
                <option value="concert">Concert</option>
                <option value="conference">Conference</option>
                <option value="festival">Festival</option>
                <option value="theatre">Theatre</option>
                <option value="comedy">Comedy</option>
                <option value="sports">Sports</option>
                <option value="art">Art &amp; Culture</option>
                <option value="workshop">Workshop</option>
              </select>
            </div>
            <div>
              <label htmlFor="admin-event-date" className={labelClass}>
                Event date
              </label>
              <input
                id="admin-event-date"
                type="datetime-local"
                required
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className={inputClass}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="admin-event-price" className={labelClass}>
                  Ticket price (INR ₹)
                </label>
                <input
                  id="admin-event-price"
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  placeholder="999.00"
                  value={ticketPrice}
                  onChange={(e) => setTicketPrice(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="admin-event-seats" className={labelClass}>
                  Initial seats
                </label>
                <input
                  id="admin-event-seats"
                  type="number"
                  min="0"
                  step="1"
                  required
                  placeholder="100"
                  value={seatsAvailable}
                  onChange={(e) => setSeatsAvailable(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="sm:col-span-2 lg:col-span-3 pt-2">
              <button
                type="submit"
                disabled={creating}
                className="inline-flex h-11 items-center rounded-full bg-[var(--ep-accent)] px-7 text-xs font-semibold tracking-[0.04em] text-[var(--ep-accent-contrast)] hover:bg-[var(--ep-accent-hover)] disabled:opacity-50 transition-colors"
              >
                {creating ? 'Creating...' : 'Create Event'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Manage Events List */}
      {(showOverviewAndManagement || activeTab === 'events') && (
        <section className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="font-display text-2xl text-[var(--ep-text-primary)]">
              Manage Events ({filteredEvents.length})
            </h2>
          </div>

          {/* Search & Filters */}
          <div className="grid gap-3 rounded-xl border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-elevated)] p-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="relative">
              <Search className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-[var(--ep-text-muted)]" />
              <input
                aria-label="Filter events by title or code"
                type="text"
                value={eventSearch}
                onChange={(e) => setEventSearch(e.target.value)}
                placeholder="Search title or code..."
                className="w-full rounded-lg border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-primary)] py-2 pr-3 pl-9 text-sm text-[var(--ep-text-primary)] focus:border-[var(--ep-accent)] focus:outline-none"
              />
            </div>

            <select
              aria-label="Discipline filter"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-lg border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-primary)] px-3 py-2 text-sm text-[var(--ep-text-primary)] focus:border-[var(--ep-accent)] focus:outline-none"
            >
              <option value="">All categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <input
              aria-label="Filter by city or venue"
              type="text"
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              placeholder="City or venue..."
              className="rounded-lg border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-primary)] px-3 py-2 text-sm text-[var(--ep-text-primary)] focus:border-[var(--ep-accent)] focus:outline-none"
            />

            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as EventStatusFilter)}
              className="rounded-lg border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-primary)] px-3 py-2 text-sm text-[var(--ep-text-primary)] focus:border-[var(--ep-accent)] focus:outline-none"
            >
              <option value="all">All statuses</option>
              <option value="upcoming">Upcoming</option>
              <option value="paused">Paused</option>
              <option value="low">Low inventory (≤ 5)</option>
              <option value="sold-out">Sold out</option>
            </select>

            <select
              aria-label="Sort admin events"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as EventSort)}
              className="rounded-lg border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-primary)] px-3 py-2 text-sm text-[var(--ep-text-primary)] focus:border-[var(--ep-accent)] focus:outline-none"
            >
              <option value="date-asc">Soonest First</option>
              <option value="date-desc">Latest First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="seats-desc">Most Seats</option>
            </select>
          </div>

          {loading ? (
            <Spinner label="Preparing curator console" />
          ) : filteredEvents.length === 0 ? (
            <p className="text-sm text-[var(--ep-text-secondary)]">
              No events match your current filters.
            </p>
          ) : (
            <div className="space-y-4">
              {filteredEvents.map((ev) => {
                const counts = overview?.eventBookingCounts[ev.id];
                return (
                  <AdminEventRow
                    key={ev.id}
                    event={ev}
                    bookingCount={counts?.bookingCount ?? 0}
                    ticketsBooked={counts?.ticketsBooked ?? 0}
                    onAddSeats={handleAddSeats}
                    onUpdate={handleUpdate}
                    onTogglePause={handleTogglePause}
                    onDelete={handleDelete}
                  />
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Admin Bookings Ledger */}
      {activeTab === 'bookings' && (
        <section aria-label="Customer bookings" className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-display text-2xl text-[var(--ep-text-primary)]">
              Bookings ({filteredBookings.length})
            </h2>

            <div className="flex flex-wrap gap-3">
              <input
                aria-label="Search bookings"
                type="text"
                value={bookingSearch}
                onChange={(e) => setBookingSearch(e.target.value)}
                placeholder="Customer, event, or reference..."
                className="rounded-lg border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-elevated)] px-3.5 py-2 text-sm text-[var(--ep-text-primary)] focus:border-[var(--ep-accent)] focus:outline-none"
              />
              <select
                aria-label="Filter bookings by status"
                value={bookingStatusFilter}
                onChange={(e) =>
                  setBookingStatusFilter(e.target.value as 'all' | 'confirmed' | 'cancelled')
                }
                className="rounded-lg border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-elevated)] px-3.5 py-2 text-sm text-[var(--ep-text-primary)] focus:border-[var(--ep-accent)] focus:outline-none"
              >
                <option value="all">All bookings</option>
                <option value="confirmed">Confirmed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          {filteredBookings.length === 0 ? (
            <div className="rounded-xl border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-elevated)] p-10 text-center text-sm text-[var(--ep-text-secondary)]">
              No bookings found.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredBookings.map((bk) => (
                <article
                  key={bk.id}
                  className="rounded-xl border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-elevated)] p-5 space-y-3"
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-meta text-xs text-[var(--ep-accent)]">
                          {bk.id}
                        </span>
                        <StatusBadge tone={bk.status === 'cancelled' ? 'danger' : 'success'}>
                          {bk.status}
                        </StatusBadge>
                      </div>
                      <h3 className="mt-1 font-display text-lg text-[var(--ep-text-primary)]">
                        {bk.eventName}
                      </h3>
                      <p className="text-xs text-[var(--ep-text-secondary)]">
                        {bk.customerName} ({bk.customerEmail}) • {bk.eventVenue}
                      </p>
                    </div>

                    <div className="text-left sm:text-right">
                      <p className="font-display text-xl text-[var(--ep-accent)]">
                        {formatPrice(bk.totalPrice)}
                      </p>
                      <p className="font-mono-meta text-xs text-[var(--ep-text-secondary)]">
                        {bk.tickets} × {formatPrice(bk.unitPriceAtBooking)}
                      </p>
                      <p className="font-mono-meta text-[11px] text-[var(--ep-text-muted)]">
                        Booked {formatEventDate(bk.bookedAt)}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
