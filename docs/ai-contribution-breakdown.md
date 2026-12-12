# AI vs. User Contribution Audit

**Project:** Evenue (formerly EventPulse) — Incubyte Event Ticket Booking System  
**AI Tool Used:** Google Antigravity (`Co-authored-by: Google Antigravity`)  
**Policy:** Honest, verifiable attribution based on conversation history, Git commits, and workspace artifacts.

---

## A. Work Performed by the User (Developer & Owner)

1. **Assessment & Governance:**
   - Supplied the authoritative specification (`Event Ticket Booking System Incubyte Assessment.pdf`).
   - Established the finalized technology stack, strict `RED → GREEN → REFACTOR` TDD workflow, and one-prompt-at-a-time review gates (Prompts 0–10).
   - Created the GitHub repository (`https://github.com/shreyanshsharma-1210/Event-Ticket-Booking-Incubyte.git`), directed the initial remote connection, and defined the exact AI co-author trailer (`Co-authored-by: Google Antigravity`).
   - Reviewed and approved progression between every milestone (Prompts 0–10).
2. **Supabase Project Ownership & Credentials (User-Owned):**
   - Owns and administers the Supabase account and project (`bqvwtzaozfbowffmekoc`).
   - Decided to transition from local PostgreSQL/Docker to Supabase-managed PostgreSQL.
   - Supplied the Supabase connection parameters (Shared/Session Pooler host `aws-0-ap-southeast-2.pooler.supabase.com`, port `5432`, database `postgres`, username `postgres.bqvwtzaozfbowffmekoc`) and configured the MCP server URL.
   - Manages, rotates, and configures database passwords and secrets locally in `.env` (`.env` is gitignored and owned solely by the developer).
   - Retains ownership and approval authority over the Supabase database schema and data.

---

## B. Work Performed by Google Antigravity (AI Development Partner)

1. **Requirements, Architecture & Planning (`docs/`):**
   - Extracted 37 functional requirements, 11 business rules, 41 test scenarios, and 12 open questions (`docs/requirements.md`, `docs/requirements-traceability.md`, `docs/open-questions.md`).
   - Designed the 3-tier architecture, REST API contracts, ADRs, TDD plan, test strategy, and risk register (`docs/architecture.md`, `docs/api-documentation.md`, `docs/architecture-decisions.md`, `docs/tdd-development-plan.md`, `docs/test-strategy.md`, `docs/risk-register.md`).
2. **Project Scaffolding & Database Tooling (`apps/api`, `apps/web`, `e2e`):**
   - Scaffolded the npm workspaces monorepo, TypeScript, ESLint, Prettier, Vitest, Supertest, and Playwright configurations.
   - Authored the SQL migration (`apps/api/migrations/1733950000000_initial_schema.sql`), `pg` connection pool (`apps/api/src/db/pool.ts`), migration runner (`migrate.ts`), and test-schema isolation guard (`test-guard.ts`).
   - Executed migrations against the isolated `integration_test` schema (for tests) and against the empty `public` schema (Prompt 10).
3. **Backend & Frontend Implementation:**
   - Implemented Express routes, Zod validation, `bcrypt` + `HS256` JWT auth, RBAC middleware, CLI admin seed script (`seed-admin.ts`), event CRUD/search/add-seats, and transactional `SELECT ... FOR UPDATE` booking/history/cancellation with integer-cents money math.
   - Implemented the React + TypeScript + Tailwind CSS SPA (`LoginPage`, `RegisterPage`, `EventsPage`, `EventDetailPage`, `MyBookingsPage`, `AdminEventsPage`, `AppLayout`, `AuthContext`, `apiClient`).
4. **Testing, Auditing & Documentation:**
   - Created and executed 74 automated tests across Vitest, Supertest (live Supabase `integration_test`), and Playwright (Chromium), plus responsive QA screenshots (`screenshots/`).
   - Authored `docs/prompt-8-tdd-audit.md` (identifying Prompt 8's import-level RED failures and missing tests, then fixing them via TDD), `docs/final-quality-audit.md`, `docs/final-assessment-compliance.md`, `docs/development-journal.md`, `test-reports/final-test-report.md`, and `README.md`.

---

## C. Supabase Ownership vs. Technical Implementation Summary

| Aspect | Responsible Party | Evidence / Note |
| :--- | :--- | :--- |
| Supabase project creation & ownership | **User** | Project `bqvwtzaozfbowffmekoc` owned by user |
| Connection parameters & pooler selection | **User** (with IPv6 diagnostic by Antigravity) | User supplied Session Pooler details |
| Database password, rotation & `.env` management | **User** | User updated/rotated `.env` locally |
| Schema design & approval authority | **User** (proposed in `docs/architecture.md`, approved via Prompt 5) | `users`, `events`, `bookings` |
| SQL migration code & `pg` pool implementation | **Google Antigravity** | `1733950000000_initial_schema.sql`, `pool.ts`, `migrate.ts` |
| Executing migrations (`integration_test` & `public`) | **Google Antigravity** (under Prompt 5 & 10 instructions) | Verified via `node-pg-migrate` runs |
