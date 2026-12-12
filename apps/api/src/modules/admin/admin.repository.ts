import type { Pool } from 'pg';

export interface AdminOverviewStats {
  totalEvents: number;
  upcomingEvents: number;
  soldOutEvents: number;
  totalBookings: number;
  confirmedBookings: number;
  cancelledBookings: number;
  totalTicketsBooked: number;
  confirmedSalesTotal: number;
  eventBookingCounts: Record<string, { bookingCount: number; ticketsBooked: number }>;
}

export interface AdminBookingItem {
  id: string;
  customerName: string;
  customerEmail: string;
  eventCode: string;
  eventName: string;
  eventVenue: string;
  eventCategory: string;
  eventDate: string;
  tickets: number;
  unitPriceAtBooking: number;
  totalPrice: number;
  status: 'confirmed' | 'cancelled';
  bookedAt: string;
  cancelledAt: string | null;
}

export class AdminRepository {
  constructor(private readonly pool: Pool) {}

  async getOverviewStats(): Promise<AdminOverviewStats> {
    const [eventsRes, bookingsRes, perEventRes] = await Promise.all([
      this.pool.query<{
        total_events: string;
        upcoming_events: string;
        sold_out_events: string;
      }>(`
        SELECT
          COUNT(*)::text AS total_events,
          COUNT(*) FILTER (WHERE event_date > NOW())::text AS upcoming_events,
          COUNT(*) FILTER (WHERE event_date > NOW() AND seats_available = 0)::text AS sold_out_events
        FROM events
      `),
      this.pool.query<{
        total_bookings: string;
        confirmed_bookings: string;
        cancelled_bookings: string;
        total_tickets_booked: string;
        confirmed_sales_total: string;
      }>(`
        SELECT
          COUNT(*)::text AS total_bookings,
          COUNT(*) FILTER (WHERE status = 'confirmed')::text AS confirmed_bookings,
          COUNT(*) FILTER (WHERE status = 'cancelled')::text AS cancelled_bookings,
          COALESCE(SUM(tickets) FILTER (WHERE status = 'confirmed'), 0)::text AS total_tickets_booked,
          COALESCE(SUM(total_price) FILTER (WHERE status = 'confirmed'), 0)::text AS confirmed_sales_total
        FROM bookings
      `),
      this.pool.query<{
        event_id: string;
        booking_count: string;
        tickets_booked: string;
      }>(`
        SELECT
          event_id,
          COUNT(*) FILTER (WHERE status = 'confirmed')::text AS booking_count,
          COALESCE(SUM(tickets) FILTER (WHERE status = 'confirmed'), 0)::text AS tickets_booked
        FROM bookings
        GROUP BY event_id
      `),
    ]);

    const ev = eventsRes.rows[0]!;
    const bk = bookingsRes.rows[0]!;
    const eventBookingCounts: Record<string, { bookingCount: number; ticketsBooked: number }> = {};
    for (const row of perEventRes.rows) {
      eventBookingCounts[row.event_id] = {
        bookingCount: Number(row.booking_count),
        ticketsBooked: Number(row.tickets_booked),
      };
    }

    return {
      totalEvents: Number(ev.total_events),
      upcomingEvents: Number(ev.upcoming_events),
      soldOutEvents: Number(ev.sold_out_events),
      totalBookings: Number(bk.total_bookings),
      confirmedBookings: Number(bk.confirmed_bookings),
      cancelledBookings: Number(bk.cancelled_bookings),
      totalTicketsBooked: Number(bk.total_tickets_booked),
      confirmedSalesTotal: Number(bk.confirmed_sales_total),
      eventBookingCounts,
    };
  }

  async listAllBookings(): Promise<AdminBookingItem[]> {
    const { rows } = await this.pool.query<{
      id: string;
      customer_name: string;
      customer_email: string;
      event_code: string;
      event_name: string;
      event_venue: string;
      event_category: string;
      event_date: Date;
      tickets: number;
      unit_price_at_booking: string;
      total_price: string;
      status: 'confirmed' | 'cancelled';
      booked_at: Date;
      cancelled_at: Date | null;
    }>(`
      SELECT
        b.id,
        u.name AS customer_name,
        u.email AS customer_email,
        e.event_code,
        e.name AS event_name,
        e.venue AS event_venue,
        e.category AS event_category,
        e.event_date,
        b.tickets,
        b.unit_price_at_booking,
        b.total_price,
        b.status,
        b.booked_at,
        b.cancelled_at
      FROM bookings b
      INNER JOIN users u ON u.id = b.user_id
      INNER JOIN events e ON e.id = b.event_id
      ORDER BY b.booked_at DESC
    `);

    return rows.map((row) => ({
      id: row.id,
      customerName: row.customer_name,
      customerEmail: row.customer_email,
      eventCode: row.event_code,
      eventName: row.event_name,
      eventVenue: row.event_venue,
      eventCategory: row.event_category,
      eventDate:
        row.event_date instanceof Date ? row.event_date.toISOString() : String(row.event_date),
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
    }));
  }
}
