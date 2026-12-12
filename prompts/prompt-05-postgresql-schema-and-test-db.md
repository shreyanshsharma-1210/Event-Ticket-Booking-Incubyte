# PROMPT 5 — POSTGRESQL SCHEMA & TEST DATABASE INFRASTRUCTURE

## ROLE

Act as a Senior Backend Engineer and PostgreSQL Database Architect.

Continue the Incubyte Event Ticket Booking System in the existing workspace:

`D:\Shreyansh PC\Incubyte`

GitHub repository:

`https://github.com/shreyanshsharma-1210/Event-Ticket-Booking-Incubyte.git`

Branch: `main`

Use the assessment PDF and existing project documentation as the source of truth.

The objective is to establish a reliable, persistent PostgreSQL database and repeatable database testing infrastructure.

Do not implement application features in this milestone.

---

## STAGE 1 — VERIFY AND FINALIZE PROMPT 4

Before making changes:

1. Inspect Git status and current branch.
2. Verify that the previous milestone commits exist locally and remotely.
3. Confirm Prompt 4 commit:

   `51c14aff99219fc48ae90c4d0454c8e915d52c60`

4. Verify `origin/main` points to the expected latest commit.
5. Inspect the actual commit message and AI attribution.
6. Preserve all published history.
7. Do not amend, rewrite, squash or force-push previous commits.
8. If the previous milestone is not synchronized, resolve that safely before proceeding.

For new AI-assisted commits, use:

`Co-authored-by: Google Antigravity`

Do not invent an email address.

---

## STAGE 2 — REVIEW THE DATABASE REQUIREMENTS

Read these documents:

- `docs/requirements.md`
- `docs/requirements-traceability.md`
- `docs/open-questions.md`
- `docs/architecture.md`
- `docs/api-documentation.md`
- `docs/architecture-decisions.md`
- `docs/tdd-development-plan.md`
- `docs/test-strategy.md`
- `docs/risk-register.md`
- Root and backend package configuration.

Review the original assessment PDF as well.

Use the documented PostgreSQL architecture.

### Important unresolved decisions

The 12 open questions remain subject to explicit approval.

In particular:

- Admin provisioning.
- Public versus protected event listing and search.
- Event deletion when bookings exist.
- Event date and price changes after bookings.
- Adding seats after an event starts.
- UTC handling.
- Concurrent cancellation behavior.
- Search filter combination and validation precedence.

Do not silently mark these questions as approved.

For the database, use conservative integrity constraints consistent with the architecture. Clearly distinguish database-level safeguards from business/API behavior that still requires approval.

If a decision genuinely prevents safe schema implementation, document the blocker rather than inventing an answer.

---

## STAGE 3 — DATABASE DESIGN AND MIGRATIONS

Use PostgreSQL 16, consistent with the existing environment.

Use the `pg` Node.js driver and a migration approach appropriate for the existing TypeScript project. Prefer a maintained, lightweight migration tool such as `node-pg-migrate` if compatible with the current workspace.

Create version-controlled, reproducible SQL migrations.

Implement the three documented tables.

### 1. users

Fields:

- `id`: UUID primary key.
- `name`: required.
- `email`: required and unique.
- `password_hash`: required.
- `role`: user or admin.
- `created_at`.
- `updated_at`.

Requirements:

- Enforce email uniqueness at database level.
- Enforce valid roles.
- Never store plaintext passwords.
- Use appropriate timestamp types.
- Define sensible defaults where appropriate.

### 2. events

Fields:

- `id`: UUID primary key.
- `event_code`: required and unique.
- `name`: required.
- `venue`: required.
- `category`: required.
- `event_date`: timestamp with time zone.
- `ticket_price`: NUMERIC(10,2).
- `seats_available`: integer.
- `created_at`.
- `updated_at`.

Requirements:

- Unique event code.
- Non-negative ticket price.
- Non-negative seats available.
- Appropriate NOT NULL and CHECK constraints.
- Correct timestamp handling.

### 3. bookings

Fields:

- `id`: UUID primary key.
- `user_id`: foreign key to users.
- `event_id`: foreign key to events.
- `tickets`: integer.
- `unit_price_at_booking`: NUMERIC(10,2).
- `total_price`: NUMERIC(10,2).
- `status`: confirmed or cancelled.
- `booked_at`.
- `cancelled_at`.

Requirements:

- Valid foreign keys.
- Tickets must be at least one.
- Valid booking statuses.
- Non-negative price snapshots.
- Preserve the booking-time unit price and total price.
- Suitable timestamp handling.
- Appropriate indexes for user booking history and event booking lookups.

Do not use floating-point database types for money.

Do not add speculative tables or complex abstractions without a documented requirement.

### Referential integrity

Design foreign keys carefully.

The architecture currently proposes preventing deletion of events with existing bookings using restrictive referential integrity.

Treat this as a provisional integrity design until the corresponding open question is approved. Document the resulting database behavior and do not claim the business/API deletion policy is finalized.

---

## STAGE 4 — TEST-FIRST DATABASE IMPLEMENTATION

Follow strict:

RED → GREEN → REFACTOR.

Do not create migrations first and tests afterward.

### RED

Write database integration tests first for:

1. Database connection.
2. Successful migration execution.
3. Migration idempotency or safe repeated migration invocation.
4. Required tables and columns.
5. UUID primary keys.
6. Unique user emails.
7. Unique event codes.
8. Valid user roles.
9. Non-negative ticket prices.
10. Non-negative seats.
11. Positive booking ticket count.
12. Valid booking statuses.
13. Booking foreign-key integrity.
14. Booking price snapshots.
15. Required timestamp behavior.
16. Relevant indexes and constraints.
17. Referential integrity behavior.

Run the tests and confirm that the expected tests fail before implementation.

Do not create artificial failing tests that do not represent actual requirements.

### GREEN

Implement the minimum database schema and migration infrastructure necessary to pass the tests.

### REFACTOR

Improve migration organization, naming, test setup and database connection lifecycle without changing behavior.

Run the complete database integration suite again.

Maintain separate meaningful Git commits for the RED tests, GREEN implementation and REFACTOR where practical.

---

## STAGE 5 — DATABASE CONNECTION INFRASTRUCTURE

Create a reusable backend database connection module.

Requirements:

- Use the `pg` connection pool.
- Read the database URL from environment variables.
- Never hardcode credentials.
- Configure reasonable connection pool settings.
- Handle connection errors safely.
- Provide a clean pool shutdown mechanism.
- Avoid opening unnecessary connections during imports.
- Keep configuration separate from business logic.

Prepare the infrastructure for later transactions and row-level locking.

Do not implement booking or cancellation transactions yet.

### Environment configuration

Use the existing `.env.example`.

Add or update documented variables as needed:

- `DATABASE_URL`
- `DATABASE_URL_TEST`

Create or update `.env.example` with placeholders only.

Never commit `.env`.

Never print actual database passwords, tokens or secrets in execution reports.

Do not ask the user to paste passwords into ChatGPT.

If local PostgreSQL authentication requires a password, guide the user to configure it locally without exposing the secret in logs or Git.

Do not reset, drop or modify an existing unrelated database.

---

## STAGE 6 — TEST DATABASE ISOLATION

Create a dedicated test database setup.

Requirements:

1. The integration tests must use a real PostgreSQL database.
2. The test database must be separate from development and production databases.
3. Test configuration must fail safely if the configured database is not clearly identified as a test database.
4. Provide deterministic database setup and cleanup.
5. Prevent integration test files from running in parallel when they share a database.
6. Allow intentional concurrency tests within an individual test case.
7. Ensure cleanup cannot accidentally truncate or drop development data.
8. Ensure migrations run before database integration tests.
9. Ensure connection pools close after test completion.

Add reusable test helpers only where necessary.

Do not use an in-memory database or mock PostgreSQL behavior.

Do not run destructive cleanup commands against a database unless its test-only identity has been verified.

---

## STAGE 7 — DOCUMENTATION

Create or update:

1. `docs/database-design.md`
   - Entity descriptions.
   - Relationships.
   - Constraints.
   - Indexes.
   - Timestamp and money representation.
   - Referential integrity decisions.
   - Relevant provisional decisions.

2. `docs/database-setup.md`
   - PostgreSQL setup.
   - Local configuration.
   - Environment variables.
   - Migration commands.
   - Rollback instructions.
   - Test database creation.
   - Test execution.
   - Troubleshooting.

3. `docs/architecture-decisions.md`, only if a database decision genuinely needs documenting. Preserve existing decisions and their history.

Do not modify the completed requirements or planning documents unnecessarily.

---

## STAGE 8 — VALIDATION

Run and report the actual results of:

- Database connectivity check.
- Migration up.
- Migration status.
- Migration rollback and reapplication where safe.
- Database integration tests.
- Constraint tests.
- Foreign-key tests.
- Backend typecheck.
- Backend lint.
- Formatting check.
- Existing project tests.
- Full project build.

Verify that:

- The schema matches the documented design.
- Migrations are reproducible.
- No secrets are tracked.
- Test cleanup cannot affect a non-test database.
- No application feature was implemented prematurely.

Do not claim that a test passed if it was skipped or not executed.

---

## STAGE 9 — GIT COMMIT AND PUSH

Before committing:

1. Inspect `git status`.
2. Review the complete diff.
3. Verify that Prompt 1–4 documents and previous source files were not unintentionally changed.
4. Check that `.env` and credentials are not tracked.
5. Verify migrations and tests are included.
6. Confirm validation results.

Use descriptive commits following the TDD process.

Suggested commit messages:

- `test: Add PostgreSQL schema and migration tests`
- `feat: Add PostgreSQL schema and migration infrastructure`
- `refactor: Improve database and test infrastructure`

Include the agreed AI co-author trailer on each AI-assisted commit:

`Co-authored-by: Google Antigravity`

Push all completed commits to `origin/main`.

Verify the remote branch points to the final Prompt 5 commit.

Do not force-push.

---

## STAGE 10 — FINAL REPORT

Report:

1. Previous milestone verification.
2. PostgreSQL environment status.
3. Database schema and relationships.
4. Migration files created.
5. Database connection infrastructure.
6. Test database isolation strategy.
7. RED → GREEN → REFACTOR evidence.
8. Test results and actual counts.
9. Build, typecheck, lint and formatting results.
10. Documentation created or updated.
11. Git commits and hashes.
12. AI attribution verification.
13. GitHub push verification.
14. Outstanding open questions.
15. Any blockers or deferred work.

Stop after the report and wait for review.

---

## STRICT SCOPE RESTRICTIONS

This milestone is exclusively database schema and testing infrastructure.

DO NOT:

- Implement authentication.
- Implement JWT handling.
- Implement user registration or login.
- Implement event CRUD.
- Implement event search.
- Implement booking services.
- Implement seat reservation logic.
- Implement cancellation logic.
- Implement admin APIs.
- Build frontend pages.
- Seed fake application data.
- Skip RED → GREEN → REFACTOR.
- Resolve outstanding business questions without approval.
- Modify previously completed planning documents without a genuine need.
- Commit credentials.
- Begin Prompt 6.

The next milestone is:

**PROMPT 6 — Backend Authentication, RBAC, Event Management and Search.**

Complete Prompt 5, validate, commit and push it, then stop for review.
