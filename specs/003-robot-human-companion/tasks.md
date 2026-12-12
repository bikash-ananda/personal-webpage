# Tasks: Multimodal Human Companion and Robot Client

## Phase A — audit and requirements
- [ ] T001 Audit current Human Companion, conversation API, model gateway and PWA permissions.
- [ ] T002 Inventory prototype hardware and record compute, power, thermal, network and safety constraints.
- [ ] T003 Define camera/microphone consent, retention and external-processing policy.

## Phase B — local companion prototype
- [ ] T004 Verify camera/microphone are off by default and have explicit indicators and stop controls.
- [ ] T005 Improve speech interruption and graceful browser/device fallbacks.
- [ ] T006 Prototype visual understanding using explicitly shared frames only; keep current local-only preview behavior until this is separately implemented.
- [ ] T007 Evaluate latency, quality, privacy and provider cost on a client/PC rather than the shared VPS.

## Phase C — robot pairing and safety
- [ ] T008 Define versioned device protocol and capability manifest.
- [ ] T009 Implement short-lived pairing, device credential storage and revocation.
- [ ] T010 Implement telemetry heartbeat and replay-resistant command identifiers.
- [ ] T011 Implement local watchdog, safe state and physical emergency stop.
- [ ] T012 Test network loss, stale commands, invalid payloads, overheating and low-battery scenarios.

## Phase D — integration
- [ ] T013 Connect robot client to canonical assistant APIs; do not create a robot-only brain.
- [ ] T014 Implement expressive display/avatar and audio pipeline.
- [ ] T015 Keep all physical actuation disabled until local interlocks and owner approvals pass.

## Verification and release
- [ ] T016 Run privacy, authorization, revocation, media and device safety tests.
- [ ] T017 Perform real hardware bench tests and record results.
- [ ] T018 Document supported devices, limitations, operating conditions and rollback.
- [ ] T019 Obtain explicit owner approval before public release or enabling physical actuation.
