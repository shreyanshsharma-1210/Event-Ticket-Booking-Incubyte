# System Architecture — Event Ticket Booking System

**Authoritative Inputs:** `Event Ticket Booking System Incubyte Assessment.pdf`, `docs/requirements.md`, `docs/requirements-traceability.md`, `docs/open-questions.md`  
**Status:** Architecture Design (Prompt 2) — Provisional product assumptions are explicitly marked and require developer approval before implementation.

---

## 1. Architecture Overview & Technology Choices

The system is designed as a clean, modular **3-tier monolith** (React SPA + Express/TypeScript REST API + PostgreSQL), avoiding unnecessary microservices or distributed-infrastructure complexity while enforcing strict transactional consistency, security, and testability.

| Layer | Technology | Responsibility |
| :--- | :--- | :--- |
| **Frontend SPA** | React, TypeScript, HTML5, CSS3, Tailwind CSS | User interface, routing, client-side form validation, JWT session management, and API consumption. |
| **Backend API** | Node.js, TypeScript, Express.js | RESTful HTTP endpoints, request validation, JWT authentication, RBAC/ownership enforcement, domain logic, and database transactions. |
| **Database** | PostgreSQL (`pg` driver) | Persistent relational storage, `UNIQUE` / `FOREIGN KEY` / `CHECK` constraints, and ACID transactions with row-level locking. |
| **Testing** | Vitest, Supertest, Playwright | Unit tests (Vitest), HTTP + real PostgreSQL integration & concurrency tests (Supertest), and browser E2E tests (Playwright). |

---

## 2. High-Level System Architecture Diagram

```mermaid
flowchart TD
    User["User / Admin Browser"] --> SPA["React + TypeScript + Tailwind SPA"]
    SPA -->|"HTTP/REST + JSON + Bearer JWT"| Router["Express Router"]

    subgraph Backend["Node.js / Express / TypeScript Backend"]
        Router --> AuthMW["Auth & RBAC Middleware"]
        Router --> ValMW["Request Validation"]
        AuthMW --> Controllers["Controllers (HTTP Layer)"]
        ValMW --> Controllers
        Controllers --> Services["Services (Business Logic & Transactions)"]
        Services --> Domain["Domain Rules (Pure Functions)"]
        Services --> Repos["Repositories (SQL / Data Access)"]
        Controllers --> ErrMW["Centralized Error Handler"]
    end

    Repos -->|"pg Pool / ACID Transactions"| PG["PostgreSQL Database"]

    subgraph Testing["Three-Tier Test Architecture"]
        Vitest["Vitest (Domain & Component Unit Tests)"] --> Domain
        Vitest --> SPA
        Supertest["Supertest (API + PostgreSQL Integration & Concurrency)"] --> Router
        Playwright["Playwright (Full-Stack Browser E2E)"] --> SPA
    end
```

---

## 3. Backend Architecture

### 3.1 Layered Responsibilities
1. **Routes (`routes/`):** Map HTTP methods and assessment-specified `/api/...` paths to middleware chains and controller handlers. Contain zero business logic.
2. **Middleware (`middleware/`):**
   - `authenticate`: Extracts and verifies Bearer JWT, attaches `req.user = { id, email, role }`.
   - `requireAdmin`: Verifies `req.user.role === 'admin'`; returns `403 Forbidden` otherwise.
   - `validateRequest`: Validates `req.body`, `req.query`, and `req.params` schemas, returning `400 Bad Request` with clear validation messages.
   - `errorHandler`: Translates typed application errors (`AppError` subclasses) and PostgreSQL constraint errors (e.g., `23505` unique violation) into consistent JSON error responses without leaking stack traces.
3. **Controllers (`controllers/`):** Parse validated HTTP inputs, invoke the appropriate service method, and serialize HTTP responses with appropriate status codes. No SQL or transaction code lives here.
4. **Services (`services/`):** Orchestrate use cases, enforce business rules, manage PostgreSQL transaction boundaries (`BEGIN` / `COMMIT` / `ROLLBACK`), and coordinate repositories.
5. **Domain / Business Logic (`domain/`):** Pure, framework-free functions (e.g., ticket quantity validation, past-event check, price calculation, cancellation deadline check) that are directly unit-testable with Vitest.
6. **Repositories (`repositories/`):** Encapsulate parameterized SQL queries against PostgreSQL (`pg.Pool` or `pg.PoolClient` inside transactions). Never return sensitive fields like `password_hash` to callers that do not need them.

### 3.2 Module Boundaries
- **`auth` module:** Registration, login, password hashing, JWT issuance/verification.
- **`users` module:** User lookup by email/ID, role representation (`user` | `admin`).
- **`events` module:** Event creation, upcoming listing, multi-criteria search, update, delete, and seat additions.
- **`bookings` module:** Transactional ticket booking, booking history (`me`), and transactional booking cancellation.
- **Admin operations:** Not a separate microservice; admin endpoints live inside `events` routes protected by `authenticate` + `requireAdmin`.

### 3.3 SOLID Principles (Pragmatic Application)
- **Single Responsibility:** Controllers handle HTTP; services handle business orchestration/transactions; repositories handle SQL; domain helpers handle pure rules.
- **Dependency Inversion / Testability:** Services accept repository interfaces or `Pool`/`PoolClient` abstractions so pure rules can be unit-tested in isolation and API routes tested against real PostgreSQL.
- **Open/Closed & Interface Segregation:** Typed error classes (`ValidationError`, `UnauthorizedError`, `ForbiddenError`, `NotFoundError`, `ConflictError`) allow centralized error mapping without modifying controllers.

### 3.4 Error Propagation Flow
Validation failure or domain/DB error → thrown as a typed `AppError` (or mapped from PostgreSQL error codes `23505`/`23503`/`23514` in repository/error middleware) → caught by Express async wrapper → handled by `errorHandler` → serialized as:
```json
{
  "error": {
    "code": "INSUFFICIENT_SEATS",
    "message": "Requested tickets exceed available seats."
  }
}
```

---

## 4. PostgreSQL Database Architecture

### 4.1 Entity-Relationship Diagram

```mermaid
erDiagram
    USERS {
        uuid id PK
        varchar name
        varchar email UK
        varchar password_hash
        varchar role
        timestamptz created_at
        timestamptz updated_at
    }

    EVENTS {
        uuid id PK
        varchar event_code UK
        varchar name
        varchar venue
        varchar category
        timestamptz event_date
        numeric ticket_price
        integer seats_available
        timestamptz created_at
        timestamptz updated_at
    }

    BOOKINGS {
        uuid id PK
        uuid user_id FK
        uuid event_id FK
        integer tickets
        numeric unit_price_at_booking
        numeric total_price
        varchar status
        timestamptz booked_at
        timestamptz cancelled_at
    }

    USERS ||--o{ BOOKINGS : "places"
    EVENTS ||--o{ BOOKINGS : "receives"
```

### 4.2 Table Specifications

#### Table: `users`
| Column | PostgreSQL Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Unique user identifier |
| `name` | `VARCHAR(120)` | `NOT NULL` | Display / full name |
| `email` | `VARCHAR(255)` | `NOT NULL UNIQUE` | Lowercased email for login |
| `password_hash` | `TEXT` | `NOT NULL` | `bcrypt` hash; never exposed in API responses |
| `role` | `VARCHAR(20)` | `NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin'))` | Role-based access control |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | UTC creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | UTC update timestamp |

- **Indexes:** Unique index on `LOWER(email)` (or normalized lowercase `email`).

#### Table: `events`
| Column | PostgreSQL Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Unique event ID (`EVENT-001`) |
| `event_code` | `VARCHAR(64)` | `NOT NULL UNIQUE` | Enforces `BR-001` at DB level |
| `name` | `VARCHAR(200)` | `NOT NULL` | Event title |
| `venue` | `VARCHAR(200)` | `NOT NULL` | Event location |
| `category` | `VARCHAR(80)` | `NOT NULL` | e.g., `concert`, `conference`, `sports`, `theatre` |
| `event_date` | `TIMESTAMPTZ` | `NOT NULL` | UTC event start date and time |
| `ticket_price` | `NUMERIC(10, 2)` | `NOT NULL CHECK (ticket_price >= 0)` | Current ticket price |
| `seats_available` | `INTEGER` | `NOT NULL CHECK (seats_available >= 0)` | Current remaining bookable seats |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | UTC creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | UTC update timestamp |

- **Indexes:**
  - `idx_events_event_date` on `(event_date)` for upcoming event queries and date-range filters.
  - `idx_events_category_price` on `(category, ticket_price)` for filtered searches.
- **Seat Model Choice:** Storing `seats_available` directly on `events` (with `CHECK (seats_available >= 0)`) matches the assessment's API (`POST /add-seats` adds directly to available seats; `POST /book` decrements available seats; `POST /cancel` restores available seats) without unnecessary derived-count queries.

#### Table: `bookings`
| Column | PostgreSQL Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Unique booking ID |
| `user_id` | `UUID` | `NOT NULL REFERENCES users(id) ON DELETE RESTRICT` | Booking owner (`BR-006`) |
| `event_id` | `UUID` | `NOT NULL REFERENCES events(id) ON DELETE RESTRICT` | Target event *(see `OQ-003`)* |
| `tickets` | `INTEGER` | `NOT NULL CHECK (tickets >= 1)` | Enforces `BR-002` at DB level |
| `unit_price_at_booking` | `NUMERIC(10, 2)` | `NOT NULL CHECK (unit_price_at_booking >= 0)` | Price snapshot at booking time (`BR-005`) |
| `total_price` | `NUMERIC(12, 2)` | `NOT NULL CHECK (total_price >= 0)` | `unit_price_at_booking * tickets` (`BR-005`) |
| `status` | `VARCHAR(20)` | `NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled'))` | Enforces `BR-005` status enum |
| `booked_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Booking timestamp (`BR-005`) |
| `cancelled_at` | `TIMESTAMPTZ` | `NULL` | Populated upon cancellation |

- **Indexes:**
  - `idx_bookings_user_id_booked_at` on `(user_id, booked_at DESC)` for `GET /api/bookings/me`.
  - `idx_bookings_event_id` on `(event_id)` for existence checks and seat audits.

### 4.3 Price Snapshot Preservation (`BR-005`)
When a booking is created inside a transaction, `unit_price_at_booking` is copied from `events.ticket_price` (on the locked `events` row), and `total_price` is computed as `unit_price_at_booking * tickets`. Subsequent `PUT /api/events/:id` updates to `events.ticket_price` never mutate existing rows in `bookings`.

---

## 5. Transaction & Concurrency Architecture

### 5.1 Locking Strategy: Pessimistic Row-Level Locking (`SELECT ... FOR UPDATE`)
All seat-mutating operations (`book`, `cancel`, `add-seats`) run inside an explicit PostgreSQL transaction (`BEGIN` ... `COMMIT` / `ROLLBACK`) using `SELECT ... FOR UPDATE` on the target row(s).

### 5.2 Booking Flow (`POST /api/events/:id/book`)
1. Validate input (`tickets` is integer ≥ 1) **before** opening a DB transaction.
2. `BEGIN` transaction.
3. `SELECT id, event_date, ticket_price, seats_available FROM events WHERE id = $1 FOR UPDATE;`
   - If no row: `ROLLBACK` → `404 Not Found`.
4. Check `event.event_date > NOW()` (`BR-004`). If past: `ROLLBACK` → `400 Bad Request` / `409 Conflict`.
5. Check `event.seats_available >= tickets` (`BR-003`). If insufficient: `ROLLBACK` → `409 Conflict`.
6. `UPDATE events SET seats_available = seats_available - $1, updated_at = NOW() WHERE id = $2;`
7. Compute `total_price = event.ticket_price * tickets` (`BR-005`).
8. `INSERT INTO bookings (user_id, event_id, tickets, unit_price_at_booking, total_price, status) VALUES (...) RETURNING *;`
9. `COMMIT` transaction.
10. On any unexpected DB error, `ROLLBACK` guarantees zero partial updates (neither booking created nor seats decremented).

### 5.3 Cancellation Flow (`POST /api/bookings/:id/cancel`)
1. `BEGIN` transaction.
2. Lock booking row first, or lock booking and event in deterministic order (`bookings` then `events`, or join):
   - `SELECT * FROM bookings WHERE id = $1 FOR UPDATE;`
   - If not found: `ROLLBACK` → `404 Not Found`.
   - Check `booking.user_id === req.user.id` (`BR-006`). If not owner: `ROLLBACK` → `403 Forbidden`.
   - Check `booking.status === 'confirmed'` (`BR-009`). If already `'cancelled'`: `ROLLBACK` → `409 Conflict` *(provisional per `OQ-008`)*.
3. Lock event row:
   - `SELECT id, event_date FROM events WHERE id = $1 FOR UPDATE;`
   - Check `event.event_date > NOW()` (`BR-007`). If started/past: `ROLLBACK` → `400 Bad Request` / `409 Conflict`.
4. `UPDATE bookings SET status = 'cancelled', cancelled_at = NOW() WHERE id = $1;`
5. `UPDATE events SET seats_available = seats_available + $1, updated_at = NOW() WHERE id = $2;`
6. `COMMIT` transaction.

### 5.4 Concurrency Scenarios & Consistency Invariants
- **Two users booking the final seat simultaneously:** Both reach `SELECT ... FOR UPDATE` on `events`. PostgreSQL serializes them: User A acquires the lock, decrements `seats_available` from `1` to `0`, and commits. User B then acquires the lock, reads `seats_available = 0`, fails `seats_available >= tickets`, rolls back, and receives a clear insufficient-seats error.
- **Multiple concurrent bookings for limited seats:** Serialized per event row; `CHECK (seats_available >= 0)` acts as a database-level safety net.
- **Concurrent booking and cancellation on the same event:** Both lock the same `events` row; operations serialize cleanly without lost updates (`+tickets` or `-tickets`).
- **Two simultaneous cancellation attempts for the same booking:** First request locks the `bookings` row, transitions `status` from `'confirmed'` to `'cancelled'`, restores seats, and commits. Second request acquires the lock, sees `status === 'cancelled'`, rolls back, and does **not** restore seats a second time.
- **Deadlock Prevention:** Seat-mutating transactions never acquire locks on multiple events simultaneously; cancellation always locks `bookings` before `events`, establishing a single global lock order.
- **Trade-offs:** Row-level `FOR UPDATE` serializes concurrent writes to the *same* event, slightly increasing lock wait latency under extreme contention on a single hot event, while keeping unrelated events 100% concurrent and eliminating retry loops needed by optimistic concurrency control.

---

## 6. Authentication & Security Architecture

- **Password Hashing:** `bcrypt` (cost factor 10–12) before persistence; `password_hash` is excluded from all API DTOs.
- **JWT Creation & Validation:** Signed with `HS256` using `process.env.JWT_SECRET` and configurable expiration (e.g., `1d`), carrying `{ sub: user.id, email: user.email, role: user.role }`.
- **401 vs. 403 Distinction:**
  - `401 Unauthorized`: Missing `Authorization: Bearer <token>` header, malformed token, invalid signature, or expired JWT.
  - `403 Forbidden`: Valid JWT, but insufficient privileges (non-admin calling admin endpoint) or failed resource ownership (cancelling another user's booking).
- **Backend-First Security:** Frontend role checks and disabled buttons are UX aids only; all authorization and ownership checks are enforced in Express middleware/services.
- **Secrets & Error Safety:** No hardcoded secrets; `.env` excluded from Git; unexpected 500 errors log internally and return generic safe messages externally.

---

## 7. Frontend Architecture (React SPA)

- **Routing (`react-router-dom`):**
  - `/login` & `/register`: Public authentication forms (`UI-001`).
  - `/` (or `/events`): Upcoming events dashboard with search/filter controls (`UI-002`, `UI-003`) and ticket booking modal/inline selector (`UI-004`, `UI-005`). *(Protected vs. public access pending `OQ-002`.)*
  - `/bookings`: `"My Bookings"` page (`ProtectedRoute`) listing user's bookings with `"Cancel"` action on eligible bookings (`UI-006`, `UI-007`).
  - `/admin`: Admin event management page (`AdminRoute`) for creating, updating, deleting events, and adding seats (`ADMIN-001..004`).
- **State & API Layer:**
  - `AuthContext`: Stores JWT and decoded user profile/role (`localStorage` + React state), exposes `login`, `register`, `logout`.
  - Typed `apiClient` (`fetch` wrapper): Automatically attaches `Authorization: Bearer <token>`, parses structured `{ error: { code, message } }` responses, and handles `401` logout/redirect.
- **UI Consistency with Backend:**
  - `"Book"` button disabled when `seatsAvailable === 0` or `new Date(eventDate) <= new Date()` (`UI-005`).
  - `"Cancel"` button shown only when `status === 'confirmed'` and `new Date(eventDate) > new Date()` (`UI-007`).
  - All views implement explicit `loading`, `empty`, `error`, and `success` feedback states (`UI-008`), while always deferring to backend responses as the source of truth (e.g., if seats sell out between render and submit, the backend `409` error is surfaced cleanly and events refresh).

---

## 8. Testing Architecture & Isolation Strategy

| Tool | Scope | Database Usage | Isolation Strategy |
| :--- | :--- | :--- | :--- |
| **Vitest** | Pure domain logic (`domain/`), input validators, React component unit/UI state tests | None (pure functions & mocked API client for UI components) | Stateless unit execution; `vi.useFakeTimers()` for date/time boundaries. |
| **Supertest** | All 11 REST endpoints, JWT/RBAC, PostgreSQL constraints, transactions, concurrent `Promise.all` booking/cancel race tests | **Real PostgreSQL test database** (`DATABASE_URL_TEST`) | Truncate tables (`TRUNCATE bookings, events, users RESTART IDENTITY CASCADE`) between test cases in `beforeEach`; run integration suites sequentially (`--no-file-parallelism` or single pool) so concurrency tests do not collide across files. |
| **Playwright** | Full-stack user & admin journeys in Chromium | Live backend + real PostgreSQL test DB | Fresh seeded DB state per test suite/worker; unique test emails/event codes per scenario. |

---

## 9. Provisional Assumptions Pending Approval

Architecture design proceeds cleanly while keeping the following open questions from `docs/open-questions.md` **unfinalized** pending your decision:
1. `OQ-001` / `OQ-011`: Admin provisioning (recommended: CLI/seed script + public registration locked to `role = 'user'`).
2. `OQ-002`: Public vs. JWT-protected `GET /api/events` & `/search` (documented in `docs/api-documentation.md` with both options noted).
3. `OQ-003`–`OQ-007`: Event deletion/modification rules when bookings exist or after event start (schema uses `ON DELETE RESTRICT` provisionally to protect booking history).
4. `OQ-008`: Concurrent duplicate cancel returns `409 Conflict` (recommended for `BR-009`).
5. `OQ-009`: UTC everywhere (`TIMESTAMPTZ`).
6. `OQ-010` & `OQ-012`: Layered error precedence & `AND`-combined case-insensitive search filters.
