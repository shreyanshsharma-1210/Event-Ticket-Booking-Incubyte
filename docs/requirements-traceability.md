# Requirements Traceability & Test Scenario Inventory

**Authoritative Source:** `docs/requirements.md` & `Event Ticket Booking System Incubyte Assessment.pdf`  
**Testing Stack:** Vitest (Unit), Supertest (API Integration), Playwright (End-to-End)

---

## 1. Requirement-to-Business-Rule Mapping

| Requirement ID | Linked Business Rules | Notes |
| :--- | :--- | :--- |
| `AUTH-001`, `AUTH-002`, `AUTH-003`, `AUTH-004`, `AUTH-006` | `BR-010` (indirectly via role claims) | Core authentication & JWT verification. |
| `AUTH-005` | `BR-010` | Enforces Admin-only access on event/seat mutation endpoints. |
| `EVENT-001` | `BR-001` | Event entity fields & unique event code. |
| `EVENT-002` | `BR-001`, `BR-010` | Admin creates event with unique event code. |
| `EVENT-003` | `BR-011` | Upcoming events listing (`OQ-002` for auth). |
| `EVENT-004` | `BR-011` (scope TBD in `OQ-012`) | Search/filter events (`OQ-002`, `OQ-012`). |
| `EVENT-005` | `BR-001`, `BR-005`, `BR-010` | Admin updates event (`OQ-004`, `OQ-005` for existing bookings). |
| `EVENT-006` | `BR-010` | Admin deletes event (`OQ-003`, `OQ-007` for bookings/past events). |
| `EVENT-007` | `BR-010` | Admin adds seats (`OQ-006` for started events). |
| `BOOK-001` | `BR-002`, `BR-003`, `BR-004`, `BR-005` | Ticket booking endpoint & atomic flow. |
| `BOOK-002` | `BR-002` | Whole-number ticket count ≥ 1. |
| `BOOK-003` | `BR-003` | Requested tickets ≤ available seats. |
| `BOOK-004` | `BR-004` | Past events cannot be booked. |
| `BOOK-005` | `BR-003` | Available seats decrement by booked quantity. |
| `BOOK-006` | `BR-005` | Total price = booking-time ticket price × tickets. |
| `BOOK-007` | `BR-005` | Persistent booking record with status & timestamp. |
| `CANCEL-001` | `BR-005` | View logged-in user's bookings. |
| `CANCEL-002` | `BR-006`, `BR-007`, `BR-008`, `BR-009` | Cancel booking endpoint. |
| `CANCEL-003` | `BR-006` | Ownership enforcement. |
| `CANCEL-004` | `BR-007` | Pre-event-start cancellation deadline (`OQ-009`). |
| `CANCEL-005` | `BR-008`, `BR-009` | Status → `cancelled`, seats restored, no double cancel. |
| `UI-001`..`UI-008` | `BR-003`, `BR-004`, `BR-006`, `BR-007`, `BR-011` | SPA user flows & disabled button rules. |
| `ADMIN-001`..`ADMIN-004` | `BR-001`, `BR-010` | Admin UI operations. |

---

## 2. Edge Case & Negative Test Scenario Inventory

> **Status Note:** Scenarios marked **[OPEN QUESTION]** have behavior that is not specified in the PDF and require resolution in `docs/open-questions.md` before final test assertions are locked.

### 2.1 Authentication (`TC-AUTH`)

| Scenario ID | Scenario | Req / Rule | Expected Result | Test Level |
| :--- | :--- | :--- | :--- | :--- |
| `TC-AUTH-001` | Successful user registration & login returns valid JWT | `AUTH-001`, `AUTH-002`, `AUTH-003` | User created (password not exposed); login returns signed JWT. | API Integration (Supertest) |
| `TC-AUTH-002` | Duplicate registration (same email/username) | `AUTH-001` | Rejected with clear conflict/validation error; no duplicate user created. | API Integration (Supertest) |
| `TC-AUTH-003` | Login with invalid credentials (wrong password / unknown user) | `AUTH-002` | Rejected with authentication error; no token issued. | API Integration (Supertest) |
| `TC-AUTH-004` | Registration or login with missing/invalid credentials | `AUTH-001`, `AUTH-002` | Rejected with clear validation error. | Unit (Vitest) + API Integration |
| `TC-AUTH-005` | Protected endpoint called without token or with malformed/expired JWT | `AUTH-003`, `AUTH-006` | Rejected with unauthorized error (`401`). | API Integration (Supertest) |
| `TC-AUTH-006` | Standard (non-admin) user calls admin-only endpoint (`POST /api/events`, `PUT`, `DELETE`, `add-seats`) | `AUTH-005`, `BR-010` | Rejected with forbidden error (`403`). | API Integration (Supertest) |
| `TC-AUTH-007` | Registration attempt trying to self-assign admin role | `AUTH-004`, `OQ-011` | **[OPEN QUESTION]** Likely rejected or role ignored (`OQ-011`). | API Integration (Supertest) |

### 2.2 Events (`TC-EVENT`)

| Scenario ID | Scenario | Req / Rule | Expected Result | Test Level |
| :--- | :--- | :--- | :--- | :--- |
| `TC-EVENT-001` | Admin creates, lists upcoming, searches, updates, deletes, and adds seats to events (happy paths) | `EVENT-001..007`, `BR-010`, `BR-011` | Event persisted with unique ID/code; upcoming filter excludes past events; search filters accurately; seats increase. | API Integration (Supertest) |
| `TC-EVENT-002` | Create or update event with duplicate `eventCode` | `EVENT-002`, `EVENT-005`, `BR-001` | Rejected with clear error; DB unique constraint preserved. | API Integration (Supertest) |
| `TC-EVENT-003` | Create/update event with missing required fields | `EVENT-001`, `EVENT-002`, `EVENT-005` | Rejected with clear validation error. | Unit (Vitest) + API Integration |
| `TC-EVENT-004` | Create/update event with invalid ticket price (negative, NaN, or invalid format) | `EVENT-001`, `EVENT-002` | Rejected with clear validation error. | Unit (Vitest) + API Integration |
| `TC-EVENT-005` | Create/update event with invalid date/time format | `EVENT-001`, `EVENT-002` | Rejected with clear validation error. | Unit (Vitest) + API Integration |
| `TC-EVENT-006` | Update, delete, or add seats to a non-existent event ID | `EVENT-005`, `EVENT-006`, `EVENT-007` | Rejected with not-found error (`404`). | API Integration (Supertest) |
| `TC-EVENT-007` | Update an event's date/time or ticket price when bookings already exist | `EVENT-005`, `BR-005`, `OQ-004`, `OQ-005` | Existing bookings retain original booking-time total price (`BR-005`). **[OPEN QUESTION]** Whether date/price update is allowed or affects cancellation (`OQ-004`, `OQ-005`). | API Integration (Supertest) |
| `TC-EVENT-008` | Delete an event that has existing bookings or has already started | `EVENT-006`, `OQ-003`, `OQ-007` | **[OPEN QUESTION]** Reject delete vs. cascade/soft-delete (`OQ-003`, `OQ-007`). | API Integration (Supertest) |
| `TC-EVENT-009` | Add invalid seat quantities (`0`, negative, fractional, non-numeric) or add seats after event start | `EVENT-007`, `OQ-006` | Invalid seat quantities rejected; seats unchanged. **[OPEN QUESTION]** Adding seats after event start (`OQ-006`). | Unit (Vitest) + API Integration |

### 2.3 Ticket Booking (`TC-BOOK`)

| Scenario ID | Scenario | Req / Rule | Expected Result | Test Level |
| :--- | :--- | :--- | :--- | :--- |
| `TC-BOOK-001` | Authenticated user books valid ticket count for upcoming event | `BOOK-001`, `BOOK-005`, `BOOK-006`, `BOOK-007`, `BR-005` | Booking persisted (`confirmed`, timestamp, `price × tickets`), available seats decreased by `tickets`. | API Integration (Supertest) |
| `TC-BOOK-002` | Booking with `0` tickets | `BOOK-002`, `BR-002` | Rejected with clear error; seats unchanged. | Unit (Vitest) + API Integration |
| `TC-BOOK-003` | Booking with negative ticket quantity (e.g., `-2`) | `BOOK-002`, `BR-002` | Rejected with clear error; seats unchanged. | Unit (Vitest) + API Integration |
| `TC-BOOK-004` | Booking with fractional ticket quantity (e.g., `1.5`) | `BOOK-002`, `BR-002` | Rejected with clear error; seats unchanged. | Unit (Vitest) + API Integration |
| `TC-BOOK-005` | Booking more tickets than seats available | `BOOK-003`, `BR-003` | Rejected with clear error; seats unchanged. | API Integration (Supertest) |
| `TC-BOOK-006` | Booking an event whose date and time have already passed | `BOOK-004`, `BR-004` | Rejected with clear error; no booking created; seats unchanged. | Unit (Vitest) + API Integration |
| `TC-BOOK-007` | Booking a sold-out event (`0` seats available) | `BOOK-003`, `BR-003` | Rejected with clear error; seats remain `0`. | API Integration (Supertest) |
| `TC-BOOK-008` | Simultaneous concurrent bookings competing for last available seats | `BOOK-003`, `BR-003`, `SAFE-001` | Only requests fitting within remaining seats succeed; total booked ≤ initial seats; seats never go negative. | API Integration (Supertest + PostgreSQL) |
| `TC-BOOK-009` | Booking with non-existent or malformed event ID | `BOOK-001` | Rejected with clear not-found/validation error. | API Integration (Supertest) |
| `TC-BOOK-010` | Booking while unauthenticated | `AUTH-006`, `BOOK-001` | Rejected with `401` unauthorized. | API Integration (Supertest) |

### 2.4 Booking History & Cancellation (`TC-CANCEL`)

| Scenario ID | Scenario | Req / Rule | Expected Result | Test Level |
| :--- | :--- | :--- | :--- | :--- |
| `TC-CANCEL-001` | User views own bookings (`GET /api/bookings/me`) and cancels eligible booking before event start | `CANCEL-001`, `CANCEL-002`, `CANCEL-005`, `BR-008` | Booking status becomes `cancelled`; record preserved in history; event seats restored by exact ticket count. | API Integration (Supertest) |
| `TC-CANCEL-002` | User attempts to cancel another user's booking | `CANCEL-003`, `BR-006` | Rejected with forbidden error (`403`); booking remains `confirmed`; seats unchanged. | API Integration (Supertest) |
| `TC-CANCEL-003` | User attempts to cancel an already cancelled booking | `CANCEL-005`, `BR-009` | Rejected with clear error; seats not restored a second time. | API Integration (Supertest) |
| `TC-CANCEL-004` | User attempts to cancel at or after event start time | `CANCEL-004`, `BR-007` | Rejected with clear error; booking remains `confirmed`; seats unchanged. | Unit (Vitest) + API Integration |
| `TC-CANCEL-005` | User attempts to cancel a non-existent booking ID | `CANCEL-002` | Rejected with not-found error (`404`). | API Integration (Supertest) |
| `TC-CANCEL-006` | Verify exact seat restoration across multiple book/cancel sequences | `CANCEL-005`, `BR-008` | Available seats always equal `total_capacity - sum(confirmed_tickets)`. | API Integration (Supertest) |
| `TC-CANCEL-007` | Concurrent duplicate cancellation requests for the same booking | `CANCEL-005`, `BR-009`, `OQ-008`, `SAFE-001` | At most one cancellation succeeds; seats restored exactly once. **[OPEN QUESTION]** Exact status code for losing concurrent request (`OQ-008`). | API Integration (Supertest + PostgreSQL) |

### 2.5 Frontend (`TC-UI`)

| Scenario ID | Scenario | Req / Rule | Expected Result | Test Level |
| :--- | :--- | :--- | :--- | :--- |
| `TC-UI-001` | Registration, login, event dashboard, search/filter, booking, My Bookings, cancellation end-to-end journey | `UI-001..007` | User completes full flow seamlessly against live API & PostgreSQL. | E2E (Playwright) |
| `TC-UI-002` | Admin creates, updates, adds seats to, and deletes events via Admin UI | `ADMIN-001..004` | Admin actions reflect immediately in events dashboard and DB. | E2E (Playwright) |
| `TC-UI-003` | Sold-out event displays disabled `"Book"` button | `UI-005` | `"Book"` button is disabled and cannot submit booking. | Unit/Component (Vitest) + E2E (Playwright) |
| `TC-UI-004` | Started/past event displays disabled `"Book"` button | `UI-005` | `"Book"` button is disabled and cannot submit booking. | Unit/Component (Vitest) + E2E (Playwright) |
| `TC-UI-005` | Authentication errors (bad login, expired token) shown clearly | `UI-001`, `UI-008` | Clear error banner/message displayed; user guided appropriately. | Unit/Component (Vitest) + E2E |
| `TC-UI-006` | Loading states shown during async API calls | `UI-008` | Loading indicator visible while fetching/submitting. | Unit/Component (Vitest) |
| `TC-UI-007` | Empty states shown when no upcoming events, no search matches, or no bookings exist | `UI-002`, `UI-003`, `UI-006`, `UI-008` | Informative empty-state message rendered. | Unit/Component (Vitest) |
| `TC-UI-008` | API failure states and client-side form validation errors | `UI-001`, `UI-004`, `UI-008` | Clear inline/banner error messages without crashing SPA. | Unit/Component (Vitest) + E2E |

---

## 3. Requirement-to-Test Traceability Matrix

| Requirement ID | Business Rule ID | User Scenario | Planned Test Scenario(s) | Primary Test Level |
| :--- | :--- | :--- | :--- | :--- |
| `AUTH-001` | — | User registers account | `TC-AUTH-001`, `TC-AUTH-002`, `TC-AUTH-004` | Supertest + Vitest |
| `AUTH-002` | — | User logs in | `TC-AUTH-001`, `TC-AUTH-003`, `TC-AUTH-004` | Supertest + Vitest |
| `AUTH-003` | — | JWT secures protected routes | `TC-AUTH-001`, `TC-AUTH-005` | Supertest |
| `AUTH-004` | `BR-010` | User vs Admin role distinction | `TC-AUTH-006`, `TC-AUTH-007` | Supertest |
| `AUTH-005` | `BR-010` | Admin-only endpoints reject normal users | `TC-AUTH-006` | Supertest |
| `AUTH-006` | — | Unauthenticated/invalid token rejected | `TC-AUTH-005`, `TC-BOOK-010` | Supertest |
| `EVENT-001` | `BR-001` | Event stores all required fields | `TC-EVENT-001`, `TC-EVENT-003`, `TC-EVENT-004`, `TC-EVENT-005` | Vitest + Supertest |
| `EVENT-002` | `BR-001`, `BR-010` | Admin creates event | `TC-EVENT-001`, `TC-EVENT-002`, `TC-AUTH-006` | Supertest |
| `EVENT-003` | `BR-011` | List upcoming events | `TC-EVENT-001` | Supertest |
| `EVENT-004` | `BR-011` | Search & filter events | `TC-EVENT-001` | Supertest |
| `EVENT-005` | `BR-001`, `BR-005`, `BR-010` | Admin updates event | `TC-EVENT-001`, `TC-EVENT-002`, `TC-EVENT-006`, `TC-EVENT-007` | Supertest |
| `EVENT-006` | `BR-010` | Admin deletes event | `TC-EVENT-001`, `TC-EVENT-006`, `TC-EVENT-008` | Supertest |
| `EVENT-007` | `BR-010` | Admin adds seats | `TC-EVENT-001`, `TC-EVENT-006`, `TC-EVENT-009` | Vitest + Supertest |
| `BOOK-001` | `BR-002..005` | User books tickets | `TC-BOOK-001`, `TC-BOOK-009`, `TC-BOOK-010` | Supertest |
| `BOOK-002` | `BR-002` | Ticket quantity validation | `TC-BOOK-002`, `TC-BOOK-003`, `TC-BOOK-004` | Vitest + Supertest |
| `BOOK-003` | `BR-003` | Seat availability & concurrency check | `TC-BOOK-005`, `TC-BOOK-007`, `TC-BOOK-008` | Supertest (PostgreSQL) |
| `BOOK-004` | `BR-004` | Past event booking blocked | `TC-BOOK-006` | Vitest + Supertest |
| `BOOK-005` | `BR-003` | Available seats decrease | `TC-BOOK-001`, `TC-BOOK-008` | Supertest |
| `BOOK-006` | `BR-005` | Total price snapshot stored | `TC-BOOK-001`, `TC-EVENT-007` | Vitest + Supertest |
| `BOOK-007` | `BR-005` | Booking persisted with status & timestamp | `TC-BOOK-001`, `TC-CANCEL-001` | Supertest |
| `CANCEL-001` | `BR-005` | User views own bookings | `TC-CANCEL-001` | Supertest |
| `CANCEL-002` | `BR-006..009` | User cancels booking | `TC-CANCEL-001`, `TC-CANCEL-005` | Supertest |
| `CANCEL-003` | `BR-006` | Only owner can cancel | `TC-CANCEL-002` | Supertest |
| `CANCEL-004` | `BR-007` | Cancel only before event starts | `TC-CANCEL-004` | Vitest + Supertest |
| `CANCEL-005` | `BR-008`, `BR-009` | Status `cancelled`, seats restored, no double cancel | `TC-CANCEL-001`, `TC-CANCEL-003`, `TC-CANCEL-006`, `TC-CANCEL-007` | Supertest (PostgreSQL) |
| `UI-001` | — | Register & login forms | `TC-UI-001`, `TC-UI-005`, `TC-UI-008` | Vitest + Playwright |
| `UI-002` | `BR-011` | Upcoming events dashboard | `TC-UI-001`, `TC-UI-007` | Vitest + Playwright |
| `UI-003` | — | Search & filter UI | `TC-UI-001`, `TC-UI-007` | Playwright |
| `UI-004` | `BR-002`, `BR-003` | Book button & ticket selector | `TC-UI-001`, `TC-UI-008` | Playwright |
| `UI-005` | `BR-003`, `BR-004` | Disabled Book button when sold out/started | `TC-UI-003`, `TC-UI-004` | Vitest + Playwright |
| `UI-006` | — | My Bookings page | `TC-UI-001`, `TC-UI-007` | Vitest + Playwright |
| `UI-007` | `BR-006..009` | Cancel button on eligible bookings | `TC-UI-001` | Playwright |
| `UI-008` | — | Responsive, loading, error, validation UX | `TC-UI-005`, `TC-UI-006`, `TC-UI-007`, `TC-UI-008` | Vitest + Playwright |
| `ADMIN-001` | `BR-001`, `BR-010` | Admin create event UI | `TC-UI-002` | Playwright |
| `ADMIN-002` | `BR-001`, `BR-010` | Admin update event UI | `TC-UI-002` | Playwright |
| `ADMIN-003` | `BR-010` | Admin delete event UI | `TC-UI-002` | Playwright |
| `ADMIN-004` | `BR-010` | Admin add seats UI | `TC-UI-002` | Playwright |

---

## 4. Test-Level Recommendations (Avoiding Duplication)

- **Vitest (Unit Tests):** Pure domain/validation logic (ticket quantity rules, date/time boundary checks, price calculation, search query parsing, JWT/password helpers) and isolated React component states (disabled buttons, loading/empty/error states).
- **Supertest (API Integration Tests against real PostgreSQL):** All 11 REST endpoints, HTTP status codes, JWT/RBAC middleware, PostgreSQL unique/FK/check constraints, transactional seat decrement/restoration, and concurrent booking/cancellation race conditions.
- **Playwright (End-to-End Tests):** Critical full-stack user & admin journeys in a real browser against live frontend + backend + PostgreSQL (register → login → search → book → My Bookings → cancel; admin create → update → add seats → delete).

---

## 5. Coverage Gaps & Ambiguities Identified

1. **Requirements without test coverage:** None — all 37 explicit functional requirements (`AUTH-001..006`, `EVENT-001..007`, `BOOK-001..007`, `CANCEL-001..005`, `UI-001..008`, `ADMIN-001..004`) and all 11 business rules (`BR-001..011`) map to at least one planned test scenario.
2. **Test scenarios without a clear requirement:** None — every planned scenario traces directly to a requirement, business rule, or explicit safeguard (`SAFE-001`).
3. **Ambiguous requirements blocking final expected-outcome assertions:**
   - `TC-AUTH-007` depends on `OQ-001` & `OQ-011` (admin provisioning & registration role handling).
   - `TC-EVENT-001` / `EVENT-003` / `EVENT-004` auth assertions depend on `OQ-002` (public vs. protected event listing/search).
   - `TC-EVENT-007` depends on `OQ-004` & `OQ-005` (updating date/time or price on events with existing bookings).
   - `TC-EVENT-008` depends on `OQ-003` & `OQ-007` (deleting events with existing bookings or started events).
   - `TC-EVENT-009` depends on `OQ-006` (adding seats after event start).
   - `TC-CANCEL-007` depends on `OQ-008` (exact HTTP status code on concurrent duplicate cancel).
   - `TC-BOOK-006` & `TC-CANCEL-004` boundary comparisons depend on `OQ-009` (timezone standard).

---

## 6. Prompt 6 Implementation & Verification Status

- **Verified (`apps/api/tests/unit/auth.test.ts`, `events.test.ts`, `bookings.test.ts` & `apps/api/tests/integration/auth.test.ts`, `events.test.ts`, `bookings.test.ts`):**
  - `AUTH-001`–`AUTH-006`, `BR-010`
  - `EVENT-001`–`EVENT-007`, `BR-001`, `BR-011`
  - `BOOK-001`–`BOOK-007`, `CANCEL-001`–`CANCEL-005`, `BR-002`–`BR-009`, `SAFE-001`
- **Deferred to Prompt 8+ (Frontend & E2E):** `UI-001`–`UI-008`, `ADMIN-001`–`ADMIN-004`.

---

## 7. Prompt 8 Frontend Component Verification Status

- **Verified (`apps/web/tests/unit/api-client.test.ts`, `apps/web/tests/components/*.test.tsx`):**
  - `UI-001` (Register & Login): `LoginPage.tsx`, `RegisterPage.tsx` → `auth-pages.test.tsx`
  - `UI-002` (Upcoming Events Dashboard): `EventsPage.tsx`, `EventCard.tsx` → `event-discovery.test.tsx`
  - `UI-003` (Search & Filter): `EventSearchBar.tsx`, `EventsPage.tsx` → `event-search.test.tsx`
  - `UI-004` & `UI-005` (Book interaction & sold-out/started disabled states): `EventCard.tsx`, `EventDetailPage.tsx` → `event-discovery.test.tsx`, `event-details.test.tsx`, `event-booking.test.tsx`
  - `UI-006` & `UI-007` (My Bookings & Cancel): `MyBookingsPage.tsx` → `my-bookings.test.tsx`
  - `UI-008` (Loading/empty/error/a11y/mobile nav): `AppLayout.tsx`, `Alert.tsx`, `Spinner.tsx`, `ErrorBoundary.tsx` → `foundation.test.tsx`, `accessibility-and-app.test.tsx`
  - `ADMIN-001`–`ADMIN-004` (Admin CRUD & Add Seats): `AdminEventsPage.tsx`, `AdminEventRow.tsx`, `AdminRoute.tsx` → `protected-routes.test.tsx`, `admin-events.test.tsx`
- **Deferred to Prompt 9:** Playwright full-stack browser E2E journeys and live viewport responsiveness verification.

---

## 8. Prompt 9 Full-Stack Playwright E2E Verification Status

- **`e2e/tests/auth-and-discovery.spec.ts`:** Registration validation, duplicate email, login/logout, session reload persistence, upcoming events filtering, combined search, empty results, and reset (`AUTH-001`–`003`, `EVENT-003`–`004`, `UI-001`–`003`).
- **`e2e/tests/booking-cancellation-security.spec.ts`:** Admin CRUD & add-seats, non-admin UI & API `403` rejection, full booking + My Bookings + cancellation + DB seat restoration, cross-user `403` cancel isolation, and two-browser concurrent final-seat race (`AUTH-005`, `EVENT-002`/`005`/`006`/`007`, `BOOK-001`–`007`, `CANCEL-001`–`005`, `ADMIN-001`–`004`).
- **`e2e/tests/responsive-and-visual-qa.spec.ts`:** Zero horizontal overflow at Mobile (`375×812`), Tablet (`768×1024`), and Desktop (`1440×900`), mobile nav drawer, and screenshots in `screenshots/`.
