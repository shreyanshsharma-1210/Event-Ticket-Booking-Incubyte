import type { Pool } from 'pg';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app.js';
import { provisionAdmin } from '../../src/modules/auth/admin-seed.js';
import { setupTestDb, teardownTestDb, truncateTestTables } from '../helpers/db.js';

describe('Events CRUD, Search & Add-Seats integration', () => {
  let pool: Pool;
  let app: ReturnType<typeof createApp>;
  let adminToken: string;
  let userToken: string;
  let userId: string;

  const futureDate = (daysAhead: number): string =>
    new Date(Date.now() + daysAhead * 86_400_000).toISOString();
  const pastDate = (daysAgo: number): string =>
    new Date(Date.now() - daysAgo * 86_400_000).toISOString();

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

    const reg = await request(app).post('/api/auth/register').send({
      name: 'Standard User',
      email: 'user@example.com',
      password: 'UserP@ss12!',
    });
    userId = reg.body.user.id as string;
    const userLogin = await request(app).post('/api/auth/login').send({
      email: 'user@example.com',
      password: 'UserP@ss12!',
    });
    userToken = userLogin.body.token as string;
  });

  afterAll(async () => {
    await teardownTestDb(pool);
  });

  it('allows admin to create an event, rejects normal user, invalid fields, and duplicate eventCode', async () => {
    const payload = {
      eventCode: 'CONF-001',
      name: 'Global Tech Summit',
      venue: 'Bengaluru Arena',
      category: 'conference',
      eventDate: futureDate(10),
      ticketPrice: 49.99,
      seatsAvailable: 100,
    };

    const userRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${userToken}`)
      .send(payload);
    expect(userRes.status).toBe(403);

    const created = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(payload);
    expect(created.status).toBe(201);
    expect(created.body.event).toMatchObject({
      eventCode: 'CONF-001',
      name: 'Global Tech Summit',
      venue: 'Bengaluru Arena',
      category: 'conference',
      ticketPrice: 49.99,
      seatsAvailable: 100,
    });
    expect(created.body.event.id).toBeDefined();

    const dup = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ...payload, name: 'Different Name' });
    expect(dup.status).toBe(409);

    const invalid = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ...payload, eventCode: 'CONF-002', ticketPrice: -10 });
    expect(invalid.status).toBe(400);
  });

  it('lists upcoming events ordered by eventDate and excludes past events', async () => {
    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'PAST-001',
        name: 'Past Concert',
        venue: 'Old Hall',
        category: 'concert',
        eventDate: pastDate(2),
        ticketPrice: 20,
        seatsAvailable: 50,
      });

    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'FUT-002',
        name: 'Later Event',
        venue: 'Hall B',
        category: 'sports',
        eventDate: futureDate(15),
        ticketPrice: 30,
        seatsAvailable: 50,
      });

    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'FUT-001',
        name: 'Sooner Event',
        venue: 'Hall A',
        category: 'theatre',
        eventDate: futureDate(5),
        ticketPrice: 25,
        seatsAvailable: 50,
      });

    const listRes = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${userToken}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.events).toHaveLength(2);
    expect(listRes.body.events.map((e: { eventCode: string }) => e.eventCode)).toEqual([
      'FUT-001',
      'FUT-002',
    ]);
  });

  it('searches upcoming events by single/combined filters and safely handles SQL-injection inputs', async () => {
    const d5 = futureDate(5);
    const d12 = futureDate(12);

    await request(app).post('/api/events').set('Authorization', `Bearer ${adminToken}`).send({
      eventCode: 'SRCH-1',
      name: 'Indie Rock Night',
      venue: 'Mumbai Dome',
      category: 'concert',
      eventDate: d5,
      ticketPrice: 40,
      seatsAvailable: 100,
    });

    await request(app).post('/api/events').set('Authorization', `Bearer ${adminToken}`).send({
      eventCode: 'SRCH-2',
      name: 'Jazz Evening',
      venue: 'Delhi Stage',
      category: 'concert',
      eventDate: d12,
      ticketPrice: 90,
      seatsAvailable: 100,
    });

    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'SRCH-PAST',
        name: 'Rock Archive',
        venue: 'Mumbai Dome',
        category: 'concert',
        eventDate: pastDate(1),
        ticketPrice: 40,
        seatsAvailable: 100,
      });

    const byName = await request(app)
      .get('/api/events/search?name=rock')
      .set('Authorization', `Bearer ${userToken}`);
    expect(byName.status).toBe(200);
    expect(byName.body.events.map((e: { eventCode: string }) => e.eventCode)).toEqual(['SRCH-1']);

    const byVenue = await request(app)
      .get('/api/events/search?venue=delhi')
      .set('Authorization', `Bearer ${userToken}`);
    expect(byVenue.body.events.map((e: { eventCode: string }) => e.eventCode)).toEqual(['SRCH-2']);

    const combined = await request(app)
      .get('/api/events/search')
      .query({ category: 'CONCERT', minPrice: 35, maxPrice: 50, endDate: futureDate(8) })
      .set('Authorization', `Bearer ${userToken}`);
    expect(combined.status).toBe(200);
    expect(combined.body.events.map((e: { eventCode: string }) => e.eventCode)).toEqual(['SRCH-1']);

    const badRange = await request(app)
      .get('/api/events/search?minPrice=100&maxPrice=20')
      .set('Authorization', `Bearer ${userToken}`);
    expect(badRange.status).toBe(400);

    const sqli = await request(app)
      .get('/api/events/search')
      .query({ name: "' OR '1'='1" })
      .set('Authorization', `Bearer ${userToken}`);
    expect(sqli.status).toBe(200);
    expect(sqli.body.events).toEqual([]);
  });

  it('updates and deletes events with admin RBAC, unique code check, 404, and booking-history protection', async () => {
    const e1 = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'UPD-1',
        name: 'Event One',
        venue: 'Venue 1',
        category: 'theatre',
        eventDate: futureDate(7),
        ticketPrice: 30,
        seatsAvailable: 40,
      });
    const e2 = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'UPD-2',
        name: 'Event Two',
        venue: 'Venue 2',
        category: 'theatre',
        eventDate: futureDate(8),
        ticketPrice: 35,
        seatsAvailable: 40,
      });

    const id1 = e1.body.event.id as string;

    const userUpdate = await request(app)
      .put(`/api/events/${id1}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ name: 'Hacked' });
    expect(userUpdate.status).toBe(403);

    const dupCodeUpdate = await request(app)
      .put(`/api/events/${id1}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ eventCode: 'UPD-2' });
    expect(dupCodeUpdate.status).toBe(409);

    const okUpdate = await request(app)
      .put(`/api/events/${id1}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ eventCode: 'UPD-1', ticketPrice: 45 });
    expect(okUpdate.status).toBe(200);
    expect(okUpdate.body.event.ticketPrice).toBe(45);

    const notFoundUpdate = await request(app)
      .put('/api/events/00000000-0000-0000-0000-000000000000')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Ghost' });
    expect(notFoundUpdate.status).toBe(404);

    // Delete e2 cleanly (no bookings)
    const del2 = await request(app)
      .delete(`/api/events/${e2.body.event.id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(del2.status).toBe(200);

    // Insert a booking for e1 to verify restrictive deletion policy
    await pool.query(
      `INSERT INTO bookings (user_id, event_id, tickets, unit_price_at_booking, total_price)
       VALUES ($1, $2, 1, 45.00, 45.00)`,
      [userId, id1],
    );

    const del1WithBooking = await request(app)
      .delete(`/api/events/${id1}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(del1WithBooking.status).toBe(409);
  });

  it('adds seats atomically (including concurrent requests) and rejects invalid/past/non-admin attempts', async () => {
    const upcoming = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'SEAT-1',
        name: 'Seat Test',
        venue: 'Hall',
        category: 'sports',
        eventDate: futureDate(4),
        ticketPrice: 25,
        seatsAvailable: 10,
      });
    const past = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'SEAT-PAST',
        name: 'Past Seat Test',
        venue: 'Hall',
        category: 'sports',
        eventDate: pastDate(1),
        ticketPrice: 25,
        seatsAvailable: 10,
      });

    const eventId = upcoming.body.event.id as string;

    const userAttempt = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ seats: 10 });
    expect(userAttempt.status).toBe(403);

    const badQty = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: 0 });
    expect(badQty.status).toBe(400);

    const pastAttempt = await request(app)
      .post(`/api/events/${past.body.event.id}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: 10 });
    expect(pastAttempt.status).toBe(400);

    // Concurrent add-seats calls (10 + 15 + 25 = 50 -> total 60)
    const results = await Promise.all([
      request(app)
        .post(`/api/events/${eventId}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 10 }),
      request(app)
        .post(`/api/events/${eventId}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 15 }),
      request(app)
        .post(`/api/events/${eventId}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 25 }),
    ]);

    expect(results.every((r) => r.status === 200)).toBe(true);
    const dbSeats = await pool.query<{ seats_available: number }>(
      'SELECT seats_available FROM events WHERE id = $1',
      [eventId],
    );
    expect(dbSeats.rows[0]?.seats_available).toBe(60);
  });

  it('allows admin to pause and resume an event while keeping it visible to users', async () => {
    const created = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'PAUSE-001',
        name: 'Holdable Concert',
        venue: 'Grand Hall',
        category: 'concert',
        eventDate: futureDate(8),
        ticketPrice: 35,
        seatsAvailable: 20,
      });
    expect(created.status).toBe(201);
    expect(created.body.event.isPaused).toBe(false);
    const eventId = created.body.event.id as string;

    const userAttempt = await request(app)
      .patch(`/api/events/${eventId}/pause`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ isPaused: true });
    expect(userAttempt.status).toBe(403);

    const pausedRes = await request(app)
      .patch(`/api/events/${eventId}/pause`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isPaused: true });
    expect(pausedRes.status).toBe(200);
    expect(pausedRes.body.event.isPaused).toBe(true);

    // Paused event must remain visible in user-facing GET /api/events and /api/events/search
    const listRes = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${userToken}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.events).toEqual(
      expect.arrayContaining([expect.objectContaining({ id: eventId, isPaused: true })]),
    );

    const searchRes = await request(app)
      .get('/api/events/search?name=Holdable')
      .set('Authorization', `Bearer ${userToken}`);
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.events).toEqual(
      expect.arrayContaining([expect.objectContaining({ id: eventId, isPaused: true })]),
    );

    const resumedRes = await request(app)
      .patch(`/api/events/${eventId}/pause`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isPaused: false });
    expect(resumedRes.status).toBe(200);
    expect(resumedRes.body.event.isPaused).toBe(false);
  });
});
