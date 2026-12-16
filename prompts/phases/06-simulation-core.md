# Phase 6 — Simulation core

## ROLE
Act as the senior engineer responsible for this phase of Streetcraft. Follow `CLAUDE.md` and the relevant specifications.

## CONTEXT
This is an approval-gated project. Read the project docs and inspect the current repository before making changes. The current phase is the only authorized scope.

## TASK
Build the pure TypeScript deterministic simulation engine: fixed-step clock, seeded RNG, graph routing, demand interfaces, simulation state, reset/pause/speed semantics, and unit tests. No polished vehicle rendering yet.

Applicable decisions (`docs/DECISIONS.md`): D-05, D-06, D-07, D-13, D-34, D-48, D-54.
- Pure TypeScript engine, independent of React and Zustand, with fully serializable state (D-05).
- At 1×, one simulated minute per real second; the timestep never changes with speed and steps are never skipped or merged (D-06, D-07).
- Decide the timestep value from benchmarks (OQ-01), and the main-thread or worker question from profiling (OQ-03). Define tab-hidden behavior (OQ-09). Record each outcome in `docs/DECISIONS.md`.
- Build a benchmark harness that can run the D-34 benchmark once vehicles and demand exist; report engine-only step timings in this phase.
- Foundations for later driver behavior profiles (D-48, D-54); every driver in this phase and through Phase 13 is Compliant:
  - Seeded randomness that does not depend on evaluation order: a vehicle's random decisions must not change when other vehicles are added, removed, or processed in a different order. Test this property.
  - A per-vehicle driver-trait record in the serializable state, holding only what the Compliant profile needs (OQ-16 decides the full trait model in Phase 14).
  - A driver behavior configuration in `SimulationConfig` that contains only the Compliant profile. No other profiles, presets, or controls.
  - Decide whether reproducibility is promised across browsers, and record the outcome (OQ-17). Reproducibility within the same runtime, across continuous execution, seeking, saving, and loading, is mandatory either way (D-13, D-54).

## CONSTRAINTS
- Do not implement later phases.
- Do not change the approved architecture silently.
- Keep the app runnable.
- Do not create fake or inert controls.
- Do not claim checks passed unless you ran them.
- Explain any dependency additions and architectural deviations.
- If a critical decision is missing, stop and ask rather than guessing.

## ACCEPTANCE CRITERIA
Same seed and inputs reproduce the same result; pause freezes logical time; speed scales elapsed sim time; routing respects graph connectivity; tests pass.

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
