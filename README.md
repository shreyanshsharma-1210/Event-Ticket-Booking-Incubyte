# Event Ticket Booking System — Incubyte TDD Kata

Full-stack Event Ticket Booking System built with Node.js, TypeScript, Express, PostgreSQL, React, Tailwind CSS, Vitest, Supertest, and Playwright.

## Workspace Structure

- `apps/api/` — Express + TypeScript REST API (`Vitest` unit + `Supertest` integration tests)
- `apps/web/` — React + TypeScript + Tailwind CSS SPA (`Vitest` + React Testing Library)
- `e2e/` — Playwright end-to-end test suite
- `docs/` — Requirements, architecture, API specification, TDD plan, test strategy, and risk register
- `prompts/` — Complete, unedited AI session history

## Available Root Scripts

- `npm install` — Install workspace dependencies
- `npm run dev:api` — Start backend dev server
- `npm run dev:web` — Start frontend Vite dev server
- `npm run build` — Build backend and frontend
- `npm run typecheck` — Type-check backend and frontend
- `npm run test` — Run configured backend and frontend test suites
- `npm run test:e2e` — Run full-stack Playwright E2E tests (isolated `integration_test` schema, ports `4001` & `5174`)
- `npm run lint` — Run ESLint across workspaces
- `npm run format:check` — Verify Prettier formatting
- `npm run seed:admin --workspace=@event-booking/api` — Provision initial admin from `.env` (`ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`)

## Implemented Backend Endpoints (Prompt 6)

- `POST /api/auth/register` & `POST /api/auth/login` (`bcrypt` + `HS256` JWT)
- `GET /api/events` & `GET /api/events/search` (JWT-protected upcoming events & multi-criteria filters)
- `POST /api/events`, `PUT /api/events/:id`, `DELETE /api/events/:id`, `POST /api/events/:id/add-seats` (Admin-only)
- `POST /api/events/:id/book`, `GET /api/bookings/me`, `POST /api/bookings/:id/cancel` (Transactional booking, history, and cancellation)

## Implemented Frontend SPA (Prompt 8)

- Dark-mode Ticketgenie-inspired React + Tailwind CSS SPA (`#0B0F19` / `#111827` / `#C7F464` lime accent)
- Pages: `/login`, `/register`, `/` (Events Discovery & Combined Search), `/events/:id` (Event Details & Integer-Cents Booking), `/bookings` (My Bookings & Cancellation), `/admin` (Admin Event CRUD & Add Seats)

> **Note:** Full local setup instructions, screenshots, test reports, and the mandatory **My AI Usage** section will be finalized as implementation and verification progress.
