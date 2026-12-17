# Property A photographic panorama concept

The homepage now opens the two-room photographic panorama concept. Drag/touch to look around, scroll/pinch or use buttons to zoom, and choose a room card or a hotspot. Original listing photos are available in a separate comparison dialog.

These are AI-generated panoramic interpretations, NOT captured 360-degree property photographs. Hidden surfaces and connections are inferred. The generated assets are 1774 x 887 pixels (2:1); expect softness when zooming and possible pole/seam distortion. The sphere viewer provides fixed viewpoints with room transitions, not continuous walking.

Generated using the built-in image generation tool from living-15/living-20 and bedroom-22/bedroom-27. Local generated assets: assets/panoramas/living.png and assets/panoramas/bedroom.png. See GENERATION.md for prompts and provenance.

Previous mesh-based prototype remains at walkable-prototype.html. The controls and collision tests described below relate to that archived prototype.

Local first-person reconstruction of two rooms based on listing photographs. Geometry, room connection, exterior scenery and several fixtures are estimates; this is not a measured digital twin.

## Run

From this directory:

```powershell
npm.cmd install
python -m http.server 8080
```

Open `http://localhost:8080`.

The project pins Three.js 0.180.0. It requires WebGL 2 and must run through HTTP because it uses JavaScript modules.

## Controls

- Desktop: Enter/Resume, mouse look, WASD or arrow keys, Escape to pause.
- Guided preview: an 18-second automatic route travels from the living area through the doorway into the bedroom.
- Touch: left joystick for movement, drag the right side of the view to look, and optional turn buttons.
- Original photos opens the ten unchanged listing references for comparison.
- Quality switches between standard shadows and a lower-cost mode.

## Scope and assumptions

- Explorable: Living area, window alcove, connecting threshold and bedroom.
- Simplified: kitchen backdrop, entry door, closet door, window exterior and small fittings.
- Estimated: dimensions, door/window positions, ceiling profile and the direct connection between rooms.
- Procedural floor and wall surfaces approximate the references and are not extracted photogrammetry textures.

## Checks

```powershell
npm.cmd test
npm.cmd run check
```

Browser checks are still required for WebGL rendering, pointer lock, touch controls and responsive layout.
