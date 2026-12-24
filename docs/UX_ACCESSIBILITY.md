# UX, Accessibility and Responsive Behavior

## 1. Interaction principles

- Primary actions should be discoverable without a tutorial.
- Every tool has a selected state and clear feedback.
- Avoid hidden gestures as the only way to perform an action.
- Provide keyboard alternatives for core editor operations.
- Confirm destructive actions when recovery is not possible.
- Use undo for recoverable editing mistakes.

## 2. Keyboard baseline

Suggested shortcuts, subject to conflict checks:
- Space + drag: pan
- `V`: select tool
- `R`: road tool
- `E`: erase tool
- `Escape`: cancel current operation / close transient UI
- `Delete` or `Backspace`: delete selected item
- `Ctrl/Cmd + Z`: undo (also a visible Undo control, D-72)
- `Ctrl/Cmd + Shift + Z`: redo (also a visible Redo control, D-72)
- `+` / `-`: zoom
- Arrow keys: pan the focused map (D-57). While an editing tool (Select, Road, or Erase) is active, they move the grid-aligned editing cursor in 10 m steps instead; in the Pan mode they keep panning (D-64)
- Shift + arrow keys: pan the map while an editing tool is active (D-64)
- `Enter`: acts as a click at the editing cursor in the active tool: starts or finishes a road, selects a road (again, with the cursor unmoved, to select the next one; where there is no road, it clears the selection), or erases the first road at the cursor, independently of the mouse position (D-64, D-72). In the Erase tool, the road Enter would erase is highlighted while the map has focus, in addition to the road under the mouse if that is a different one; the two highlights look different, not by color alone
- `P`: play/pause, only when focus is not in a text input (D-17)

Space is reserved for Space + drag panning (D-17), so it is not used for play/pause. A shortcut for switching between Design and Run modes is not yet chosen (OQ-10).

Show shortcuts next to the visible tool labels and in a help panel, and expose them to assistive technology (for example with `aria-keyshortcuts`). Phase 04 uses no tooltips (D-68).

## 3. Accessibility

- Semantic HTML for all interface controls.
- Accessible names for icon-only buttons.
- Visible focus indicators.
- Logical tab order.
- Sufficient text and control contrast.
- Do not encode status by color alone; pair color with shape, text, or pattern.
- Respect reduced motion.
- Sliders and custom controls must be keyboard operable and labeled.
- Announce important simulation state changes without flooding screen readers.
- When a road is selected and there is more than one candidate, announce the selection with its position, for example "2 of 3" (D-72).
- Provide a non-canvas accessible control path for essential actions and settings.
- Every form control and icon-only button has an accessible name. This is enforced by required component props, name-based component tests, and axe scans in the browser (D-47).

## 4. Responsive strategy

Desktop is the primary editing target. Tablet should support core editing with adaptive panels. Mobile is view-only in v1 (D-20): users can view and navigate the map but cannot edit. Do not promise editing on mobile.

On tablets a one-finger tap acts as a click for the active tool (in the Road tool it places a road point), a one-finger drag pans, and a two-finger pinch zooms; taps and drags are told apart reliably (D-64). Undo and Redo are visible controls, so they work without a keyboard (D-72).

## 5. Onboarding

**Deferred beyond the MVP (D-21).** The guided tutorial below is kept as the intended design for a later approved phase. Until then, the editor's empty-state hints, visible tool labels, and help panel must make primary actions discoverable on their own (D-68).

Provide a short optional guided first-run flow:
1. Draw a road.
2. Connect a second road.
3. Add or enable demand.
4. Start simulation.
5. Pause and inspect congestion.
Allow skipping and replaying the tutorial.

## 6. Error states

Use plain language for invalid imports, unsupported project versions, unavailable browser storage, and simulation failures. Preserve the user's current project if an operation fails.
