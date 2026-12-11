# Software Requirements Specification — Event Ticket Booking System

**Authoritative Source:** `Event Ticket Booking System Incubyte Assessment.pdf` (Pages 1–4)  
**Finalized Stack Context:** Prompt 0 Master Project Instructions (Node.js, TypeScript, Express.js, PostgreSQL, React, Tailwind CSS, Vitest, Supertest, Playwright)

---

## 1. Project Overview

The Event Ticket Booking System is a full-stack web application built for the Incubyte TDD Kata technical assessment. It enables users to register, authenticate, browse and search upcoming events, book tickets, view their booking history, and cancel eligible bookings, while enabling administrators to create, update, and delete events and add seats to existing events.

In addition to functional correctness, the assessment evaluates Test-Driven Development (`RED → GREEN → REFACTOR`), relational database persistence, clean coding practices (SOLID), Git commit discipline, and transparent AI-assisted engineering.

---

## 2. Scope and Objectives

### 2.1 In Scope (Explicit Assessment Requirements)
- RESTful backend API with persistent database storage (no in-memory database).
- Token-based user authentication (e.g., JWT) and role-based authorization (`User` vs. `Admin`).
- Event management (create, list upcoming, search/filter, update, delete, add seats).
- Ticket booking with seat availability validation, past-event prevention, price snapshot, and seat decrement.
- Personal booking history and eligible booking cancellation with seat restoration.
- Single-Page Application (SPA) frontend using HTML5, CSS3, Tailwind CSS, and React (with TypeScript per finalized stack).
- Automated test suite demonstrating TDD, Git history with AI co-authorship, `README.md` with `"My AI Usage"`, test report, screenshots, and unedited `prompts/` history.

### 2.2 Out of Scope / Deferred to Later Phases
- System architecture, database schema, and detailed API request/response contracts (deferred to Prompt 2).
- Payment gateway integration (not requested by the assessment PDF).
- Email/SMS notifications or ticket PDF generation (not requested by the assessment PDF).
- Deployment to cloud hosting (explicitly marked *"Optional, Brownie Points"* in the PDF).

---

## 3. Actors and Roles

| Actor | Description | Capabilities (per PDF) |
| :--- | :--- | :--- |
| **Unauthenticated Visitor** | User without a valid JWT token | Register (`POST /api/auth/register`), log in (`POST /api/auth/login`), view registration/login UI. *(Whether event browsing is public is an open question — see `OQ-002`.)* |
| **Authenticated User (Customer)** | Registered, logged-in standard user | View upcoming events, search/filter events, book tickets, view own bookings (`GET /api/bookings/me`), cancel own eligible bookings (`POST /api/bookings/:id/cancel`). |
| **Administrator (Admin)** | Privileged user with admin role | All standard user capabilities plus: create events, update events, delete events, add seats to existing events, and access Admin UI forms. *(Provisioning mechanism is an open question — see `OQ-001`.)* |

---

## 4. Functional Requirements

> **Classification Note:** Every requirement below is traced directly to the assessment PDF. Where an aspect is unspecified or ambiguous, it is cross-referenced to `docs/open-questions.md` rather than resolved silently.

### 4.1 Authentication and Users (`AUTH`)

| ID | Category | Description | Source | Mandatory |
| :--- | :--- | :--- | :--- | :--- |
| `AUTH-001` | Authentication | Users must be able to register an account via `POST /api/auth/register`. | PDF p.1 | Mandatory |
| `AUTH-002` | Authentication | Users must be able to log in via `POST /api/auth/login`. | PDF p.1 | Mandatory |
| `AUTH-003` | Authentication | The system must implement token-based authentication (e.g., JWT) to secure protected API endpoints. | PDF p.1 | Mandatory |
| `AUTH-004` | Identity & Roles | The system must distinguish between standard users and Admin users to enforce role-based access control. *(Role assignment/provisioning details: `OQ-001`, `OQ-011`.)* | PDF p.1–2 | Mandatory |
| `AUTH-005` | Authorization | Admin-only endpoints (`POST /api/events`, `PUT /api/events/:id`, `DELETE /api/events/:id`, `POST /api/events/:id/add-seats`) must reject non-admin users. | PDF p.1 | Mandatory |
| `AUTH-006` | Authorization | Protected endpoints must reject unauthenticated requests or requests with invalid/expired tokens. | PDF p.1 | Mandatory |

### 4.2 Event Management (`EVENT`)

| ID | Category | Description | Source | Mandatory |
| :--- | :--- | :--- | :--- | :--- |
| `EVENT-001` | Data Model | Each event must have a unique ID, event code, name, venue, category (e.g., concert, conference, sports, theatre), date and time, ticket price, and number of seats available. | PDF p.1 | Mandatory |
| `EVENT-002` | Create Event | Admin users must be able to create a new event via `POST /api/events`. | PDF p.1 | Mandatory |
| `EVENT-003` | List Events | Users must be able to retrieve a list of all upcoming events via `GET /api/events`. *(Auth requirement ambiguity: `OQ-002`.)* | PDF p.1 | Mandatory |
| `EVENT-004` | Search Events | Users must be able to search/filter events via `GET /api/events/search` by name, venue, category, date range, or price range. *(Matching semantics: `OQ-012`; auth ambiguity: `OQ-002`.)* | PDF p.1 | Mandatory |
| `EVENT-005` | Update Event | Admin users must be able to update an existing event's details via `PUT /api/events/:id`. *(Impact on existing bookings: `OQ-004`, `OQ-005`.)* | PDF p.1 | Mandatory |
| `EVENT-006` | Delete Event | Admin users must be able to delete an event via `DELETE /api/events/:id`. *(Behavior with existing bookings or past events: `OQ-003`, `OQ-007`.)* | PDF p.1 | Mandatory |
| `EVENT-007` | Seat Management | Admin users must be able to add seats to an existing event via `POST /api/events/:id/add-seats` (e.g., `{ "seats": 50 }`). *(Started event behavior: `OQ-006`.)* | PDF p.1 | Mandatory |

### 4.3 Ticket Booking (`BOOK`)

| ID | Category | Description | Source | Mandatory |
| :--- | :--- | :--- | :--- | :--- |
| `BOOK-001` | Book Tickets | Logged-in users must be able to book tickets for an event via `POST /api/events/:id/book` with a request body carrying ticket count (e.g., `{ "tickets": 2 }`). | PDF p.1 | Mandatory |
| `BOOK-002` | Quantity Validation | The system must validate that the requested ticket count is a whole number of at least 1. Invalid requests must be rejected with a clear error without changing available seats. | PDF p.2 | Mandatory |
| `BOOK-003` | Availability Check | The system must verify that requested tickets do not exceed seats available on the event. Requests exceeding availability must be rejected with a clear error without changing available seats. | PDF p.2 | Mandatory |
| `BOOK-004` | Past Event Guard | The system must reject booking attempts for events whose date and time have already passed. | PDF p.2 | Mandatory |
| `BOOK-005` | Seat Decrement | Upon successful booking, the event's available seats must decrease by the number of tickets booked. | PDF p.1 | Mandatory |
| `BOOK-006` | Price Calculation & Snapshot | The system must calculate total price as `ticket price at the time of booking × number of tickets` and store this snapshot on the booking record. | PDF p.2 | Mandatory |
| `BOOK-007` | Booking Persistence | Every successful booking must be persisted with: user, event, number of tickets, total price, date and time of booking, and status (`confirmed` or `cancelled`). | PDF p.2 | Mandatory |

### 4.4 Booking Management & Cancellation (`CANCEL`)

| ID | Category | Description | Source | Mandatory |
| :--- | :--- | :--- | :--- | :--- |
| `CANCEL-001` | Booking History | Logged-in users must be able to view their own bookings via `GET /api/bookings/me`. | PDF p.1 | Mandatory |
| `CANCEL-002` | Cancel Booking | Logged-in users must be able to cancel a booking via `POST /api/bookings/:id/cancel`. | PDF p.1 | Mandatory |
| `CANCEL-003` | Ownership Check | Only the user who made a booking may cancel it; attempts by any other user must be rejected. | PDF p.1–2 | Mandatory |
| `CANCEL-004` | Cancellation Deadline | A booking can only be cancelled before the event starts; attempts at or after event start must be rejected. *(Timezone rule: `OQ-009`.)* | PDF p.2 | Mandatory |
| `CANCEL-005` | State & Seat Restoration | Cancelling marks the booking status as `cancelled`, preserves the booking record, returns its tickets to the event's available seats, and prevents a booking from being cancelled twice. | PDF p.2 | Mandatory |

### 4.5 Frontend Application (`UI` & `ADMIN`)

| ID | Category | Description | Source | Mandatory |
| :--- | :--- | :--- | :--- | :--- |
| `UI-001` | Auth UI | The SPA must provide user registration and login forms. | PDF p.2 | Mandatory |
| `UI-002` | Events Dashboard | The SPA must provide a dashboard or homepage displaying all upcoming events. | PDF p.2 | Mandatory |
| `UI-003` | Search & Filter UI | The SPA must provide UI controls to search and filter events (by name, venue, category, date range, and price range). | PDF p.1–2 | Mandatory |
| `UI-004` | Booking Interaction | Each event must display a `"Book"` button that lets the user choose how many tickets to book. | PDF p.2 | Mandatory |
| `UI-005` | Disabled Book State | The `"Book"` button must be disabled if the event is sold out (`0` seats available) or has already started. | PDF p.2 | Mandatory |
| `UI-006` | My Bookings Page | The SPA must provide a `"My Bookings"` page listing the logged-in user's bookings. | PDF p.2 | Mandatory |
| `UI-007` | Cancel UI | Bookings on `"My Bookings"` that can still be cancelled must display a `"Cancel"` button. | PDF p.2 | Mandatory |
| `UI-008` | UX & Responsiveness | The SPA must be visually appealing, responsive, and provide a great user experience (with appropriate loading, validation, and error feedback). | PDF p.2 | Mandatory |
| `ADMIN-001` | Admin Create UI | Admin users must have UI/forms to add new events. | PDF p.2 | Mandatory |
| `ADMIN-002` | Admin Update UI | Admin users must have UI/forms to update existing events. | PDF p.2 | Mandatory |
| `ADMIN-003` | Admin Delete UI | Admin users must have UI controls to delete events. | PDF p.2 | Mandatory |
| `ADMIN-004` | Admin Add Seats UI | Admin users must have UI/forms to add seats to existing events. | PDF p.2 | Mandatory |

---

## 5. Business Rules

| Rule ID | Precise Rule Statement | Business Significance | Affected Operations | Key Negative Scenarios |
| :--- | :--- | :--- | :--- | :--- |
| `BR-001` | **Unique Event Code:** No two events may share the same event code. Creating or updating an event with an existing code must be rejected with a clear error. | Prevents ambiguity in event identification, reporting, and administration. | `EVENT-002`, `EVENT-005` | Creating with duplicate code; updating an event's code to match another event's code. |
| `BR-002` | **Whole-Number Ticket Count ≥ 1:** Ticket quantity must be an integer ≥ 1. Invalid quantities must be rejected with a clear error and must not alter available seats. | Prevents nonsensical bookings (0, negative, fractional, or non-numeric tickets). | `BOOK-001`, `BOOK-002` | `0`, `-1`, `1.5`, non-numeric/missing `tickets`. |
| `BR-003` | **Availability Bound:** Requested ticket count must not exceed the event's currently available seats. Exceeding requests must be rejected without altering available seats. | Prevents overselling event capacity. | `BOOK-001`, `BOOK-003`, `BOOK-005` | Booking more than available; booking a sold-out event (`0` seats); concurrent bookings competing for last seats. |
| `BR-004` | **No Past-Event Booking:** An event whose date and time have already passed cannot be booked. | Prevents users from purchasing tickets for events that have already occurred or started. | `BOOK-001`, `BOOK-004` | Booking an event in the past; booking an event whose start time has just passed. |
| `BR-005` | **Booking Record & Price Snapshot:** Every successful booking stores user, event, ticket count, total price (`ticket_price_at_booking × tickets`), booking timestamp, and status (`confirmed` or `cancelled`). | Ensures financial auditability even if the admin later updates the event's ticket price. | `BOOK-006`, `BOOK-007`, `EVENT-005` | Verifying historical booking retains original total price after event price changes. |
| `BR-006` | **Cancellation Ownership:** Only the user who created a booking can cancel it. | Protects users from unauthorized cancellation of their tickets by other users. | `CANCEL-002`, `CANCEL-003` | User B attempting to cancel User A's booking (even if User B is authenticated). |
| `BR-007` | **Cancellation Deadline:** A booking can only be cancelled before the event starts. | Prevents last-minute/post-event refunds after the event has begun. | `CANCEL-002`, `CANCEL-004` | Cancelling at or after the event's start date/time. |
| `BR-008` | **Seat Restoration on Cancel:** Successful cancellation marks the booking as `cancelled` and returns the booked ticket count to the event's available seats. | Frees inventory for other users while preserving booking history. | `CANCEL-002`, `CANCEL-005` | Verifying seats increase by exact booked quantity and booking remains visible in history as `cancelled`. |
| `BR-009` | **No Double Cancellation:** A booking already marked `cancelled` cannot be cancelled again. | Prevents inflating available seats by repeatedly cancelling the same booking. | `CANCEL-002`, `CANCEL-005` | Sequential double-cancel; concurrent duplicate cancel requests. |
| `BR-010` | **Admin-Only Event & Seat Administration:** Creating, updating, and deleting events, as well as adding seats, require Admin authorization. | Restricts catalog and inventory mutations to authorized administrators. | `EVENT-002`, `EVENT-005`, `EVENT-006`, `EVENT-007`, `ADMIN-001..004` | Standard user or unauthenticated caller invoking admin endpoints. |
| `BR-011` | **Upcoming Events Listing:** `GET /api/events` lists upcoming events (events that have not yet passed). | Keeps the primary discovery feed relevant to bookable future events. | `EVENT-003`, `UI-002` | Past events excluded from upcoming events list. |

---

## 6. API Requirements Inventory

> **Note:** Exact request/response JSON schemas, HTTP status code mappings, and pagination/validation formats will be finalized in Prompt 2 (Architecture & API Design). Paths and restrictions below are taken verbatim from PDF page 1.

| Endpoint | PDF Classification | Stated Auth / Role | Expected Behavior & Validation (per PDF) | Requirement IDs |
| :--- | :--- | :--- | :--- | :--- |
| `POST /api/auth/register` | Auth | Public | Register a new user account. Reject duplicate/invalid registration inputs. | `AUTH-001` |
| `POST /api/auth/login` | Auth | Public | Authenticate user credentials and issue token (e.g., JWT). Reject invalid/missing credentials. | `AUTH-002`, `AUTH-003` |
| `POST /api/events` | Events (Protected) | Authenticated + **Admin only** | Create a new event with unique ID, unique event code, name, venue, category, date/time, price, available seats. Reject duplicate event code (`BR-001`) and non-admin callers (`BR-010`). | `EVENT-001`, `EVENT-002`, `AUTH-005`, `BR-001`, `BR-010` |
| `GET /api/events` | Events (Protected) | Listed under *Events (Protected)* in PDF *(See `OQ-002`)* | Return list of all upcoming events (`BR-011`). | `EVENT-003`, `BR-011` |
| `GET /api/events/search` | Events (Protected) | Listed under *Events (Protected)* in PDF *(See `OQ-002`)* | Search/filter events by name, venue, category, date range, or price range. | `EVENT-004` |
| `PUT /api/events/:id` | Events (Protected) | Authenticated + **Admin only** | Update an event's details. Reject duplicate event code (`BR-001`), non-existent event, and non-admin callers (`BR-010`). | `EVENT-005`, `AUTH-005`, `BR-001`, `BR-010` |
| `DELETE /api/events/:id` | Events (Protected) | Authenticated + **Admin only** | Delete an event. Reject non-existent event and non-admin callers (`BR-010`). *(Existing bookings behavior: `OQ-003`.)* | `EVENT-006`, `AUTH-005`, `BR-010` |
| `POST /api/events/:id/book` | Bookings (Protected) | Authenticated User | Book `tickets` for event `:id`. Enforce `BR-002`, `BR-003`, `BR-004`, `BR-005`; create persistent booking with price snapshot (`BR-005` / `BOOK-006`, `BOOK-007`). | `BOOK-001..007`, `BR-002..005` |
| `POST /api/events/:id/add-seats` | Bookings (Protected) | Authenticated + **Admin only** | Add `seats` to event `:id` (e.g., `{ "seats": 50 }`). Reject invalid seat count and non-admin callers (`BR-010`). | `EVENT-007`, `AUTH-005`, `BR-010` |
| `GET /api/bookings/me` | Bookings (Protected) | Authenticated User | Return the logged-in user's bookings (including user, event, ticket count, total price, booking timestamp, status). | `CANCEL-001`, `BOOK-007` |
| `POST /api/bookings/:id/cancel` | Bookings (Protected) | Authenticated User (Owner only) | Cancel booking `:id`. Enforce ownership (`BR-006`), before-start deadline (`BR-007`), no double cancel (`BR-009`), and restore seats (`BR-008`). | `CANCEL-002..005`, `BR-006..009` |

---

## 7. Non-Functional Requirements & Engineering Safeguards

### 7.1 Explicit Assessment Non-Functional Requirements (from PDF)

| ID | Category | Explicit Requirement | Source |
| :--- | :--- | :--- | :--- |
| `NFR-001` | Database Persistence | Application must connect to a persistent database (PostgreSQL in our finalized stack); an in-memory database is not sufficient. | PDF p.1 |
| `NFR-002` | Frontend Stack | Frontend must be an SPA built with HTML5, CSS3, Tailwind CSS, and React (plus TypeScript per finalized stack). | PDF p.2 |
| `NFR-003` | TDD Process | Tests must be written before implementation with a clear `Red-Green-Refactor` pattern in commit history, especially for backend logic, aiming for high coverage with meaningful tests. | PDF p.2 |
| `NFR-004` | Clean Code | Code must be clean, readable, maintainable, follow SOLID principles, and use meaningful comments and clear naming conventions. | PDF p.2 |
| `NFR-005` | Git History | Frequent commits with clear, descriptive messages narrating the development journey; fresh repository dated after receiving assessment. | PDF p.3–4 |
| `NFR-006` | AI Co-authorship | Every AI-assisted commit must include two blank lines followed by the `Co-authored-by:` trailer at the end of the commit message. | PDF p.3 |
| `NFR-007` | AI Documentation | `README.md` must include a detailed `"My AI Usage"` section (tools used, how used, reflection on workflow impact). | PDF p.3 |
| `NFR-008` | Prompt Archive | `prompts/` at repo root must contain complete, unedited, unsummarized exports/copies of every AI session used on the assessment (redacting credentials/PII/local paths only). | PDF p.3–4 |
| `NFR-009` | Deliverables | Public Git repo (or verified `.bundle`), comprehensive `README.md` (overview, local setup, screenshots, `"My AI Usage"`), and a test report. | PDF p.3–4 |
| `NFR-010` | Security (Auth) | Protect endpoints with token-based authentication (e.g., JWT) and enforce Admin/ownership checks on backend. | PDF p.1–2 |
| `NFR-011` | Responsive UX | Frontend must be visually appealing, responsive, and provide a great user experience. | PDF p.2 |

### 7.2 Recommended Engineering Safeguards (Not Explicitly Detailed in PDF)
The following practices are engineering safeguards from our Master Project Instructions and standard production engineering — **not** explicit wording in the PDF:

| ID | Safeguard | Rationale |
| :--- | :--- | :--- |
| `SAFE-001` | **Transactional Locking / Atomic Updates** | Use PostgreSQL transactions and row-level locking (`SELECT ... FOR UPDATE` or atomic conditional updates) so concurrent bookings or duplicate cancellations cannot oversell seats or double-restore seats. |
| `SAFE-002` | **Relational Constraints** | Enforce foreign keys, `CHECK` constraints (e.g., `seats_available >= 0`, `tickets >= 1`), and `UNIQUE` constraints at the PostgreSQL level in addition to application validation. |
| `SAFE-003` | **Password Hashing** | Hash user passwords with a strong one-way algorithm (e.g., `bcrypt` / `argon2`) and never return password hashes in API responses. |
| `SAFE-004` | **Strict Input Validation & Sanitization** | Validate types, ranges, and formats at API boundaries and return consistent, non-leaking error responses. |
| `SAFE-005` | **Environment-Based Secrets** | Load JWT secrets and database credentials from environment variables, never hardcoded in source control. |
| `SAFE-006` | **Backend-First Authorization** | Treat frontend disabled buttons/admin UI hiding as UX only; always enforce authentication, role, and ownership on the backend. |
| `SAFE-007` | **Consistent UTC Timestamp Storage** | Store event and booking timestamps with timezone awareness (`TIMESTAMPTZ` / UTC) to prevent timezone drift on past-event and cancellation checks (pending `OQ-009`). |

---

## 8. Explicit Assessment Constraints & Submission Rules

1. **No In-Memory Database:** Real persistent PostgreSQL storage is mandatory.
2. **Fresh Repository:** First commit must be dated after receipt of the assessment; no reused or adapted kata repositories.
3. **No Plagiarism:** All code must be original or transparently AI-assisted.
4. **No Summarized/Edited Prompt History:** `prompts/` must preserve raw/unedited conversations; summarizing or editing history risks immediate rejection per PDF p.3.
5. **PDF Integrity:** `Event Ticket Booking System Incubyte Assessment.pdf` must remain unmodified and should not be committed unless explicitly desired (Prompt 1 Section 10 instructs: *"Do not commit the assessment PDF."*).
