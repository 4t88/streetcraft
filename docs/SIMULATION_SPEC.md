# Traffic Simulation Specification

## 1. Goal

Create a believable, understandable traffic model that responds to street design and user controls. The first version should prioritize correctness, repeatability, and clarity over microscopic realism.

The model is a simplified microscopic simulation (D-04), run by a pure TypeScript engine that is independent of React and Zustand, with a fixed timestep, seeded randomness, and fully serializable state (D-05).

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

Rules:
- Enforce road direction. Traffic drives on the right (D-16).
- Desired speed is bounded by the road's speed limit, which is derived from its class: Local 40 km/h, Arterial 60 km/h (D-16, D-35).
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
- Signals must materially affect traffic: vehicles never enter on red, and signals and priority control must produce measurably different results (D-10).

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
