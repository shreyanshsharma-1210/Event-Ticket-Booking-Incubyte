# PROMPT 6 — BACKEND AUTHENTICATION, RBAC, EVENT MANAGEMENT & SEARCH

## ROLE
Act as a senior backend engineer implementing a production-quality, assessment-compliant Event Ticket Booking System. Follow strict Test-Driven Development (RED → GREEN → REFACTOR), preserve the existing architecture, and maintain genuine Git history.

## PROJECT CONTEXT
- Workspace: `D:\Shreyansh PC\Incubyte`
- Repository: `https://github.com/shreyanshsharma-1210/Event-Ticket-Booking-Incubyte.git`
- Branch: `main`
- Backend: Node.js, TypeScript, Express
- Database: Supabase-managed PostgreSQL, accessed through `pg`
- Existing database migrations and isolated integration-test schema are implemented.
- Frontend: React, TypeScript, Vite, Tailwind CSS.
- Tests: Vitest and Supertest.
- Latest verified remote commit: `cf1db02253442003c55f56173a59d843cd814e32`

## EXECUTION RULES
1. Start by verifying the previous delivery:
   - Confirm the current branch is `main`.
   - Verify the latest commit and its relationship with `origin/main`.
   - Confirm the working tree is clean.
   - Inspect the existing implementation and Prompt 5 database changes.
   - Read `docs/requirements.md`, `docs/requirements-traceability.md`, `docs/architecture.md`, `docs/api-documentation.md`, `docs/architecture-decisions.md`, `docs/open-questions.md`, `docs/database-design.md`, and `docs/tdd-development-plan.md`.
2. Do not overwrite or unnecessarily restructure existing code.
3. Use the documented architectural decisions and recommended resolutions in `docs/open-questions.md` and `docs/architecture-decisions.md`. Record any adopted provisional decisions clearly. If a critical decision has no documented recommendation or the documents conflict, stop and ask rather than silently inventing a policy.
4. Implement through RED → GREEN → REFACTOR. Add failing tests first, implement the minimum correct solution, then refactor while keeping tests green.
5. Use meaningful, focused commits. Every implementation milestone must preserve the selected trailer:
   `Co-authored-by: Google Antigravity`
6. Never force-push, amend published commits, rewrite history, or commit secrets.
7. Run validation before committing and pushing.
8. Do not begin Prompt 7. Stop after completing this prompt and provide a detailed report.

## PHASE 1 — AUTHENTICATION

Implement:

### POST `/api/auth/register`
- Register a normal user.
- Validate name, email, and password.
- Normalize email consistently.
- Enforce unique email addresses.
- Hash passwords securely using the library and configuration selected by the architecture.
- Never store or return plaintext passwords or password hashes.
- Do not allow users to register themselves as administrators.
- Return a safe user representation and the appropriate authentication response.

### POST `/api/auth/login`
- Validate credentials.
- Verify the password against the stored hash.
- Issue a signed JWT using the project's documented configuration.
- Return a safe user representation and token.
- Handle invalid credentials without disclosing whether an email address exists.
- Enforce token expiration and verify tokens securely.

Follow the documented decisions for token secret configuration, expiration, password requirements, and response format. Never hardcode secrets.

## PHASE 2 — AUTHORIZATION AND ADMIN PROVISIONING

Implement reusable authentication and authorization middleware.

Requirements:
- Verify JWT signatures and expiration.
- Identify the authenticated user from trusted token claims.
- Enforce user/admin roles on protected endpoints.
- Return consistent `401 Unauthorized` and `403 Forbidden` responses.
- Do not trust role information supplied in request bodies or query parameters.
- Prevent registration-based privilege escalation.
- Implement the documented admin-provisioning approach. Do not create a publicly accessible admin-registration mechanism.
- Keep authorization checks in the backend; hiding frontend controls is not sufficient.

Test unauthorized, authenticated-user, and administrator access separately.

## PHASE 3 — EVENT MANAGEMENT

Implement the following endpoints.

### POST `/api/events`
Administrator only.

Create an event with:
- Unique event code
- Event name
- Venue
- Category
- Event date/time
- Ticket price
- Initial available seats

Validate all required fields and types. Reject invalid dates, negative prices, negative seat counts, malformed values, and duplicate event codes with clear errors.

### GET `/api/events`
Return upcoming events according to the documented public-access decision.

- Exclude events that have already started.
- Apply the documented UTC/date-time handling.
- Use consistent ordering.
- Return a predictable response structure.

### GET `/api/events/search`
Support the assessment's search and filtering requirements:
- Event name
- Venue
- Category
- Date
- Price

Implement the search semantics, partial/exact matching, date boundaries, and price behavior documented in the architecture decisions/open questions.

Requirements:
- Validate query parameters.
- Combine multiple filters correctly.
- Use parameterized SQL.
- Avoid SQL injection.
- Handle empty search criteria.
- Return only eligible upcoming events, consistent with the event-listing policy.
- Add pagination only if it is part of the documented API design.

### PUT `/api/events/:id`
Administrator only.

- Update supported event fields.
- Validate the event ID and request body.
- Reject duplicate event codes.
- Preserve database integrity.
- Follow documented rules for updating events that have existing bookings.
- Return a clear not-found response when appropriate.

### DELETE `/api/events/:id`
Administrator only.

- Follow the documented deletion policy for events with existing bookings.
- Respect foreign-key constraints and booking-history preservation.
- Do not silently cascade-delete booking history.
- Return clear success, conflict, and not-found responses.

### POST `/api/events/:id/add-seats`
Administrator only.

- Accept a valid positive integer seat quantity.
- Increase available seats by the requested quantity.
- Reject zero, negative, fractional, malformed, or missing quantities.
- Use an atomic database update.
- Return the updated event information.

## PHASE 4 — DATA ACCESS AND ERROR HANDLING

- Follow the existing layered architecture and naming conventions.
- Keep routes, controllers, services, validation, and database access appropriately separated.
- Use parameterized SQL exclusively.
- Reuse the existing PostgreSQL pool and transaction utilities.
- Avoid unnecessary database connections and ensure resources are released.
- Handle PostgreSQL unique-constraint violations and other expected database errors cleanly.
- Use consistent API error responses.
- Do not expose stack traces, database credentials, SQL internals, or sensitive information in production responses.
- Validate request bodies, route parameters, and query parameters.
- Ensure all authorization-sensitive operations are enforced server-side.

## PHASE 5 — TEST-DRIVEN VALIDATION

Write tests before implementation.

### Authentication tests
- Successful registration.
- Missing and invalid registration fields.
- Duplicate email registration.
- Password is hashed, not stored as plaintext.
- Password hash is never exposed in API responses.
- Successful login.
- Invalid email/password combination.
- JWT creation and verification.
- Expired or malformed token rejection.
- Normal users cannot register as administrators.

### Authorization tests
- Missing token returns 401.
- Invalid token returns 401.
- Normal user cannot access administrator endpoints.
- Administrator can access permitted endpoints.
- Client-supplied role cannot grant administrator privileges.

### Event tests
- Administrator creates an event.
- Normal user cannot create an event.
- Invalid event data is rejected.
- Duplicate event code is rejected.
- Upcoming-event listing excludes started events.
- Search works independently for each supported filter.
- Multiple filters combine correctly.
- Invalid filters are rejected.
- SQL-injection-style input is safely handled.
- Administrator updates an event.
- Normal user cannot update an event.
- Duplicate event code during update is rejected.
- Event deletion follows the documented booking-history policy.
- Administrator adds seats successfully.
- Invalid seat quantities are rejected.
- Normal user cannot add seats.
- Nonexistent event IDs return appropriate errors.

### Database and isolation tests
- Run destructive integration tests only against the approved isolated test database/schema.
- Preserve the existing `integration_test` isolation guard.
- Never run test cleanup, truncation, rollback, or destructive test operations against the production `public` schema.
- Do not alter existing production data.
- Include appropriate tests for database constraints and concurrent-safe seat additions.

### Test execution
Run and report:
- `npm run test:api:unit`
- `npm run test:api:integration`
- `npm run test:web`
- `npm run typecheck`
- `npm run build`
- `npm run lint`
- `npm run format:check`

Do not describe a test suite with zero test files as meaningful test coverage. Report skipped tests and unavailable test environments honestly.

## PHASE 6 — DOCUMENTATION

Update:
- `docs/api-documentation.md`
- `docs/architecture-decisions.md`
- `docs/open-questions.md`
- `docs/requirements-traceability.md`
- `README.md`, where necessary

Document:
- Authentication flow.
- JWT configuration through environment variables.
- Admin provisioning procedure.
- Authorization rules.
- Event creation, listing, searching, updating, deleting, and adding seats.
- Request and response examples.
- Validation and error behavior.
- Any provisional decisions adopted from the existing documentation.

Update `.env.example` with required variable names and safe placeholders only. Never commit actual credentials, JWT secrets, or Supabase connection strings.

## PHASE 7 — FINAL VALIDATION, COMMIT AND PUSH

Before committing:
1. Run all applicable tests and validation commands.
2. Review the complete Git diff.
3. Check for secrets, generated files, accidental changes, and unrelated modifications.
4. Verify requirements traceability for every endpoint implemented.
5. Confirm the application builds and the working tree contains only intended changes.

Create meaningful RED, GREEN, and REFACTOR commits where appropriate. Include the exact trailer:

`Co-authored-by: Google Antigravity`

Push the validated commits to `origin/main`.

Verify the remote branch points to the latest pushed commit using Git. Confirm the working tree is clean.

## FINAL REPORT

Provide:
1. Previous commit and branch verification.
2. Implemented endpoints and authentication/authorization behavior.
3. Admin provisioning approach and relevant architectural decisions.
4. Tests written and RED/GREEN/REFACTOR results.
5. Exact results of every validation command.
6. Files created or modified.
7. Commit hashes and messages.
8. Confirmation of successful remote push and clean working tree.
9. Any remaining blockers, limitations, or unresolved open questions.
10. Requirements that are intentionally deferred to Prompt 7.

**STOP after this report. Do not begin booking functionality, booking cancellation, booking history, frontend implementation, or Prompt 7. Wait for review.**
