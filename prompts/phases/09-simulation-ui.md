# Phase 9 — Simulation UI and metrics

## ROLE
Act as the senior engineer responsible for this phase of Streetcraft. Follow `CLAUDE.md` and the relevant specifications.

## CONTEXT
This is an approval-gated project. Read the project docs and inspect the current repository before making changes. The current phase is the only authorized scope.

## TASK
Connect the engine to the renderer and UI. Implement moving vehicles, start/pause/reset, speed controls, demand controls, Run-mode display of the intersection control settings added in Phase 07 (D-67; no new intersection behavior), and live metrics. Use interpolation and avoid per-vehicle React renders.

Applicable decisions (`docs/DECISIONS.md`): D-06, D-07, D-11, D-12, D-14, D-17, D-18, D-21, D-39, D-55, D-67.
- Separate Design and Run modes; editing during a run asks for confirmation and then ends the run (D-14, D-39).
- P plays and pauses (D-17). Normal speeds 0.5×–4×; display the actual achieved speed (D-06, D-07).
- Report gridlock in the UI without auto-pausing (D-11, D-12).
- Ship the single sample city (D-21, D-39).
- Measure performance against D-18 and run the D-34 benchmark; report the results as measured. Include a real reference-class tablet. If rendering causes a D-18 failure after reasonable Canvas 2D optimization, reconsider the renderer under D-55.
- Open questions to resolve or keep open with evidence: OQ-04, OQ-08, OQ-10.
- Complete the color-vision accessibility review of vehicle and congestion colors (OQ-15) before they are first rendered, and supplement color with patterns or shapes so status never depends on color alone.

## CONSTRAINTS
- Do not implement later phases.
- Do not change the approved architecture silently.
- Keep the app runnable.
- Do not create fake or inert controls.
- Do not claim checks passed unless you ran them.
- Explain any dependency additions and architectural deviations.
- If a critical decision is missing, stop and ask rather than guessing.

## ACCEPTANCE CRITERIA
Controls affect actual engine behavior; vehicles move smoothly; metrics match engine data; pause/reset work; performance is measured at agreed city sizes.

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
