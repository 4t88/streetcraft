# Phase 11 — Localization and preferences

## ROLE
Act as the senior engineer responsible for this phase of Streetcraft. Follow `CLAUDE.md` and the relevant specifications.

## CONTEXT
This is an approval-gated project. Read the project docs and inspect the current repository before making changes. The current phase is the only authorized scope.

## TASK
Complete the Spanish message catalog to match the existing English catalog, and implement locale switching, the translation completeness check in CI, locale-aware formatting, theme/language persistence, reduced motion, and simulation defaults. Prepare expansion-ready locale structure and RTL-safe layout primitives.

Applicable decisions (`docs/DECISIONS.md`): D-22, D-23, D-25, D-26, D-27.
- The English catalog and i18n system exist from Phase 01; this phase completes Spanish, adds locale switching, and adds the translation completeness check to CI (D-25).
- Use i18next's native pluralization with `Intl.PluralRules`; no ICU compatibility (D-27).

## CONSTRAINTS
- Do not implement later phases.
- Do not change the approved architecture silently.
- Keep the app runnable.
- Do not create fake or inert controls.
- Do not claim checks passed unless you ran them.
- Explain any dependency additions and architectural deviations.
- If a critical decision is missing, stop and ask rather than guessing.

## ACCEPTANCE CRITERIA
No user-facing strings are hardcoded; English/Spanish coverage check passes; locale persists; theme modes work; reduced motion is respected.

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
