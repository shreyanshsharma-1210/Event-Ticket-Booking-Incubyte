import { describe, expect, it } from 'vitest';
import {
  addSeatsSchema,
  createEventSchema,
  pauseEventSchema,
  searchEventsQuerySchema,
  updateEventSchema,
} from '../../src/modules/events/events.validation.js';

describe('Events validation unit tests', () => {
  it('validates createEventSchema and rejects invalid price, seats, or date', () => {
    const valid = createEventSchema.parse({
      eventCode: 'CONF-2026-01',
      name: 'Tech Summit',
      venue: 'Convention Center',
      category: 'conference',
      eventDate: '2026-12-25T10:00:00.000Z',
      ticketPrice: 49.99,
      seatsAvailable: 200,
    });
    expect(valid.eventCode).toBe('CONF-2026-01');
    expect(valid.ticketPrice).toBe(49.99);

    expect(() =>
      createEventSchema.parse({
        eventCode: 'EVT-1',
        name: 'Bad Price',
        venue: 'Hall',
        category: 'concert',
        eventDate: '2026-12-25T10:00:00.000Z',
        ticketPrice: -5,
        seatsAvailable: 10,
      }),
    ).toThrow();

    expect(() =>
      createEventSchema.parse({
        eventCode: 'EVT-2',
        name: 'Bad Seats',
        venue: 'Hall',
        category: 'concert',
        eventDate: '2026-12-25T10:00:00.000Z',
        ticketPrice: 10,
        seatsAvailable: 10.5,
      }),
    ).toThrow();

    expect(() =>
      createEventSchema.parse({
        eventCode: 'EVT-3',
        name: 'Bad Date',
        venue: 'Hall',
        category: 'concert',
        eventDate: 'not-a-date',
        ticketPrice: 10,
        seatsAvailable: 10,
      }),
    ).toThrow();
  });

  it('validates partial updateEventSchema', () => {
    const updated = updateEventSchema.parse({ ticketPrice: 59.5 });
    expect(updated.ticketPrice).toBe(59.5);
    expect(() => updateEventSchema.parse({})).toThrow();
  });

  it('validates addSeatsSchema requiring a positive whole integer', () => {
    expect(addSeatsSchema.parse({ seats: 50 }).seats).toBe(50);
    expect(() => addSeatsSchema.parse({ seats: 0 })).toThrow();
    expect(() => addSeatsSchema.parse({ seats: -10 })).toThrow();
    expect(() => addSeatsSchema.parse({ seats: 2.5 })).toThrow();
  });

  it('validates searchEventsQuerySchema and rejects inverted ranges', () => {
    const valid = searchEventsQuerySchema.parse({
      name: 'summit',
      minPrice: '10',
      maxPrice: '100',
      startDate: '2026-12-20T00:00:00.000Z',
      endDate: '2026-12-30T00:00:00.000Z',
    });
    expect(valid.minPrice).toBe(10);
    expect(valid.maxPrice).toBe(100);

    // Equal min & max and whitespace-only empty values
    expect(searchEventsQuerySchema.parse({ minPrice: '100', maxPrice: '100' }).minPrice).toBe(100);
    expect(
      searchEventsQuerySchema.parse({ minPrice: '   ', maxPrice: '300' }).minPrice,
    ).toBeUndefined();

    expect(() => searchEventsQuerySchema.parse({ minPrice: '300', maxPrice: '100' })).toThrow(
      /Minimum price cannot be greater than maximum price/,
    );
    expect(() => searchEventsQuerySchema.parse({ minPrice: '-5' })).toThrow();
    expect(() => searchEventsQuerySchema.parse({ minPrice: 'abc' })).toThrow();
    expect(() =>
      searchEventsQuerySchema.parse({
        startDate: '2026-12-30T00:00:00.000Z',
        endDate: '2026-12-20T00:00:00.000Z',
      }),
    ).toThrow();
  });

  it('validates pauseEventSchema requiring a boolean isPaused flag', () => {
    expect(pauseEventSchema.parse({ isPaused: true })).toEqual({ isPaused: true });
    expect(pauseEventSchema.parse({ isPaused: false })).toEqual({ isPaused: false });
    expect(() => pauseEventSchema.parse({})).toThrow();
    expect(() => pauseEventSchema.parse({ isPaused: 'true' })).toThrow();
  });
});
