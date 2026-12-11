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
- `npm run lint` — Run ESLint across workspaces
- `npm run format:check` — Verify Prettier formatting

> **Note:** Full local setup instructions, screenshots, test reports, and the mandatory **My AI Usage** section will be finalized as implementation and verification progress.
