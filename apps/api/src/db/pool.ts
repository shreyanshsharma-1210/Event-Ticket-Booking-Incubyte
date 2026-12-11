import { Pool, type PoolClient, type PoolConfig } from 'pg';

let defaultPool: Pool | null = null;

/**
 * Creates a configured PostgreSQL connection pool without eagerly opening
 * connections at module import time.
 */
export function createDbPool(connectionString: string, overrides: Partial<PoolConfig> = {}): Pool {
  if (!connectionString) {
    throw new Error('A PostgreSQL connection string is required to create a pool.');
  }

  const pool = new Pool({
    connectionString,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
    ...overrides,
  });

  pool.on('error', (err) => {
    console.error('Unexpected PostgreSQL pool error:', err.message);
  });

  return pool;
}

/**
 * Lazily returns the default application pool using DATABASE_URL.
 */
export function getDefaultPool(): Pool {
  if (!defaultPool) {
    const url = process.env.DATABASE_URL;
    if (!url) {
      throw new Error('DATABASE_URL environment variable is not set.');
    }
    defaultPool = createDbPool(url);
  }
  return defaultPool;
}

/**
 * Executes a callback inside an explicit ACID transaction (BEGIN/COMMIT/ROLLBACK).
 */
export async function withTransaction<T>(
  pool: Pool,
  fn: (client: PoolClient) => Promise<T>,
): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Gracefully drains and closes a PostgreSQL pool.
 */
export async function closePool(pool: Pool): Promise<void> {
  await pool.end();
  if (pool === defaultPool) {
    defaultPool = null;
  }
}
