# Open Questions & Design Decisions

**Authoritative Source:** `Event Ticket Booking System Incubyte Assessment.pdf`  
**Policy:** No unresolved product or behavioral question is decided silently. Items below require review and approval before Prompt 2 (Architecture Design) or implementation locks them in.

---

## Decision Classification Legend

- **Explicit Assessment Requirement:** Directly mandated by the PDF.
- **Engineering Safeguard:** Recommended practice for security, concurrency, or data integrity.
- **Product / Design Decision:** Behavioral choice not specified by the PDF; requires developer/user approval.

---

## 1. Open Questions Inventory

### `OQ-001` — How should the first Admin account be provisioned?
- **Category:** Product / Design Decision (with Security Safeguard implications)
- **Why it matters:** Four endpoints (`POST /api/events`, `PUT /api/events/:id`, `DELETE /api/events/:id`, `POST /api/events/:id/add-seats`) are Admin-only, yet the PDF does not specify how an admin account is created initially.
- **Affected Requirements:** `AUTH-004`, `AUTH-005`, `BR-010`, `ADMIN-001..004`
- **Possible Approaches:**
  1. **Database seed / CLI script:** Seed a default admin via an idempotent seed script or environment-configured bootstrap credentials on startup.
  2. **Secret-key / invite-gated registration:** Allow admin role during registration only if a valid `ADMIN_SECRET` is supplied.
  3. **Direct DB promotion:** Register normally and promote via SQL/CLI script.
- **User Confirmation Required:** **Yes**

---

### `OQ-002` — Are `GET /api/events` and `GET /api/events/search` publicly accessible or authenticated?
- **Category:** Ambiguous Assessment Requirement / Product Decision
- **Why it matters:** On PDF page 1, `GET /api/events` and `GET /api/events/search` are listed under the heading `Events (Protected)`, whereas PDF page 2 describes the frontend as *"A dashboard or homepage to display all upcoming events"* and *"Functionality to search and filter events"* without stating whether a visitor must log in first just to browse events.
- **Affected Requirements:** `AUTH-006`, `EVENT-003`, `EVENT-004`, `UI-002`, `UI-003`
- **Possible Approaches:**
  1. **Strictly Protected (literal PDF p.1):** Require a valid JWT on `GET /api/events` and `GET /api/events/search`; unauthenticated users see login/register first.
  2. **Public Read / Protected Write:** Allow unauthenticated `GET /api/events` and `GET /api/events/search` for homepage browsing, while requiring JWT for booking/history/admin endpoints.
- **User Confirmation Required:** **Yes** (conflicts between literal PDF section heading vs. typical homepage UX)

---

### `OQ-003` — What happens when an Admin deletes an event that already has bookings?
- **Category:** Product / Design Decision (with Data Integrity Safeguard implications)
- **Why it matters:** Deleting an event with existing `confirmed` or `cancelled` bookings affects foreign keys (`bookings.event_id`) and `GET /api/bookings/me` booking history.
- **Affected Requirements:** `EVENT-006`, `BOOK-007`, `CANCEL-001`, `ADMIN-003`, `SAFE-002`
- **Possible Approaches:**
  1. **Reject deletion (`409 Conflict`):** Disallow deleting an event if any bookings (or any active `confirmed` bookings) exist.
  2. **Soft delete (`deleted_at`):** Mark the event as deleted/hidden from upcoming listings while preserving historical booking records.
  3. **Cascade delete:** Delete the event and its booking records (risks losing user booking history).
- **User Confirmation Required:** **Yes**

---

### `OQ-004` — What happens when an event's date/time changes after bookings exist?
- **Category:** Product / Design Decision
- **Why it matters:** Moving an event's start time earlier could immediately lock out users who expected to cancel before the original time; moving a past event to the future re-enables booking/cancellation.
- **Affected Requirements:** `EVENT-005`, `BOOK-004`, `CANCEL-004`, `BR-004`, `BR-007`
- **Possible Approaches:**
  1. **Allow update; evaluate booking/cancellation against the updated event date/time.**
  2. **Disallow moving an event's date/time to the past, or restrict date changes when confirmed bookings exist.**
- **User Confirmation Required:** **Yes**

---

### `OQ-005` — What happens when an event's ticket price changes after bookings exist?
- **Category:** Explicit Rule + Product / Design Decision
- **Why it matters:** `BR-005` explicitly requires existing bookings to retain `ticket price at the time of booking × number of tickets`. However, the PDF does not state whether admins are *allowed* to edit price on events with existing bookings (affecting future bookings only).
- **Affected Requirements:** `EVENT-005`, `BOOK-006`, `BR-005`
- **Possible Approaches:**
  1. **Allow price update for future bookings:** Existing bookings remain untouched at their snapshotted `total_price`; new bookings use the new price.
  2. **Lock price once bookings exist:** Reject price edits after the first booking is made.
- **User Confirmation Required:** **Yes**

---

### `OQ-006` — Can seats be added to an event after it has started?
- **Category:** Product / Design Decision
- **Why it matters:** Adding seats to a past/started event has no practical booking value since `BR-004` forbids booking past events, and could mask operational mistakes.
- **Affected Requirements:** `EVENT-007`, `BOOK-004`, `ADMIN-004`
- **Possible Approaches:**
  1. **Reject `add-seats` for past/started events** with a clear validation error.
  2. **Allow `add-seats` regardless of event start time** (only checking `seats > 0` integer).
- **User Confirmation Required:** **Yes**

---

### `OQ-007` — Can an event be deleted after it has started?
- **Category:** Product / Design Decision
- **Why it matters:** Past events may have historical bookings (`CANCEL-001`) that users still view in `"My Bookings"`.
- **Affected Requirements:** `EVENT-006`, `CANCEL-001`, `ADMIN-003`
- **Possible Approaches:**
  1. **Allow deletion** (if no bookings exist, or via soft delete per `OQ-003`).
  2. **Reject deletion** of started/past events to preserve historical auditability.
- **User Confirmation Required:** **Yes**

---

### `OQ-008` — What happens when a booking is cancelled concurrently?
- **Category:** Engineering Safeguard + API Behavior Decision
- **Why it matters:** Two simultaneous `POST /api/bookings/:id/cancel` requests for the same booking must never restore seats twice (`BR-008`, `BR-009`). Row-level locking / atomic conditional update (`WHERE status = 'confirmed'`) prevents double restoration, but the HTTP response for the second concurrent request must be defined.
- **Affected Requirements:** `CANCEL-002`, `CANCEL-005`, `BR-008`, `BR-009`, `SAFE-001`
- **Possible Approaches:**
  1. **First request succeeds (`200 OK`); second request receives `409 Conflict` / `400 Bad Request`** (*"Booking is already cancelled"*) — aligns strictly with `BR-009` (*"A booking cannot be cancelled twice"*).
  2. **Idempotent `200 OK`** without restoring seats again (conflicts with testing `BR-009` as a rejected double-cancellation).
- **User Confirmation Required:** **Yes** (Option 1 recommended for `BR-009` alignment)

---

### `OQ-009` — What timezone governs event start and cancellation eligibility?
- **Category:** Engineering Safeguard / Product Decision
- **Why it matters:** Past-event booking (`BR-004`), upcoming event listing (`BR-011`), and pre-start cancellation (`BR-007`) compare `event.dateTime` against current time. Server/DB/client timezone mismatches can cause off-by-hours bugs.
- **Affected Requirements:** `EVENT-001`, `EVENT-003`, `BOOK-004`, `CANCEL-004`, `UI-002`, `UI-005`, `SAFE-007`
- **Possible Approaches:**
  1. **UTC everywhere in backend & PostgreSQL (`TIMESTAMPTZ` / ISO-8601 UTC):** Frontend displays in user's local timezone and converts inputs to ISO-8601 UTC.
  2. **Fixed single timezone** (fragile if client/server/CI run in different timezones).
- **User Confirmation Required:** **Yes** (Option 1 strongly recommended)

---

### `OQ-010` — What should happen if an operation violates multiple validation rules simultaneously?
- **Category:** Product / API Design Decision
- **Why it matters:** Example: an unauthenticated user tries to book `0` tickets for a past event, or an authenticated user tries to book `-1` tickets for a past/sold-out event. Deterministic error precedence makes API behavior and tests predictable.
- **Affected Requirements:** `AUTH-005`, `AUTH-006`, `BOOK-002`, `BOOK-003`, `BOOK-004`, `SAFE-004`
- **Possible Approaches:**
  1. **Layered precedence:** Auth (`401`) → Role/Ownership (`403`) → Resource existence (`404`) → Input validation (`400`) → Business state rules like past-event/sold-out (`400`/`409`), returning either the first failing layer or aggregated field errors for schema validation.
  2. **Collect all input + business errors** into an array when authenticated and resource exists.
- **User Confirmation Required:** **Yes**

---

### `OQ-011` — How is user role represented and protected during `POST /api/auth/register`?
- **Category:** Security Safeguard / Product Decision
- **Why it matters:** The PDF mentions `POST /api/auth/register` and Admin-only endpoints, but does not specify user fields (e.g., `name`, `email`, `password`) or whether `role` can be passed in registration.
- **Affected Requirements:** `AUTH-001`, `AUTH-004`, `AUTH-005`
- **Possible Approaches:**
  1. **Always assign `user` (customer) role on public registration** and ignore/reject any client-supplied `role` field.
  2. **Allow role selection** only under explicit bootstrap/admin rules (see `OQ-001`).
- **User Confirmation Required:** **Yes**

---

### `OQ-012` — What matching semantics apply to `GET /api/events/search`?
- **Category:** Product / Design Decision
- **Why it matters:** The PDF requires searching by `name`, `venue`, `category`, `date range`, or `price range`, but does not specify: case sensitivity, partial vs. exact match, inclusive vs. exclusive range bounds, whether multiple filters combine with `AND`, and whether past events are excluded from search results.
- **Affected Requirements:** `EVENT-004`, `BR-011`, `UI-003`
- **Possible Approaches:**
  1. **Case-insensitive substring match** (`ILIKE`) for `name` and `venue`; case-insensitive exact match for `category`; **inclusive** bounds for date range and price range; **AND** combination across provided parameters; **upcoming events only** by default.
  2. **Include past events** in search results unless filtered out.
- **User Confirmation Required:** **Yes**

---

## 2. Summary of Decisions Requiring Approval Before Prompt 2

| Question ID | Topic | Blocking for |
| :--- | :--- | :--- |
| `OQ-001`, `OQ-011` | Admin provisioning & registration role protection | Auth design & seed strategy |
| `OQ-002` | Public vs. authenticated `GET /api/events` & `/search` | Auth middleware & frontend routing |
| `OQ-003`, `OQ-004`, `OQ-005`, `OQ-006`, `OQ-007` | Event mutation/deletion rules with bookings or past dates | DB foreign keys & service rules |
| `OQ-008`, `OQ-009`, `OQ-010`, `OQ-012` | Concurrency cancel status, UTC timezone, error precedence, search semantics | API contracts & test assertions |

---

## 3. Provisional Adoption Status (Prompt 6)

To implement Prompt 6 without blocking on unconfirmed choices, the recommended provisional options from `docs/architecture-decisions.md` were applied:
- `OQ-001` / `OQ-011`: Public `/api/auth/register` always creates `role = 'user'`; admin provisioned idempotently via `npm run seed:admin --workspace=@event-booking/api`.
- `OQ-002`: `GET /api/events` and `GET /api/events/search` require JWT (`authenticate`) per PDF p.1 (*"Events (Protected)"*).
- `OQ-003` / `OQ-006`: `DELETE /api/events/:id` returns `409` when bookings exist (`ON DELETE RESTRICT`); `POST /api/events/:id/add-seats` rejects started/past events (`400`).
- `OQ-009` / `OQ-010` / `OQ-012`: UTC timestamps (`TIMESTAMPTZ` / ISO-8601), layered error precedence (`401 → 403 → 404 → 400 → 409`), and `AND`-combined case-insensitive search filters over upcoming events.
- `OQ-008` (Prompt 7): Concurrent or repeated `POST /api/bookings/:id/cancel` returns `409 Conflict` (`BOOKING_ALREADY_CANCELLED`) while locking `bookings` then `events` (`SELECT ... FOR UPDATE`) so seats are restored at most once.
