import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/auth-context';
import { fetchUpcomingEvents } from '../services/eventsService';
import { ApiClientError } from '../services/apiClient';
import type { EventItem } from '../types/api';
import { EventCard } from '../components/events/EventCard';
import { FeaturedCarousel, selectFeaturedEvents } from '../components/events/FeaturedCarousel';
import { Alert } from '../components/ui/Alert';
import { EmptyState } from '../components/ui/EmptyState';
import { EventCardSkeleton } from '../components/ui/Skeleton';
import { Spinner } from '../components/ui/Spinner';
import { StatusBadge } from '../components/ui/StatusBadge';

export function EventsPage() {
  const { token } = useAuth();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [selectedDiscipline, setSelectedDiscipline] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAllEvents = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchUpcomingEvents(token);
      setEvents(data);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Failed to load upcoming events.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadAllEvents();
  }, [loadAllEvents]);

  const categories = useMemo(
    () => Array.from(new Set(events.map((e) => e.category))).sort(),
    [events],
  );

  const featuredEvents = useMemo(() => selectFeaturedEvents(events, 5), [events]);
  const featuredIds = useMemo(() => new Set(featuredEvents.map((e) => e.id)), [featuredEvents]);

  const trendingEvents = useMemo(
    () => events.filter((e) => e.seatsAvailable > 0 && e.seatsAvailable <= 20).slice(0, 3),
    [events],
  );

  const displayedEvents = useMemo(() => {
    if (selectedDiscipline) {
      return events.filter((ev) => ev.category.toLowerCase() === selectedDiscipline.toLowerCase());
    }
    const nonFeatured = events.filter((ev) => !featuredIds.has(ev.id));
    // If all events in a small catalogue were featured, fall back to showing events so the grid is never empty
    return nonFeatured.length > 0 ? nonFeatured : events;
  }, [events, featuredIds, selectedDiscipline]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-12">
      {/* Featured Events Carousel */}
      {!loading && !error && featuredEvents.length > 0 ? (
        <FeaturedCarousel events={events} />
      ) : (
        <section className="border-b border-[var(--ep-border-subtle)] pb-6">
          <p className="font-mono-meta text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--ep-accent)]">
            Curated Calendar
          </p>
          <h1 className="mt-2 font-display text-4xl text-[var(--ep-text-primary)]">
            Upcoming Events
          </h1>
          <p className="mt-2 text-sm text-[var(--ep-text-secondary)]">
            Browse live concerts, theatre, cultural showcases, and flagship conferences.
          </p>
        </section>
      )}

      {/* Filling Fast */}
      {trendingEvents.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl text-[var(--ep-text-primary)]">Filling Fast</h2>
            <Link
              to="/explore"
              className="text-xs font-semibold tracking-[0.04em] text-[var(--ep-accent)] hover:underline"
            >
              Advanced search
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {trendingEvents.map((ev) => (
              <Link
                key={ev.id}
                to={`/events/${ev.id}`}
                className="flex items-center justify-between gap-4 rounded-xl border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-elevated)] p-4 hover:border-[var(--ep-accent)] transition-colors"
              >
                <div className="min-w-0">
                  <p className="font-mono-meta text-[10px] uppercase tracking-[0.18em] text-[var(--ep-accent)]">
                    {ev.category}
                  </p>
                  <p className="mt-1 truncate font-display text-lg text-[var(--ep-text-primary)]">
                    {ev.name}
                  </p>
                  <p className="truncate text-xs text-[var(--ep-text-secondary)]">{ev.venue}</p>
                </div>
                <StatusBadge tone="success">{ev.seatsAvailable} seats left</StatusBadge>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Browse by Discipline */}
      {categories.length > 0 && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono-meta text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--ep-text-muted)]">
              Browse by Discipline
            </p>
            {selectedDiscipline && (
              <button
                type="button"
                onClick={() => setSelectedDiscipline('')}
                className="rounded-full border border-[var(--ep-border-strong)] px-3.5 py-1 text-xs font-medium text-[var(--ep-accent)] hover:bg-[var(--ep-accent)] hover:text-[var(--ep-accent-contrast)] transition-colors"
              >
                Clear discipline ({selectedDiscipline})
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => {
              const active = selectedDiscipline.toLowerCase() === category.toLowerCase();
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    setSelectedDiscipline((prev) =>
                      prev.toLowerCase() === category.toLowerCase() ? '' : category,
                    )
                  }
                  className={`rounded-full border px-4 py-1.5 text-xs font-medium capitalize tracking-[0.04em] transition-colors ${
                    active
                      ? 'border-[var(--ep-accent)] bg-[var(--ep-accent)] text-[var(--ep-accent-contrast)]'
                      : 'border-[var(--ep-border-subtle)] bg-[var(--ep-bg-elevated)] text-[var(--ep-text-secondary)] hover:border-[var(--ep-accent)] hover:text-[var(--ep-text-primary)]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Remaining Events Catalogue */}
      <section aria-label="Upcoming events" className="space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono-meta text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--ep-accent)]">
              {selectedDiscipline ? `${selectedDiscipline} Selection` : 'More Experiences'}
            </p>
            <h2 className="font-display text-3xl text-[var(--ep-text-primary)]">
              {selectedDiscipline ? `Filtered by ${selectedDiscipline}` : 'Discover More Events'}
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <p className="font-mono-meta text-xs text-[var(--ep-text-secondary)]">
              Showing {displayedEvents.length}{' '}
              {displayedEvents.length === 1 ? 'experience' : 'experiences'}
            </p>
            <Link
              to="/explore"
              className="rounded-full border border-[var(--ep-border-strong)] px-4 py-1.5 text-xs font-medium text-[var(--ep-accent)] hover:bg-[var(--ep-accent)] hover:text-[var(--ep-accent-contrast)] transition-colors"
            >
              Explore &amp; Filter
            </Link>
          </div>
        </div>

        {error && <Alert variant="error">{error}</Alert>}

        {loading ? (
          <div className="space-y-6">
            <Spinner label="Finding events near you" />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <EventCardSkeleton />
              <EventCardSkeleton />
              <EventCardSkeleton />
            </div>
          </div>
        ) : displayedEvents.length === 0 ? (
          <EmptyState
            title="No upcoming events found"
            description="No events are currently scheduled for this selection."
            action={
              selectedDiscipline ? (
                <button
                  type="button"
                  onClick={() => setSelectedDiscipline('')}
                  className="rounded-full border border-[var(--ep-border-strong)] px-6 py-2.5 text-xs font-semibold tracking-[0.04em] text-[var(--ep-accent)] hover:bg-[var(--ep-accent)] hover:text-[var(--ep-accent-contrast)] transition-colors"
                >
                  Show All Events
                </button>
              ) : undefined
            }
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {displayedEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
