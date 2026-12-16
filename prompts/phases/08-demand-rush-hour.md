# Phase 8 — Demand and rush-hour model

## ROLE
Act as the senior engineer responsible for this phase of Streetcraft. Follow `CLAUDE.md` and the relevant specifications.

## CONTEXT
This is an approval-gated project. Read the project docs and inspect the current repository before making changes. The current phase is the only authorized scope.

## TASK
Implement configurable origin/destination demand between residential and commercial demand zones (D-08), deterministic spawning, vehicle mix if supported, and a daily demand curve with distinct morning and evening peaks. Expose validated simulation parameters.

Applicable decisions (`docs/DECISIONS.md`): D-08, D-48, D-54.
- Demand comes from residential and commercial zones attached to road nodes, with adjustable trip weights; the default daily profile has morning and evening peaks (D-08).
- Help define the reference benchmark network for D-34 (OQ-02).
- Foundations for later driver behavior profiles (D-48, D-54): assign each spawned vehicle its driver traits from the driver behavior configuration, which contains only the Compliant profile, using the order-independent seeded randomness from Phase 06. Add no other profiles, presets, or controls.

## CONSTRAINTS
- Do not implement later phases.
- Do not change the approved architecture silently.
- Keep the app runnable.
- Do not create fake or inert controls.
- Do not claim checks passed unless you ran them.
- Explain any dependency additions and architectural deviations.
- If a critical decision is missing, stop and ask rather than guessing.

## ACCEPTANCE CRITERIA
Rush-hour periods create measurable demand increases; demand controls affect outcomes; unreachable routes are handled; profiles are testable and documented.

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
