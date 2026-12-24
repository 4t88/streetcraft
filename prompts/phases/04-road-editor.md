# Phase 4 — Road graph and editor

## ROLE
Act as the senior engineer responsible for this phase of Streetcraft. Follow `CLAUDE.md` and the relevant specifications.

## CONTEXT
This is an approval-gated project. Read the project docs and inspect the current repository before making changes. The current phase is the only authorized scope.

## TASK
Implement the typed road graph, snapping, road drawing, connecting, selecting, deleting, validation feedback, and undo/redo. Add tests for graph invariants. Keep simulation out of scope.

Applicable decisions (`docs/DECISIONS.md`): D-15, D-16, D-35, D-20, D-55, D-56, D-57, D-61 to D-72.
- Draw roads through the existing `MapRenderer` and camera (D-55, D-56). Space + drag and middle-button drag keep panning (D-57). Every editing tool treats a left-button press whose movement is at or below the click/drag threshold as a click acted on at release, and a larger movement as a pan (D-72).
- This phase builds the editor as it operates in Design mode. The formal Design/Run mode system, mode switching, the edit-during-run confirmation, and simulation integration are introduced in Phase 09 (D-14, D-39). Do not add simulation controls or mode-switching behavior here.
- Straight segments with grid-snapped endpoints at any angle; 1–2 lanes per direction; one-way roads; automatic intersections at crossings; no bridges (D-15).
- Road classes Local (40 km/h) and Arterial (60 km/h); speed limit and priority derive from class; right-hand traffic (D-16, D-35).
- Road graph (D-61, resolving OQ-12): store roads with stable IDs and integer grid endpoints; derive nodes, edges, crossings, and T-junctions deterministically with exact rational coordinates and BigInt predicates; derive node and edge IDs from canonical geometry. Follow the representation and invariants in `ARCHITECTURE.md` section 4, "Road graph", and test every invariant, including that the same roads in any order give an identical graph. Allocate road IDs as D-70 specifies and record the exact format in `ARCHITECTURE.md`.
- Validation (D-62): reject identical endpoints, overlapping roads, derived edges shorter than 10 m, and interior crossings below 15°, changing nothing; show disconnected roads, separate components, and dead ends as warnings.
- Editor state (D-63): a Zustand store, added in this phase (explain the dependency). Graph, geometry, validation, and history are pure TypeScript, independent of Zustand and React. History restores the exact road collection and holds at most 100 steps.
- Input (D-64): the keyboard editing cursor, Enter, Shift + arrow panning, Escape, and Delete/Backspace; on tablets, a tap acts as a click for the active tool and a one-finger drag pans. Select, Road, and Erase are the editing tools; Pan is a navigation mode. Keyboard navigation outside editing contexts stays as in D-57.
- Pointer model and hit testing (D-72, resolving OQ-20): click to start and click to finish a road, with no drag-to-draw and no chained drawing; a rejected finish keeps the unfinished road. Enter acts as a click at the editing cursor in every editing tool, including Erase. An activation where there is no road clears the selection in Select and does nothing in Erase. In the Erase tool, a click or tap erases the first candidate at the pointer and Enter erases the first candidate at the editing cursor, each independently of the other. Highlights show both targets: on desktop, the first candidate under the mouse while it is over the map; and, on desktop and tablets while the map has focus, the first candidate at the editing cursor. If these are different roads, both are highlighted, and the highlight for Enter looks different from the highlight for the mouse; if they are the same road, it is highlighted once, with the highlight for Enter. On tablets there is no hover highlight. Both highlights follow the D-69 rules for editing feedback, do not rely on color alone, and are distinguishable from a selection; record their appearance in `DESIGN_SYSTEM.md`. Order candidates by centerline distance, then by numeric road ID, higher first (never by string comparison). In the Select tool, cycle on repeated clicks or taps within the repeat-selection radius, or on repeated Enter with the cursor at the same grid point, while the candidate set is unchanged; wrap and announce the position. The candidate order is fixed by the first selection of a cycle and kept until the cycle ends; the announced position refers to that order. Keep the click/drag threshold, the repeat-selection radius, and the minimum hit width as separate tunable constants and record their values.
- Undo and Redo (D-72): visible controls on desktop and tablet, with labels and shortcuts (D-68), each unavailable while its history is empty (its shortcut then does nothing). When available, Undo or Redo first cancels an unfinished road and then performs the history operation; Escape always cancels an unfinished road. Keep the 100-step history (D-63).
- Tests for D-72, in Vitest for the pure logic and Playwright where the browser matters:
  - Click versus drag: movement just below and exactly at the threshold is a click acted on at release; movement just above it pans without a jump and does not act. Space + drag and middle drag pan in every tool. Touch keeps its movement and time thresholds.
  - Separate constants: with the repeat-selection radius and the click/drag threshold set to different values, each governs only its own behavior. A second click that is a valid click but outside the radius starts again with the first candidate; one inside the radius cycles.
  - Candidate order: by exact centerline distance; equal distances by numeric road ID, higher first, including `r10` before `r9`.
  - Cycling: repeated clicks and repeated Enter cycle and wrap; with three or more candidates, each is selected exactly once before wrapping; a different location, a cursor moved to another grid point, or a changed candidate set (for example after a road is added or erased there) resets to the first candidate; the "n of m" announcement appears only with more than one candidate.
  - Cycle order: the first selection of a cycle orders the candidates nearest first. With three or more candidates, a second click within the repeat-selection radius selects the next candidate in the original order. Place it where sorting again would give a different order and a different next road, whether next is counted by position or from the selected road, so the test fails if the list is sorted again. Keep clicking at that second point until the cycle wraps: each click selects the next road in the original order and announces its position in that order. A new cycle, started by a different location or a changed candidate set, calculates a fresh order. For the different location, use a point outside the radius with the same candidates, where the fresh order differs from the previous one.
  - Empty activation: a click, tap, or Enter where there is no road clears the selection in Select and changes nothing in Erase.
  - Minimum hit width: a one-lane road can be hit at the minimum zoom. On a road drawn narrower than the minimum hit width, a point just inside half that width from the centerline hits the road, and a point just outside does not.
  - Road tool: click, click creates one road; a drag between them pans and keeps the unfinished road; clicking again at the endpoint starts a connected road; a rejected finish keeps the unfinished road; Escape cancels it. Enter, Enter gives the same result.
  - Erase: a click and Enter in the Erase tool remove the first candidate, and Undo restores it.
  - Erase targets: with the editing cursor on road A and the mouse hovering over road B, Enter erases A and leaves B; in the same setup, a click on B erases B and leaves A. With the cursor where there is no road and the mouse over B, Enter erases nothing. With the cursor on A and focus outside the map, Enter erases nothing. Where two roads are under the cursor, Enter erases only the first candidate.
  - Erase highlight: with the map focused, the cursor on A and the mouse over B, both are highlighted, A with the highlight for Enter and B with the highlight for the mouse; with both on the same road, only that road is, with the highlight for Enter. From the two-road state, moving the mouse to a place with no road, or off the map, leaves only A highlighted, and moving the cursor to a grid point with no road leaves only B highlighted. Without map focus, only the road under the mouse is highlighted. Where several roads are under the cursor or the mouse, only the first candidate there is highlighted for it. With the cursor where A and B cross and the mouse on A away from the crossing, with B the newer road, so that it is first at the cursor, B has the highlight for Enter and A the highlight for the mouse. After an erase, Undo, Redo, zoom, or pan, the highlights match what a click or Enter would erase next, without moving the mouse or the cursor; use crossing roads so that the first candidate changes. Leaving the Erase tool removes both highlights. On a tablet, only the road at the cursor is highlighted, also after a tap, while the map has focus.
  - Undo and Redo controls: visible and reachable by keyboard; labeled with their shortcuts; each unavailable, with its shortcut doing nothing, while its history is empty; the same result as the shortcuts; when available, they cancel an unfinished road first and then act; Escape cancels an unfinished road with empty history; they work with touch on a tablet viewport; history drops the oldest step after 100.
  - Mobile: no editing controls, including Undo and Redo, and editing keyboard shortcuts do nothing; panning and zooming still work.
- Erasing removes whole roads (D-65). Road width and the thicker Arterial edge follow D-66; record the exact edge widths in `DESIGN_SYSTEM.md`.
- Expose no intersection control settings; they arrive in Phase 07 (D-67).
- Use visible tool labels with shortcuts and a help panel, not tooltips (D-68); no component library is needed (OQ-13 stays open).
- Road colors (D-69, resolving OQ-14): before roads are first rendered, apply the D-69 road token values to `src/styles/tokens.css` and add the D-69 pairs to `src/styles/tokens.test.ts`, including the grid test change. Draw a road edge of at least 1.5 CSS pixels, keep editing feedback separated from the road edge, and support forced-colors mode as D-69 specifies.
- World extent (D-71, resolving OQ-19): road endpoints are integer grid indices from −1,000 to +1,000 on each axis, with `MAX_ENDPOINT_GRID_INDEX` derived from `MAX_CENTER_DISTANCE_M / GRID_MINOR_SPACING_M`. Check endpoints before BigInt conversion and before other placement checks; show invalid feedback for pointer placements outside and never clamp them; stop the keyboard cursor at the boundary. Draw a subtle, proportionate buildable-area boundary that stays subordinate to roads in both themes and in forced-colors mode, and record its appearance in `DESIGN_SYSTEM.md`.
- Resolve OQ-21 (crossing angle at T-junctions) and OQ-22 (clearance between roads that are not connected) with the user before implementing the parts they affect.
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
