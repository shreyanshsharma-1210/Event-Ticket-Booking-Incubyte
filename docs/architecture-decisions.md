# Architecture Decision Records (ADRs)

**Project:** Event Ticket Booking System (Incubyte TDD Kata)  
**Status Legend:**  
- **Proposed (Technical):** Sound engineering choice within finalized stack; ready unless developer prefers an alternative.  
- **Provisional — Approval Required:** Depends on an open product/requirement question (`OQ-001`–`OQ-012`).

---

## ADR-001: Layered Monolith Backend Architecture
- **Status:** Proposed (Technical)
- **Context:** The backend must support 11 REST endpoints, JWT/RBAC, strict TDD (`Vitest` + `Supertest`), and transactional PostgreSQL operations without overengineering.
- **Decision:** Use a modular layered monolith (`Routes → Middleware → Controllers → Services → Domain + Repositories`).
- **Alternatives Considered:** (a) Fat controllers with inline SQL (hard to unit-test, violates SRP); (b) Microservices or Hexagonal/CQRS with heavy DI containers (excessive boilerplate for 3 entities).
- **Rationale:** Pure domain functions can be tested instantaneously in Vitest; services/repositories isolate SQL and transactions cleanly.
- **Trade-offs:** Slight extra file organization compared to single-file handlers, yielding much higher clarity and testability.
- **Requirements Affected:** `NFR-003`, `NFR-004`, all backend requirements.

---

## ADR-002: PostgreSQL Relational Schema & Price Snapshot Model
- **Status:** Proposed (Technical)
- **Context:** Requires persistent storage (`NFR-001`), unique event codes (`BR-001`), seat tracking, and immutable booking-time total price (`BR-005`).
- **Decision:** Three core tables (`users`, `events`, `bookings`) with `UUID` primary keys, `UNIQUE (event_code)`, `CHECK (seats_available >= 0)`, `CHECK (tickets >= 1)`, and both `unit_price_at_booking` and `total_price` stored on `bookings`. Store `seats_available` directly on `events`.
- **Alternatives Considered:** Storing only `total_capacity` and computing `seats_available` via `SUM(bookings.tickets)` on every read.
- **Rationale:** Storing `seats_available` directly aligns naturally with `POST /api/events/:id/add-seats`, `POST /book`, and `POST /cancel`, and allows `CHECK (seats_available >= 0)` to guard against overselling at the DB layer.
- **Trade-offs:** Requires every seat mutation to go through atomic transactions (addressed by ADR-003).
- **Requirements Affected:** `EVENT-001`, `EVENT-007`, `BOOK-005`–`BOOK-007`, `BR-001`–`BR-003`, `BR-005`, `NFR-001`.

---

## ADR-003: Pessimistic Row-Level Locking (`SELECT ... FOR UPDATE`) for Bookings & Cancellations
- **Status:** Proposed (Technical)
- **Context:** Concurrent users may book the last remaining seat simultaneously, or submit duplicate cancellation requests (`SAFE-001`, `BR-003`, `BR-008`, `BR-009`).
- **Decision:** Wrap booking, cancellation, and seat-addition mutations in `BEGIN ... COMMIT` PostgreSQL transactions using `SELECT ... FOR UPDATE` on the target row(s), with consistent lock ordering (`bookings` before `events` on cancel).
- **Alternatives Considered:** (a) Application-level check before `UPDATE` (race condition under concurrency); (b) Optimistic locking with version column + retry loop (adds retry complexity); (c) `SERIALIZABLE` isolation (requires retry handling on serialization failures).
- **Rationale:** `SELECT ... FOR UPDATE` is simple, deterministic, prevents lost updates and overselling, and eliminates retry boilerplate.
- **Trade-offs:** Serializes concurrent writes targeting the *same* event row; completely non-blocking across different events.
- **Requirements Affected:** `BOOK-001`, `BOOK-003`, `BOOK-005`, `CANCEL-002`, `CANCEL-005`, `BR-003`, `BR-008`, `BR-009`, `SAFE-001`.

---

## ADR-004: JWT Authentication & Backend-First RBAC (`401` vs `403`)
- **Status:** Proposed (Technical)
- **Context:** Endpoints require token-based auth (`AUTH-003`), Admin-only restrictions (`AUTH-005`), and booking ownership checks (`CANCEL-003`).
- **Decision:** Hash passwords with `bcrypt`; issue stateless `HS256` JWTs (`sub`, `email`, `role`); enforce `authenticate` (`401`) and `requireAdmin` / owner check (`403`) on the backend.
- **Alternatives Considered:** Server-side session store in DB/Redis (adds session table/store not requested by PDF, though PDF explicitly mentions JWT).
- **Rationale:** Directly satisfies PDF *"token-based authentication (e.g., JWT)"* and keeps API stateless.
- **Trade-offs:** JWTs cannot be individually revoked before expiry without a blocklist (acceptable for assessment scope; short expiry mitigates risk).
- **Requirements Affected:** `AUTH-001`–`AUTH-006`, `CANCEL-003`, `BR-006`, `BR-010`, `NFR-010`.

---

## ADR-005: UTC Timestamp Representation (`TIMESTAMPTZ`)
- **Status:** Adopted Provisionally (Prompt 6) — Review/Approval Open (`OQ-009`)
- **Context:** Past-event booking (`BR-004`), upcoming listing (`BR-011`), and pre-start cancellation (`BR-007`) compare `event_date` with current time.
- **Decision (Recommended):** Store all timestamps in PostgreSQL as `TIMESTAMPTZ` (UTC), accept/return ISO-8601 UTC strings in the API, and convert to/from local time only in the React UI.
- **Alternatives Considered:** Naive `TIMESTAMP` without timezone (breaks across server/client timezones).
- **Requirements Affected:** `EVENT-001`, `EVENT-003`, `BOOK-004`, `CANCEL-004`, `SAFE-007`.

---

## ADR-006: Admin Account Provisioning & Registration Role Protection
- **Status:** Adopted Provisionally (Prompt 6) — Review/Approval Open (`OQ-001`, `OQ-011`)
- **Context:** Admin endpoints require an Admin user, but public `/api/auth/register` must not allow arbitrary privilege escalation.
- **Decision (Recommended):** Lock `POST /api/auth/register` to `role = 'user'` (ignoring/rejecting client-supplied `role`), and provide an idempotent CLI/database seed script using `.env` admin credentials to provision the initial Admin.
- **Alternatives Considered:** Registration secret code (`ADMIN_SECRET`) in request body.
- **Requirements Affected:** `AUTH-001`, `AUTH-004`, `AUTH-005`, `BR-010`.

---

## ADR-007: Public vs. Protected Event Listing & Search
- **Status:** Adopted Provisionally (Prompt 6) — Review/Approval Open (`OQ-002`)
- **Context:** PDF p.1 lists `GET /api/events` and `GET /api/events/search` under `Events (Protected)`, while PDF p.2 describes a homepage dashboard displaying upcoming events.
- **Decision (Needs Confirmation):** Documented as protected (`authenticate` required) in `docs/api-documentation.md` to match PDF p.1 literally; can be switched to public read by removing `authenticate` on those two `GET` routes if you prefer unauthenticated homepage browsing.
- **Requirements Affected:** `AUTH-006`, `EVENT-003`, `EVENT-004`, `UI-002`, `UI-003`.

---

## ADR-008: Event Deletion & Mutation with Existing Bookings / Started Events
- **Status:** Adopted Provisionally (Prompt 6) — Review/Approval Open (`OQ-003`, `OQ-004`, `OQ-005`, `OQ-006`, `OQ-007`)
- **Context:** Deleting or editing events that already have bookings or have started impacts foreign keys and `GET /api/bookings/me`.
- **Decision (Recommended Provisional):**
  - `ON DELETE RESTRICT` on `bookings.event_id` so `DELETE /api/events/:id` returns `409 Conflict` when bookings exist (preserving user booking history).
  - Price updates (`PUT`) apply to future bookings only; existing bookings keep their snapshot (`BR-005`).
  - Reject `POST /api/events/:id/add-seats` on past/started events.
- **Alternatives Considered:** Soft-delete (`deleted_at`) on `events` so admins can hide events while preserving booking history.
- **Requirements Affected:** `EVENT-005`–`EVENT-007`, `BOOK-006`, `CANCEL-001`.

---

## ADR-009: Concurrent Cancellation Semantics, Search Matching & Error Precedence
- **Status:** Adopted Provisionally (Prompt 6–7) — Review/Approval Open (`OQ-008`, `OQ-010`, `OQ-012`)
- **Decisions (Recommended Provisional):**
  - Concurrent duplicate cancel: first wins (`200 OK`), second returns `409 Conflict` (`BR-009`).
  - Search filters: `AND`-combined, case-insensitive substring (`ILIKE`) on `name`/`venue`, case-insensitive exact on `category`, inclusive date/price bounds, upcoming events only.
  - Error precedence: `401` Auth → `403` Role/Owner → `404` Not Found → `400` Validation → `409` State/Conflict.
- **Requirements Affected:** `EVENT-004`, `CANCEL-005`, `BR-009`, `SAFE-004`.

---

## ADR-010: Three-Tier Testing Strategy (Vitest + Supertest + Playwright)
- **Status:** Proposed (Technical)
- **Context:** Must demonstrate strict TDD (`RED → GREEN → REFACTOR`), meaningful coverage, and real PostgreSQL concurrency verification without redundant test duplication.
- **Decision:** Vitest for pure domain/UI component unit tests; Supertest against a real PostgreSQL test DB (`TRUNCATE` per test, sequential file execution) for all API/RBAC/transaction/concurrency tests; Playwright for full-stack browser E2E journeys.
- **Trade-offs:** Real-DB Supertest tests are slightly slower than mocked DB tests, but genuinely prove PostgreSQL constraints, `FOR UPDATE` locking, and SQL correctness.
- **Requirements Affected:** `NFR-001`, `NFR-003`, `SAFE-001`, `SAFE-002`.
