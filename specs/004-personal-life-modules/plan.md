# Implementation Plan: Personal Life Modules

## Architecture
Use one Personal AI OS backend and owner identity. Each module is a bounded domain over the existing PostgreSQL database and activity journal. The orchestrator and AI gateway remain shared services; modules do not create their own model clients or memory stores.

## Existing foundations to reuse
- Better Auth owner session and `getOwnerContext()`.
- PostgreSQL pool and existing `personal_knowledge`, `personal_projects`, `personal_tasks`, `activity_events` tables.
- Trusted mutation-origin check and no-store API response convention.
- Existing workspace navigation and responsive shell.
- Existing provider gateway and agent policy boundary.

## Delivery increments
### Increment 1 — Personal Knowledge
- Implement owner-scoped list/search/create/update/soft-delete API on `personal_knowledge`.
- Validate content type, sensitivity, title/body sizes, tags, source URI and project ownership.
- Record metadata-only activity events for owner changes.
- Add focused route tests for unauthenticated access, owner isolation, validation, CRUD and soft deletion.
- Add a readable mobile-first Knowledge workspace UI with capture/search/filter/detail states.
- No vector database, embedding service or new infrastructure in this increment.

### Increment 2 — Daily Life
- Build on existing Projects and Tasks APIs/screens.
- Add owner-scoped reminders, calendar commitments and goals only after schema overlap is audited.
- Daily briefing and recurring reminders must use explicit timezone handling (Asia/Kathmandu default, configurable).

### Increment 3 — Learning Assistant
- Add learning paths, skills, lessons and progress records linked to knowledge/projects/tasks.
- Start with owner-managed records and AI-generated plans requiring review.

### Increment 4 — Communication
- Add connector-backed inbox/calendar views only after explicit account connection.
- Begin read-only and draft-only; outbound sends require exact-payload owner approval.

### Increment 5 — Business & Finance
- Add private business/finance records with separate retrieval scopes and export controls.
- No bank/payment integrations or financial transactions without explicit approval.

### Increment 6 — Home & Device Automation
- Device registration and telemetry read-only first.
- Physical actuation remains disabled until device-specific safety interlocks and explicit confirmation exist.

### Increment 7 — Personal Insights
- Generate transparent summaries from owner-authorized activity and goal data.
- Show data sources, date ranges and uncertainty; never infer sensitive attributes.

## Operational safety
- Keep development on `main`; small commits.
- No production deployment in this feature without explicit owner approval.
- No VPS services, shared proxy changes, DNS/firewall changes or unrelated project modifications.
- Keep heavy AI/media inference off the shared VPS.

## Verification
For each increment: focused tests, typecheck, lint and production build. For schema changes, extend disposable-database migration tests. Manually check mobile readability, keyboard access, empty/loading/error states and owner-only access.
