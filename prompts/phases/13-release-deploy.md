# Phase 13 — Release and deployment

## ROLE
Act as the senior engineer responsible for this phase of Streetcraft. Follow `CLAUDE.md` and the relevant specifications.

## CONTEXT
This is an approval-gated project. Read the project docs and inspect the current repository before making changes. The current phase is the only authorized scope.

## TASK
Prepare production release: GitHub Actions checks, Vercel configuration, metadata, error states, README/user guide, project format docs, and final smoke tests. Do not add analytics or accounts.

Applicable decisions (`docs/DECISIONS.md`): D-02, D-03, D-23, D-31, D-32.
- Spanish must be complete before the first public release (D-23).
- Deploy from `vysterical/streetcraft` through pull requests into `main`; nothing is pushed without explicit permission (D-02, D-32).

## CONSTRAINTS
- Do not implement later phases.
- Do not change the approved architecture silently.
- Keep the app runnable.
- Do not create fake or inert controls.
- Do not claim checks passed unless you ran them.
- Explain any dependency additions and architectural deviations.
- If a critical decision is missing, stop and ask rather than guessing.

## ACCEPTANCE CRITERIA
Production build and deployment succeed; preview/production behavior is verified; no secrets; smoke tests pass; known limitations are documented.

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
