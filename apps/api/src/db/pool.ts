import { Pool, type PoolClient, type PoolConfig } from 'pg';

let defaultPool: Pool | null = null;

export interface DbPoolOptions extends Partial<PoolConfig> {
  schema?: string;
}

/**
 * Resolves SSL configuration for managed PostgreSQL (e.g. Supabase) while
 * keeping local localhost/127.0.0.1 connections SSL-optional.
 */
export function resolveSslConfig(connectionString: string): PoolConfig['ssl'] {
  try {
    const parsed = new URL(connectionString);
    const host = parsed.hostname.toLowerCase();
    const isLocal = host === 'localhost' || host === '127.0.0.1' || host === '::1';
    const sslMode = parsed.searchParams.get('sslmode')?.toLowerCase();

    if (!isLocal || sslMode === 'require' || sslMode === 'verify-full') {
      return { rejectUnauthorized: false };
    }
  } catch {
    // Fall back to default pg SSL handling if URL parsing fails
  }
  return undefined;
}

/**
 * Creates a configured PostgreSQL connection pool without eagerly opening
 * connections at module import time.
 */
export function createDbPool(connectionString: string, options: DbPoolOptions = {}): Pool {
  if (!connectionString) {
    throw new Error('A PostgreSQL connection string is required to create a pool.');
  }

  const { schema, ...overrides } = options;
  if (schema && !/^[a-z][a-z0-9_]*$/.test(schema)) {
    throw new Error(`Invalid PostgreSQL schema identifier: "${schema}"`);
  }

  const pool = new Pool({
    connectionString,
    ssl: resolveSslConfig(connectionString),
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
    ...(schema && schema !== 'public' ? { options: `-c search_path=${schema},public` } : {}),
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
    defaultPool = createDbPool(url, {
      schema: process.env.DATABASE_SCHEMA || undefined,
    });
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
