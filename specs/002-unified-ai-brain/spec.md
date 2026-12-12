# Feature Specification: Unified Personal AI Brain and Agent Orchestration

**Status:** Target architecture specification — phased implementation  
**Date:** 2026-12-12  
**Priority:** P0 — core product foundation

## Problem

The owner needs one coherent Personal AI Assistant, not separate chatbots or disconnected agents. It must understand the user's intent, maintain permission-scoped memory, delegate work to specialist agents, use approved tools, and present one consistent experience across web, Android, iPhone, desktop and future robot hardware.

## Desired outcome

A single owner-controlled AI control plane with:
- One canonical assistant identity and conversation context.
- One shared, permission-aware memory system with project boundaries and source provenance.
- One model gateway that routes to configured providers without leaking credentials.
- One orchestrator that delegates to specialist agents with explicit roles and bounded tools.
- One durable task/run timeline with cancellation, approvals and audit history.
- Multiple clients that use the same backend contracts rather than implementing separate brains.

## User stories

### P1 — One assistant identity
As the owner, I can continue a conversation across supported clients without creating a separate assistant identity or duplicating the agent system.

Acceptance:
- All clients use the same authenticated owner identity and server-side conversation/agent APIs.
- Client-specific UI preferences do not fork canonical memory or assistant policy.
- Offline client actions are clearly marked pending and reconciled safely; they do not silently overwrite newer server state.

### P1 — Specialist delegation
As the owner, I can ask the assistant to plan work and delegate to Project Manager, Research and other specialists.

Acceptance:
- Orchestrator selects only registered, enabled agent profiles.
- Each agent has a purpose, allowed data scopes, tools, model policy, output schema, budget, timeout and escalation rules.
- Agent runs have visible status, inputs/outputs summary, cancellation and audit trail.
- Agents cannot create unrestricted sub-agents or invoke tools outside their allowlist.

### P1 — Shared memory with boundaries
As the owner, I can reuse relevant facts and decisions across projects without leaking private information between scopes.

Acceptance:
- Memory records provenance, owner, project/scope, sensitivity, confidence and retention metadata.
- Retrieval applies authorization and project filters before semantic ranking.
- The owner can inspect, correct, export and delete application-held memory through supported controls.
- Untrusted retrieved content cannot change policies or grant tool permissions.

### P1 — Provider-neutral intelligence
As the owner, I can use the configured model providers through one gateway.

Acceptance:
- UI and agents call only server-side gateway APIs.
- Provider selection respects configured order, availability, privacy class and cost policy.
- No automatic paid fallback or provider enablement without explicit owner configuration.
- Provider/model metadata and bounded usage are observable without exposing secrets.

### P1 — Safe tool execution
As the owner, I can allow the assistant to perform useful tasks while retaining control over consequential actions.

Acceptance:
- Default deny for tools.
- Read-only tools are allowlisted, bounded and audited.
- External writes require action-specific approval.
- Destructive, infrastructure and physical actions require scoped preview, safety checks and explicit confirmation.
- Approval binds to exact payload, target and expiry; changed payload invalidates approval.

## Functional requirements

- FR-1: Maintain one canonical owner identity across clients.
- FR-2: Reuse existing owner authentication and authorization; do not add parallel identity stores.
- FR-3: Reuse the existing AI provider gateway; do not add duplicate provider routes.
- FR-4: Evolve the existing agent runtime/policy boundary rather than introducing a second orchestrator.
- FR-5: Persist durable agent runs, task steps, status, cancellation and audit events.
- FR-6: Use one owner-scoped memory service with provenance and project-aware access control.
- FR-7: Expose versioned, typed APIs suitable for web/PWA/mobile/desktop/robot clients.
- FR-8: Enforce tool schemas, allowlists, timeouts, output limits, budgets and idempotency where appropriate.
- FR-9: Provide owner-visible agent registry, run timeline, approvals and failure states.
- FR-10: Support graceful degraded behavior when a model provider, desktop client or integration is offline.

## Non-functional requirements

- Keep the Contabo VPS a lightweight control plane; do not host heavy model inference or media processing there.
- Avoid unnecessary services, databases and containers; reuse existing PostgreSQL and gateway.
- Ensure owner/project isolation at every API and retrieval boundary.
- Provide structured logs and audit events without recording secrets or unnecessary personal content.
- Meet mobile-first accessibility and readable UI requirements.
- Prefer free/low-cost provider usage; no recurring cost without owner approval.

## Existing foundations to preserve

- Next.js App Router and responsive PWA.
- Better Auth/owner-session and server-side owner checks.
- Existing PostgreSQL schema/migrations and append-only activity journal.
- Existing model gateway and provider configuration.
- Existing agent role definitions, planner proposal/approval flow and metadata-only policy boundary.
- Existing Human Companion as a client modality; it is not a separate AI brain.
- Existing VPS isolation and deployment safeguards.

## Explicitly out of scope for the first increment

- Autonomous unrestricted shell, browser, filesystem or VPS access.
- Autonomous email/WhatsApp sending, purchases, payments or public publishing.
- Multi-agent swarm or recursive agent spawning.
- Always-on worker fleet, Kubernetes, Redis or a second database without measured need.
- Running local LLMs, real-time vision or heavy audio inference on the shared VPS.
- Claiming all clients are already implemented or synchronized.

## Phased delivery

1. Audit and consolidate current owner context, gateway, planner, policy and persistence.
2. Establish canonical conversation/run/task contracts and durable status.
3. Implement first orchestrator with Project Manager and Research agents using safe read-only tools.
4. Add shared memory with provenance and strict scope enforcement.
5. Add approvals and bounded execution for selected internal actions.
6. Expose stable APIs for PWA, mobile/desktop and robot companion clients.
7. Add evaluation, usage/cost telemetry and operational hardening.

## Definition of done

Each phase requires tests for owner isolation, authorization, policy enforcement, provider errors, persistence/replay and cancellation, plus CI and documented deployment evidence. Architecture documentation alone is not implementation.
