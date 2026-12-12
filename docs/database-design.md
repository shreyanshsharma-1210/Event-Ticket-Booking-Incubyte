# PostgreSQL Database Design

**Database Provider:** Supabase Managed PostgreSQL (verified on PostgreSQL 17.12 via Session Pooler)  
**Migration Tool:** `node-pg-migrate` (`apps/api/migrations/1733950000000_initial_schema.sql`)

---

## 1. Entities & Columns

### `users`
- `id` (`UUID`, `PRIMARY KEY DEFAULT gen_random_uuid()`)
- `name` (`VARCHAR(120)`, `NOT NULL`)
- `email` (`VARCHAR(255)`, `NOT NULL UNIQUE`)
- `password_hash` (`TEXT`, `NOT NULL`) — stores hashed password only (`bcrypt` in Prompt 6)
- `role` (`VARCHAR(20)`, `NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin'))`)
- `created_at` (`TIMESTAMPTZ`, `NOT NULL DEFAULT NOW()`)
- `updated_at` (`TIMESTAMPTZ`, `NOT NULL DEFAULT NOW()`)

### `events`
- `id` (`UUID`, `PRIMARY KEY DEFAULT gen_random_uuid()`)
- `event_code` (`VARCHAR(64)`, `NOT NULL UNIQUE`) — enforces `BR-001`
- `name` (`VARCHAR(200)`, `NOT NULL`)
- `venue` (`VARCHAR(200)`, `NOT NULL`)
- `category` (`VARCHAR(80)`, `NOT NULL`)
- `event_date` (`TIMESTAMPTZ`, `NOT NULL`)
- `ticket_price` (`NUMERIC(10, 2)`, `NOT NULL CHECK (ticket_price >= 0)`)
- `seats_available` (`INTEGER`, `NOT NULL CHECK (seats_available >= 0)`)
- `created_at` (`TIMESTAMPTZ`, `NOT NULL DEFAULT NOW()`)
- `updated_at` (`TIMESTAMPTZ`, `NOT NULL DEFAULT NOW()`)

### `bookings`
- `id` (`UUID`, `PRIMARY KEY DEFAULT gen_random_uuid()`)
- `user_id` (`UUID`, `NOT NULL REFERENCES users(id) ON DELETE RESTRICT`)
- `event_id` (`UUID`, `NOT NULL REFERENCES events(id) ON DELETE RESTRICT`)
- `tickets` (`INTEGER`, `NOT NULL CHECK (tickets >= 1)`) — enforces `BR-002`
- `unit_price_at_booking` (`NUMERIC(10, 2)`, `NOT NULL CHECK (unit_price_at_booking >= 0)`)
- `total_price` (`NUMERIC(10, 2)`, `NOT NULL CHECK (total_price >= 0)`)
- `status` (`VARCHAR(20)`, `NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled'))`)
- `booked_at` (`TIMESTAMPTZ`, `NOT NULL DEFAULT NOW()`)
- `cancelled_at` (`TIMESTAMPTZ`, `NULL`)

---

## 2. Indexes
- `idx_events_event_date` on `events(event_date)` — supports upcoming event listing and date-range search.
- `idx_events_category_price` on `events(category, ticket_price)` — supports category and price-range filtering.
- `idx_bookings_user_id_booked_at` on `bookings(user_id, booked_at DESC)` — supports `GET /api/bookings/me`.
- `idx_bookings_event_id` on `bookings(event_id)` — supports event-booking lookups and referential checks.

---

## 3. Connection, SSL & Test Isolation Architecture
- **Pool (`apps/api/src/db/pool.ts`):** Lazy `pg.Pool` (`max: 10`) with automatic SSL (`{ rejectUnauthorized: false }`) for remote managed hosts like Supabase and `withTransaction` (`BEGIN` / `COMMIT` / `ROLLBACK` + guaranteed `client.release()`).
- **Test Isolation (`apps/api/src/db/test-guard.ts`):** Requires either a dedicated `*_test` database (e.g., a second Supabase test project) or a non-`public`, non-system `DATABASE_TEST_SCHEMA` ending with `_test` / starting with `test_` (default: `integration_test`). Table truncation explicitly qualifies `"${schema}".<table>` so `public` cannot be touched by tests.

---

## 4. Money & Timestamp Representation
- **Money:** Fixed-point `NUMERIC(10, 2)` is used for `ticket_price`, `unit_price_at_booking`, and `total_price` (never floating-point `FLOAT`/`DOUBLE`). `bookings` stores both `unit_price_at_booking` and `total_price` so later event price edits do not alter historical booking totals (`BR-005`).
- **Timestamps:** `TIMESTAMPTZ` stores UTC-aware timestamps consistently (pending final `OQ-009` confirmation).

---

## 5. Provisional Referential Integrity (`OQ-003`)
`bookings.user_id` and `bookings.event_id` use `ON DELETE RESTRICT` as a conservative database safeguard so events with existing bookings cannot be deleted silently and historical booking records are protected. Final API/business behavior for `DELETE /api/events/:id` remains pending approval of `OQ-003` in `docs/open-questions.md`.
