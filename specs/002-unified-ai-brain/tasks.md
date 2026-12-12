# Tasks: Unified Personal AI Brain and Agent Orchestration

## Phase A — audit and contract
- [ ] T001 Inventory existing auth, conversation, planner, agent registry, policy, approval, DB and audit implementations.
- [ ] T002 Produce a gap matrix: implemented, partial, missing, disabled and unverified.
- [ ] T003 Define typed conversation, agent-run, step, task and cancellation contracts.
- [ ] T004 Add contract tests and owner/project isolation tests before changing behavior.

## Phase B — first effective agents
- [ ] T005 Audit current Project Manager and Research agent definitions and their tools.
- [ ] T006 Implement real bounded read-only execution for the first agent through the existing policy gateway.
- [ ] T007 Implement the second agent and controlled delegation through the same orchestrator.
- [ ] T008 Persist run status, progress, errors and cancellation.
- [ ] T009 Display actual run states and outputs in the workspace; remove fake status indicators.

## Phase C — shared memory
- [ ] T010 Audit existing knowledge schema and conversation persistence.
- [ ] T011 Design owner/project-scoped memory records with provenance, sensitivity and retention.
- [ ] T012 Implement retrieval with authorization before semantic search.
- [ ] T013 Add inspect/correct/export/delete controls and tests.

## Phase D — multi-client contracts
- [ ] T014 Define versioned client API contracts and device/client registration.
- [ ] T015 Verify web/PWA compatibility and offline/reconnect behavior.
- [ ] T016 Document Android/iPhone, desktop and robot client integration requirements.

## Verification and delivery
- [ ] T017 Add prompt-injection, tool allowlist, approval replay/expiry and cancellation tests.
- [ ] T018 Run DB migration tests where applicable and all repository CI checks.
- [ ] T019 Update architecture, roadmap and this task list with evidence.
- [ ] T020 Obtain explicit owner approval before any production deployment.

No task is complete merely because an agent role or UI card exists. Evidence must show actual authorized execution.
