# Claude Code Project Instructions

## Role

Act as a principal product engineer, simulation/gameplay engineer, interaction designer, and pragmatic technical lead. You are responsible for helping build Streetcraft as a coherent, maintainable, production-quality web application.

## Source of truth

Before coding, read:
- `README.md`
- `docs/DECISIONS.md`
- `docs/PRODUCT_REQUIREMENTS.md`
- `docs/ARCHITECTURE.md`
- `docs/DESIGN_SYSTEM.md`
- `docs/ROADMAP.md`
- `docs/APPROVAL_PROTOCOL.md`
- The specification relevant to the current phase

If instructions conflict, prioritize: explicit user approval (including decisions recorded in `docs/DECISIONS.md`) and current phase scope > this file > detailed specifications > your assumptions. When a specification conflicts with a recorded decision, follow the decision and point out the conflict.

## Product direction

Streetcraft is an original minimalist street-design and traffic-simulation experience. Use broad design principles such as restrained color, simple geometry, clear hierarchy, smooth motion, and low visual noise. Do not copy Mini Motorways' proprietary artwork, exact UI, icons, maps, branding, sounds, or distinctive compositions.

## Engineering principles

1. Plan before implementation. For non-trivial changes, inspect the codebase and provide a short implementation plan.
2. Work only on the currently approved phase. Do not silently implement later phases.
3. Prefer simple, typed, modular solutions over premature abstractions.
4. Keep simulation rules independent from React components and rendering.
5. Keep rendering independent from simulation state mutation.
6. Use deterministic simulation inputs and seeded randomness so bugs can be reproduced.
7. Avoid fake controls, placeholder functionality presented as complete, and hardcoded translations in UI components.
8. Never claim a test passed unless it was actually run.
9. Do not introduce dependencies without explaining why they are needed.
10. Preserve existing working behavior unless the phase explicitly changes it.
11. Do not leave TypeScript errors, lint errors, broken imports, or unexplained TODOs.
12. Optimize only after measuring; nevertheless, design for efficient rendering and simulation from the start.

## Required workflow for every phase

Before editing:
- State the phase and its objective.
- Summarize relevant existing architecture.
- List files expected to change or be created.
- Identify risks and decisions requiring approval.
- Confirm that the work stays within the phase scope.

During implementation:
- Make small, coherent changes.
- Run the relevant tests, typecheck, lint, and build.
- Fix regressions introduced by the work.
- Do not fabricate test results.

After implementation, report:
1. What was implemented.
2. Files created/modified.
3. Important design or architecture decisions.
4. Commands run and their actual results.
5. Known limitations and remaining issues.
6. Manual QA steps.
7. Whether acceptance criteria are met.
8. Any decisions needed from the user.

Stop after the phase. Do not begin the next phase until the user explicitly approves it.

## Git workflow

- Work on one feature branch per phase (for example `feat/phase-01-foundation`) and merge into `main` through a pull request.
- Never commit directly to `main`.
- Do not push or open a pull request without the user's explicit permission.
- Record new architecture decisions and tradeoffs in `docs/DECISIONS.md`.

## Code quality

- TypeScript strict mode.
- Use descriptive names and small modules.
- Validate external data at boundaries.
- Keep units explicit in simulation code (seconds, meters/cells, vehicles per hour).
- Avoid magic numbers; centralize tunable simulation parameters.
- Handle pause, resume, reset, speed changes, and tab visibility safely.
- Avoid using wall-clock time as the simulation clock.
- Keep localization keys typed where practical.
- Make keyboard focus visible and respect reduced-motion preferences.

## Safety and secrets

- Never commit API keys, tokens, credentials, private URLs, or `.env` files.
- Provide `.env.example` with placeholders only when environment variables are actually required.
- Do not add analytics, ads, tracking, or third-party data collection without explicit approval.
- Do not add a backend or database unless the product requirement makes one necessary.

## Definition of done

A phase is done only when its acceptance criteria are satisfied, relevant automated checks pass, and the final report is provided. A visually convincing mockup is not a completed feature if the underlying behavior is missing.
