# Visual Design System

## 1. Design intent

Create an original, quiet, highly legible interface with the restraint of a well-made map tool and the warmth of a minimalist city game. The map is the hero. Controls should be discoverable but visually secondary.

Do not reproduce Mini Motorways' exact palette, icons, map compositions, UI arrangement, or proprietary visual assets. Establish a distinct Streetcraft identity.

## 2. Principles

- Minimal, not empty: every control earns its space.
- Map-first: interface chrome should not dominate the canvas.
- Geometric clarity: consistent line weights, corner radii, spacing, and alignment.
- Calm color: use a restrained neutral base and a small semantic accent palette.
- Motion with purpose: transitions communicate state; avoid decorative movement.
- High contrast where needed: aesthetic subtlety must not reduce readability.

## 3. Tokens

Define CSS custom properties for:
- Background / elevated surface / panel / border
- Primary text / secondary text / muted text
- Accent / accent-hover / focus ring
- Road surface / road edge / intersection
- Vehicle categories
- Congestion levels
- Selection / placement preview / invalid placement
- Light and dark theme values

Do not hardcode colors throughout components. Include semantic tokens and document contrast expectations.

### Implementation (Phase 02)

Tokens are defined in `src/styles/tokens.css`, which is the source of truth for every value. Light values live in an `@theme static` block; dark values override the same variables under `[data-theme='dark']`. Tailwind utilities (`bg-surface`, `text-fg`, `border-line`, ...) are generated from them, and components use only these utilities, never literal colors.

Palette direction (D-42, with the light theme set by D-59 and road colors by D-69): a warm beige light theme, a restrained deep teal-blue accent, a blue-slate dark theme, roads whose edge carries the contrast (a warm near-white road with a warm-gray edge in the light theme, slate grays with a light edge in the dark theme), and a colorblind-aware congestion palette.

The tokens are: `bg`, `surface`, `panel`, `line`, `line-strong` (surfaces and borders); `fg`, `fg-secondary`, `fg-muted` (text); `accent`, `accent-hover`, `on-accent`, `focus` (accent and focus ring); `map-bg`, `map-grid`, `map-grid-major`, `road`, `road-edge`, `junction` (map; the grid is decorative and stays fainter than roads); `vehicle-1` to `vehicle-3`; `congestion-free`, `congestion-moderate`, `congestion-heavy`, `congestion-severe`; and `selection`, `preview`, `invalid` (editing feedback). The vehicle token names are neutral placeholders until vehicle classes are decided (Phase 07/08).

The title font stack is the `font-title` token (D-60).

**Contrast expectations**, checked for both themes by `src/styles/tokens.test.ts`:

| Pair | Minimum |
|---|---|
| `fg`, `fg-secondary`, `fg-muted` on `bg`, `surface`, `panel` | 4.5:1 |
| `on-accent` on `accent` and `accent-hover` | 4.5:1 |
| `accent`, `focus`, `line-strong` against `bg` and `surface` (`focus` also against `panel` and `map-bg`) | 3:1 |
| `vehicle-*` and `congestion-*` against `road` | 3:1 |
| `selection`, `preview`, `invalid` against `map-bg` | 3:1 |
| Adjacent congestion levels | 1.2:1, in one brightness direction |

**Road contrast (D-69).** The road colors and these additional pairs are applied to `tokens.css` and `tokens.test.ts` at the start of Phase 04, before roads are first rendered:

| Pair | Minimum |
|---|---|
| `road-edge` against `map-bg`, `road`, and `junction` | 3:1 |
| `vehicle-*` and `congestion-*` against `junction` | 3:1 |
| `selection`, `preview`, `invalid` against `road` | 3:1 |

The road fill against `map-bg` has no minimum: the road edge carries the contrast. The decorative grid must stay fainter than the road edge against `map-bg`.

### Roads on the map (D-66, D-69)

- Roads are drawn at their real width: lanes are 3.5 m; a two-way road is lanes per direction × 2 × 3.5 m wide, a one-way road its lanes × 3.5 m.
- Each road has an edge on both sides in `road-edge`, at least 1.5 CSS pixels wide at every zoom level. The edge carries the 3:1 contrast against the map; the fill (`road`) keeps vehicles, congestion, and editing feedback readable. Junctions use the road fill, so an intersection reads as one surface.
- Arterial roads have a visibly thicker edge than Local roads. The exact widths are recorded here when Phase 04 implements them.
- Selection, placement preview, and invalid placement are drawn over the road fill or the map, separated from the road edge: against `road-edge` they reach only 1.1–1.4:1.
- Forced-colors mode: road fill `Canvas`, road edge `CanvasText`, selection `Highlight`; other editing feedback uses system colors and is distinguished by line style.
- Buildable-area boundary (D-71): a subtle indicator, such as a thin line, at ±10,000 m on each axis. It stays visually subordinate to roads, works in both themes and in forced-colors mode (with a system color, distinguished from road edges by line style), and does not dominate the map at ordinary zoom levels. The exact appearance is recorded here when Phase 04 implements it.

The congestion test checks brightness ordering, not a full color-vision-deficiency simulation. Status must never rely on color alone: later phases pair these colors with shapes or patterns, and the final congestion visualization is validated in Phase 09.

## 4. Layout

Breakpoints (D-46): mobile below 768 px, tablet 768-1023 px, desktop 1024 px and above. They match Tailwind's `md` and `lg`. Controls are 44 px touch targets below desktop and compact on desktop.

**Header (D-58).** The top bar shows the logo, the `streetcraft.` wordmark, and the tagline below it, with the theme switcher on the right. It is at most 72 px tall at every width; a browser test checks this, including at 320 px.

| Width | Logo | Title | Tagline |
|---|---|---|---|
| 768 px and wider | 48 px | 24 px | 13 px |
| Below 768 px | 40 px | 20 px | 12 px |
| Below 360 px | 32 px | 18 px | 12 px |

Below 768 px the theme options are icon-only, with 44 px touch targets. Below 360 px the header padding is 6 px top and bottom and 8 px left and right, with 6 px gaps.

*Known limitation:* the tagline uses the system font, so its width depends on the platform. Where the system font is DejaVu Sans (common on Linux), the tagline needs about 129 px for two lines but has 122 px at 320 px, so from about 320 to 328 px it wraps to three lines and the header grows to about 76 px. Noto Sans, Liberation Sans, and similar fonts fit with about 10 px to spare. This was accepted instead of tightening the tagline's letter spacing, which would crowd it on other fonts. CI installs Noto Sans so the browser tests measure a consistent font.

Phase 02 implements only the top bar and a labeled map placeholder. The tool rail, inspector, and timeline below are added by the phases that give them content; they are not shown empty.

Desktop:
- Main map canvas occupies the majority of the viewport.
- Compact top bar for project name, file actions, language/theme and simulation state.
- Contextual tool rail for road/edit tools.
- Optional inspector panel for selected road/intersection.
- Bottom or floating timeline panel for simulation controls and time.

Tablet:
- Keep map dominant.
- Collapse secondary panels into drawers.
- Make primary actions touch-friendly.

Mobile:
- Provide a view-only experience in v1 (D-20); editing is not available on mobile.
- Avoid squeezing the desktop toolbar into a tiny horizontal row.

## 5. Components

Components are built in the phase that first uses them (D-41). Phase 02 builds `Button`, `IconButton`, `SegmentedControl`, `VisuallyHidden`, and `Panel` in `src/components/`; the rest of this list is built later. Whether to adopt a component library for Dialog, Popover, Tooltip, and Slider is undecided (OQ-13). Phase 04 needs none of them: editor tools use visible labels with their shortcuts and a help panel instead of tooltips (D-68).

The full list:
- Button, IconButton, Toggle, SegmentedControl, Slider
- Toolbar, ToolButton, Tooltip
- Panel, Popover, Dialog, Drawer
- InspectorField
- Timeline, PlaybackControls
- MetricChip, StatusIndicator
- EmptyState, Toast, ConfirmDialog

Use accessible labels and keyboard focus states. Icons should be consistent and should not rely on color alone.

Accessible names are required props: `Button` takes its visible text, `IconButton` a `label`, `SegmentedControl` a `legend` and option labels, and `Panel` a `title`. A control without a name does not type-check (D-47). Icons come from `lucide-react` (D-44), are decorative (`aria-hidden`), and are imported one by one so only the icons in use are bundled.

## 6. Motion

- Short, subtle UI transitions.
- Smooth vehicle movement from interpolated simulation state.
- Respect `prefers-reduced-motion`. Implemented: motion durations are tokens that become `0ms` under the OS setting, and a global rule removes transitions and smooth scrolling. The in-app reduced-motion preference arrives in Phase 11.
- Do not use motion to hide state changes or delay controls.
- Provide a reduced-motion mode in preferences.

## 7. Typography

Interface text uses the system sans-serif font stack (D-43). The one exception is the application title `streetcraft.`, which uses Manrope Bold (D-60) through the `font-title` token, falling back to the system stack if the font does not load. The title is weight 700 with −0.02em letter spacing; the tagline is the system font in italic. Use a small, consistent type scale: the Tailwind sizes `text-sm`, `text-base`, and `text-lg`. The brand header uses its own sizes (D-58), outside this scale. Avoid excessive weights and oversized headings in the editor. English interface text is lowercase (D-58).

## 8. Visual QA

At each phase, inspect:
- Light theme
- Dark theme
- Narrow viewport
- Wide viewport
- Empty map
- Dense map
- Selected object
- Invalid placement
- Paused and running simulation
- Reduced-motion preference

## 9. Brand

Brand decisions are recorded in D-58.
- **Logo:** the official `public/brand/streetcraft-logo.png`, used unmodified. It is scaled with CSS and always keeps its original aspect ratio; the file is never recolored, cropped, stretched, resized, or edited. Resized copies and other derived images need separate approval.
- **Favicon:** the same original PNG.
- **Wordmark:** `streetcraft.` in Manrope Bold, with the period in `accent`. The logo and the wordmark are separate elements.
- **Tagline:** `i could make a better street than this`, without quotation marks, italic, in `fg-muted`, visible at every width.
- **Browser color:** `theme-color` `#faf7ef` (light) and `#16202a` (dark).
