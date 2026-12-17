# Phase 4 — Road graph and editor

## ROLE
Act as the senior engineer responsible for this phase of Streetcraft. Follow `CLAUDE.md` and the relevant specifications.

## CONTEXT
This is an approval-gated project. Read the project docs and inspect the current repository before making changes. The current phase is the only authorized scope.

## TASK
Implement the typed road graph, snapping, road drawing, connecting, selecting, deleting, validation feedback, and undo/redo. Add tests for graph invariants. Keep simulation out of scope.

Applicable decisions (`docs/DECISIONS.md`): D-15, D-16, D-35, D-20, D-55, D-56, D-57.
- Draw roads through the existing `MapRenderer` and camera (D-55, D-56). Assign left-button drag to the active tool; Space + drag and middle-button drag keep panning (D-57).
- This phase builds the editor as it operates in Design mode. The formal Design/Run mode system, mode switching, the edit-during-run confirmation, and simulation integration are introduced in Phase 09 (D-14, D-39). Do not add simulation controls or mode-switching behavior here.
- Straight segments with grid-snapped endpoints at any angle; 1–2 lanes per direction; one-way roads; automatic intersections at crossings; no bridges (D-15).
- Road classes Local (40 km/h) and Arterial (60 km/h); speed limit and priority derive from class; right-hand traffic (D-16, D-35).
- Resolve how off-grid crossing points are handled (OQ-12) before implementing crossings, and record the decision.
- Resolve road color contrast against the map (OQ-14) before roads are first rendered: adjust the road tokens or record a documented alternative, and add the chosen pairs to the token contrast test.
- Editing is desktop and tablet only; mobile is view-only (D-20).

## CONSTRAINTS
- Do not implement later phases.
- Do not change the approved architecture silently.
- Keep the app runnable.
- Do not create fake or inert controls.
- Do not claim checks passed unless you ran them.
- Explain any dependency additions and architectural deviations.
- If a critical decision is missing, stop and ask rather than guessing.

## ACCEPTANCE CRITERIA
Users can create and edit valid connected networks; invalid geometry is rejected clearly; undo/redo restores exact graph state; tests cover edge cases.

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
