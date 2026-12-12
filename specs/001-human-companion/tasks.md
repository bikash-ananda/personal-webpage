# Tasks: Human Companion — Browser Foundation

Task status reflects repository evidence at the time of adoption. Existing code is not automatically considered verified or deployed.

- [x] T001 Audit existing companion component, conversation route and workspace integration. Evidence: source files present on `main`.
- [x] T002 Record explicit privacy boundary: camera preview is local-only; no visual understanding is claimed. Evidence: feature specification and current implementation review.
- [x] T003 Record voice interruption behavior: cancel active speech synthesis when owner takes the floor. Evidence: current component implementation.
- [ ] T004 Add focused route tests for unauthenticated/non-owner denial, trusted-origin rejection, message count/role/length validation and gateway failure.
- [ ] T005 Add or document component checks for camera-off default, explicit permission request, stop control, speech API fallback and interruption state.
- [ ] T006 Run agent runtime and AI gateway regression scripts.
- [ ] T007 Run TypeScript typecheck, ESLint and production build on the exact candidate commit.
- [ ] T008 Inspect CI results and record the exact commit plus each job result.
- [ ] T009 Verify intended deployment target before any deploy; confirm VPS health and domain behavior only after an explicitly approved deployment.
- [ ] T010 Update this checklist and implementation status with evidence; separate code-merged, CI-validated and deployed states.

## Completion rule

Do not mark T004–T010 complete based on code inspection alone. Link or record actual test/CI/deployment evidence. Camera vision, face/gaze tracking, full-duplex audio and robot integration remain separate future specifications.
