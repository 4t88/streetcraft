# Streetcraft — Project Documentation Pack

A minimalist street-design and traffic-simulation web application. The visual direction is calm, geometric, readable, and original, taking broad inspiration from minimalist city-building games without copying proprietary assets or distinctive layouts.

## Start here

1. Read `CLAUDE.md` before asking Claude Code to change anything.
2. Read `docs/PRODUCT_REQUIREMENTS.md` and `docs/ARCHITECTURE.md`.
3. Use `prompts/MASTER_PROMPT.md` to establish the project with Claude.
4. Work through `docs/ROADMAP.md` in order.
5. For each phase, send Claude the matching prompt in `prompts/phases/`.
6. Bring the resulting summary, changed-file list, test output, and screenshots back for review before approving the next phase.

## Core product principles

- The editor must feel immediate and intuitive.
- Simulation logic must be deterministic and independent from rendering.
- The interface must remain legible at different zoom levels and screen sizes.
- Preferences and translations must be real functionality, not decorative controls.
- Performance must be measured with realistic city sizes.
- The product must have its own visual identity.

## Documentation map

| File | Purpose |
|---|---|
| `CLAUDE.md` | Persistent instructions for Claude Code |
| `docs/PRODUCT_REQUIREMENTS.md` | Product scope, users, features, non-goals |
| `docs/ARCHITECTURE.md` | Stack, modules, data flow, boundaries |
| `docs/DESIGN_SYSTEM.md` | Visual language, tokens, components |
| `docs/EDITOR_SPEC.md` | Map, tools, roads, editing interactions |
| `docs/SIMULATION_SPEC.md` | Traffic model, controls, time, timelapse |
| `docs/UX_ACCESSIBILITY.md` | Interaction, keyboard, accessibility, responsive |
| `docs/I18N.md` | Languages, translation and locale behavior |
| `docs/PREFERENCES.md` | Settings, persistence, themes |
| `docs/TESTING_QUALITY.md` | Test strategy and quality gates |
| `docs/DEPLOYMENT.md` | GitHub, Vercel, environment and release |
| `docs/ROADMAP.md` | Ordered approval-gated phases |
| `docs/APPROVAL_PROTOCOL.md` | How review and approval work |
| `prompts/MASTER_PROMPT.md` | Initial high-level Claude Code prompt |
| `prompts/phases/` | One scoped prompt per phase |

## Suggested repository layout

```text
streetcraft/
├── CLAUDE.md
├── README.md
├── docs/
├── prompts/
├── public/
│   ├── locales/
│   └── icons/
├── src/
│   ├── app/
│   ├── components/
│   ├── features/
│   │   ├── editor/
│   │   ├── simulation/
│   │   ├── timelapse/
│   │   ├── settings/
│   │   └── tutorials/
│   ├── game/
│   │   ├── core/
│   │   ├── map/
│   │   ├── roads/
│   │   ├── traffic/
│   │   └── time/
│   ├── i18n/
│   ├── lib/
│   ├── styles/
│   └── workers/
├── tests/
└── package.json
```

The exact structure can change if Claude identifies a demonstrably better approach. Any structural change must be explained before implementation.
