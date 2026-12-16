# Phase 7 — Vehicles and intersections

## ROLE
Act as the senior engineer responsible for this phase of Streetcraft. Follow `CLAUDE.md` and the relevant specifications.

## CONTEXT
This is an approval-gated project. Read the project docs and inspect the current repository before making changes. The current phase is the only authorized scope.

## TASK
Implement vehicle agents, edge progress, following distance, road direction, queues, road capacity, and basic intersection conflict/priority rules. Add simulation invariants and tests.

Applicable decisions (`docs/DECISIONS.md`): D-04, D-09, D-10, D-11, D-12, D-16.
- Vehicles follow the car ahead within a lane, choose a lane on entering a road, and never change lanes mid-road (D-04).
- Priority control and fixed-time signals; all-way stops deferred (D-09). Arterial roads have priority; right-hand traffic (D-16).
- Tests verify that vehicles never run red lights and that signals and priority control produce measurably different results (D-10).
- Detect and report gridlock, never force vehicles through it, and do not auto-pause (D-11, D-12). Define the detection rule and record it (OQ-11).

## CONSTRAINTS
- Do not implement later phases.
- Do not change the approved architecture silently.
- Keep the app runnable.
- Do not create fake or inert controls.
- Do not claim checks passed unless you ran them.
- Explain any dependency additions and architectural deviations.
- If a critical decision is missing, stop and ask rather than guessing.

## ACCEPTANCE CRITERIA
Vehicles never use invalid routes or wrong-way edges; no overlapping/conflicting intersection grants; queues and capacity affect flow; deterministic tests pass.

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
