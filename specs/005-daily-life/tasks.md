# Tasks: Daily Life

## Gate
- [ ] D0-01 Complete and sign off Personal Knowledge UI/API release gate.
- [ ] D0-02 Resolve preview SSH reachability separately; do not change firewall or shared host settings autonomously.

## Schema and tests
- [ ] D1-01 Add migration for reminders, goals, routines and routine occurrences.
- [ ] D1-02 Add owner-composite foreign keys and indexes.
- [ ] D1-03 Add disposable PostgreSQL tests for constraints, owner isolation and activity journal.
- [ ] D1-04 Add timezone/date-boundary tests for Asia/Kathmandu and UTC.
- [ ] D1-05 Add recurrence validation tests; do not schedule background jobs.

## API
- [ ] D2-01 Implement bounded daily agenda endpoint.
- [ ] D2-02 Implement reminder create/update/dismiss/complete endpoints.
- [ ] D2-03 Implement goal create/update/progress endpoints.
- [ ] D2-04 Implement routine definitions and occurrence check-ins.
- [ ] D2-05 Verify same-origin, owner checks, input validation and transactional activity logging.

## UI and release
- [ ] D3-01 Add daily agenda mobile-first screen.
- [ ] D3-02 Add reminder, goal and routine views with accessible controls.
- [ ] D3-03 Add loading, empty, error and offline-safe states.
- [ ] D3-04 Run typecheck, lint, production build and database integration suite.
- [ ] D3-05 Update implementation status with evidence.
- [ ] D3-06 Obtain explicit approval before any VPS deployment.
