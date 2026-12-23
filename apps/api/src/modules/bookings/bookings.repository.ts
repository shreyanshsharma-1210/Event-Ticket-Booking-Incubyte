import type { Pool, PoolClient } from 'pg';

export interface LockedEventForBooking {
  id: string;
  event_date: Date;
  ticket_price: string;
  seats_available: number;
  is_paused: boolean;
}

export interface BookingRow {
  id: string;
  user_id: string;
  event_id: string;
  tickets: number;
  unit_price_at_booking: string;
  total_price: string;
  status: 'confirmed' | 'cancelled';
  booked_at: Date;
  cancelled_at: Date | null;
}

export interface BookingHistoryRow extends BookingRow {
  event_code: string;
  event_name: string;
  event_venue: string;
  event_category: string;
  event_date: Date;
}

export interface BookingDto {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  unitPriceAtBooking: number;
  totalPrice: number;
  status: 'confirmed' | 'cancelled';
  bookedAt: string;
  cancelledAt: string | null;
}

export interface BookingHistoryDto extends BookingDto {
  event: {
    eventCode: string;
    name: string;
    venue: string;
    category: string;
    eventDate: string;
  };
}

export function toBookingDto(row: BookingRow): BookingDto {
  return {
    id: row.id,
    userId: row.user_id,
    eventId: row.event_id,
    tickets: row.tickets,
    unitPriceAtBooking: Number(row.unit_price_at_booking),
    totalPrice: Number(row.total_price),
    status: row.status,
    bookedAt: row.booked_at instanceof Date ? row.booked_at.toISOString() : String(row.booked_at),
    cancelledAt: row.cancelled_at
      ? row.cancelled_at instanceof Date
        ? row.cancelled_at.toISOString()
        : String(row.cancelled_at)
      : null,
  };
}

export function toBookingHistoryDto(row: BookingHistoryRow): BookingHistoryDto {
  return {
    ...toBookingDto(row),
    event: {
      eventCode: row.event_code,
      name: row.event_name,
      venue: row.event_venue,
      category: row.event_category,
      eventDate:
        row.event_date instanceof Date ? row.event_date.toISOString() : String(row.event_date),
    },
  };
}

export class BookingsRepository {
  constructor(private readonly pool: Pool) {}

  async lockEventForBooking(
    client: PoolClient,
    eventId: string,
  ): Promise<LockedEventForBooking | null> {
    const { rows } = await client.query<LockedEventForBooking>(
      `SELECT id, event_date, ticket_price, seats_available, is_paused
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [eventId],
    );
    return rows[0] ?? null;
  }

  async decrementEventSeats(client: PoolClient, eventId: string, tickets: number): Promise<void> {
    await client.query(
      `UPDATE events
       SET seats_available = seats_available - $1, updated_at = NOW()
       WHERE id = $2`,
      [tickets, eventId],
    );
  }

  async insertBooking(
    client: PoolClient,
    input: {
      userId: string;
      eventId: string;
      tickets: number;
      unitPrice: string;
      totalPrice: string;
    },
  ): Promise<BookingDto> {
    const { rows } = await client.query<BookingRow>(
      `INSERT INTO bookings (user_id, event_id, tickets, unit_price_at_booking, total_price, status)
       VALUES ($1, $2, $3, $4, $5, 'confirmed')
       RETURNING id, user_id, event_id, tickets, unit_price_at_booking, total_price, status, booked_at, cancelled_at`,
      [input.userId, input.eventId, input.tickets, input.unitPrice, input.totalPrice],
    );
    return toBookingDto(rows[0]!);
  }

  async findByUserId(userId: string): Promise<BookingHistoryDto[]> {
    const { rows } = await this.pool.query<BookingHistoryRow>(
      `SELECT
         b.id, b.user_id, b.event_id, b.tickets, b.unit_price_at_booking, b.total_price,
         b.status, b.booked_at, b.cancelled_at,
         e.event_code, e.name AS event_name, e.venue AS event_venue,
         e.category AS event_category, e.event_date
       FROM bookings b
       INNER JOIN events e ON e.id = b.event_id
       WHERE b.user_id = $1
       ORDER BY b.booked_at DESC, b.id DESC`,
      [userId],
    );
    return rows.map(toBookingHistoryDto);
  }

  async findByIdWithEvent(bookingId: string): Promise<BookingHistoryDto | null> {
    const { rows } = await this.pool.query<BookingHistoryRow>(
      `SELECT
         b.id, b.user_id, b.event_id, b.tickets, b.unit_price_at_booking, b.total_price,
         b.status, b.booked_at, b.cancelled_at,
         e.event_code, e.name AS event_name, e.venue AS event_venue,
         e.category AS event_category, e.event_date
       FROM bookings b
       INNER JOIN events e ON e.id = b.event_id
       WHERE b.id = $1
       LIMIT 1`,
      [bookingId],
    );
    return rows[0] ? toBookingHistoryDto(rows[0]) : null;
  }

  async lockBookingForCancel(client: PoolClient, bookingId: string): Promise<BookingRow | null> {
    const { rows } = await client.query<BookingRow>(
      `SELECT id, user_id, event_id, tickets, unit_price_at_booking, total_price, status, booked_at, cancelled_at
       FROM bookings
       WHERE id = $1
       FOR UPDATE`,
      [bookingId],
    );
    return rows[0] ?? null;
  }

  async lockEventDateForCancel(
    client: PoolClient,
    eventId: string,
  ): Promise<{ id: string; event_date: Date } | null> {
    const { rows } = await client.query<{ id: string; event_date: Date }>(
      `SELECT id, event_date
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [eventId],
    );
    return rows[0] ?? null;
  }

  async markBookingCancelled(client: PoolClient, bookingId: string): Promise<BookingDto> {
    const { rows } = await client.query<BookingRow>(
      `UPDATE bookings
       SET status = 'cancelled', cancelled_at = NOW()
       WHERE id = $1
       RETURNING id, user_id, event_id, tickets, unit_price_at_booking, total_price, status, booked_at, cancelled_at`,
      [bookingId],
    );
    return toBookingDto(rows[0]!);
  }

  async restoreEventSeats(client: PoolClient, eventId: string, tickets: number): Promise<void> {
    await client.query(
      `UPDATE events
       SET seats_available = seats_available + $1, updated_at = NOW()
       WHERE id = $2`,
      [tickets, eventId],
    );
  }
}
