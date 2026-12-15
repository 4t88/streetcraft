# Street Editor Specification

## 1. Coordinate model

Use world/map coordinates independent of viewport pixels. Define grid spacing in world units. Camera state contains translation and zoom. Pointer coordinates must be transformed into world coordinates before editing.

## 2. Initial tools

1. Select / inspect
2. Draw road
3. Erase road
4. Pan (also via spacebar + drag)
5. Optional road extension / node connection tool if it improves clarity

Avoid tool overload in the first release.

## 3. Road graph rules

- Roads are edges connecting nodes.
- Intersections are graph nodes with three or more connected road directions, or explicit junctions where appropriate.
- Road endpoints snap to valid nearby nodes within a defined tolerance.
- Crossing roads must have explicit semantics: either connect as an intersection or remain a bridge/non-connection only if that concept is later supported. Do not create ambiguous crossings.
- Road direction and lane count must be represented explicitly.
- Deleting a road must clean up orphan nodes or preserve intentional endpoints.
- Prevent zero-length edges and invalid self-connections.

## 4. Editing interactions

- Click/tap to place a road start; move pointer to preview; click/tap to commit endpoint.
- Escape cancels current drawing action.
- Backspace/Delete removes selected object after clear selection feedback.
- Undo/redo for all meaningful editor operations.
- Selection must have a visible outline or handle.
- Tooltips and keyboard shortcuts must be documented.
- Provide a clear empty-state hint.

## 5. Road properties

Initial configurable properties may include:
- Road type/class
- Lane count
- Direction (two-way, one-way)
- Speed limit
- Optional traffic priority

Only expose properties that actually affect simulation. Avoid decorative settings.

## 6. Validation and feedback

Show clear feedback for:
- Disconnected road
- Invalid connection
- Unsupported geometry
- Road too short
- Placement blocked by constraints

Validation should be deterministic and unit tested.

## 7. Undo/redo

Use command-based or snapshot-based history with a bounded memory strategy. Each user action should be atomic. Undoing a road placement must restore the exact previous graph state.

## 8. Import/export

Project format must include schema version. Validate all imported IDs, coordinates, references, settings, and graph invariants before applying. Never partially mutate the active project on failed import.
