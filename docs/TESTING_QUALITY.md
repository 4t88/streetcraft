# Testing and Quality Strategy

## 1. Required checks

Before each phase is marked complete:
- TypeScript typecheck
- ESLint
- Unit tests relevant to changed modules
- Production build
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
- Determinism with fixed seeds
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

## 5. Visual QA

Review screenshots at:
- Desktop wide
- Desktop compact
- Tablet
- Light theme
- Dark theme
- English
- Spanish
- RTL locale once implemented
- Empty map
- Dense traffic
- Paused state
- Reduced-motion mode

## 6. Performance

Record baseline metrics before optimization. Benchmark map rendering and simulation separately. Track frame rate, simulation step duration, memory use, and responsiveness under load.

## 7. Release gates

Do not deploy a phase as production-ready if it has:
- Failing tests
- Type errors
- Broken critical flows
- Unhandled import corruption
- Fake or inert controls
- Known severe accessibility regressions
- Exposed secrets
