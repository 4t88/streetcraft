# Traffic Simulation Specification

## 1. Goal

Create a believable, understandable traffic model that responds to street design and user controls. The first version should prioritize correctness, repeatability, and clarity over microscopic realism.

## 2. Simulation clock

- Logical simulation time is independent of real time.
- Use fixed-step updates with an accumulator.
- Support pause, resume, reset, and speed multipliers.
- Avoid time drift when browser rendering slows.
- Define what happens when the browser tab is hidden.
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
- Current road edge and progress
- Speed and desired speed
- Vehicle class
- Route
- State (queued, moving, waiting, arrived)

Rules:
- Enforce road direction.
- Enforce safe following distance.
- Respect road capacity and intersection availability.
- Avoid overlapping vehicles.
- Remove arrived vehicles safely and update metrics.
- Use interpolation for smooth visual movement without changing simulation truth.

## 5. Road capacity and congestion

Model capacity in a transparent, tunable way. Capacity should depend on lane count, road class, and simulation parameters. Congestion should emerge from vehicle density, queueing, and bottlenecks.

Do not simply slow all cars based on a global congestion percentage. Local road and intersection conditions should matter.

## 6. Intersections

Start with a simple, explicit intersection policy:
- Basic priority/yield or signalized control.
- Conflict handling to prevent vehicles occupying conflicting movements simultaneously.
- Queue ordering and starvation prevention.
- Signal phases, if implemented, must be visible and configurable.

Do not claim realistic traffic engineering accuracy. Describe this as a simplified simulation model.

## 7. Demand and rush hours

- Demand generation is configurable by time interval.
- Include a default daily profile with morning and evening peaks.
- Support origin/destination weights or demand zones.
- Use seeded random generation.
- Expose a demand multiplier and vehicle mix.
- Avoid spawning vehicles onto full or disconnected roads without a defined queue policy.

## 8. User controls

Minimum:
- Start / pause
- Reset
- Speed: 0.5x, 1x, 2x, 4x (final set can be tuned)
- Demand intensity
- Time-of-day / demand profile
- Vehicle mix if supported
- Intersection policy if supported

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
- Scrubbing requires a reliable snapshot/replay design.
- If snapshots are not implemented, clearly offer restart-and-replay rather than pretending arbitrary seeking works.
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

## 12. Performance

Benchmark representative city sizes and vehicle counts. Keep simulation updates out of React render cycles. Consider a Web Worker and compact state representation when measurements justify it.
