import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { closePool, createDbPool } from '../db/pool.js';
import { DEMO_EVENT_CODE_PREFIX } from './demo-events-catalog.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../../../.env') });

async function main(): Promise<void> {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error('DATABASE_URL must be configured in .env');
  }

  const parsed = new URL(url);
  const pool = createDbPool(url, { schema: 'public' });

  try {
    const withBookings = await pool.query<{ event_code: string; booking_count: number }>(
      `SELECT e.event_code, COUNT(b.id)::int AS booking_count
       FROM public.events e
       INNER JOIN public.bookings b ON b.event_id = e.id
       WHERE e.event_code LIKE $1
       GROUP BY e.event_code
       ORDER BY e.event_code`,
      [`${DEMO_EVENT_CODE_PREFIX}%`],
    );

    if (withBookings.rows.length > 0) {
      console.error(
        'Refusing to delete demo events that already have bookings (booking history must be preserved):',
        withBookings.rows.map((r) => `${r.event_code} (${r.booking_count})`).join(', '),
      );
      process.exitCode = 1;
    }

    const deleted = await pool.query<{ event_code: string }>(
      `DELETE FROM public.events e
       WHERE e.event_code LIKE $1
         AND NOT EXISTS (SELECT 1 FROM public.bookings b WHERE b.event_id = e.id)
       RETURNING e.event_code`,
      [`${DEMO_EVENT_CODE_PREFIX}%`],
    );

    console.log(
      `Demo cleanup on host=${parsed.hostname} schema=public: deleted=${deleted.rowCount ?? 0}, refused_with_bookings=${withBookings.rows.length}`,
    );
  } finally {
    await closePool(pool);
  }
}

main().catch((err) => {
  console.error('Demo cleanup failed:', err instanceof Error ? err.message : err);
  process.exit(1);
});
