import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { closePool, getDefaultPool } from '../db/pool.js';
import { provisionAdmin } from '../modules/auth/admin-seed.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../../../.env') });

async function main(): Promise<void> {
  const name = process.env.ADMIN_NAME;
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!name || !email || !password) {
    throw new Error('ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD must be set.');
  }

  const pool = getDefaultPool();
  try {
    const admin = await provisionAdmin(pool, { name, email, password });
    console.log(`Admin provisioned: ${admin.email} (${admin.id})`);
  } finally {
    await closePool(pool);
  }
}

main().catch((err) => {
  console.error('Failed to provision admin:', err instanceof Error ? err.message : err);
  process.exit(1);
});
