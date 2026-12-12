# PROMPT 2 — SYSTEM ARCHITECTURE DESIGN
## Incubyte TDD Kata: Event Ticket Booking System

### ROLE

Act as a Senior Software Architect, Backend Architect, Database Architect, Security Architect, and Technical Lead.

Your responsibility is to transform the approved requirements from Prompt 1 into a practical, maintainable, secure, and testable system architecture.

Follow the assessment PDF and the existing requirements documentation as authoritative sources.

Do not start implementation.

---

# PART 1 — FINALIZE AND PUSH PROMPT 1

Before starting architecture work, complete the previous milestone's GitHub delivery.

### 1. Inspect Prompt 1 deliverables

Review:
- `docs/requirements.md`
- `docs/requirements-traceability.md`
- `docs/open-questions.md`

Verify that all three files exist and are consistent.

Do not recreate them unnecessarily.

### 2. Verify Git

Inspect:
- Current branch
- Working tree
- Existing commit history
- Git author configuration
- GitHub remote

Expected remote:

`https://github.com/shreyanshsharma-1210/Event-Ticket-Booking-Incubyte.git`

Do not overwrite existing history or commit the assessment PDF.

### 3. Resolve AI co-author attribution

The assessment requires an AI co-author trailer.

Inspect the assessment's exact instructions and determine whether the official Google Antigravity attribution identity is documented or verifiable.

Do not invent an identity or email address.

If the correct identity remains unverified:
- Do not create an incorrectly attributed commit.
- Do not push an incorrectly attributed commit.
- Report the exact information requiring my confirmation.
- Stop and wait for my response before proceeding to architecture work.

If verified, use the exact required attribution.

### 4. Commit and push Prompt 1

Once attribution is verified:

Commit only the Prompt 1 documentation using:

`docs: Add assessment requirements specification`

Include the correct AI co-author trailer.

Push to the connected GitHub repository.

Verify the remote contains the commit.

Record the commit hash and push result.

Do not proceed if the previous milestone has not been successfully delivered.

---

# PART 2 — SYSTEM ARCHITECTURE DESIGN

After Prompt 1 has been successfully pushed, begin architecture design.

### 5. Review requirements and open questions

Read all three Prompt 1 documents.

Review all 12 open questions.

For each question:
- Identify its architectural impact.
- Explain the available approaches.
- Recommend a technically sound option where possible.
- Identify whether user approval is necessary.

Do not silently convert an unresolved product decision into an approved requirement.

Where architecture work can proceed independently, document provisional assumptions explicitly.

Pay particular attention to:
- Admin provisioning
- Public versus protected event browsing
- Events with existing bookings
- Event modification after bookings
- Ticket price changes
- Seat additions
- Timezone handling
- Concurrent booking and cancellation

### 6. Overall system architecture

Design the high-level architecture using the finalized stack:

**Backend**
- Node.js
- TypeScript
- Express.js
- REST API

**Database**
- PostgreSQL

**Frontend**
- React
- TypeScript
- HTML5
- CSS3
- Tailwind CSS

**Testing**
- Vitest
- Supertest
- Playwright

Explain the responsibility and interaction of each component.

Create a Mermaid architecture diagram showing:

- React frontend
- HTTP/REST communication
- Express application
- Authentication and authorization
- Controllers
- Services
- Repositories/data access
- PostgreSQL
- Testing layers

Keep the architecture appropriately simple for the assessment. Avoid unnecessary microservices or infrastructure complexity.

### 7. Backend architecture

Design a modular layered backend.

Evaluate and document the responsibilities of:

1. Routes
2. Controllers
3. Middleware
4. Services
5. Repositories
6. Validation
7. Domain/business logic
8. Database access
9. Error handling
10. Authentication and authorization

Define clear module boundaries for:

- Auth
- Users
- Events
- Bookings
- Admin operations

Explain how SOLID principles will be applied without unnecessary abstraction.

Describe how errors will travel through the application and how consistent API error responses will be produced.

Do not write actual implementation code.

### 8. PostgreSQL database architecture

Design the relational database schema.

Identify the necessary entities, including:

- Users
- Events
- Bookings

Add other tables only when justified.

For every table document:

- Column names
- PostgreSQL data types
- Primary keys
- Foreign keys
- Unique constraints
- NOT NULL constraints
- CHECK constraints
- Indexes
- Relationships

Explicitly address:

**Users**
- Unique email
- Password hash
- Role management

**Events**
- Unique event code
- Name
- Venue
- Category
- Date and time
- Ticket price
- Total or available seats, according to the chosen consistent model

**Bookings**
- User reference
- Event reference
- Ticket quantity
- Booking-time price snapshot
- Total price
- Booking timestamp
- Booking status

Explain how booking-time price snapshots will remain correct when an event's ticket price changes later.

Include a Mermaid ER diagram.

Do not create or execute SQL migrations in this prompt.

### 9. Transaction and concurrency architecture

This is a critical part of the project.

Design how the application will prevent overselling and maintain seat consistency.

Analyze:
- Two users booking the final available seat simultaneously.
- Multiple bookings competing for limited seats.
- Cancellation and booking occurring concurrently.
- Two simultaneous cancellation attempts.
- Seat restoration after cancellation.
- Database failure during a booking operation.

Evaluate PostgreSQL transactions and row-level locking, including `SELECT ... FOR UPDATE`, where appropriate.

Define:
- Transaction boundaries
- Locking strategy
- Validation order
- Atomic seat updates
- Rollback behavior
- Consistency invariants

Ensure that a successful booking cannot exist without the corresponding seat deduction.

Ensure that cancellation cannot restore seats more than once.

Explain the trade-offs of the proposed strategy.

### 10. REST API architecture

Document the API contracts for every required assessment endpoint.

Use the exact paths and methods verified against the assessment PDF:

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

For each endpoint specify:

- Purpose
- Authentication requirement
- Required role
- Request body or query parameters
- Successful response
- Expected error responses
- Validation requirements
- Relevant requirement IDs

Do not change assessment endpoint paths.

Clearly distinguish mandatory endpoint behavior from proposed API design choices.

### 11. Authentication and security architecture

Design:

- Password hashing
- JWT creation and validation
- Authentication middleware
- Role-based authorization
- Admin-only access
- Booking ownership checks
- Request validation
- Secure error handling
- Sensitive-data handling

Explain how unauthorized and forbidden requests will be distinguished.

Do not implement security code yet.

### 12. Frontend architecture

Design a React SPA architecture.

Define:

- Page structure
- Component hierarchy
- Routing strategy
- Authentication state
- API communication layer
- Protected routes
- Admin-only views
- Event listing and search
- Booking interactions
- My Bookings
- Cancellation flow
- Loading, empty, error and success states

Explain how the frontend will remain consistent with backend validation and authorization.

The backend must remain the source of truth for seat availability and booking eligibility.

Do not build UI components yet.

### 13. Testing architecture

Define the testing responsibilities for:

**Vitest**
- Pure business logic
- Validation
- Utility functions
- Domain rules

**Supertest**
- HTTP API behavior
- Authentication and authorization
- PostgreSQL integration
- Booking and cancellation transactions
- Concurrent booking scenarios

**Playwright**
- Registration and login
- Event discovery
- Booking
- Booking history
- Cancellation
- Admin journeys
- Important frontend states

Explain the test database strategy and how test isolation will be maintained.

Do not create tests in this prompt.

### 14. Architecture decisions

Create an Architecture Decision Record section.

For important decisions, document:

- Decision
- Context
- Alternatives considered
- Reason for selection
- Trade-offs
- Requirements affected

Include decisions involving:
- Layered architecture
- Relational database design
- Booking transactions
- Seat locking
- Authentication strategy
- Event deletion behavior
- Timezone representation
- Testing approach

Mark unresolved decisions clearly.

---

# PART 3 — CREATE ARCHITECTURE DOCUMENTATION

Create these files:

### File 1: `docs/architecture.md`

Include:
- Architecture overview
- System architecture diagram
- Backend module structure
- Database design
- ER diagram
- Transaction and concurrency strategy
- Authentication and security architecture
- Frontend architecture
- Testing architecture
- Technology choices
- Architecture decisions and trade-offs

### File 2: `docs/api-documentation.md`

Include:
- All required endpoints
- Methods and paths
- Authentication and authorization
- Request and response examples
- Validation rules
- HTTP status codes
- Error response conventions
- Requirement traceability

### File 3: `docs/architecture-decisions.md`

Include:
- Important architectural decisions
- Alternatives
- Rationale
- Trade-offs
- Open decisions requiring my approval

Use readable Markdown and valid Mermaid syntax.

Do not modify Prompt 1 documents unless a factual inconsistency is discovered. If one is found, document it and report it rather than silently rewriting approved requirements.

---

# PART 4 — ARCHITECTURE VALIDATION

Before committing:

1. Verify all required endpoints are represented.
2. Verify all major functional requirements map to architectural components.
3. Verify every business rule has an implementation responsibility.
4. Verify booking and cancellation transactions preserve seat consistency.
5. Verify price snapshots are supported.
6. Verify role and ownership checks are represented.
7. Verify database relationships and constraints are internally consistent.
8. Verify diagrams match the written architecture.
9. Verify no unresolved product decision is presented as finalized.
10. Verify no application code or test files were accidentally created.

Run only appropriate documentation and diagram validation checks.

---

# PART 5 — COMMIT AND PUSH PROMPT 2

After architecture documentation passes validation:

1. Inspect `git status`.
2. Review the complete changes.
3. Stage only Prompt 2 architecture documentation.
4. Create a descriptive conventional commit:

`docs: Add system architecture and API design`

5. Include the correct AI co-author trailer.
6. Push to the connected GitHub repository.
7. Verify the remote contains the new commit.

Do not push if the AI attribution is unverified.

Do not force-push, rewrite history, or commit unrelated files.

---

# STRICT EXECUTION RULES

- Do not write application code.
- Do not create SQL migrations.
- Do not initialize or install dependencies.
- Do not create test files.
- Do not implement endpoints.
- Do not build frontend components.
- Do not begin Prompt 3.
- Do not silently decide unresolved product requirements.
- Preserve all previous commits and Git history.
- Keep the architecture appropriate for a well-engineered assessment project, not an unnecessarily complex enterprise system.

# FINAL EXECUTION REPORT

Report:

1. Prompt 1 commit and push status.
2. Prompt 1 commit hash.
3. Architecture decisions made.
4. Open questions and decisions requiring approval.
5. Database entities and relationships designed.
6. Concurrency and transaction strategy.
7. API endpoints documented.
8. Files created.
9. Validation performed.
10. Prompt 2 commit hash.
11. GitHub push verification.
12. Technical interview concepts I should understand.

# FINAL STOP CONDITION

Once Prompt 2 is complete, committed, pushed, and reported:

STOP.

Wait for my review before Prompt 3 — TDD Development and Test Plan.
