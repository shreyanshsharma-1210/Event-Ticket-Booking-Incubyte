import type { Pool, PoolClient } from 'pg';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app.js';
import { withTransaction } from '../../src/db/pool.js';
import { provisionAdmin } from '../../src/modules/auth/admin-seed.js';
import { BookingsRepository } from '../../src/modules/bookings/bookings.repository.js';
import { setupTestDb, teardownTestDb, truncateTestTables } from '../helpers/db.js';

describe('Bookings, History, Cancellation & Concurrency integration', () => {
  let pool: Pool;
  let app: ReturnType<typeof createApp>;
  let adminToken: string;
  let user1Token: string;
  let user2Token: string;

  const futureDate = (daysAhead = 5): string =>
    new Date(Date.now() + daysAhead * 86_400_000).toISOString();
  const pastDate = (daysAgo = 2): string =>
    new Date(Date.now() - daysAgo * 86_400_000).toISOString();

  async function registerAndLogin(name: string, email: string): Promise<string> {
    await request(app).post('/api/auth/register').send({
      name,
      email,
      password: 'UserP@ss12!',
    });
    const login = await request(app).post('/api/auth/login').send({
      email,
      password: 'UserP@ss12!',
    });
    return login.body.token as string;
  }

  async function createEvent(overrides: Record<string, unknown> = {}): Promise<{
    id: string;
    ticketPrice: number;
    seatsAvailable: number;
  }> {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: `EVT-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
        name: 'Live Concert',
        venue: 'City Arena',
        category: 'concert',
        eventDate: futureDate(5),
        ticketPrice: 19.99,
        seatsAvailable: 10,
        ...overrides,
      });
    return res.body.event as { id: string; ticketPrice: number; seatsAvailable: number };
  }

  beforeAll(async () => {
    process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret_key_for_integration';
    const setup = await setupTestDb();
    pool = setup.pool;
    app = createApp(pool);
  });

  beforeEach(async () => {
    await truncateTestTables(pool);

    await provisionAdmin(pool, {
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'AdminPassword123!',
    });
    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@example.com',
      password: 'AdminPassword123!',
    });
    adminToken = adminLogin.body.token as string;

    user1Token = await registerAndLogin('User One', 'user1@example.com');
    user2Token = await registerAndLogin('User Two', 'user2@example.com');
  });

  afterAll(async () => {
    await teardownTestDb(pool);
  });

  it('books tickets atomically, stores price snapshot, and preserves snapshot after event price update', async () => {
    const event = await createEvent({ ticketPrice: 19.99, seatsAvailable: 10 });

    const bookRes = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ tickets: 3 });

    expect(bookRes.status).toBe(201);
    expect(bookRes.body.booking).toMatchObject({
      eventId: event.id,
      tickets: 3,
      unitPriceAtBooking: 19.99,
      totalPrice: 59.97,
      status: 'confirmed',
    });
    expect(bookRes.body.booking.bookedAt).toBeDefined();

    const seatsRes = await pool.query<{ seats_available: number }>(
      'SELECT seats_available FROM events WHERE id = $1',
      [event.id],
    );
    expect(seatsRes.rows[0]?.seats_available).toBe(7);

    // Admin updates event price later; existing booking total must remain 59.97
    await request(app)
      .put(`/api/events/${event.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ticketPrice: 99.0 });

    const historyRes = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${user1Token}`);
    expect(historyRes.status).toBe(200);
    expect(historyRes.body.bookings).toHaveLength(1);
    expect(historyRes.body.bookings[0].unitPriceAtBooking).toBe(19.99);
    expect(historyRes.body.bookings[0].totalPrice).toBe(59.97);
  });

  it('rejects invalid booking requests (unauth, bad quantities, missing/past/insufficient seats)', async () => {
    const event = await createEvent({ seatsAvailable: 2 });
    const pastEvent = await createEvent({ eventDate: pastDate(1), seatsAvailable: 10 });

    expect(
      (await request(app).post(`/api/events/${event.id}/book`).send({ tickets: 1 })).status,
    ).toBe(401);

    expect(
      (
        await request(app)
          .post('/api/events/00000000-0000-0000-0000-000000000000/book')
          .set('Authorization', `Bearer ${user1Token}`)
          .send({ tickets: 1 })
      ).status,
    ).toBe(404);

    for (const badQty of [0, -2, 1.5, '2']) {
      const r = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ tickets: badQty });
      expect(r.status).toBe(400);
    }

    const overCap = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ tickets: 3 });
    expect(overCap.status).toBe(409);

    const pastRes = await request(app)
      .post(`/api/events/${pastEvent.id}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ tickets: 1 });
    expect(pastRes.status).toBe(400);

    const seatsRes = await pool.query<{ seats_available: number }>(
      'SELECT seats_available FROM events WHERE id = $1',
      [event.id],
    );
    expect(seatsRes.rows[0]?.seats_available).toBe(2);
  });

  it('returns only own bookings (including cancelled) ordered newest-first, and handles empty history', async () => {
    const emptyRes = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${user2Token}`);
    expect(emptyRes.status).toBe(200);
    expect(emptyRes.body.bookings).toEqual([]);

    const event = await createEvent({ seatsAvailable: 10, ticketPrice: 25 });
    const b1 = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ tickets: 1 });
    const b2 = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ tickets: 2 });
    await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${user2Token}`)
      .send({ tickets: 1 });

    // Cancel b1; it must still appear in user1's booking history
    await request(app)
      .post(`/api/bookings/${b1.body.booking.id}/cancel`)
      .set('Authorization', `Bearer ${user1Token}`);

    const meRes = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${user1Token}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.bookings).toHaveLength(2);
    expect(meRes.body.bookings[0].id).toBe(b2.body.booking.id);
    expect(meRes.body.bookings[1].id).toBe(b1.body.booking.id);
    expect(meRes.body.bookings[1].status).toBe('cancelled');
    expect(meRes.body.bookings[0].event.name).toBe('Live Concert');
  });

  it('enforces cancellation ownership, deadline, double-cancel conflict, and exact seat restoration', async () => {
    const event = await createEvent({ seatsAvailable: 10 });
    const bRes = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ tickets: 4 });
    const bookingId = bRes.body.booking.id as string;

    // Unauthenticated
    expect((await request(app).post(`/api/bookings/${bookingId}/cancel`)).status).toBe(401);

    // Non-owner
    const nonOwner = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${user2Token}`);
    expect(nonOwner.status).toBe(403);

    // Missing booking
    const missing = await request(app)
      .post('/api/bookings/00000000-0000-0000-0000-000000000000/cancel')
      .set('Authorization', `Bearer ${user1Token}`);
    expect(missing.status).toBe(404);

    // Valid cancel
    const cancelOk = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${user1Token}`);
    expect(cancelOk.status).toBe(200);
    expect(cancelOk.body.booking.status).toBe('cancelled');
    expect(cancelOk.body.booking.cancelledAt).toBeTruthy();

    const seatsAfterCancel = await pool.query<{ seats_available: number }>(
      'SELECT seats_available FROM events WHERE id = $1',
      [event.id],
    );
    expect(seatsAfterCancel.rows[0]?.seats_available).toBe(10);

    // Double cancel -> 409
    const doubleCancel = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${user1Token}`);
    expect(doubleCancel.status).toBe(409);

    // Cannot cancel after event has started
    const b2Res = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ tickets: 1 });
    await pool.query("UPDATE events SET event_date = NOW() - INTERVAL '1 hour' WHERE id = $1", [
      event.id,
    ]);
    const pastCancel = await request(app)
      .post(`/api/bookings/${b2Res.body.booking.id}/cancel`)
      .set('Authorization', `Bearer ${user1Token}`);
    expect(pastCancel.status).toBe(400);
  });

  it('prevents overselling when two users race for the final seat and under multi-buyer contention', async () => {
    const singleSeatEvent = await createEvent({ seatsAvailable: 1 });

    const [r1, r2] = await Promise.all([
      request(app)
        .post(`/api/events/${singleSeatEvent.id}/book`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ tickets: 1 }),
      request(app)
        .post(`/api/events/${singleSeatEvent.id}/book`)
        .set('Authorization', `Bearer ${user2Token}`)
        .send({ tickets: 1 }),
    ]);

    const statuses = [r1.status, r2.status].sort();
    expect(statuses).toEqual([201, 409]);

    const seats1 = await pool.query<{ seats_available: number }>(
      'SELECT seats_available FROM events WHERE id = $1',
      [singleSeatEvent.id],
    );
    expect(seats1.rows[0]?.seats_available).toBe(0);

    // Multi-buyer race: 4 concurrent requests for 3 seats each on an event with 7 seats
    const multiEvent = await createEvent({ seatsAvailable: 7 });
    const multiResults = await Promise.all([
      request(app)
        .post(`/api/events/${multiEvent.id}/book`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ tickets: 3 }),
      request(app)
        .post(`/api/events/${multiEvent.id}/book`)
        .set('Authorization', `Bearer ${user2Token}`)
        .send({ tickets: 3 }),
      request(app)
        .post(`/api/events/${multiEvent.id}/book`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ tickets: 3 }),
      request(app)
        .post(`/api/events/${multiEvent.id}/book`)
        .set('Authorization', `Bearer ${user2Token}`)
        .send({ tickets: 3 }),
    ]);

    const successes = multiResults.filter((r) => r.status === 201);
    const conflicts = multiResults.filter((r) => r.status === 409);
    expect(successes).toHaveLength(2);
    expect(conflicts).toHaveLength(2);

    const seatsMulti = await pool.query<{ seats_available: number }>(
      'SELECT seats_available FROM events WHERE id = $1',
      [multiEvent.id],
    );
    expect(seatsMulti.rows[0]?.seats_available).toBe(1);
  });

  it('prevents double seat restoration under concurrent cancellation requests', async () => {
    const event = await createEvent({ seatsAvailable: 10 });
    const bookingRes = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ tickets: 4 });
    const bookingId = bookingRes.body.booking.id as string;

    const [c1, c2] = await Promise.all([
      request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${user1Token}`),
      request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${user1Token}`),
    ]);

    expect([c1.status, c2.status].sort()).toEqual([200, 409]);

    const seatsAfter = await pool.query<{ seats_available: number }>(
      'SELECT seats_available FROM events WHERE id = $1',
      [event.id],
    );
    expect(seatsAfter.rows[0]?.seats_available).toBe(10);
  });

  it('rolls back seat deduction or booking cancellation when a mid-transaction DB failure occurs', async () => {
    const event = await createEvent({ seatsAvailable: 5 });
    const repo = new BookingsRepository(pool);

    // 1. Booking rollback: decrement seats then force failure before commit
    await expect(
      withTransaction(pool, async (client: PoolClient) => {
        await repo.lockEventForBooking(client, event.id);
        await repo.decrementEventSeats(client, event.id, 3);
        throw new Error('Simulated DB failure after seat deduction');
      }),
    ).rejects.toThrow('Simulated DB failure');

    const seatsAfterFailedBook = await pool.query<{ seats_available: number }>(
      'SELECT seats_available FROM events WHERE id = $1',
      [event.id],
    );
    expect(seatsAfterFailedBook.rows[0]?.seats_available).toBe(5);

    // 2. Cancellation rollback: mark cancelled then force failure before commit
    const bRes = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ tickets: 2 });
    const bookingId = bRes.body.booking.id as string;

    await expect(
      withTransaction(pool, async (client: PoolClient) => {
        await repo.lockBookingForCancel(client, bookingId);
        await repo.markBookingCancelled(client, bookingId);
        throw new Error('Simulated DB failure before seat restoration');
      }),
    ).rejects.toThrow('Simulated DB failure');

    const bookingRow = await pool.query<{ status: string }>(
      'SELECT status FROM bookings WHERE id = $1',
      [bookingId],
    );
    expect(bookingRow.rows[0]?.status).toBe('confirmed');
  });

  it('allows booking 4 or 5 tickets and rejects booking 6 tickets (maximum 5 per booking)', async () => {
    const event = await createEvent({ ticketPrice: 12.5, seatsAvailable: 15 });

    const res4 = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ tickets: 4 });

    expect(res4.status).toBe(201);
    expect(res4.body.booking.tickets).toBe(4);
    expect(res4.body.booking.totalPrice).toBe(50);

    const res5 = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${user2Token}`)
      .send({ tickets: 5 });

    expect(res5.status).toBe(201);
    expect(res5.body.booking.tickets).toBe(5);
    expect(res5.body.booking.totalPrice).toBe(62.5);

    const res6 = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ tickets: 6 });

    expect(res6.status).toBe(400);
    expect(res6.body.error.message).toMatch(/not more than 5 tickets/i);

    const seatsRes = await pool.query<{ seats_available: number }>(
      'SELECT seats_available FROM events WHERE id = $1',
      [event.id],
    );
    expect(seatsRes.rows[0]?.seats_available).toBe(6);
  });

  it('rejects booking a sold-out event (0 seats) while keeping it visible in GET /api/events', async () => {
    const soldOut = await createEvent({ name: 'Sold Out Special', seatsAvailable: 0 });

    const bookRes = await request(app)
      .post(`/api/events/${soldOut.id}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ tickets: 1 });
    expect(bookRes.status).toBe(409);

    const listRes = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${user1Token}`);
    expect(listRes.status).toBe(200);
    const found = (listRes.body.events as Array<{ id: string; seatsAvailable: number }>).find(
      (e) => e.id === soldOut.id,
    );
    expect(found).toBeDefined();
    expect(found?.seatsAvailable).toBe(0);
  });

  it('retrieves individual signed QR tickets for owner, supports 5-ticket bookings, blocks other users, and invalidates cancelled tickets', async () => {
    const event = await createEvent({
      name: 'Five Ticket Gala',
      ticketPrice: 499,
      seatsAvailable: 20,
    });

    const bookRes = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ tickets: 5 });
    expect(bookRes.status).toBe(201);
    const bookingId = bookRes.body.booking.id as string;

    // Unauthenticated -> 401
    const unauthRes = await request(app).get(`/api/bookings/${bookingId}/tickets`);
    expect(unauthRes.status).toBe(401);

    // Non-owner -> 403
    const otherUserRes = await request(app)
      .get(`/api/bookings/${bookingId}/tickets`)
      .set('Authorization', `Bearer ${user2Token}`);
    expect(otherUserRes.status).toBe(403);

    // Owner -> 200 with 5 unique valid QR tickets
    const ownerRes = await request(app)
      .get(`/api/bookings/${bookingId}/tickets`)
      .set('Authorization', `Bearer ${user1Token}`);
    expect(ownerRes.status).toBe(200);
    expect(ownerRes.body.booking.id).toBe(bookingId);
    expect(ownerRes.body.booking.status).toBe('confirmed');
    expect(ownerRes.body.tickets).toHaveLength(5);

    const ticketNumbers = new Set(
      (ownerRes.body.tickets as Array<{ ticketNumber: string }>).map((t) => t.ticketNumber),
    );
    const qrTokens = new Set(
      (ownerRes.body.tickets as Array<{ qrToken: string | null }>).map((t) => t.qrToken),
    );
    expect(ticketNumbers.size).toBe(5);
    expect(qrTokens.size).toBe(5);
    for (const t of ownerRes.body.tickets as Array<{
      ticketNumber: string;
      status: string;
      qrToken: string | null;
    }>) {
      expect(t.status).toBe('valid');
      expect(t.qrToken).toBeTruthy();
      expect(t.qrToken).not.toContain('user1@');
    }

    // Cancel booking -> tickets must not expose usable QR credentials
    const cancelRes = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${user1Token}`);
    expect(cancelRes.status).toBe(200);

    const afterCancelRes = await request(app)
      .get(`/api/bookings/${bookingId}/tickets`)
      .set('Authorization', `Bearer ${user1Token}`);
    expect(afterCancelRes.status).toBe(200);
    expect(afterCancelRes.body.booking.status).toBe('cancelled');
    for (const t of afterCancelRes.body.tickets as Array<{
      status: string;
      qrToken: string | null;
    }>) {
      expect(t.status).toBe('cancelled');
      expect(t.qrToken).toBeNull();
    }
  });

  it('rejects booking attempts for a paused event and allows booking once resumed', async () => {
    const event = await createEvent({ ticketPrice: 30, seatsAvailable: 10 });

    const pauseRes = await request(app)
      .patch(`/api/events/${event.id}/pause`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isPaused: true });
    expect(pauseRes.status).toBe(200);

    const pausedBook = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ tickets: 2 });
    expect(pausedBook.status).toBe(409);
    expect(pausedBook.body.error.code).toBe('EVENT_PAUSED');
    expect(pausedBook.body.error.message).toMatch(/booking is currently paused for this event/i);

    const dbSeats = await pool.query<{ seats_available: number }>(
      'SELECT seats_available FROM events WHERE id = $1',
      [event.id],
    );
    expect(dbSeats.rows[0]?.seats_available).toBe(10);

    const resumeRes = await request(app)
      .patch(`/api/events/${event.id}/pause`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isPaused: false });
    expect(resumeRes.status).toBe(200);

    const resumedBook = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ tickets: 2 });
    expect(resumedBook.status).toBe(201);
  });
});
