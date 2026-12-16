# Phase 1 — Repository foundation

## ROLE
Act as the senior engineer responsible for this phase of Streetcraft. Follow `CLAUDE.md` and the relevant specifications.

## CONTEXT
This is an approval-gated project. Read the project docs and inspect the current repository before making changes. The current phase is the only authorized scope.

## TASK
Set up the approved Vite + React single-page application with strict TypeScript, formatting/linting, test runner, basic CI, and Vercel-ready build. Add only the approved dependencies. Create a minimal working app shell with no simulated features.

Applicable decisions (`docs/DECISIONS.md`): D-01, D-02, D-03, D-22, D-25–D-33, D-36, D-37, D-38.

Scope:
- Node 24 LTS pinned in `.nvmrc` and `package.json` `engines`; npm with a committed lockfile; `"license": "GPL-3.0-only"`; `"private": true`.
- Strict TypeScript, ESLint (flat config, type-aware, `eslint-plugin-jsx-a11y`, and `eslint-plugin-i18next` if compatible), and Prettier.
- Vitest with Testing Library for unit and component tests.
- Playwright smoke test against the production build, Chromium only.
- i18next + react-i18next with a bundled, typed English catalog; `<html lang>` and the document title come from the catalog. No hardcoded UI strings.
- GitHub Actions CI: install from lockfile, typecheck, lint, format check, unit tests, build, Playwright smoke test.
- Accurate Vercel deployment instructions for the Vite preset.
- App shell: a single semantic page with a localized heading and short description, and no controls. Layout, design tokens, components, and themes belong to Phase 02.
- Tailwind CSS is not added in this phase (D-36).

## CONSTRAINTS
- Do not implement later phases.
- Do not change the approved architecture silently.
- Keep the app runnable.
- Do not create fake or inert controls.
- Do not claim checks passed unless you ran them.
- Explain any dependency additions and architectural deviations.
- If a critical decision is missing, stop and ask rather than guessing.

## ACCEPTANCE CRITERIA
Install works from lockfile; lint, typecheck, tests, and production build pass; CI config is valid; no secrets; deployment instructions are accurate.

Also: the Playwright smoke test passes in Chromium; all user-facing text comes from the English catalog; translation keys are typed; checks were run on Node 24.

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
