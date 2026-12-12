import 'dotenv/config';
import type { Pool } from 'pg';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { runMigrationsDown, runMigrationsUp } from '../../src/db/migrate.js';
import { setupTestDb, teardownTestDb, truncateTestTables } from '../helpers/db.js';

describe('PostgreSQL schema and migration integration', () => {
  let pool: Pool;
  let testDbUrl: string;
  let schema: string;

  beforeAll(async () => {
    const setup = await setupTestDb();
    pool = setup.pool;
    testDbUrl = setup.testDbUrl;
    schema = setup.schema;
  });

  beforeEach(async () => {
    await truncateTestTables(pool);
  });

  afterAll(async () => {
    await teardownTestDb(pool);
  });

  it('connects to PostgreSQL and executes a basic query', async () => {
    const result = await pool.query<{ ok: number }>('SELECT 1 AS ok');
    expect(result.rows[0]?.ok).toBe(1);
  });

  it('runs migrations idempotently when invoked repeatedly', async () => {
    await expect(runMigrationsUp(testDbUrl, schema)).resolves.not.toThrow();
  });

  it('supports migration rollback and reapplication in the disposable test schema', async () => {
    await expect(runMigrationsDown(testDbUrl, 1, schema)).resolves.not.toThrow();
    await expect(runMigrationsUp(testDbUrl, schema)).resolves.not.toThrow();
  });

  it('creates users, events, and bookings tables with expected columns and types', async () => {
    const { rows } = await pool.query<{
      table_name: string;
      column_name: string;
      data_type: string;
    }>(
      `
      SELECT table_name, column_name, data_type
      FROM information_schema.columns
      WHERE table_schema = $1
        AND table_name IN ('users', 'events', 'bookings')
      ORDER BY table_name, ordinal_position
    `,
      [schema],
    );

    const byTable = new Map<string, Map<string, string>>();
    for (const row of rows) {
      if (!byTable.has(row.table_name)) {
        byTable.set(row.table_name, new Map());
      }
      byTable.get(row.table_name)!.set(row.column_name, row.data_type);
    }

    expect(byTable.get('users')?.get('id')).toBe('uuid');
    expect(byTable.get('users')?.get('email')).toBe('character varying');
    expect(byTable.get('users')?.get('created_at')).toBe('timestamp with time zone');
    expect(byTable.get('users')?.get('updated_at')).toBe('timestamp with time zone');

    expect(byTable.get('events')?.get('id')).toBe('uuid');
    expect(byTable.get('events')?.get('event_code')).toBe('character varying');
    expect(byTable.get('events')?.get('event_date')).toBe('timestamp with time zone');
    expect(byTable.get('events')?.get('ticket_price')).toBe('numeric');
    expect(byTable.get('events')?.get('seats_available')).toBe('integer');

    expect(byTable.get('bookings')?.get('id')).toBe('uuid');
    expect(byTable.get('bookings')?.get('user_id')).toBe('uuid');
    expect(byTable.get('bookings')?.get('event_id')).toBe('uuid');
    expect(byTable.get('bookings')?.get('unit_price_at_booking')).toBe('numeric');
    expect(byTable.get('bookings')?.get('total_price')).toBe('numeric');
    expect(byTable.get('bookings')?.get('booked_at')).toBe('timestamp with time zone');
    expect(byTable.get('bookings')?.get('cancelled_at')).toBe('timestamp with time zone');
  });

  it('enforces unique user emails and valid user roles', async () => {
    const inserted = await pool.query<{ id: string; role: string }>(
      `INSERT INTO users (name, email, password_hash)
       VALUES ('Alice', 'alice@example.com', 'hashed_pw')
       RETURNING id, role`,
    );
    expect(inserted.rows[0]?.id).toMatch(/^[0-9a-f-]{36}$/i);
    expect(inserted.rows[0]?.role).toBe('user');

    await expect(
      pool.query(
        `INSERT INTO users (name, email, password_hash)
         VALUES ('Alice 2', 'alice@example.com', 'hashed_pw')`,
      ),
    ).rejects.toMatchObject({ code: '23505' });

    await expect(
      pool.query(
        `INSERT INTO users (name, email, password_hash, role)
         VALUES ('Bob', 'bob@example.com', 'hashed_pw', 'superadmin')`,
      ),
    ).rejects.toMatchObject({ code: '23514' });
  });

  it('enforces unique event codes, non-negative ticket prices, and non-negative seats', async () => {
    await pool.query(
      `INSERT INTO events (event_code, name, venue, category, event_date, ticket_price, seats_available)
       VALUES ('EVT-001', 'Rock Night', 'Arena', 'concert', NOW() + INTERVAL '2 days', 49.99, 100)`,
    );

    await expect(
      pool.query(
        `INSERT INTO events (event_code, name, venue, category, event_date, ticket_price, seats_available)
         VALUES ('EVT-001', 'Duplicate', 'Hall', 'concert', NOW() + INTERVAL '3 days', 10.00, 50)`,
      ),
    ).rejects.toMatchObject({ code: '23505' });

    await expect(
      pool.query(
        `INSERT INTO events (event_code, name, venue, category, event_date, ticket_price, seats_available)
         VALUES ('EVT-002', 'Neg Price', 'Hall', 'concert', NOW() + INTERVAL '3 days', -0.01, 50)`,
      ),
    ).rejects.toMatchObject({ code: '23514' });

    await expect(
      pool.query(
        `INSERT INTO events (event_code, name, venue, category, event_date, ticket_price, seats_available)
         VALUES ('EVT-003', 'Neg Seats', 'Hall', 'concert', NOW() + INTERVAL '3 days', 10.00, -1)`,
      ),
    ).rejects.toMatchObject({ code: '23514' });
  });

  it('enforces booking constraints, foreign keys, price snapshots, and restrictive event deletion', async () => {
    const userRes = await pool.query<{ id: string }>(
      `INSERT INTO users (name, email, password_hash)
       VALUES ('Buyer', 'buyer@example.com', 'hashed_pw')
       RETURNING id`,
    );
    const eventRes = await pool.query<{ id: string }>(
      `INSERT INTO events (event_code, name, venue, category, event_date, ticket_price, seats_available)
       VALUES ('EVT-100', 'Summit', 'Center', 'conference', NOW() + INTERVAL '5 days', 75.50, 20)
       RETURNING id`,
    );
    const userId = userRes.rows[0]!.id;
    const eventId = eventRes.rows[0]!.id;

    // Invalid ticket count (0)
    await expect(
      pool.query(
        `INSERT INTO bookings (user_id, event_id, tickets, unit_price_at_booking, total_price)
         VALUES ($1, $2, 0, 75.50, 0.00)`,
        [userId, eventId],
      ),
    ).rejects.toMatchObject({ code: '23514' });

    // Invalid booking status
    await expect(
      pool.query(
        `INSERT INTO bookings (user_id, event_id, tickets, unit_price_at_booking, total_price, status)
         VALUES ($1, $2, 1, 75.50, 75.50, 'pending')`,
        [userId, eventId],
      ),
    ).rejects.toMatchObject({ code: '23514' });

    // Invalid foreign key
    await expect(
      pool.query(
        `INSERT INTO bookings (user_id, event_id, tickets, unit_price_at_booking, total_price)
         VALUES ('00000000-0000-0000-0000-000000000000', $1, 1, 75.50, 75.50)`,
        [eventId],
      ),
    ).rejects.toMatchObject({ code: '23503' });

    // Valid booking preserves price snapshot even if event price changes
    const bookingRes = await pool.query<{
      id: string;
      total_price: string;
      status: string;
    }>(
      `INSERT INTO bookings (user_id, event_id, tickets, unit_price_at_booking, total_price)
       VALUES ($1, $2, 2, 75.50, 151.00)
       RETURNING id, total_price, status`,
      [userId, eventId],
    );
    expect(bookingRes.rows[0]?.status).toBe('confirmed');
    expect(bookingRes.rows[0]?.total_price).toBe('151.00');

    await pool.query(`UPDATE events SET ticket_price = 120.00 WHERE id = $1`, [eventId]);
    const afterPriceChange = await pool.query<{
      unit_price_at_booking: string;
      total_price: string;
    }>(`SELECT unit_price_at_booking, total_price FROM bookings WHERE id = $1`, [
      bookingRes.rows[0]!.id,
    ]);
    expect(afterPriceChange.rows[0]?.unit_price_at_booking).toBe('75.50');
    expect(afterPriceChange.rows[0]?.total_price).toBe('151.00');

    // Provisional referential integrity: deleting an event with bookings is rejected (23503)
    await expect(pool.query(`DELETE FROM events WHERE id = $1`, [eventId])).rejects.toMatchObject({
      code: '23503',
    });
  });

  it('creates expected indexes on events and bookings', async () => {
    const { rows } = await pool.query<{ indexname: string }>(
      `
      SELECT indexname
      FROM pg_indexes
      WHERE schemaname = $1
        AND tablename IN ('events', 'bookings')
    `,
      [schema],
    );
    const names = rows.map((r) => r.indexname);
    expect(names).toEqual(
      expect.arrayContaining([
        'idx_events_event_date',
        'idx_events_category_price',
        'idx_bookings_user_id_booked_at',
        'idx_bookings_event_id',
      ]),
    );
  });
});
