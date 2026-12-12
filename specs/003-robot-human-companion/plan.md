# Implementation Plan: Multimodal Human Companion and Robot Client

## Current-state audit

Inspect the existing Human Companion component, conversation API, shared AI gateway, owner session, PWA, device/hardware inventory and any ESP32/robot prototype notes before changing code or hardware. Current camera preview is local-only; do not describe it as AI vision.

## Target architecture

- Canonical assistant and memory remain server-side and shared with all clients.
- Browser/mobile/desktop/robot are clients with explicit permissions and device identity.
- Capture and latency-sensitive signal processing run on the client or suitable local compute.
- The VPS handles authentication, orchestration, metadata, approved jobs and bounded API requests.
- Embedded firmware enforces safety locally; the model never directly controls motors.

## Phase A — product and hardware definition

Record target use cases, camera/mic/display, compute board, power budget, thermal limits, network, physical dimensions, emergency stop and operating environment. Separate prototype facts from assumptions.

## Phase B — safe local prototype

Start with stationary bench testing: display/expressive avatar, camera preview, microphone/speaker and manual controls. No autonomous motion. Provide clear capture indicators and physical kill switch where applicable.

## Phase C — secure device identity

Define a versioned device protocol, short-lived one-time pairing, unique device credentials, capability manifest, revocation, heartbeat and audit trail. Test replay, stolen credential and offline cases.

## Phase D — perception and voice

Evaluate browser/device speech and vision options against latency, privacy, quality and cost. Send only consented, necessary media to an approved provider. Implement streaming/barging only after acoustic echo, interruption and disconnect tests.

## Phase E — safe actuation

Create a local safety controller with typed commands, bounds, watchdog, collision/thermal/battery interlocks and emergency stop. Simulate faults and network loss before enabling any actuator.

## VPS and privacy constraints

Do not run continuous video/audio inference or motor control on the shared Contabo VPS. No hidden capture, public unauthenticated device endpoint or unbounded media retention. Device access must be revocable.

## Verification

Use bench tests, device auth/revocation tests, media consent tests, latency tests, network-loss tests, watchdog/emergency-stop tests and security review. A mock UI or simulated telemetry is not proof of hardware operation.

## Rollback

Disable device credentials and revoke the pairing centrally. Physical device must fail safe locally when cloud access is unavailable. Revert client API changes without affecting the core web assistant.
