# EventPulse — Event Ticket Booking System (Incubyte TDD Kata)

A full-stack Event Ticket Booking System built using strict Test-Driven Development (`RED → GREEN → REFACTOR`), featuring an Express/TypeScript REST API, Supabase-managed PostgreSQL with row-level transactional locking, and a dark-mode React + Tailwind CSS Single-Page Application.

---

## Key Features

- **Authentication & RBAC:** Registration (`POST /api/auth/register`), login (`POST /api/auth/login`), `bcrypt` password hashing, `HS256` JWT authentication, and backend-enforced `user` vs. `admin` roles.
- **Event Discovery & Search:** Upcoming-only event listing (`GET /api/events`) and parameterized multi-criteria search (`GET /api/events/search`) by name, venue, category, date range, and price range.
- **Transactional Ticket Booking:** Atomic `SELECT ... FOR UPDATE` booking (`POST /api/events/:id/book`) preventing overselling under concurrent load, with exact integer-cents price snapshots (`unit_price_at_booking`, `total_price`).
- **Booking History & Cancellation:** Personal booking history (`GET /api/bookings/me`) and owner-only pre-start cancellation (`POST /api/bookings/:id/cancel`) that atomically restores seats once and rejects double-cancellation (`409`).
- **Admin Management:** Create, update, delete (with booking-history protection via `ON DELETE RESTRICT`), and add seats (`POST /api/events/:id/add-seats`).

---

## Technology Stack

- **Backend:** Node.js, TypeScript, Express.js, Zod, `bcrypt`, `jsonwebtoken`, `pg`, `node-pg-migrate`
- **Database:** Supabase-managed PostgreSQL (Session Pooler + SSL)
- **Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router, Lucide Icons
- **Testing:** Vitest, React Testing Library, Supertest, Playwright (Chromium)

---

## Architecture & Repository Structure

The backend follows a modular layered monolith (`Routes → Middleware → Controllers → Services → Domain + Repositories`). See [docs/architecture.md](docs/architecture.md) and [docs/api-documentation.md](docs/api-documentation.md).

```text
/
├── apps/
│   ├── api/                 # Express + TypeScript REST API, migrations, unit & integration tests
│   └── web/                 # React + TypeScript + Tailwind SPA & component/unit tests
├── e2e/                     # Full-stack Playwright E2E, concurrency & responsive QA tests
├── docs/                    # Requirements, ADRs, architecture, TDD plan, audits & journal
├── test-reports/            # Final executed test & build verification reports
├── screenshots/             # Playwright responsive & UI screenshots
├── prompts/                 # Raw AI conversation archive (see Archive Status below)
├── .env.example             # Environment variable template (no secrets)
└── package.json             # Root npm workspaces & scripts
```

---

## Local Setup & Running the Application

### 1. Prerequisites

- Node.js 20+ (developed/verified on Node.js `v26.0.0`, npm `11.12.1`)
- A Supabase PostgreSQL project (or PostgreSQL 16+ database)

### 2. Installation

```bash
npm install
```

### 3. Environment Configuration

Copy `.env.example` to `.env` at the repository root and fill in your values (never commit `.env`):

```bash
cp .env.example .env
```

Required variables:

- `DATABASE_URL` — PostgreSQL / Supabase Session Pooler URI for development (`public` schema)
- `DATABASE_URL_TEST` — Dedicated test DB URI (or Supabase Session Pooler URI paired with `DATABASE_TEST_SCHEMA=integration_test`)
- `DATABASE_TEST_SCHEMA` — Isolated test schema (`integration_test`, never `public`)
- `JWT_SECRET` & `JWT_EXPIRES_IN` — JWT signing secret and expiration
- `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` — Credentials for CLI admin seeding
- `VITE_API_BASE_URL` — Backend API base URL (default `http://localhost:4000/api`)

### 4. Database Migrations & Admin Provisioning

Apply migrations to the development (`public`) schema:

```bash
npm run migrate:up --workspace=@event-booking/api
```

Provision an administrator account idempotently using `.env` credentials:

```bash
npm run seed:admin --workspace=@event-booking/api
```

### 5. Start Backend & Frontend

```bash
# Terminal 1 — Backend API (http://localhost:4000)
npm run dev:api

# Terminal 2 — Frontend SPA (http://localhost:5173)
npm run dev:web
```

---

## Test Execution Commands

- **Frontend unit & component tests:** `npm run test:web`
- **Backend unit tests:** `npm run test:api:unit`
- **Backend integration & concurrency tests (live Supabase `integration_test` schema):** `npm run test:api:integration`
- **Full-stack Playwright E2E tests (isolated `integration_test` schema, ports `4001` & `5174`):** `npm run test:e2e`
- **Typecheck, build, lint & formatting:**
  `npm run typecheck && npm run build && npm run lint && npm run format:check`

Latest verified results are recorded in [test-reports/final-test-report.md](test-reports/final-test-report.md).

---

## API Endpoint Overview

| Method   | Path                        | Access        | Purpose                                           |
| :------- | :-------------------------- | :------------ | :------------------------------------------------ |
| `POST`   | `/api/auth/register`        | Public        | Register a standard user (`role: 'user'`)         |
| `POST`   | `/api/auth/login`           | Public        | Authenticate and receive JWT                      |
| `GET`    | `/api/events`               | Authenticated | List upcoming events (`event_date > NOW()`)       |
| `GET`    | `/api/events/search`        | Authenticated | Search/filter upcoming events                     |
| `POST`   | `/api/events`               | Admin         | Create a new event                                |
| `PUT`    | `/api/events/:id`           | Admin         | Update event details                              |
| `DELETE` | `/api/events/:id`           | Admin         | Delete event (`409` if bookings exist)            |
| `POST`   | `/api/events/:id/add-seats` | Admin         | Atomically add seats to upcoming event            |
| `POST`   | `/api/events/:id/book`      | Authenticated | Book tickets atomically (`SELECT ... FOR UPDATE`) |
| `GET`    | `/api/bookings/me`          | Authenticated | View logged-in user's booking history             |
| `POST`   | `/api/bookings/:id/cancel`  | Owner         | Cancel pre-start booking and restore seats        |

---

## Security & Authorization Overview

- Passwords are hashed with `bcrypt` and `password_hash` is never returned in API responses.
- `POST /api/auth/register` ignores any client-supplied `role` and always assigns `'user'`.
- `authenticate` (`401`) and `requireAdmin` / ownership checks (`403`) are enforced on the backend; frontend route guards and disabled buttons are UX aids only.
- Parameterized SQL queries are used exclusively across all repositories.

---

## Screenshots

- [Desktop Events Dashboard](screenshots/desktop-events.png)
- [Mobile Events & Navigation Drawer](screenshots/mobile-events.png)
- [Tablet Event Details & Booking Summary](screenshots/tablet-event-detail.png)
- [Desktop My Bookings](screenshots/desktop-my-bookings.png)
- [Desktop Admin Management](screenshots/desktop-admin.png)

---

## Known Limitations & Audit Documents

- **Compliance Report:** [docs/final-assessment-compliance.md](docs/final-assessment-compliance.md)
- **Final Quality Audit:** [docs/final-quality-audit.md](docs/final-quality-audit.md)
- **Prompt 8 TDD Audit:** [docs/prompt-8-tdd-audit.md](docs/prompt-8-tdd-audit.md)
- **Development Journal:** [docs/development-journal.md](docs/development-journal.md)
- **Raw AI Archive (`prompts/`):** The raw Antigravity `transcript.jsonl` session log exists locally, **but contains a database password pasted during setup**. Per security rules, it is not committed unredacted and requires password rotation / credential redaction before final archival in `prompts/`.

---

## My AI Usage

- **AI Tool Used:** Google Antigravity (`Co-authored-by: Google Antigravity` on AI-assisted commits).
- **Planning & Requirements Analysis:** AI assisted in extracting all 37 functional requirements, 11 business rules, 12 open questions (`OQ-001`–`OQ-012`), and requirement-to-test traceability from the assessment PDF while keeping unresolved product decisions explicitly flagged.
- **Architecture & Database Design:** AI helped design the 3-tier layered Express/TypeScript architecture, PostgreSQL relational schema (`users`, `events`, `bookings`), `SELECT ... FOR UPDATE` concurrency strategy, and isolated `integration_test` schema guard for Supabase.
- **Test-First Implementation, Debugging & Refactoring:** AI assisted in writing Vitest unit tests, Supertest live-PostgreSQL integration/concurrency tests, React Testing Library component tests, and Playwright E2E tests, as well as debugging Node 26 `localStorage` test setup, Supabase IPv6 vs. Session Pooler connectivity, and Fast Refresh lint warnings.
- **Human Review, Limitations & Verification:** Every requirement decision, credential configuration, and milestone transition was reviewed by the developer. We also audited Prompt 8 honestly in `docs/prompt-8-tdd-audit.md`—catching where early RED runs failed on missing imports rather than executed assertions, and adding missing behavioral tests (`AdminEventRow` seat validation, `Edit` flow, session restoration) via TDD. Correctness was verified directly against live Supabase PostgreSQL (`25` integration tests) and Chromium (`6` Playwright E2E tests).
