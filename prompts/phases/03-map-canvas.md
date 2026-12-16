# Phase 3 — Map canvas and camera

## ROLE
Act as the senior engineer responsible for this phase of Streetcraft. Follow `CLAUDE.md` and the relevant specifications.

## CONTEXT
This is an approval-gated project. Read the project docs and inspect the current repository before making changes. The current phase is the only authorized scope.

## TASK
Implement the map rendering surface, world/screen coordinate transforms, camera pan/zoom, grid or subtle map background, resize handling, and rendering abstraction. Do not implement road editing yet.

Applicable decisions (`docs/DECISIONS.md`): D-15, D-17, D-18, D-19.
- Space + drag pans (D-17).
- The grid supports grid-snapped road endpoints in Phase 04 (D-15).
- Choose the renderer (PixiJS or Canvas 2D) by a minimal evaluation against D-18 and D-19, and record the result in `docs/DECISIONS.md` (OQ-05).
- The map background uses the `map-bg` token. Road contrast against it is still open (OQ-14): any change to `map-bg` here must keep a 3:1 road contrast achievable in Phase 04 and be checked by the token test.

## CONSTRAINTS
- Do not implement later phases.
- Do not change the approved architecture silently.
- Keep the app runnable.
- Do not create fake or inert controls.
- Do not claim checks passed unless you ran them.
- Explain any dependency additions and architectural deviations.
- If a critical decision is missing, stop and ask rather than guessing.

## ACCEPTANCE CRITERIA
Pan/zoom is stable; pointer-to-world transforms are tested; zoom anchors correctly; rendering stays separate from React UI; empty canvas is polished.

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
