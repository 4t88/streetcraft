# Technical Architecture

## 1. Approved stack

The stack below is approved in `docs/DECISIONS.md`. Changing it requires a new recorded decision.

- Vite + React single-page application (D-01)
- React + TypeScript strict mode, TypeScript `~6.0.3` (D-40)
- Tailwind CSS for layout and utility styling, with CSS variables for design tokens (D-01; introduced in Phase 02, D-36)
- Canvas 2D for map and vehicle rendering, behind a `MapRenderer` interface; PixiJS is reconsidered only if the Phase 09 D-18 measurement fails because of rendering (D-55, resolving OQ-05)
- Zustand for UI/editor state, added in Phase 04 (D-63); simulation state must remain in the simulation engine, not in React component state. Road graph, geometry, validation, and history logic stay pure TypeScript, independent of Zustand and React (D-63)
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
- `Road` (stored): id, start and end grid points, lanesPerDirection (1–2), oneWay (traffic flows from start to end), roadClass (`local` | `arterial`). A straight segment between grid-snapped endpoints (D-15). This is what the user draws and erases (D-65), and what undo and redo restore (D-63). Speed limit and priority are derived from road class (Local 40 km/h, Arterial 60 km/h) and are not stored (D-16, D-35).
- `RoadNode` (derived): id, exact position, connected edges. Every road endpoint and every point where two roads meet or cross (D-61).
- `RoadEdge` (derived): id, source road id, fromNodeId, toNodeId, length. The part of a road between two consecutive nodes on it; it takes its class, lanes, and direction from its road.
- `Intersection`: a derived node where roads cross or three or more road directions meet, with a control policy: priority control or fixed-time signals (D-09), editable from Phase 07 (D-67). Crossing roads always create an intersection; there are no bridges (D-15).
- `Vehicle`: id, originNodeId, destinationNodeId, currentEdgeId, lane, progress, speed, route, vehicleClass, driver traits. The lane is chosen on entering a road and does not change mid-road (D-04). Driver traits are fixed for the trip; in the original roadmap phases 00–13 every vehicle has the Compliant traits (D-48).
- `DemandZone`: id, kind (`residential` | `commercial`), attached road node id, trip weight (D-08).
- `DemandProfile`: time intervals, zone weights, vehicle rate, vehicle mix. The default profile has morning and evening peaks (D-08).
- `SimulationConfig`: seed, timestep, demand multiplier, driver behavior, signal policy. In Phases 00–13 the driver behavior configuration contains only the Compliant profile; configurable profiles are planned for Phase 14 (D-48, D-52).

Seeded randomness must not depend on evaluation order: a vehicle's random decisions must not change when other vehicles are added, removed, or processed in a different order (D-54).
- `SimulationMetrics`: throughput, mean travel time, queue length, congestion, active vehicles.

Do not store redundant topology if it can be derived safely. Document coordinate units and graph invariants.

### Road graph (D-61, D-62)

**Numeric representation.**
- One grid unit is the minor grid spacing, 10 m (D-56). Road endpoints are stored as integer grid indices `(i, j)`; the point is at `(10·i, 10·j)` meters, y pointing down.
- Endpoint range (D-71): `i` and `j` are integers from −1,000 to +1,000 inclusive (±10,000 m on each axis), the square the camera center is limited to. The limit is derived as `MAX_ENDPOINT_GRID_INDEX = MAX_CENTER_DISTANCE_M / GRID_MINOR_SPACING_M` and is checked before conversion to BigInt. Derived crossing points lie on roads, so they are always inside the range. At this range every integer in the exact geometry, and `10·nx` in the float derivation below, stays more than 37,000 times below 2^53.
- Two roads with grid endpoints meet, if at all, at a point with rational coordinates. A derived node position is stored exactly as three integers `(nx, ny, d)` in grid units, meaning `(nx/d, ny/d)`, normalized so that `d > 0` and `gcd(nx, ny, d) = 1`. A node whose normalized `d` is 1 is a grid point.
- Geometric predicates (orientation, whether segments intersect, the intersection point, overlap, edge length, crossing angle) use BigInt integer arithmetic and are exact. A crossing point is always computed from the two roads' original grid endpoints, never from an earlier derived point, so repeated splitting never accumulates error.
- The 10 m minimum edge length is checked exactly as a squared length of at least 1 grid unit². The 15° minimum crossing angle is checked exactly, with integers only and no rounded constant. Let `u` and `v` be the two roads' integer direction vectors, `a = |cross(u, v)|` and `b = |dot(u, v)|`. The acute angle θ between the roads satisfies tan θ = a / b (90° when `b = 0`), and tan 15° = 2 − √3, so θ ≥ 15° exactly when `a ≥ (2 − √3)·b`, that is when `√3·b ≥ 2b − a`. With `k = 2b − a`, the angle is at least 15° when `k ≤ 0`, or otherwise when `3·b² ≥ k²`; for `k > 0` both sides of `√3·b ≥ k` are non-negative, so squaring keeps the comparison. Two integer vectors never meet at exactly 15°, because tan 15° is irrational. The test is derived for 15°: D-62 makes the threshold tunable, but a different threshold needs its own exact test, never a rounded constant.
- Floating-point positions for drawing and for the simulation are derived as `10·nx / d` meters with a single correctly rounded division, which gives the same result in every browser. Floating-point values are never used to decide topology.

**Identifiers.**
- Road IDs are generated by the editor when a road is created, in a fixed format such as `r<n>` (the exact format is recorded here in Phase 04), and stay the same while the road exists (D-61). Within an editing session a road ID is never reused: the counter only increases, and undo and redo do not rewind it. The guarantee does not extend across sessions: when a project is loaded, the counter starts above the highest road ID present, and the counter is not saved. This relies on undo history and references to deleted roads not being persisted (D-70).
- Node IDs are canonical geometry: `g:<i>,<j>` for a grid point and `x:<nx>,<ny>,<d>` for any other point, using the normalized form.
- Edge IDs are `<roadId>:<a>-<b>`, where `a` and `b` are the exact positions where the edge starts and ends along its road, as normalized fractions of the road from its start endpoint (`0` and `1` for the ends).
- Because IDs come only from roads and geometry, deriving the graph from the same roads in any order gives identical nodes, edges, and IDs.

**Invariants**, maintained by the editor and checked by unit tests:
1. Every road has two distinct grid endpoints.
2. No two roads overlap: two roads on the same line share at most one point.
3. The nodes are exactly the road endpoints and the points where two roads meet or cross, each appearing once.
4. Each road is split at every node on it. Its edges, ordered along the road, cover it exactly, without gaps or overlaps.
5. Every edge belongs to exactly one road, connects two distinct nodes, and is at least 10 m long.
6. Two edges share at most one endpoint and never cross between nodes, so the graph is planar.
7. Where two roads cross at a point strictly inside both, the acute angle between their centerlines is at least 15° (D-62).
8. The graph is a pure function of the road collection: the same roads give the same graph and IDs regardless of their order.
9. Every road endpoint lies within the D-71 range.

Disconnected roads, separate components, and dead ends are allowed and reported as warnings (D-62).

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
