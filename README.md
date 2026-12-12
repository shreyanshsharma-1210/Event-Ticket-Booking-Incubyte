<div align="center">

<img src="apps/web/public/brand/evenue-logo.png" alt="Evenue Logo" width="240" />

<h3>Discover events. Book tickets. Experience more.</h3>

<p>
  A full-stack Event Ticket Booking System built with strict Test-Driven Development (<code>RED → GREEN → REFACTOR</code>), atomic PostgreSQL seat locking, and an editorial React + TypeScript interface.
</p>

<p>
  <img src="https://img.shields.io/badge/React-19-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Node.js-Express-339933?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js & Express" />
  <img src="https://img.shields.io/badge/PostgreSQL-Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=white" alt="PostgreSQL on Supabase" />
  <img src="https://img.shields.io/badge/Vitest-Passing-6E9F18?style=flat-square&logo=vitest&logoColor=white" alt="Vitest" />
  <img src="https://img.shields.io/badge/Playwright-E2E_Passing-2EAD33?style=flat-square&logo=playwright&logoColor=white" alt="Playwright" />
</p>

</div>

---

## 1. Project Overview

**Evenue** is an event discovery and ticket reservation platform engineered for the Incubyte Full-Stack TDD Assessment. It solves the core concurrency and data-integrity challenges of ticketing systems—preventing overselling under simultaneous bookings, preserving historical booking-time prices in INR (`₹`), and enforcing strict ownership and role-based access control.

### User & Administrator Journeys

- **Customers (`role: 'user'`):** Register with strong password/email validation, sign in with JWT sessions, browse curated events on the homepage, search and filter by name/venue/category/date/price on Explore, review booking totals before confirming, view signed QR digital admission passes, and cancel eligible pre-start bookings.
- **Administrators (`role: 'admin'`):** Provisioned exclusively via CLI (`seed:admin`)—never via public registration—to access `/admin`, inspect real database metrics, create/edit/delete events (with booking-history protection), and atomically add seat inventory.

---

## 2. Visual Showcase & Local Evidence

> Generated QA screenshots and the full walkthrough video are excluded from Git tracking via `.gitignore` to keep the repository focused on source code and documentation, while remaining preserved locally for assessment submission.

Local visual evidence generated against the running application covers:

- **Homepage & Discovery (Dark & Light Themes):** `screenshots/typography/home-dark.png`, `screenshots/typography/home-light.png`, `screenshots/evenue/home.png`
- **Explore Search & Inline Validation:** `screenshots/evenue/explore.png`, `screenshots/explore-validation-dark.png`, `screenshots/explore-validation-light.png`
- **Event Details & Booking Flow:** `screenshots/typography/event-detail-dark.png`
- **My Bookings & Minimal QR Admission Pass:** `screenshots/evenue/my-bookings.png`, `screenshots/pass-minimal-desktop-dark.png`, `screenshots/pass-minimal-desktop-light.png`, `screenshots/pass-minimal-mobile-dark.png`
- **Admin Dashboard:** `screenshots/typography/admin-dark.png`

---

## 3. Features

### Implemented Functionality

- **Authentication & RBAC:** Registration (`POST /api/auth/register`) with an 8–12 character complexity policy (uppercase, lowercase, digit, special character, no whitespace), `bcrypt` hashing, `HS256` JWT issuance (`POST /api/auth/login`), and backend-enforced `user` vs. `admin` middleware.
- **Event Discovery & Search:** Upcoming-only event listing (`GET /api/events`) and parameterized multi-criteria filtering (`GET /api/events/search`) with inline frontend and backend range validation.
- **Transactional Booking & Concurrency Safety:** Atomic `SELECT ... FOR UPDATE` row locking (`POST /api/events/:id/book`), integer-cent price calculation, booking-time price snapshots (`unit_price_at_booking`, `total_price`), and a two-step **Review Your Booking → Booking Confirmed** modal flow.
- **Booking History & Cancellation:** Personal ledger (`GET /api/bookings/me`) and owner-only pre-start cancellation (`POST /api/bookings/:id/cancel`) that atomically restores seats once and rejects double cancellation (`409`).
- **Digital Admission Passes & QR Credentials:** Owner-authorized retrieval (`GET /api/bookings/:id/tickets`) generating deterministic HMAC-SHA256 signed QR tokens per purchased ticket (`EP-XXXXXXXX-01`..), rendered via `qrcode` in a minimal admission pass modal, and invalidated (`qrToken: null`) when cancelled.
- **Admin Management:** Overview statistics (`GET /api/admin/overview`), customer bookings view (`GET /api/admin/bookings`), event creation/editing/deletion (`ON DELETE RESTRICT` when bookings exist), and atomic seat additions (`POST /api/events/:id/add-seats`).
- **Editorial UI & Dual Themes:** Locally bundled `Playfair Display`, `DM Sans`, and `IBM Plex Mono` typography, INR (`₹`) formatting, Dark (Obsidian/Antique Gold) and Light (Porcelain/Petrol Teal) themes, and responsive mobile/tablet/desktop layouts.
- **API Documentation:** Interactive Swagger/OpenAPI documentation served at `/api/docs`.

---

## 4. Technology Stack

| Layer            | Technologies                                                                                                                                          |
| :--------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Frontend**     | React 19, TypeScript 5.8, Vite 6, Tailwind CSS 4, React Router 7, Lucide Icons, `qrcode`, Fontsource (`Playfair Display`, `DM Sans`, `IBM Plex Mono`) |
| **Backend**      | Node.js, TypeScript, Express, Zod, `bcrypt`, `jsonwebtoken`, `pg`, `node-pg-migrate`                                                                  |
| **Database**     | PostgreSQL (Supabase-managed Session Pooler with SSL)                                                                                                 |
| **Testing & QA** | Vitest, React Testing Library, Supertest, Playwright (Chromium)                                                                                       |
| **Tooling**      | ESLint, Prettier, npm workspaces                                                                                                                      |

---

## 5. Architecture

```mermaid
flowchart LR
  UI["React SPA (Vite + TypeScript)"] -->|HTTPS / JSON + Bearer JWT| API["Express API"]
  API --> MW["Auth & RBAC Middleware (401 / 403)"]
  MW --> CTRL["Controllers + Zod Validation"]
  CTRL --> SVC["Services + Pure Domain Rules"]
  SVC --> REPO["Parameterized Repositories (pg)"]
  REPO -->|SELECT ... FOR UPDATE| DB[("PostgreSQL (Supabase)")]
```

The backend is structured as a modular layered monolith (`Routes → Middleware → Controllers → Services → Domain + Repositories`). See [docs/architecture.md](docs/architecture.md) and [docs/api-documentation.md](docs/api-documentation.md).

---

## 6. TDD & Engineering Approach

Development followed a strict **`RED → GREEN → REFACTOR`** workflow across milestones:

1. **RED:** Write failing automated tests for expected behavior (validation, RBAC, concurrency races, rollback safety, UI states).
2. **GREEN:** Implement the minimum production code required to satisfy the tests without weakening assertions.
3. **REFACTOR:** Clean up duplication, extract shared helpers/validators, and re-verify all suites.

**Testing Layers:**

- **Backend Unit Tests ([apps/api/tests/unit](apps/api/tests/unit)):** Pure domain price arithmetic, date/cancellation rules, password/email Zod schemas, and test-schema safety guards.
- **Backend Integration Tests ([apps/api/tests/integration](apps/api/tests/integration)):** Live PostgreSQL tests against an isolated `integration_test` schema covering migrations, rollback, concurrent seat races, double-cancel prevention, and QR ticket ownership.
- **Frontend Unit & Component Tests ([apps/web/tests](apps/web/tests)):** React Testing Library tests for auth flows, search range validation, booking review/confirmation, 9-ticket QR modal, and admin CRUD.
- **End-to-End Tests ([e2e/tests](e2e/tests)):** Full-stack Playwright Chromium journeys including multi-browser final-seat race conditions.

---

## 7. Verified Test & Build Results

| Check                               | Command                        |                                                                                        Verified Result |
| :---------------------------------- | :----------------------------- | -----------------------------------------------------------------------------------------------------: |
| **Backend Unit Tests**              | `npm run test:api:unit`        |                                                                                **19 passed** (5 files) |
| **Backend Integration Tests**       | `npm run test:api:integration` |                                                                                **30 passed** (5 files) |
| **Frontend Unit & Component Tests** | `npm run test:web`             |                                                                               **46 passed** (16 files) |
| **Playwright E2E Tests**            | `npm run test:e2e`             |                                                                                 **6 passed** (3 specs) |
| **TypeScript Typecheck**            | `npm run typecheck`            |                                                                             **Passed** (`api` & `web`) |
| **ESLint**                          | `npm run lint`                 | **0 errors** (1 pre-existing `react-refresh/only-export-components` warning in `FeaturedCarousel.tsx`) |
| **Prettier Format Check**           | `npm run format:check`         |                                                                                             **Passed** |
| **Production Build**                | `npm run build`                |                                                                             **Passed** (`api` & `web`) |

---

## 8. Installation & Local Setup

### Prerequisites

- Node.js 20+ and npm
- A PostgreSQL 16+ database (or Supabase PostgreSQL project)

### 1. Clone & Install

```bash
git clone https://github.com/shreyanshsharma-1210/Event-Ticket-Booking-Incubyte.git
cd Event-Ticket-Booking-Incubyte
npm install
```

### 2. Configure Environment

Copy `.env.example` to `.env` at the repository root and populate your own values (never commit `.env`):

```bash
cp .env.example .env
```

Required variables: `DATABASE_URL`, `DATABASE_URL_TEST`, `DATABASE_TEST_SCHEMA=integration_test`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `VITE_API_BASE_URL`.

### 3. Database Migrations & Seeding

```bash
# Apply schema migrations to development (public) schema
npm run migrate:up --workspace=@event-booking/api

# Provision admin account idempotently from .env
npm run seed:admin --workspace=@event-booking/api

# Optional: seed or remove unbooked demo events
npm run seed:demo --workspace=@event-booking/api
npm run clean:demo --workspace=@event-booking/api
```

### 4. Run Locally

```bash
# Terminal 1 — Backend API (http://localhost:4000)
npm run dev:api

# Terminal 2 — Frontend SPA (http://localhost:5173)
npm run dev:web
```

### 5. Run Tests & Production Build

```bash
npm run test:api:unit
npm run test:api:integration
npm run test:web
npm run test:e2e
npm run typecheck && npm run lint && npm run format:check && npm run build
```

---

## 9. API Documentation

Interactive OpenAPI / Swagger documentation is available locally when the backend is running at:

`http://localhost:4000/api/docs`

| Method   | Endpoint                    | Access        | Description                                          |
| :------- | :-------------------------- | :------------ | :--------------------------------------------------- |
| `POST`   | `/api/auth/register`        | Public        | Register standard user (`role: 'user'`)              |
| `POST`   | `/api/auth/login`           | Public        | Authenticate and receive JWT                         |
| `GET`    | `/api/events`               | Authenticated | List upcoming events (`event_date > NOW()`)          |
| `GET`    | `/api/events/search`        | Authenticated | Search/filter upcoming events                        |
| `POST`   | `/api/events`               | Admin         | Create event                                         |
| `PUT`    | `/api/events/:id`           | Admin         | Update event                                         |
| `DELETE` | `/api/events/:id`           | Admin         | Delete event (`409` if bookings exist)               |
| `POST`   | `/api/events/:id/add-seats` | Admin         | Atomically add seats                                 |
| `POST`   | `/api/events/:id/book`      | Authenticated | Book tickets atomically (`SELECT ... FOR UPDATE`)    |
| `GET`    | `/api/bookings/me`          | Authenticated | List current user's bookings                         |
| `GET`    | `/api/bookings/:id/tickets` | Owner         | Retrieve signed QR credentials for confirmed booking |
| `POST`   | `/api/bookings/:id/cancel`  | Owner         | Cancel pre-start booking and restore seats           |
| `GET`    | `/api/admin/overview`       | Admin         | Real-time event & booking metrics                    |
| `GET`    | `/api/admin/bookings`       | Admin         | Customer bookings across events                      |

---

## 10. Project Structure

```text
/
├── apps/
│   ├── api/                 # Express API, migrations, unit & integration tests, seed scripts
│   └── web/                 # React SPA, Fontsource typography, public assets, component/unit tests
├── e2e/                     # Playwright E2E, concurrency & responsive QA suites
├── docs/                    # Requirements, ADRs, architecture, TDD plan, audits & AI breakdown
├── prompts/                 # Original Prompts 0–10 + supplementary prompt records
├── .env.example             # Environment variable template (no secrets)
└── package.json             # Root npm workspaces & scripts
```

---

## 11. AI Contribution & Prompt History

- **Contribution Audit:** [docs/ai-contribution-breakdown.md](docs/ai-contribution-breakdown.md) transparently documents developer ownership (specification, architecture approvals, Supabase ownership/credentials, and review gates) alongside Google Antigravity's assisted implementation.
- **Prompt Archive:** [prompts/](prompts/) preserves the original milestone prompts (`prompt-00` through `prompt-10` and `prompt-05b-supabase-integration.md`) along with supplementary post-milestone records.

---

## 12. Known Limitations & Future Improvements

- **Event-Based Ticket Expiry:** `events.event_date` is stored in UTC (`TIMESTAMPTZ`) with no separate `end_date` column. `GET /api/bookings/:id/tickets` currently checks `booking.status === 'cancelled'` and does not automatically expire tickets after `event_date`.
- **One-Time QR Check-In (`VALID → USED`):** `GET /api/bookings/:id/tickets` derives signed HMAC-SHA256 QR tokens from persisted `bookings` rows; a dedicated `tickets` table and atomic admin check-in endpoint are not yet implemented.
- **Booking Idempotency Keys:** Adding client-generated idempotency keys on `POST /api/events/:id/book` would further protect against mobile network retries.

---

## 13. Project Demo

- **Watch on Google Drive:** [Evenue Assessment Demo Video](https://drive.google.com/file/d/13sQRGou5mvJIVSqP9f6GuCtG1i_MaSNd/view?usp=sharing)
- **Repository Video Asset:** [`submission-assets/polished/evenue-assessment-demo-final.mp4`](submission-assets/polished/evenue-assessment-demo-final.mp4) (`7.00 MB`, `1920×1080`, `30 FPS`)

---

## 14. License

No separate `LICENSE` file is included in this assessment repository; all code is submitted for evaluation as part of the Incubyte technical assessment.
