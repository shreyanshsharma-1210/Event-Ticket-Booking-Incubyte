# PROMPT 9 — TDD AUDIT, FULL-STACK INTEGRATION & PLAYWRIGHT E2E

## ROLE

Act as a senior QA engineer, full-stack test engineer, and strict TDD practitioner.

Your objective is to establish that the Incubyte Event Ticket Booking System works correctly from frontend to backend to PostgreSQL.

This milestone has two responsibilities:

1. Verify the quality and authenticity of Prompt 8's TDD implementation.
2. Establish comprehensive full-stack integration and browser-based E2E testing.

**TDD IS COMPULSORY THROUGHOUT THIS MILESTONE.**

Do not simply run tests and report that everything passes.

---

## PHASE 1 — VERIFY PROMPT 8 BEFORE PROCEEDING

Expected Prompt 8 commit:

`5d8bf44a7baef74d729016be0303b71ac7d5b143`

Verify:

- Current branch and working tree.
- Expected commit on local and remote `main`.
- All Prompt 8 feature commits.
- Actual test files and assertions.
- Actual implementation associated with each test.
- RED → GREEN → REFACTOR ordering.

### Specifically investigate these concerns

**A. RED test quality**

The Prompt 8 report describes several RED failures as missing components or modules.

Inspect the actual tests. Determine whether they verify expected user-visible behaviour or merely fail because an import cannot be resolved.

A missing-module failure alone is insufficient evidence of a meaningful behavioural RED test.

**B. REFACTOR evidence**

Investigate the shared commit `515a0bf`, which is reported as the refactor commit for multiple features.

Inspect its actual diff and determine which features received meaningful refactoring.

Do not automatically accept "verified clean" as proof of a refactoring stage.

**C. Test coverage**

Inspect the 22 frontend tests and determine whether important requirements have behavioural coverage.

Identify missing scenarios in authentication, event discovery, filtering, booking, cancellation, and admin functionality.

**D. Existing quality warning**

Investigate the `react-refresh/only-export-components` warning in `AuthContext.tsx`.

Determine whether it represents a genuine issue and whether it should be corrected.

### Audit outcome

Create:

`docs/prompt-8-tdd-audit.md`

Include:

- Feature-wise TDD evidence.
- RED test quality.
- GREEN implementation evidence.
- REFACTOR commit evidence.
- Test coverage gaps.
- Required corrective actions.
- Honest assessment of any incomplete TDD claims.

Do not rewrite Git history or manufacture missing evidence.

If genuine gaps exist, correct them using:

RED → GREEN → REFACTOR.

Commit each corrective cycle in order.

Do not discard existing work.

---

## PHASE 2 — PLAYWRIGHT INFRASTRUCTURE

Once Phase 1 is complete, configure Playwright for the full application.

Use:

- Existing React frontend.
- Existing Express backend.
- Existing PostgreSQL integration-test schema.
- Existing database safety guard.

Configure:

- Frontend server.
- Backend server.
- Isolated test database.
- Deterministic test fixtures.
- Test setup and cleanup.
- Browser execution.
- Screenshots and traces on failures.

Never use the production schema for E2E cleanup or test data.

Never expose database credentials.

Create repeatable tests that can be executed locally using documented commands.

---

## PHASE 3 — FULL-STACK E2E TESTS

For every new E2E scenario, write the test before making any implementation changes.

Use RED → GREEN → REFACTOR.

### A. Authentication

Test:

- Registration.
- Invalid registration data.
- Duplicate email.
- Successful login.
- Invalid credentials.
- Logout.
- Protected pages.
- Session restoration.
- Session expiration where applicable.

### B. Event discovery

Test:

- Homepage loading.
- Backend event retrieval.
- Correct event information.
- Event card navigation.
- Name search.
- Venue search.
- Category filtering.
- Date filtering.
- Price filtering.
- Combined filters.
- Empty results.

### C. Booking

Test the complete journey:

1. Register or log in.
2. Discover an event.
3. Open event details.
4. Select ticket quantity.
5. Review booking summary.
6. Submit booking.
7. Receive confirmation.
8. Verify booking in My Bookings.
9. Verify database seat availability.

Also test:

- Sold-out events.
- Insufficient seats.
- Invalid quantity.
- Started events.
- Unauthorized requests.
- Duplicate submissions.

### D. Cancellation

Test:

- Booking history.
- Successful cancellation.
- Updated booking status.
- Restored seat availability.
- Already-cancelled booking.
- Cancellation after event start.
- Another user attempting cancellation.

### E. Admin management

Test:

- Admin login.
- Admin dashboard.
- Non-admin access rejection.
- Event creation.
- Duplicate event code.
- Event update.
- Event deletion.
- Deletion conflict.
- Adding seats.
- Updated event visibility.

### F. Cross-user security

Use at least two separate test users.

Verify:

- Booking history isolation.
- Booking ownership.
- Cancellation ownership.
- Admin authorization.
- Backend protection when frontend navigation is bypassed.

---

## PHASE 4 — CONCURRENCY AND DATABASE INTEGRITY

Verify the existing backend guarantees through integration tests and controlled E2E scenarios.

Test:

- Two users competing for the final available seats.
- Multiple buyers requesting more seats than available.
- Simultaneous cancellation attempts.
- No duplicate seat restoration.
- No negative seat availability.
- Booking-time price snapshots.
- Transaction rollback on failure.
- Database state consistency after failed operations.

Use controlled, repeatable test fixtures.

Do not rely on frontend validation for any database integrity guarantee.

---

## PHASE 5 — RESPONSIVE AND VISUAL QA

Preserve the existing EventPulse design direction and Ticketgenie-inspired UX.

Do not redesign the application unnecessarily.

Test at:

| Device | Viewport |
|---|---|
| Mobile | 375 × 812 |
| Tablet | 768 × 1024 |
| Desktop | 1440 × 900 |

Inspect:

- Navigation and mobile drawer.
- Homepage and hero.
- Event cards.
- Search and filters.
- Event details.
- Booking summary.
- Authentication pages.
- My Bookings.
- Admin dashboard.

Check:

- Horizontal overflow.
- Broken or overlapping layouts.
- Text readability.
- Touch-target sizes.
- Image fallbacks.
- Keyboard navigation.
- Focus visibility.
- Form accessibility.

Capture representative screenshots.

Do not claim that the application exactly matches Ticketgenie. Evaluate the actual implementation against its documented UX objectives.

Fix defects using TDD.

---

## PHASE 6 — COMPLETE REGRESSION TESTING

Run:

1. Frontend unit tests.
2. Backend unit tests.
3. Backend integration tests.
4. Playwright E2E tests.
5. TypeScript typecheck.
6. Production build.
7. Lint.
8. Formatting checks.

Report exact counts for passed, failed, skipped, and unexecuted tests.

No fabricated results. No silently skipped failures.

---

## PHASE 7 — DOCUMENTATION

Update:

- `README.md`
- `docs/prompt-8-tdd-audit.md`
- `docs/test-strategy.md`
- `docs/requirements-traceability.md`
- Playwright setup and execution instructions.

Map important requirements to their tests.

Do not perform the final assessment-wide compliance audit yet. That is reserved for Prompt 10.

---

## PHASE 8 — GIT DELIVERY

Preserve all genuine Git history.

For each new test or defect correction:

1. Commit RED.
2. Commit GREEN.
3. Commit REFACTOR.

Use meaningful commit messages.

Push validated changes to `origin/main`.

Use the agreed trailer:

`Co-authored-by: Google Antigravity`

Do not add an email.

Never force-push or rewrite history.

Verify the final remote commit and clean working tree.

---

## FINAL EXECUTION REPORT

Provide:

1. Prompt 8 TDD audit findings.
2. Corrective work completed.
3. Playwright infrastructure.
4. Authentication E2E results.
5. Event discovery and search results.
6. Booking and cancellation results.
7. Admin and cross-user security results.
8. Concurrency and database integrity results.
9. Mobile, tablet, and desktop QA.
10. Screenshots captured.
11. Full regression test results.
12. Documentation updates.
13. RED/GREEN/REFACTOR commit evidence.
14. GitHub push confirmation.
15. Remaining defects and limitations.

Do not declare success if any mandatory test remains incomplete.

Then STOP and wait for review.

---

## DEFINITION OF DONE

Prompt 9 is complete only when:

- Prompt 8's TDD evidence has been inspected.
- Genuine TDD gaps have been corrected.
- Full-stack Playwright tests cover the critical user journeys.
- Booking, cancellation, authorization, and seat integrity are verified.
- Responsive behavior has been checked at all three viewports.
- All fixes follow TDD.
- Regression suites pass.
- Documentation is updated.
- Validated work is pushed to GitHub.

**The objective is not to produce a green test report. The objective is to prove that the application behaves correctly and that our development process genuinely follows TDD.**
