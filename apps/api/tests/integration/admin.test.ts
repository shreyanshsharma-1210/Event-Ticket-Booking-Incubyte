import type { Pool } from 'pg';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app.js';
import { provisionAdmin } from '../../src/modules/auth/admin-seed.js';
import { setupTestDb, teardownTestDb, truncateTestTables } from '../helpers/db.js';

describe('Admin overview & bookings API (integration)', () => {
  let pool: Pool;
  let app: ReturnType<typeof createApp>;

  beforeAll(async () => {
    process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret_key_for_integration';
    const setup = await setupTestDb();
    pool = setup.pool;
    app = createApp(pool);
  });

  beforeEach(async () => {
    await truncateTestTables(pool);
  });

  afterAll(async () => {
    await teardownTestDb(pool);
  });

  it('rejects unauthenticated requests (401) and regular users (403)', async () => {
    const unauthOverview = await request(app).get('/api/admin/overview');
    expect(unauthOverview.status).toBe(401);

    const unauthBookings = await request(app).get('/api/admin/bookings');
    expect(unauthBookings.status).toBe(401);

    await request(app).post('/api/auth/register').send({
      name: 'Regular User',
      email: 'regular@example.com',
      password: 'Password123!',
    });
    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'regular@example.com',
      password: 'Password123!',
    });
    const userToken = (loginRes.body as { token: string }).token;

    const userOverview = await request(app)
      .get('/api/admin/overview')
      .set('Authorization', `Bearer ${userToken}`);
    expect(userOverview.status).toBe(403);

    const userBookings = await request(app)
      .get('/api/admin/bookings')
      .set('Authorization', `Bearer ${userToken}`);
    expect(userBookings.status).toBe(403);
  });

  it('returns accurate real database overview metrics and bookings list for admin', async () => {
    await provisionAdmin(pool, {
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'AdminPassword123!',
    });
    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@example.com',
      password: 'AdminPassword123!',
    });
    const adminToken = (adminLogin.body as { token: string }).token;

    const future = new Date(Date.now() + 86_400_000 * 5).toISOString();
    const ev1Res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'ADM-01',
        name: 'Mumbai Jazz',
        venue: 'NCPA, Mumbai',
        category: 'concert',
        eventDate: future,
        ticketPrice: 1500,
        seatsAvailable: 10,
      });
    expect(ev1Res.status).toBe(201);
    const event1 = ev1Res.body.event as { id: string };

    await request(app).post('/api/events').set('Authorization', `Bearer ${adminToken}`).send({
      eventCode: 'ADM-02',
      name: 'Sold Out Show',
      venue: 'Delhi',
      category: 'theatre',
      eventDate: future,
      ticketPrice: 500,
      seatsAvailable: 0,
    });

    await request(app).post('/api/auth/register').send({
      name: 'Customer One',
      email: 'cust1@example.com',
      password: 'Password123!',
    });
    const custLogin = await request(app).post('/api/auth/login').send({
      email: 'cust1@example.com',
      password: 'Password123!',
    });
    const custToken = (custLogin.body as { token: string }).token;

    await request(app)
      .post(`/api/events/${event1.id}/book`)
      .set('Authorization', `Bearer ${custToken}`)
      .send({ tickets: 2 });

    const overviewRes = await request(app)
      .get('/api/admin/overview')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(overviewRes.status).toBe(200);
    expect(overviewRes.body.overview).toMatchObject({
      totalEvents: 2,
      upcomingEvents: 2,
      soldOutEvents: 1,
      totalBookings: 1,
      confirmedBookings: 1,
      cancelledBookings: 0,
      totalTicketsBooked: 2,
      confirmedSalesTotal: 3000,
    });
    expect(overviewRes.body.overview.eventBookingCounts[event1.id]).toEqual({
      bookingCount: 1,
      ticketsBooked: 2,
    });

    const bookingsRes = await request(app)
      .get('/api/admin/bookings')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(bookingsRes.status).toBe(200);
    expect(bookingsRes.body.bookings).toHaveLength(1);
    expect(bookingsRes.body.bookings[0]).toMatchObject({
      customerName: 'Customer One',
      customerEmail: 'cust1@example.com',
      eventCode: 'ADM-01',
      eventName: 'Mumbai Jazz',
      tickets: 2,
      unitPriceAtBooking: 1500,
      totalPrice: 3000,
      status: 'confirmed',
    });
    expect(bookingsRes.body.bookings[0]).not.toHaveProperty('passwordHash');
  });
});
