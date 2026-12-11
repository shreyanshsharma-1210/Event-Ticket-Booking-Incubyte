# TDD Development Plan & Prompt Roadmap

**Authoritative Inputs:** `docs/requirements.md`, `docs/requirements-traceability.md`, `docs/open-questions.md`, `docs/architecture.md`, `docs/api-documentation.md`, `docs/architecture-decisions.md`  
**Status:** Planning Milestone (Prompt 3) — No application or test files are created in this phase.

---

## 1. TDD Principles & RED → GREEN → REFACTOR Process

Every production feature — especially backend business logic, validation, authorization, and database transactions — must follow a genuine, verifiable **RED → GREEN → REFACTOR** cycle:

1. **RED (Write Failing Tests First):**
   - Identify expected behavior, negative scenarios, and boundary cases from `docs/requirements-traceability.md`.
   - Write automated tests (Vitest unit and/or Supertest integration) **before** any production implementation exists.
   - Execute the test suite and verify the tests fail for the expected missing behavior (not a broken test runner or syntax error).
   - Commit the failing tests (`test(<scope>): ...`).
2. **GREEN (Minimum Implementation):**
   - Write only the minimum production code needed to make the RED tests pass.
   - Never weaken, skip, or delete legitimate tests to force a pass.
   - Execute both the new tests and all existing regression tests; verify 100% pass.
   - Commit the implementation (`feat(<scope>): ...`).
3. **REFACTOR (Improve Design Safely):**
   - Clean up duplication, naming, function size, SOLID boundaries, error handling, and SQL clarity without changing external behavior.
   - Re-run the full relevant test suite and verify all tests remain green.
   - Commit refactoring (`refactor(<scope>): ...`).

---

## 2. Feature-by-Feature TDD Plan

### 2.1 Authentication & Authorization (`AUTH-001`–`AUTH-006`, `BR-010`)
- **Endpoints:** `POST /api/auth/register`, `POST /api/auth/login`, plus `authenticate` and `requireAdmin` middleware.
- **Test Level:** Vitest (validation/password/JWT helpers) + Supertest + PostgreSQL (endpoints & RBAC).
- **RED Test Cases:**
  - Valid registration creates user (`role: 'user'`), hashes password (`password_hash` not returned).
  - Duplicate email registration rejected (`409`); missing/invalid email or weak password rejected (`400`).
  - Client-supplied `role: 'admin'` on register is ignored/rejected (`OQ-011`).
  - Valid login returns JWT + user DTO; wrong password or unknown email returns `401`.
  - Protected route with missing/malformed/expired JWT returns `401`.
  - Non-admin user calling admin route returns `403`; admin user succeeds.
- **GREEN Scope:** Password hashing helper (`bcrypt`), JWT sign/verify helper, `users` repository, `auth` service/controller/routes, `authenticate` & `requireAdmin` middleware.
- **REFACTOR Objectives:** Extract shared validation schemas, centralize `AppError` mapping (`401`/`403`/`409`), ensure zero sensitive-field leakage.

### 2.2 Event Management (`EVENT-001`–`EVENT-003`, `EVENT-005`–`EVENT-007`, `BR-001`, `BR-010`, `BR-011`)
- **Endpoints:** `POST /api/events`, `GET /api/events`, `PUT /api/events/:id`, `DELETE /api/events/:id`, `POST /api/events/:id/add-seats`.
- **Test Level:** Vitest (event/seat validators) + Supertest + PostgreSQL.
- **RED Test Cases:**
  - Admin creates event with all 7 required fields (`201`); non-admin rejected (`403`); duplicate `eventCode` rejected (`409`, `BR-001`).
  - Missing fields, negative price, negative seats, or invalid date rejected (`400`).
  - `GET /api/events` returns upcoming events (`eventDate > NOW()`) and excludes past events (`BR-011`); auth check per `OQ-002`.
  - Admin updates event (`200`); duplicate `eventCode` on another event rejected (`409`); non-existent ID returns `404`.
  - Admin deletes event (`200`); non-existent ID returns `404`; event with existing bookings handled per `OQ-003` (`409` provisionally).
  - Admin adds seats (`{ seats: 50 }`) increments `seats_available` (`200`); `0`, negative, or fractional `seats` rejected (`400`); started event per `OQ-006`.
- **GREEN Scope:** Event domain validators, `events` repository (SQL + constraint handling), `events` service/controller/routes.
- **REFACTOR Objectives:** Deduplicate create/update field validation; clean PostgreSQL `23505`/`23503` error mapping.

### 2.3 Event Search (`EVENT-004`, `BR-011`, `OQ-012`)
- **Endpoint:** `GET /api/events/search`
- **Test Level:** Vitest (query-param parser/validator) + Supertest + PostgreSQL.
- **RED Test Cases:**
  - Filter by `name` (case-insensitive partial), `venue` (case-insensitive partial), `category` (case-insensitive exact).
  - Filter by date range (`startDate`, `endDate`) and price range (`minPrice`, `maxPrice`) with inclusive bounds.
  - Combined multi-criteria filters (`AND` semantics); empty array when no matches.
  - Invalid ranges (`minPrice > maxPrice`, `startDate > endDate`, negative price, invalid date) rejected (`400`).
  - *Proposed Engineering Enhancement (optional, not PDF-mandated):* `page`/`limit` pagination query params if approved.
- **GREEN Scope:** Parameterized dynamic `WHERE` builder in `events` repository + query validator.
- **REFACTOR Objectives:** Extract composable SQL filter builder to keep query construction readable and SQL-injection-safe.

### 2.4 Ticket Booking (`BOOK-001`–`BOOK-007`, `BR-002`–`BR-005`)
- **Endpoint:** `POST /api/events/:id/book`
- **Test Level:** Vitest (quantity/date/price domain rules) + Supertest + PostgreSQL.
- **RED Test Cases:**
  - Valid booking (`{ tickets: 2 }`) creates `confirmed` booking with `unitPriceAtBooking`, `totalPrice = price * 2`, `bookedAt`, and decrements `seats_available` by `2` (`201`).
  - `tickets` = `0`, `-1`, `1.5`, string, or missing rejected (`400`) with seats unchanged (`BR-002`).
  - `tickets > seats_available` or sold-out (`0` seats) rejected (`409`) with seats unchanged (`BR-003`).
  - Past event rejected (`400`) with seats unchanged (`BR-004`).
  - Non-existent/invalid event ID rejected (`404`/`400`); unauthenticated rejected (`401`).
  - Event price updated *after* booking does not alter existing booking's `totalPrice` (`BR-005`).
- **GREEN Scope:** Booking domain rules + transactional `bookings` service (`BEGIN ... SELECT ... FOR UPDATE ... COMMIT`).
- **REFACTOR Objectives:** Isolate pure price/eligibility checks from SQL transaction orchestration.

### 2.5 Booking Concurrency & Transaction Integrity (`BR-003`, `SAFE-001`)
- **Endpoint:** `POST /api/events/:id/book` (under parallel load)
- **Test Level:** Supertest + real PostgreSQL connection pool (`Promise.all`).
- **RED Test Cases:**
  - Two concurrent users booking the final `1` seat → exactly 1 succeeds (`201`), 1 fails (`409`), `seats_available === 0`.
  - Five concurrent requests each requesting `3` seats on an event with `7` seats → at most `2` succeed (`6` booked), `seats_available === 1 >= 0`.
  - Simulated DB failure inside booking transaction rolls back both seat deduction and booking insert.
- **GREEN Scope:** Verify `SELECT ... FOR UPDATE` row locking and `ROLLBACK` on error.
- **REFACTOR Objectives:** Extract reusable `withTransaction(pool, fn)` helper to eliminate boilerplate `BEGIN`/`COMMIT`/`ROLLBACK` blocks.

### 2.6 Booking History & Cancellation (`CANCEL-001`–`CANCEL-005`, `BR-006`–`BR-009`)
- **Endpoints:** `GET /api/bookings/me`, `POST /api/bookings/:id/cancel`
- **Test Level:** Vitest (cancellation eligibility rules) + Supertest + PostgreSQL (`Promise.all` concurrency).
- **RED Test Cases:**
  - `GET /api/bookings/me` returns only the logged-in user's bookings (both `confirmed` and `cancelled`) with event details.
  - Owner cancels eligible booking before event start → status `'cancelled'`, `cancelledAt` set, `seats_available` restored (`200`).
  - Non-owner cancel rejected (`403`, `BR-006`); seats unchanged.
  - Cancel at/after event start rejected (`400`, `BR-007`); seats unchanged.
  - Double cancel rejected (`409`, `BR-009`, `OQ-008`); seats restored only once.
  - Non-existent booking ID returns `404`.
  - Concurrent duplicate cancel requests → exactly 1 succeeds, 1 fails (`409`), seats restored once.
  - Concurrent booking + cancellation on same event preserves `seats_available` invariant.
- **GREEN Scope:** Transactional cancel service locking `bookings` then `events` (`SELECT ... FOR UPDATE`), plus `GET /api/bookings/me` query.
- **REFACTOR Objectives:** Unify lock-ordering and error-mapping helpers.

### 2.7 Frontend TDD (`UI-001`–`UI-008`, `ADMIN-001`–`ADMIN-004`)
- **Test Level:** Vitest + React Testing Library (component/state tests) + Playwright (E2E).
- **Component Tests (Vitest):** Registration/login form validation & auth errors; loading/empty/API-error states; `"Book"` button disabled when `seatsAvailable === 0` or `eventDate <= now`; `"Cancel"` button hidden/disabled on cancelled or started bookings; Admin form validation.
- **Playwright E2E:** Full browser journeys (Section 2.8).

### 2.8 End-to-End Journeys (Playwright)
- **Normal User Journey:** Register → Login → View upcoming events → Search/filter events → Book tickets → View `"My Bookings"` → Cancel eligible booking → Verify restored seat count on dashboard.
- **Admin Journey:** Login as admin → Create event → Add seats → Update event → Search/verify updated event → Delete eligible event.
- **Negative E2E Workflows:** Non-admin blocked from `/admin`; invalid login error banner; sold-out/past event `"Book"` button disabled.

---

## 3. Requirement-to-Test & Milestone Traceability Summary

All 37 functional requirements and 11 business rules from `docs/requirements.md` map directly to planned milestones:

| Requirement Group | Business Rules | Planned Tests | Test Level | Target Prompt | Evidence |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `AUTH-001`–`AUTH-006` | `BR-010` | `TC-AUTH-001`–`007` | Vitest + Supertest | Prompt 6 | Test report + `test`/`feat` commits |
| `EVENT-001`–`003`, `005`–`007` | `BR-001`, `BR-010`, `BR-011` | `TC-EVENT-001`–`009` | Vitest + Supertest | Prompt 7 | Test report + `test`/`feat` commits |
| `EVENT-004` | `BR-011` | `TC-EVENT-001` (search) | Vitest + Supertest | Prompt 8 | Test report + `test`/`feat` commits |
| `BOOK-001`–`BOOK-007` | `BR-002`–`BR-005` | `TC-BOOK-001`–`010` | Vitest + Supertest | Prompt 9–10 | Test report + concurrency logs |
| `CANCEL-001`–`CANCEL-005` | `BR-006`–`BR-009` | `TC-CANCEL-001`–`007` | Vitest + Supertest | Prompt 11 | Test report + concurrency logs |
| `UI-001`–`UI-008`, `ADMIN-001`–`004` | `BR-001`–`BR-011` | `TC-UI-001`–`008` | Vitest + Playwright | Prompt 12–15 | Screenshots + Playwright report |

*No functional requirement or business rule is unmapped. Exact assertions on `OQ-001`–`OQ-012` remain gated on user confirmation.*

---

## 4. Git Commit Strategy

For each backend/frontend feature, commits follow:
1. `test(<module>): add <feature> failing tests` *(RED)*
2. `feat(<module>): implement <feature>` *(GREEN)*
3. `refactor(<module>): clean up <module> structure` *(REFACTOR, when applicable)*

Every AI-assisted commit ends with two blank lines and:
`Co-authored-by: Google Antigravity`

---

## 5. Granular Numbered Future-Prompt Roadmap

| Prompt | Objective & Scope | Prerequisites | Key Deliverables & Tests | Expected Commits | Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Prompt 4** | **Project & Tooling Initialization:** Scaffold `backend/`, `frontend/`, `database/`, `.gitignore`, TS configs, Express skeleton, React/Tailwind skeleton, Vitest/Playwright configs. | Decisions on `OQ-001`–`OQ-012` (or provisional sign-off) + PG credentials | Workspace configs, `.gitignore`, health-check smoke setup | `chore: initialize project structure and tooling` | Both `backend` and `frontend` build/typecheck cleanly. |
| **Prompt 5** | **Database & Test Infrastructure:** PostgreSQL schema migrations (`users`, `events`, `bookings`), `withTransaction`, test DB truncation & seed helpers. | Prompt 4 | SQL migrations, test DB setup/teardown utilities, DB smoke test | `feat(db): add schema migrations and test db setup` | Migrations apply cleanly; constraints verified. |
| **Prompt 6** | **Authentication & RBAC (TDD):** Register, login, `bcrypt`, JWT, `authenticate`, `requireAdmin`, admin seed script. | Prompt 5 | `TC-AUTH-001`–`007` (Vitest + Supertest), auth module | `test(auth): ...`, `feat(auth): ...`, `refactor(auth): ...` | RED→GREEN→REFACTOR verified; all auth tests pass. |
| **Prompt 7** | **Event Management & Seats (TDD):** Create, list upcoming, update, delete, add-seats, unique `event_code`. | Prompt 6 | `TC-EVENT-001`–`009` (except search), events module | `test(events): ...`, `feat(events): ...`, `refactor(events): ...` | All CRUD, RBAC, and `BR-001` tests pass. |
| **Prompt 8** | **Event Search (TDD):** `GET /api/events/search` filters (name, venue, category, date range, price range). | Prompt 7 | Search Vitest + Supertest tests, dynamic query builder | `test(events): add search filter tests`, `feat(events): ...` | All search & invalid-range tests pass. |
| **Prompt 9** | **Ticket Booking Core (TDD):** `POST /api/events/:id/book`, validation, past-event guard, price snapshot, seat deduction. | Prompt 8 | `TC-BOOK-001`–`007`, `009`, `010`, booking module | `test(bookings): ...`, `feat(bookings): ...`, `refactor(bookings): ...` | All booking rules `BR-002`–`005` pass. |
| **Prompt 10** | **Booking Concurrency & Rollback (TDD):** Concurrent `Promise.all` booking race tests & DB rollback verification. | Prompt 9 | `TC-BOOK-008` concurrency & rollback Supertest suite | `test(bookings): add concurrency tests`, `refactor(db): ...` | `seats_available >= 0` & zero overselling under concurrency. |
| **Prompt 11** | **Booking History & Cancellation (TDD):** `GET /api/bookings/me`, `POST /api/bookings/:id/cancel`, ownership, deadline, seat restoration, concurrent cancel. | Prompt 10 | `TC-CANCEL-001`–`007`, cancel transaction & history query | `test(bookings): ...`, `feat(bookings): ...`, `refactor(bookings): ...` | `BR-006`–`009` and concurrency invariants pass. |
| **Prompt 12** | **Frontend Auth, Dashboard & Search (TDD):** Auth forms, `AuthContext`, API client, upcoming events, search/filter UI. | Prompt 11 | Vitest component tests + React auth/dashboard/search pages | `test(ui): ...`, `feat(ui): ...` | Component tests pass; responsive Tailwind layout. |
| **Prompt 13** | **Frontend Booking, My Bookings & Admin UI (TDD):** Book modal/disabled states, My Bookings + Cancel, Admin CRUD + Add Seats. | Prompt 12 | Vitest component tests + booking/admin React components | `test(ui): ...`, `feat(ui): ...`, `refactor(ui): ...` | All UI component tests pass. |
| **Prompt 14** | **Full-Stack Integration & Playwright E2E:** Wire frontend to live backend + PostgreSQL; implement Playwright user & admin E2E suites. | Prompt 13 | Playwright specs (`TC-UI-001`–`008`), E2E run | `test(e2e): add playwright user and admin journeys` | All E2E journeys pass against real PostgreSQL. |
| **Prompt 15** | **Quality, Security & Regression Audit:** Full suite run, coverage check, constraint/concurrency/security audit, TDD fixes for any defects. | Prompt 14 | Coverage & test reports (`test-reports/`), any TDD defect fixes | `test(qa): ...` / `fix(...): ...` (if needed) | 100% suite green; zero critical gaps. |
| **Prompt 16** | **Documentation, Screenshots & Submission Prep:** `README.md` (with `"My AI Usage"`), `docs/development-journal.md`, `prompts/` raw archive, screenshots, final push / `.bundle` check. | Prompt 15 | `README.md`, `docs/development-journal.md`, `prompts/`, `screenshots/` | `docs: finalize README, journal, prompts, and reports` | All PDF deliverables verified & pushed. |

*Stop Condition for every future prompt:* Execute only that prompt's scope, report actual test/command results, commit and push (when applicable), and wait for developer review.
