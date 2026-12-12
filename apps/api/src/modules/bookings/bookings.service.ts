import type { Pool, PoolClient } from 'pg';
import { NotFoundError } from '../../common/errors.js';
import { withTransaction } from '../../db/pool.js';
import {
  assertBookingCancellable,
  assertEventBookable,
  calculateTotalPriceDecimal,
} from './bookings.domain.js';
import type {
  BookingDto,
  BookingHistoryDto,
  BookingsRepository,
} from './bookings.repository.js';

export class BookingsService {
  constructor(
    private readonly pool: Pool,
    private readonly bookingsRepo: BookingsRepository,
  ) {}

  async bookTickets(
    userId: string,
    eventId: string,
    tickets: number,
  ): Promise<{ booking: BookingDto }> {
    const booking = await withTransaction(this.pool, async (client: PoolClient) => {
      const event = await this.bookingsRepo.lockEventForBooking(client, eventId);
      if (!event) {
        throw new NotFoundError('Event not found.', 'EVENT_NOT_FOUND');
      }

      assertEventBookable(event.event_date, event.seats_available, tickets);

      const totalPrice = calculateTotalPriceDecimal(event.ticket_price, tickets);
      await this.bookingsRepo.decrementEventSeats(client, event.id, tickets);

      return this.bookingsRepo.insertBooking(client, {
        userId,
        eventId: event.id,
        tickets,
        unitPrice: event.ticket_price,
        totalPrice,
      });
    });

    return { booking };
  }

  async getMyBookings(userId: string): Promise<{ bookings: BookingHistoryDto[] }> {
    const bookings = await this.bookingsRepo.findByUserId(userId);
    return { bookings };
  }

  async cancelBooking(userId: string, bookingId: string): Promise<{ booking: BookingDto }> {
    const booking = await withTransaction(this.pool, async (client: PoolClient) => {
      const existing = await this.bookingsRepo.lockBookingForCancel(client, bookingId);
      if (!existing) {
        throw new NotFoundError('Booking not found.', 'BOOKING_NOT_FOUND');
      }

      const event = await this.bookingsRepo.lockEventDateForCancel(client, existing.event_id);
      if (!event) {
        throw new NotFoundError('Associated event not found.', 'EVENT_NOT_FOUND');
      }

      assertBookingCancellable({
        bookingUserId: existing.user_id,
        actorUserId: userId,
        status: existing.status,
        eventDate: event.event_date,
      });

      const cancelled = await this.bookingsRepo.markBookingCancelled(client, existing.id);
      await this.bookingsRepo.restoreEventSeats(client, existing.event_id, existing.tickets);
      return cancelled;
    });

    return { booking };
  }
}
