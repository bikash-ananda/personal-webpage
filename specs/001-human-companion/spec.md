# Feature Specification: Human Companion — Browser Voice and Camera Foundation

**Status:** Baseline specification for the existing first slice  
**Date:** 2026-12-12  
**Scope:** Browser-based owner companion in the private Personal AI OS workspace

## Problem

The owner needs a natural, mobile-friendly conversational surface that can accept text and speech, speak responses, and optionally show a local camera preview. The first increment must establish safe interaction and clear capability boundaries without pretending that a browser preview provides visual understanding.

## User stories

### P1 — Conversational assistant
As the authenticated owner, I can send a text message and receive a response through the existing server-side AI provider gateway, so I can use the same assistant from the workspace.

**Acceptance scenarios**
- Given an authorized owner session, when a valid message is submitted, then the conversation API returns an assistant response through the existing gateway.
- Given an unauthenticated or non-owner request, when the API is called, then access is denied.
- Given malformed, oversized or excessive message history, when the API is called, then validation rejects it safely.
- Provider credentials and internal endpoint secrets are never returned to the browser.

### P1 — Speech interaction
As the owner, I can use browser speech recognition where supported and hear assistant replies through speech synthesis.

**Acceptance scenarios**
- Microphone permission is requested only after an explicit user action.
- The UI visibly communicates listening and speaking states.
- If the owner starts speaking while a response is being spoken, the current speech synthesis is cancelled and the owner can take the floor.
- If browser speech recognition is unsupported or permission is denied, text interaction remains usable and a clear explanation is shown.

### P1 — Optional local camera preview
As the owner, I can explicitly enable a camera preview to see the local camera feed in the companion interface.

**Acceptance scenarios**
- Camera permission is requested only after explicit user action.
- Camera is off by default; the owner can stop the camera.
- In this first slice, video remains local and is not uploaded or sent to the AI API.
- Denied/unsupported camera access does not block text or speech interaction.

### P1 — Honest capability and privacy messaging
As the owner, I can distinguish what the companion currently does from future capabilities.

**Acceptance scenarios**
- UI labels do not imply that the assistant can currently interpret camera frames, identify people, track gaze or infer emotion.
- No always-listening or always-recording behavior is implied.
- Reduced-motion and responsive mobile layouts remain supported.

## Functional requirements

- FR-1: Provide the companion within the authenticated assistant workspace while preserving existing planner and workspace functionality.
- FR-2: Submit bounded conversation history to the server-side conversation endpoint.
- FR-3: Enforce owner authorization and trusted-origin protections on the API.
- FR-4: Use the existing AI provider gateway; do not create a second provider integration.
- FR-5: Support text input/output independently of browser speech capabilities.
- FR-6: Support explicit, user-controlled speech recognition and speech synthesis where browser APIs exist.
- FR-7: Support explicit local-only camera preview, with a clear off state and stop control.
- FR-8: Handle interruption by cancelling active speech synthesis before beginning a new user turn.
- FR-9: Provide accessible labels, readable controls and reduced-motion behavior.
- FR-10: Document unsupported capabilities and browser-dependent behavior.

## Non-functional requirements

- Keep camera frames and microphone data out of server requests in this release.
- Keep API input bounded and validate message roles and lengths server-side.
- Avoid new always-on services or heavy processing on the Contabo VPS.
- Maintain mobile-first usability and graceful fallback when media APIs are unavailable.
- Do not regress owner authorization, AI gateway policy or existing workspace routes.

## Explicitly out of scope for this slice

- Sending camera frames to a vision model or performing visual understanding.
- Face recognition, identity matching, gaze tracking or emotion detection.
- True full-duplex/streaming audio, wake-word or always-on listening.
- Robot/device communication, physical actuation or ESP32 integration.
- Background recording, remote camera access or automatic media upload.

## Risks and mitigations

- **Browser API differences:** feature-detect APIs and retain text fallback.
- **Permission denial:** keep the rest of the assistant usable.
- **Privacy misunderstanding:** clearly state camera preview is local-only and camera starts off.
- **Provider/network failure:** show a recoverable error; never claim a response was generated if the request failed.
- **Authorization regression:** test unauthorized and non-owner requests at the API boundary.

## Definition of done

The feature is considered complete for this slice only when focused tests cover authorization/input validation and UI state behavior, repository validation passes, known browser limitations are documented, and deployment status is reported separately from code status.
