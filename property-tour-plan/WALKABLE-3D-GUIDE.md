# Property A: walkable 3D virtual tour — complete implementation guide

## 1. The deliverable

Build a real-time first-person 3D home walkthrough with exactly two explorable rooms: Living area and Bedroom. The user must be able to walk across the floor, turn around, approach windows and pass through a doorway between rooms. Movement must change perspective and occlusion naturally. A slideshow, spherical photo viewer, orbit-only scene or image zoomer does not satisfy this task.

This guide supersedes the previous photo-tour instructions. `PHOTO-TOUR-ARCHIVED.md` is obsolete for this build. `tour-data.json` now serves only as the source-photo catalogue for the reference panel. The authoritative 3D configuration is `scene-spec.json`.

The source photographs establish appearance, not measured geometry. Build an **estimated reconstruction based on listing photos**. Walls, openings, placement and dimensions below are fixed implementation estimates to prevent a small model from making inconsistent decisions. They are not survey data. The persistent visitor label is `3D preview · Estimated from photos`. Explain in Help: `Room dimensions and connections are approximate. Compare with the original photos; confirm the layout with the agent.` Do not promise pixel-identical graphics or an exact digital twin.

### Prompt to give the implementing model

> Build the complete walkable 3D tour described in property-tour-plan/IMPLEMENTATION.md using scene-spec.json and the supplied reference photos. Work locally in property-tour-3d/ without changing the portfolio. Use Three.js, first-person movement, collision detection and mobile controls. Match the photographed empty rooms and finishes as closely as practical. Treat every supplied dimension as estimated. Complete the geometry, materials, lighting, controls, photo comparison and acceptance checks; do not substitute a 2D photo tour or stop at a box-room scaffold. Do not deploy. Read the guide once and work through its build phases.

## 2. Evidence and fidelity priorities

All 35 originals were reviewed. Source directory: `D:\3d worlds\property a`. No scan, measured floor plan or video was present. Ten selected JPEGs are supplied unchanged in `assets/`; their original names and hashes are in `image-inventory.json`. Photo 21 equals 24 and 22 equals 23, so duplicates are omitted.

| Reference | What to match |
|---|---|
| living-15.jpeg | Long empty living area, dark brown planks, warm pale walls, white skirting, textured sloping ceiling, bright recessed window alcove |
| living-16.jpeg | Large empty floor, entry door and relationship of window recess to main area |
| living-17.jpeg | Large front window and narrower side window in alcove, white blinds and trim |
| living-18.jpeg | Long wall, slope of ceiling, entrance side and floor reflections |
| living-19.jpeg | White entry door, white kitchen half-wall, reddish cabinetry and dining pendant in background |
| living-20.jpeg | Reverse living view, pale wall proportions and kitchen/dining backdrop |
| living-21.jpeg | Alcove view inward and framed interior opening; useful context but not a measured connectivity map |
| bedroom-22.jpeg | White five-blade fan, blind-covered window, pale walls, open door and dark planks |
| bedroom-26.jpeg | Same bedroom finishes from another angle, bright adjoining opening |
| bedroom-27.jpeg | Reverse bedroom view, inner passage and open closet door |

Priority order: room silhouette and proportions; opening positions; floor/wall/ceiling finishes; lighting direction and brightness; recognisable fixed details; small fittings. Keep rooms unfurnished. Do not add beds, sofas, rugs, plants or staged decorations. Do not invent a wood species, an address, a listing price or a measured room area.

The visible kitchen and closed-door details may be shallow contextual scenery inside the living footprint. Do not make a third explorable room. Closet/bathroom/entry openings may have closed door leaves or shallow blocked recesses where coverage is insufficient. These simplifications must be listed in Help. The direct connection between the two modeled rooms is a demo assumption, not a verified property connection.

## 3. Stack, files and setup

Use vanilla JavaScript ES modules, Three.js and a small local static server. No React, physics engine, backend, AI asset-generation service, Blender dependency or runtime reconstruction. Use local vendored Three.js modules for a self-contained demo. Resolve one stable published Three.js version when implementing, pin that exact version, record it in README and use the matching addon files. Never mix core/addons from different versions. If package access fails, report that dependency problem instead of replacing the tour with photos.

Keep all application dependencies inside `property-tour-3d/`; do not modify the root package.json. A simple setup option is `npm init -y`, then `npm install --save-exact three@<resolved-version>` in that subdirectory. Copy the package's complete `build/` folder to `vendor/three/build/` and `examples/jsm/` to `vendor/three/addons/`. Preserve its license. Copying the complete build folder keeps any internal module imports available. The lockfile records the exact dependency. The runtime uses only the copied modules.

```text
property-tour-3d/
  index.html                  HTML HUD, help/photo dialogs, canvas mount
  styles.css                  Responsive HUD and mobile controls
  main.js                     Boot, renderer, animation lifecycle
  scene-data.js               Exported data converted from scene-spec.json
  build-room.js               Wall openings, ceiling mesh, windows, trim
  materials.js                Deterministic procedural surface generation
  fixtures.js                 Fan, doors, blinds, shallow kitchen backdrop
  movement.js                 First-person inputs and collision resolution
  ui.js                       Buttons, rooms, references, help, quality
  assets/reference/*.jpeg     Ten original images, unchanged
  vendor/three/               Pinned library and license
  README.md                   Start commands, version, assumptions, checks
```

Import map in index.html, before the module entry:

```html
<script type="importmap">
{"imports":{"three":"./vendor/three/build/three.module.js","three/addons/":"./vendor/three/addons/"}}
</script>
<script type="module" src="./main.js"></script>
```

Run through HTTP, not file://. If Python is installed, from `E:\portfolio` run `python -m http.server 8080 --directory property-tour-3d`, then open `http://localhost:8080`. Use an existing suitable static server if Python is unavailable. Build the guide's scene in code; no external GLB file is supplied or required.

## 4. World coordinates and estimated plan

Units are meters for implementation consistency. Y is up, floor is y=0, +X is right on the plan, +Z points toward the window end. These are local coordinates, not compass bearings. Walls are 0.15 thick. All footprints are interior reference extents; center boundary wall boxes on their boundary line except where explicitly described. Use the same definitions for render geometry and collision.

| Area | X range | Z range | Ceiling |
|---|---|---|---|
| Living main | 0 to 4.20 | 0 to 6.20 | Linear slope: 2.55 at z=0, 3.05 at z=6.20 |
| Living window alcove | 0 to 2.40 | 6.20 to 7.60 | Flat 2.55; visible soffit closes gap to higher living ceiling |
| Bedroom | 4.35 to 7.75 | 3.20 to 7.60 | Flat 2.55 |
| Connecting threshold | 4.20 to 4.35 | 4.60 to 5.60 | Clear opening 2.15 high |

The alcove belongs to the Living area. The connecting threshold is not a third room. Keep floor continuous with no step. The lower alcove ceiling plus soffit approximates the photographed change in profile; it is not a measured roof reconstruction.

```text
                 +Z (window end)
  z7.60  +---- alcove ----+       +------ bedroom ------+
         |               |       |                    |
  z6.20  |      open     +---+   |                    |
         |                  |   |                    |
  z5.60  |     living       +---+                    |
         |                  doorway                  |
  z4.60  |                  +---+                    |
  z3.20  |                  |   +--------------------+
         |                  |
  z0.00  +------------------+
         x0    x2.40       x4.20 x4.35              x7.75
```

This diagram illustrates the assumed demo layout only. Do not expose it as an accurate property floor plan.

### Wall builder contract

Represent each wall as an axis-aligned segment with start/end, thickness, endpoint ceiling heights, and an optional rectangular opening interval measured from its first endpoint. Build solid spans left/right of the opening plus a header; windows also have a sill span. No giant wall mesh may remain behind an opening. For sloping wall tops use BufferGeometry vertices with correct normals, rather than leaving triangular gaps above a constant-height box.

Wall segments are supplied in scene-spec.json. Window openings interrupt visible geometry but still have an invisible full-height collision barrier so the camera cannot walk through glass. Doorway openings have neither a floor-level wall nor a collider across the passage. The connecting walls are two jamb boundaries at x=4.20 and x=4.35; their aligned opening intervals must stay clear. Add threshold side surfaces across the 0.15 gap at z=4.60 and 5.60, and a header above y=2.15. No room wall at z=6.20 may block x=0..2.40, where living and alcove join.

### Windows and doors

- Alcove end wall z=7.60: window x=0.25..2.15, sill y=0.75, head y=2.25.
- Alcove left wall x=0: side window z=6.45..7.25, sill 0.75, head 2.25.
- Bedroom end wall z=7.60: window x=5.30..6.60, sill 0.85, head 2.15.
- Room connection: aligned openings z=4.60..5.60 on both right living/left bedroom walls; head 2.15. Decorative casing must not reduce clear passage below 0.80.
- Entry door: closed white modeled panel on living z=0 wall, x=0.35..1.25. Wall remains solid for collision; slightly offset leaf inward to avoid flicker.
- Bedroom closet: closed white door panel on bedroom z=3.20 wall, x=6.45..7.30. This is a scope simplification; the photographed open closet is outside the walkable demo.

Frames are white, approximately 0.06 wide with simple recessed glass. Use pale lightly transparent glazing or a nontransparent subtle tinted panel if transparency sorting creates artifacts. Model blind headrail and thin white slats inside window openings; instanced meshes are preferred. Use a neutral bright sky/green ground background beyond windows, not a fabricated detailed neighborhood. State that exterior scenery is illustrative.

## 5. Scene details and surface recipes

Use MeshStandardMaterial for main surfaces, reusable meshes and shared materials. Do not paste whole room photos onto walls or a cube: that bakes other walls/windows and wrong perspective into the scene. Originals belong in the comparison panel. Procedural textures are intentionally approximate; they must not be described as extracted photogrammetry.

| Surface | Starting color | Roughness | Metalness | Construction |
|---|---|---|---|---|
| Walls | #e6e4db | 0.90 | 0 | Warm off-white, subtle fine bump |
| Ceiling | #eeeeea | 0.95 | 0 | Very fine textured noise, no large plaster blobs |
| Trim/doors | #f2f1ea | 0.70 | 0 | White skirting and casing |
| Floor | varied #38271e to #795238 | 0.42 | 0 | Dark plank pattern, restrained grain and seams |
| Fan | #eeeeea | 0.50 | 0.08 | White motor, stem and five blades |
| Cabinet context | #60331f | 0.55 | 0 | Dark reddish-brown fronts |
| Counter context | #b29b70 | 0.68 | 0 | Fine tan/dark speckle |

All values are art-direction starting points, not measured colors. Tune under final lighting against reference photographs. Avoid strong amber lighting that makes pale walls orange. Avoid mirror-like floors and pitch-black corners.

### Deterministic procedural floor

Generate a 1024x1024 CanvasTexture once using seeded random noise (seed 71084780). Represent a 2.0 x 2.0 meter tile with approximately 0.18-meter-wide boards running along world Z and staggered end joints. Use seeded board tone variation, thin 1-2px seams, many low-contrast long grain streaks and occasional subtle curved grain. Avoid regular checkerboards, giant knots or thick black grid lines. Derive a subtle bump/roughness pattern separately; do not use the same color image as an unscaled height map. Set color texture to SRGBColorSpace; numeric bump/roughness data stays in its data color space. Repeat wrapping both axes.

Use world-space XZ UVs so floor grain continues across living, alcove, threshold and bedroom. Each surface's UV scale is its world size / 2.0; origins share world coordinates rather than restarting per room. Start bumpScale at 0.004, and keep seams restrained. Wall bumpScale about 0.001; ceiling about 0.002. These are tunable estimates. Cap anisotropy to the device-supported value and a modest chosen limit such as 4.

### Fixed architectural objects

- Skirting: 0.09 high, 0.015 thick, following wall spans; omit it across the actual doorway. Window sill and casing are small white boxes.
- Fan: center at (6.05,2.30,5.55), motor cylinder radius 0.12, five slightly tapered blades extending total radius around 0.55. Five blades are essential. Leave stationary initially, as seen in references; no animation required.
- Dining pendant: small white shade at (3.25,2.25,1.70), thin stem to ceiling. No dining furniture.
- Kitchen context: shallow nonwalkable cabinet/counter assembly along x=2.25..4.00, z=0.15..0.75; overall height 2.20, lower counter 0.92, white short return/half-wall at z=0.85 where suitable. It is an approximate backdrop, not a third room. Include a collider for each floor-level solid volume. Keep the entrance and spawn clear. Reference photos 19/20 guide colors, not an asserted plan.
- Add a few unobtrusive outlet plates on lower walls using tiny boxes; no excessive micro-detail before main proportions are correct.

## 6. Camera and movement

PerspectiveCamera: vertical FOV 65 degrees, near 0.05, far 60. Start at (1.70,1.62,1.80), facing +Z toward alcove. Use y=1.62 fixed eye height; no gravity, jumping, stairs or crouching in this flat-floor demo. Player radius 0.22. Normal walking speed 1.40 meters/second, no sprint. Disable head bob, camera roll and automatic tours.

Desktop: click `Enter tour` to request pointer lock. Mouse looks around; W/S or Up/Down move forward/back, A/D strafe. Escape releases pointer lock and displays the controls panel. Use PointerLockControls for camera orientation, not its movement helpers if those bypass your collision solver. Project camera forward onto XZ and normalize; compute right vector from the horizontal forward direction. Clamp pitch to avoid flipping. Horizontal travel must remain independent of looking up/down.

If pointer lock is unavailable/denied, show drag-to-look with keyboard movement while the canvas is focused. Do not automatically retry permission. On-screen movement buttons must also work on desktop, providing an alternative to pointer lock.

Mobile: a bottom-left virtual stick controls forward/strafe; drag on the right half of the canvas to look. Track independent pointer IDs, handle capture and cancellation, and let joystick/look work simultaneously. Put the stick above safe-area insets and keep UI hit areas at least 44px. A persistent Pause button releases inputs. Do not allow touches on Help, photos or room controls to rotate the camera. Provide Left/Right turn buttons for an accessible alternative to dragging.

Clear all held keys/sticks on blur, visibilitychange, pointer unlock, dialog opening and pause. Only handle navigation keys when the tour is active and focus is not in a form/dialog. Normalize combined keyboard/joystick input so diagonals do not move faster. Both mechanisms go through the same collision solver.

## 7. Collision and traversable space

No physics package is needed. Keep a 2D player circle on XZ, solid wall/fixture AABBs, and a union of allowed floor rectangles. Do not clamp the player separately to each room rectangle: that traps them at the doorway.

Algorithm:

1. Compute time delta using requestAnimationFrame timestamps and cap it at 0.05 seconds.
2. Convert normalized input into world displacement using speed * dt. Subdivide displacement so each substep is at most 0.05 meters.
3. Test X movement first, then Z movement, allowing wall sliding. A candidate is valid only if inside the union of floor rectangles and its radius does not overlap a solid collider.
4. Circle/AABB collision: nearestX=clamp(playerX,minX,maxX), nearestZ likewise; reject if squared distance is less than radius squared. Add a small numeric tolerance to avoid jitter.
5. Doors: construct only jamb colliders on each side of the opening. Window walls remain fully collidable. Context cabinets and closed door leaves block movement.
6. At each outer floor boundary use its wall collider; the floor-union check is an additional safeguard. At shared open edges, do not add invisible rectangle-edge colliders.
7. Keep last safe position. If geometry changes invalidate current position, reset to the validated spawn, never teleport through a wall as a normal movement strategy.

The 1.0-meter estimated doorway allows the 0.44-meter-diameter player to pass. Verify both directions and both doorway corners. Test room transitions by physically walking, not just using room buttons.

Room buttons are optional convenience teleports to safe presets; label them `Go to Living area` and `Go to Bedroom`. They reset velocity/inputs and use a short fade or immediate change with reduced motion. They do not replace the walkable doorway. Determine current room from the footprint; retain the previous room while in the short threshold to avoid flicker.

## 8. Lighting, rendering and quality

Use WebGLRenderer with antialiasing, sRGB output and ACESFilmicToneMapping; start exposure at 1.0. Enable shadow maps for one soft directional daylight source only. Use hemisphere fill to avoid black interiors. Place the daylight source outside the window end, around (-2,7,12), aiming at (3,0,4). Place weaker nonshadow fill near each room's window if needed. Tune intensity visually; a high light intensity cannot compensate for wrong wall colors.

Walls with openings should allow window light through actual geometry. Blinds must not create extreme striping or excessive draw calls. Enable castShadow on structural meshes and receiveShadow on floors/walls. Keep shadow camera bounds around both rooms and use a small bias only if acne is observed. Do not introduce dramatic sunbeams, bloom or cinematic depth of field; buyers need a clear interior view.

Quality presets: Standard uses pixel ratio min(devicePixelRatio,1.5), one 1024 shadow map and no postprocessing. Low uses pixel ratio 1 and disables shadows while retaining fill light. Share fixture geometries, instance repeated slats, and build procedural textures once. Targets: under 150k rendered triangles and roughly 150 draw calls for this small scene. These are budgets to measure, not preclaimed performance. Aim for smooth mobile interaction; report actual measured results on available hardware.

Handle resize by updating renderer size and camera aspect. Avoid rendering a 0x0 canvas. Pause movement when hidden; render loop may pause entirely. On WebGL initialization failure or context loss, show a clear error with Retry and access to original photos, without claiming the 3D tour is working.

## 9. Interface and photo comparison

The 3D canvas fills the page. A compact top bar shows `Property A`, current room, estimate label, Original photos, Help and quality selector. Bottom hints show `WASD to walk · Mouse to look · Esc to pause`. On touch devices substitute the relevant touch instructions. Do not overlay a full-screen photograph as the default experience.

Original photos opens a dialog showing the selected room's photographs with contain sizing, previous/next and captions from tour-data.json. Preserve originals and watermarks. Pause movement and release pointer lock while open; explicitly click Resume to re-enter pointer lock afterward. Closing a dialog must never accidentally lock the pointer without a user action. Restore focus to its trigger.

Provide Reset position. Living preset: (1.70,1.62,1.80), facing +Z. Bedroom preset: (6.00,1.62,4.10), facing +Z. Verify neither preset intersects walls, cabinetry or doorway. The HUD uses simple dark translucent panels, white text and a muted green accent. Ensure readable labels, visible keyboard focus, large mobile hit targets and no horizontal page overflow.

No listing form, fake contact information, login, payment, unexplained measurement overlay or unrelated property gallery. A property floor plan is not available; omit a minimap from this version rather than presenting the estimated layout as fact.

## 10. Implementation order and completion gates

1. Scaffold the isolated project, pin/vendor Three.js, load a cube and renderer through the local server. Verify actual WebGL support before spending time on details.
2. Convert scene-spec.json into scene-data.js. Build floors, boundary walls, sloping ceiling, alcove soffit and doorway from the shared data. Verify no holes or overlapping blocking walls.
3. Implement player movement and collisions immediately. Walk from living to bedroom and back; test outer boundaries and window barriers. Do not decorate until the passage works.
4. Add window frames, blinds, trim, closed doors, fan and shallow kitchen/dining context. Add matching fixture colliders.
5. Add seeded floor/wall/ceiling materials and lighting. Compare against the key original photos. Tune major geometry before tiny texture details.
6. Add HUD, photo comparison, mobile movement/look, fallback controls, quality selector and lifecycle/error handling.
7. Run functional and visual checks below, fix failures, and record remaining differences. Do not describe an untested scaffold as a finished tour.

Keep source modules small and data-driven. Use one renderer/scene/camera and one render loop. Separate draw geometry from collider data but generate both from shared wall definitions. Do not spread magic dimension numbers through event handlers.

## 11. Visual calibration procedure

Compare living-15, living-20, bedroom-22 and bedroom-27 first. Set debug camera positions manually to approximately match each source view, then save those poses in a developer-only preset list. Exact source camera pose/FOV is unknown; do not use camera distortion to hide geometric mistakes. Start calibration with FOV between 55 and 75, never extreme fisheye.

For each pose compare: wall/window silhouette, doorway placement, floor grain scale, relative wall/ceiling brightness, ceiling fan size, trim thickness and visual emptiness. Capture a screenshot of the render beside the reference if browser tooling is available. Iterate geometry, then light, then material values. Do not remove the estimate label to make a reconstruction look verified.

Known compromises: inferred room dimensions; assumed inter-room connection; simplified window/door placement; procedural floor rather than exact grain; illustrative exterior; shallow kitchen context; blocked out-of-scope doors. List these in README and make the general approximation clear in Help. Photorealistic equivalence is not guaranteed by following a code guide, especially without measured geometry and texture capture.

## 12. Acceptance checks

| Check | Required result |
|---|---|
| Actual 3D | Move sideways near a door: foreground trim shifts relative to the distant wall, proving depth/parallax |
| Continuous walking | Walk from living into bedroom and back without loading a photo or using teleport |
| Full look | Turn 360 degrees inside each room; no missing wall/ceiling surfaces or panorama seams |
| Collision | Cannot walk through walls, windows, closed doors, counter or room boundaries |
| Doorway | Pass both directions, including near jambs; no invisible wall or trapping |
| Frame timing | Held movement speed stays consistent at different frame rates; returning to tab does not jump position |
| Camera | Eye height stays fixed; no fly-through, roll, bob or upside-down look |
| Inputs | WASD, fallback drag, mobile stick + simultaneous look and pause all work |
| Input release | Escape, blur, dialog opening and touch cancellation stop movement |
| References | Ten unchanged photos accessible; closing comparison restores controls without unintended pointer lock |
| Source likeness | Pale empty rooms, dark varied plank floor, white trim/blinds, alcove and five-blade fan clearly present |
| Truthful scope | Exactly two explorable rooms; estimate label visible; no claimed verified floor plan |
| Device layout | Desktop 1440x900 and mobile 390x844 controls fit and remain usable |
| Rendering failure | WebGL failure produces readable recovery UI, not a blank canvas |
| Performance | Record draw calls/triangles and available-device frame rate; Low preset works |
| Runtime assets | No missing library imports, textures or photos; no runtime external service required after vendoring |

Add meaningful automated tests for collision math if the environment supports them: free space passes, wall collision fails, diagonal corner movement cannot tunnel, both doorway crossings pass, window crossing fails, both spawns are valid. Use a simple Node test for pure movement math; do not install a test framework. Browser tests remain necessary for actual controls/rendering. Report which checks ran and which did not.

## 13. Better accuracy later

Keep estimates in scene data so measured dimensions can replace them. The most useful next inputs are a rough measured floor plan, wall lengths, ceiling heights, window/door dimensions, and a slow overlapping walkthrough showing connections. A scan or a carefully captured reconstruction dataset could support a different asset pipeline later. Do not promise that a handful of listing images automatically yields a complete watertight photogrammetry mesh or collision-ready Gaussian splat scene.

## 14. Technical references and final handoff

Implementation API references checked while preparing this guide:

- [Three.js WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer): rendering, output configuration and renderer statistics. Current renderer documentation specifies WebGL 2.
- [Three.js PointerLockControls](https://threejs.org/docs/pages/PointerLockControls.html): first-person pointer-lock orientation and lock/unlock events. Collision logic remains application work.
- [Three.js color management](https://threejs.org/manual/pages/color-management.html): distinguish color texture encoding from numeric texture data.

Final implementation report must give the local preview command, exact dependency version, completed features, tested devices/checks, remaining visual differences, and estimated geometry notice. Publishing is outside this local handoff. This guide and scene specification are preparation artifacts; a runnable tour still has to be implemented.
