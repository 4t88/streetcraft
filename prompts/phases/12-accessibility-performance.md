# Phase 12 — Accessibility, polish and performance

## ROLE
Act as the senior engineer responsible for this phase of Streetcraft. Follow `CLAUDE.md` and the relevant specifications.

## CONTEXT
This is an approval-gated project. Read the project docs and inspect the current repository before making changes. The current phase is the only authorized scope.

## TASK
Run a structured accessibility, responsive, visual, and performance pass. Fix critical issues, benchmark rendering and simulation, profile hotspots, and optimize only where evidence supports it.

Applicable decisions (`docs/DECISIONS.md`): D-18, D-19, D-20, D-28, D-34, D-38.
- Performance targets and reference hardware: D-18, D-19. The 16× guarantee is verified with the D-34 benchmark; report results as measured.
- Target browsers are the latest two versions of Chrome, Edge, Firefox, and Safari (D-38); expand Playwright coverage beyond Chromium (D-28).
- Mobile is view-only (D-20).

## CONSTRAINTS
- Do not implement later phases.
- Do not change the approved architecture silently.
- Keep the app runnable.
- Do not create fake or inert controls.
- Do not claim checks passed unless you ran them.
- Explain any dependency additions and architectural deviations.
- If a critical decision is missing, stop and ask rather than guessing.

## ACCEPTANCE CRITERIA
Keyboard core flows work; focus and contrast are sound; reduced motion works; target browsers and viewport QA pass; benchmark results are documented.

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
