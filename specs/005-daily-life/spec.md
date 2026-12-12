# Feature Specification: Daily Life

**Status:** Draft for implementation after the Personal Knowledge release gate.

## Goal
Provide one owner-only daily operating view for tasks, reminders, calendar commitments, routines and goals. Reuse existing Projects and Tasks records; do not create a second task system.

## User stories
1. As the owner, I can see tasks due today and overdue alongside upcoming commitments.
2. As the owner, I can create a reminder with a local date/time, timezone and optional link to an existing task or project.
3. As the owner, I can record a goal, target date and measurable progress, then review progress over time.
4. As the owner, I can create a routine and mark each occurrence complete or skipped without rewriting the routine definition.
5. As the owner, I can see a daily briefing generated only from records I am authorized to access.

## Functional requirements
- All records are scoped to the authenticated owner and use same-origin checks for mutations.
- Existing `personal_tasks` and `personal_projects` remain canonical work records.
- Reminders are separate scheduling/delivery instructions and may reference a task; they are not duplicate tasks.
- Store timestamps as `timestamptz`; store an IANA timezone per reminder/owner preference. Default display timezone is `Asia/Kathmandu` until the owner chooses another.
- Recurring routines use an explicit recurrence rule and materialized completion events; no implicit background scheduler in the first release.
- Daily agenda returns tasks, reminders, goals and commitments in a bounded date range.
- Reminder delivery states: pending, due, dismissed, completed, failed. First release displays in-app reminders only; no email, SMS, WhatsApp or push delivery without later explicit authorization.
- Quiet hours apply to future notification channels; the initial in-app view never sends unsolicited messages.
- All writes append activity events in the same transaction.
- No autonomous AI modification of schedules or goals. AI may propose changes for owner review.

## Non-functional and safety requirements
- Mobile-first, readable typography, keyboard accessible and clear empty/loading/error states.
- No external calendar sync in this phase.
- No production migration or VPS deployment without explicit approval.
- Avoid new always-on services; reminders are evaluated on read in the first release.
- Never infer timezone from server locale; require an explicit timezone or use the documented Kathmandu default.

## Acceptance criteria
- Owner A cannot read, update or delete owner B's reminders, goals or routine events.
- Date-boundary tests cover UTC storage and Asia/Kathmandu display, including midnight boundaries.
- Invalid timezone, recurrence and date values are rejected.
- Task references must belong to the same owner.
- Daily agenda is deterministic for a supplied date and timezone.
- Database-backed integration tests run against disposable PostgreSQL.
