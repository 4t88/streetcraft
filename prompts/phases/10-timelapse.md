# Phase 10 — Timelapse and timeline

## ROLE
Act as the senior engineer responsible for this phase of Streetcraft. Follow `CLAUDE.md` and the relevant specifications.

## CONTEXT
This is an approval-gated project. Read the project docs and inspect the current repository before making changes. The current phase is the only authorized scope.

## TASK
Implement simulated-day timeline, time labels, morning/evening peak markers, playback speed, replay, and seeking that restores deterministic states from saved snapshots plus replay (D-13).

Applicable decisions (`docs/DECISIONS.md`): D-06, D-07, D-13, D-34.
- Timelapse speeds 16×–60×; 16× guaranteed by the D-34 benchmark, 60× best-effort; display the actual achieved speed; never change the timestep or skip steps (D-06, D-07).
- Decide the snapshot interval and storage budget (OQ-07).

## CONSTRAINTS
- Do not implement later phases.
- Do not change the approved architecture silently.
- Keep the app runnable.
- Do not create fake or inert controls.
- Do not claim checks passed unless you ran them.
- Explain any dependency additions and architectural deviations.
- If a critical decision is missing, stop and ask rather than guessing.

## ACCEPTANCE CRITERIA
Timeline matches simulation clock; peak markers match demand profile; replay is deterministic; seeking never displays fabricated state; seeking to any time produces exactly the same state as running continuously to that time (D-13); controls are accessible.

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
