# Phase 5 — Project persistence

## ROLE
Act as the senior engineer responsible for this phase of Streetcraft. Follow `CLAUDE.md` and the relevant specifications.

## CONTEXT
This is an approval-gated project. Read the project docs and inspect the current repository before making changes. The current phase is the only authorized scope.

## TASK
Implement local-first project save/load, schema-versioned JSON import/export, validation, and safe failure handling. Do not add accounts or cloud storage.

Applicable decisions (`docs/DECISIONS.md`): D-03, D-05, D-70, D-71.
- Local-first only; no backend or accounts (D-03).
- Reject the whole import if any road endpoint is not an integer or lies outside the D-71 range (grid indices −1,000 to +1,000 on each axis), without changing the active project.
- Road IDs (D-70): reject the whole import if any road ID does not match the editor's road ID format (recorded in `ARCHITECTURE.md` in Phase 04). Do not save the road ID counter; on load, start it above the highest road ID present.
- Choose localStorage or IndexedDB from measured project sizes and record it (OQ-06).

## CONSTRAINTS
- Do not implement later phases.
- Do not change the approved architecture silently.
- Keep the app runnable.
- Do not create fake or inert controls.
- Do not claim checks passed unless you ran them.
- Explain any dependency additions and architectural deviations.
- If a critical decision is missing, stop and ask rather than guessing.

## ACCEPTANCE CRITERIA
Projects round-trip without loss; invalid files do not mutate active project; version and migration behavior are documented; storage failures are handled.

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
