# Phase 0 — Discovery and technical plan

> **Historical record — notice added 2026-12-15.** Phase 0 is complete. Its outcomes are recorded in `docs/DECISIONS.md`, which is now the authority. This prompt is preserved unchanged below.

## ROLE
Act as the senior engineer responsible for this phase of Streetcraft. Follow `CLAUDE.md` and the relevant specifications.

## CONTEXT
This is an approval-gated project. Read the project docs and inspect the current repository before making changes. The current phase is the only authorized scope.

## TASK
Read all project docs, inspect the repository, validate the stack, identify architectural risks, and return the Phase 0 output format in MASTER_PROMPT.md. Do not implement the product. Stop for approval.

## CONSTRAINTS
- Do not implement later phases.
- Do not change the approved architecture silently.
- Keep the app runnable.
- Do not create fake or inert controls.
- Do not claim checks passed unless you ran them.
- Explain any dependency additions and architectural deviations.
- If a critical decision is missing, stop and ask rather than guessing.

## ACCEPTANCE CRITERIA
A written architecture decision, repository plan, risk register, and Phase 1 acceptance criteria. No unapproved implementation.

## REQUIRED RESPONSE FORMAT
1. Phase objective and scope confirmation
2. Existing code/architecture inspected
3. Implementation plan
4. Files to create or modify
5. Risks and assumptions
6. Implementation summary
7. Tests, typecheck, lint and build actually run, with results
8. Acceptance criteria checklist
9. Known limitations and manual QA steps
10. Explicit statement: "Stopped at the end of this phase; awaiting approval."

Do not proceed to the next phase.
