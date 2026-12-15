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

## 4. Layout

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
- Provide a view-only or limited editing experience unless usability testing supports full editing.
- Avoid squeezing the desktop toolbar into a tiny horizontal row.

## 5. Components

Build reusable components:
- Button, IconButton, Toggle, SegmentedControl, Slider
- Toolbar, ToolButton, Tooltip
- Panel, Popover, Dialog, Drawer
- InspectorField
- Timeline, PlaybackControls
- MetricChip, StatusIndicator
- EmptyState, Toast, ConfirmDialog

Use accessible labels and keyboard focus states. Icons should be consistent and should not rely on color alone.

## 6. Motion

- Short, subtle UI transitions.
- Smooth vehicle movement from interpolated simulation state.
- Respect `prefers-reduced-motion`.
- Do not use motion to hide state changes or delay controls.
- Provide a reduced-motion mode in preferences.

## 7. Typography

Use a highly legible sans-serif system or a carefully selected open-license font. Use a small, consistent type scale. Avoid excessive weights and oversized headings in the editor.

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
