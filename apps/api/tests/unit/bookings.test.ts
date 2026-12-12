import { describe, expect, it } from 'vitest';
import {
  assertBookingCancellable,
  assertEventBookable,
  calculateTotalPriceDecimal,
} from '../../src/modules/bookings/bookings.domain.js';
import {
  bookTicketsSchema,
  bookingIdParamSchema,
} from '../../src/modules/bookings/bookings.validation.js';

describe('Bookings unit & domain rules', () => {
  it('validates ticket quantity as a whole integer >= 1 and booking UUID params', () => {
    expect(bookTicketsSchema.parse({ tickets: 2 }).tickets).toBe(2);
    expect(() => bookTicketsSchema.parse({ tickets: 0 })).toThrow();
    expect(() => bookTicketsSchema.parse({ tickets: -3 })).toThrow();
    expect(() => bookTicketsSchema.parse({ tickets: 1.5 })).toThrow();
    expect(() => bookTicketsSchema.parse({ tickets: '2' })).toThrow();
    expect(() => bookTicketsSchema.parse({})).toThrow();

    expect(bookingIdParamSchema.parse({ id: '550e8400-e29b-41d4-a716-446655440000' }).id).toBe(
      '550e8400-e29b-41d4-a716-446655440000',
    );
    expect(() => bookingIdParamSchema.parse({ id: 'not-a-uuid' })).toThrow();
  });

  it('calculates total price using exact integer cents without floating-point drift', () => {
    expect(calculateTotalPriceDecimal('19.99', 3)).toBe('59.97');
    expect(calculateTotalPriceDecimal('0.10', 3)).toBe('0.30');
    expect(calculateTotalPriceDecimal('100', 2)).toBe('200.00');
    expect(calculateTotalPriceDecimal('0.00', 5)).toBe('0.00');
  });

  it('enforces event bookability rules (future event and sufficient seats)', () => {
    const future = new Date(Date.now() + 3_600_000);
    const past = new Date(Date.now() - 3_600_000);

    expect(() => assertEventBookable(future, 5, 2)).not.toThrow();
    expect(() => assertEventBookable(past, 5, 2)).toThrow(/started|past/i);
    expect(() => assertEventBookable(future, 1, 2)).toThrow(/insufficient|seats/i);
  });

  it('enforces cancellation rules (owner, confirmed status, before event start)', () => {
    const future = new Date(Date.now() + 3_600_000);
    const past = new Date(Date.now() - 3_600_000);

    expect(() =>
      assertBookingCancellable({
        bookingUserId: 'u1',
        actorUserId: 'u1',
        status: 'confirmed',
        eventDate: future,
      }),
    ).not.toThrow();

    expect(() =>
      assertBookingCancellable({
        bookingUserId: 'u1',
        actorUserId: 'u2',
        status: 'confirmed',
        eventDate: future,
      }),
    ).toThrow(/owner|permission/i);

    expect(() =>
      assertBookingCancellable({
        bookingUserId: 'u1',
        actorUserId: 'u1',
        status: 'cancelled',
        eventDate: future,
      }),
    ).toThrow(/already cancelled/i);

    expect(() =>
      assertBookingCancellable({
        bookingUserId: 'u1',
        actorUserId: 'u1',
        status: 'confirmed',
        eventDate: past,
      }),
    ).toThrow(/started/i);
  });
});
