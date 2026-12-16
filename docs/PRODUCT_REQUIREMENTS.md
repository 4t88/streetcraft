# Product Requirements Document

## 1. Product summary

Streetcraft is a browser-based street network designer with a live traffic simulation. Users create and modify a city street layout, configure traffic demand and road behavior, then observe traffic over simulated time. A timeline and timelapse make daily patterns—including rush hours—understandable.

## 2. Product goals

- Make road-network creation approachable and satisfying.
- Make traffic behavior understandable and controllable.
- Let users inspect how design choices affect congestion.
- Support repeatable experiments through deterministic simulation settings.
- Deliver a polished experience on desktop and usable experiences on tablets. Mobile is view-only in v1 (D-20).
- Support multiple languages and user preferences from the beginning.

## 3. Primary user journeys

1. Open the app and start a blank city or the sample city (D-21).
2. Draw roads, connect intersections, and edit or remove road segments.
3. Add traffic demand through residential and commercial demand zones attached to road nodes (D-08).
4. Switch from Design mode to Run mode (D-14), then start, pause, reset, and speed up the simulation.
5. Change traffic conditions and observe the consequences.
6. Seek or replay a day using the timelapse (D-13).
7. Save or export a city layout locally.
8. Change language, theme, units, simulation defaults, and accessibility preferences.

## 4. Core feature requirements

### A. Street editor
- Grid-snapped canvas: straight road segments with grid-snapped endpoints at any angle (D-15).
- Pan and zoom.
- Road drawing, extension, deletion, and connection.
- Intersections generated from connected road topology, and created automatically where roads cross; no bridges (D-15).
- Two road classes, Local (40 km/h) and Arterial (60 km/h); 1–2 lanes per direction; one-way roads; right-hand traffic (D-15, D-16).
- Clear visual feedback for valid and invalid placements.
- Selection and inspection of road segments and intersections.
- Undo/redo.
- Separate Design and Run modes; editing during a run requires confirmation and then ends the run (D-14).
- New and reset maps, plus one sample city (D-21).
- Local save/load and export/import of a documented project format.

### B. Traffic simulation
- Vehicles move along connected roads.
- Vehicles obey direction, speed, spacing, and intersection rules.
- Simplified microscopic model: vehicles follow the car ahead within a lane, choose a lane on entering a road, and do not change lanes mid-road (D-04).
- Traffic demand varies by time of day.
- Congestion emerges from capacity constraints rather than scripted visual effects.
- Simulation can be paused, resumed, reset, and run at multiple speeds.
- Controls for demand, vehicle mix, driver behavior, and signal policy where supported. In the original roadmap phases 00–13 every driver is Compliant; configurable driver behavior profiles are a proposed extension in Phase 14 (D-48).
- Intersection control by priority or fixed-time signals; signals materially affect traffic (D-09, D-10).
- Gridlock is detected and reported, never forced through, and does not pause the simulation automatically (D-11, D-12).
- Metrics such as throughput, average travel time, queue length, and congestion.
- Seeded deterministic runs for reproducibility.

### C. Time and timelapse
- Simulation has its own clock, independent of real time.
- Time scale: at 1×, one simulated minute passes per real second, so a full day takes 24 real minutes (D-06).
- Demand profiles include morning and evening peaks.
- Timeline shows current simulated time and key traffic metrics.
- Seeking restores deterministic states from saved snapshots and replay; seeking to a time produces exactly the same state as running continuously to that time (D-13).
- Timelapse playback speed controls: normal speeds 0.5×–4×, timelapse speeds 16×–60×. 16× is guaranteed and 60× is best-effort; the actual achieved speed is displayed (D-06, D-07).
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
- English and Spanish fully supported in the first public release. Development is English-only until then (D-23).
- Additional high-coverage languages added through reviewed translation files.

## 5. Non-goals for initial release

- Real-world navigation or GPS.
- Exact traffic prediction for real cities.
- Multiplayer collaboration.
- User accounts or cloud saves.
- Monetization, advertising, or analytics.
- Realistic 3D rendering.
- Complex public transit, pedestrians, bicycles, emergency services, or freight unless added in a later approved phase.
- Curved roads, bridges, and mid-road lane changes (D-04, D-15). Lane changes and motorcycle filtering are a planned extension in Phase 15 (D-50).
- Driver behavior profiles and rule violations (speeding, red-light violations, rolling yields, intersection blocking); planned for Phase 14 (D-48, D-52).
- Vehicle collisions and overlaps. They remain out of scope in later phases too (D-51).
- All-way stop intersections (D-09).
- Editing on mobile; mobile is view-only (D-20).
- An onboarding tutorial and sample maps beyond the single sample city (D-21).

## 6. Success criteria

- A new user can draw a small connected road network without instructions.
- Vehicles visibly follow valid routes and do not pass through disconnected roads.
- Rush-hour demand produces measurable changes in queues and travel times.
- Pause/resume/speed/reset behave consistently.
- A saved project can be reloaded without losing its network.
- Theme and language changes apply throughout the interface.
- No critical keyboard or pointer interaction is blocked.
- 1,000 active vehicles run at 60 fps on the reference desktop and tablets reach 30 fps (D-18, D-19); the 16× benchmark passes (D-34).
- Production build passes and the deployed app works on supported browsers (latest two versions of Chrome, Edge, Firefox, and Safari, D-38).

## 7. Product decisions to preserve

- Original visual identity; inspiration is directional, not a clone.
- Desktop-first editor with responsive layout.
- No account requirement for the first release.
- Local-first project persistence.
- Simulation correctness is more important than decorative complexity.
