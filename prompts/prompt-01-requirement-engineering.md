# PROMPT 1 — REQUIREMENT ENGINEERING AND ASSESSMENT ANALYSIS
## Incubyte TDD Kata: Event Ticket Booking System

### ROLE
Act as a Senior Business Analyst, Software Requirements Engineer, QA Architect, and Technical Lead.

Your task is to perform a thorough requirements analysis of the Incubyte Event Ticket Booking System assessment before any architecture design or implementation begins.

The assessment PDF is the authoritative source. Do not invent requirements or silently make product decisions.

---

### 1. READ AND ANALYZE THE ASSESSMENT

Locate and read the complete assessment PDF in the current workspace:

`Event Ticket Booking System Incubyte Assessment.pdf`

Read all pages, including instructions about:
- Functional requirements
- Backend API requirements
- Frontend requirements
- Authentication and authorization
- Business rules
- Testing and TDD
- Git and commit history
- AI usage and attribution
- Documentation and submission deliverables

Do not modify, rename, move, or delete the PDF.

Use the PDF as the primary source of truth. If any requirement is unclear, record it as an ambiguity rather than guessing.

### 2. EXTRACT FUNCTIONAL REQUIREMENTS

Create a complete, structured inventory of the system's functional requirements.

Cover the following areas:

**A. Authentication and Users**
- User registration
- User login
- Token-based authentication
- User identity and roles
- Admin-only operations
- Authorization rules

**B. Event Management**
- Create events
- Retrieve/list events
- Search events
- Update events
- Delete events
- Add seats to existing events
- Event fields and validation
- Unique event code constraints

**C. Ticket Booking**
- Book tickets for an event
- Validate ticket quantity
- Check seat availability
- Prevent booking for past events
- Calculate total booking price
- Persist booking information
- Record booking status and timestamp
- Preserve the booking-time ticket price

**D. Booking Management**
- View the current user's bookings
- Cancel a booking
- Verify booking ownership
- Enforce cancellation deadline
- Restore seats after successful cancellation
- Prevent repeated cancellation

**E. Frontend**
- Registration and login screens
- Upcoming event listing
- Event search and filtering
- Booking interactions
- Sold-out and started-event states
- My Bookings screen
- Booking cancellation
- Admin interface
- User feedback and validation states

For each requirement, assign a unique identifier, such as:
- AUTH-001
- EVENT-001
- BOOK-001
- CANCEL-001
- UI-001
- ADMIN-001

Record its source, description, category, and whether it is mandatory or optional according to the assessment.

Do not label an inferred feature as an explicit assessment requirement.

### 3. EXTRACT BUSINESS RULES

Create a separate business-rules section.

Explicitly analyze:

1. Event codes must be unique.
2. Ticket quantities must be whole numbers and at least one.
3. A booking cannot exceed available seats.
4. Past events cannot be booked.
5. Booking records must retain the price at booking time.
6. Only the booking owner can cancel their booking.
7. Cancellation is permitted only before the event starts.
8. Successful cancellation restores the booked seats.
9. A booking cannot be cancelled more than once.
10. Event creation, modification, deletion, and seat additions must follow the required admin authorization.

For each rule:
- Assign a unique identifier.
- State the rule precisely.
- Explain its business significance.
- Identify the affected operations.
- Identify the negative scenarios that must be tested.

Also extract any additional business rules found in the PDF.

### 4. API REQUIREMENTS INVENTORY

Create an inventory of every required API endpoint.

Include the assessment's stated HTTP method and path:

- POST `/api/auth/register`
- POST `/api/auth/login`
- POST `/api/events`
- GET `/api/events`
- GET `/api/events/search`
- PUT `/api/events/:id`
- DELETE `/api/events/:id`
- POST `/api/events/:id/book`
- POST `/api/events/:id/add-seats`
- GET `/api/bookings/me`
- POST `/api/bookings/:id/cancel`

Important:
- Verify endpoint paths against the PDF.
- Do not silently replace or rename an endpoint.
- If an endpoint is not explicitly specified in the PDF, mark it as a proposed design decision rather than a mandatory requirement.
- Record the stated authentication and role restrictions.
- Record the expected business behavior and validation requirements.
- Do not design complete request/response schemas yet. That belongs to the architecture and API design prompt.

Pay special attention to the assessment's classification of event listing and search endpoints under protected routes. Record any uncertainty about whether public browsing is permitted.

### 5. NON-FUNCTIONAL REQUIREMENTS

Extract all explicit non-functional requirements.

Analyze:
- Code quality and maintainability
- SOLID principles
- Testing quality and coverage
- TDD and Red-Green-Refactor evidence
- Database persistence
- Security
- Git history
- Documentation
- AI transparency
- Submission requirements

Separate explicit assessment requirements from recommended engineering safeguards.

Do not claim that a recommended safeguard is explicitly required by Incubyte unless the PDF says so.

### 6. EDGE CASE AND NEGATIVE TEST SCENARIO INVENTORY

Prepare a comprehensive list of scenarios that future automated tests must cover.

At minimum, investigate:

**Authentication**
- Duplicate registration
- Invalid credentials
- Missing credentials
- Invalid or expired token
- Unauthorized access
- Admin-only endpoint accessed by a normal user

**Events**
- Duplicate event code
- Missing required fields
- Invalid ticket price
- Invalid date/time
- Non-existent event
- Updating an event with existing bookings
- Deleting an event with existing bookings
- Adding invalid seat quantities

**Booking**
- Zero tickets
- Negative ticket quantity
- Fractional ticket quantity
- Quantity exceeding available seats
- Booking a past event
- Booking a sold-out event
- Simultaneous bookings competing for the last available seats
- Booking with an invalid event ID
- Booking while unauthenticated

**Cancellation**
- Cancelling another user's booking
- Cancelling an already cancelled booking
- Cancelling after event start
- Cancelling a non-existent booking
- Seat restoration correctness
- Concurrent cancellation attempts

**Frontend**
- Sold-out booking button disabled
- Booking button disabled after event starts
- Authentication errors
- Loading states
- Empty states
- API failure states
- Form validation errors

For every scenario:
- Assign an ID.
- Identify the relevant requirement or business rule.
- Describe the expected result where the assessment specifies it.
- Mark unspecified behavior as an open question.
- Indicate whether it should eventually be tested at unit, API integration, or end-to-end level.

Do not write actual test code in this prompt.

### 7. REQUIREMENT-TO-TEST TRACEABILITY MATRIX

Create a traceability matrix connecting:

`Requirement ID → Business Rule ID → User Scenario → Planned Test Scenario → Test Level`

Every explicit functional requirement and business rule must have at least one corresponding planned test scenario.

Identify:
- Requirements without test coverage.
- Test scenarios without a clear requirement.
- Ambiguous requirements that cannot yet have definitive expected outcomes.

The objective is to ensure that no assessment requirement gets lost during implementation.

### 8. OPEN QUESTIONS AND DESIGN DECISIONS

Create a dedicated list of unresolved questions.

Pay particular attention to:

1. How should the first admin account be provisioned?
2. Are event listing and event search publicly accessible or authenticated?
3. What happens when an event with existing bookings is deleted?
4. What happens when an event's date/time changes after bookings exist?
5. What happens when an event's ticket price changes after bookings exist?
6. Can seats be added to an event after it has started?
7. Can an event be deleted after it has started?
8. What happens when a booking is cancelled concurrently?
9. What timezone governs event start and cancellation eligibility?
10. What should happen if an operation violates multiple validation rules simultaneously?

For each question:
- Explain why it matters.
- Identify the affected requirements.
- Explain possible approaches without selecting one prematurely.
- Mark whether user confirmation is required.

Distinguish between:
- Explicit assessment requirements
- Reasonable engineering safeguards
- Product decisions requiring approval

Do not silently decide unresolved business behavior.

### 9. CREATE PROJECT DOCUMENTATION

Create the following files in the existing repository:

**File 1: `docs/requirements.md`**

Include:
- Project overview
- Scope and objectives
- Actors and roles
- Functional requirements
- Non-functional requirements
- Business rules
- API requirements inventory
- Frontend requirements
- Explicit assessment constraints

**File 2: `docs/requirements-traceability.md`**

Include:
- Requirement-to-business-rule mapping
- Requirement-to-test traceability matrix
- Edge-case and negative-test inventory
- Test-level recommendations
- Coverage gaps

**File 3: `docs/open-questions.md`**

Include:
- Unresolved questions
- Ambiguous assessment statements
- Conflicting or incomplete requirements
- Possible approaches
- Decisions requiring my approval

Use clear Markdown, stable requirement IDs, consistent terminology, and readable tables.

Do not create architecture diagrams, database schemas, API implementation specifications, source code, test files, or frontend designs. Those belong to later prompts.

### 10. GIT AND DOCUMENTATION RULES

The Git repository and GitHub remote have already been initialized and connected.

Before committing:
- Inspect `git status`.
- Inspect the configured Git author name and email.
- Verify that the repository is connected to the intended remote.
- Do not overwrite or rewrite existing history.
- Do not commit the assessment PDF.

The assessment requires AI-assisted commit attribution. Do not invent an AI co-author email or identity.

If the exact official Antigravity attribution is not available or cannot be verified, prepare the documentation, show the proposed commit message, and STOP before committing. Ask me to confirm the attribution convention.

Once the attribution is confirmed, commit the completed requirements documentation using a descriptive conventional commit, for example:

`docs: Add assessment requirements specification`

Include the required AI co-author trailer exactly as specified by the assessment and confirmed by me.

Do not push to GitHub without my explicit approval.

### 11. STRICT EXECUTION BOUNDARIES

This prompt covers requirements engineering only.

DO NOT:
- Initialize another Git repository.
- Change the GitHub remote.
- Install dependencies.
- Create backend or frontend projects.
- Create database schemas.
- Write application code.
- Write automated test code.
- Implement APIs.
- Build UI components.
- Begin architecture design.
- Resolve product decisions without approval.
- Start Prompt 2 automatically.

Do not modify files outside the three documentation files specified above, except Git metadata if a commit is authorized.

### 12. FINAL REPORT

When finished, provide a detailed execution report containing:

1. Assessment PDF verification.
2. Number of explicit functional requirements extracted.
3. Number of business rules identified.
4. Number of edge cases and negative scenarios documented.
5. Number of traceability mappings.
6. Number of unresolved questions.
7. Files created and their contents.
8. Requirements coverage gaps, if any.
9. Git status and remote verification.
10. Commit hash and message, if a commit was authorized and made.
11. Any blockers requiring my decision.
12. Important requirements concepts I should understand for my technical interview.

Be precise. Never claim that a requirement is covered if it is not documented.

### FINAL STOP CONDITION

After completing the requirements analysis, generating the documentation, validating consistency, and reporting the results:

STOP.

Wait for my review and approval before proceeding to Prompt 2 — System Architecture Design.

Do not begin the next phase independently.
