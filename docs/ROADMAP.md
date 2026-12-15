# Roadmap and Approval-Gated Phases

Work through these phases in order. Each phase has a dedicated prompt in `prompts/phases/`. Do not skip approval gates.

| Phase | Name | Outcome |
|---|---|---|
| 0 | Discovery and technical plan | Confirm scope, risks, architecture, decisions |
| 1 | Repository foundation | Next.js, TypeScript, lint, tests, CI, Vercel-ready |
| 2 | Design system and app shell | Responsive shell, tokens, components, themes |
| 3 | Map canvas and camera | Pan, zoom, coordinate transforms, grid |
| 4 | Road graph and editor | Draw, connect, select, erase, undo/redo |
| 5 | Project persistence | Local save/load, import/export, versioning |
| 6 | Simulation core | Fixed-step clock, deterministic engine, routing |
| 7 | Vehicles and intersections | Movement, queues, following, junction rules |
| 8 | Demand and rush-hour model | Daily profiles, origin/destination demand, controls |
| 9 | Simulation UI and metrics | Playback controls, inspector, traffic metrics |
| 10 | Timelapse | Day timeline, peak markers, replay/scrubbing strategy |
| 11 | Localization and preferences | English/Spanish, expansion-ready i18n, settings |
| 12 | Accessibility, polish and performance | QA, responsive refinement, optimization |
| 13 | Release and deployment | Production checks, Vercel, documentation |

## Phase approval rule

At the end of each phase, stop. Return the implementation report and wait for the user to approve the next phase. If acceptance criteria are not met, fix the current phase before moving forward.

## Recommended MVP

A credible MVP is phases 0–9 with English/Spanish, light/dark themes, local save/load, and a basic daily demand cycle. Timelapse refinement, expanded language coverage, and advanced polish follow. Do not defer the architecture needed to support these features.
