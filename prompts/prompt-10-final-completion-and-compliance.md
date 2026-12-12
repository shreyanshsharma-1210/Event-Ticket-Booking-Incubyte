# PROMPT 10 — FINAL PROJECT COMPLETION, ASSESSMENT COMPLIANCE & SUBMISSION READINESS

## ROLE

Act as a senior software engineer, QA lead, technical documentation specialist, and assessment compliance auditor.

This is the final planned milestone for the Incubyte Event Ticket Booking System.

Your responsibility is to take the existing implementation through final verification, resolve genuine outstanding issues, prepare complete submission documentation, and establish whether the project satisfies the original Incubyte assessment.

**Do not assume the project is compliant simply because previous milestones passed. Verify the actual code, tests, database, Git history, and submission artifacts.**

TDD remains compulsory for all newly discovered implementation defects.

---

# PHASE 1 — VERIFY PROMPT 9 DELIVERY

Expected latest commit:

`f3407bcc3c35ee7623205968fa21c66532b4f4d0`

Before making changes:

1. Verify branch `main`.
2. Verify the expected commit on local and `origin/main`.
3. Confirm the working tree is clean.
4. Inspect Prompt 9 commits and their actual diffs.
5. Verify the Prompt 8 TDD audit document.
6. Inspect Playwright configuration and test files.
7. Verify the screenshots exist and are valid.
8. Run the current frontend, backend unit, backend integration, and E2E test suites.

Do not rewrite Git history or discard existing work.

If the expected commit is missing, stop and report the discrepancy.

---

# PHASE 2 — FINAL TDD AND QUALITY AUDIT

Review the actual implementation and test evidence.

Pay particular attention to:

- Prompt 8 RED/GREEN/REFACTOR evidence.
- Prompt 9 corrective TDD commits.
- Behavioural test assertions versus module-import failures.
- Booking transaction and cancellation behavior.
- Admin authorization.
- Cross-user data isolation.
- Database concurrency and rollback.
- Frontend session handling.
- Search and combined filters.
- Error handling and validation.

Create:

`docs/final-quality-audit.md`

Document:

- What was verified.
- What remains unverified.
- Known historical TDD evidence limitations.
- Any remaining test gaps.
- Security and data-integrity findings.
- Corrective actions.

Do not manufacture missing historical RED/GREEN/REFACTOR evidence.

If any real implementation defect is discovered, fix it using:

**RED → GREEN → REFACTOR**

Write the failing test first, demonstrate the expected failure, implement the correction, and refactor only after the tests pass.

Do not change working functionality without a test-backed reason.

---

# PHASE 3 — DATABASE AND ENVIRONMENT READINESS

Inspect the existing database configuration and deployment setup.

The project currently has a verified isolated Supabase `integration_test` schema.

Production/development `public` schema migrations and admin seeding were deferred to this milestone.

Verify:

1. Migration files are complete and correctly ordered.
2. Migrations are repeatable where intended.
3. Database constraints and indexes match the application requirements.
4. The application can connect using documented environment variables.
5. The admin seed process is documented and secure.
6. Test database isolation remains enforced.
7. Production and test database configurations cannot be confused accidentally.

### Critical database safety rules

- Never run integration-test cleanup against `public`.
- Never delete existing production or user data.
- Inspect the target schema before applying migrations.
- Do not drop or reset existing tables.
- Do not expose database credentials.
- Do not commit `.env` files or secrets.
- Do not create an admin account with hardcoded credentials.

If the intended production/development schema is empty and safe for initial migration, apply the migration using the documented migration process.

If it contains existing data, unexpected tables, or potentially destructive conflicts, stop before making changes and report the exact issue. Do not silently modify the schema.

Document the migration and admin-provisioning procedure.

---

# PHASE 4 — FINAL ASSESSMENT COMPLIANCE AUDIT

Reopen and read the original uploaded Incubyte Event Ticket Booking System assessment PDF.

Do not rely solely on earlier summaries.

Create:

`docs/final-assessment-compliance.md`

Audit every requirement in the original assessment.

## A. Backend API compliance

Verify all 11 required endpoints:

1. `POST /api/auth/register`
2. `POST /api/auth/login`
3. `POST /api/events`
4. `GET /api/events`
5. `GET /api/events/search`
6. `PUT /api/events/:id`
7. `DELETE /api/events/:id`
8. `POST /api/events/:id/book`
9. `POST /api/events/:id/add-seats`
10. `GET /api/bookings/me`
11. `POST /api/bookings/:id/cancel`

For each endpoint document:

- Implemented route.
- Authentication requirements.
- Authorization requirements.
- Request validation.
- Success response.
- Error handling.
- Corresponding tests.

Do not mark an endpoint complete merely because a route exists. Verify its actual behavior.

## B. Business-rule compliance

Verify every required business rule, including:

- Unique event codes.
- Duplicate event rejection.
- Ticket quantity must be an integer greater than or equal to one.
- Requested quantity cannot exceed available seats.
- Invalid booking requests do not modify seat availability.
- Past events cannot be booked.
- Booking persists user, event, quantity, total price, timestamp, and status.
- Booking-time price snapshot is preserved.
- Only booking owners may cancel.
- Cancellation is allowed only before event start.
- Cancellation restores seats exactly once.
- Double cancellation is rejected.

Include evidence from code and tests.

## C. Frontend compliance

Verify:

- Registration and login.
- Upcoming events homepage.
- Event search and filtering.
- Ticket quantity selection.
- Sold-out and started-event behavior.
- My Bookings.
- Eligible cancellation.
- Admin event creation.
- Admin event editing.
- Admin event deletion.
- Admin seat addition.
- Responsive behavior.
- Error, loading, and empty states.

## D. Technical and process compliance

Verify:

- Permitted technology stack.
- Persistent database.
- Maintainable project structure.
- Meaningful automated tests.
- TDD commit history.
- Documentation.
- Git history and remote repository.
- AI usage transparency.
- Raw AI chat history archive.
- Submission instructions.

Use this status vocabulary:

- PASS — verified with evidence.
- PARTIAL — implemented but not fully verified.
- FAIL — missing or incorrect.
- NOT APPLICABLE — genuinely not required.

Do not mark uncertain items as PASS.

Include evidence paths, commit hashes, and test references wherever possible.

---

# PHASE 5 — README AND PROJECT DOCUMENTATION

Complete the root `README.md`.

It must contain:

1. Project title and description.
2. Key features.
3. Technology stack.
4. Architecture overview.
5. Repository structure.
6. Prerequisites.
7. Installation instructions.
8. Environment configuration.
9. Database setup and migrations.
10. Admin provisioning.
11. Backend startup.
12. Frontend startup.
13. Test execution commands.
14. Playwright E2E execution.
15. API endpoint overview.
16. Security and authorization overview.
17. Known limitations.
18. Assessment compliance report link.
19. My AI Usage section.

Instructions must work on a clean local setup.

Do not include real credentials, private URLs, tokens, or passwords.

## My AI Usage

Create a clear and honest section titled:

`## My AI Usage`

Describe:

- How AI assistance was used during planning.
- Requirements analysis.
- Architecture and API design.
- Test-first implementation assistance.
- Debugging and refactoring.
- Documentation.
- QA and E2E test development.
- Human review and validation.
- The limitations of AI-generated suggestions.
- How correctness was verified through tests and manual review.

Do not claim that AI did no implementation work if it did.

Do not misrepresent AI contributions.

---

# PHASE 6 — DEVELOPMENT JOURNAL AND TEST REPORTS

Create:

`docs/development-journal.md`

Include the actual project progression:

- Initial setup.
- Requirements engineering.
- Architecture.
- TDD strategy.
- Project initialization.
- Database implementation.
- Authentication and event management.
- Booking and concurrency.
- Frontend implementation.
- Prompt 8 TDD audit and corrective work.
- Playwright integration.
- Final QA and compliance.

Use actual commit history and project evidence.

Do not invent dates, events, test outcomes, or human contributions.

Create a `test-reports/` directory containing useful final test reports.

Include:

- Frontend unit test results.
- Backend unit test results.
- Backend integration test results.
- Playwright E2E results.
- Build and typecheck results.
- Lint and formatting results.

Each report must identify the command, actual result, and execution status.

Do not create reports that merely repeat planned or previously claimed results. Execute the relevant commands before recording final results.

---

# PHASE 7 — RAW AI CONVERSATION ARCHIVE

The original assessment requires all AI chat histories to be included in the root `prompts/` directory, in their original exported/saved formats, or through public share links.

This requirement must be treated seriously.

1. Inspect the existing `prompts/` directory.
2. Identify all available AI conversation exports and saved session histories.
3. Include every available relevant session in its original format.
4. Preserve original content and ordering.
5. Do not summarize, rewrite, shorten, or convert raw conversations.
6. Do not fabricate missing conversation histories.
7. Do not create files pretending to be raw exports when they are only reconstructed prompts.
8. Preserve supported original formats such as `.md`, `.json`, `.jsonl`, or `.txt`.
9. If public share links are used, verify that they actually open and are accessible.
10. Document any unavailable session or export limitation honestly.

Include the actual prompts used with Antigravity and relevant AI-assisted development sessions where available.

**Important:** The assessment asks for all AI chat histories, not just the final development prompts. Do not claim full compliance if only selected prompts are archived.

Do not include secrets, passwords, tokens, or private credentials in the archive. If an original export contains sensitive credentials, stop and report the issue rather than silently altering the raw export.

Update the README with the archive location and format.

---

# PHASE 8 — FINAL TESTING

Run the full final validation suite:

1. Frontend unit/component tests.
2. Backend unit tests.
3. Backend integration tests.
4. Playwright E2E tests.
5. TypeScript typecheck.
6. Production build.
7. Lint.
8. Formatting checks.

Also verify:

- No committed secrets.
- No unwanted generated files.
- No accidental test database configuration in production.
- No failing tests.
- No unexplained lint warnings.
- No broken README commands.
- No missing referenced documentation files.

Report exact test counts and execution outcomes.

If any implementation change is needed, follow TDD and rerun the relevant regression suites.

---

# PHASE 9 — FINAL GIT AND SUBMISSION PREPARATION

Inspect the repository:

- Confirm `main` is the delivery branch.
- Verify all expected commits.
- Check the remote repository.
- Review untracked and ignored files.
- Verify required documentation and archive files.
- Ensure `.env`, credentials, and secrets are excluded.
- Ensure screenshots and test reports are intentional deliverables.

Commit meaningful changes.

Use the agreed trailer:

`Co-authored-by: Google Antigravity`

Do not add an email.

Never force-push or rewrite history.

Push validated changes to `origin/main`.

Verify the final remote commit and clean working tree.

## Submission deliverables

Prepare and verify:

- Complete source code.
- Root README.
- My AI Usage section.
- Requirements and architecture documentation.
- TDD strategy and test documentation.
- Development journal.
- Final assessment compliance report.
- Final quality audit.
- Test reports.
- Screenshots.
- Raw AI conversation archive.
- GitHub repository link.

If the assessment allows a Git bundle as an alternative delivery mechanism, determine whether one is necessary. Do not generate unnecessary duplicate deliverables.

Deployment is optional unless required by the original assessment. Do not spend time deploying at the expense of mandatory submission requirements.

---

# FINAL EXECUTION REPORT

Provide a complete final report with:

### A. Previous milestone verification
- Verified commit.
- Git status.
- Prompt 9 validation.

### B. Final quality audit
- TDD findings.
- Corrective work.
- Remaining limitations.

### C. Database readiness
- Migration status.
- Admin provisioning.
- Environment configuration.
- Database safety.

### D. Assessment compliance
- All 11 endpoints.
- All business rules.
- Frontend requirements.
- Technical requirements.
- Process and submission requirements.

### E. Final testing
- Frontend tests.
- Backend unit tests.
- Backend integration tests.
- Playwright tests.
- Build.
- Typecheck.
- Lint.
- Formatting.

### F. Documentation and AI transparency
- README.
- My AI Usage.
- Development journal.
- Test reports.
- Raw AI history archive.
- Any unavailable sessions.

### G. GitHub delivery
- Final commit hash.
- Remote verification.
- Working tree status.
- Repository link.

### H. Final submission checklist

List each required submission item and its actual status.

Do not declare the project fully assessment-compliant if any mandatory requirement remains PARTIAL or FAIL.

Then STOP and wait for final review.

---

## DEFINITION OF DONE

The project is complete only when:

1. The original assessment has been re-read.
2. All required functionality has been checked against actual implementation.
3. All 11 endpoints have been verified.
4. Business rules have evidence.
5. Database and environment readiness are documented.
6. Full regression tests pass.
7. TDD evidence and limitations are honestly documented.
8. README and My AI Usage are complete.
9. Development journal and test reports are complete.
10. Available raw AI histories are archived without reconstruction.
11. Assessment compliance is documented with evidence.
12. Validated work is committed and pushed.

**The goal is a genuinely complete, test-verified, transparent, and submission-ready project—not simply a project with a green build.**
