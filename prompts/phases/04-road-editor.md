# Phase 4 — Road graph and editor

## ROLE
Act as the senior engineer responsible for this phase of Streetcraft. Follow `CLAUDE.md` and the relevant specifications.

## CONTEXT
This is an approval-gated project. Read the project docs and inspect the current repository before making changes. The current phase is the only authorized scope.

## TASK
Implement the typed road graph, snapping, road drawing, connecting, selecting, deleting, validation feedback, and undo/redo. Add tests for graph invariants. Keep simulation out of scope.

Applicable decisions (`docs/DECISIONS.md`): D-15, D-16, D-35, D-20, D-55, D-56, D-57, D-61 to D-71.
- Draw roads through the existing `MapRenderer` and camera (D-55, D-56). Assign left-button drag to the active tool; Space + drag and middle-button drag keep panning (D-57). What a desktop left drag does in the Select and Road tools is open (OQ-20).
- This phase builds the editor as it operates in Design mode. The formal Design/Run mode system, mode switching, the edit-during-run confirmation, and simulation integration are introduced in Phase 09 (D-14, D-39). Do not add simulation controls or mode-switching behavior here.
- Straight segments with grid-snapped endpoints at any angle; 1–2 lanes per direction; one-way roads; automatic intersections at crossings; no bridges (D-15).
- Road classes Local (40 km/h) and Arterial (60 km/h); speed limit and priority derive from class; right-hand traffic (D-16, D-35).
- Road graph (D-61, resolving OQ-12): store roads with stable IDs and integer grid endpoints; derive nodes, edges, crossings, and T-junctions deterministically with exact rational coordinates and BigInt predicates; derive node and edge IDs from canonical geometry. Follow the representation and invariants in `ARCHITECTURE.md` section 4, "Road graph", and test every invariant, including that the same roads in any order give an identical graph. Allocate road IDs as D-70 specifies and record the exact format in `ARCHITECTURE.md`.
- Validation (D-62): reject identical endpoints, overlapping roads, derived edges shorter than 10 m, and interior crossings below 15°, changing nothing; show disconnected roads, separate components, and dead ends as warnings.
- Editor state (D-63): a Zustand store, added in this phase (explain the dependency). Graph, geometry, validation, and history are pure TypeScript, independent of Zustand and React. History restores the exact road collection and holds at most 100 steps.
- Input (D-64): the keyboard editing cursor, Enter, Shift + arrow panning, Escape, and Delete/Backspace; on tablets, a tap acts as a click for the active tool and a one-finger drag pans. Select, Road, and Erase are the editing tools; Pan is a navigation mode. Keyboard navigation outside editing contexts stays as in D-57.
- Erasing removes whole roads (D-65). Road width and the thicker Arterial edge follow D-66; record the exact edge widths in `DESIGN_SYSTEM.md`.
- Expose no intersection control settings; they arrive in Phase 07 (D-67).
- Use visible tool labels with shortcuts and a help panel, not tooltips (D-68); no component library is needed (OQ-13 stays open).
- Road colors (D-69, resolving OQ-14): before roads are first rendered, apply the D-69 road token values to `src/styles/tokens.css` and add the D-69 pairs to `src/styles/tokens.test.ts`, including the grid test change. Draw a road edge of at least 1.5 CSS pixels, keep editing feedback separated from the road edge, and support forced-colors mode as D-69 specifies.
- World extent (D-71, resolving OQ-19): road endpoints are integer grid indices from −1,000 to +1,000 on each axis, with `MAX_ENDPOINT_GRID_INDEX` derived from `MAX_CENTER_DISTANCE_M / GRID_MINOR_SPACING_M`. Check endpoints before BigInt conversion and before other placement checks; show invalid feedback for pointer placements outside and never clamp them; stop the keyboard cursor at the boundary. Draw a subtle, proportionate buildable-area boundary that stays subordinate to roads in both themes and in forced-colors mode, and record its appearance in `DESIGN_SYSTEM.md`.
- Resolve OQ-20 (pointer details of the editing tools, including chained drawing), OQ-21 (crossing angle at T-junctions), and OQ-22 (clearance between roads that are not connected) with the user before implementing the parts they affect.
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
