# Traffic Simulation Specification

## 1. Goal

Create a believable, understandable traffic model that responds to street design and user controls. The first version should prioritize correctness, repeatability, and clarity over microscopic realism.

The model is a simplified microscopic simulation (D-04), run by a pure TypeScript engine that is independent of React and Zustand, with a fixed timestep, seeded randomness, and fully serializable state (D-05).

In the original roadmap phases 00–13 every driver is Compliant (D-48): the rules and invariants in sections 2–12 apply to all vehicles. Driver behavior profiles, lane changes, and motorcycle filtering are planned for Phases 14 and 15 and are described separately in section 13.

## 2. Simulation clock

- Logical simulation time is independent of real time.
- Use fixed-step updates with an accumulator.
- Support pause, resume, reset, and speed multipliers.
- At 1×, one simulated minute passes per real second; a full simulated day takes 24 real minutes (D-06).
- The timestep never changes with the speed multiplier, and steps are never skipped or merged to reach a speed (D-07). If the engine falls behind, the achieved speed drops and is shown as such.
- Avoid time drift when browser rendering slows.
- Define what happens when the browser tab is hidden (open question OQ-09).
- Keep the seed and configuration available for reproducible runs.

## 3. Network and routing

- Vehicles travel only along valid connected road paths.
- Use a graph routing algorithm such as Dijkstra or A* where suitable.
- Route cost should account for travel time and, later, congestion.
- Handle unreachable destinations explicitly; do not teleport vehicles.
- Re-route only at defined decision points or when route invalidation occurs.

## 4. Vehicle movement

Each vehicle has:
- Unique deterministic ID
- Origin and destination
- Current road edge, lane, and progress
- Speed and desired speed
- Vehicle class
- Route
- State (queued, moving, waiting, arrived)
- Driver traits, fixed for the trip and part of the serializable state. In Phases 00–13 every vehicle has the Compliant traits (D-48).

Rules:
- Enforce road direction. Traffic drives on the right (D-16).
- Desired speed is bounded by the road's speed limit, which is derived from its class: Local 40 km/h, Arterial 60 km/h (D-16, D-35). This applies to Compliant drivers, and therefore to every driver in Phases 00–13; speeding profiles are planned for Phase 14 (section 13).
- A vehicle chooses a lane when it enters a road and does not change lanes mid-road (D-04).
- Within a lane, a vehicle follows the car ahead (D-04).
- Enforce safe following distance.
- Respect road capacity and intersection availability.
- Avoid overlapping vehicles.
- Remove arrived vehicles safely and update metrics.
- Use interpolation for smooth visual movement without changing simulation truth.

## 5. Road capacity and congestion

Model capacity in a transparent, tunable way. Capacity should depend on lane count, road class, and simulation parameters. Congestion should emerge from vehicle density, queueing, and bottlenecks.

Do not simply slow all cars based on a global congestion percentage. Local road and intersection conditions should matter.

## 6. Intersections

Start with a simple, explicit intersection policy. Each intersection uses one of two control policies (D-09):
- Priority control: Arterial roads have priority over Local roads (D-16).
- Fixed-time signals.
- All-way stops are deferred.

Rules:
- Conflict handling to prevent vehicles occupying conflicting movements simultaneously.
- Queue ordering and starvation prevention.
- Signals must be visually represented, and the current phase of each signal must be understandable to the user.
- Signal behavior must be deterministic: the same configuration, seed, and inputs always produce the same phase sequence and timing.
- Whether users can configure signal phase durations is not decided.
- Signals must materially affect traffic: Compliant vehicles never enter on red, and signals and priority control must produce measurably different results (D-10, D-49). In Phases 00–13 every vehicle is Compliant.

Do not claim realistic traffic engineering accuracy. Describe this as a simplified simulation model.

### Gridlock

- Detect gridlock and report it to the user (D-11). The exact detection rule is an open question (OQ-11).
- Never force vehicles through gridlock (D-11).
- Gridlock does not automatically pause the simulation (D-12).

## 7. Demand and rush hours

- Demand generation is configurable by time interval.
- Include a default daily profile with morning and evening peaks.
- Demand comes from residential and commercial demand zones attached to road nodes, each with an adjustable trip weight (D-08).
- Use seeded random generation.
- Expose a demand multiplier and vehicle mix.
- Avoid spawning vehicles onto full or disconnected roads without a defined queue policy.

## 8. User controls

Minimum:
- Start / pause (keyboard: P, D-17)
- Reset
- Speed: 0.5x, 1x, 2x, 4x (final set within this range can be tuned) (D-06)
- Timelapse speed: 16x–60x; 16x guaranteed, 60x best-effort (D-06, D-07)
- Display of the actual achieved speed (D-07)
- Demand intensity
- Time-of-day / demand profile
- Vehicle mix if supported
- Intersection policy: priority control or fixed-time signals (D-09)

Controls must visibly affect simulation behavior and be testable.

## 9. Metrics

Minimum useful metrics:
- Active vehicles
- Completed trips / throughput
- Average trip time
- Average or maximum queue length
- Congestion indicator
- Optional per-road utilization

Define metric formulas and units. Avoid ambiguous labels.

## 10. Timelapse

The timeline represents simulated time, not wall-clock time.
- Display current time and day progress.
- Mark morning and evening peak windows.
- Provide playback speed.
- Seeking restores deterministic states from saved snapshots plus replay (D-13). Seeking to a time must produce exactly the same state as running continuously to that time.
- Never display fabricated or approximate state while seeking.
- Snapshot interval and storage budget are an open question (OQ-07).
- A timelapse should make changes in network performance observable.

## 11. Testing invariants

These invariants hold in Phases 00–13, where every driver is Compliant. Section 13 lists which ones are scoped to Compliant drivers in later phases; the safety invariants hold for every driver profile (D-51).

- Vehicle never occupies a disconnected edge.
- Vehicle never moves against a one-way road.
- Vehicle progress remains within edge bounds.
- Conflicting intersection movements are not simultaneously granted.
- Reset returns to initial deterministic state.
- Same seed + same actions + same config yields same simulation outcome.
- Pause freezes logical simulation time.
- Speed multiplier changes elapsed simulation time, not model rules.
- The number of executed steps equals elapsed simulated time divided by the fixed timestep, at every speed (D-07).
- Vehicles never enter an intersection on red (D-10).
- On the same network and demand, signal control and priority control produce measurably different results (D-10).
- Vehicles never change lanes mid-road (D-04).
- Gridlock is reported, and vehicles are never forced through it (D-11).
- Seeking to time T produces a state identical to running continuously to T (D-13).

## 12. Performance

Benchmark representative city sizes and vehicle counts. Keep simulation updates out of React render cycles. Consider a Web Worker and compact state representation when measurements justify it.

Targets:
- 1,000 active vehicles at 60 fps on the reference desktop; 2,000 as a stretch goal; tablets must reach 30 fps (D-18, D-19).
- The 16× guarantee is defined by the benchmark in D-34: reference workload of 1,000 active vehicles, at least 16× achieved in every one-second window, with no skipped steps and no reduction in accuracy.
- Report measured results honestly, including failures.
- Open: timestep value (OQ-01), reference benchmark network (OQ-02), main thread or worker (OQ-03), frame-rate threshold during timelapse (OQ-04).

## 13. Planned driver behavior after Phase 13 (not part of Phases 00–13)

Phases 14 and 15 are proposals (D-52). Nothing in this section is built before them, apart from the foundations listed below.

**Foundations built in Phases 06–08 (D-48):**
- Per-vehicle driver traits in the serializable state, with only the Compliant traits used.
- Seeded randomness that is independent of evaluation order: a vehicle's random decisions do not depend on the order vehicles are processed or on other vehicles' draws (D-54).
- Decision points (intersection entry, signal changes, yielding, lane choice on entry, desired speed) that take trait parameters; with Compliant traits they behave exactly as sections 4 and 6 require.
- A driver behavior configuration in `SimulationConfig` that contains only the Compliant profile.

**Phase 14, driver behavior profiles:** speeding, red-light violations, rolling yields, intersection blocking, individual driver personalities, configurable distributions, presets, and violation metrics. Behavior is contextual, not purely random: whether a driver commits a violation depends on the driver's traits and on the situation. Each preset is a distribution of different drivers. The trait model and contextual rules are open (OQ-16).

**Phase 15, lane changes and motorcycle filtering:** lane changing, aggressive merging, motorcycle filtering, and the Santo Domingo-inspired preset (D-53). Before implementation, Phase 15 revisits D-04 and the invariant "vehicles never change lanes mid-road" (D-50). The model is open (OQ-18).

**Invariants in Phases 14 and 15:**
- Scoped to Compliant drivers: never entering an intersection on red (D-49), desired speed bounded by the speed limit, and, until Phase 15 records a new decision, no mid-road lane changes.
- Unchanged for every driver: signals and priority control produce measurably different results (D-49); no vehicle overlaps or collisions, and no unsafe occupation of an intersection conflict zone (D-51); no wrong-way movement, progress within edge bounds, no disconnected edges (D-51); gridlock reported and never forced through (D-11).
- Determinism (D-54): same seed and configuration give reproducible results within the same runtime, across continuous execution, seeking, saving, and loading, which preserve behavioral state; with the Compliant profile, results match the baseline of the original roadmap phases 00–13. Whether reproducibility also holds across browsers is open (OQ-17).
- Performance: benchmarked against D-18 and D-34 with the most demanding preset.
