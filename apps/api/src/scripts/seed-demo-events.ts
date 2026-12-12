import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { closePool, createDbPool } from '../db/pool.js';
import { computeFutureEventDate, DEMO_EVENTS_CATALOG } from './demo-events-catalog.js';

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
  const now = new Date();
  let inserted = 0;
  let skipped = 0;

  try {
    for (const item of DEMO_EVENTS_CATALOG) {
      const eventDate = computeFutureEventDate(item.daysAhead, item.utcHour, now);
      const res = await pool.query(
        `INSERT INTO public.events
           (event_code, name, venue, category, event_date, ticket_price, seats_available)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (event_code) DO NOTHING
         RETURNING id`,
        [
          item.eventCode,
          item.name,
          item.venue,
          item.category,
          eventDate,
          item.ticketPrice,
          item.seatsAvailable,
        ],
      );
      if ((res.rowCount ?? 0) > 0) {
        inserted += 1;
      } else {
        skipped += 1;
      }
    }

    const totalRes = await pool.query<{ count: number }>(
      "SELECT COUNT(*)::int AS count FROM public.events WHERE event_code LIKE 'DEMO-2026-%'",
    );
    console.log(
      `Demo seed complete on host=${parsed.hostname} schema=public: inserted=${inserted}, skipped_existing=${skipped}, total_demo_events=${totalRes.rows[0]?.count ?? 0}`,
    );
  } finally {
    await closePool(pool);
  }
}

main().catch((err) => {
  console.error('Demo seed failed:', err instanceof Error ? err.message : err);
  process.exit(1);
});
