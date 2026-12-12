# Tasks: [Feature Name]

Tasks are ordered, independently verifiable and scoped. Mark complete only with evidence.

## 1. Audit and specification
- [ ] T001 Inspect current implementation and dependencies.
- [ ] T002 Confirm requirements, assumptions and acceptance criteria.

## 2. Implementation
- [ ] T003 Implement the smallest approved change.
- [ ] T004 Add authorization, validation and error handling.
- [ ] T005 Add regression tests.

## 3. Verification and delivery
- [ ] T006 Run focused tests.
- [ ] T007 Run `npm run test:agent-runtime` and `npm run test:ai-gateway`.
- [ ] T008 Run `npm run typecheck`, `npm run lint` and `npm run build`.
- [ ] T009 Inspect CI for the exact commit.
- [ ] T010 Update docs and report what is implemented, verified and deployed.

## Evidence

Record commit SHA, test commands/results, CI URL and deployment health evidence. Do not infer deployment from a successful build.
