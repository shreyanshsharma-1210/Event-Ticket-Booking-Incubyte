# Development Journal — Event Ticket Booking System

Supplementary interview-preparation journal documenting actual milestones, TDD cycles, architectural decisions, and verified commits.

---

## Milestone Progression

1. **Prompt 0 — Project Initialization:** Read all 4 pages of the assessment PDF, connected empty GitHub remote (`origin`), verified local Node.js/Git toolchain, and established strict one-prompt-at-a-time and `Co-authored-by: Google Antigravity` rules.
2. **Prompt 1 — Requirements Engineering (`10805cf`):** Extracted 37 functional requirements, 11 business rules (`BR-001`–`BR-011`), 41 test scenarios, and 12 open questions (`OQ-001`–`OQ-012`) into `docs/requirements.md`, `docs/requirements-traceability.md`, and `docs/open-questions.md`.
3. **Prompt 2 — System Architecture (`0c6bed5`):** Designed layered Express/TypeScript monolith, 3-table PostgreSQL schema with `unit_price_at_booking` + `total_price` snapshots, `SELECT ... FOR UPDATE` locking, and 11 REST API contracts (`docs/architecture.md`, `docs/api-documentation.md`, `docs/architecture-decisions.md`).
4. **Prompt 3 — TDD & Test Strategy (`3623e72`):** Defined 3-tier test pyramid (Vitest, Supertest + real PostgreSQL, Playwright), sequential integration file isolation, concurrency invariants (`seats_available >= 0`), and 14-item risk register.
5. **Prompt 4 — Monorepo & Tooling (`51c14af`):** Scaffolded npm workspaces (`apps/api`, `apps/web`, `e2e`), TypeScript, Vite, Tailwind CSS, Vitest, Supertest, Playwright, ESLint, Prettier, and `.env.example`.
6. **Prompt 5 — PostgreSQL & Supabase (`6589419` → `05ea71b` → `0d98116` → `e72c891` → `cf1db02`):**
   - Diagnosed IPv6-only direct Supabase host timeout and switched to IPv4 **Session Pooler** with SSL.
   - Implemented `node-pg-migrate` SQL migration (`users`, `events`, `bookings`) and `assertTestDatabaseConfig` enforcing isolated `integration_test` schema.
   - Verified 6 unit tests and 8 live Supabase integration tests (including `up`/`down`/`up` rollback).
7. **Prompt 6 — Auth, RBAC, Events & Search (`24ab84f` → `6324098` → `13925c3`):**
   - Implemented `POST /api/auth/register` (`role` locked to `'user'`, `bcrypt`), `POST /api/auth/login` (`HS256` JWT), `authenticate`/`requireAdmin`, CLI `seed-admin.ts`, and all 6 event/search/add-seats endpoints with parameterized SQL.
   - Verified 13 unit tests and 18 integration tests against live Supabase.
8. **Prompt 7 — Booking, Concurrency, History & Cancellation (`1414bb4` → `0cabbff` → `13caaf1`):**
   - Implemented integer-cents money math (`bookings.domain.ts`) avoiding floating-point drift.
   - Implemented `POST /api/events/:id/book`, `GET /api/bookings/me`, and `POST /api/bookings/:id/cancel` using `SELECT ... FOR UPDATE` inside `withTransaction`.
   - Verified 17 unit tests and 25 live Supabase integration tests including `Promise.all` last-seat race, multi-buyer contention, concurrent double-cancel (`409`), and mid-transaction `ROLLBACK`.
9. **Prompt 8 — Test-Driven Frontend (`cf573bc`..`5d8bf44`):**
   - Built dark-mode Ticketgenie-inspired **EventPulse** SPA (`#0B0F19` / `#111827` / `#C7F464`) across 11 features (22 Vitest + RTL tests).
10. **Prompt 9 — TDD Audit, Corrective TDD & Playwright E2E (`3e64ca8`..`f3407bc`):**
    - Audited Prompt 8 honestly (`docs/prompt-8-tdd-audit.md`), added missing tests (`Edit`, `add-seats` validation, session restoration, cancel error), fixed `AdminEventRow` validation via RED→GREEN, and resolved `AuthContext` Fast Refresh lint warning (`auth-context.ts`).
    - Built full-stack Playwright E2E suite (`6` tests against real Express + Vite + Supabase `integration_test`), including two-browser concurrency race and 3-viewport responsive QA (`screenshots/`).
11. **Prompt 10 — Final Compliance, Public Migration & Submission Readiness:**
    - Applied initial migration cleanly to empty Supabase `public` schema (`users`, `events`, `bookings`, `pgmigrations`).
    - Completed final quality audit, compliance matrix, `README.md`, `test-reports/`, and flagged raw `transcript.jsonl` password-redaction requirement before archival.

---

## Interview Talking Points
- **Concurrency & Locking:** Why `SELECT ... FOR UPDATE` on `events` (and `bookings` → `events` on cancel) prevents overselling and double seat restoration without deadlock or retry loops.
- **Financial Precision:** Why `NUMERIC(10, 2)` in PostgreSQL and integer-cents parsing (`parsePriceToCents`) in TypeScript prevent `0.1 + 0.2 !== 0.3` rounding bugs, and why `unit_price_at_booking` snapshots preserve historical totals.
- **Test Isolation:** Why `assertTestDatabaseConfig` forces `integration_test` schema so live Supabase tests never touch `public`.
