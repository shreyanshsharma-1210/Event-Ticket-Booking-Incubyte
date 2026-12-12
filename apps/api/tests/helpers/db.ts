import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import type { Pool } from 'pg';
import { runMigrationsUp } from '../../src/db/migrate.js';
import { closePool, createDbPool } from '../../src/db/pool.js';
import { assertTestDatabaseConfig } from '../../src/db/test-guard.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../../../.env') });

export interface TestDbContext {
  pool: Pool;
  testDbUrl: string;
  schema: string;
}

/**
 * Connects to the verified test database/schema and ensures all migrations are applied.
 */
export async function setupTestDb(): Promise<TestDbContext> {
  const { connectionString, schema } = assertTestDatabaseConfig(
    process.env.DATABASE_URL_TEST,
    process.env.DATABASE_TEST_SCHEMA,
  );
  await runMigrationsUp(connectionString, schema);
  const pool = createDbPool(connectionString, { schema });
  return { pool, testDbUrl: connectionString, schema };
}

/**
 * Truncates all application tables in the verified test schema between tests.
 */
export async function truncateTestTables(pool: Pool): Promise<void> {
  const { schema } = assertTestDatabaseConfig(
    process.env.DATABASE_URL_TEST,
    process.env.DATABASE_TEST_SCHEMA,
  );
  await pool.query(
    `TRUNCATE TABLE "${schema}".bookings, "${schema}".events, "${schema}".users RESTART IDENTITY CASCADE`,
  );
}

export async function teardownTestDb(pool: Pool | undefined): Promise<void> {
  if (pool) {
    await closePool(pool);
  }
}
