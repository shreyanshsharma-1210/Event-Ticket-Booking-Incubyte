# Database Setup & Migration Guide (Supabase PostgreSQL)

---

## 1. Prerequisites
- A **Supabase** project (managed PostgreSQL — no local PostgreSQL or Docker required).
- Obtain your **Session Pooler** connection string from **Supabase Dashboard → Connect → Method: Session pooler** (port `5432`, IPv4-compatible).
  *(Note: Supabase's Direct connection `db.<ref>.supabase.co` is IPv6-only by default and will time out on IPv4-only networks.)*

---

## 2. Secure Local Environment Configuration
1. Copy `.env.example` to `.env` at the repository root (`.env` is gitignored — never commit it).
2. Set `DATABASE_URL` to your Supabase Session Pooler URI (percent-encode special password characters such as `@` → `%40`).
3. Configure test isolation (`DATABASE_URL_TEST` + `DATABASE_TEST_SCHEMA`):
   - **Preferred (Two Projects):** Point `DATABASE_URL_TEST` to a dedicated second Supabase test project (or a database ending with `_test`).
   - **Single Supabase Project (Isolated Schema):** Point `DATABASE_URL_TEST` to the Session Pooler URI and set `DATABASE_TEST_SCHEMA=integration_test`. `assertTestDatabaseConfig` enforces that destructive operations never target `public`, `auth`, `storage`, or other system schemas.

---

## 3. SSL & Connection Pooling
- `apps/api/src/db/pool.ts` automatically enables SSL (`{ rejectUnauthorized: false }`) for non-localhost hosts and configures `pg.Pool` (`max: 10`, `connectionTimeoutMillis: 10000`).
- Use the **Session pooler** (port `5432`) rather than the Transaction pooler (port `6543`) so `node-pg-migrate`, `options: -c search_path=...`, and `SELECT ... FOR UPDATE` transactions work reliably.

---

## 4. Migration Commands
Run from the repo root (with `DATABASE_URL` set in `.env`):
- **Apply migrations (`up`):**
  `npm run migrate:up --workspace=@event-booking/api`
- **Rollback last migration (`down`):**
  `npm run migrate:down --workspace=@event-booking/api`

Integration tests automatically apply migrations (`runMigrationsUp`) against `DATABASE_TEST_SCHEMA` in `beforeAll` and never touch `public`.

---

## 5. Running Database Tests
- **Unit tests (test-DB guard, no network/DB required):** `npm run test:api:unit`
- **Live Supabase integration tests (schema, constraints, FKs, indexes, up/down):** `npm run test:api:integration`
- Integration suites run sequentially (`fileParallelism: false` in `apps/api/vitest.integration.config.ts`) and truncate only `"${DATABASE_TEST_SCHEMA}".{bookings,events,users}`.

---

## 6. Verification Status & Troubleshooting
- **Verified:** Live Supabase PostgreSQL connection via Session Pooler, `integration_test` schema migrations (`up`, idempotent `up`, `down`, reapply `up`), and all 8 integration tests + 6 unit tests.
- **Not Yet Applied to `public`:** Development migrations on `public` are intentionally left unapplied until feature endpoints begin in Prompt 6 (or when you run `migrate:up` manually).
- **`Connection terminated due to connection timeout`:** Switch from `db.<ref>.supabase.co` (Direct) to `aws-0-<region>.pooler.supabase.com:5432` (Session pooler).
- **`28P01` password authentication failed:** Verify your DB password in `.env` and percent-encode special characters.
