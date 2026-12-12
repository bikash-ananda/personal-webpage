# Feature Specification: Personal Life Modules

**Status:** Approved product direction — phased implementation
**Date:** 2026-12-12
**Priority:** P0 — core personal workspace

## Problem
The owner needs one private assistant that helps organise personal knowledge, daily life, learning, communication, business and finance, home/device automation, and personal insights. These must be coherent modules of the existing Personal AI OS, not separate applications or independent AI brains.

## Desired outcome
Seven owner-controlled modules share the existing identity, PostgreSQL database, AI gateway, activity journal, agent policy and future orchestrator:
1. Personal Knowledge — notes, ideas, documents, decisions, learning records and source provenance.
2. Daily Life — tasks, reminders, calendar commitments, routines and goals.
3. Learning Assistant — learning paths, lessons, exercises, projects and progress.
4. Communication — contacts, email/message references, drafts and follow-ups.
5. Business & Finance — business records, budgets, expenses and reports with stricter privacy.
6. Home & Device Automation — registered devices, telemetry, automation rules and guarded actuation.
7. Personal Insights — owner-approved summaries of activity, goals, learning and time-use data.

## Functional requirements
- FR-1: All modules use the existing authenticated owner identity and owner-scoped authorization.
- FR-2: Reuse existing PostgreSQL tables, activity journal, provider gateway and agent policy where possible.
- FR-3: Personal Knowledge records include content type, source/provenance, project scope, sensitivity, tags and timestamps.
- FR-4: Daily Life builds on existing Projects and Tasks; reminders, calendar events and goals are added incrementally without duplicating tasks.
- FR-5: Learning records link to knowledge items and practical projects/tasks.
- FR-6: Communication integrations begin read-only or draft-only; sending requires explicit approval.
- FR-7: Business & Finance records are private by default and excluded from general agent retrieval unless explicitly authorized.
- FR-8: Device telemetry is read-only by default; actuation requires device-specific safety checks and explicit confirmation.
- FR-9: Personal Insights uses only owner-authorized records, explains its source data and avoids unsupported inferences.
- FR-10: All owner changes create appropriate activity events; sensitive content and credentials are excluded from logs.
- FR-11: Mobile-first interfaces must be readable, accessible and usable on small screens.
- FR-12: No additional database, always-on service or paid provider is introduced without measured need and owner approval.

## Security and privacy
- Deny access without a valid owner session.
- Scope every database read/write by owner_id; validate project ownership before linking records.
- Use trusted-origin checks for mutations, parameterized SQL, bounded inputs and no-store responses.
- Keep secrets out of application records and activity logs.
- Treat imported documents and external content as untrusted data.
- Preserve approval boundaries for outbound communication, financial actions, infrastructure and physical devices.

## First implementation increment
Deliver a useful Personal Knowledge API and owner interface on the existing personal_knowledge table. Support create, list/search, update and soft-delete with owner scoping and activity events. Do not add vector databases or embeddings in this increment; start with PostgreSQL full-text/ILIKE and tags, then measure before semantic retrieval.

## Out of scope
- Automatic email/message sending or financial transactions.
- Unattended financial advice or autonomous trading.
- Always-on microphone/camera or emotion/identity inference.
- Unrestricted home/robot actuation.
- A second AI brain, database or agent runtime.
