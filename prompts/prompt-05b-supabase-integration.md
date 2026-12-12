# PROMPT 5 — SUPABASE INTEGRATION, MIGRATION VERIFICATION & LIVE DATABASE TESTING

## ROLE
Act as a senior backend and database engineer. Continue the existing Incubyte Event Ticket Booking System project.

We have decided to use **Supabase managed PostgreSQL instead of relying on local PostgreSQL or Docker**.

Supabase MCP has now been connected in the development environment.

Your task is to adapt and finish the existing Prompt 5 implementation. Do not restart the project, rewrite existing Git history, or create a new numbered milestone.

---

## PHASE 1 — VERIFY THE PREVIOUS DELIVERY

Before making changes:

1. Verify that commit `0d98116dad6a261b0731fb73d82932370a585c3e` exists on local `main` and `origin/main`.
2. Verify the working tree and branch status.
3. Inspect the existing:
   - `docs/database-design.md`
   - `docs/database-setup.md`
   - `docs/architecture.md`
   - `docs/architecture-decisions.md`
   - `docs/open-questions.md`
   - Database migrations, pool, helpers and tests.
4. Identify exactly what Prompt 5 has already implemented and what remains unverified.

Do not duplicate existing functionality.

## PHASE 2 — DISCOVER AND VERIFY SUPABASE MCP

Discover the connected Supabase MCP tools using the available tool discovery mechanism.

Determine:
- Whether the Supabase connection is authenticated.
- Which Supabase project is currently selected.
- The project reference and environment identity, if available.
- Whether database inspection and SQL execution are supported.
- Whether migration-related operations are supported.

Use read-only inspection first.

Inspect the existing database and determine whether the required tables or schema objects already exist.

Required tables:
- users
- events
- bookings

Do not assume the MCP connection is usable merely because it appears in the tool list.

### Safety requirements
- Never print database passwords, access tokens, service-role keys or other credentials.
- Never commit secrets.
- Never expose secrets in terminal output or logs.
- Never execute destructive SQL against an unidentified or production database.
- Do not reset, drop or overwrite an existing Supabase project.
- Do not create duplicate tables or migrations.
- If the selected project cannot be confidently identified, stop and report what is missing.

## PHASE 3 — ADAPT APPLICATION DATABASE CONNECTION

Retain the existing Node.js, TypeScript, Express and `pg` architecture.

Inspect and adapt:
- `apps/api/src/db/pool.ts`
- `apps/api/src/db/migrate.ts`
- `apps/api/tests/helpers/db.ts`
- API package scripts
- `.env.example`

Requirements:

1. The application must connect to Supabase PostgreSQL through `pg`.
2. Use environment-based connection configuration.
3. Support Supabase connection pooling where appropriate.
4. Configure SSL appropriately for the selected Supabase connection method.
5. Do not hardcode connection strings.
6. Preserve lazy pool initialization.
7. Preserve transaction handling and guaranteed client release.
8. Preserve the test database safety guard.
9. Ensure the application does not require Docker or a local PostgreSQL server.

Important: Supabase MCP credentials are not automatically available to the Node.js application. The backend must have its own `DATABASE_URL` configured locally.

Update `.env.example` with placeholder values only. Never place real credentials in it.

If local `.env` configuration is needed, explain how to obtain the appropriate Supabase connection string and configure it locally without asking the user to paste it into chat.

## PHASE 4 — TEST DATABASE ISOLATION

Do not run destructive integration tests against the development or production database.

Determine the safest supported strategy.

Preferred approach:
- A dedicated Supabase test project with its own PostgreSQL connection string.
- `DATABASE_URL_TEST` points exclusively to that project.
- Development and test environments remain isolated.

If only one Supabase project is available, do not silently use its main schema for destructive tests. Evaluate a safe isolated schema strategy and explain its limitations. Request approval before performing any destructive operation.

Preserve the existing test guard and improve it if necessary.

Test isolation must be enforceable, not just documented.

## PHASE 5 — MIGRATION VERIFICATION

Use the existing migration files and `node-pg-migrate`.

Verify the initial migration against the dedicated test database.

Required validation:
1. Migration runs successfully.
2. All three tables are created.
3. Primary keys and foreign keys are correct.
4. Unique constraints work.
5. CHECK constraints work.
6. Timestamp columns use appropriate PostgreSQL types.
7. Required indexes exist.
8. Foreign-key deletion restrictions behave as intended.
9. Migration rollback works in the disposable test environment.
10. Migration can be reapplied successfully.

Never run a destructive rollback against the development project.

Do not manually create schema objects through MCP as a substitute for the repository's migration system. The migration files must remain the source of truth.

If MCP SQL execution is needed for inspection or verification, use it safely and document the result.

## PHASE 6 — LIVE POSTGRESQL INTEGRATION TESTS

Run the existing database integration suite against the dedicated test database.

Verify:
- Schema creation.
- Required columns and data types.
- Primary-key constraints.
- Unique email and event-code constraints.
- Foreign-key constraints.
- CHECK constraints for ticket counts, seats, prices and booking statuses.
- Correct deletion restrictions.
- Migration up/down behavior.
- Database cleanup and test isolation.

Do not report skipped tests as passing.

If tests fail, investigate and fix the underlying issue. Preserve RED → GREEN → REFACTOR discipline.

Run integration tests against a real Supabase PostgreSQL database, not mocks.

## PHASE 7 — DOCUMENTATION

Update:
- `docs/database-design.md`
- `docs/database-setup.md`

Document:
- Supabase project setup.
- Required PostgreSQL configuration.
- Secure local environment configuration.
- Application connection architecture.
- Migration commands.
- Dedicated test database setup.
- Test execution commands.
- SSL and connection pooling considerations.
- Database safety rules.

Do not include credentials, project secrets or private connection strings.

Clearly distinguish verified functionality from functionality that still requires manual configuration.

## PHASE 8 — FINAL VALIDATION

Run and record the actual results of:

- `npm run test:api:unit`
- `npm run test:api:integration`
- `npm run test:web`
- `npm run typecheck`
- `npm run build`
- `npm run lint`
- `npm run format:check`

Verify the test count and ensure no relevant tests were silently skipped.

If the dedicated Supabase test environment is not available, report the blocker honestly. Do not claim live database verification.

## PHASE 9 — GIT DELIVERY

Once all achievable work is validated:

1. Review the complete Git diff.
2. Check for secrets and accidental environment files.
3. Preserve existing commits and published history.
4. Create meaningful commits for the Supabase adaptation and verification work.
5. Include the agreed trailer:

`Co-authored-by: Google Antigravity`

6. Push to `origin/main`.
7. Verify the remote commit hash.
8. Confirm the working tree is clean.

Do not force-push or rewrite history.

---

## FINAL REPORT

Return a structured report containing:

1. Previous commit verification.
2. Supabase MCP connection and project identification status.
3. Database connection configuration status.
4. Test database isolation strategy.
5. Migration up/down results.
6. Actual integration-test results, including passed, failed and skipped counts.
7. Unit, build, typecheck, lint and formatting results.
8. Files changed.
9. Git commits and remote push verification.
10. Remaining blockers or manual actions required.

If a required Supabase project or credential configuration is unavailable, stop at the relevant phase and tell me precisely what action is required.

**Do not start Prompt 6. Stop after reporting Prompt 5 results and wait for review.**
