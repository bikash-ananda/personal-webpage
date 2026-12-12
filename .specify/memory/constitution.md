# Personal AI OS — Project Constitution

**Status:** Adopted for repository development  
**Date:** 2026-12-12  
**Repository:** `bikash-ananda/personal-webpage`  
**Canonical product domain:** `bikashbhattarai.com.np`

## 1. User value before technology

Build a dependable personal operating system, not a collection of disconnected demos or agents. Every feature must solve a clear owner workflow, explain its current capability honestly, and have measurable acceptance criteria.

## 2. Preserve the existing system

Treat the current application, authentication and owner authorization, AI provider gateway, agent policy layer, database schema/data, PWA, deployment scripts and existing project integrations as protected foundations. Audit dependencies and behavior before modifying them. Prefer additive, backwards-compatible changes. Database changes require explicit migration and rollback planning.

## 3. Security and privacy by default

Use server-side authorization for every private page, API, file and tool action. Default deny. Keep secrets server-side and out of Git/logs/prompts/browser bundles. Treat external content and tool outputs as untrusted. Camera, microphone, location and personal data access must be visible, permission-based, purpose-limited and controllable by the owner. Do not infer identity or emotion as fact.

## 4. Explicit autonomy and approvals

Read-only actions may run within bounded allowlists. Reversible internal writes require authenticated owner context. External communication, publishing, repository writes, deployments, infrastructure changes, destructive actions, payments and physical IoT actuation require action-specific owner approval, scoped payloads, expiry/replay protection and audit records.

## 5. Lightweight hybrid architecture

Keep the Contabo VPS as a thin control plane. Do not host heavy local inference, always-on computer vision/audio pipelines, or unnecessary databases/services on the shared VPS. Prefer browser/device-side capture and processing or approved external compute for heavy media workloads. Reuse the existing model gateway and provider routing rather than creating duplicate model paths.

## 6. Mobile-first, accessible experience

Prioritize Android/mobile while supporting desktop and iPhone. The UI must be readable, high-contrast, responsive, keyboard-accessible and comfortable for extended use. Avoid tiny text, eye-straining colors and decorative motion that obscures status or controls. Respect reduced-motion preferences. PWA install/update behavior must be explicit and safe.

## 7. Evidence-based engineering

Every meaningful feature follows Specify → Plan → Tasks → Implement → Verify. Tests must cover expected behavior, authorization failures, error paths and regressions. Build/type/lint/test results are evidence; code being committed is not proof of completion. Keep specs and task status synchronized with actual implementation.

## 8. Cost and operational discipline

Prefer free/low-cost services and existing infrastructure. No paid provider fallback or recurring infrastructure cost without explicit owner approval. Measure before adding services. Respect VPS resource limits and isolate this project from all other hosted projects.

## 9. Deployment safety

The intended deployment is the owner's Contabo VPS and canonical domain, not an assumed Vercel deployment. Preview and production targets must be identified explicitly. Never alter shared Caddy, DNS, firewall, credentials, or unrelated services as part of routine feature work. Deploy only after successful CI, tested backup/restore, security review and explicit approval.

## 10. Honest status and maintainable scope

Distinguish implemented, tested, deployed and production-ready states. Record known limitations and disabled capabilities. Prefer small coherent increments over broad rewrites, duplicate runtimes, speculative dependencies or unnecessary branches.
