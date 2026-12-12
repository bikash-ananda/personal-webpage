# Personal AI OS — Execution Plan and Delivery Targets

**Repository:** `bikash-ananda/personal-webpage`  
**Execution branch:** `main`  
**Product objective:** one permission-aware Personal AI Brain across seven personal-life modules.  
**Last reviewed:** 2026-12-12

## Delivery order and measurable outcomes

| Priority | Workstream | Outcome / acceptance target | Depends on |
|---|---|---|---|
| P0 | Personal Knowledge MVP | Owner-only capture, search, edit, archive; source and sensitivity metadata; mobile UI; automated API and real-Postgres tests; all CI gates pass | Existing auth and migration |
| P1 | Daily Life | One task/agenda model with reminders, calendar commitments, routines and goals; timezone-aware daily briefing | P0 data/privacy patterns |
| P2 | Learning Assistant | Learning paths, skills and progress linked to Knowledge, Projects and Tasks | P0, P1 |
| P3 | Communication | Connected inbox/calendar read-only; drafts; explicit approval before sending | P0 security and approvals |
| P4 | Business & Finance | Private records, budgets, expenses and traceable reports; no autonomous transactions | P0 security and audit |
| P5 | Home & Device Automation | Device pairing and read-only telemetry first; actuation gated by device safety and owner confirmation | P0 security and approval |
| P6 | Personal Insights | Explainable daily/weekly insights with source records, date range and uncertainty | P1, P2 and activity data |

## Work allocation

- **AI implementation agent:** repository audit, specifications, implementation, automated tests, documentation and evidence reporting.
- **Owner:** approve external account connections, outbound communications, financial actions, device actuation and production deployment; provide hardware/account access when required.
- **Specialist agents (later):** Project Manager coordinates task status; Research Agent gathers cited material. Neither may bypass the shared policy boundary.

## Current P0 checkpoint

- [x] Seven-module product specification, plan and priority ledger committed.
- [x] Personal Knowledge route code added: GET, POST, PATCH and soft-delete.
- [x] Initial mobile Knowledge capture/search/archive UI added.
- [x] Focused API test script and CI step added.
- [ ] Schema/auth/API contract audit complete.
- [ ] Focused tests executed successfully in CI.
- [ ] Typecheck, lint and production build confirmed on the latest commit.
- [ ] Real PostgreSQL route integration tests added and passed.
- [ ] Knowledge edit/source display and complete accessibility review.
- [ ] Owner-approved deployment to isolated VPS preview.

The code additions above are not treated as released until the unchecked validation gates are evidenced.

## Operating constraints

1. Work on `main`; make small, reviewable commits.
2. Reuse the current Better Auth owner session, PostgreSQL schema, AI gateway, activity journal and agent policy.
3. Do not create a second AI brain, database, model runtime or integration-specific service.
4. Do not touch other VPS projects, shared Caddy, DNS, firewall or credentials.
5. Do not deploy until all P0 gates pass and the owner explicitly approves.
6. Keep sensitive content out of activity logs and default agent retrieval.
7. No automatic external messages, financial transactions or physical actuation without exact owner approval.
