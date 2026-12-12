# PROMPT 8 — TEST-DRIVEN FRONTEND DEVELOPMENT
## Ticketgenie-Inspired Event Booking Application

## ROLE

Act as a senior frontend engineer, test-driven development practitioner, and UI/UX developer.

Build the complete frontend for the Incubyte Event Ticket Booking System, integrating it with the existing backend.

**NON-NEGOTIABLE DEVELOPMENT RULE: TEST-DRIVEN DEVELOPMENT (TDD) MUST GOVERN THE ENTIRE IMPLEMENTATION.**

You are not allowed to build the frontend first and add tests afterward.

Every feature must follow the complete RED → GREEN → REFACTOR cycle before moving to the next feature.

---

# 1. VERIFY PREVIOUS MILESTONE

Before making any changes:

1. Inspect the current Git branch and working tree.
2. Verify that Prompt 7's backend implementation is present.
3. Confirm the expected remote commit:

   `58e5eea3e9051b1f53804aeae15e47fd3e4a0bfe`

4. Read the existing:
   - Requirements specification.
   - Requirements traceability.
   - Architecture documentation.
   - API documentation.
   - TDD development plan.
   - Test strategy.
   - Database documentation.
5. Inspect existing backend endpoints, request schemas, response formats, and error handling.

Do not overwrite, rewrite, or discard previous work.

Do not force-push or rewrite Git history.

If the expected commit or required functionality is missing, stop and report the discrepancy.

---

# 2. COMPULSORY TDD DEVELOPMENT METHODOLOGY

This section overrides any temptation to implement the frontend first and test it later.

## 2.1 Mandatory RED-GREEN-REFACTOR cycle

For every independently testable feature, follow these exact stages:

<escape>RED</escape> — Write tests first.

- Write meaningful failing tests describing the expected behavior.
- Run the tests before implementing the feature.
- Confirm that they fail for the expected reason.
- Record the failure evidence.
- Commit the test-only change.

<escape>GREEN</escape> — Implement the minimum code.

- Write only the implementation necessary to satisfy the failing tests.
- Run the tests again.
- Confirm that the tests now pass.
- Run relevant regression tests.
- Commit the working implementation.

<escape>REFACTOR</escape> — Improve the implementation.

- Improve code structure, readability, reusability, and maintainability.
- Do not introduce unnecessary abstractions.
- Run the tests again.
- Confirm that all relevant tests still pass.
- Commit the refactored implementation.

Only after completing all three stages may you proceed to the next feature.

## 2.2 TDD rules

These rules are compulsory:

1. Never implement a feature before writing its corresponding tests.
2. Never create a large frontend implementation and write tests afterward.
3. Never mark a test as RED merely because an import or file is missing if the intended behavior has not actually been tested.
4. Tests must verify observable behavior, not simply the existence of components or functions.
5. Do not weaken, delete, skip, or modify assertions merely to make implementation pass.
6. Do not mock the functionality that the test is supposed to verify.
7. Use mocks only at appropriate external boundaries, such as API calls.
8. Run relevant tests after each implementation and refactoring step.
9. Preserve genuine RED, GREEN, and REFACTOR commits in Git history.
10. If a test exposes a defect in the existing backend contract, investigate and document it rather than silently changing the expected behavior.
11. Do not proceed with a feature while its TDD cycle remains incomplete.
12. Do not batch all frontend tests into one final testing phase.

## 2.3 Required TDD evidence

For every feature, report:

| Stage | Required evidence |
|---|---|
| RED | Test names, execution result, expected failure |
| GREEN | Implementation summary and passing test result |
| REFACTOR | Refactoring summary and passing regression result |
| Git | Corresponding commit hash |

Use meaningful commits, for example:

- `test(web): add failing event discovery tests`
- `feat(web): implement event discovery`
- `refactor(web): improve event discovery components`

The exact commit structure may vary where justified, but the genuine test-first sequence must remain visible.

## 2.4 Test-first implementation order

Follow this sequence. Each item must complete its own RED → GREEN → REFACTOR cycle.

1. Frontend foundation and application shell.
2. API client and error handling.
3. Authentication and session management.
4. Protected routes and role-based UI access.
5. Event discovery and event cards.
6. Search and combined filtering.
7. Event details and ticket quantity selection.
8. Booking and booking confirmation.
9. My Bookings and cancellation.
10. Admin event management.
11. Responsive behavior and accessibility.

You may perform initial design-reference research before implementation, but it does not authorize building the UI before the relevant tests exist.

---

# 3. DESIGN REQUIREMENT — TICKETGENIE UX REFERENCE

Reference website:

`https://ticketgenie.in/`

Ticketgenie is the primary UX reference for this frontend.

Before implementation, inspect the website using browser access if available.

Study actual observable patterns:

- Homepage structure and information hierarchy.
- Navigation and header organization.
- Hero and featured-event sections.
- Search and category navigation.
- Event cards and event information density.
- Event imagery and artwork.
- Event detail layout.
- Booking and ticket-selection experience, where accessible.
- Call-to-action placement.
- Responsive behavior.
- Typography, spacing, and visual hierarchy.

Do not claim to have inspected pages or interactions you could not access.

Create:

`docs/frontend-design-reference.md`

Document:

- Actual observations from Ticketgenie.
- UX patterns selected for our application.
- How they will be implemented.
- What will be adapted rather than copied.
- Any inaccessible pages or limitations.

## Our original visual identity

Use:

- Dark charcoal/navy foundation.
- White and muted neutral text.
- Neon lime accent: `#C7F464`.
- Bold, readable typography.
- Rich event imagery.
- Visually engaging event cards.
- Strong event discovery and search.
- Consistent spacing and hierarchy.
- Responsive desktop, tablet, and mobile layouts.

Do not copy Ticketgenie's logo, brand identity, copyrighted text, source code, or exact assets.

**Important:** The Ticketgenie reference defines the design direction. It does not replace the TDD process. Every interactive design feature must be driven by tests written before its implementation.

---

# 4. TECHNOLOGY STACK

Use the existing stack:

- React.
- TypeScript.
- Vite.
- Tailwind CSS.
- Existing routing and tooling.

Testing:

- Vitest.
- React Testing Library.
- Existing testing utilities.

Do not unnecessarily replace established dependencies or introduce excessive libraries.

---

# 5. FEATURES TO IMPLEMENT USING TDD

Every feature below must follow the compulsory RED → GREEN → REFACTOR process.

## Feature 1 — Frontend foundation

Write tests first for:

- Application rendering.
- Main application navigation.
- Shared layout behavior.
- Route rendering.
- Loading and error boundaries where appropriate.

Then implement:

- Application shell.
- Header and navigation.
- Shared layout components.
- Routing foundation.
- Reusable UI primitives.

Refactor and verify.

## Feature 2 — API client

Write tests first for:

- Successful API responses.
- API errors.
- Network failures.
- Authentication headers.
- Unauthorized responses.
- Consistent error handling.

Then implement a typed API client and centralized error handling.

Refactor and verify.

## Feature 3 — Authentication

Endpoints:

- `POST /api/auth/register`
- `POST /api/auth/login`

Write tests first for:

- Registration validation.
- Invalid email and password input.
- Login validation.
- Successful authentication.
- Invalid credentials.
- API failure feedback.
- Logout.
- Session restoration according to the existing architecture.

Then implement:

- Registration page.
- Login page.
- Authentication context or equivalent state management.
- Session management.
- Logout behavior.

Follow the backend authentication contract. Do not invent another authentication mechanism or expose secrets.

Refactor and verify.

## Feature 4 — Protected routes and authorization UI

Write tests first for:

- Unauthenticated users accessing protected pages.
- Authenticated users accessing permitted pages.
- Non-admin users attempting to access admin pages.
- Admin users accessing admin functionality.
- Session expiration.

Then implement protected routes and role-aware navigation.

Frontend authorization is not a replacement for backend authorization.

Refactor and verify.

## Feature 5 — Event discovery

Endpoint:

- `GET /api/events`

Write tests first for:

- Event list rendering.
- Correct event information.
- Empty event list.
- Loading state.
- API error state.
- Event card navigation.
- Unavailable and sold-out event presentation.

Then implement the Ticketgenie-inspired homepage and event cards.

Include:

- Featured-event or hero section.
- Event discovery layout.
- Event artwork.
- Event name.
- Date and time.
- Venue.
- Category.
- Ticket price.
- Available seats.
- Event details action.

Use real backend data. Do not hardcode fake production events.

Refactor and verify.

## Feature 6 — Search and filtering

Endpoint:

- `GET /api/events/search`

Write tests first for:

- Name search.
- Venue search.
- Category filter.
- Date range.
- Minimum price.
- Maximum price.
- Multiple filters combined.
- Reset filters.
- Empty search results.
- API failure.
- Debounced search behavior where applicable.

Then implement the Ticketgenie-style search and category navigation.

Filters must follow the existing backend's documented behavior.

Refactor and verify.

## Feature 7 — Event details and ticket selection

Write tests first for:

- Event information rendering.
- Quantity selection.
- Positive integer validation.
- Quantity exceeding available seats.
- Sold-out event handling.
- Events that have already started.
- Correct booking summary.
- Accurate monetary calculations.

Then implement the event details page with:

- Event banner/artwork.
- Event name and category.
- Date and time.
- Venue.
- Ticket price.
- Available seats.
- Quantity selector.
- Booking summary.
- Total price.
- Booking CTA.

Use integer cents or an appropriate exact-money representation. Avoid floating-point calculation errors.

Refactor and verify.

## Feature 8 — Booking

Endpoint:

- `POST /api/events/:id/book`

Write tests first for:

- Successful booking.
- Selected quantity submission.
- Correct booking summary.
- Insufficient seats.
- Invalid quantity.
- Event already started.
- Unauthorized request.
- Duplicate submission prevention.
- API failure feedback.

Then implement booking interactions and confirmation feedback.

The backend response is authoritative. Never display a successful booking before receiving a successful response.

Refactor and verify.

## Feature 9 — My Bookings and cancellation

Endpoints:

- `GET /api/bookings/me`
- `POST /api/bookings/:id/cancel`

Write tests first for:

- Booking history rendering.
- Confirmed bookings.
- Cancelled bookings.
- Correct ticket quantity and total.
- Booking ownership as enforced by the backend.
- Eligible cancellation.
- Ineligible cancellation.
- Already-cancelled booking.
- API error handling.
- Refreshing booking information after cancellation.

Then implement the My Bookings / My Tickets experience.

Clearly distinguish confirmed and cancelled bookings.

Refactor and verify.

## Feature 10 — Admin event management

Endpoints:

- `POST /api/events`
- `PUT /api/events/:id`
- `DELETE /api/events/:id`
- `POST /api/events/:id/add-seats`

Write tests first for:

- Create event form validation.
- Successful event creation.
- Duplicate event code errors.
- Event editing.
- Event deletion.
- Deletion conflict when bookings exist.
- Adding seats.
- Invalid seat quantities.
- Non-admin access restrictions.
- API errors.
- Destructive-action confirmation.

Then implement the admin dashboard and management forms.

Refactor and verify.

## Feature 11 — Responsive behavior and accessibility

Write tests first for meaningful accessibility and responsive behavior, including:

- Accessible labels.
- Keyboard interaction.
- Visible focus behavior.
- Semantic navigation and forms.
- Responsive navigation interaction.
- Critical layouts at mobile and desktop viewports.

Use browser-level testing where the current test setup supports it. Do not pretend a component test proves actual visual responsiveness.

Then implement and refine the responsive experience.

Refactor and verify.

---

# 6. CODE ORGANIZATION

Use a clean modular structure, adapting it to the existing repository:

- `components/layout`
- `components/events`
- `components/bookings`
- `components/admin`
- `components/ui`
- `pages`
- `services`
- `hooks`
- `contexts`
- `types`
- `utils`
- `routes`

Requirements:

- Reusable components.
- Typed API services.
- Centralized error handling.
- Clear separation of concerns.
- No unnecessarily large components.
- No duplicated API logic.
- Avoid `any` where proper types are available.
- Avoid unnecessary abstractions and dependencies.
- No dead or unused components.

Refactoring must happen throughout development, not only at the end.

---

# 7. VALIDATION AND REGRESSION TESTING

After each TDD cycle, run the relevant feature tests and regression tests.

At the end, execute:

1. Frontend unit/component tests.
2. Backend unit tests.
3. TypeScript type checking.
4. Production build.
5. Linting.
6. Formatting checks.

Report actual test counts and outcomes.

Distinguish clearly between:

- Tests passed.
- Tests failed.
- Tests not implemented.
- Tests intentionally deferred.

A test suite containing zero tests must never be described as passing meaningful test coverage.

Playwright full-stack end-to-end testing is reserved for Prompt 9.

---

# 8. DOCUMENTATION AND TRACEABILITY

Update:

- `README.md`
- Requirements traceability.
- Relevant frontend documentation.
- `docs/frontend-design-reference.md`

Map each implemented frontend requirement to:

- Implementation location.
- Corresponding tests.
- Test status.

Do not perform the final assessment-wide compliance audit yet. It is reserved until all Prompt 0–10 milestones are complete.

---

# 9. GIT AND DELIVERY

Preserve genuine TDD history.

For every feature, retain the test-first, implementation, and refactoring commits.

After successful validation:

1. Inspect `git diff`.
2. Ensure no credentials, secrets, or unwanted generated files are included.
3. Commit meaningful changes.
4. Push validated commits to the connected GitHub repository.
5. Verify the remote branch is updated.
6. Confirm the working tree is clean.

Use the agreed AI co-author trailer:

`Co-authored-by: Google Antigravity`

Do not add an email to this trailer.

Never force-push or rewrite existing history.

---

# 10. FINAL EXECUTION REPORT

Provide:

### A. Previous milestone verification
- Verified commit.
- Repository status.

### B. Ticketgenie reference
- Pages inspected.
- Actual UX observations.
- Design decisions implemented.

### C. TDD execution report

For every feature, show:

| Feature | RED evidence | GREEN result | REFACTOR result | Commits |
|---|---|---|---|---|

Do not combine the whole frontend into one generic testing result.

### D. Implementation
- Pages and features completed.
- Backend integration.
- Responsive behavior.
- Accessibility work.

### E. Validation
- Frontend test count and result.
- Backend regression result.
- Typecheck.
- Build.
- Lint.
- Formatting.

### F. Delivery
- Documentation updated.
- Commit hashes.
- GitHub push confirmation.
- Remaining limitations.

If any feature has not completed its full TDD cycle, explicitly mark it incomplete. Do not claim Prompt 8 is complete.

Then STOP.

Do not begin Prompt 9 automatically.

---

## DEFINITION OF DONE

Prompt 8 is complete only when:

1. All planned frontend features have been implemented.
2. Every feature has completed a genuine RED → GREEN → REFACTOR cycle.
3. Test-first commits are visible in Git history.
4. All relevant tests pass.
5. Backend integration works against the existing API contracts.
6. The application provides a polished, responsive Ticketgenie-inspired event-booking experience.
7. Documentation and traceability are updated.
8. All validated changes are committed and pushed.

**Remember: Tests first. Implementation second. Refactoring third. Every feature, without exception.**
