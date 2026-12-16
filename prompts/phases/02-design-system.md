# Phase 2 — Design system and app shell

## ROLE
Act as the senior engineer responsible for this phase of Streetcraft. Follow `CLAUDE.md` and the relevant specifications.

## CONTEXT
This is an approval-gated project. Read the project docs and inspect the current repository before making changes. The current phase is the only authorized scope.

## TASK
Implement the original Streetcraft visual identity, CSS tokens, reusable accessible UI primitives, responsive application shell, and functional light/dark/system theme. Keep the map area as a clearly labeled canvas placeholder only.

Applicable decisions (`docs/DECISIONS.md`): D-01, D-20, D-22, D-36.
- Introduce Tailwind CSS in this phase, alongside the CSS-variable design tokens (D-01, D-36).
- All new UI text goes through the English catalog; no hardcoded UI strings (D-22).
- On mobile the shell is view-only (D-20).

## CONSTRAINTS
- Do not implement later phases.
- Do not change the approved architecture silently.
- Keep the app runnable.
- Do not create fake or inert controls.
- Do not claim checks passed unless you ran them.
- Explain any dependency additions and architectural deviations.
- If a critical decision is missing, stop and ask rather than guessing.

## ACCEPTANCE CRITERIA
Theme works across all shell elements and persists; responsive layout works; keyboard focus is visible; no Mini Motorways assets or copied UI.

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
