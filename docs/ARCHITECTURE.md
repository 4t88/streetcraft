# Technical Architecture

## 1. Recommended stack

Use the following as the default unless repository inspection reveals a compelling reason to change:

- Next.js App Router
- React + TypeScript strict mode
- Tailwind CSS for layout and utility styling, with CSS variables for design tokens
- PixiJS for high-performance 2D map and vehicle rendering, or Canvas 2D if a small prototype proves it sufficient
- Zustand for UI/editor state; simulation state must remain in the simulation engine, not in React component state
- Zod for import/export validation and runtime boundary checks
- next-intl (or another maintained Next.js-compatible i18n solution) for localization
- Vitest for unit tests
- Playwright for browser-level tests
- ESLint + Prettier
- Vercel for deployment

Do not add a database, authentication, analytics, or a backend for the first release without explicit approval.

## 2. System boundaries

### UI layer
Responsible for menus, toolbars, settings, inspector panels, dialogs, accessible controls, and responsive layout.

### Editor domain
Responsible for user actions, road graph editing, selection, snapping, validation, undo/redo, and project serialization.

### Simulation domain
Pure TypeScript domain logic. Responsible for simulation clock, vehicle agents, routing, road capacity, queues, intersection control, demand generation, and metrics.

### Rendering layer
Responsible for drawing the map, roads, intersections, vehicles, overlays, selection, and visual effects. It reads snapshots and must not mutate domain state.

### Persistence layer
Responsible for local project save/load, preferences, schema versioning, and JSON import/export.

### Localization layer
Responsible for translation messages, locale selection, formatting, and fallback behavior.

## 3. Simulation execution

Start with a fixed-step simulation loop. Use a Web Worker when profiling or architecture indicates that simulation work could block interaction. The simulation must not rely on requestAnimationFrame timing for its logical correctness.

Recommended model:
- Fixed simulation timestep, e.g. 0.1 simulated seconds per step.
- Accumulator to handle render/simulation cadence differences.
- Render interpolation between simulation snapshots.
- Explicit pause and speed multiplier.
- Deterministic seeded random number generator.
- Versioned serializable state snapshots if time scrubbing is required.

The exact timestep and performance budget must be validated through benchmarks rather than assumed.

## 4. Data model (initial proposal)

- `CityProject`: id, schemaVersion, name, createdAt, updatedAt, settings, map, demandProfile.
- `RoadNode`: id, x, y, nodeKind, connectedRoadIds.
- `RoadEdge`: id, fromNodeId, toNodeId, laneCount, speedLimit, direction, roadClass, length.
- `Intersection`: derived or explicitly modeled node with control policy.
- `Vehicle`: id, originNodeId, destinationNodeId, currentEdgeId, progress, speed, route, vehicleClass.
- `DemandProfile`: time intervals, origin/destination weights, vehicle rate, vehicle mix.
- `SimulationConfig`: seed, timestep, demand multiplier, driver behavior, signal policy.
- `SimulationMetrics`: throughput, mean travel time, queue length, congestion, active vehicles.

Do not store redundant topology if it can be derived safely. Document coordinate units and graph invariants.

## 5. Rendering and performance

- Keep map coordinates separate from screen coordinates.
- Use camera transforms for pan and zoom.
- Batch static geometry where possible.
- Avoid React re-rendering for every vehicle position update.
- Use typed arrays or compact structures only if profiling justifies the complexity.
- Define performance targets and test on a representative low/mid-range laptop.
- Handle browser tab visibility and context loss gracefully.

## 6. Persistence and project format

- Local-first; no account required.
- Use IndexedDB for larger projects if localStorage limits become relevant.
- Export/import JSON with a schema version.
- Validate imported projects and show understandable errors.
- Provide migration functions for future schema versions.
- Never silently discard unknown project data.

## 7. Suggested module boundaries

```text
src/
  app/
  components/
  features/
    editor/
    simulation/
    timelapse/
    settings/
    tutorials/
  game/
    core/
    graph/
    roads/
    routing/
    traffic/
    demand/
    metrics/
    time/
  rendering/
  persistence/
  i18n/
  workers/
  styles/
```

The simulation domain should be testable in Node/Vitest without mounting React or a browser canvas.
