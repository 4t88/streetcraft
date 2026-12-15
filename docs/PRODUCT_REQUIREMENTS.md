# Product Requirements Document

## 1. Product summary

Streetcraft is a browser-based street network designer with a live traffic simulation. Users create and modify a city street layout, configure traffic demand and road behavior, then observe traffic over simulated time. A timeline and timelapse make daily patterns—including rush hours—understandable.

## 2. Product goals

- Make road-network creation approachable and satisfying.
- Make traffic behavior understandable and controllable.
- Let users inspect how design choices affect congestion.
- Support repeatable experiments through deterministic simulation settings.
- Deliver a polished experience on desktop and usable experiences on tablets.
- Support multiple languages and user preferences from the beginning.

## 3. Primary user journeys

1. Open the app and start a blank city or sample city.
2. Draw roads, connect intersections, and edit or remove road segments.
3. Add traffic demand through origins/destinations or configurable demand zones.
4. Start, pause, reset, and speed up the simulation.
5. Change traffic conditions and observe the consequences.
6. Scrub or replay a day using the timelapse.
7. Save or export a city layout locally.
8. Change language, theme, units, simulation defaults, and accessibility preferences.

## 4. Core feature requirements

### A. Street editor
- Grid or spatially snapped canvas.
- Pan and zoom.
- Road drawing, extension, deletion, and connection.
- Intersections generated from connected road topology.
- Clear visual feedback for valid and invalid placements.
- Selection and inspection of road segments and intersections.
- Undo/redo.
- New, reset, and sample maps.
- Local save/load and export/import of a documented project format.

### B. Traffic simulation
- Vehicles move along connected roads.
- Vehicles obey direction, speed, spacing, and intersection rules.
- Traffic demand varies by time of day.
- Congestion emerges from capacity constraints rather than scripted visual effects.
- Simulation can be paused, resumed, reset, and run at multiple speeds.
- Controls for demand, vehicle mix, driver behavior, and signal policy where supported.
- Metrics such as throughput, average travel time, queue length, and congestion.
- Seeded deterministic runs for reproducibility.

### C. Time and timelapse
- Simulation has its own clock, independent of real time.
- Configurable day duration or time scale.
- Demand profiles include morning and evening peaks.
- Timeline shows current simulated time and key traffic metrics.
- Scrubbing is supported only if state snapshots/replay are implemented reliably; otherwise use restart-and-replay with clear UX.
- Timelapse playback speed controls.
- Pause, resume, restart, and jump to defined time markers.

### D. Preferences
- Light, dark, and system theme.
- Language selector.
- Reduced motion.
- Sound toggle and volume only if sound is implemented.
- Units and number formatting.
- Simulation defaults.
- Persist preferences locally.

### E. Localization
- Translation architecture from the start.
- No user-facing strings hardcoded in components.
- Locale-aware dates, numbers, and units.
- English and Spanish fully supported in the first public milestone.
- Additional high-coverage languages added through reviewed translation files.

## 5. Non-goals for initial release

- Real-world navigation or GPS.
- Exact traffic prediction for real cities.
- Multiplayer collaboration.
- User accounts or cloud saves.
- Monetization, advertising, or analytics.
- Realistic 3D rendering.
- Complex public transit, pedestrians, bicycles, emergency services, or freight unless added in a later approved phase.

## 6. Success criteria

- A new user can draw a small connected road network without instructions.
- Vehicles visibly follow valid routes and do not pass through disconnected roads.
- Rush-hour demand produces measurable changes in queues and travel times.
- Pause/resume/speed/reset behave consistently.
- A saved project can be reloaded without losing its network.
- Theme and language changes apply throughout the interface.
- No critical keyboard or pointer interaction is blocked.
- Production build passes and the deployed app works on supported browsers.

## 7. Product decisions to preserve

- Original visual identity; inspiration is directional, not a clone.
- Desktop-first editor with responsive layout.
- No account requirement for the first release.
- Local-first project persistence.
- Simulation correctness is more important than decorative complexity.
