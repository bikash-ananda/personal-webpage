# Implementation Plan: Daily Life

## Architecture
- Extend the existing PostgreSQL domain schema with owner-scoped `personal_reminders`, `personal_goals`, `personal_routines` and `routine_occurrences`.
- Keep tasks/projects as canonical entities; use nullable task/project references with composite owner constraints.
- Add route handlers under `src/app/api/daily-life/` for agenda, reminders, goals and routines.
- Add one mobile-first workspace module using the existing `/workspace/[section]` route convention and owner-session gate.
- Reuse `getOwnerContext`, `hasTrustedMutationOrigin`, shared PostgreSQL pool, and append-only `activity_events`.

## Data rules
- Persist absolute event instants as `timestamptz`; persist IANA timezone on reminder/routine definitions.
- For all-day commitments, persist local date separately from instant.
- Validate recurrence on the server; do not introduce a background scheduler for MVP.
- Build agenda windows from the supplied local date and timezone, convert boundaries to UTC, then query.
- Keep reminder evaluation read-time and idempotent; no external delivery.

## Delivery sequence
1. Finish P0 Personal Knowledge release gate; keep deployment/network failure separate from code validation.
2. Add migration and PostgreSQL integration coverage for isolation, constraints and timezone boundaries.
3. Implement owner-scoped CRUD APIs and daily agenda query.
4. Build accessible mobile workspace UI; reuse existing tasks/projects APIs.
5. Add end-to-end validation and update the implementation ledger.
6. Only after owner approval, plan preview deployment; never deploy to production implicitly.

## Risks and mitigations
- Duplicate task concepts: reminders reference tasks rather than copying task state.
- Timezone drift: explicit IANA timezone and UTC storage with date-boundary tests.
- Notification spam: in-app only for MVP; future channels require explicit connection and approval.
- Unsafe automation: AI suggestions remain proposals; owner confirms consequential changes.
