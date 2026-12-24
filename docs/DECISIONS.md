# Decision Log

This file records approved product, architecture, and process decisions for Streetcraft, with their rationale and tradeoffs. Recorded decisions are explicit user approvals: they take precedence over `CLAUDE.md` and the detailed specifications (see `CLAUDE.md`, "Source of truth"). When a specification conflicts with a decision here, the decision wins and the specification must be corrected.

## How to use this log

- Each decision has a stable ID (`D-NN`). Never renumber or reuse IDs.
- To change a decision, add a new entry that supersedes the old one and mark the old entry `Superseded by D-NN`. Do not silently edit approved decisions.
- Unresolved technical questions go in **Open questions** below. Do not invent answers; resolve them with evidence (benchmarks, prototypes, user approval) and record the result as a new decision.
- Each entry lists the documents it affects so they can be kept consistent.

---

## Phase 00 decisions (approved 2026-12-15)

### Platform and repository

**D-01 — Application platform.**
Vite + React single-page application, strict TypeScript, Tailwind CSS, and CSS-variable design tokens.
*Rationale:* Streetcraft is a client-only, canvas-heavy application with no server rendering needs; a Vite SPA is simpler to build, test, and deploy as static files than a server framework.
*Affects:* `ARCHITECTURE.md`, `DEPLOYMENT.md`, `ROADMAP.md`, `prompts/`.

**D-02 — Repository and license.**
Use the existing repository `vysterical/streetcraft`, licensed `GPL-3.0-only`. Use feature branches and pull requests into `main`. No new repository and no license change.
*Affects:* `DEPLOYMENT.md`, `CLAUDE.md`, `README.md`.
*Clarified 2026-12-21: the GitHub account was renamed from `vysterical` to `4t88`, so the repository is now `4t88/streetcraft`. It is the same repository (GitHub repository ID 1498492249) with the same history and the same `GPL-3.0-only` license; no new repository was created and nothing was transferred.*

**D-03 — No backend.**
No backend, accounts, or analytics. Saving is local-first.
*Affects:* `ARCHITECTURE.md`, `PRODUCT_REQUIREMENTS.md`, `DEPLOYMENT.md`.

### Simulation

**D-04 — Traffic model.**
Simplified microscopic simulation. Vehicles follow the car ahead within a lane, choose a lane upon entering a road, and do not change lanes mid-road.
*Tradeoff:* Excluding mid-road lane changes keeps the model tractable and deterministic at the cost of some realism.
*Affects:* `SIMULATION_SPEC.md`, `PRODUCT_REQUIREMENTS.md`.
*Note:* In force for Phases 00–13. A planned extension after Phase 13 revisits it (D-50).

**D-05 — Simulation engine boundary.**
Pure TypeScript simulation engine, independent of React and Zustand. Fixed timestep, seeded randomness, fully serializable state.
*Affects:* `ARCHITECTURE.md`, `SIMULATION_SPEC.md`.

**D-06 — Time scale and speeds.**
At 1×, one simulated minute passes per real second; a full simulated day takes 24 real minutes. Normal speeds: 0.5×–4×. Timelapse speeds: 16×–60×.
*Affects:* `SIMULATION_SPEC.md`, `ARCHITECTURE.md`, `PRODUCT_REQUIREMENTS.md`.

**D-07 — Speed guarantees and accuracy.**
16× is guaranteed; 60× is best-effort. The UI displays the actual achieved speed. The timestep is never changed and simulation steps are never silently dropped to reach a speed multiplier.
*Measurable definition:* see D-34.
*Affects:* `SIMULATION_SPEC.md`, `ARCHITECTURE.md`, `TESTING_QUALITY.md`.

**D-08 — Demand zones.**
Residential and commercial demand zones attach to road nodes and have adjustable trip weights. The default daily demand has morning and evening peaks.
*Affects:* `SIMULATION_SPEC.md`, `ARCHITECTURE.md`, `PRODUCT_REQUIREMENTS.md`.

**D-09 — Intersection control.**
Intersections support priority control and fixed-time signals. All-way stops are deferred.
*Affects:* `SIMULATION_SPEC.md`, `PREFERENCES.md`, `PRODUCT_REQUIREMENTS.md`.

**D-10 — Signals must matter.**
Signals must materially affect traffic. Tests must verify that vehicles do not run red lights and that signals and priority control produce measurably different results.
*Affects:* `SIMULATION_SPEC.md`, `TESTING_QUALITY.md`.
*Note:* Scoped by D-49: the no-red-light guarantee applies to Compliant drivers.

**D-11 — Gridlock handling.**
Detect and report gridlock. Never force vehicles through it.
*Affects:* `SIMULATION_SPEC.md`, `PRODUCT_REQUIREMENTS.md`.

**D-12 — Gridlock does not pause.**
Gridlock does not automatically pause the simulation.
*Affects:* `SIMULATION_SPEC.md`.

**D-13 — Deterministic seeking.**
Timeline seeking restores deterministic states using saved snapshots and replay. Seeking to a time must produce exactly the same state as running continuously to that time.
*Tradeoff:* Requires fully serializable engine state (D-05) and strict determinism; rules out a restart-only timelapse.
*Affects:* `SIMULATION_SPEC.md`, `PRODUCT_REQUIREMENTS.md`, `ROADMAP.md`.

### Editor and roads

**D-14 — Design and Run modes.**
Separate Design and Run modes. Editing during a run requires confirmation and then ends the run.
*Affects:* `EDITOR_SPEC.md`, `UX_ACCESSIBILITY.md`, `PRODUCT_REQUIREMENTS.md`.

**D-15 — Road geometry.**
Straight road segments; grid-snapped endpoints at any angle; 1–2 lanes per direction; one-way roads; automatic intersections at crossings; no bridges.
*Affects:* `EDITOR_SPEC.md`, `ARCHITECTURE.md`, `PRODUCT_REQUIREMENTS.md`.

**D-16 — Road classes and traffic side.**
Two road classes: Local (40 km/h) and Arterial (60 km/h). Arterial roads have priority. Right-hand traffic.
*Affects:* `EDITOR_SPEC.md`, `SIMULATION_SPEC.md`, `ARCHITECTURE.md`.

**D-17 — Core shortcuts.**
Space + drag pans. P plays and pauses.
*Affects:* `UX_ACCESSIBILITY.md`, `EDITOR_SPEC.md`.

### Performance

**D-18 — Performance targets.**
Target 1,000 active vehicles at 60 fps, with 2,000 as a stretch goal. Tablets must reach 30 fps.
*Affects:* `ARCHITECTURE.md`, `SIMULATION_SPEC.md`, `TESTING_QUALITY.md`.

**D-19 — Reference hardware.**
Reference desktop: approximately 2020-era 4-core CPU, integrated graphics, 1080p screen, current Chrome. Reference tablet: iPad from a similar era.
*Affects:* `ARCHITECTURE.md`, `TESTING_QUALITY.md`.

### Scope and language

**D-20 — Mobile.**
Mobile is view-only in v1.
*Affects:* `DESIGN_SYSTEM.md`, `UX_ACCESSIBILITY.md`, `PRODUCT_REQUIREMENTS.md`.

**D-21 — Sample content and onboarding.**
Ship one sample city in the MVP. Defer other sample maps and the onboarding tutorial.
*Affects:* `PRODUCT_REQUIREMENTS.md`, `UX_ACCESSIBILITY.md`, `ARCHITECTURE.md`.

**D-22 — i18n from Phase 01.**
Set up the i18n system and English catalog in Phase 01. No hardcoded UI strings.
*Affects:* `I18N.md`, `ROADMAP.md`, `prompts/phases/01-foundation.md`.

**D-23 — Language staging.**
Development is English-only. Spanish must be complete before the first public release.
*Affects:* `I18N.md`, `ROADMAP.md`, `PRODUCT_REQUIREMENTS.md`.

**D-24 — Decision log.**
Record architecture decisions and tradeoffs in `docs/DECISIONS.md`.
*Affects:* this file, `CLAUDE.md`, `APPROVAL_PROTOCOL.md`.

---

## Phase 01 planning decisions (approved 2026-12-15)

**D-25 — Localization timing.**
i18n infrastructure and the English catalog are built in Phase 01. Complete Spanish localization and translation-completeness enforcement are required before public release; the completeness check is added to CI in Phase 11.
*Affects:* `I18N.md`, `ROADMAP.md`, `prompts/phases/11-i18n-preferences.md`.

**D-26 — Localization library.**
Use i18next + react-i18next.
*Rationale:* Mature, framework-agnostic core with first-class React bindings; works in a Vite SPA without server integration.
*Affects:* `ARCHITECTURE.md`, `I18N.md`.

**D-27 — Pluralization.**
Use i18next's native pluralization, which selects plural forms with `Intl.PluralRules`. Do not add ICU MessageFormat compatibility.
*Affects:* `I18N.md`.

**D-28 — Browser tests.**
Include a Playwright browser smoke test in Phase 01 and run it in CI, starting with Chromium. Expand browser coverage in a later phase (Phase 12).
*Affects:* `TESTING_QUALITY.md`, `DEPLOYMENT.md`.

**D-29 — Accessibility linting.**
Include `eslint-plugin-jsx-a11y`.
*Resolution (approved 2026-12-16):* `eslint-plugin-jsx-a11y` 6.10.2, the latest release, declares peer support only up to ESLint 9, so a normal install fails with ESLint 10. The project keeps ESLint 10 and installs the plugin through an npm `overrides` entry in `package.json` (`"eslint-plugin-jsx-a11y": { "eslint": "$eslint" }`). Its recommended rules apply to `src/**/*.tsx`.
*Compatibility status:* **unofficial.** ESLint 10 is not officially supported by this plugin. In Phase 01 the combination was verified in the project: a clean `npm ci` succeeds without `--legacy-peer-deps`, and the rules catch representative violations (missing `alt`, anchor used as a button, click handler without keyboard support, static element with interaction, empty heading).
*Maintenance:* if lint fails or behaves unexpectedly after an ESLint or plugin update, check this combination first. Remove the override once the plugin declares ESLint 10 support.
*Affects:* `ARCHITECTURE.md`, `TESTING_QUALITY.md`, `package.json`, `eslint.config.js`.

**D-30 — Hardcoded-string linting.**
Include `eslint-plugin-i18next` if it is compatible with the project's ESLint version and maintained. Configure it to prevent hardcoded user-facing UI strings without unnecessarily restricting non-UI text (for example, identifiers, test files, and configuration).
*Status (verified 2026-12-16):* `eslint-plugin-i18next` 6.1.5 is included. It declares no ESLint peer range and works with ESLint 10 in the project; its latest release was June 2026. The rule `i18next/no-literal-string` runs in `jsx-only` mode on `src/**/*.tsx`, excluding test files. It flags JSX text, string literals inside JSX expressions, and user-facing attributes such as `alt`, `aria-label`, and `placeholder`, and ignores non-UI attributes such as `className`, `id`, `type`, `src`, and `data-testid`.
*Affects:* `ARCHITECTURE.md`, `I18N.md`, `TESTING_QUALITY.md`.

**D-31 — Node version.**
Pin Node 24 LTS in `.nvmrc` and the `package.json` `engines` field. Local verification uses an official temporary Node 24 installation; the system Node installation is not modified.
*Affects:* `DEPLOYMENT.md`, `README.md`.

**D-32 — Branch workflow.**
One feature branch per phase and pull requests into `main`. Do not commit directly to `main`. Nothing is pushed and no pull request is opened without explicit user permission.
*Affects:* `DEPLOYMENT.md`, `CLAUDE.md`.

**D-33 — Historical prompts.**
Update `prompts/MASTER_PROMPT.md` to reflect current decisions. Preserve `prompts/phases/00-discovery.md` as a historical record, adding only a short dated notice pointing to this file.

**D-34 — Definition of the 16× guarantee.**
The 16× guarantee (D-07) is met only if the following benchmark passes:
- **Workload:** the reference benchmark network (see OQ-02) with 1,000 active vehicles held approximately constant by demand, intersections under their normal control policies.
- **Environment:** reference desktop (D-19), current Chrome, production build, with the engine in its production execution context (main thread or Web Worker, whichever ships).
- **Procedure:** after warm-up, run at 16× for at least 60 real seconds. Measure achieved speed over every consecutive one-second real-time window as simulated seconds advanced divided by real seconds elapsed, divided by 60 (the 1× rate of D-06).
- **Pass criteria:** achieved speed is at least 16× in every measured window, and the number of executed steps equals elapsed simulated time divided by the fixed timestep exactly (no skipped or merged steps).
- **Integrity:** simulation accuracy is never reduced to pass; the timestep, model rules, and vehicle count stay unchanged during the run.
- **Reporting:** results are reported as measured, including hardware, browser version, commit, raw per-window numbers, and frame rate observed during the run. A failure is reported as a failure.
*Affects:* `SIMULATION_SPEC.md`, `TESTING_QUALITY.md`, `ARCHITECTURE.md`.

**D-35 — Speed limits and traffic priority derive from road class.**
Speed limits are derived exclusively from road class (Local 40 km/h, Arterial 60 km/h) and are not separately editable. Traffic priority is also derived exclusively from road class: Arterial roads have priority over Local roads (D-16). There is no separate per-road priority setting.
*Rationale:* Only expose properties that affect the simulation, and keep the road model small.
*Affects:* `EDITOR_SPEC.md`, `SIMULATION_SPEC.md`, `ARCHITECTURE.md`.

**D-36 — Tailwind timing.**
Tailwind CSS (D-01) is introduced in Phase 02 together with the design system, not in Phase 01.
*Affects:* `ROADMAP.md`, `prompts/phases/01-foundation.md`, `prompts/phases/02-design-system.md`.

**D-37 — Package license identifier.**
Use the SPDX identifier `GPL-3.0-only` in `package.json`, consistent with the existing GPL v3 `LICENSE`.

**D-38 — Supported browsers.**
Support the latest two versions of Chrome, Edge, Firefox, and Safari.
*Affects:* `ARCHITECTURE.md`, `TESTING_QUALITY.md`.

**D-39 — Phase assignments for modes and sample city.**
Design/Run modes (D-14) and the single sample city (D-21) are delivered in Phase 09, when the engine is connected to the UI.
*Affects:* `ROADMAP.md`, `prompts/phases/09-simulation-ui.md`.

**D-40 — TypeScript version.**
Use TypeScript `~6.0.3` (6.0 patch releases only), not TypeScript 7.
*Rationale:* type-aware linting through `typescript-eslint` 8.76 supports TypeScript `>=4.8.4 <6.1.0`. TypeScript 7.0 is outside that range.
*Maintenance:* revisit when `typescript-eslint` supports a newer TypeScript; upgrading requires a new decision.
*Affects:* `package.json`, `ARCHITECTURE.md`.

---

## Phase 02 decisions (approved 2026-12-16)

**D-41 — Phase 02 component scope.**
Build only `Button`, `IconButton`, `SegmentedControl`, `VisuallyHidden`, and `Panel`. Every other component listed in `DESIGN_SYSTEM.md` §5 is built in the phase that first uses it.
*Rationale:* Avoid speculative or unused code and fake controls.
*Affects:* `DESIGN_SYSTEM.md`.

**D-42 — Palette direction.**
A cool neutral light theme, a restrained deep teal-blue accent, a blue-slate dark theme, neutral road grays, and a colorblind-aware congestion palette. Final values are checked by an automated contrast test and reviewed from screenshots.
*Affects:* `DESIGN_SYSTEM.md`, `src/styles/tokens.css`.
*Light-theme part superseded by D-59. The accent, dark-theme, road, and congestion directions still apply.*
*Road-color direction amended by D-69. The accent, dark-theme surface, and congestion directions are unchanged.*

**D-43 — Typography.**
Use the system sans-serif font stack. No font dependency.
*Affects:* `DESIGN_SYSTEM.md`.
*Amended by D-60: the application title uses Manrope Bold from a committed font file. All other text still uses the system font stack, and no font package is installed.*

**D-44 — Icons.**
Use `lucide-react` (ISC license). Import only the icons that are used.
*Affects:* `ARCHITECTURE.md`, `DESIGN_SYSTEM.md`.

**D-45 — Theme persistence.**
A minimal, versioned preferences record in localStorage containing only the theme (`light`, `dark`, or `system`). The default is `system`. Invalid, unknown-version, or unavailable storage falls back to the default without breaking the app. An inline script in `index.html` applies the theme before React starts, so the page never flashes the wrong theme. Phase 11 extends the record; this phase does not add a settings screen, a reduced-motion preference, or a reset action.
*Affects:* `PREFERENCES.md`.

**D-46 — Responsive breakpoints.**
Mobile below 768 px, tablet 768–1023 px, desktop 1024 px and above. Mobile is view-only (D-20).
*Affects:* `DESIGN_SYSTEM.md`.

**D-47 — Form and control accessibility.**
jsx-a11y's recommended and strict presets do not flag an unlabeled `<input>`. The opt-in rule `control-has-associated-label` was tested and is **not enabled**: it flags correctly labeled inputs (wrapped in a `<label>` or linked with `htmlFor`) and misses an unlabeled `<select>`. Instead, accessibility is enforced in three layers:
1. Accessible names are required props in component APIs, so an unlabeled control does not type-check.
2. Component tests find controls by accessible name (for example `getByRole('radio', { name })`), so an unlabeled control fails the test.
3. `@axe-core/playwright` scans the rendered page for WCAG A/AA violations in both themes at mobile, tablet, and desktop sizes.
D-29 is unchanged.
*Affects:* `ARCHITECTURE.md`, `DESIGN_SYSTEM.md`, `TESTING_QUALITY.md`, `UX_ACCESSIBILITY.md`, `package.json`.

## Phase 03 decisions (approved 2026-12-16)

**D-55 — Map renderer: Canvas 2D (resolves OQ-05).**
The map is drawn with the browser's Canvas 2D API, behind a `MapRenderer` interface. Camera, grid, and coordinate math are plain TypeScript, independent of the renderer. No rendering dependency is added.
*Evaluation:* A stress scene (about 1,500 road segments, a grid, and 1,000 or 2,000 vehicles redrawn every frame under a continuously moving camera) was run in Chromium on reference-class hardware: a 2020 4-core Intel Core i5-10300H with integrated Intel UHD Graphics (D-19). The DevTools protocol confirmed hardware acceleration for both renderers (`2d_canvas=enabled`, `webgl=enabled`); a control run with canvas acceleration disabled was slower (35.3 to 24.5 fps), confirming acceleration was active. Results, frames per second in an animation loop:
- 1920×1080 at pixel ratio 1 (reference desktop), 1,000 and 2,000 vehicles: Canvas 2D 59–60; PixiJS 8 59–60.
- Tablet-class profile, 1180×820 at pixel ratio 2 (about 3.9 million pixels), CPU slowed 2× and 4×: Canvas 2D 59–60; PixiJS 8 58–59.
- 1920×1080 at pixel ratio 2 (about 8.3 million pixels): Canvas 2D 35–39; PixiJS 8 about 60. Capping the Canvas 2D drawing ratio at 1.5 (4.7 million pixels) gave 55 fps, and at 1.25 (3.2 million) 59 fps.

PixiJS 8 would add about 153 KB gzipped (the app was 90 KB) and, to avoid a blank map when WebGL is unavailable or lost, a second Canvas 2D renderer maintained in every later phase. Its advantage appeared only on drawing surfaces larger than the D-19 reference devices.
*Resolution policy:* drawing ratio = the smallest of the device pixel ratio, 2, and the ratio that keeps the drawing surface at or below 4.5 million pixels. Very large high-DPI screens are drawn slightly softer instead of more slowly. The values are constants in `src/features/map/mapConfig.ts`.
*Failure behavior (best-effort):* Canvas 2D context loss is not reported by every browser. Where `contextlost` and `contextrestored` events are supported, the map shows a "restoring" notice and redraws from the current camera state when the context returns. If it does not return within a timeout, or if no drawing context can be created, the map area shows a translated error with a working "Try again" action instead of a broken or blank interface.
*Workers:* rendering in a worker through `OffscreenCanvas` is not assumed. Its support in every supported browser (D-38) must be verified before relying on it; OQ-03 stays open.
*Reconsideration in Phase 09:* if the D-18 measurement in Phase 09 (1,000 active vehicles at 60 fps on the reference desktop, 30 fps on the reference tablet, including a real-device tablet check) fails because of rendering, after reasonable Canvas 2D optimization such as viewport culling and caching static layers, PixiJS is reconsidered behind the `MapRenderer` interface through a new decision.
*Affects:* `ARCHITECTURE.md`, `TESTING_QUALITY.md`, `prompts/phases/04-road-editor.md`, `prompts/phases/09-simulation-ui.md`.

**D-56 — World units, grid, and zoom range.**
One world unit is one meter. The y axis points down, as on screen. The grid has minor lines every 10 m and major lines every 100 m; lines closer than 8 screen pixels are hidden. Zoom ranges from 0.5 to 8 CSS pixels per meter and starts at 2, which the interface shows as 100%. These values are tunable constants in `src/features/map/mapConfig.ts`.
*Affects:* `ARCHITECTURE.md`, `EDITOR_SPEC.md`, `prompts/phases/04-road-editor.md`.

**D-57 — Map navigation in Phase 03.**
Space + drag and middle-button drag always pan (D-17). Until Phase 04 adds editing tools, left-button drag also pans; Phase 04 assigns left-drag to the active tool. The mouse wheel and trackpad pinch zoom around the pointer. On touch screens one finger pans and two fingers pinch-zoom around their midpoint; panning and zooming are viewing, so they are available on mobile (D-20). When the map has focus, the arrow keys pan; `+` and `-` zoom unless focus is in a text field or a modifier key is held. On-screen controls provide Zoom out, the current zoom level, Zoom in, and Reset view, as the non-gesture path required by `UX_ACCESSIBILITY.md`.
*Affects:* `EDITOR_SPEC.md`, `UX_ACCESSIBILITY.md`, `prompts/phases/04-road-editor.md`.
*Amended by D-64 for editing: left-button input goes to the active tool, arrow keys move the editing cursor while an editing tool is active, and on tablets a one-finger tap places road points. Viewing navigation is otherwise unchanged.*
*Left-drag in editing tools is assigned by D-72: a drag pans and a click acts.*

---

## Driver behavior profile decisions (approved 2026-12-16)

These decisions plan driver behavior profiles as proposed extensions after the original roadmap phases 00–13. The MVP is Phases 00–09 (`ROADMAP.md`). These decisions add no behavior to the original roadmap phases 00–13.

**D-48 — Driver behavior profiles are planned after Phase 13; original roadmap phases 00–13 stay Compliant.**
The original roadmap phases 00–13, which include the MVP (Phases 00–09), are preserved. Every driver in the original roadmap phases 00–13 is Compliant: drivers obey signals, priority, speed limits, and the lane rule of D-04, and all existing simulation guarantees hold. Phases 06–08 add only the architectural foundations that later profiles need: per-vehicle driver traits in the serializable state, order-independent seeded randomness, decision points that take trait parameters, and a driver behavior configuration that contains only the Compliant profile. Non-compliant behavior, profile presets, and their user interface are built in Phase 14 (D-52).
*Rationale:* Adding the foundations early avoids restructuring the engine later, without adding behavior or scope to the original roadmap phases 00–13.
*Affects:* `ROADMAP.md`, `SIMULATION_SPEC.md`, `ARCHITECTURE.md`, `PRODUCT_REQUIREMENTS.md`, `prompts/phases/06-simulation-core.md`, `prompts/phases/07-vehicles-intersections.md`, `prompts/phases/08-demand-rush-hour.md`, `prompts/phases/14-driver-behavior-profiles.md`.

**D-49 — Red-light guarantee scoped to Compliant drivers.**
Compliant drivers never enter an intersection on red, and tests keep verifying this (D-10). Explicitly configured non-compliant profiles (Phase 14) may run red lights. Signals must still measurably affect simulation outcomes, and the test that signal and priority control produce measurably different results is kept. D-10 otherwise stands.
*Affects:* `SIMULATION_SPEC.md`, `TESTING_QUALITY.md`, `prompts/phases/07-vehicles-intersections.md`, `prompts/phases/14-driver-behavior-profiles.md`.

**D-50 — Lane changes and motorcycle filtering: planned extension of D-04.**
D-04 stays in force for Phases 00–13 and is not replaced globally. Lane changes, aggressive merging, and motorcycle filtering are a planned extension in Phase 15 (D-52). Before implementing them, Phase 15 must revisit D-04 and the invariants that depend on it (for example "vehicles never change lanes mid-road" in `SIMULATION_SPEC.md`), and record any change as a new decision.
*Affects:* `ROADMAP.md`, `SIMULATION_SPEC.md`, `PRODUCT_REQUIREMENTS.md`, `prompts/phases/14-driver-behavior-profiles.md`, `prompts/phases/15-lane-changes-motorcycle-filtering.md`.

**D-51 — No collisions; safety invariants always hold.**
Collisions and vehicle overlaps are out of scope. Behavioral violations must never cause overlapping vehicles or unsafe occupation of an intersection conflict zone. The wrong-way, edge-boundary, and other existing safety invariants hold for every driver profile.
*Affects:* `SIMULATION_SPEC.md`, `PRODUCT_REQUIREMENTS.md`, `TESTING_QUALITY.md`, `prompts/phases/07-vehicles-intersections.md`, `prompts/phases/14-driver-behavior-profiles.md`, `prompts/phases/15-lane-changes-motorcycle-filtering.md`.

**D-52 — Proposed phases after Phase 13.**
- Phase 14, Driver Behavior Profiles: speeding, red-light violations, rolling yields, intersection blocking, individual driver personalities, configurable distributions, presets, and violation metrics.
- Phase 15, Lane Changes and Motorcycle Filtering: lane changing, aggressive merging, motorcycle filtering, and the road and vehicle model changes they require.

Both phases are proposals: each still needs the usual approval before it starts.
*Affects:* `ROADMAP.md`, `README.md`, `SIMULATION_SPEC.md`, `ARCHITECTURE.md`, `PRODUCT_REQUIREMENTS.md`, `prompts/phases/14-driver-behavior-profiles.md`, `prompts/phases/15-lane-changes-motorcycle-filtering.md`.

**D-53 — Santo Domingo-inspired preset.**
A regional preset inspired by traffic in Santo Domingo is introduced in Phase 15, together with motorcycle filtering. It uses a descriptive name such as "Dense mixed traffic — Santo Domingo-inspired". The interface makes clear that it is a stylized, configurable traffic pattern, not a representation of every driver in the Dominican Republic. Like every preset, it is a distribution of different drivers, not one behavior applied to all. It is never selected automatically based on the user's location or language.
*Affects:* `ROADMAP.md`, `SIMULATION_SPEC.md`, `prompts/phases/14-driver-behavior-profiles.md`, `prompts/phases/15-lane-changes-motorcycle-filtering.md`.

**D-54 — Determinism and testing requirements for driver behavior.**
- The same seed and configuration produce reproducible results.
- Seeking, saving, and loading preserve behavioral state (driver traits and any accumulated state such as waiting time).
- A vehicle's random decisions do not depend on evaluation order or on other vehicles' random draws.
- Compliant behavior preserves the baseline of the original roadmap phases 00–13.
- Behavioral violations never cause vehicle overlaps or collisions (D-51).
- Performance is benchmarked against the 1,000-vehicle, 60 fps target (D-18) and the 16× guarantee (D-34).
*Affects:* `SIMULATION_SPEC.md`, `ARCHITECTURE.md`, `TESTING_QUALITY.md`, `prompts/phases/06-simulation-core.md`, `prompts/phases/08-demand-rush-hour.md`, `prompts/phases/14-driver-behavior-profiles.md`, `prompts/phases/15-lane-changes-motorcycle-filtering.md`.

---

## Brand identity decisions (approved 2026-12-16 and 2026-12-17)

**D-58 — Brand identity.**
- *Logo:* the official logo, `public/brand/streetcraft-logo.png` (433×433 transparent PNG, SHA-256 `344b9e548dfda6b3c0587dcaf6fa7055c381113455c4721ee71197125b08de13`), is used unmodified. It may be displayed at different sizes by scaling it with CSS, and it always keeps its original aspect ratio. The image file itself is never modified: not recolored, cropped, stretched, resized, or placed on a backing shape. Its checksum is verified when it is added to the repository. It is also the favicon. Resized copies and an Apple touch icon are deferred and need separate approval. The previous drawn icon (`src/app/BrandMark.tsx`) and `public/favicon.svg` are removed once every reference and test has been verified.
- *Wordmark:* `streetcraft.`, lowercase, with the final period in the `accent` color. The title font is set by D-60. At every width the title is weight 700 with −0.02em letter spacing. The logo and the wordmark are separate elements. The browser tab title is `streetcraft.`.
- *Tagline:* `i could make a better street than this`, shown without quotation marks, below the title, in the system font's italic, in `fg-muted`. It is visible at every width.
- *Header:* at 768 px and wider, a 48 px logo, 24 px title, and 13 px tagline. Below 768 px (D-46), a 40 px logo, 20 px title, 12 px tagline, and icon-only theme options with 44 px touch targets. Below 360 px, a 32 px logo, 18 px title, and 12 px tagline, with header padding of 6 px top and bottom and 8 px left and right, and 6 px gaps. The header is at most 72 px tall at every width, checked by a browser test that includes a 320 px viewport.
- *Browser color:* `<meta name="theme-color">` is set per theme to the header surface: `#faf7ef` (light) and `#16202a` (dark).
- *Lowercase interface text:* every English string in the application's message catalog is lowercase, including screen-reader labels, instructions, and announcements. The lowercase is written in the catalog, not produced with CSS. A unit test enforces it, with an explicit exception list for acronyms, third-party names, and URLs, whose official spelling is kept. The rule does not apply to code, technical identifiers, or documentation. Other languages set their own capitalization when they are added (Phase 11).
- *Documentation* keeps the project name "Streetcraft", including the README title `# Streetcraft`. The application wordmark and documentation titles do not need identical capitalization.

*Rationale:* A distinct, original identity built around the project's own logo, with a casual voice that stays legible and accessible.

*Affects:* `DESIGN_SYSTEM.md`, `I18N.md`, `index.html`, `src/app/`, `src/i18n/locales/en/`, `e2e/layout.spec.ts`.

**D-59 — Warm light palette (supersedes the light-theme part of D-42).**
The light theme becomes a soft, warm beige. These eleven tokens change:

| Token | Value |
|---|---|
| `bg` | `#f5f0e3` |
| `surface` | `#faf7ef` |
| `panel` | `#ede6d4` |
| `line` | `#ddd3bd` |
| `line-strong` | `#7c705a` |
| `fg` | `#29241b` |
| `fg-secondary` | `#4d4536` |
| `fg-muted` | `#655c4a` |
| `map-bg` | `#efe9da` |
| `map-grid` | `#e6dfcc` |
| `map-grid-major` | `#d9d0ba` |

All other light-theme tokens (accent, focus, road, vehicle, congestion, and editing feedback) and the entire dark theme are unchanged. The new values must pass the existing contrast test (`src/styles/tokens.test.ts`). Road colors stay governed by OQ-14; warmer road grays are considered in Phase 04.
*Affects:* `DESIGN_SYSTEM.md`, `src/styles/tokens.css`.
*Road colors: OQ-14 is resolved by D-69.*

**D-60 — Title font: Manrope Bold (amends D-43).**
The application title `streetcraft.` uses Manrope Bold (weight 700). All other text, including the tagline, keeps the system font stack (D-43).

*Alternatives:* Proxima Nova was considered first and set aside by choice, to avoid the additional licensing complexity of a commercial font in favor of a free one. Figtree, Plus Jakarta Sans, and DM Sans were compared with Manrope in both themes at desktop, 390 px, and 320 px widths. With the font applied to the title only, header heights were unchanged for every candidate.

*File:* `public/fonts/manrope/manrope-latin-700-normal.woff2`. It covers Latin characters only (14,456 bytes), with SHA-256 `37385e2895792faf23d0554ef420b2cd06dd043cb455bf63462e292bcd2eac54`. It comes from the npm package `@fontsource/manrope` 5.3.2, which packages Manrope from Google Fonts (`github.com/google/fonts`; Fontsource font version v23, last modified 2026-10-27; upstream project `github.com/googlefonts/manrope`). The file is committed to the repository. No npm dependency is added.

*License:* SIL Open Font License 1.1, copyright 2019 The Manrope Project Authors. The full license text, with the copyright notice, is kept beside the font as `public/fonts/manrope/OFL.txt` (SHA-256 `638bcd49dc65d44e9b7c427147ace7929dce7f1b51ea36c841c00c1fd500df21`), so it is deployed with the site. The font is not relicensed: Streetcraft's code is GPL-3.0-only, and the font remains under the OFL.

*Verification:* the font and license text are taken from a fresh download of `@fontsource/manrope` 5.3.2, whose package archive is checked against the integrity hash published by the npm registry. After they are copied into the repository, their SHA-256 checksums are recomputed from the repository copies and must equal the values above; any mismatch stops the change. Temporary working copies are never the reference.

*Loading:* an `@font-face` rule with `font-display: swap` and a preload link in `index.html`. If Manrope does not load, the title uses the system font stack. The font stack is a `font-title` design token.

*Affects:* `DESIGN_SYSTEM.md`, `README.md` (License), `index.html`, `src/styles/tokens.css`, `public/fonts/manrope/`.

---

## Phase 04 planning decisions (approved 2026-12-19)

These decisions resolve OQ-12 and OQ-14 and the questions raised by the Phase 04 inspection. They are recorded before Phase 04 starts; nothing in them is implemented yet.

**D-61 — Road graph: stored roads, derived graph, exact geometry (resolves OQ-12).**
The editor stores only the roads the user draws. Each road has a stable ID, two distinct endpoints on grid points stored as integer grid indices, and its properties (class, lanes per direction, one-way and its direction). Nodes, edges, crossings, and T-junctions are derived from the roads by a pure, deterministic function, using exact rational coordinates and BigInt geometric predicates. A crossing between grid points becomes an exact intersection node; no crossing is rejected, snapped, or approximated because it falls between grid points. Node IDs come from canonical geometry, and edge IDs from the source road's ID and the canonical interval of the road the edge covers, so neither depends on the order roads were drawn or processed. The representation, IDs, and graph invariants are specified in `ARCHITECTURE.md` section 4.
*Alternatives rejected:* rejecting placements whose crossings fall between grid points (almost every diagonal road would be blocked, contradicting D-15); snapping crossings to the grid (bends roads, contradicting D-15); floating-point coordinates with a merge tolerance (order-dependent and ambiguous: in a sampled test of 1,842 sets of three roads that cross exactly at one point between grid points, floating-point arithmetic disagreed about the shared point in 62.9% of cases, which would create duplicate nodes and tiny edges).
*Tradeoffs:* exact BigInt predicates are slower than floating-point math; they run when roads are edited or loaded, not every frame, and Phase 04 measures them with about 1,500 roads. Derived node and edge IDs change when the geometry that defines them changes, so data attached to them in later phases must handle that.
*Affects:* `ARCHITECTURE.md`, `EDITOR_SPEC.md`, `prompts/phases/04-road-editor.md`.

**D-62 — Road placement validation.**
A placement or edit is rejected, with a clear message and without changing anything, when it would:
- give a road two identical endpoints;
- overlap an existing road, meaning two roads on the same line share more than a single point (an identical road is an overlap);
- create any derived edge shorter than 10 m, anywhere in the network, including edges of existing roads split by the new road;
- make two roads cross at an acute angle below 15° between their centerlines at an interior crossing, where the crossing point lies strictly inside both roads.
The 15° rule does not apply to bends where roads meet at a shared endpoint. Disconnected roads, separate network components, and dead ends are warnings, not errors: they are shown but never block editing. The 10 m and 15° values are tunable constants.
*Affects:* `EDITOR_SPEC.md`, `ARCHITECTURE.md`.
*Clarified 2026-12-21 (PR review): like the other D-61 predicates, the 15° check is an exact integer comparison with no rounded constant (`ARCHITECTURE.md` section 4). Changing the threshold requires a new exact test for the new angle.*

**D-63 — Editor state and history.**
Editor state (active tool, selection, editing cursor, unfinished road, and the current road collection with its history) is held in a Zustand store, which is added in Phase 04 as part of the approved stack. Road graph derivation, geometry, validation, and history are pure TypeScript, independent of Zustand and React, and testable in Vitest without a browser. Every committed action (adding, erasing, or changing a road) is one history step that records the road collection before and after it. Undo and redo restore the exact road collection; the graph is derived again from it. History holds at most 100 steps; the oldest step is dropped beyond that.
*Affects:* `ARCHITECTURE.md`, `EDITOR_SPEC.md`.
*Visible Undo and Redo controls, and Undo or Redo while a road is unfinished: D-72. The 100-step limit is unchanged.*

**D-64 — Editing input: keyboard and tablet (amends D-57 for editing).**
Keyboard, while the map has focus and an editing tool is active:
- The arrow keys move a visible, grid-aligned editing cursor in 10 m steps.
- Shift + arrow keys pan the map.
- In the Road tool, Enter starts a road at the cursor, and Enter again finishes it there.
- In the Select tool, Enter selects the road under the cursor.
- Escape cancels an unfinished road.
- Delete or Backspace deletes the selected road (D-65).
Outside editing contexts, keyboard navigation is unchanged from D-57: the arrow keys pan the focused map, and `+` and `-` zoom.
Tablet touch: a one-finger tap places road points; a one-finger drag pans; a two-finger pinch zooms. Taps and drags are told apart reliably by movement and time thresholds, which are tunable constants. Desktop and tablet support editing; mobile stays view-only (D-20).
*Affects:* `EDITOR_SPEC.md`, `UX_ACCESSIBILITY.md`, `prompts/phases/04-road-editor.md`.
*Clarified 2026-12-21 (documentation review): the editing tools are Select, Road, and Erase. Pan is a navigation mode, not an editing tool; while it is active the keyboard works as outside editing contexts (D-57), so the arrow keys pan. On tablets a one-finger tap acts as a click for the active tool (in the Road tool it places a road point); a one-finger drag pans and a two-finger pinch zooms, as above.*
*Enter in the Erase tool, and which road is chosen at the cursor: D-72.*

**D-65 — Erasing removes whole roads.**
The Erase tool, and Delete or Backspace on a selected road, remove the entire road as the user drew it, never a single derived edge. Roads that were split by the removed road are re-derived without those splits.
*Rationale:* removing only part of a road could leave an endpoint between grid points, which D-15 does not allow.
*Affects:* `EDITOR_SPEC.md`.

**D-66 — Road width and road class appearance.**
Lanes are 3.5 m wide. A two-way road is lanes per direction × 2 × 3.5 m wide; a one-way road is its number of lanes × 3.5 m wide. Roads are drawn at this width in world meters. Arterial roads have a visibly thicker edge than Local roads, so the class does not depend on color alone. The exact edge widths are documented in `DESIGN_SYSTEM.md` when they are implemented in Phase 04.
*Affects:* `DESIGN_SYSTEM.md`, `EDITOR_SPEC.md`.

**D-67 — Intersection control settings in Phase 07.**
Phase 04 derives intersections and may display them, but exposes no intersection control settings, because they have no behavior until the simulation implements them. Editable intersection control (priority control or fixed-time signals, D-09) is added in Phase 07.
*Affects:* `EDITOR_SPEC.md`, `prompts/phases/04-road-editor.md`, `prompts/phases/07-vehicles-intersections.md`.

**D-68 — Visible tool labels and a help panel instead of tooltips.**
Editor tools show visible text labels together with their keyboard shortcuts, and a help panel lists every shortcut. Controls keep accessible names, and their shortcuts are also exposed to assistive technology (for example with `aria-keyshortcuts`). Phase 04 uses no tooltip widget, so it does not need to decide OQ-13, which stays open for the first phase that needs a Dialog, Popover, Tooltip, or Slider.
*Affects:* `EDITOR_SPEC.md`, `UX_ACCESSIBILITY.md`, `DESIGN_SYSTEM.md`.

**D-69 — Road colors: the road edge carries the contrast (resolves OQ-14; amends the road-color direction of D-42).**
A road fill alone cannot reach 3:1 against the map and also keep 3:1 for every vehicle and congestion color drawn on it. In the light theme that needs a relative luminance of at most 0.239 and at least 0.584 at once; in the dark theme at least 0.129 and at most 0.089. Roads are therefore drawn with an edge on both sides that carries the 3:1 contrast against the map, and a fill chosen for the colors drawn on it. Junctions use the road fill, so an intersection reads as one road surface.

| Token | Light (previous → new) | Dark (previous → new) |
|---|---|---|
| `road` | `#c3ccd5` → `#fbf8f1` | `#47535f` → `#43494e` |
| `road-edge` | `#7d8996` → `#7a7464` | `#2b353f` → `#9da3a8` |
| `junction` | `#d6dde4` → `#fbf8f1` | `#56636f` → `#43494e` |

Contrast of the new values, light / dark: `road-edge` on `map-bg` 3.84 / 6.90:1; `road-edge` on `road` 4.39 / 3.58:1; `road-edge` on `map-grid-major` 3.03 / 5.28:1; vehicle and congestion colors on `road` (and `junction`) 4.68–11.51 / 3.63–6.67:1; `selection`, `preview`, and `invalid` on `road` 5.81–6.16 / 4.00–4.71:1. The road fill on `map-bg` (1.14 / 1.93:1) has no minimum, because the edge carries the contrast.
Rendering rules:
- The road edge is at least 1.5 CSS pixels wide at every zoom level (Arterial edges are thicker, D-66).
- Selection, placement preview, and invalid placement reach only 1.1–1.4:1 against `road-edge`, so they are drawn over the road fill or the map, separated from the road edge, never relying on the boundary with the edge.
- In forced-colors mode the renderer uses system colors: road fill `Canvas`, road edge `CanvasText`, selection `Highlight`; other editing feedback uses system colors and is distinguished by line style.
The values are applied to `src/styles/tokens.css` at the start of Phase 04, before roads are first rendered, together with these token-test changes:
- add `road-edge` against `map-bg`, `road`, and `junction` (at least 3:1);
- add every `vehicle-*` and `congestion-*` color against `junction` (at least 3:1), in addition to `road`;
- add `selection`, `preview`, and `invalid` against `road` (at least 3:1);
- the test that keeps the decorative grid fainter than roads compares the grid with the contrast of `road-edge` on `map-bg`, because the road fill is not the contrast carrier.
*Brand:* the light road is a warm near-white with a warm-gray edge on the beige map (D-59); the dark road keeps slate grays with a light edge. The accent, dark-theme surfaces, and congestion directions of D-42 are unchanged.
*Affects:* `DESIGN_SYSTEM.md`, `src/styles/tokens.css`, `src/styles/tokens.test.ts`, `prompts/phases/04-road-editor.md`.

**D-70 — Road ID allocation (resolves OQ-23; approved 2026-12-21).**
Road IDs are generated by the editor in a fixed format, such as `r<n>`; Phase 04 documents the exact format in `ARCHITECTURE.md`. Within an editing session a road ID is never reused: the counter only increases, and undo and redo do not rewind it, so a road drawn after undoing another gets a new ID. This guarantee does not extend across separate sessions. When a project is loaded, the counter starts above the highest road ID currently present in it, and the counter is not saved with the project. This assumes that undo history and references to deleted roads are not persisted across sessions; a later phase that persists either must revisit this decision. No separate rule against `:` in road IDs is needed: the edge-ID suffix (`<a>-<b>`, two fractions) never contains `:`, so an edge ID splits unambiguously at its last `:`, and import validation (Phase 05) checks road IDs against the format.
*Rationale:* reusing a road ID within a session could make the selection, caches, or other references silently point to a different road, and give two different pieces of road the same edge ID.
*Alternatives rejected:* road IDs derived from road geometry (an ID would change whenever a road's endpoints are edited); random UUIDs (not deterministic).
*Affects:* `ARCHITECTURE.md`, `prompts/phases/04-road-editor.md`.

**D-71 — World extent for road endpoints (resolves OQ-19; approved 2026-12-22).**
Road endpoints must lie in the square from −10,000 m to +10,000 m on each axis, centered on the world origin: grid indices `i` and `j` are integers from −1,000 to +1,000 inclusive. This is the same square the camera center is limited to (`MAX_CENTER_DISTANCE_M`, D-57), so every valid endpoint can be centered in view and the editing cursor can always be shown. The camera limit is the source of truth: the endpoint limit is derived from it and the grid spacing (`MAX_ENDPOINT_GRID_INDEX = MAX_CENTER_DISTANCE_M / GRID_MINOR_SPACING_M`), so the two cannot drift apart.
- An endpoint is valid only if both indices are integers within the range. This is checked before conversion to BigInt and before any other placement check.
- A pointer placement outside the square shows invalid placement feedback with a clear message and is rejected; it is never moved or clamped to the boundary. The keyboard editing cursor (D-64) cannot move outside the square.
- Derived crossing points lie on roads and are therefore always inside the square.
- Imported projects with any endpoint that is not an integer or is out of range are rejected entirely (Phase 05).
- The map shows a subtle boundary of the buildable area. It is visually subordinate to roads, works in both themes and in forced-colors mode, and does not dominate the map at ordinary zoom levels. It supplements the rejection message, which remains the primary feedback. The implementation stays proportionate: a simple indicator such as a thin line along the boundary, not an elaborate boundary visualization. Phase 04 records its exact appearance in `DESIGN_SYSTEM.md`.
At this extent, every integer used by the exact geometry of D-61, and `10·nx` in the float derivation, stays more than 37,000 times below 2^53. Raising the limit later keeps existing projects valid; lowering it would not.
*Alternatives rejected:* a smaller square with a reduced camera range (changes approved Phase 03 navigation without a measured need); a larger square such as ±100 km (no product need, and the camera would have to grow); only the safe-integer limit (the float derivation is reliable only to about 33,000 grid units).
*Affects:* `ARCHITECTURE.md`, `EDITOR_SPEC.md`, `DESIGN_SYSTEM.md`, `prompts/phases/04-road-editor.md`, `prompts/phases/05-persistence.md`.

**D-72 — Editing pointer model, road hit testing, and Undo controls (resolves OQ-20; approved 2026-12-22).**
In every editing tool, on desktop and on tablets, a click or tap acts and a drag pans. On desktop, a left-button press whose movement before release is at or below the click/drag movement threshold is a click for the active tool, acted on at release; a press that moves more than the threshold pans the map, as a one-finger drag does on tablets (D-64). Touch keeps its movement and time thresholds (D-64). Space + drag and middle-button drag always pan, and a two-finger pinch zooms.
- Select: a click or tap selects a road under the pointer.
- Road: one click places the start and a second click finishes the road, with a live preview on desktop. There is no drag-to-draw.
- Erase: a click or tap erases the first road under the pointer (D-65), wherever the editing cursor is. Which roads are highlighted is described under *Erase highlight*.
- Enter acts as a click at the editing cursor for the active tool: it starts or finishes a road (Road), selects (Select), or erases the first road at the cursor (Erase), wherever the mouse is. No separate Erase shortcut is added.
- An activation (click, tap, or Enter) where there is no road clears the selection in the Select tool and does nothing in the Erase tool.

*Roads under a point:* the candidates are the roads whose drawn width (D-66), widened to a minimum hit width in CSS pixels, covers the point. They are ordered by the distance from the point to the road's centerline, nearest first. Roads at equal distance are ordered by the numeric part of their road IDs (D-70), compared as numbers, higher (newer) first; road IDs are never compared as strings, so `r10` comes before `r9`. An activation acts on the first candidate.
*Cycling in the Select tool:* a selection is a repeat when it is at the same location as the previous selection and the candidate set there is unchanged. For a click or tap, the same location means within the repeat-selection radius of the previous one, in CSS pixels. For Enter, it means that the editing cursor is still at exactly the same grid point; a radius is not used, because one cursor step can be only a few pixels at low zoom. A repeat selects the next candidate, wrapping from the last to the first. The candidate order is fixed by the first selection of a cycle and kept until the cycle ends; the announced position refers to that order. Any other selection, at a different location or with a different candidate set, starts again with the first candidate. When there is more than one candidate, the selection is announced with its position among them (for example "2 of 3").
*Erase highlight:* in the Erase tool, highlights show which roads a click and Enter would erase. On desktop, the first candidate under the mouse pointer is highlighted while the pointer is over the map. While the map has focus, the first candidate at the editing cursor is highlighted, on desktop and on tablets. If these are different roads, both are highlighted, and the highlight for Enter looks different from the highlight for the mouse, not by color alone. If they are the same road, it is highlighted once, with the highlight for Enter. Moving the mouse never changes the road Enter erases, and moving the editing cursor never changes the road a click erases. On tablets there is no hover highlight.
*No chained drawing:* after a road is finished, the Road tool waits for a new start point. Continuing from the end of the previous road takes one more click or Enter at the same point, which connects because endpoints on the same grid point share a node (D-61). A rejected finish shows the reason and keeps the unfinished road; Escape cancels it.
*Undo and Redo:* visible Undo and Redo controls are provided in Phase 04 on desktop and tablet, in addition to `Ctrl/Cmd + Z` and `Ctrl/Cmd + Shift + Z`, with visible labels and shortcuts (D-68). Each control is unavailable while its history is empty, and its shortcut then does nothing. When Undo or Redo is available and a road is unfinished, the unfinished road is cancelled first and then the history operation is performed. Escape always cancels an unfinished road. History keeps the 100-step limit of D-63.
The click/drag movement threshold, the repeat-selection radius, and the minimum hit width are separate tunable constants.
*Alternatives rejected:* drag-to-draw (impossible on tablets, where a drag pans); box selection and dragging roads (not in scope); automatic chaining (needs a Finish control on tablets and turns stray clicks into roads); a dedicated Erase shortcut (Enter already covers it); shortcuts as the only way to undo (tablets have no keyboard).
*Affects:* `EDITOR_SPEC.md`, `UX_ACCESSIBILITY.md`, `prompts/phases/04-road-editor.md`.
*Clarified 2026-12-22 (documentation audit): "acts on the first candidate" has one exception, a repeat selection in the Select tool, which cycles as described above.*
*Corrected 2026-12-23 (review of PR #10, before merging), with the text above edited in place: this entry first said that Enter erases "the highlighted road", while the only highlight it defined was the road under the mouse, which can be a different road. Enter erases the first candidate at the editing cursor, independently of the mouse position; this replaces the same statement in the 2026-12-22 clarification.*
*Approved 2026-12-24: the highlight at the editing cursor, its visual distinction from the highlight for the mouse, and the rule for when both targets are the same road, as described under Erase highlight above.*

---

## Open questions

Unresolved technical questions. Do not answer these by assumption; resolve them with evidence and record the outcome as a new decision.

**OQ-01 — Fixed timestep value and step-rate feasibility (Phase 06).**
At 1× the engine advances 60 simulated seconds per real second (D-06). The step rate is therefore `60 × speed ÷ timestep`. With the example timestep of 0.1 simulated seconds in `ARCHITECTURE.md`, 16× needs 9,600 steps per real second (about 9.6 million vehicle updates per second at 1,000 vehicles), and 60× needs 36,000. The timestep value, and whether it can meet D-34 without reducing accuracy, must be decided from Phase 06 benchmarks.

**OQ-02 — Reference benchmark network (Phase 06–08).**
The exact road network used for D-34 and D-18 measurements (size, number of intersections, demand zones, signal mix) is not yet defined.

**OQ-03 — Main thread or Web Worker (Phase 06–09).**
Whether the engine runs in a Web Worker is decided by profiling. Given OQ-01, a worker is likely but not yet proven necessary.

**OQ-04 — Frame-rate threshold during timelapse (Phase 09–12).**
D-18 sets 60 fps for 1,000 vehicles. Whether the same frame-rate target applies while running at 16× or faster, or a lower threshold is acceptable, is not decided. Until then, frame rate during 16× runs is reported but not used as a pass/fail criterion.

**OQ-05 — Renderer (Phase 03).** *Resolved by D-55 (Canvas 2D).*
PixiJS or Canvas 2D, decided by a minimal technical evaluation against D-18 and D-19.

**OQ-06 — Local storage mechanism (Phase 05).**
localStorage or IndexedDB for projects and snapshots, decided by expected project and snapshot sizes.

**OQ-07 — Snapshot interval and storage budget (Phase 10).**
How often snapshots are taken for D-13 seeking, and how much memory or storage they may use.

**OQ-08 — Feel of 1× speed (Phase 09).**
At 1× a vehicle crosses a typical block in under a second of real time. Whether this feels right is to be reviewed once vehicles are visible; D-06 stands unless changed by a new decision.

**OQ-09 — Behavior when the tab is hidden (Phase 06).**
`SIMULATION_SPEC.md` requires defining what happens when the browser tab is hidden; the behavior is not yet decided.

**OQ-10 — Mode-switch shortcut (Phase 09).**
No keyboard shortcut for switching between Design and Run modes has been chosen.

**OQ-11 — Gridlock definition (Phase 07).**
The precise detection rule for gridlock (D-11), such as a cycle of blocked vehicles or no progress for a given simulated duration, is not yet defined.

**OQ-12 — Off-grid crossing points (Phase 04).** *Resolved by D-61 and D-62 (exact derived intersection nodes; 10 m minimum edge).*
Endpoints are grid-snapped, but two straight segments at arbitrary angles can cross between grid points (D-15). Whether such a crossing creates an off-grid intersection node, or the placement is rejected or adjusted, is not yet decided. The minimum segment length after splitting at a crossing is also undecided.

**OQ-13 — Component library for complex widgets (first phase that needs one).**
Whether to adopt a component library for Dialog, Popover, Tooltip, and Slider, and which one, is undecided. It is decided in the first phase that needs one of these widgets; Phase 04 does not need one (D-68). React Aria Components (Apache-2.0) was named as a candidate for its accessibility and right-to-left support, but nothing is chosen.

**OQ-14 — Road color contrast against the map (Phases 03 and 04, before road colors are first rendered).** *Resolved by D-69 (the road edge carries the contrast).*
Follow-up from the Phase 02 audit. The road tokens in `src/styles/tokens.css` are not covered by the contrast test, and they are hard to tell apart from the map background. Light theme, measured against the D-59 map background (the Phase 02 audit measured 1.36:1 and 2.99:1 against the earlier background): `road` on `map-bg` 1.34:1, `road-edge` on `map-bg` 2.94:1, `junction` on `road` 1.19:1. Dark theme: `road` on `map-bg` 2.24:1, `road-edge` on `map-bg` 1.41:1 (darker than the road); four of the seven vehicle and congestion colors are below 3:1 against `junction` (2.45–2.99:1), found during the Phase 04 inspection. Roads are essential content, for which the usual target is 3:1 (WCAG 1.4.11). Before road colors are first rendered, the road tokens must be adjusted or a documented alternative chosen (for example a road edge that carries the contrast), and the chosen pairs added to `src/styles/tokens.test.ts`. Phase 03 renders the map background (`map-bg`), so any change it makes to that token must keep this resolution possible; Phase 04 first renders roads and must resolve this question before it does.

**OQ-15 — Color-vision review of vehicle and congestion colors (Phase 09, before they are first rendered).**
Follow-up from the Phase 02 audit. The contrast test checks congestion levels by brightness order only. A simulation of color-vision deficiency (Machado et al. 2009, CIE76 color difference, approximate) found weak pairs: with deuteranopia, `vehicle-1` and `vehicle-2` differ by about 3 (dark theme) and 6.5 (light theme); light-theme congestion `moderate` and `heavy` differ by 6.9, with a brightness ratio of only 1.31:1. With tritanopia, light `heavy` and `severe`, and dark `moderate` and `heavy`, differ by 9.4. Before vehicle and congestion colors are first rendered, they must receive a color-vision accessibility review. Color is still to be supplemented with patterns or shapes, so status never depends on color alone (`DESIGN_SYSTEM.md`). Phase 09 first renders moving vehicles and congestion and must complete this review before it does.

**OQ-16 — Driver trait model and contextual rules (Phase 14).**
Which traits each driver has (for example compliance, patience, accepted gap, speed factor), which driver types make up a distribution, and which context each violation depends on (for example waiting time, local congestion, time since a signal changed, conflicting traffic) are not decided. Phase 06 defines the trait record only as far as the Compliant profile needs it.

**OQ-17 — Reproducibility across browsers (Phase 06).**
D-54 requires reproducible results for the same seed and configuration. Whether that promise extends across browsers and devices is not decided. JavaScript's `Math` functions other than basic arithmetic and `Math.sqrt` may return slightly different results in different engines, which could make an exported project replay differently in another browser. Reproducibility within the same runtime, across continuous execution, seeking, saving, and loading, is mandatory regardless of this question (D-13, D-54).

**OQ-18 — Lane-change and filtering model (Phase 15).**
How lane changes, merging, and motorcycle filtering are modeled (for example lane-index changes between lane lists, and a simplified filtering lane beside stopped queues rather than full lateral positions) is not decided, nor how they interact with gridlock detection (OQ-11).

**OQ-19 — World extent for road endpoints (Phase 04).** *Resolved by D-71 (±10,000 m on each axis; grid indices −1,000 to +1,000).*
D-62 rejects invalid geometry; this question asked in which area road endpoints may be placed. The extent bounds the integers used by the exact geometry of D-61 and is needed to validate imported projects (Phase 05). D-71 sets it to the camera-center limit of ±10 km on each axis (`MAX_CENTER_DISTANCE_M`), so the camera can center every valid endpoint.
The extent also limits the floating-point positions derived from the exact geometry. The exact predicates use BigInt and stay exact at any size, but drawing and simulation positions are derived as `10·nx / d` (`ARCHITECTURE.md` section 4), which is a single correctly rounded division, identical in every browser, only while `10·nx` and `d` are integers below 2^53 (about 9.0 × 10^15), the largest range in which JavaScript numbers hold every integer exactly. Beyond it the integers are rounded before the division and results could differ. Crossing denominators grow with the square, and numerators with the cube, of the coordinate range: with every endpoint at most N grid units from the origin on each axis, a crossing's denominator is at most 8N² and its numerators at most 24N³, so `10·nx` stays below 2^53 while N is below about 33,000 grid units (about 330 km). The D-71 extent (N = 1,000) is well inside this: `10·nx` stays more than 37,000 times below 2^53. Any future increase of the extent must stay inside this limit, or the float derivation must change.

**OQ-20 — Pointer details of the editing tools (Phase 04).** *Resolved by D-72.*
D-57 gave left-button drag to the active tool; this question asked what a desktop left drag does in the Select and Road tools, which road Enter selects when the editing cursor is on several roads, whether the Erase tool needs a keyboard action beyond Select and Delete, and whether drawing chains from the previous endpoint. D-72 answers all four: a drag pans and a click acts in every editing tool; candidates are ordered by centerline distance, then by higher numeric road ID, with cycling on repeated selection; Enter acts as a click at the cursor, including in Erase; and there is no chained drawing.

**OQ-21 — Crossing angle at T-junctions (Phase 04).**
D-62 applies the 15° minimum to interior crossings and not to roads that share an endpoint. Whether it also applies where one road ends on the interior of another (a T-junction) is not decided. The 10 m minimum edge length applies there regardless.

**OQ-22 — Clearance between roads that are not connected (Phase 04).**
Roads are drawn at their real width (D-66), up to 14 m for two lanes per direction, while grid points are only 10 m apart. Roads that are not connected can therefore overlap on screen: for example two parallel roads on neighboring grid lines, or a road whose drawn end lies on another road although its endpoint is not on that road's centerline. Intersections can also be as little as 10 m apart, closer than a wide road is wide. D-62 checks only centerline geometry, so none of this is prevented. Not decided: whether unconnected roads must keep a clearance (for example their drawn widths apart), how it is measured, whether it applies near intersections, and whether a violation is an error or a warning. It must be decided before Phase 04 implements placement validation.

**OQ-23 — Road ID allocation and lifetime (Phase 04, with persistence in Phase 05).** *Resolved by D-70 (the proposal below, approved with a clarification of its scope).*
D-61 requires stable road IDs and derives edge IDs from them (`<roadId>:<a>-<b>`, `ARCHITECTURE.md` section 4). Not decided: the road ID format; whether an ID may be reused once its road no longer exists, for example by a new road drawn after undoing another; and whether the allocation counter is saved with the project. A proposal from the documentation review, not approved: road IDs in a fixed format such as `r<n>`; within an editing session the counter only increases and undo does not rewind it; on load the counter starts above the highest stored ID, so it is not saved; no separate rule against `:` in road IDs, because the edge-ID suffix never contains one and import validation (Phase 05) checks the format.
