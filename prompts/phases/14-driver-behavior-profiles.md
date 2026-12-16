# Phase 14 — Driver behavior profiles (proposed)

## ROLE
Act as the senior engineer responsible for this phase of Streetcraft. Follow `CLAUDE.md` and the relevant specifications.

## CONTEXT
This is an approval-gated project. Read the project docs and inspect the current repository before making changes. The current phase is the only authorized scope.

## TASK
Add configurable driver behavior profiles on top of the Compliant foundations from Phases 06–08: speeding, red-light violations, rolling yields, and intersection blocking; individual driver personalities with distinct tendencies; configurable distributions of drivers; presets; and violation metrics.

Applicable decisions (`docs/DECISIONS.md`): D-10, D-11, D-13, D-18, D-22, D-23, D-34, D-48, D-49, D-50, D-51, D-52, D-53, D-54.
- Decide the trait model, the driver types that make up a distribution, and the context each violation depends on, and record them (OQ-16).
- Behavior is contextual, not purely random: whether a driver commits a violation depends on the driver's traits and on the situation (for example waiting time, local congestion, time since a signal changed, conflicting traffic).
- Each preset is a distribution of different drivers, never one behavior applied to every driver. The Compliant profile remains available and is the default.
- Compliant drivers never enter on red; signals and priority control still produce measurably different results (D-10, D-49).
- Violations never cause overlaps or unsafe conflict-zone occupation; wrong-way, edge-boundary, and other safety invariants hold for every profile; gridlock is still reported and never forced through (D-11, D-51).
- Determinism (D-54): same seed and configuration give reproducible results within the same runtime (cross-browser reproducibility follows the Phase 06 outcome of OQ-17); seeking, saving, and loading preserve behavioral state, including accumulated state such as waiting time (D-13); a vehicle's random decisions do not depend on evaluation order or other vehicles' draws.
- Bump the project schema version and migrate older projects to the Compliant profile. Migration must preserve their existing behavior, with explicit tests.
- Users select a profile and edit its distribution in Design mode. The inspector displays the selected vehicle's traits for information and inspection; it is not an editing interface by default. Decide the slider or component approach first (OQ-13). All text goes through the message catalog in English and Spanish (D-22, D-23).
- Do not implement lane changes, merging, motorcycle filtering, or the Santo Domingo-inspired preset; they belong to Phase 15 (D-50, D-53).

## CONSTRAINTS
- Do not implement later phases.
- Do not change the approved architecture silently.
- Keep the app runnable.
- Do not create fake or inert controls.
- Do not claim checks passed unless you ran them.
- Explain any dependency additions and architectural deviations.
- If a critical decision is missing, stop and ask rather than guessing.
- This phase is a proposal (D-52): confirm it is approved before starting.

## ACCEPTANCE CRITERIA
With the Compliant profile, results match the baseline of the original roadmap phases 00–13; migrated older projects behave exactly as before, verified by tests; each violation occurs only in its defined context and never with a vehicle in the conflict zone; safety invariants hold for every profile; seeking, saving, and loading preserve behavioral state; violation rates match the configured distribution within a documented tolerance on fixed seeds; violation metrics are defined with units; the D-34 benchmark and the D-18 target are measured with the most demanding preset and reported honestly.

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
