import { createHmac } from 'node:crypto';
import type { Pool, PoolClient } from 'pg';
import { ForbiddenError, NotFoundError } from '../../common/errors.js';
import { withTransaction } from '../../db/pool.js';
import { getJwtConfig } from '../auth/jwt.js';
import {
  assertBookingCancellable,
  assertEventBookable,
  assertMaxTicketsPerBooking,
  calculateTotalPriceDecimal,
} from './bookings.domain.js';
import type { BookingDto, BookingHistoryDto, BookingsRepository } from './bookings.repository.js';

export interface DigitalTicketDto {
  ticketNumber: string;
  ticketIndex: number;
  status: 'valid' | 'cancelled';
  qrToken: string | null;
}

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
    assertMaxTicketsPerBooking(tickets);

    const booking = await withTransaction(this.pool, async (client: PoolClient) => {
      const event = await this.bookingsRepo.lockEventForBooking(client, eventId);
      if (!event) {
        throw new NotFoundError('Event not found.', 'EVENT_NOT_FOUND');
      }

      assertEventBookable(
        event.event_date,
        event.seats_available,
        tickets,
        Date.now(),
        event.is_paused,
      );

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

  async getBookingTickets(
    userId: string,
    bookingId: string,
  ): Promise<{ booking: BookingHistoryDto; tickets: DigitalTicketDto[] }> {
    const booking = await this.bookingsRepo.findByIdWithEvent(bookingId);
    if (!booking) {
      throw new NotFoundError('Booking not found.', 'BOOKING_NOT_FOUND');
    }
    if (booking.userId !== userId) {
      throw new ForbiddenError(
        'You can only view tickets for your own bookings.',
        'BOOKING_FORBIDDEN',
      );
    }

    const isCancelled = booking.status === 'cancelled';
    const shortId = booking.id.replace(/-/g, '').slice(0, 8).toUpperCase();
    const signingKey = process.env.QR_SIGNING_SECRET?.trim() || getJwtConfig().secret;

    const tickets: DigitalTicketDto[] = Array.from({ length: booking.tickets }, (_, idx) => {
      const ticketIndex = idx + 1;
      const ticketNumber = `EP-${shortId}-${String(ticketIndex).padStart(2, '0')}`;
      if (isCancelled) {
        return {
          ticketNumber,
          ticketIndex,
          status: 'cancelled',
          qrToken: null,
        };
      }

      const mac = createHmac('sha256', signingKey)
        .update(`${booking.id}:${booking.eventId}:${booking.userId}:${ticketIndex}`)
        .digest('hex')
        .slice(0, 24);

      return {
        ticketNumber,
        ticketIndex,
        status: 'valid',
        qrToken: `ep1.${shortId.toLowerCase()}.${ticketIndex}.${mac}`,
      };
    });

    return { booking, tickets };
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
