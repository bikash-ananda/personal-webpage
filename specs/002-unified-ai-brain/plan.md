# Implementation Plan: Unified Personal AI Brain and Agent Orchestration

## Current-state audit

The repository already contains Next.js App Router, owner authentication/session checks, PostgreSQL migrations, project/task/activity APIs, AI planning, provider gateway, specialist role definitions, a fail-closed metadata-only agent policy boundary and a Human Companion client. These must be inspected and reused before any new service or schema is proposed.

## Architecture direction

- One canonical owner identity and server-side authorization layer.
- One provider-neutral model gateway.
- One orchestrator and registered specialist profiles; do not create duplicate agent runtimes.
- One durable owner-scoped record of conversations, agent runs, tasks, approvals and audit events.
- One memory service with source provenance, scope and retention controls.
- Typed, versioned APIs for all clients. Clients are presentation/input surfaces, not separate brains.

## Phased implementation

### Phase A — audit and contract
Map existing DB entities/migrations, planner endpoints, agent definitions, policy checks, approval routes, AI gateway and activity journal. Document actual gaps and define stable conversation/run/task contracts.

### Phase B — first useful orchestrator
Use existing planning/approval flow. Implement a Project Manager / Chief of Staff agent and Research agent with strict input/output schemas, bounded read-only tools, timeout and budget. Surface real run states in the workspace.

### Phase C — durable execution
Persist step-level run status and cancellation safely. Reuse PostgreSQL and append-only audit patterns. Do not introduce Redis, Temporal or a new worker service until measured workload requires it.

### Phase D — shared memory
Implement owner/project-scoped memory with provenance, sensitivity and retention. Apply access checks before retrieval/ranking. Add inspect/correct/export/delete controls for application-held memory.

### Phase E — client APIs
Version APIs and keep auth, policy, memory and orchestration server-side. Web/PWA first; mobile, desktop and robot clients consume the same contracts.

## Security and privacy

Test owner isolation, project boundaries, prompt injection, tool allowlists, approval binding, replay/expiry, provider-secret isolation, rate limits and audit redaction. External writes remain approval-gated.

## Operational constraints

No new always-on services or database by default. Keep heavy inference off the Contabo VPS. Any new service must have a measured need, resource budget, isolation plan and owner approval.

## Verification

Run focused unit/integration tests for each phase, database migration smoke tests where schema changes, full CI and manual mobile accessibility checks. Record exact commit and deployment evidence.

## Rollback

Prefer additive API/schema changes with compatibility windows. Provide reversible migrations where possible and preserve old client behavior until new contracts are verified. Never roll back unrelated VPS services.
