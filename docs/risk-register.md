# Risk Register — Event Ticket Booking System

**Scope:** Technical, Security, Data Consistency, Testing, and Delivery Risks  
**Status:** Planning Milestone (Prompt 3)

---

## Risk Matrix

| Risk ID | Risk | Prob. | Impact | Severity | Prevention Strategy | Detection Strategy | Relevant Tests |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `RSK-001` | **Overselling seats** beyond event capacity | Medium | Critical | **Critical** | Transactional `SELECT ... FOR UPDATE` + `CHECK (seats_available >= 0)` | Integration & concurrency assertions on `seats_available` | `TC-BOOK-005`, `TC-BOOK-007`, `TC-BOOK-008` |
| `RSK-002` | **Race conditions** on last-seat booking or double cancellation | Medium | Critical | **Critical** | Row-level locking inside `BEGIN ... COMMIT` | Parallel `Promise.all` Supertest race tests | `TC-BOOK-008`, `TC-CANCEL-007` |
| `RSK-003` | **Database deadlocks** during concurrent book + cancel | Low | High | **Medium** | Single global lock order (`bookings` before `events` on cancel; single-event lock on book) | Parallel book+cancel stress tests + PG deadlock logs | `TC-BOOK-008`, `TC-CANCEL-007` |
| `RSK-004` | **Incorrect seat restoration** (double restore or lost seats on cancel) | Medium | Critical | **Critical** | Lock `bookings` row, require `status === 'confirmed'`, atomic `status = 'cancelled'` + `seats_available += tickets` | Sequential & concurrent double-cancel assertions | `TC-CANCEL-003`, `TC-CANCEL-006`, `TC-CANCEL-007` |
| `RSK-005` | **Incorrect historical pricing** when event price changes later | Medium | High | **High** | Persist `unit_price_at_booking` and `total_price` on `bookings` at booking time; never join live `events.ticket_price` for historical totals | Update event price after booking and assert existing booking total is unchanged | `TC-BOOK-001`, `TC-EVENT-007` |
| `RSK-006` | **Authentication vulnerabilities** (weak passwords, leaked hashes, bad JWT handling) | Medium | Critical | **Critical** | `bcrypt` hashing, env-based `JWT_SECRET`, exclude `password_hash` from DTOs, strict JWT expiry/signature check | Auth negative tests + DTO shape assertions | `TC-AUTH-001`, `TC-AUTH-003`, `TC-AUTH-005` |
| `RSK-007` | **Authorization bypass** (non-admin event mutation, cancelling others' bookings, role escalation on register) | Medium | Critical | **Critical** | Backend `requireAdmin` middleware, `booking.user_id === req.user.id` check, lock register role to `'user'` | RBAC & cross-user ownership integration tests | `TC-AUTH-006`, `TC-AUTH-007`, `TC-CANCEL-002` |
| `RSK-008` | **Event deletion with existing bookings** corrupting history/FKs | Medium | High | **High** | Resolve `OQ-003` before Prompt 5; enforce `ON DELETE RESTRICT` (or soft delete) in PostgreSQL | Integration test deleting event with active/cancelled bookings | `TC-EVENT-008` |
| `RSK-009` | **Timezone errors** on past-event booking or cancellation deadline | Medium | High | **High** | Resolve `OQ-009`; use PostgreSQL `TIMESTAMPTZ` + UTC ISO-8601 everywhere in backend/API | Unit tests with fake timers + integration boundary tests | `TC-BOOK-006`, `TC-CANCEL-004` |
| `RSK-010` | **Flaky tests** (time races, async UI timing, E2E timeouts) | Medium | Medium | **Medium** | Use `vi.useFakeTimers()` in unit tests, deterministic relative offsets in DB tests, Playwright auto-waiting locators | Repeated clean runs in Prompt 15 | All Vitest & Playwright suites |
| `RSK-011` | **Test database contamination** across tests/files | Medium | High | **High** | Dedicated `DATABASE_URL_TEST`, `TRUNCATE ... CASCADE` in `beforeEach`, sequential integration file execution | Run full integration suite multiple times in any order | All Supertest suites |
| `RSK-012` | **Incomplete AI attribution** in Git commits | Low | High | **High** | Include `Co-authored-by: Google Antigravity` after two blank lines on every AI-assisted commit | Inspect `git log --format=%B` at each milestone | Git audit in Prompts 4–16 |
| `RSK-013` | **Missing or non-TDD Git history** | Low | Critical | **Critical** | Separate `test(...)` (RED), `feat(...)` (GREEN), and `refactor(...)` commits; push after each prompt | Inspect `git log --oneline` at each milestone | Git audit in Prompts 6–16 |
| `RSK-014` | **Incomplete submission deliverables** (`prompts/`, `README.md`, `My AI Usage`, screenshots, test report) | Low | Critical | **Critical** | Dedicated Prompt 16 checklist verifying raw `prompts/`, `README.md`, `test-reports/`, `screenshots/`, and `.bundle`/push | Pre-submission deliverable checklist | Prompt 16 verification |
