import type { Pool } from 'pg';
import { runMigrationsUp } from '../../src/db/migrate.js';
import { closePool, createDbPool } from '../../src/db/pool.js';
import { assertTestDatabaseUrl } from '../../src/db/test-guard.js';

/**
 * Connects to the verified test database and ensures all migrations are applied.
 */
export async function setupTestDb(): Promise<{ pool: Pool; testDbUrl: string }> {
  const testDbUrl = assertTestDatabaseUrl(process.env.DATABASE_URL_TEST);
  const pool = createDbPool(testDbUrl);
  await runMigrationsUp(testDbUrl);
  return { pool, testDbUrl };
}

/**
 * Truncates all application tables between tests after re-verifying the test DB identity.
 */
export async function truncateTestTables(pool: Pool): Promise<void> {
  assertTestDatabaseUrl(process.env.DATABASE_URL_TEST);
  await pool.query('TRUNCATE TABLE bookings, events, users RESTART IDENTITY CASCADE');
}

export async function teardownTestDb(pool: Pool | undefined): Promise<void> {
  if (pool) {
    await closePool(pool);
  }
}
