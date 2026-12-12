import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runner } from 'node-pg-migrate';
import { closePool, createDbPool } from './pool.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const migrationsDir = path.resolve(__dirname, '../../migrations');

async function withMigrationClient<T>(
  databaseUrl: string,
  schema: string,
  fn: (client: import('pg').PoolClient) => Promise<T>,
): Promise<T> {
  const pool = createDbPool(databaseUrl, { max: 1 });
  const client = await pool.connect();
  try {
    if (schema !== 'public') {
      await client.query(`CREATE SCHEMA IF NOT EXISTS "${schema}"`);
      await client.query(`SET search_path TO "${schema}", public`);
    }
    return await fn(client);
  } finally {
    client.release();
    await closePool(pool);
  }
}

export async function runMigrationsUp(databaseUrl: string, schema = 'public'): Promise<void> {
  await withMigrationClient(databaseUrl, schema, async (dbClient) => {
    await runner({
      dbClient,
      dir: migrationsDir,
      direction: 'up',
      migrationsTable: 'pgmigrations',
      schema,
      createSchema: true,
      log: () => {},
    });
  });
}

export async function runMigrationsDown(
  databaseUrl: string,
  count = 1,
  schema = 'public',
): Promise<void> {
  await withMigrationClient(databaseUrl, schema, async (dbClient) => {
    await runner({
      dbClient,
      dir: migrationsDir,
      direction: 'down',
      count,
      migrationsTable: 'pgmigrations',
      schema,
      log: () => {},
    });
  });
}
