# GitHub Spec Kit — Adoption in Personal AI OS

**Upstream:** https://github.com/github/spec-kit  
**License:** MIT  
**Adoption date:** 2026-12-12

## Decision

Adopt the principles and repository artifacts of GitHub Spec Kit's Spec-Driven Development workflow. Do not install the Specify CLI or its Python/uv runtime on the Contabo production VPS.

This is a deliberate lightweight adoption: the repository holds the constitution, feature specifications, plans and task checklists; the coding assistant follows the workflow through `AGENTS.md`. This gives the project traceable requirements without adding production dependencies or changing the running application.

## Workflow

For each meaningful feature:

1. **Constitution** — read `.specify/memory/constitution.md`; it is the project's stable engineering contract.
2. **Specify** — create `specs/<NNN>-<feature>/spec.md`: problem, user stories, functional requirements, acceptance criteria, constraints, risks and out-of-scope behavior.
3. **Plan** — create `plan.md`: current-state audit, proposed design, components/files, data/security implications, migration/rollback, operational impact and validation strategy.
4. **Tasks** — create `tasks.md`: ordered implementation tasks with testable completion criteria.
5. **Implement** — complete only scoped tasks, preserving existing behavior.
6. **Verify / converge** — run focused regression tests and repository CI; reconcile spec, plan and tasks with actual results. A task is complete only with evidence.

For bugs, record reproduction, root cause, fix and regression test. For major ideas, record evidence, unknowns, cost and a go / clarify / stop decision before implementation.

## Repository mapping

- `AGENTS.md`: instructions coding agents must read.
- `.specify/memory/constitution.md`: project-wide principles.
- `specs/`: feature specifications, plans and tasks.
- `docs/`: cross-cutting architecture, deployment, roadmap and operating decisions.

## Safety and rollout

- No changes to production VPS, shared Caddy, DNS, firewall or unrelated projects are part of this adoption.
- No new runtime dependencies are added to the web application.
- No production CLI installation is required.
- Do not overwrite historical roadmap/status documents merely to make them appear current; reconcile conflicts explicitly in a scoped documentation task.
- Reassess whether the full Specify CLI is useful only if the team later needs generated agent-specific commands, presets, extensions or automated workflows.

## First governed feature

The first example is `specs/001-human-companion/`. It documents the currently implemented browser companion slice and explicitly separates it from future visual understanding, streaming/full-duplex audio and robot integration. The specification does not claim those future capabilities are already implemented.
