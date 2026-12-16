# Phase 15 — Lane changes and motorcycle filtering (proposed)

## ROLE
Act as the senior engineer responsible for this phase of Streetcraft. Follow `CLAUDE.md` and the relevant specifications.

## CONTEXT
This is an approval-gated project. Read the project docs and inspect the current repository before making changes. The current phase is the only authorized scope.

## TASK
Extend the road and vehicle model with lane changing, aggressive merging, and motorcycle filtering, integrated with the driver behavior profiles from Phase 14. Introduce the Santo Domingo-inspired preset.

Applicable decisions (`docs/DECISIONS.md`): D-04, D-11, D-13, D-18, D-22, D-23, D-34, D-50, D-51, D-52, D-53, D-54.
- Before implementing, revisit D-04 and the invariants that depend on it, such as "vehicles never change lanes mid-road" in `SIMULATION_SPEC.md`. Propose the change, get approval, and record it as a new decision (D-50).
- Decide how lane changes, merging, and filtering are modeled, and how they interact with gridlock detection, and record it (OQ-18).
- Lane changes, merging, and filtering never cause overlaps or unsafe conflict-zone occupation; wrong-way, edge-boundary, and other safety invariants hold (D-51).
- Determinism requirements from D-54 apply, including seeking, saving, and loading.
- Add a motorcycle vehicle class if Phase 08 did not.
- Santo Domingo-inspired preset (D-53): use a descriptive name such as "Dense mixed traffic — Santo Domingo-inspired"; state in the interface that it is a stylized, configurable traffic pattern, not a representation of every driver in the Dominican Republic; make it a distribution of different drivers; never select it automatically based on the user's location or language. Translate it in English and Spanish (D-22, D-23).

## CONSTRAINTS
- Do not implement later phases.
- Do not change the approved architecture silently.
- Keep the app runnable.
- Do not create fake or inert controls.
- Do not claim checks passed unless you ran them.
- Explain any dependency additions and architectural deviations.
- If a critical decision is missing, stop and ask rather than guessing.
- This phase is a proposal (D-52): confirm it is approved before starting.

## ACCEPTANCE CRITERIA
The D-04 revision is approved and recorded before implementation; lane changes and filtering never cause overlaps or unsafe conflict-zone occupation; determinism holds, including seeking, saving, and loading; the Santo Domingo-inspired preset meets D-53; the D-34 benchmark and the D-18 target are measured with the most demanding preset and reported honestly.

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
