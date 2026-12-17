# Technical Architecture

## 1. Approved stack

The stack below is approved in `docs/DECISIONS.md`. Changing it requires a new recorded decision.

- Vite + React single-page application (D-01)
- React + TypeScript strict mode, TypeScript `~6.0.3` (D-40)
- Tailwind CSS for layout and utility styling, with CSS variables for design tokens (D-01; introduced in Phase 02, D-36)
- Canvas 2D for map and vehicle rendering, behind a `MapRenderer` interface; PixiJS is reconsidered only if the Phase 09 D-18 measurement fails because of rendering (D-55, resolving OQ-05)
- Zustand for UI/editor state; simulation state must remain in the simulation engine, not in React component state
- Zod for import/export validation and runtime boundary checks
- i18next + react-i18next for localization (D-26)
- lucide-react for icons (D-44)
- Vitest for unit tests
- Playwright for browser-level tests (Chromium from Phase 01, D-28), with `@axe-core/playwright` for accessibility scans (D-47)
- ESLint 10 + Prettier, with `eslint-plugin-i18next` (D-30) and `eslint-plugin-jsx-a11y` (D-29). jsx-a11y runs on ESLint 10 through an npm override, an unofficial compatibility combination; see D-29.
- Node 24 LTS and npm with a committed lockfile (D-31)
- Vercel for deployment, as a static site

Add each library in the phase that first uses it, not before.

Supported browsers: the latest two versions of Chrome, Edge, Firefox, and Safari (D-38).

Do not add a database, authentication, analytics, or a backend for the first release without explicit approval (D-03).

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

Start with a fixed-step simulation loop. Use a Web Worker when profiling or architecture indicates that simulation work could block interaction (OQ-03). The simulation must not rely on requestAnimationFrame timing for its logical correctness.

The engine is pure TypeScript, independent of React and Zustand, with a fixed timestep, seeded randomness, and fully serializable state (D-05).

Recommended model:
- Fixed simulation timestep, e.g. 0.1 simulated seconds per step (final value decided by benchmark, OQ-01).
- Accumulator to handle render/simulation cadence differences.
- Render interpolation between simulation snapshots.
- Explicit pause and speed multiplier.
- Deterministic seeded random number generator.
- Versioned serializable state snapshots, used for timeline seeking (D-13).

Time scale and speed (D-06, D-07):
- At 1×, one simulated minute passes per real second; a full day takes 24 real minutes.
- Normal speeds 0.5×–4×; timelapse speeds 16×–60×.
- 16× is guaranteed, as defined by the benchmark in D-34; 60× is best-effort.
- The UI shows the actual achieved speed.
- The timestep never changes with speed, and steps are never skipped or merged to keep up. If the engine cannot keep up, the achieved speed is lower and is displayed as such.

The exact timestep and performance budget must be validated through benchmarks rather than assumed.

## 4. Data model (initial proposal)

- `CityProject`: id, schemaVersion, name, createdAt, updatedAt, settings, map, demandProfile.
- `RoadNode`: id, x, y, nodeKind, connectedRoadIds.
- `RoadEdge`: id, fromNodeId, toNodeId, lanesPerDirection (1–2), oneWay, roadClass (`local` | `arterial`), length. A straight segment between grid-snapped endpoints (D-15). Speed limit is derived from road class (Local 40 km/h, Arterial 60 km/h) and is not stored per edge (D-16, D-35).
- `Intersection`: derived or explicitly modeled node with control policy: priority control or fixed-time signals (D-09). Crossing roads always create an intersection; there are no bridges (D-15).
- `Vehicle`: id, originNodeId, destinationNodeId, currentEdgeId, lane, progress, speed, route, vehicleClass, driver traits. The lane is chosen on entering a road and does not change mid-road (D-04). Driver traits are fixed for the trip; in the original roadmap phases 00–13 every vehicle has the Compliant traits (D-48).
- `DemandZone`: id, kind (`residential` | `commercial`), attached road node id, trip weight (D-08).
- `DemandProfile`: time intervals, zone weights, vehicle rate, vehicle mix. The default profile has morning and evening peaks (D-08).
- `SimulationConfig`: seed, timestep, demand multiplier, driver behavior, signal policy. In Phases 00–13 the driver behavior configuration contains only the Compliant profile; configurable profiles are planned for Phase 14 (D-48, D-52).

Seeded randomness must not depend on evaluation order: a vehicle's random decisions must not change when other vehicles are added, removed, or processed in a different order (D-54).
- `SimulationMetrics`: throughput, mean travel time, queue length, congestion, active vehicles.

Do not store redundant topology if it can be derived safely. Document coordinate units and graph invariants.

## 5. Rendering and performance

- Keep map coordinates separate from screen coordinates.
- Use camera transforms for pan and zoom. World units are meters (D-56); camera, grid, and pointer-to-world math are plain TypeScript, independent of the renderer (D-55).
- Cap the canvas drawing resolution so large high-DPI screens stay responsive (D-55).
- Batch static geometry where possible.
- Avoid React re-rendering for every vehicle position update.
- Use typed arrays or compact structures only if profiling justifies the complexity.
- Performance targets (D-18): 1,000 active vehicles at 60 fps on the reference desktop, 2,000 as a stretch goal; tablets must reach 30 fps.
- Reference hardware (D-19): approximately 2020-era 4-core CPU with integrated graphics, 1080p screen, current Chrome; reference tablet is an iPad from a similar era.
- Handle browser tab visibility and context loss gracefully.

## 6. Persistence and project format

- Local-first; no account required.
- Use IndexedDB for larger projects if localStorage limits become relevant.
- Export/import JSON with a schema version.
- Validate imported projects and show understandable errors.
- Provide migration functions for future schema versions.
- Never silently discard unknown project data.

## 7. Module boundaries

This is the single planned source layout; `README.md` shows only what currently exists. Folders are created when a phase first puts real files in them.

```text
src/
  app/          # application entry: root component and providers (not a routing folder)
  components/
  features/
    editor/
    simulation/
    timelapse/
    settings/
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
    locales/    # bundled message catalogs, one folder per locale
  workers/
  styles/
  test/         # shared unit-test setup
e2e/            # Playwright browser tests
```

Unit tests live next to the code they test (`*.test.ts` / `*.test.tsx`). A `features/tutorials/` folder is not planned for the MVP because the onboarding tutorial is deferred (D-21).

The simulation domain should be testable in Node/Vitest without mounting React or a browser canvas.
