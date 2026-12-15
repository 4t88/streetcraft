# Approval Protocol

## Purpose

Keep the project controlled, reviewable, and resistant to scope creep.

## What the user sends for review

After Claude finishes a phase, bring back:
- Phase number and name
- Summary of implemented work
- Changed-file list
- Test/typecheck/lint/build output
- Screenshots or short recording for visual phases
- Known issues and decisions required
- Acceptance criteria checklist

## Review outcomes

The reviewer (ChatGPT) will return one of:
- **APPROVED** — phase meets the documented criteria; proceed to next phase.
- **APPROVED WITH CONDITIONS** — proceed only after listed small corrections.
- **CHANGES REQUIRED** — remain in the current phase and fix listed issues.
- **BLOCKED** — a product or architecture decision is needed before implementation continues.

## Important rules

- Do not approve based only on a polished screenshot.
- Verify behavior, not just appearance.
- Check that controls are functional.
- Check for regressions in earlier phases.
- Do not allow Claude to move to the next phase without explicit approval.
- Keep decisions in the repository, preferably in `docs/DECISIONS.md` once the project begins accumulating them.

## Suggested review request

"Review this phase against the project documentation. Be candid. Identify missing acceptance criteria, architectural problems, regressions, fake functionality, accessibility issues, and performance risks. Do not assume the implementation is correct because Claude says it is. Return APPROVED, APPROVED WITH CONDITIONS, CHANGES REQUIRED, or BLOCKED, with evidence."
