import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  CAROUSEL_INTERVAL_MS,
  FeaturedCarousel,
  selectFeaturedEvents,
} from '../../src/components/events/FeaturedCarousel';
import type { EventItem } from '../../src/types/api';

function makeEvent(overrides: Partial<EventItem> & { id: string; name: string }): EventItem {
  return {
    eventCode: `CODE-${overrides.id}`,
    venue: 'Mumbai',
    category: 'concert',
    eventDate: new Date(Date.now() + 86_400_000 * 5).toISOString(),
    ticketPrice: 1499,
    seatsAvailable: 20,
    ...overrides,
  };
}

describe('FeaturedCarousel', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('excludes past and sold-out events and selects up to 5 varied events', () => {
    const past = new Date(Date.now() - 86_400_000).toISOString();
    const events: EventItem[] = [
      makeEvent({ id: 'past', name: 'Past Show', eventDate: past, seatsAvailable: 50 }),
      makeEvent({ id: 'sold', name: 'Sold Out Show', seatsAvailable: 0 }),
      makeEvent({ id: '1', name: 'Concert A', category: 'concert' }),
      makeEvent({ id: '2', name: 'Concert B', category: 'concert' }),
      makeEvent({ id: '3', name: 'Tech Summit', category: 'conference' }),
      makeEvent({ id: '4', name: 'Comedy Night', category: 'comedy' }),
      makeEvent({ id: '5', name: 'Theatre Play', category: 'theatre' }),
      makeEvent({ id: '6', name: 'Art Fair', category: 'art' }),
    ];

    const selected = selectFeaturedEvents(events, 5);
    expect(selected).toHaveLength(5);
    expect(selected.map((e) => e.id)).not.toContain('past');
    expect(selected.map((e) => e.id)).not.toContain('sold');
    expect(new Set(selected.map((e) => e.category)).size).toBe(5);
  });

  it('auto-advances, pauses on hover, and supports dot and prev/next navigation with INR pricing', () => {
    vi.useFakeTimers();
    const events: EventItem[] = [
      makeEvent({ id: 'e1', name: 'Arijit Live', category: 'concert', ticketPrice: 1499 }),
      makeEvent({ id: 'e2', name: 'Sunburn Sunset', category: 'festival', ticketPrice: 799 }),
      makeEvent({ id: 'e3', name: 'GenAI Summit', category: 'conference', ticketPrice: 2499 }),
    ];

    render(
      <MemoryRouter>
        <FeaturedCarousel events={events} />
      </MemoryRouter>,
    );

    expect(screen.getByText('Arijit Live')).toBeInTheDocument();
    expect(screen.getByText('₹1,499.00')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /reserve seats/i })).toHaveAttribute(
      'href',
      '/events/e1',
    );

    // Auto-advance after interval
    act(() => {
      vi.advanceTimersByTime(CAROUSEL_INTERVAL_MS);
    });
    expect(screen.getByText('Sunburn Sunset')).toBeInTheDocument();
    expect(screen.getByText('₹799.00')).toBeInTheDocument();

    // Pause on hover
    const carousel = screen.getByRole('region', { name: /featured events/i });
    fireEvent.mouseEnter(carousel);
    act(() => {
      vi.advanceTimersByTime(CAROUSEL_INTERVAL_MS * 2);
    });
    expect(screen.getByText('Sunburn Sunset')).toBeInTheDocument();

    // Resume on mouse leave & jump via dot 3
    fireEvent.mouseLeave(carousel);
    fireEvent.click(screen.getByRole('tab', { name: /show featured event 3/i }));
    expect(screen.getByText('GenAI Summit')).toBeInTheDocument();
    expect(screen.getByText('₹2,499.00')).toBeInTheDocument();

    // Previous button wraps back to slide 2
    fireEvent.click(screen.getByRole('button', { name: /previous featured event/i }));
    expect(screen.getByText('Sunburn Sunset')).toBeInTheDocument();

    // Next button advances to slide 3
    fireEvent.click(screen.getByRole('button', { name: /next featured event/i }));
    expect(screen.getByText('GenAI Summit')).toBeInTheDocument();
  });

  it('respects prefers-reduced-motion and disables auto-advance', () => {
    vi.useFakeTimers();
    vi.stubGlobal(
      'matchMedia',
      vi.fn().mockReturnValue({
        matches: true,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }),
    );

    const events: EventItem[] = [
      makeEvent({ id: 'e1', name: 'First Slide', category: 'concert' }),
      makeEvent({ id: 'e2', name: 'Second Slide', category: 'festival' }),
    ];

    render(
      <MemoryRouter>
        <FeaturedCarousel events={events} />
      </MemoryRouter>,
    );

    act(() => {
      vi.advanceTimersByTime(CAROUSEL_INTERVAL_MS * 2);
    });
    expect(screen.getByText('First Slide')).toBeInTheDocument();
  });
});
