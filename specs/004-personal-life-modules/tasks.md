# Tasks: Personal Life Modules

This is the execution ledger. Priority determines order; tasks are not complete until code and verification evidence exist.

## P0 — Release gate for Personal Knowledge MVP
- [ ] P0-01 Audit the existing schema, owner helper, trusted-origin policy and route contract. Acceptance: documented field-by-field match against migration and auth implementation.
- [ ] P0-02 Verify GET list/search/pagination/tag/project filtering. Acceptance: tests prove owner scoping, bounded pagination, invalid-filter handling and empty results.
- [ ] P0-03 Verify POST validation and creation. Acceptance: tests cover missing/invalid title, body limit, tags, content type, sensitivity, URL protocol, invalid project and successful owner-scoped insert.
- [ ] P0-04 Verify PATCH and soft-delete. Acceptance: tests prove partial updates, owner isolation, missing IDs, soft deletion and activity journal writes.
- [ ] P0-05 Strengthen database-backed integration tests. Acceptance: disposable PostgreSQL applies migration 0001 and exercises the route against real schema; no production database is used.
- [ ] P0-06 Complete Knowledge UI. Acceptance: capture, search, edit, archive, source display, loading/empty/error states, keyboard operation and mobile readability.
- [ ] P0-07 Run full validation. Acceptance: knowledge tests, agent runtime tests, AI gateway tests, typecheck, lint, production build and migration tests all pass.
- [ ] P0-08 Update this ledger and implementation status with evidence. Acceptance: only verified tasks are checked.

## P1 — Daily Life (after P0 release gate)
- [ ] P1-01 Audit current Projects/Tasks APIs and UI; identify existing capabilities to reuse.
- [ ] P1-02 Specify reminders, calendar commitments, routines and goals without duplicating tasks.
- [ ] P1-03 Implement owner-scoped reminders and goals with Asia/Kathmandu timezone handling and explicit per-user timezone support.
- [ ] P1-04 Add daily agenda/briefing based only on owner-authorized records.
- [ ] P1-05 Add reminder delivery states and retry/quiet-hour rules; no unsolicited external messaging.

## P2 — Learning Assistant
- [ ] P2-01 Specify skills, learning paths, lessons, exercises and progress.
- [ ] P2-02 Link learning records to Knowledge, Projects and Tasks.
- [ ] P2-03 Generate reviewable AI learning plans and track actual progress.
- [ ] P2-04 Build mobile learning workspace and progress review.

## P3 — Communication
- [ ] P3-01 Audit available connector capabilities and privacy scopes.
- [ ] P3-02 Connect only accounts explicitly authorized by the owner.
- [ ] P3-03 Start with read-only inbox/calendar and unsent drafts.
- [ ] P3-04 Require exact-payload approval before sending or inviting.

## P4 — Business & Finance
- [ ] P4-01 Define separate private data scope, retention and export.
- [ ] P4-02 Implement owner-only business, budget and expense records.
- [ ] P4-03 Add transparent reports; exclude sensitive finance data from general agent retrieval by default.
- [ ] P4-04 Require explicit approval for any external financial action.

## P5 — Home & Device Automation
- [ ] P5-01 Specify device identity, pairing, telemetry and threat model.
- [ ] P5-02 Implement read-only device registry and telemetry.
- [ ] P5-03 Test device-specific safety interlocks and offline/failsafe behavior.
- [ ] P5-04 Keep actuation disabled until safety tests and explicit confirmation exist.

## P6 — Personal Insights
- [ ] P6-01 Define metrics and source-data lineage.
- [ ] P6-02 Implement owner-approved daily/weekly summaries with date ranges and sources.
- [ ] P6-03 Add goal, learning and project progress insights with uncertainty clearly stated.

## Cross-cutting release controls
- [ ] X-01 Preserve one owner identity, one shared PostgreSQL database, one AI gateway and one policy boundary.
- [ ] X-02 Add security tests for owner isolation and sensitivity-based retrieval.
- [ ] X-03 Keep mobile-first accessibility and readable typography.
- [ ] X-04 Keep heavy inference off the shared VPS; add no always-on services without measured need and owner approval.
- [ ] X-05 Obtain explicit owner approval before production deployment.
