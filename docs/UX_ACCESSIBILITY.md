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
- `Ctrl/Cmd + Z`: undo
- `Ctrl/Cmd + Shift + Z`: redo
- `+` / `-`: zoom
- Arrow keys: pan the focused map (D-57)
- `P`: play/pause, only when focus is not in a text input (D-17)

Space is reserved for Space + drag panning (D-17), so it is not used for play/pause. A shortcut for switching between Design and Run modes is not yet chosen (OQ-10).

Display shortcuts in tooltips and a help panel.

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
- Provide a non-canvas accessible control path for essential actions and settings.
- Every form control and icon-only button has an accessible name. This is enforced by required component props, name-based component tests, and axe scans in the browser (D-47).

## 4. Responsive strategy

Desktop is the primary editing target. Tablet should support core editing with adaptive panels. Mobile is view-only in v1 (D-20): users can view and navigate the map but cannot edit. Do not promise editing on mobile.

## 5. Onboarding

**Deferred beyond the MVP (D-21).** The guided tutorial below is kept as the intended design for a later approved phase. Until then, the editor's empty-state hints and tooltips must make primary actions discoverable on their own.

Provide a short optional guided first-run flow:
1. Draw a road.
2. Connect a second road.
3. Add or enable demand.
4. Start simulation.
5. Pause and inspect congestion.
Allow skipping and replaying the tutorial.

## 6. Error states

Use plain language for invalid imports, unsupported project versions, unavailable browser storage, and simulation failures. Preserve the user's current project if an operation fails.
