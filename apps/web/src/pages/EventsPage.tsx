import { Sparkles } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { EventCard } from '../components/events/EventCard';
import { EventSearchBar } from '../components/events/EventSearchBar';
import { Alert } from '../components/ui/Alert';
import { Spinner } from '../components/ui/Spinner';
import { useAuth } from '../contexts/auth-context';
import { getErrorMessage } from '../services/apiClient';
import {
  type EventSearchFilters,
  fetchUpcomingEvents,
  searchUpcomingEvents,
} from '../services/eventsService';
import type { EventItem } from '../types/api';

const EMPTY_FILTERS: EventSearchFilters = {
  name: '',
  venue: '',
  category: '',
  startDate: '',
  endDate: '',
  minPrice: '',
  maxPrice: '',
};

export function EventsPage() {
  const { token, logout } = useAuth();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [filters, setFilters] = useState<EventSearchFilters>(EMPTY_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const list = await searchUpcomingEvents(token, filters, logout);
      setEvents(list);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFilters(EMPTY_FILTERS);
    void loadEvents();
  };

  const featured = events[0];

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-slate-800 bg-gradient-to-br from-[#161E2E] via-[#111827] to-[#0B0F19] p-6 sm:p-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C7F464]/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#C7F464]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Live Events & Experiences
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Discover & book unforgettable live moments
            </h1>
            <p className="text-sm text-slate-300 sm:text-base">
              Browse upcoming concerts, conferences, sports, and theatre with real-time seat
              availability.
            </p>
          </div>
          {featured && (
            <div className="rounded-2xl border border-slate-700/80 bg-slate-900/80 p-5 lg:max-w-xs w-full space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#C7F464]">
                Featured Upcoming
              </p>
              <p className="text-base font-bold text-white">{featured.name}</p>
              <p className="text-xs text-slate-400">{featured.venue}</p>
              <Link
                to={`/events/${featured.id}`}
                state={{ event: featured }}
                className="inline-block pt-1 text-xs font-bold text-[#C7F464] hover:underline"
              >
                View featured event →
              </Link>
            </div>
          )}
        </div>
      </section>

      <EventSearchBar
        filters={filters}
        onChange={setFilters}
        onSubmit={handleSearch}
        onReset={handleReset}
      />

      {loading && <Spinner label="Loading upcoming events..." />}
      {error && <Alert variant="error">{error}</Alert>}

      {!loading && !error && events.length === 0 && (
        <div className="rounded-2xl border border-slate-800 bg-[#111827] p-10 text-center text-slate-400">
          No upcoming events found. Try adjusting your filters or check back soon!
        </div>
      )}

      {!loading && !error && events.length > 0 && (
        <section aria-label="Upcoming events">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
