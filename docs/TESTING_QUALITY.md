# Testing and Quality Strategy

## 1. Required checks

Before each phase is marked complete:
- TypeScript typecheck
- ESLint (including `eslint-plugin-jsx-a11y`, D-29, and `eslint-plugin-i18next` if compatible, D-30)
- Prettier format check
- Unit tests relevant to changed modules
- Production build
- Playwright browser smoke test (Chromium, from Phase 01, D-28)
- Automated accessibility scan with `@axe-core/playwright`: WCAG 2.x A/AA rules, both themes, mobile, tablet, and desktop sizes (from Phase 02, D-47)
- Browser tests for affected user journeys where practical

## 2. Unit tests

Prioritize:
- Road graph invariants
- Snapping and coordinate transforms
- Undo/redo
- Import/export validation and migrations
- Routing correctness
- Vehicle movement and direction
- Intersection conflict rules
- Demand generation
- Simulation clock and pause/speed/reset
- Fixed timestep at every speed, with no skipped or merged steps (D-07)
- No red-light running by Compliant drivers (every driver in Phases 00–13), and measurably different results between signal and priority control (D-10, D-49)
- Gridlock detection and reporting without forcing vehicles through (D-11, D-12)
- Seeking equals continuous running to the same time (D-13)
- Determinism with fixed seeds, including random decisions that do not depend on evaluation order or on other vehicles' draws (D-54)
- From Phase 14 (D-51, D-54): behavioral violations never cause overlaps or unsafe conflict-zone occupation; safety invariants hold for every profile; behavioral state survives seeking, saving, and loading; the Compliant profile reproduces the Phases 00–13 baseline; the D-34 benchmark passes with the most demanding preset
- Metric calculations
- Localization key completeness

## 3. Integration tests

- Draw and connect roads.
- Start a simulation with demand.
- Observe vehicle movement.
- Pause and resume.
- Change speed and demand.
- Reset and verify deterministic behavior.
- Save, reload, export, and import a project.
- Change theme and locale.

## 4. End-to-end tests

Use Playwright for critical user journeys. Avoid brittle tests based on exact animation timing; assert state and behavior.

Accessibility (D-47): `jsx-a11y` does not catch unlabeled form controls, and its opt-in `control-has-associated-label` rule is not used because it flags correctly labeled inputs and misses unlabeled `<select>` elements. Component tests therefore find controls by accessible name, accessible names are required props, and axe scans the rendered page. From Phase 02 every new interactive control must be covered by a name-based test and by the axe scan.

Browser coverage (D-28, D-38):
- Phase 01: a smoke test in Chromium, run locally and in CI.
- Phase 12: expand coverage toward the supported browsers, the latest two versions of Chrome, Edge, Firefox, and Safari (Playwright's Chromium, Firefox, and WebKit engines, plus branded Chrome/Edge channels where available).

## 5. Visual QA

Review screenshots at:
- Desktop wide
- Desktop compact
- Tablet
- Light theme
- Dark theme
- English
- Spanish (from Phase 11, D-25)
- RTL locale once implemented
- Empty map
- Dense traffic
- Paused state
- Reduced-motion mode

## 6. Performance

Record baseline metrics before optimization. Benchmark map rendering and simulation separately. Track frame rate, simulation step duration, memory use, and responsiveness under load.

Targets and hardware:
- 1,000 active vehicles at 60 fps on the reference desktop; 2,000 as a stretch goal; tablets must reach 30 fps (D-18).
- Reference desktop: approximately 2020-era 4-core CPU, integrated graphics, 1080p screen, current Chrome. Reference tablet: iPad from a similar era (D-19).
- The 16× guarantee is verified by the benchmark defined in D-34 (1,000 active vehicles, at least 16× in every one-second window, no skipped steps, no reduction in accuracy).
- The Phase 09 measurement includes a real reference-class tablet. If rendering causes a D-18 failure after reasonable Canvas 2D optimization, the renderer is reconsidered (D-55).
- Report results as measured, with hardware, browser version, commit, and raw numbers. A failed target is reported as a failure, never hidden by changing the timestep or the workload.

## 7. Release gates

Do not deploy a phase as production-ready if it has:
- Failing tests
- Type errors
- Broken critical flows
- Unhandled import corruption
- Fake or inert controls
- Known severe accessibility regressions
- Exposed secrets
