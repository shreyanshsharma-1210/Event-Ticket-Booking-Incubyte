# PROMPT 4 — PROJECT INITIALIZATION AND DEVELOPMENT ENVIRONMENT SETUP

## ROLE

Act as a Senior Full-Stack Engineer and Development Environment Architect.

You are continuing the Incubyte Event Ticket Booking System assessment in the existing workspace:

`D:\Shreyansh PC\Incubyte`

GitHub repository:

`https://github.com/shreyanshsharma-1210/Event-Ticket-Booking-Incubyte.git`

Branch: `main`

The complete assessment PDF and the approved planning documents are already in this workspace.

Follow the assessment, architecture, requirements, TDD plan, and test strategy. Do not invent requirements or silently resolve open business questions.

---

## EXECUTION ORDER — MANDATORY

Complete these stages in this exact order.

### STAGE 1 — Verify and finalize the previous milestone

Before making any changes:

1. Inspect the current working directory and Git status.
2. Verify that Prompt 1, Prompt 2, and Prompt 3 commits exist in the local history.
3. Verify that `origin/main` contains the Prompt 3 commit:

   `3623e72722d3e48777b96c5148859243df1ca3d7`

4. Confirm that the local branch is `main` and synchronized with the remote.
5. Inspect the latest commit messages and AI co-author trailers.
6. Preserve the existing published Git history. Do not amend, rewrite, squash, or force-push existing commits.
7. If the remote is behind or the previous milestone is not actually finalized, report the discrepancy and resolve it safely before proceeding.

For new AI-assisted commits, use the agreed attribution format:

`Co-authored-by: Google Antigravity`

Do not invent an email address or change the attribution format without authorization.

### STAGE 2 — Read and understand the project documents

Read the following documents in full:

- `docs/requirements.md`
- `docs/requirements-traceability.md`
- `docs/open-questions.md`
- `docs/architecture.md`
- `docs/api-documentation.md`
- `docs/architecture-decisions.md`
- `docs/tdd-development-plan.md`
- `docs/test-strategy.md`
- `docs/risk-register.md`

Also refer to the original four-page assessment PDF.

Before implementation, confirm that the planned project structure is consistent with the architecture and development plan.

**Important:** The 12 open questions in `docs/open-questions.md` remain unresolved unless explicitly approved. Do not convert provisional ADR decisions into final business requirements.

### STAGE 3 — Inspect the development environment

Inspect the installed tools and versions.

Expected environment from the previous setup:

- Node.js is installed.
- PostgreSQL 16 service is running.
- Docker is installed.
- `psql` was previously not available through PATH.

Verify the actual current state instead of assuming it has not changed.

Record:

- Node.js version
- npm version
- Git version
- Docker version and availability
- PostgreSQL service status
- Whether PostgreSQL client tools are accessible
- Operating system and shell

Do not request, print, expose, or commit any real database passwords, tokens, or other secrets.

If a required tool is unavailable, explain the issue and use a safe, reproducible setup approach.

### STAGE 4 — Initialize the project structure

Create the project skeleton according to the approved architecture and test strategy.

Use the agreed stack:

**Backend**
- Node.js
- TypeScript
- Express
- PostgreSQL integration will be configured in the appropriate later milestone.
- Vitest
- Supertest

**Frontend**
- React
- TypeScript
- Tailwind CSS
- Vite, if consistent with the existing architecture and SPA requirements.
- Vitest for frontend tests.
- Playwright for later end-to-end testing.

Use a clean, maintainable monorepo structure. Prefer the following layout unless the architecture documents specify a better compatible structure:

```text
/
├── apps/
│   ├── api/
│   │   ├── src/
│   │   └── tests/
│   └── web/
│       ├── src/
│       └── tests/
├── docs/
├── prompts/
├── .gitignore
├── .editorconfig
├── .env.example
├── package.json
└── README.md
```

Adapt the internal directories to the approved architecture. The backend should be prepared for the documented layered structure:

Routes → Middleware → Controllers → Services → Domain + Repositories.

The frontend should have a maintainable separation for pages, components, features, services, hooks, and shared types where appropriate.

Do not create unnecessary abstraction layers or empty folders without a clear purpose.

### STAGE 5 — Configure project tooling

Set up the necessary package manifests and scripts.

At minimum, configure:

- TypeScript
- Appropriate TypeScript compiler settings
- Backend development and build scripts
- Frontend development and build scripts
- Test scripts
- Formatting and linting tools, if compatible with the existing plan
- A consistent package-lock strategy
- Appropriate `.gitignore` rules
- Environment variable templates

Use npm unless the existing documents establish a different package manager.

Provide convenient root-level commands where practical, for example:

- Install project dependencies
- Run backend development server
- Run frontend development server
- Run backend tests
- Run frontend tests
- Run all currently configured tests
- Build backend
- Build frontend
- Run lint and formatting checks

Use scripts that actually work. Do not add misleading placeholder commands.

### STAGE 6 — Environment and secrets configuration

Create `.env.example` with documented placeholder variables required by the planned application.

Do not put actual credentials in this file.

Do not create or commit a real `.env` file containing credentials.

Do not require the user to disclose their PostgreSQL password in this milestone.

PostgreSQL schema creation, database migrations, test database setup, and real database connection configuration belong to Prompt 5. Do not perform those tasks here.

If Docker Compose is useful for the later database milestone, you may prepare a development-only configuration only if it does not introduce real credentials or conflict with the architecture. Otherwise, leave it for Prompt 5.

### STAGE 7 — Establish TDD-ready infrastructure

Prepare the testing infrastructure without implementing application features.

Configure the test tooling and directory conventions according to `docs/test-strategy.md`.

Ensure the project can distinguish:

- Backend unit tests
- Backend integration tests
- Frontend component tests
- Future Playwright E2E tests

Do not create fake tests merely to claim coverage.

Do not write implementation code for authentication, events, search, bookings, cancellation, or administration.

Do not write domain logic or business behavior.

The strict RED → GREEN → REFACTOR workflow starts with the appropriate feature milestone after the infrastructure is ready.

### STAGE 8 — Validate the initialized project

Run the available checks and report their actual outcomes.

Verify:

1. Dependencies install successfully.
2. TypeScript configuration is valid.
3. Backend development/build tooling works.
4. Frontend development/build tooling works.
5. Test runners start successfully.
6. Lint and formatting commands work, if configured.
7. Root-level scripts execute correctly.
8. No secrets are tracked by Git.
9. No generated build output or dependency folders are tracked.
10. The project structure matches the architecture and test strategy.

Distinguish between:
- Passed checks
- Failed checks
- Checks not yet applicable
- Checks intentionally deferred to Prompt 5

Do not claim that the database integration works when it has not yet been configured and tested.

### STAGE 9 — Git commit and push

Before committing:

1. Review `git status`.
2. Inspect the complete diff.
3. Confirm that all planning documents from Prompts 1–3 remain unchanged.
4. Confirm that no assessment PDF or unrelated file was modified.
5. Confirm that no secrets, local machine paths, or unnecessary generated files are included.
6. Ensure all validation checks have been run.

Commit the completed work using a descriptive message:

`chore: Initialize full-stack project and development tooling`

Include the agreed AI co-author trailer:

`Co-authored-by: Google Antigravity`

Push the commit to `origin/main`.

Verify the remote branch points to the new commit using Git.

Do not force-push.

### STAGE 10 — Final execution report

Provide a detailed report containing:

1. Previous commit verification.
2. Environment versions and tool availability.
3. Final project directory structure.
4. Dependencies and tooling configured.
5. Root and application scripts.
6. Environment template details, without secrets.
7. Testing infrastructure configured.
8. Validation commands and their actual results.
9. Files created or modified.
10. Git commit hash and message.
11. AI co-author trailer verification.
12. GitHub push verification.
13. Any blockers or deferred tasks.
14. Confirmation that no business features or database schema were implemented prematurely.

Stop after the report and wait for review.

---

## STRICT SCOPE RESTRICTIONS

This milestone is project initialization, not application development.

DO NOT:

- Implement authentication or authorization.
- Implement event CRUD.
- Implement event search.
- Implement ticket booking.
- Implement seat management.
- Implement cancellation.
- Implement admin functionality.
- Create the PostgreSQL schema or migrations.
- Seed application data.
- Build frontend pages or business UI.
- Implement API endpoints.
- Skip RED → GREEN → REFACTOR.
- Resolve the outstanding open questions without explicit approval.
- Modify completed planning documents.
- Commit secrets or real credentials.
- Begin Prompt 5.

The next milestone is **PROMPT 5 — PostgreSQL Schema and Test Database Infrastructure**.

Complete Prompt 4, validate it, commit and push it, then stop for review.
