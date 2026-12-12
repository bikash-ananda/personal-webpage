# Implementation Plan: Human Companion — Browser Foundation

## Current-state audit

The repository already contains:
- `src/app/components/HumanCompanion.tsx` for companion UI, text chat, browser speech APIs and optional camera preview.
- `src/app/api/ai/conversation/route.ts` for bounded conversation requests and owner/trusted-origin checks.
- The assistant workspace route integration and responsive styling in `src/app/globals.css`.
- Existing shared AI provider gateway and owner context helpers.

This plan governs verification and safe evolution of that slice. It does not authorize a rewrite or a duplicate AI runtime.

## Design and boundaries

1. Keep UI state and browser media APIs in the client component.
2. Keep authentication, origin validation, input validation and model invocation on the server route.
3. Reuse the shared AI gateway; never expose provider keys or direct provider URLs.
4. Keep camera preview local-only in this increment. No media payload is posted to the conversation route.
5. Keep the existing assistant planner and workspace navigation intact.
6. Feature-detect speech recognition/synthesis and preserve text fallback.

## Files in scope

- `src/app/components/HumanCompanion.tsx`
- `src/app/api/ai/conversation/route.ts`
- `src/app/workspace/[section]/page.tsx`
- `src/app/globals.css`
- focused tests for the conversation route and component behavior, using the repository's existing test conventions.

No database migration is required for this slice.

## Security and privacy checks

- Verify owner authorization and trusted mutation origin handling.
- Verify message count, role and character bounds.
- Verify camera is off by default and no video data is included in API requests.
- Verify mic activation is user initiated and the UI exposes the active state.
- Verify interruption cancels speech synthesis without leaving the microphone state inconsistent.

## Operational impact

- No new runtime dependencies.
- No new containers, databases, workers or background services.
- No heavy vision/audio inference on the VPS.
- No production deployment or shared-host configuration changes as part of this feature plan.

## Verification strategy

1. Inspect existing implementation and identify behavior gaps against the specification.
2. Add focused automated tests for API authorization, origin checks, malformed/oversized messages and gateway error handling.
3. Add component-level tests only if supported by the existing repository setup; avoid introducing a large test framework solely for this slice.
4. Run `npm run test:agent-runtime`, `npm run test:ai-gateway`, `npm run typecheck`, `npm run lint` and `npm run build`.
5. Inspect GitHub Actions for the exact commit and distinguish validation success from deployment success.
6. Do not call the feature deployed unless the intended VPS target has actually updated and health checks pass.

## Rollback

The feature is isolated to the assistant workspace and conversation endpoint. If a regression occurs, revert the feature-specific UI/API changes while preserving shared gateway, authentication and unrelated workspace modules. Do not roll back database state because this slice introduces no migration.
