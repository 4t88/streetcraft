# Roadmap and Approval-Gated Phases

Work through these phases in order. Each phase has a dedicated prompt in `prompts/phases/`. Do not skip approval gates. Approved decisions are recorded in `docs/DECISIONS.md`.

| Phase | Name | Outcome |
|---|---|---|
| 0 | Discovery and technical plan | Confirm scope, risks, architecture, decisions |
| 1 | Repository foundation | Vite + React, strict TypeScript, i18n with English catalog, lint, tests, CI, Vercel-ready |
| 2 | Design system and app shell | Tailwind, responsive shell, tokens, components, themes |
| 3 | Map canvas and camera | Pan, zoom, coordinate transforms, grid |
| 4 | Road graph and editor | Draw, connect, select, erase, undo/redo |
| 5 | Project persistence | Local save/load, import/export, versioning |
| 6 | Simulation core | Fixed-step clock, deterministic engine, routing |
| 7 | Vehicles and intersections | Movement, queues, following, junction rules |
| 8 | Demand and rush-hour model | Daily profiles, residential/commercial demand zones, controls |
| 9 | Simulation UI and metrics | Design/Run modes, playback controls, inspector, traffic metrics, sample city |
| 10 | Timelapse | Day timeline, peak markers, timelapse speeds, snapshot-based deterministic seeking |
| 11 | Localization and preferences | Complete Spanish, locale switching, completeness check in CI, settings |
| 12 | Accessibility, polish and performance | QA, responsive refinement, optimization |
| 13 | Release and deployment | Production checks, Vercel, documentation |

## Phase approval rule

At the end of each phase, stop. Return the implementation report and wait for the user to approve the next phase. If acceptance criteria are not met, fix the current phase before moving forward.

## Recommended MVP

A credible MVP is phases 0–9 in English, with light/dark themes, local save/load, a basic daily demand cycle, and one sample city. Development is English-only (D-23). Spanish must be complete (Phase 11) before the first public release (Phase 13). Timelapse refinement, expanded language coverage, and advanced polish follow. Do not defer the architecture needed to support these features.
