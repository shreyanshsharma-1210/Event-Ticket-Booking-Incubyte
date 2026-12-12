import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import type { Pool } from 'pg';
import { runMigrationsUp } from '../../apps/api/src/db/migrate.js';
import { closePool, createDbPool } from '../../apps/api/src/db/pool.js';
import { assertTestDatabaseConfig } from '../../apps/api/src/db/test-guard.js';
import { provisionAdmin } from '../../apps/api/src/modules/auth/admin-seed.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export async function withE2eDb<T>(fn: (pool: Pool, schema: string) => Promise<T>): Promise<T> {
  const { connectionString, schema } = assertTestDatabaseConfig(
    process.env.DATABASE_URL_TEST,
    process.env.DATABASE_TEST_SCHEMA,
  );
  await runMigrationsUp(connectionString, schema);
  const pool = createDbPool(connectionString, { schema });
  try {
    return await fn(pool, schema);
  } finally {
    await closePool(pool);
  }
}

export async function resetE2eDatabase(): Promise<void> {
  await withE2eDb(async (pool, schema) => {
    await pool.query(
      `TRUNCATE TABLE "${schema}".bookings, "${schema}".events, "${schema}".users RESTART IDENTITY CASCADE`,
    );
  });
}

export async function seedE2eAdmin(
  email = 'admin@eventpulse.test',
  password = 'AdminPassword123!',
): Promise<void> {
  await withE2eDb(async (pool) => {
    await provisionAdmin(pool, {
      name: 'System Admin',
      email,
      password,
    });
  });
}
