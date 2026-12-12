# REST API Documentation — Event Ticket Booking System

**Authoritative Paths & Rules:** `Event Ticket Booking System Incubyte Assessment.pdf` (Page 1–2)  
**Conventions Note:** All endpoint paths and HTTP methods match the PDF verbatim. JSON envelope structure, status code nuances, and items referencing `OQ-001`–`OQ-012` are proposed design specifications awaiting final confirmation.

---

## 1. Global API Conventions

### 1.1 Authentication Header
Protected endpoints require:
```http
Authorization: Bearer <jwt_token>
```

> **Admin Provisioning (`OQ-001` Provisional):** Public `POST /api/auth/register` always assigns `role: "user"` (client-supplied roles are ignored). Administrators are provisioned via `npm run seed:admin --workspace=@event-booking/api` using `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` from `.env`.

### 1.2 Standard Error Response Envelope *(Proposed Design Choice)*
```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable description of the error."
  }
}
```

### 1.3 HTTP Status Code Conventions *(Proposed Design Choice)*
| Status | Meaning | Typical Cause |
| :--- | :--- | :--- |
| `200 OK` | Request succeeded | Login, list/search events, update event, add seats, list bookings, cancel booking |
| `201 Created` | Resource created | Register user, create event, create booking |
| `400 Bad Request` | Input validation or business-input error | Missing fields, invalid price/date, `tickets < 1`, fractional tickets, past event |
| `401 Unauthorized` | Missing, malformed, or expired JWT; bad login credentials | Unauthenticated request or invalid password |
| `403 Forbidden` | Authenticated but unauthorized | Non-admin on admin route; cancelling another user's booking |
| `404 Not Found` | Resource does not exist | Unknown event ID or booking ID |
| `409 Conflict` | State or uniqueness conflict | Duplicate email, duplicate `eventCode`, insufficient seats, already cancelled booking |

### 1.4 Timestamps
All date/time values use ISO-8601 UTC format (e.g., `2026-12-20T18:30:00.000Z`) *(provisional per `OQ-009`)*.

---

## 2. Authentication Endpoints

### 2.1 `POST /api/auth/register`
- **Purpose:** Register a new user account.
- **Auth / Role:** Public (no token required).
- **Requirements:** `AUTH-001`, `AUTH-004`, `OQ-011`.
- **Request Body:**
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "StrongPassword123!"
}
```
- **Validation Rules:** `name` non-empty string; `email` valid email format (stored lowercased); `password` non-empty string meeting minimum length (e.g., ≥ 8 chars). Role defaults to `"user"` *(provisional per `OQ-011`)*.
- **Success (`201 Created`):**
```json
{
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "Jane Doe",
    "email": "jane@example.com",
    "role": "user"
  }
}
```
- **Error Responses:** `400` (validation error), `409` (email already registered).

### 2.2 `POST /api/auth/login`
- **Purpose:** Authenticate an existing user and issue a JWT.
- **Auth / Role:** Public.
- **Requirements:** `AUTH-002`, `AUTH-003`.
- **Request Body:**
```json
{
  "email": "jane@example.com",
  "password": "StrongPassword123!"
}
```
- **Validation Rules:** `email` and `password` must be non-empty strings.
- **Success (`200 OK`):**
```json
{
  "token": "<jwt_token>",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "Jane Doe",
    "email": "jane@example.com",
    "role": "user"
  }
}
```
- **Error Responses:** `400` (missing fields), `401` (invalid email or password).

---

## 3. Event Endpoints

### 3.1 `POST /api/events`
- **Purpose:** Create a new event.
- **Auth / Role:** Authenticated + **Admin only** (`AUTH-005`, `BR-010`).
- **Requirements:** `EVENT-001`, `EVENT-002`, `BR-001`, `BR-010`.
- **Request Body:**
```json
{
  "eventCode": "CONF-2026-01",
  "name": "Tech Summit 2026",
  "venue": "Bengaluru Convention Center",
  "category": "conference",
  "eventDate": "2026-12-25T10:00:00.000Z",
  "ticketPrice": 49.99,
  "seatsAvailable": 200
}
```
- **Validation Rules:** All 7 fields required; `eventCode` unique (`BR-001`); `ticketPrice` numeric ≥ 0; `seatsAvailable` integer ≥ 0; `eventDate` valid ISO-8601 timestamp.
- **Success (`201 Created`):**
```json
{
  "event": {
    "id": "a1b2c3d4-0000-0000-0000-000000000001",
    "eventCode": "CONF-2026-01",
    "name": "Tech Summit 2026",
    "venue": "Bengaluru Convention Center",
    "category": "conference",
    "eventDate": "2026-12-25T10:00:00.000Z",
    "ticketPrice": 49.99,
    "seatsAvailable": 200
  }
}
```
- **Error Responses:** `400` (invalid input), `401` (unauthenticated), `403` (not admin), `409` (duplicate `eventCode`).

### 3.2 `GET /api/events`
- **Purpose:** List all upcoming events (`eventDate > NOW()`).
- **Auth / Role:** Listed under *Events (Protected)* in PDF (`AUTH-006`). *(Provisional: requires JWT unless `OQ-002` approves public browsing.)*
- **Requirements:** `EVENT-003`, `BR-011`, `OQ-002`.
- **Success (`200 OK`):**
```json
{
  "events": [
    {
      "id": "a1b2c3d4-0000-0000-0000-000000000001",
      "eventCode": "CONF-2026-01",
      "name": "Tech Summit 2026",
      "venue": "Bengaluru Convention Center",
      "category": "conference",
      "eventDate": "2026-12-25T10:00:00.000Z",
      "ticketPrice": 49.99,
      "seatsAvailable": 200
    }
  ]
}
```
- **Error Responses:** `401` (if protected per `OQ-002`).

### 3.3 `GET /api/events/search`
- **Purpose:** Search and filter events by `name`, `venue`, `category`, date range, or price range.
- **Auth / Role:** Listed under *Events (Protected)* in PDF *(pending `OQ-002`)*.
- **Requirements:** `EVENT-004`, `BR-011`, `OQ-002`, `OQ-012`.
- **Query Parameters:**
  - `name` (optional string, case-insensitive substring)
  - `venue` (optional string, case-insensitive substring)
  - `category` (optional string, case-insensitive exact)
  - `startDate` / `endDate` (optional ISO-8601 UTC date/time bounds, inclusive)
  - `minPrice` / `maxPrice` (optional numbers ≥ 0, inclusive)
  *(Matching semantics provisional per `OQ-012`.)*
- **Validation Rules:** Numeric bounds must be valid numbers ≥ 0 with `minPrice <= maxPrice`; date bounds must be valid ISO dates with `startDate <= endDate`.
- **Success (`200 OK`):** `{ "events": [ ... ] }`
- **Error Responses:** `400` (invalid filter range/format), `401` (if protected per `OQ-002`).

### 3.4 `PUT /api/events/:id`
- **Purpose:** Update an existing event's details.
- **Auth / Role:** Authenticated + **Admin only** (`AUTH-005`, `BR-010`).
- **Requirements:** `EVENT-005`, `BR-001`, `BR-005`, `BR-010`, `OQ-004`, `OQ-005`.
- **Request Body:** Updatable event fields (`eventCode`, `name`, `venue`, `category`, `eventDate`, `ticketPrice`, `seatsAvailable`).
- **Validation Rules:** `:id` valid UUID; `eventCode` must not collide with any *other* event (`BR-001`); valid price/date/seats.
- **Success (`200 OK`):** `{ "event": { ... } }`
- **Error Responses:** `400` (invalid input), `401`, `403`, `404` (event not found), `409` (duplicate `eventCode`).

### 3.5 `DELETE /api/events/:id`
- **Purpose:** Delete an event.
- **Auth / Role:** Authenticated + **Admin only** (`AUTH-005`, `BR-010`).
- **Requirements:** `EVENT-006`, `BR-010`, `OQ-003`, `OQ-007`.
- **Success (`200 OK`):** `{ "message": "Event deleted successfully." }`
- **Error Responses:** `400` (invalid ID), `401`, `403`, `404` (event not found), `409` (event has existing bookings — *provisional per `OQ-003`*).

---

## 4. Booking & Seat Management Endpoints

### 4.1 `POST /api/events/:id/book`
- **Purpose:** Book tickets for an upcoming event.
- **Auth / Role:** Authenticated User (`AUTH-006`).
- **Requirements:** `BOOK-001`–`BOOK-007`, `BR-002`–`BR-005`, `SAFE-001`.
- **Request Body:**
```json
{
  "tickets": 2
}
```
- **Validation & Business Rules:**
  - `tickets` must be a whole integer ≥ 1 (`BR-002`).
  - Event `:id` must exist (`404` otherwise).
  - Event `eventDate` must be in the future (`BR-004`).
  - Event `seatsAvailable >= tickets` inside locked transaction (`BR-003`).
  - Atomically decrements `seatsAvailable` and creates booking with `unitPriceAtBooking`, `totalPrice = unitPriceAtBooking * tickets`, `status = 'confirmed'`, `bookedAt` (`BR-005`).
- **Success (`201 Created`):**
```json
{
  "booking": {
    "id": "b9999999-0000-0000-0000-000000000001",
    "userId": "550e8400-e29b-41d4-a716-446655440000",
    "eventId": "a1b2c3d4-0000-0000-0000-000000000001",
    "tickets": 2,
    "unitPriceAtBooking": 49.99,
    "totalPrice": 99.98,
    "status": "confirmed",
    "bookedAt": "2026-12-12T10:00:00.000Z"
  }
}
```
- **Error Responses:** `400` (`tickets` invalid or `EVENT_ALREADY_STARTED`), `401`, `404` (`EVENT_NOT_FOUND`), `409` (`INSUFFICIENT_SEATS`).
- **Money & Locking Note:** Total price is computed in exact integer cents (`unit_price_at_booking * tickets`) inside a `SELECT ... FOR UPDATE` transaction on `events`.

### 4.2 `POST /api/events/:id/add-seats`
- **Purpose:** Add seats to an existing event.
- **Auth / Role:** Authenticated + **Admin only** (`AUTH-005`, `BR-010`).
- **Requirements:** `EVENT-007`, `BR-010`, `OQ-006`.
- **Request Body:**
```json
{
  "seats": 50
}
```
- **Validation Rules:** `seats` must be a whole integer ≥ 1. *(Behavior on past/started events pending `OQ-006`.)*
- **Success (`200 OK`):** `{ "event": { ... } }` (with updated `seatsAvailable`).
- **Error Responses:** `400` (invalid `seats`), `401`, `403`, `404` (event not found).

### 4.3 `GET /api/bookings/me`
- **Purpose:** Retrieve all bookings (confirmed and cancelled) for the logged-in user.
- **Auth / Role:** Authenticated User (`AUTH-006`).
- **Requirements:** `CANCEL-001`, `BOOK-007`, `BR-005`.
- **Success (`200 OK`):**
```json
{
  "bookings": [
    {
      "id": "b9999999-0000-0000-0000-000000000001",
      "userId": "550e8400-e29b-41d4-a716-446655440000",
      "eventId": "a1b2c3d4-0000-0000-0000-000000000001",
      "tickets": 2,
      "unitPriceAtBooking": 49.99,
      "totalPrice": 99.98,
      "status": "confirmed",
      "bookedAt": "2026-12-12T10:00:00.000Z",
      "cancelledAt": null,
      "event": {
        "eventCode": "CONF-2026-01",
        "name": "Tech Summit 2026",
        "venue": "Bengaluru Convention Center",
        "category": "conference",
        "eventDate": "2026-12-25T10:00:00.000Z"
      }
    }
  ]
}
```
- **Error Responses:** `401`.

### 4.4 `POST /api/bookings/:id/cancel`
- **Purpose:** Cancel an eligible booking and restore its tickets to the event's available seats.
- **Auth / Role:** Authenticated User (Booking Owner only — `BR-006`).
- **Requirements:** `CANCEL-002`–`CANCEL-005`, `BR-006`–`BR-009`, `OQ-008`, `SAFE-001`.
- **Request Body:** None required.
- **Validation & Business Rules:**
  - Booking `:id` must exist (`404`).
  - `booking.userId === req.user.id` (`403` otherwise — `BR-006`).
  - `booking.status === 'confirmed'` (`409` if already `'cancelled'` — `BR-009`, `OQ-008`).
  - Event `eventDate > NOW()` (`400` if event has started/passed — `BR-007`).
  - Atomically updates `status = 'cancelled'`, sets `cancelledAt`, and increments `events.seats_available` by `booking.tickets` (`BR-008`).
- **Success (`200 OK`):** `{ "booking": { ... } }`
- **Error Responses:** `400` (invalid ID or `EVENT_ALREADY_STARTED`), `401`, `403` (`NOT_BOOKING_OWNER`), `404` (`BOOKING_NOT_FOUND`), `409` (`BOOKING_ALREADY_CANCELLED` per `OQ-008`).
