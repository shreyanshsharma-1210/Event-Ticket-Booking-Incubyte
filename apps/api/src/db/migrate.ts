import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runner } from 'node-pg-migrate';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const migrationsDir = path.resolve(__dirname, '../../migrations');

export async function runMigrationsUp(databaseUrl: string): Promise<void> {
  await runner({
    databaseUrl,
    dir: migrationsDir,
    direction: 'up',
    migrationsTable: 'pgmigrations',
    log: () => {},
  });
}

export async function runMigrationsDown(databaseUrl: string, count = 1): Promise<void> {
  await runner({
    databaseUrl,
    dir: migrationsDir,
    direction: 'down',
    count,
    migrationsTable: 'pgmigrations',
    log: () => {},
  });
}
