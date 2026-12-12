# Feature Specification: Multimodal Human Companion and Physical Robot Client

**Status:** Target architecture specification — research/prototype phases  
**Date:** 2026-12-12  
**Priority:** P1 — strategic product capability

## Problem

The owner intends to build a physical AI companion/robot and make the same assistant available through browser, mobile, desktop and embedded hardware. The companion should perceive and respond naturally while keeping sensitive media processing off the shared VPS wherever possible.

## Desired outcome

A consistent assistant experience with:
- Camera-based visual input only after explicit permission.
- Natural speech input/output with interruption and streaming where supported.
- Visible conversational states and expressive digital/physical avatar.
- Optional visual understanding of the scene, with clear user consent and retention rules.
- A future robot device client using authenticated, scoped communication with the same Personal AI OS APIs.
- Device-side real-time control loops and fail-safe behavior, separate from cloud reasoning.

## User stories

### P1 — Consent-led camera and microphone
As the owner, I can explicitly enable camera and microphone and clearly see when either is active.

Acceptance:
- Both are off by default.
- Permission is requested only after an explicit action.
- Active capture is indicated and can be stopped immediately.
- No background capture or hidden recording.
- Media is not retained or uploaded unless the owner explicitly enables a clearly described feature.

### P1 — Natural speech and interruption
As the owner, I can speak naturally, hear responses and interrupt the assistant.

Acceptance:
- UI exposes listening, processing and speaking states.
- The owner can interrupt speech at any time.
- Unsupported browser/device speech features fall back gracefully.
- Streaming/full-duplex support is implemented only after latency, echo cancellation, barge-in and privacy tests.

### P1 — Visual understanding
As the owner, I can optionally share a frame or live visual context so the assistant can answer questions about what it sees.

Acceptance:
- The user explicitly selects a frame/share mode or enables a clearly indicated session.
- The system states whether processing is on-device or sent to an external provider.
- The assistant distinguishes observed facts from uncertain interpretations.
- No face recognition, identity claims or emotion-as-fact inference by default.
- Frame rate, resolution, duration, retention and provider cost are bounded.

### P1 — Robot device pairing
As the owner, I can pair a robot prototype to my Personal AI OS account and revoke it.

Acceptance:
- Pairing uses a short-lived, one-time code and device-bound credentials.
- Credentials are stored securely on the device where feasible and can be revoked centrally.
- Each device has a unique identity, capability manifest and least-privilege scopes.
- No public unauthenticated device endpoint is exposed.
- Device reconnect and offline behavior are safe and observable.

### P1 — Safe physical behavior
As the owner, I can control physical capabilities without allowing a model to directly operate motors or actuators.

Acceptance:
- AI sends high-level, typed intents to a device safety controller.
- Local firmware enforces speed, torque, range, collision, thermal, battery and emergency-stop constraints as applicable.
- Loss of network, stale command or invalid state leads to a defined safe state.
- Physical actuation requires explicit owner action/approval until a separately validated autonomy policy exists.
- Emergency stop is available locally and cannot depend on cloud connectivity.

## Functional requirements

- FR-1: Reuse the canonical assistant identity, conversation APIs, model gateway and memory; no second robot-only brain.
- FR-2: Define a versioned device API/protocol with authenticated pairing, heartbeat, capability discovery, commands and telemetry.
- FR-3: Keep low-latency sensor and motor control on device/local compute, not on the shared VPS.
- FR-4: Send only necessary, consented media to approved vision/audio processing services.
- FR-5: Add explicit data minimization, retention and deletion rules for media.
- FR-6: Maintain device audit history, command IDs, expiry, replay protection and safe cancellation.
- FR-7: Separate advisory AI output from safety-critical controller decisions.
- FR-8: Provide a web/mobile device dashboard with connection, sensor and safety status.

## Architecture constraints

- Contabo remains a lightweight control plane and must not run real-time motor loops or continuous video/audio inference.
- Prototype may use ESP32-S3 or equivalent for sensors, peripherals and local safety interlocks; compute-heavy perception may run on a paired phone/PC or approved external service.
- Device transport should be selected after threat model and latency tests; do not expose raw MQTT or device debug ports publicly.
- The browser Human Companion's current camera preview is local-only and does not yet provide visual understanding.
- Robot, face/gaze tracking, full-duplex audio and continuous perception are future capabilities, not current implementation claims.

## Phased delivery

1. Document prototype hardware, sensors, compute budget, power, safety and user interaction goals.
2. Build a local bench prototype with camera/mic/display and explicit controls; no autonomous movement.
3. Define device identity, pairing, revocation, telemetry and typed command contracts.
4. Add local safety controller and emergency stop; test network-loss behavior.
5. Add consented visual/audio understanding through the canonical assistant APIs.
6. Integrate expressive avatar, lip sync and gaze behavior.
7. Validate mobile/desktop pairing, privacy, security and physical safety before public release.

## Definition of done

No robot capability is complete until hardware tests, failure-mode tests, network-loss/emergency-stop tests, device authentication/revocation tests and privacy tests pass. A UI mock or simulated telemetry is not proof of working hardware.
