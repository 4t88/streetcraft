# Street Editor Specification

## 1. Coordinate model

Use world/map coordinates independent of viewport pixels. Define grid spacing in world units. Camera state contains translation and zoom. Pointer coordinates must be transformed into world coordinates before editing.

One world unit is one meter, with the y axis pointing down. The grid has minor lines every 10 m and major lines every 100 m; road endpoints snap to grid points (D-15). Zoom ranges from 0.5 to 8 CSS pixels per meter and starts at 2 (D-56). Navigation is defined in D-57: Space + drag and middle-button drag always pan; left-button drag pans only until Phase 04 assigns it to the active tool. Editing input is defined in D-64 (section 4).

Road geometry is exact: endpoints are integer grid indices, and derived crossing points are exact rationals (D-61). The numeric representation, IDs, and graph invariants are specified in `ARCHITECTURE.md` section 4, "Road graph".

## 2. Initial tools

1. Select / inspect
2. Draw road
3. Erase road
4. Pan (also via spacebar + drag, D-17): a navigation mode, not an editing tool. The editing tools are Select, Road, and Erase (D-64).
5. Optional road extension / node connection tool if it improves clarity

Avoid tool overload in the first release. Tools show visible text labels with their keyboard shortcuts, and a help panel lists every shortcut (D-68). What a desktop left drag does in the Select and Road tools is open (OQ-20).

Editing tools are available only in Design mode (D-14). Editing is not available on mobile, which is view-only in v1 (D-20).

## 3. Road graph rules

- Roads are edges connecting nodes.
- Road segments are straight. Endpoints snap to grid points, and a segment may run at any angle between them (D-15). An endpoint placed on a grid point that already holds a node connects to that node.
- Intersections are graph nodes with three or more connected road directions, or explicit junctions where appropriate.
- Crossing roads always connect: where two segments cross, an intersection node is created automatically and both segments are split at it. There are no bridges or non-connecting crossings (D-15). Do not create ambiguous crossings.
- The editor stores the roads as drawn; nodes, edges, crossings, and T-junctions are derived from them deterministically (D-61). A crossing that falls between grid points becomes an exact intersection node at that point; it is never rejected, snapped, or approximated for that reason. A road endpoint that lies on another road's interior splits that road there (a T-junction).
- Placement rules (D-62): roads may not overlap (two roads on the same line share at most one point); every derived edge is at least 10 m long; two roads crossing at a point strictly inside both meet at an acute angle of at least 15°. The angle rule does not apply to bends at a shared endpoint; whether it applies at T-junctions is open (OQ-21). Road endpoints must lie within ±10,000 m on each axis (grid indices −1,000 to +1,000); a placement outside is rejected, never moved to the boundary, and the map shows a subtle boundary of the buildable area (D-71). Clearance between roads that are not connected, which can overlap on screen at their drawn width, is open (OQ-22).
- Road direction and lane count must be represented explicitly: two-way or one-way, with 1–2 lanes per direction (D-15).
- Traffic drives on the right (D-16).
- Deleting a road must clean up orphan nodes or preserve intentional endpoints. Erasing removes the whole road as drawn, never a single derived edge; roads it split are re-derived without those splits (D-65).
- Prevent zero-length edges and invalid self-connections.

## 4. Editing interactions

- Click/tap to place a road start; move pointer to preview; click/tap to commit endpoint. Whether the next road then starts from that endpoint (chained drawing) is open (OQ-20).
- Escape cancels current drawing action.
- Backspace/Delete removes selected object after clear selection feedback.
- Undo/redo for all meaningful editor operations.
- Selection must have a visible outline or handle.
- Tool labels and keyboard shortcuts are visible in the interface and listed in a help panel (D-68). No tooltip widget is used in Phase 04.
- Provide a clear empty-state hint.

### Keyboard editing (D-64)

While the map has focus and an editing tool (Select, Road, or Erase) is active:
- The arrow keys move a visible, grid-aligned editing cursor in 10 m steps.
- Shift + arrow keys pan the map.
- Road tool: Enter starts a road at the cursor; Enter again finishes it there.
- Select tool: Enter selects the road under the cursor. Which road is selected when several pass through the cursor is open (OQ-20).
- Escape cancels an unfinished road.
- Delete or Backspace deletes the selected road (D-65).
- The editing cursor cannot move outside the buildable area (D-71).

Outside editing contexts, including the Pan mode, keyboard navigation is unchanged (D-57): the arrow keys pan.

### Tablet touch (D-64)

A one-finger tap acts as a click for the active tool: in the Road tool it places a road point. A one-finger drag pans; a two-finger pinch zooms. Taps and drags are told apart by movement and time thresholds, which are tunable constants. Mobile stays view-only (D-20).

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

Intersection property (editable from Phase 07, D-67):
- Control policy: priority control or fixed-time signals (D-09). All-way stops are deferred.

Phase 04 derives and may display intersections but exposes no intersection control settings, because they have no behavior until Phase 07.

Road appearance (D-66, D-69): lanes are 3.5 m wide; a two-way road is lanes per direction × 2 × 3.5 m wide and a one-way road its lanes × 3.5 m. Arterial roads have a thicker edge than Local roads. Rendering details are in `DESIGN_SYSTEM.md`.

Only expose properties that actually affect simulation. Avoid decorative settings.

## 6. Validation and feedback

Show clear feedback for:
- Disconnected road
- Invalid connection
- Unsupported geometry
- Road too short
- Placement blocked by constraints

Blocking errors reject the placement or edit and change nothing (D-62): identical endpoints, overlap with an existing road, a derived edge shorter than 10 m, or an interior crossing at less than 15°. An endpoint outside the buildable area (D-71) is also a blocking error, checked before the others; pointer placements outside it show invalid placement feedback. Disconnected roads, separate network components, and dead ends are warnings: they are shown but never block editing.

Validation should be deterministic and unit tested.

## 7. Undo/redo

Use command-based or snapshot-based history with a bounded memory strategy. Each user action should be atomic. Undoing a road placement must restore the exact previous graph state.

Each committed action (adding, erasing, or changing a road) is one step that records the road collection before and after it. Undo and redo restore the exact road collection, and the graph is derived again from it. History holds at most 100 steps (D-63).

## 8. Import/export

Project format must include schema version. Validate all imported IDs, coordinates, references, settings, and graph invariants before applying. Road endpoints that are not integers or lie outside the D-71 range reject the whole import. Never partially mutate the active project on failed import.
