# Streetcraft

A minimalist street-design and traffic-simulation web application, built as a Vite + React single-page app with strict TypeScript. It is local-first: there is no backend and no account (`docs/DECISIONS.md`, D-01, D-03). The visual direction is calm, geometric, readable, and original, taking broad inspiration from minimalist city-building games without copying proprietary assets or distinctive layouts.

## Start here

1. Read `CLAUDE.md` before asking Claude Code to change anything.
2. Read `docs/DECISIONS.md`, then `docs/PRODUCT_REQUIREMENTS.md` and `docs/ARCHITECTURE.md`.
3. `prompts/MASTER_PROMPT.md` is the founding project prompt, updated to the current decisions. Phase 0 is complete.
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
| `docs/DECISIONS.md` | Approved decisions, tradeoffs, and open questions |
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

## Repository structure

Current contents:

```text
streetcraft/
├── CLAUDE.md          # instructions for Claude Code
├── LICENSE            # GPL-3.0-only
├── README.md
├── docs/              # product, architecture, and process documentation
└── prompts/
    ├── MASTER_PROMPT.md
    └── phases/        # one scoped prompt per phase (00–13)
```

Application source code has not been added yet; it arrives with Phase 01. The planned source layout is defined in one place, `docs/ARCHITECTURE.md` section 7. Folders are created only when a phase puts real files in them.

The exact structure can change if Claude identifies a demonstrably better approach. Any structural change must be explained before implementation and recorded in `docs/DECISIONS.md`.

## License

`GPL-3.0-only`. See `LICENSE`.
