# Database Setup & Migration Guide

---

## 1. Prerequisites
- **PostgreSQL 16** running locally (service `postgresql-x64-16` on Windows) or via Docker.
- `psql` CLI (on Windows, typically located at `C:\Program Files\PostgreSQL\16\bin\psql.exe`).

---

## 2. Local Configuration & Environment Variables
1. Copy `.env.example` to `.env` at the repository root (never commit `.env`):
   - `DATABASE_URL`: Development database URL, e.g. `postgresql://postgres:<PASSWORD>@localhost:5432/event_booking_dev`
   - `DATABASE_URL_TEST`: Dedicated test database URL, e.g. `postgresql://postgres:<PASSWORD>@localhost:5432/event_booking_test`
2. **Test Safety Guard:** `DATABASE_URL_TEST` **must** point to a database whose name ends with `_test` (or equals `test`). Integration tests refuse to run or truncate against any other database name.

---

## 3. Creating Development & Test Databases
Using `psql` (enter your local PostgreSQL password when prompted):
```sql
CREATE DATABASE event_booking_dev;
CREATE DATABASE event_booking_test;
```

---

## 4. Migration Commands
Run from `apps/api` (with `DATABASE_URL` set in your environment):
- **Apply migrations (`up`):**
  `npm run migrate:up --workspace=@event-booking/api`
- **Rollback last migration (`down`):**
  `npm run migrate:down --workspace=@event-booking/api`

Integration tests automatically apply migrations (`runMigrationsUp`) against `DATABASE_URL_TEST` in `beforeAll`.

---

## 5. Running Database Integration Tests
- Unit tests (test-DB guard, no DB required): `npm run test:api:unit`
- Integration tests (requires `DATABASE_URL_TEST` and running PostgreSQL): `npm run test:api:integration`
- Integration suite runs with `fileParallelism: false` in `apps/api/vitest.integration.config.ts` so `TRUNCATE TABLE bookings, events, users RESTART IDENTITY CASCADE` between tests never collides across files.

---

## 6. Troubleshooting
- **`fe_sendauth: no password supplied` / `DATABASE_URL_TEST must be configured`:** Create `.env` from `.env.example` with valid local PostgreSQL credentials and ensure `event_booking_dev` and `event_booking_test` exist.
- **`Refusing to run test operations against non-test database`:** Rename your test DB to end with `_test` (e.g., `event_booking_test`).
