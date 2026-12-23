import type { Pool, PoolClient } from 'pg';
import { describe, expect, it, vi } from 'vitest';
import { ValidationError } from '../../src/common/errors.js';
import {
  assertBookingCancellable,
  assertEventBookable,
  assertMaxTicketsPerBooking,
  calculateTotalPriceDecimal,
} from '../../src/modules/bookings/bookings.domain.js';
import type { BookingsRepository } from '../../src/modules/bookings/bookings.repository.js';
import { BookingsService } from '../../src/modules/bookings/bookings.service.js';
import {
  bookTicketsSchema,
  bookingIdParamSchema,
} from '../../src/modules/bookings/bookings.validation.js';

describe('Bookings unit & domain rules', () => {
  it('validates ticket quantity as a whole integer between 1 and 5 and booking UUID params', () => {
    expect(bookTicketsSchema.parse({ tickets: 2 }).tickets).toBe(2);
    expect(bookTicketsSchema.parse({ tickets: 4 }).tickets).toBe(4);
    expect(bookTicketsSchema.parse({ tickets: 5 }).tickets).toBe(5);
    expect(() => bookTicketsSchema.parse({ tickets: 6 })).toThrow(/not more than 5 tickets/i);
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
    expect(() => assertEventBookable(future, 5, 2, Date.now(), true)).toThrow(
      /booking is currently paused for this event/i,
    );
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

  it('enforces maximum 5 tickets per booking in domain and BookingsService (4, 5, and 6 tickets)', async () => {
    expect(() => assertMaxTicketsPerBooking(4)).not.toThrow();
    expect(() => assertMaxTicketsPerBooking(5)).not.toThrow();
    expect(() => assertMaxTicketsPerBooking(6)).toThrow(ValidationError);
    expect(() => assertMaxTicketsPerBooking(6)).toThrow(/not more than 5 tickets/i);

    const mockClient = {
      query: vi.fn().mockResolvedValue({ rows: [] }),
      release: vi.fn(),
    } as unknown as PoolClient;
    const mockPool = {
      connect: vi.fn().mockResolvedValue(mockClient),
    } as unknown as Pool;

    const mockRepo = {
      lockEventForBooking: vi.fn().mockResolvedValue({
        id: 'evt-1',
        event_date: new Date(Date.now() + 86_400_000),
        ticket_price: '20.00',
        seats_available: 10,
      }),
      decrementEventSeats: vi.fn().mockResolvedValue(undefined),
      insertBooking: vi.fn().mockImplementation(async (_client, input) => ({
        id: 'bkg-1',
        userId: input.userId,
        eventId: input.eventId,
        tickets: input.tickets,
        unitPriceAtBooking: Number(input.unitPrice),
        totalPrice: Number(input.totalPrice),
        status: 'confirmed',
        bookedAt: new Date().toISOString(),
        cancelledAt: null,
      })),
    } as unknown as BookingsRepository;

    const service = new BookingsService(mockPool, mockRepo);

    const res4 = await service.bookTickets('user-1', 'evt-1', 4);
    expect(res4.booking.tickets).toBe(4);
    expect(res4.booking.totalPrice).toBe(80);

    const res5 = await service.bookTickets('user-1', 'evt-1', 5);
    expect(res5.booking.tickets).toBe(5);
    expect(res5.booking.totalPrice).toBe(100);

    const connectCallsBefore6 = (mockPool.connect as ReturnType<typeof vi.fn>).mock.calls.length;
    await expect(service.bookTickets('user-1', 'evt-1', 6)).rejects.toThrow(
      /not more than 5 tickets/i,
    );
    expect((mockPool.connect as ReturnType<typeof vi.fn>).mock.calls.length).toBe(
      connectCallsBefore6,
    );
  });

  it('rejects booking when the locked event is paused without decrementing seats', async () => {
    const mockClient = {
      query: vi.fn().mockResolvedValue({ rows: [] }),
      release: vi.fn(),
    } as unknown as PoolClient;
    const mockPool = {
      connect: vi.fn().mockResolvedValue(mockClient),
    } as unknown as Pool;

    const mockRepo = {
      lockEventForBooking: vi.fn().mockResolvedValue({
        id: 'evt-paused',
        event_date: new Date(Date.now() + 86_400_000),
        ticket_price: '20.00',
        seats_available: 10,
        is_paused: true,
      }),
      decrementEventSeats: vi.fn(),
      insertBooking: vi.fn(),
    } as unknown as BookingsRepository;

    const service = new BookingsService(mockPool, mockRepo);

    await expect(service.bookTickets('user-1', 'evt-paused', 2)).rejects.toThrow(
      /booking is currently paused for this event/i,
    );
    expect(mockRepo.decrementEventSeats).not.toHaveBeenCalled();
    expect(mockRepo.insertBooking).not.toHaveBeenCalled();
  });
});
