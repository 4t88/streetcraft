# Street Editor Specification

## 1. Coordinate model

Use world/map coordinates independent of viewport pixels. Define grid spacing in world units. Camera state contains translation and zoom. Pointer coordinates must be transformed into world coordinates before editing.

One world unit is one meter, with the y axis pointing down. The grid has minor lines every 10 m and major lines every 100 m; road endpoints snap to grid points (D-15). Zoom ranges from 0.5 to 8 CSS pixels per meter and starts at 2 (D-56). Navigation is defined in D-57: Space + drag and middle-button drag always pan; left-button drag pans only until Phase 04 assigns it to the active tool.

## 2. Initial tools

1. Select / inspect
2. Draw road
3. Erase road
4. Pan (also via spacebar + drag, D-17)
5. Optional road extension / node connection tool if it improves clarity

Avoid tool overload in the first release.

Editing tools are available only in Design mode (D-14). Editing is not available on mobile, which is view-only in v1 (D-20).

## 3. Road graph rules

- Roads are edges connecting nodes.
- Road segments are straight. Endpoints snap to grid points, and a segment may run at any angle between them (D-15). An endpoint placed on a grid point that already holds a node connects to that node.
- Intersections are graph nodes with three or more connected road directions, or explicit junctions where appropriate.
- Crossing roads always connect: where two segments cross, an intersection node is created automatically and both segments are split at it. There are no bridges or non-connecting crossings (D-15). Do not create ambiguous crossings. How crossings that fall between grid points are handled is an open question (OQ-12 in `DECISIONS.md`).
- Road direction and lane count must be represented explicitly: two-way or one-way, with 1–2 lanes per direction (D-15).
- Traffic drives on the right (D-16).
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

### Design and Run modes (D-14)

- The editor has separate Design and Run modes. Roads and demand are edited in Design mode; the simulation runs in Run mode.
- Starting an edit while a run is in progress asks for confirmation. Confirming ends the run and returns to Design mode; cancelling leaves the run untouched.

## 5. Road properties

Configurable road properties:
- Road class: Local or Arterial (D-16)
- Lanes per direction: 1 or 2 (D-15)
- Direction (two-way, one-way)

Derived, not separately editable:
- Speed limit, from road class: Local 40 km/h, Arterial 60 km/h (D-16, D-35)
- Traffic priority, from road class: Arterial roads have priority over Local roads (D-16)

Intersection property:
- Control policy: priority control or fixed-time signals (D-09). All-way stops are deferred.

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
