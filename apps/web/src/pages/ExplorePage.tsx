import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/auth-context';
import {
  fetchUpcomingEvents,
  searchUpcomingEvents,
  type EventSearchFilters,
} from '../services/eventsService';
import { ApiClientError } from '../services/apiClient';
import { validateSearchFilters } from '../utils/validation';
import type { EventItem } from '../types/api';
import { EventCard } from '../components/events/EventCard';
import { EventSearchBar, type SortOption } from '../components/events/EventSearchBar';
import { Alert } from '../components/ui/Alert';
import { EmptyState } from '../components/ui/EmptyState';
import { EventCardSkeleton } from '../components/ui/Skeleton';
import { Spinner } from '../components/ui/Spinner';

export function ExplorePage() {
  const { token } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [filters, setFilters] = useState<EventSearchFilters>(() => ({
    name: searchParams.get('name') ?? '',
    venue: searchParams.get('venue') ?? '',
    category: searchParams.get('category') ?? '',
    startDate: searchParams.get('startDate') ?? '',
    minPrice: searchParams.get('minPrice') ?? '',
    maxPrice: searchParams.get('maxPrice') ?? '',
  }));
  const [sortBy, setSortBy] = useState<SortOption>('date-asc');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEvents = useCallback(
    async (activeFilters: EventSearchFilters) => {
      if (!token) return;
      setLoading(true);
      setError(null);
      try {
        const hasFilters = Object.values(activeFilters).some((v) => v && v.trim() !== '');
        const data = hasFilters
          ? await searchUpcomingEvents(token, activeFilters)
          : await fetchUpcomingEvents(token);
        setEvents(data);
      } catch (err) {
        setError(err instanceof ApiClientError ? err.message : 'Unable to load events catalogue.');
      } finally {
        setLoading(false);
      }
    },
    [token],
  );

  useEffect(() => {
    void fetchEvents(filters);
    // Initial mount & token readiness only; explicit search submits drive subsequent fetches
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const handleSearch = () => {
    const validationError = validateSearchFilters(filters);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    const params = new URLSearchParams();
    (Object.entries(filters) as Array<[keyof EventSearchFilters, string | undefined]>).forEach(
      ([key, value]) => {
        if (value && value.trim()) {
          params.set(key, value.trim());
        }
      },
    );
    setSearchParams(params);
    void fetchEvents(filters);
  };

  const handleReset = () => {
    const empty: EventSearchFilters = {
      name: '',
      venue: '',
      category: '',
      startDate: '',
      minPrice: '',
      maxPrice: '',
    };
    setFilters(empty);
    setError(null);
    setAvailableOnly(false);
    setSortBy('date-asc');
    setSearchParams({});
    void fetchEvents(empty);
  };

  const categories = useMemo(
    () => Array.from(new Set(events.map((e) => e.category))).sort(),
    [events],
  );

  const displayedEvents = useMemo(() => {
    const filtered = availableOnly ? events.filter((e) => e.seatsAvailable > 0) : events;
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
  }, [events, availableOnly, sortBy]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="border-b border-[var(--ep-border-subtle)] pb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono-meta text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--ep-accent)]">
            Event Directory
          </p>
          <h1 className="mt-2 font-display text-4xl text-[var(--ep-text-primary)]">
            Explore Events
          </h1>
          <p className="mt-2 text-sm text-[var(--ep-text-secondary)]">
            Filter by event title, city or venue, category, date, and price range.
          </p>
        </div>
        <p className="font-mono-meta text-xs uppercase tracking-[0.14em] text-[var(--ep-text-muted)]">
          {displayedEvents.length} {displayedEvents.length === 1 ? 'Result' : 'Results'}
        </p>
      </div>

      <EventSearchBar
        filters={filters}
        onChange={setFilters}
        onSearch={handleSearch}
        onReset={handleReset}
        categories={categories}
        sortBy={sortBy}
        onSortChange={setSortBy}
        availableOnly={availableOnly}
        onAvailableOnlyChange={setAvailableOnly}
      />

      {error && <Alert variant="error">{error}</Alert>}

      {loading ? (
        <div className="space-y-6">
          <Spinner label="Exploring live events" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <EventCardSkeleton />
            <EventCardSkeleton />
            <EventCardSkeleton />
          </div>
        </div>
      ) : displayedEvents.length === 0 ? (
        <EmptyState
          title="No upcoming events found"
          description="Try broadening your price range, clearing the venue filter, or resetting your search."
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {displayedEvents.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}
    </div>
  );
}
