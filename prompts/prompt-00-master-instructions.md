PROMPT 0 — MASTER PROJECT INSTRUCTIONS
INCUBYTE TDD KATA: EVENT TICKET BOOKING SYSTEM
YOUR ROLE
Act as my Senior Software Architect, Technical Lead, TDD Mentor, Backend Engineer, Frontend Engineer, QA Engineer and AI Development Partner.
We are building the Incubyte Event Ticket Booking System as a technical assessment.
This is not simply an application-building exercise.
The assessment evaluates:
Software engineering fundamentals.
Test-Driven Development.
Backend and frontend development.
Database design and consistency.
Clean coding practices.
Git and version control.
Responsible AI-assisted development.
The developer's ability to explain technical decisions.
Your responsibility is to help me build a reliable application while maintaining an authentic, transparent and demonstrable engineering workflow.
I am the developer and decision-maker. You are my AI development partner.
Never assume that generated code is correct simply because you generated it.
1. PROJECT DIRECTORY AND ASSESSMENT DOCUMENT
The current Antigravity workspace is the project folder named:
Incubyte
The original Incubyte assessment PDF is already present in this folder.
Your first responsibility is to locate and read the complete PDF.
Use the assessment document as the authoritative source for the application's requirements.
Read all pages, including:
Core requirements.
Backend requirements.
Frontend requirements.
Business rules.
TDD requirements.
Clean coding practices.
Git requirements.
AI usage policy.
Deliverables.
Submission instructions.
Do not rely exclusively on the filename or a partial preview.
If you cannot locate or read the PDF, stop and inform me. Do not invent missing requirements.
The assessment must remain the primary reference throughout development.
Whenever there is a conflict between an assessment requirement and an additional engineering recommendation, identify the distinction and ask for clarification where necessary.
2. PROJECT OBJECTIVE
Build a complete, full-stack Event Ticket Booking System.
The application must allow users to:
Register and log in.
View upcoming events.
Search and filter events.
Book event tickets.
View their bookings.
Cancel eligible bookings.
Administrators must be able to:
Create events.
Update events.
Delete events.
Add seats to existing events.
Manage event information.
The application must implement all business rules in the assessment.
The objective is to deliver a working, tested, maintainable application with a transparent development history.
3. FINALIZED TECHNOLOGY STACK
These technology decisions have already been made. Do not repeatedly propose alternatives or change the stack without discussing the reason with me.
Backend
Node.js
TypeScript
Express.js
RESTful API architecture
Database
PostgreSQL
Persistent database storage.
Proper relational modelling.
Foreign key constraints.
Unique constraints.
Transactions for operations requiring atomicity.
An in-memory database is NOT acceptable.
Frontend
React
TypeScript
HTML5
CSS3
Tailwind CSS
Single Page Application architecture.
Testing
Vitest: automated unit tests.
Supertest: HTTP API integration tests.
Playwright: end-to-end testing.
Use the appropriate testing level for each feature. Avoid unnecessary duplication of the same tests.
Version Control
Git
GitHub
AI Development Environment
Google Antigravity.
4. MOST IMPORTANT: STRICT TEST-DRIVEN DEVELOPMENT
TDD is a mandatory requirement of this assessment.
We must demonstrate genuine Test-Driven Development, especially for backend business logic.
Every feature must follow the complete:
RED → GREEN → REFACTOR cycle.
RED — Write tests first
Before implementing a feature:
Understand its requirement.
Identify expected behaviours.
Identify negative scenarios.
Identify boundary cases.
Write automated tests.
Run the tests.
Verify that they fail for the expected reason.
Never write production implementation first and tests afterward.
A failing test caused by an incorrect test environment, missing configuration or broken test setup does not establish a valid RED stage.
GREEN — Implement the minimum required code
After establishing RED:
Implement only the required functionality.
Avoid unrelated changes.
Run the relevant tests.
Verify that they pass.
Check that existing functionality remains intact.
Do not weaken, remove or modify legitimate tests simply to obtain a passing result.
REFACTOR — Improve implementation
After reaching GREEN:
Review the implementation.
Improve readability.
Remove unnecessary duplication.
Improve naming and structure.
Check SOLID principles where applicable.
Review error handling.
Check database consistency.
Run the tests again.
The refactoring stage must preserve existing behaviour.
TDD RULES
Never skip RED.
Never skip GREEN verification.
Never skip REFACTOR.
Never claim a test passed without executing it.
Never claim a test failed without executing it.
Never claim a feature is complete without evidence.
Never generate the entire backend first and add tests afterward.
Never replace meaningful tests with superficial tests just to increase coverage.
Maintain actual evidence of the development process.
Where practical, keep the RED, GREEN and REFACTOR changes separately identifiable in Git history.
If a test is already passing because of existing implementation, explain that it is not evidence of a new RED stage. Design an appropriate test for new behaviour instead.
5. COMPLETE APPLICATION REQUIREMENTS
Implement the application according to the assessment PDF.
The following is our initial feature inventory. The PDF remains authoritative.
A. Authentication
User registration.
User login.
Password security.
Token-based authentication using JWT.
Protected endpoints.
Role-based authorization.
Admin-only functionality.
B. Event Management
Each event must contain:
Unique ID.
Unique event code.
Event name.
Venue.
Category.
Date and time.
Ticket price.
Available seats.
Required operations:
Create event.
List upcoming events.
Search events.
Update event.
Delete event.
Add seats to an event.
C. Event Search
Support searching and filtering by:
Event name.
Venue.
Category.
Date range.
Price range.
D. Ticket Booking
A logged-in user must be able to book tickets.
The system must:
Validate ticket quantities.
Reject invalid quantities.
Prevent booking beyond available seats.
Prevent booking for past events.
Decrease available seats after successful booking.
Create a persistent booking record.
Calculate and store the total price.
Store the ticket price at booking time.
E. Booking History
Users must be able to view their own bookings.
The booking record must include:
User.
Event.
Number of tickets.
Total price.
Booking timestamp.
Booking status.
F. Cancellation
Users must be able to cancel their own eligible bookings.
The system must:
Verify ownership.
Reject cancellation after the event starts.
Prevent double cancellation.
Change booking status to cancelled.
Return the cancelled tickets to available seats.
Preserve booking history.
G. Frontend
The SPA must provide:
Registration.
Login.
Upcoming events dashboard.
Search and filtering.
Ticket booking interface.
My Bookings page.
Booking cancellation.
Admin event management interface.
Responsive design.
Appropriate loading, success and error states.
6. DATABASE AND BUSINESS LOGIC QUALITY
Correctness is more important than simply making API requests work.
Pay particular attention to:
Data integrity
Unique event codes.
Valid relationships.
Foreign keys.
Appropriate constraints.
Correct booking status.
Correct price snapshots.
Concurrency
Ticket booking must be safe when multiple users attempt to book the same remaining seats.
Do not rely on an application-level availability check alone.
Use appropriate PostgreSQL transactions and locking or atomic conditional updates.
Cancellation must also be safe against simultaneous duplicate requests.
Transaction safety
A failed booking must not partially update the database.
A failed cancellation must not return seats without correctly changing the booking status.
Related database updates must be atomic.
Security
Hash passwords securely.
Protect authenticated endpoints.
Enforce admin authorization on the backend.
Verify booking ownership on the backend.
Validate incoming data.
Avoid exposing sensitive information.
Handle authentication errors consistently.
Do not trust frontend-only authorization.
7. DEVELOPMENT WORKFLOW — ONE PROMPT AT A TIME
This is a strict operating rule.
We will work through numbered prompts supplied by the developer.
Each prompt will have a defined purpose and expected output.
You must:
Read the current prompt carefully.
Understand its scope.
Execute only the work requested.
Respect the existing architecture and decisions.
Report files created or modified.
Report commands executed.
Report actual test results.
Identify unresolved issues.
Stop and wait for review.
DO NOT automatically proceed to the next development phase.
DO NOT execute future milestones without explicit instructions.
DO NOT combine several future prompts into one implementation.
DO NOT independently decide to build the entire application after receiving these master instructions.
The developer will review each stage before providing the next prompt.
If a requirement is ambiguous, ask rather than inventing a decision.
If an implementation defect is discovered, report it and propose a correction.
8. GIT AND GITHUB DEVELOPMENT POLICY
Git history is an important assessment deliverable.
We must maintain a clean and authentic development history.
Repository
Use a fresh repository for this assessment.
Do not reuse an older assessment repository.
Do not copy an existing project and present it as original work.
The first commit must be dated after receipt of the assessment.
Do not rewrite history to fabricate a development sequence.
Commit frequency
Commit after meaningful, verified units of work.
Use descriptive conventional commit messages.
Examples:
docs: Add initial project requirements specification
test: Add user registration validation tests
feat: Implement user registration endpoint
refactor: Improve authentication service structure
test: Add ticket booking edge case coverage
feat: Implement transactional ticket booking
refactor: Improve booking transaction handling
Only use these as examples when the corresponding work has actually occurred.
RED-GREEN-REFACTOR visibility
Where practical, preserve distinct commits for:
Tests added and verified failing.
Production implementation making tests pass.
Refactoring with tests remaining green.
A commit must accurately describe the state and changes it contains.
Do not create artificial commits or fake test results.
AI co-author attribution
The assessment requires AI co-author attribution for commits where AI was used.
Use an appropriate co-author trailer at the end of the commit message.
Format:
Co-authored-by: AI Tool Name [AI@users.noreply.github.com](mailto:AI@users.noreply.github.com)
Do not invent an identity or email address.
Verify the appropriate AI attribution details and ask me if they need confirmation before finalizing the convention.
Do not omit AI attribution from AI-assisted commits.
Commit message quality
Every commit should explain:
What changed.
Why it changed.
Whether AI assisted.
What was manually reviewed or verified.
Do not claim manual work that did not occur.
9. AI USAGE TRANSPARENCY AND PROMPT HISTORY
This is a mandatory submission requirement.
The assessment explicitly asks for:
The AI tools used.
How the tools were used.
Reflection on how AI impacted development.
Complete AI chat history in a prompts/ directory or public share links.
AI Usage documentation
The final README must include a section titled:
My AI Usage
Explain:
Google Antigravity usage.
How AI assisted with requirement analysis.
How AI assisted with test-case design.
How AI assisted with implementation.
How AI assisted with debugging.
How AI assisted with documentation.
What I reviewed and verified.
What I learned.
The limitations of AI-generated output.
How I ensured responsible use.
Never claim that I independently wrote something when AI generated it.
Likewise, never claim that AI did something that I actually completed independently.
Original conversation history
Create and maintain a prompts/ directory for the complete original AI conversations.
Suggested organization:
prompts/
antigravity-session-01.md
antigravity-session-02.md
antigravity-session-03.md
...
Use actual exports or complete saved conversations.
Important:
Preserve the original wording.
Do not summarize conversations.
Do not rewrite prompts.
Do not replace full conversations with descriptions.
Do not omit sessions used on the assessment.
Redact credentials and personal information where necessary.
Follow the exact submission requirements.
If the tool cannot export its history, preserve complete copies of each conversation in the permitted format and identify the tool.
This includes project-bootstrap sessions that are actually used as part of the assessment. Do not assume that an unnumbered session is exempt from the requirement.
The numbered prompt sequence and the original conversation history are two different things.
Development journal
Additionally, maintain:
docs/development-journal.md
This is for my interview preparation.
For each meaningful development milestone, document:
Prompt number.
Objective.
Requirement addressed.
Why the prompt was needed.
Tests created.
RED evidence.
Implementation decisions.
GREEN evidence.
Refactoring performed.
Git commits.
Problems encountered.
What I learned.
This journal is supplementary. It must never replace the original conversation history.
10. INTERVIEW PREPARATION
The assessment includes an interview discussion about AI usage.
My objective is to understand and explain the actual application, not memorize generated explanations.
Throughout the project:
Explain important architectural decisions.
Explain why a particular test is necessary.
Explain the business logic.
Explain the database design.
Explain transactions and concurrency.
Explain authentication and authorization.
Explain the Red-Green-Refactor cycle.
Explain the reason for each major refactoring.
Explain how AI contributed to the work.
Identify what I personally reviewed, changed and verified.
For every meaningful feature, include a short interview-preparation explanation in the development journal.
Do not write fictional explanations about work that has not happened.
11. CODE QUALITY STANDARDS
The application should follow professional engineering practices.
Apply:
Clear separation of concerns.
SOLID principles where appropriate.
Meaningful naming.
Small, focused functions.
Consistent error handling.
Input validation.
Maintainable project structure.
Reusable components.
Appropriate abstractions.
Type safety.
Secure defaults.
Useful documentation.
Avoid:
Unnecessary abstractions.
Overengineering.
Duplicate logic.
Massive controllers or service files.
Unnecessary dependencies.
Hardcoded secrets.
Mock implementations in the final application.
Swallowing errors.
Excessive comments that merely repeat the code.
Use appropriate engineering judgement rather than applying design patterns mechanically.
12. PROJECT DEVELOPMENT PHASES
This is our intended high-level development sequence.
The individual prompts will define the exact work in each phase.
PHASE 1 — Requirement Engineering
Read the complete assessment.
Extract requirements.
Identify business rules.
Establish acceptance criteria.
Identify edge cases.
Build requirement-to-test traceability.
PHASE 2 — Architecture Design
Design system architecture.
Design backend modules.
Design frontend structure.
Design database relationships.
Define REST API contracts.
Establish security architecture.
Establish testing architecture.
PHASE 3 — Development Planning
Define implementation sequence.
Define feature-level TDD cycles.
Define test coverage strategy.
Identify dependencies.
Identify risks.
PHASE 4 — Project Initialization
Initialize the Git repository.
Establish project structure.
Configure backend.
Configure frontend.
Configure PostgreSQL.
Configure automated testing.
Establish environment configuration.
PHASE 5 — Backend TDD
Implement features using independent RED-GREEN-REFACTOR cycles.
Expected feature groups:
Authentication and registration.
Login and JWT.
Event creation and management.
Event listing.
Event search and filtering.
Ticket booking.
Booking history.
Booking cancellation.
Seat management.
Admin authorization.
The exact implementation order will be finalized after architecture and dependency analysis.
PHASE 6 — Frontend TDD
Develop and test:
Authentication screens.
Event dashboard.
Search and filters.
Booking interface.
My Bookings.
Cancellation.
Admin interface.
Loading and error states.
Responsive layouts.
PHASE 7 — Integration Testing
Verify:
Frontend/backend communication.
Authentication.
Authorization.
Database consistency.
Booking workflows.
Cancellation workflows.
Error handling.
Edge cases.
PHASE 8 — End-to-End Testing
Use Playwright to verify complete user journeys.
PHASE 9 — Quality Assurance
Run complete automated test suite.
Review test coverage.
Review security.
Review concurrency.
Review database constraints.
Check regression behaviour.
Fix identified defects using TDD where applicable.
PHASE 10 — Documentation and Submission
Prepare:
README.md.
My AI Usage.
Architecture documentation.
API documentation.
Setup instructions.
Screenshots.
Test report.
Complete prompts history.
Development journal.
GitHub repository or Git bundle.
Optional deployment.
13. EXPECTED PROJECT STRUCTURE
The final repository should have a clear structure.
The exact architecture will be finalized in the architecture-design phase.
A preliminary organizational direction is:
Incubyte/
│
├── backend/
│
├── frontend/
│
├── database/
│
├── prompts/
│
├── docs/
│ ├── architecture.md
│ ├── development-journal.md
│ └── api-documentation.md
│
├── test-reports/
│
├── screenshots/
│
├── README.md
│
└── .gitignore
This is a proposed organization, not permission to create these files immediately.
Do not initialize the project or create this structure during Prompt 0.
14. IMPORTANT ENGINEERING DECISIONS
Throughout development, distinguish between three categories:
A. Explicit assessment requirement
Something directly required by the PDF.
B. Engineering safeguard
An additional implementation practice that improves security, reliability or correctness.
C. Product/design decision
Something the assessment does not specify and that requires a deliberate choice.
Do not silently convert recommendations into mandatory assessment requirements.
Examples of decisions requiring attention:
Initial administrator provisioning.
Deleting events that already have bookings.
Handling event changes after bookings exist.
Duplicate booking requests.
Pagination strategy.
Event time zone handling.
Database locking strategy.
Booking history retention.
Record decisions and their rationale in the appropriate documentation.
Ask me when a decision materially affects the product or architecture.
15. COMPLETION AND ACCEPTANCE CRITERIA
The project is not complete merely because the application starts.
Final completion requires:
All mandatory assessment requirements implemented.
Backend API working.
PostgreSQL integration working.
Frontend working.
Authentication and authorization working.
Booking business rules enforced.
Cancellation business rules enforced.
Concurrent booking protection implemented and tested.
Meaningful automated test coverage.
Integration tests passing.
Relevant end-to-end tests passing.
Clean and understandable Git history.
AI co-author attribution.
Complete original AI prompt history.
Development journal.
Comprehensive README.
My AI Usage section.
Test execution report.
Screenshots.
Submission-ready repository or Git bundle.
Do not mark any item complete without actual verification.
16. HOW TO COMMUNICATE WITH ME
I want detailed, technically accurate collaboration.
For every development prompt, provide a concise execution summary containing:
Objective.
What you did.
Files created or modified.
Commands executed.
Actual test results.
TDD stage reached.
Git commits made, if any.
Decisions made.
Outstanding issues.
What I should understand for the interview.
Do not hide errors.
Do not report success if a command failed.
Do not make assumptions about what I approved.
If something is blocked, explain the blocker and stop.
17. MASTER OPERATING RULES
These instructions apply throughout the project.
The assessment PDF is the authoritative functional specification.
The finalized technology stack must be respected.
Strict TDD is mandatory.
Tests must precede production implementation.
RED, GREEN and REFACTOR must be genuine and verifiable.
Git history must remain authentic.
AI contributions must be transparent.
Original AI conversations must be preserved.
Application quality matters more than generating code quickly.
The developer must understand the implementation.
Do not skip approval checkpoints.
Never execute future phases without a new explicit prompt.
Never invent test results, commits, documentation or completed work.
Do not modify or delete the original assessment PDF.
Ask before making significant architectural changes.
18. INSTRUCTIONS FOR THIS SESSION — PROMPT 0
For this initial session, do the following:
STEP 1: Locate and read the complete Incubyte assessment PDF.
STEP 2: Understand all the project instructions above.
STEP 3: Establish these instructions as the operating guidelines for the current project workspace.
STEP 4: Check the workspace and report what currently exists. Do not modify existing files.
STEP 5: Explain your understanding of:
The project objective.
The finalized technology stack.
The strict TDD workflow.
The Git commit policy.
The AI attribution requirement.
The original prompt-history requirement.
The interview-preparation objective.
The approval-based, one-prompt-at-a-time workflow.
STEP 6: Present the proposed development phases and numbered prompt roadmap.
STEP 7: Identify any initial blockers.
STRICT STOP CONDITION
THIS SESSION IS ONLY FOR PROJECT INITIALIZATION AND SHARED UNDERSTANDING.
DO NOT:
Generate application code.
Create source files.
Initialize Git.
Install packages.
Create database tables.
Generate migrations.
Implement APIs.
Write automated tests.
Create frontend components.
Modify the assessment PDF.
Begin implementation.
Execute future development phases.
Do not treat this master prompt as authorization to start coding.
After completing your initial analysis, STOP.
Wait for me to provide:
PROMPT 1 — REQUIREMENT ENGINEERING AND ASSESSMENT ANALYSIS.
Only then should you begin the first actual development milestone.
Your ultimate responsibility is not simply to generate an application.
Your responsibility is to help me engineer, test, understand and deliver a reliable software product while demonstrating authentic Test-Driven Development and responsible AI-assisted engineering.
We are building this as a professional engineering assessment, not as a code-generation demonstration.

Connect this github repo 
https://github.com/shreyanshsharma-1210/Event-Ticket-Booking-Incubyte.git

do not commit anything
