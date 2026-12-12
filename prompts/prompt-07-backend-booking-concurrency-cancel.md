# PROMPT 7 — BACKEND TICKET BOOKING, CONCURRENCY, HISTORY & CANCELLATION

## ROLE
Act as a senior backend engineer completing the booking lifecycle of the Incubyte Event Ticket Booking System. Follow strict RED → GREEN → REFACTOR TDD, preserve the existing architecture, and prioritize transactional correctness.

## PROJECT CONTEXT
- Workspace: `D:\Shreyansh PC\Incubyte`
- Repository: `https://github.com/shreyanshsharma-1210/Event-Ticket-Booking-Incubyte.git`
- Branch: `main`
- Backend: Node.js, TypeScript, Express
- Database: Supabase PostgreSQL via `pg`
- Existing architecture: layered modular backend
- Testing: Vitest, Supertest, live Supabase integration tests
- Latest verified remote commit: `a9d1c685006bcfe592254bbdec22c373b0d4d296`

## EXECUTION RULES
1. Verify the previous Prompt 6 delivery before changing anything:
   - Confirm branch `main`.
   - Verify the latest commit against `origin/main`.
   - Confirm a clean working tree.
   - Inspect existing auth, middleware, event modules, database utilities, migrations, and tests.
   - Read the relevant requirements, business rules, API documentation, database design, architecture decisions, and test strategy.
2. Reuse existing services, validation conventions, error handling, PostgreSQL pool, and transaction utilities.
3. Do not rewrite or restructure completed modules unnecessarily.
4. Follow RED → GREEN → REFACTOR. Add failing tests before implementing each major behavior.
5. Use parameterized SQL exclusively.
6. Never bypass authentication or ownership checks.
7. Never compromise transaction safety to make tests pass.
8. Preserve all published Git history. Never force-push or amend published commits.
9. Include `Co-authored-by: Google Antigravity` in every new commit.
10. Run validation before committing and pushing.
11. Stop after this prompt. Do not start frontend work or Prompt 8.

## PHASE 1 — BOOKING CREATION

Implement:

### POST `/api/events/:id/book`

Authenticated users only.

Request should accept the requested ticket quantity according to the existing API conventions.

Validate:
- Event ID is valid.
- Ticket quantity is an integer.
- Ticket quantity is at least 1.
- Event exists.
- Event has not started.
- Sufficient seats are available.

### Critical transaction requirements

The complete booking operation must be atomic.

Within a single PostgreSQL transaction:

1. Lock the relevant event row using an appropriate row-level locking strategy such as `SELECT ... FOR UPDATE`.
2. Verify that the event exists and has not started.
3. Verify that enough seats remain.
4. Read the current ticket price.
5. Calculate the total price using a safe decimal/money representation. Do not use floating-point arithmetic for financial calculations.
6. Decrement available seats.
7. Insert the booking with:
   - User ID
   - Event ID
   - Ticket quantity
   - Unit price at booking time
   - Total price at booking time
   - Booking timestamp
   - `confirmed` status
8. Commit only when all operations succeed.
9. Roll back the complete transaction if any operation fails.

Prevent overselling when multiple users attempt to book the final available seats simultaneously.

The database must never end up with:
- Negative available seats.
- A booking without its corresponding seat deduction.
- A seat deduction without a corresponding booking.
- A booking with an incorrect price snapshot.

Return a clear response containing booking details and the confirmed status.

Use suitable HTTP statuses and consistent error codes for insufficient seats, invalid quantity, missing event, and already-started event.

## PHASE 2 — BOOKING HISTORY

Implement:

### GET `/api/bookings/me`

Authenticated users only.

Requirements:
- Return bookings belonging exclusively to the authenticated user.
- Never accept a user ID from the client as the authority for ownership.
- Include relevant event details.
- Include ticket quantity, unit price snapshot, total price snapshot, booking timestamp, and booking status.
- Include cancelled bookings so users retain their booking history.
- Use consistent ordering, preferably newest booking first.
- Handle users with no bookings.
- Avoid exposing password hashes or unrelated user information.

Use parameterized SQL and appropriate joins.

## PHASE 3 — BOOKING CANCELLATION

Implement:

### POST `/api/bookings/:id/cancel`

Authenticated booking owner only.

Business rules:
- Only the owner can cancel a booking.
- Only a confirmed booking can be cancelled.
- Cancellation is allowed only before the associated event starts.
- A cancelled booking cannot be cancelled again.
- Cancellation must restore the exact number of seats originally booked.
- Booking history must remain preserved.
- The booking must be marked `cancelled`; never delete it.

### Critical transaction requirements

Perform cancellation atomically within a single PostgreSQL transaction.

1. Lock the booking row.
2. Verify the booking exists.
3. Verify the authenticated user owns it.
4. Verify its status is `confirmed`.
5. Lock/read the associated event as required for consistent validation.
6. Verify the event has not started.
7. Mark the booking as `cancelled` and set `cancelled_at`.
8. Restore the booked quantity to the event's available seats.
9. Commit both changes together.
10. Roll back everything if any step fails.

Handle simultaneous cancellation attempts safely. Only one request may successfully cancel a booking and restore its seats.

Use the documented `OQ-008` policy for repeated or concurrent cancellation attempts. Return a clear conflict response for an already-cancelled booking.

Do not allow users to cancel another user's booking, even if they know its ID.

## PHASE 4 — CONCURRENCY AND DATA INTEGRITY

This phase must demonstrate actual database-level correctness, not just mocked service behavior.

Review existing constraints and migrations. Add a new migration only if genuinely required.

Test:
- Two users attempting to book the final available seats.
- Concurrent requests whose combined ticket quantities exceed availability.
- Two simultaneous requests cancelling the same booking.
- Booking creation while an administrator changes event details.
- Correct price snapshots when an event price changes after a booking.
- Correct seat restoration after cancellation.
- Rollback when booking insertion fails after a seat update.
- Rollback when seat restoration fails during cancellation.

Use the existing PostgreSQL transaction and isolation approach. Avoid unnecessary serializable isolation if row-level locking already provides the required correctness.

Do not simulate concurrency using sequential requests. Where feasible, use genuinely overlapping requests/connections against the isolated Supabase integration-test schema.

Ensure every transaction releases its client even when an error occurs.

## PHASE 5 — TEST-DRIVEN VALIDATION

Create failing tests before implementation.

### Booking creation tests
- Authenticated user successfully books tickets.
- Unauthenticated request is rejected.
- Missing event returns not found.
- Invalid ticket quantity is rejected.
- Zero and negative quantities are rejected.
- Fractional quantities are rejected.
- Insufficient seats are rejected.
- Past or started events cannot be booked.
- Available seats decrease by the correct quantity.
- Booking is stored with the correct user and event.
- Unit price and total price snapshots are correct.
- Database rollback preserves seats if booking insertion fails.

### Booking history tests
- User receives their own bookings.
- User cannot access another user's bookings.
- Cancelled bookings remain visible.
- Correct event details and price snapshots are returned.
- Empty booking history returns a valid empty result.

### Cancellation tests
- Owner successfully cancels a confirmed booking.
- Another user cannot cancel the booking.
- Unauthenticated request is rejected.
- Missing booking returns not found.
- Already-cancelled booking returns the documented conflict response.
- Booking cannot be cancelled after event start.
- Cancellation restores exactly the booked seat quantity.
- Booking status and cancellation timestamp are updated.
- Failed cancellation rolls back both booking and seat changes.
- Concurrent cancellation restores seats exactly once.

### Concurrency tests
- Competing bookings cannot oversell.
- The number of successful bookings never exceeds available capacity.
- Available seats never become negative.
- Concurrent cancellations cannot restore seats twice.
- Booking records and seat counts remain consistent after concurrent operations.

Use real isolated database integration tests for transaction and concurrency behavior. Mocked unit tests alone are insufficient evidence for these guarantees.

## PHASE 6 — DOCUMENTATION AND TRACEABILITY

Update:
- `docs/api-documentation.md`
- `docs/database-design.md` if necessary
- `docs/architecture-decisions.md`
- `docs/open-questions.md`
- `docs/requirements-traceability.md`
- `docs/test-strategy.md`
- `README.md` where necessary

Document:
- Booking request and response formats.
- Booking history response format.
- Cancellation behavior.
- Transaction and row-locking strategy.
- Concurrency guarantees.
- Price snapshot behavior.
- Relevant HTTP status codes and error codes.
- Any adopted resolution for `OQ-008`.

Ensure the three booking endpoints are mapped to their corresponding assessment requirements and business rules.

## PHASE 7 — FULL VALIDATION

Run and report the exact results of:

- `npm run test:api:unit`
- `npm run test:api:integration`
- `npm run test:web`
- `npm run typecheck`
- `npm run build`
- `npm run lint`
- `npm run format:check`

Integration tests must run only against the approved isolated test schema/database.

Do not run destructive test operations against the Supabase `public` schema.

Report:
- Number of test files.
- Passed, failed, and skipped tests.
- Whether concurrency tests used real PostgreSQL connections.
- Any unavailable or unverified tests.

A successful command with zero test files must not be described as meaningful test coverage.

## PHASE 8 — COMMIT AND PUSH

Before committing:
1. Review the complete Git diff.
2. Check for secrets and accidental files.
3. Verify transaction rollback paths.
4. Verify ownership and authorization checks.
5. Verify requirements traceability.
6. Run the complete validation suite.

Create meaningful RED, GREEN, and REFACTOR commits.

Every commit must include:

`Co-authored-by: Google Antigravity`

Push to `origin/main`, then verify the remote branch points to the latest commit and the working tree is clean.

## FINAL REPORT

Provide:
1. Previous branch and commit verification.
2. Implemented booking, history, and cancellation endpoints.
3. Transaction design and locking strategy.
4. Evidence of concurrent booking and cancellation tests.
5. Price snapshot and seat restoration verification.
6. RED → GREEN → REFACTOR commit history.
7. Exact results of all validation commands.
8. Files created or modified.
9. Commit hashes and messages.
10. Remote push and clean working-tree verification.
11. Remaining blockers or limitations.

**STOP after completing Prompt 7. Do not begin Prompt 8, frontend implementation, or full-stack integration. Wait for review.**
