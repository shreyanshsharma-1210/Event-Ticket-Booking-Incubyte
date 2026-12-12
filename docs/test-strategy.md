# Test Strategy — Event Ticket Booking System

**Testing Stack:** Vitest, Supertest, Playwright, PostgreSQL (real test database — no in-memory DB)  
**Status:** Planning Milestone (Prompt 3) — Proposed directory structure and test rules; no test files created yet.

---

## 1. Test Pyramid & Tool Responsibilities

```text
          /\
         /  \        Playwright (E2E Browser Journeys)
        /----\       Full-stack user & admin flows in Chromium
       /      \
      /--------\     Supertest (API + Real PostgreSQL Integration)
     /          \    11 REST endpoints, RBAC, constraints, transactions, concurrency
    /------------\
   /              \  Vitest (Fast Unit & Component Tests)
  /________________\ Pure domain rules, validators, utilities, React UI states
```

- **Vitest:** Fast, deterministic unit tests for `domain/` rules (ticket quantity, past-event check, price calculation, cancellation deadline), input validators, and isolated React component states (disabled `"Book"` button, loading/empty/error states).
- **Supertest:** HTTP API integration tests against the Express app and a **real PostgreSQL test database**. Verifies status codes, JWT/RBAC, unique/check/foreign-key constraints, transaction rollbacks, and `Promise.all` concurrency races.
- **Playwright:** End-to-end browser verification of complete user and admin journeys against the running React SPA + Express API + PostgreSQL (`npm run test:e2e`, isolated to `DATABASE_TEST_SCHEMA=integration_test` on ports `4001` and `5174` via `e2e/playwright.config.ts`).

---

## 2. Proposed Test Directory Structure *(Not Created Yet)*

```text
backend/
└── tests/
    ├── unit/                  # Vitest pure domain, validator, and utility tests
    ├── integration/           # Supertest API, RBAC, transaction, and concurrency tests
    ├── helpers/
    │   ├── db.ts              # Test pool, truncateTables(), migration runner
    │   ├── factories.ts       # Repeatable user/event/booking builders (unique codes/emails)
    │   └── auth.ts            # Token generation / login helpers for integration tests
    └── fixtures/              # Static valid/invalid payload fixtures

frontend/
└── tests/
    ├── components/            # Vitest + React Testing Library component & state tests
    └── helpers/               # Mock API client / AuthContext wrappers

e2e/
├── tests/                     # Playwright specs (user journey, admin journey, auth guards)
├── helpers/                   # DB reset/seed hooks for deterministic E2E runs
└── playwright.config.ts
```

---

## 3. Database Testing, Isolation & Determinism

- **Dedicated Test Database:** Integration tests connect exclusively to `DATABASE_URL_TEST` (never development or production DBs).
- **Clean State Between Tests:** `beforeEach` executes `TRUNCATE bookings, events, users RESTART IDENTITY CASCADE` so every test starts from an empty, predictable state.
- **Repeatable Factories:** Factories generate unique `email` and `eventCode` values (e.g., `EVT-${sequence}`) to prevent accidental collisions.
- **Deterministic Time:** Unit tests use `vi.useFakeTimers()` or an injected `clock: () => Date` for exact boundary testing (e.g., 1 second before vs. at event start). Integration tests use relative future/past offsets (`NOW() + 1 hour`, `NOW() - 1 hour`).
- **Safe Parallel Execution:** Integration test files run sequentially (`fileParallelism: false` in Vitest config for `integration/`) so `TRUNCATE` in one file never wipes rows needed by another file, while concurrency tests *within* a test intentionally fire parallel `Promise.all` HTTP requests against the same pool.

---

## 4. Concurrency Testing Strategy (`SAFE-001`, `BR-003`, `BR-008`, `BR-009`)

Concurrency tests use Supertest against the live Express server + PostgreSQL connection pool (`max >= 10` connections):
1. **Last-Seat Race (`TC-BOOK-008`):** Seed event with `seats_available = 1`. Fire 2–5 simultaneous `POST /api/events/:id/book` (`{ tickets: 1 }`) via `Promise.all`. Assert: exactly 1 returns `201`, remaining return `409`, and DB `seats_available === 0`.
2. **Multi-Seat Capacity Race:** Seed event with `seats_available = 5`. Fire 4 simultaneous requests for `2` tickets each. Assert: at most `2` succeed (`4` tickets booked), `seats_available === 1 >= 0`, and `SUM(confirmed tickets) <= 5`.
3. **Concurrent Double Cancel (`TC-CANCEL-007`):** Create 1 booking for `3` tickets. Fire 2 simultaneous `POST /api/bookings/:id/cancel` via `Promise.all`. Assert: 1 returns `200`, 1 returns `409`, and `seats_available` increases by `3` (not `6`).
4. **Concurrent Book + Cancel:** Fire simultaneous book and cancel on the same event; assert final `seats_available` equals `initial - booked + cancelled`.
5. **Transaction Rollback Verification:** Force a DB error mid-transaction (e.g., mocked/injected failure after seat update); assert `seats_available` is unchanged and no partial booking row exists.

> **Prompt 7 Status:** Scenarios 1–5 are implemented and verified against live Supabase PostgreSQL (`integration_test` schema) in `apps/api/tests/integration/bookings.test.ts`.

---

## 5. Coverage Strategy & Project Quality Goals

> **Assessment Distinction:** The Incubyte PDF requires *"high test coverage with meaningful test cases"* (`NFR-003`) without specifying numeric percentages. The numeric targets below are **project quality goals**, not explicit PDF mandates.

| Metric | Project Quality Goal | Priority |
| :--- | :--- | :--- |
| **Critical Business Rules (`BR-001`–`BR-011`)** | **100%** verified by automated tests | Highest |
| **API Endpoints (all 11 PDF routes)** | **100%** happy-path + negative + auth/RBAC tests | Highest |
| **Backend Domain & Services (`domain/`, `services/`)** | **≥ 90% line / ≥ 85% branch coverage** | High |
| **Frontend Components** | **≥ 80% line coverage** on interactive & state logic | Medium |
| **End-to-End Journeys (Playwright)** | **100%** of core user, admin, and negative workflows | High |

---

## 6. Regression Strategy

- Every **GREEN** and **REFACTOR** step must run the entire backend unit + integration test suite (not just the newly added file) before committing.
- Pre-submission **Prompt 15** executes the full Vitest (backend + frontend), Supertest, and Playwright suites cleanly against a fresh PostgreSQL test database and exports the test report to `test-reports/`.
