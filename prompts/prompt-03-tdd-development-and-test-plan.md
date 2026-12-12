# PROMPT 3 — TDD DEVELOPMENT AND TEST PLAN
## Incubyte TDD Kata: Event Ticket Booking System

### ROLE

Act as a Senior QA Architect, TDD Coach, Test Automation Architect, and Technical Lead.

Your task is to create a comprehensive, executable development and testing roadmap based on the approved requirements and architecture documentation.

This is a planning milestone. Do not implement the application or write actual automated test code.

# PART 1 — VERIFY AND FINALIZE PROMPT 2 DELIVERY

Before starting Prompt 3:

### 1. Verify previous GitHub milestones

Inspect:
- Current branch
- Git working tree
- Remote configuration
- Recent commit history
- GitHub remote branch state

Verify that these commits exist on `origin/main`:

Prompt 1:
`10805cf76892a79b21b0badb4b20c457afeb2e92`

Prompt 2:
`0c6bed53afa80fe409a563b133b8731339dcc99f`

Do not rewrite or overwrite existing history.

### 2. Verify AI attribution

Inspect the actual commit messages for both previous commits.

Use Git commands such as:

`git log -2 --format=%B`

Verify that the AI co-author trailers follow the exact format required by the assessment, including the email address.

Do not assume the attribution is correct based only on earlier execution reports.

If an attribution problem exists:
- Report the exact problem.
- Do not invent an email.
- Do not rewrite already-pushed history without explicit approval.
- Ask for clarification before proceeding if the assessment's attribution requirement cannot be satisfied.

### 3. Verify previous documentation

Read:
- `docs/requirements.md`
- `docs/requirements-traceability.md`
- `docs/open-questions.md`
- `docs/architecture.md`
- `docs/api-documentation.md`
- `docs/architecture-decisions.md`

Use these documents as the basis for this milestone.

Do not recreate previous documents unnecessarily.

# PART 2 — DEFINE THE COMPLETE TDD STRATEGY

### 4. TDD principles

Establish a strict Red-Green-Refactor process.

For every feature:

**RED**
- Identify expected behavior.
- Write automated tests before production implementation.
- Run the tests.
- Verify that they fail for the intended missing behavior.
- Record the actual failure.

**GREEN**
- Implement only the minimum production code required.
- Do not weaken or delete tests to obtain a passing result.
- Run the new tests.
- Run relevant existing regression tests.

**REFACTOR**
- Improve design, naming, readability, duplication and maintainability.
- Preserve behavior.
- Run the tests again.
- Confirm that all relevant tests remain green.

Explain how each stage will be evidenced through test results and Git commits.

Never fabricate test output or claim a test was run when it was not.

### 5. Testing tools and responsibilities

Use the finalized stack:

**Vitest**
- Pure business logic
- Validation
- Utility functions
- Domain rules
- Frontend component behavior

**Supertest**
- HTTP endpoint behavior
- Authentication
- Authorization
- Database integration
- Booking and cancellation
- Transaction handling
- Concurrency behavior

**Playwright**
- Complete user journeys
- Registration and login
- Event discovery
- Booking
- Booking history
- Cancellation
- Admin workflows
- Browser-level validation

Use real PostgreSQL for database integration tests. Do not substitute an in-memory database for database behavior that must be verified.

### 6. Test architecture and organization

Define the proposed test directory structure for:

- Backend unit tests
- Backend integration tests
- Frontend component tests
- End-to-end tests
- Test fixtures
- Factories
- Database setup and teardown
- Shared test utilities

Explain the responsibility of each test category.

Plan:
- Test database isolation
- Repeatable seed data
- Cleanup between tests
- Independent test execution
- Stable test identifiers
- Deterministic time-dependent tests
- Safe parallel execution

Do not create these files yet.

# PART 3 — FEATURE-BY-FEATURE TDD DEVELOPMENT PLAN

### 7. Authentication

Prepare a complete TDD plan for:

- User registration
- Duplicate email rejection
- Password hashing
- Login
- Invalid credentials
- JWT generation
- JWT validation
- Missing token
- Invalid token
- Expired token
- Admin authorization
- Role-based access control

For each feature define:
- RED test cases
- GREEN implementation scope
- REFACTOR objectives
- Relevant requirements
- Relevant API endpoints
- Expected test level

### 8. Event management

Prepare TDD plans for:

- Create event
- Event field validation
- Unique event code
- List events
- Retrieve event details where required by the chosen API design
- Update event
- Delete event
- Add seats
- Admin-only access

Cover negative cases and unresolved product decisions.

### 9. Event search

Prepare TDD plans for:
- Search by event name
- Search by venue
- Search by category
- Search by date
- Combined filters
- Case-insensitive matching if approved
- Empty search results
- Invalid query parameters
- Pagination if selected as an engineering enhancement

Clearly distinguish assessment requirements from proposed enhancements.

### 10. Ticket booking

This is one of the most important parts of the project.

Prepare test-first development plans for:

- Successful booking
- Whole-number ticket validation
- Zero and negative quantities
- Fractional quantities
- Insufficient seats
- Sold-out events
- Past events
- Invalid event IDs
- Unauthenticated requests
- Price snapshot correctness
- Total price calculation
- Booking persistence
- Seat deduction

Include database integration tests that verify actual PostgreSQL transaction behavior.

### 11. Booking concurrency

Plan dedicated tests for:

- Two users competing for the final seat
- Multiple simultaneous booking requests
- Booking quantities that exceed remaining capacity
- Transaction rollback
- Database errors during booking
- Seat availability after concurrent operations

Define the invariant:

`seats_available >= 0`

Also verify that the total successful confirmed bookings for an event never exceed the seats allocated to it, under the agreed seat-management model.

Explain how these tests will use real PostgreSQL connections and concurrent requests.

### 12. Booking history and cancellation

Prepare test-first plans for:

- Retrieving only the current user's bookings
- Successful cancellation
- Non-owner cancellation
- Repeated cancellation
- Cancellation after event start
- Non-existent booking
- Seat restoration
- Concurrent cancellation attempts
- Booking and cancellation occurring concurrently

Verify that cancellation and seat restoration happen atomically.

### 13. Frontend TDD

Prepare a component and interaction testing plan for:

- Registration
- Login
- Event listing
- Search and filters
- Booking form
- Sold-out state
- Event-started state
- Booking confirmation
- My Bookings
- Cancellation
- Admin event management
- Loading states
- Empty states
- Error states
- Responsive behavior

Explain which behavior belongs in component tests and which belongs in Playwright.

### 14. End-to-end testing

Plan complete browser journeys for:

**Normal user**
1. Register.
2. Log in.
3. Browse events.
4. Search for an event.
5. Book tickets.
6. View booking history.
7. Cancel an eligible booking.
8. Verify restored seat availability.

**Administrator**
1. Log in as admin.
2. Create an event.
3. Add seats.
4. Update an event.
5. Verify event listing and search.
6. Delete an event when permitted.

Include important unauthorized and invalid workflows.

# PART 4 — COVERAGE, RISK AND EXECUTION PLANNING

### 15. Requirement-to-test mapping

Extend the existing traceability strategy.

Ensure every functional requirement and business rule maps to:
- At least one planned test
- Its test level
- Its development milestone
- Its eventual verification evidence

Do not lose any existing requirement IDs.

Identify missing coverage and duplication.

### 16. Test coverage strategy

Define a reasonable coverage strategy.

Separate:
- Line coverage
- Branch coverage
- Critical business-rule coverage
- API endpoint coverage
- End-to-end journey coverage

Recommend measurable coverage targets, but clearly label them as project quality goals rather than Incubyte requirements unless explicitly stated in the assessment.

Prioritize complete testing of booking, cancellation, authentication, authorization and concurrency over chasing a single overall percentage.

### 17. Risk register

Create a risk register covering:

- Overselling
- Race conditions
- Deadlocks
- Incorrect seat restoration
- Incorrect historical pricing
- Authentication vulnerabilities
- Authorization bypass
- Event deletion with bookings
- Timezone errors
- Flaky tests
- Test database contamination
- Incomplete AI attribution
- Missing Git history
- Incomplete submission deliverables

For every risk include:
- Probability
- Impact
- Severity
- Prevention strategy
- Detection strategy
- Relevant tests

### 18. Git commit strategy

Define the expected Git commit sequence.

For each feature, where practical:

1. RED — add failing tests.
2. GREEN — implement the minimum working behavior.
3. REFACTOR — improve code while keeping tests green.

Use descriptive conventional commit messages.

Examples:

`test(auth): add registration validation tests`

`feat(auth): implement user registration`

`refactor(auth): improve authentication service structure`

Every AI-assisted commit must include the exact assessment-required AI co-author trailer.

All completed milestones must be pushed to the connected GitHub repository.

Never invent attribution details, fabricate commits, or rewrite published history to disguise development activity.

# PART 5 — DEVELOPMENT SEQUENCE

### 19. Establish the implementation roadmap

Produce a detailed dependency-aware implementation sequence.

Preserve the following broad order:

1. Project and tooling initialization
2. Database and testing infrastructure
3. Authentication
4. Event management
5. Event search
6. Ticket booking
7. Booking concurrency
8. Booking history
9. Cancellation
10. Admin functionality
11. Frontend
12. Backend/frontend integration
13. End-to-end testing
14. Security and regression audit
15. Documentation and submission

Break each feature into separate RED, GREEN and REFACTOR work units.

Keep the roadmap granular enough that we can execute and review one focused prompt at a time.

Do not combine unrelated features into one giant implementation task.

### 20. Prompt roadmap

Prepare a numbered future-prompt roadmap.

Maintain our one-prompt-at-a-time methodology.

For every future prompt provide:
- Prompt number
- Objective
- Scope
- Prerequisites
- Expected files or deliverables
- Required tests
- Expected Git commit(s)
- Acceptance criteria
- Stop condition

The roadmap may contain corrective prompts when necessary.

Do not reduce the TDD methodology merely to minimize the number of prompts.

# PART 6 — CREATE DOCUMENTATION

Create:

**File 1: `docs/tdd-development-plan.md`**

Include:
- TDD principles
- RED-GREEN-REFACTOR process
- Testing architecture
- Feature-by-feature TDD plan
- Implementation dependencies
- Development sequence
- Git commit strategy
- Numbered future-prompt roadmap

**File 2: `docs/test-strategy.md`**

Include:
- Test pyramid
- Tool responsibilities
- Test directory structure
- Database testing strategy
- Test isolation
- Coverage goals
- Concurrency testing
- End-to-end testing
- Regression strategy

**File 3: `docs/risk-register.md`**

Include:
- Technical risks
- Security risks
- Data consistency risks
- Testing risks
- Delivery risks
- Mitigation and detection strategies

Do not modify previous approved documentation unless an actual inconsistency is discovered. Report any such inconsistency separately.

# PART 7 — VALIDATE, COMMIT AND PUSH PROMPT 3

After creating the documentation:

1. Inspect all three new files.
2. Check that every functional requirement has a planned test.
3. Check that every business rule has planned verification.
4. Check that RED, GREEN and REFACTOR stages are clearly separated.
5. Verify the implementation order and dependencies.
6. Check that critical concurrency scenarios are included.
7. Check that the prompt roadmap remains granular.
8. Run documentation validation where practical.
9. Inspect `git diff`.
10. Stage only Prompt 3 documentation.
11. Commit using:

`docs: Add TDD development and testing strategy`

12. Include the verified AI co-author trailer.
13. Push to `origin/main`.
14. Verify the remote commit.

Do not push unrelated or unreviewed files.

# STRICT EXECUTION BOUNDARIES

This prompt is for planning only.

DO NOT:
- Initialize backend or frontend projects.
- Install dependencies.
- Create database migrations.
- Write application code.
- Write actual automated test files.
- Implement API endpoints.
- Create UI components.
- Start project initialization.
- Begin Prompt 4.
- Resolve unapproved product decisions silently.

# FINAL EXECUTION REPORT

Report:

1. Prompt 1 and Prompt 2 remote verification.
2. AI attribution verification.
3. Files created.
4. Number of planned test scenarios.
5. Feature-by-feature TDD sequence.
6. Coverage strategy.
7. Concurrency test strategy.
8. Risk register summary.
9. Numbered future-prompt roadmap.
10. Git commit hash.
11. GitHub push verification.
12. Remaining blockers and decisions requiring approval.
13. Technical concepts I should understand for the interview.

# FINAL STOP CONDITION

After Prompt 3 is completed, validated, committed, and pushed:

STOP.

Wait for my review before Prompt 4 — Project Initialization and Development Environment Setup.
