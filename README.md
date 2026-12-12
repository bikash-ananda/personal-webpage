# Bikash Personal AI OS

A unified personal digital workspace and AI companion for web, mobile, desktop and future robot hardware.

- **Canonical domain:** https://bikashbhattarai.com.np
- **Repository:** https://github.com/bikash-ananda/personal-webpage
- **Development branch:** `main`
- **Deployment intent:** Owner-controlled Contabo VPS deployment. Do not assume Vercel is the production host.

## Product objective

Build one coherent Personal AI OS—not a portfolio with an unrelated chatbot. The same owner identity, assistant brain, permission-aware memory, model gateway and specialist-agent system should serve the web/PWA, Android, iPhone, desktop and future physical companion.

The product direction includes:
- A mobile-first, accessible private command centre.
- A primary Human Companion with text, voice and consent-led camera capabilities.
- A Chief of Staff / Project Manager orchestrator and scoped specialist agents.
- Shared project-aware memory, durable task/run history and source provenance.
- A provider-neutral AI gateway with cost/privacy-aware routing.
- Safe integrations for GitHub, browser, files, communications, VPS and IoT.
- A future robot client with authenticated pairing and local physical safety controls.

See `.specify/memory/constitution.md` and `specs/` for binding development requirements and phased feature specifications.

## Current technical foundation

- Next.js App Router, TypeScript and responsive application UI.
- PWA manifest, service worker, offline fallback and install prompt foundation.
- Better Auth owner login and server-side session/owner checks.
- PostgreSQL-backed domain schema and append-only activity journal.
- Owner-scoped Projects and Tasks APIs.
- AI planning flow with explicit owner approval before proposed tasks are saved.
- Agent role definitions and a fail-closed, metadata-only policy boundary.
- Shared model gateway and provider status endpoint.
- Human Companion browser interface with text chat, browser speech APIs and optional local-only camera preview.

**Important:** a visible agent role, UI preview or policy registry does not mean unrestricted specialist execution is enabled. The current browser camera preview does not provide visual understanding. Full-duplex voice, face/gaze tracking and robot control remain future work until separately implemented and tested.

## Spec-driven development

This repository adopts GitHub Spec Kit's workflow without installing its CLI on the production VPS.

For every meaningful feature:
1. Specify the user problem and acceptance criteria.
2. Plan the architecture, files, security and operational impact.
3. Break implementation into verifiable tasks.
4. Implement the smallest safe change.
5. Verify with focused tests and repository CI.
6. Update status with evidence.

Repository map:
- `AGENTS.md` — instructions for coding agents.
- `.specify/memory/constitution.md` — project constitution.
- `.specify/templates/` — reusable spec, plan and task templates.
- `specs/` — feature specifications, plans and task checklists.
- `docs/` — architecture, deployment and project operating documents.

## Local development

Requirements: Node.js 22+ and npm.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Validation:
```bash
npm run test:agent-runtime
npm run test:ai-gateway
npm run typecheck
npm run lint
npm run build
```

## Deployment and infrastructure safety

The intended host is the owner's Contabo VPS. The app must remain isolated from other VPS projects. Preserve the host-level Caddy service and unrelated applications. Do not change DNS, firewall, shared proxy configuration, credentials, databases or production services without explicit owner approval.

The current GitHub Actions workflow contains an isolated preview deployment job; it is not proof that the canonical apex domain has been deployed or updated. Confirm the exact target, CI result, backup/restore readiness and owner approval before any production cutover.

Never commit secrets, real environment files, API keys, passwords, tokens or private user data. Never point migrations at another project's database.
