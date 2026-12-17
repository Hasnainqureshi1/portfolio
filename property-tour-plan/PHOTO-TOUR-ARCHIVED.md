# Property A: complete two-room tour implementation guide

This is the build handoff, not a completed website. The first sections define the product; the numbered implementation manual below defines how to build and verify it. All code excerpts are implementation contracts or starting points, not a claim that a runnable app has already been delivered.

## Start here (prompt for the implementing model)

Implement this specification in `property-tour/` using plain HTML, CSS and JavaScript. Read this file and `tour-data.json` only; inspect the selected photos when checking appearance. Copy the supplied `assets/` into the app. Build the complete working tour, then run the acceptance checks below. Do not change the existing portfolio homepage. No framework, package installation, backend, AI generation, external assets or deployment is needed. Do not research model names or reconstruct the rooms. Use the actual photographs as the visual surface. Report files changed and checks actually performed.

## Product and accuracy contract

Create an immersive **interactive photo tour** of exactly two spaces: Living area and Bedroom. Buyers switch viewpoints, zoom, drag the enlarged image, inspect visible details and switch rooms. Keep the photographs' colors, proportions, fixtures, finishes and watermarks intact. This preserves the photographed appearance much more accurately than creating approximate 3D furniture and walls.

This is not a continuous walkable 3D model or a 360-degree panorama. Do not put these ordinary photos on a sphere/cube, stitch unrelated angles, synthesize missing views, animate a camera through walls, add furnishings or infer measurements. Photographs cannot establish exact geometry, full coverage or unseen surfaces. Show a small persistent label: `Photo tour · 2 rooms`. Help text: `Choose a view. Zoom to inspect details. Drag when zoomed.` No invented address, price, room dimensions, agent identity or booking link.

## Reviewed evidence

Source: `D:\3d worlds\property a`. Reviewed all 35 JPEGs in three contact sheets, and inspected key room views individually. No video or floor plan was present. Photo 0 means `71084780_photo_001.jpeg`; Photo N means `71084780_photo_001 (N).jpeg`. Most images are approximately 1024×768; photos 10 and 11 are only 596×446. SHA-256 confirms 21=24 and 22=23. Full filenames, dimensions and hashes are in `image-inventory.json`; no need to read it during implementation.

| Photos | Visible subject | Use |
|---|---|---|
| 0, 1, 2, 3, 8, 14, 25, 28, 33 | Building exteriors and aerial surroundings | Exclude |
| 4, 10, 11 | Kitchen counters/appliances | Exclude as independent room |
| 5, 9 | Entry looking into living area/kitchen | Reviewed; redundant, exclude |
| 6, 7 | Exterior entry corridor/door | Exclude |
| 12, 13 | Dining area and kitchen connection | Reviewed; exclude to keep tour focused |
| 15–21 | Living area, entry, window alcove and reverse views | Include all seven |
| 22, 26, 27 | Bedroom from three viewpoints | Include all three |
| 23, 24 | Exact duplicates of 22, 21 | Exclude |
| 29, 31 | Bathroom | Exclude |
| 30 | Dining/kitchen and bathroom doorway | Exclude |
| 32 | Walk-in closet | Exclude |
| 34 | Community pool | Exclude |

The window alcove is grouped into the living area, not counted as a third room. The kitchen remains visible naturally in some living-area photographs, but has no separate tour destination. Bedroom grouping is supported by matching fan, flooring, windows and doorways; measured layout is unknown. Room switching is editorial navigation, not a claim about a measured floor plan.

## Appearance to preserve

Living area: empty interior; dark brown varied-grain plank flooring with reflections; pale warm walls; white baseboards; light textured sloping ceiling; recessed bright window alcove with white horizontal blinds. Reverse views show the white entrance door, white kitchen half-wall, speckled tan counter, dark reddish cabinets, dark appliances, amber kitchen pendant and white dining pendant. Keep the room empty and preserve daylight exposure differences between photos.

Bedroom: same dark varied-grain floor; pale walls and white trim; textured ceiling with a white five-blade ceiling fan; rectangular window with white blinds; open white doors. Photo 22 looks toward the window and opening into the brighter alcove. Photo 26 shows another angle toward that opening. Photo 27 looks toward an inner passage and open closet. Do not label the closet or bathroom as additional rooms in this demo.

## Files and data

Deliver `property-tour/index.html`, `styles.css`, `tour-data.js`, `app.js`, and `assets/*.jpeg`. Convert the supplied JSON to `window.TOUR_DATA = {...};` in `tour-data.js`, loaded before `app.js` with defer. Use ordinary scripts, no fetch or ES modules, so the page works both by opening the HTML file and via a static server. Preserve the manifest IDs and relative image paths. All ten selected images are already copied, unchanged, into this brief's `assets/` directory.

State: `{ roomId, viewId, zoom: 1, panX: 0, panY: 0, detailsOpen: false }`. Keep `lastViewByRoom` in memory. Default is living/living-15. Room buttons restore the last view used in that room; first bedroom visit opens bedroom-22. Previous/Next view buttons wrap within the active room. View order is the manifest order, not a measured walking path. Reset zoom and pan on every view change. Update image, title, room, counter, thumbnail selection and detail text together after the next image loads; guard against stale loads after fast clicks.

## Layout: implement these choices directly

- Use a full-height page (`100dvh`, `100vh` fallback), background `#101412`, text `#f5f4ee`, muted text `#b8c0ba`, accent `#d6e7bf`. System sans-serif; no external fonts. The photography supplies the visual character.
- Desktop: 64px header, flexible image stage, 112px bottom thumbnail tray. Header: `Property A`, small photo-tour label, two room buttons, Help and Fullscreen. Bottom tray: active room name, current view caption/count, scrollable thumbnails. Keep controls outside the photograph where possible.
- Fit the entire photo inside the stage initially, centered with its native aspect ratio. Use a dark letterbox, never stretch or crop the default view. A 4:3 photograph cannot fill a wide monitor without loss; prioritize faithful framing. Do not add filters, image gradients, fake depth/parallax or color overlays.
- Place Previous/Next buttons at the stage's left/right edges; bottom-right controls are minus, `100%`, plus and Reset. Buttons have 44px minimum targets, rounded 10px corners and an opaque dark surface. Accent indicates selected room/view. Show visible keyboard focus.
- At widths under 700px: wrap header into two rows, full-width two-button room selector, compact 88px thumbnail tray, horizontally scrollable thumbnails, no page-level horizontal overflow. Keep photo fully visible even if letterboxed. Respect safe-area insets.
- Thumbnails: 80×60px desktop, 64×48px mobile, `object-fit: cover` allowed ONLY here. Give each a meaningful accessible label and selected state. Scroll selected thumbnail into view.

## Interaction details

1. Zoom buttons change scale in 0.25 steps from 1 to 2. At 1, show 100%. This is digital magnification; source resolution is limited. Clamp pan after zoom and resizing. Reset returns scale 1 and centered image. No automatic zoom animation or autoplay.
2. Compute base image size with `s = min(stageWidth/naturalWidth, stageHeight/naturalHeight)`, `w = naturalWidth*s`, `h = naturalHeight*s`. Center an image wrapper of size w×h in the stage. Apply translate(panX,panY) and scale(zoom), transform-origin center. Pan limits are ±max(0,(w*zoom-stageWidth)/2) and the analogous height expression. Avoid empty space beyond necessary letterboxing.
3. Drag with pointer events and pointer capture when zoom >1; handle pointercancel. Leave touch scrolling available on controls/tray. Buttons supply mobile zoom; pinch is optional and not required. Do not hijack the page's wheel scroll.
4. Left/Right keys navigate views when focus is in the viewer and not in an input/dialog. +/− zoom, 0 resets. All controls must also work through Tab and Enter/Space. Announce the changed room/view using a polite live region.
5. Provide an `About this view` expandable panel using the manifest observation text. Use plain text insertion (`textContent`). No unverified dimensions or feature claims.
6. Fullscreen toggles the tour container only if supported; update its label on fullscreenchange. Hide the control when unsupported and handle rejected requests without a crash. Escape closes Help; native Escape may exit fullscreen.
7. Help uses a native dialog with Close, initial focus, and focus return to its trigger. Explain photo navigation and digital zoom. Respect prefers-reduced-motion. View transitions may use a short 150ms opacity fade; no camera-flight effects.
8. No floor plan or doorway travel hotspots in v1: there is no measured plan and some openings lead outside the two-room scope. The two room buttons and named viewpoint thumbnails provide reliable navigation without inventing connections.
9. On image-load failure keep navigation usable, show `This view could not load` and Retry. Do not replace failures with unrelated photos. Preload the next view and the other room's default after the current image loads. Do not preload the whole portfolio.

## Implementation order and token budget discipline

1. Copy the ten supplied assets; create the four code files and data script.
2. Build responsive shell and working data-driven room/view navigation.
3. Implement fit/zoom/pan, details, help, keyboard and fullscreen.
4. Check the following list and fix actual failures. No dependency exploration, new visual design exercise, 3D research or re-analysis of all 35 photos. The selected photographs and this brief are the source of truth.

## Acceptance checks

- Exactly two room choices; seven living and three bedroom views. No duplicates, bathroom route, pool route or kitchen route.
- Every manifest source exists and decodes; default photograph is photo 15. Next/Previous wrap correctly and switching rooms remembers the selected view.
- Compare default framing with original images: all four photo edges visible at 100%, undistorted, same colors, no added objects. Thumbnail cropping does not affect main image framing.
- Zoom limits, reset, drag clamping, pointer cancellation and resize at zoom work. Switching views clears pan/zoom. Fast repeated navigation never installs a stale image.
- At 1440×900 and 390×844, all controls remain reachable, room labels readable, thumbnail scrolling works, and no page-level horizontal scrollbar appears.
- Keyboard-only navigation, focus indication, Help close/focus return, fullscreen failure handling and reduced-motion behavior work.
- Temporarily simulate a missing image and confirm Retry/navigation remain usable. Restore the valid path afterward.
- Verify static-server and direct-file loading, no console errors, no external runtime requests. Report any browser checks that could not be performed rather than claiming they passed.

## Future scope (do not implement now)

Normal walkthrough footage can later be linked to rooms. True walkable reconstruction needs substantially more overlapping capture and geometry validation; this brief does not promise it. Keep the original photos available as the visual reference for any future reconstruction.

---

## 1. How to use this guide with a smaller model

Use the same model session for the whole implementation. Give it this file and `tour-data.json`; it does not need the portfolio source, all original photographs, or the full inventory. The ten selected JPEGs must be accessible as files. Model size alone does not guarantee matching results: keeping the source photography and following these fixed decisions provides the consistency.

Paste this instruction:

> Build the app specified in property-tour-plan/IMPLEMENTATION.md. Use property-tour-plan/tour-data.json and its assets directory. Implement locally in property-tour/, preserving the existing website. Read the full guide once, then build in the numbered phases. Use original images, not generated graphics or reconstructed geometry. Finish all controls and error handling. Perform the acceptance checks you can run and report any untested checks. Do not deploy. Do not stop after scaffolding or a static mockup.

If context becomes limited, save a short progress note listing completed files, failing checks and remaining work. Resume from that note and the relevant numbered sections. Do not repeatedly paste the photographs as base64, reread the complete repository or regenerate the manifest. The contact sheets are review references, not runtime assets.

### Exact scope boundary

The user's broader idea is entering a home and viewing its rooms interactively. This version delivers movement between photographed viewpoints with authentic appearance. It does not deliver arbitrary camera movement. A smaller model must not silently substitute a generic Three.js room and call it an accurate reproduction. If continuous 3D movement becomes mandatory, treat it as a new reconstruction project with explicit approximation limits and additional capture requirements.

## 2. Package map and reproducible setup

Run from `E:\portfolio`. All generated application files stay inside its new `property-tour` directory. Do not write into the original directory on drive D, and do not modify the root `index.html`, existing service pages, sitemap, package files or shared styles.

```text
property-tour-plan/          Reviewed handoff; keep as reference
  IMPLEMENTATION.md         This guide
  tour-data.json            Authoritative view order and captions
  image-inventory.json      All 35 original filenames, sizes and hashes
  contact-sheet-1.jpg       Photo IDs 0-11
  contact-sheet-2.jpg       Photo IDs 12-23
  contact-sheet-3.jpg       Photo IDs 24-34
  assets/                   Ten unchanged JPEG copies

property-tour/              Output app to create
  index.html
  styles.css
  tour-data.js
  app.js
  assets/                   Same ten unchanged JPEGs
```

PowerShell setup (reusable; inspect existing output before overwriting any user edits):

```powershell
New-Item -ItemType Directory -Path .\property-tour\assets -Force | Out-Null
Copy-Item -Path .\property-tour-plan\assets\*.jpeg -Destination .\property-tour\assets
$tourJson = Get-Content .\property-tour-plan\tour-data.json -Raw -Encoding UTF8
Set-Content .\property-tour\tour-data.js -Encoding UTF8 -Value ('window.TOUR_DATA = ' + $tourJson + ';')
```

Use UTF-8 for all generated files, `<meta charset="utf-8">` in HTML, and relative URLs such as `./styles.css` and `assets/living-15.jpeg`. Avoid absolute drive paths in browser code. Do not recompress these already-small images for this demo. Browser decode and natural dimensions, not filename extensions alone, determine successful image loading.

## 3. Detailed photographic reference and view selection

Photo IDs identify originals; runtime names identify copied assets. Do not alter camera perspective or try to make exposure identical across photographs.

| Runtime asset | Dimensions | Main composition and fidelity check |
|---|---|---|
| living-15.jpeg | 1024 x 768 | Initial view: left foreground interior opening, long pale wall, bright recessed windows ahead, dark floor across foreground. Preserve ceiling slope and wide-angle perspective. |
| living-16.jpeg | 1024 x 768 | Window area on the left, broad empty floor, entrance door to the right. Keep the asymmetric wall arrangement. |
| living-17.jpeg | 1024 x 768 | Close view of window alcove: broad blind-covered window on left, narrower side window on right. Keep outdoor view and bright highlights unchanged. |
| living-18.jpeg | 1024 x 768 | Entry door at left, long central wall and alcove at right. Preserve the floor reflections and ceiling profile. |
| living-19.jpeg | 1024 x 768 | Reverse-facing entry/dining view: entrance at left, kitchen half-wall in middle, white hanging dining light above. Kitchen remains background context. |
| living-20.jpeg | 1015 x 768 | Wide reverse living view: large pale wall to left, half-wall and cabinetry ahead, pendant at right. Honor its slightly different aspect ratio. |
| living-21.jpeg | 1024 x 768 | Alcove view inward: blind-covered window at left; kitchen in distance; large framed interior opening at right. Do not turn this opening into an assumed floor-plan connection. |
| bedroom-22.jpeg | 1018 x 768 | Bedroom default: white fan above, window left, bright opening near center, open white door right. Honor its slightly different aspect ratio. |
| bedroom-26.jpeg | 1024 x 768 | Alternative bedroom angle: open door left, window ahead, broad opening into brighter area right. Preserve empty walls and floor grain. |
| bedroom-27.jpeg | 1024 x 768 | Bedroom reverse view: passage at left, open closet near center, broad blank wall at right. Show it as another bedroom viewpoint. |

Evidence confidence: the photographed finishes and visible objects are directly observed; room grouping is a visual interpretation; exact room dimensions, camera positions, compass directions and a scaled floor plan are unknown. Do not describe the floor as a specific wood species or assert construction materials solely from its appearance. Do not call this the primary bedroom without confirmation.

## 4. Buyer journey and exact interface copy

1. Opening the HTML immediately shows the header and a loading state for living-15; no splash screen or registration.
2. Once loaded, buyer sees `Living area`, `Toward the window alcove`, `View 1 of 7`, and the seven thumbnails.
3. Buyer clicks a thumbnail or `Next view`; the main photograph and all associated labels update together.
4. Buyer clicks `Bedroom`; first visit shows bedroom-22 and `View 1 of 3`. Returning to Living area restores its last successfully displayed view.
5. Buyer clicks `Zoom in`, drags the image if enlarged, then clicks `Reset view` to see the entire photograph.
6. Buyer can open `About this view`, `Help`, or fullscreen at any point after loading. Room and view controls remain usable on image errors.

Use these accessible names: `Previous view`, `Next view`, `Zoom out`, `Zoom in`, `Reset view`, `Enter fullscreen`, `Exit fullscreen`, `Help`, `Close help`, and `Retry image`. Visible zoom output is `100%` through `200%`. Room selectors say `Living area` and `Bedroom`. Do not use a misleading `Walk forward` label for changing unrelated viewpoints.

Help text:

> Explore two rooms through their original photographs. Choose a room, then use the thumbnails or Previous/Next view buttons. Zoom in to inspect details and drag the enlarged photo. Reset restores the full image. These are recorded viewpoints, not a continuous 360-degree or 3D scan. When the viewer has keyboard focus, use Left/Right for views, + or - for zoom, and 0 to reset.

## 5. DOM structure and styling contract

Use semantic HTML and real buttons. Set document title to `Property A | Two-room photo tour`. A simple DOM contract prevents missing or mismatched query selectors:

| ID | Element/purpose |
|---|---|
| tour | Main application container and fullscreen target |
| room-nav | Navigation containing two ordinary buttons with aria-pressed |
| stage | Focusable image viewport with accessible label, position relative, overflow hidden |
| photo-layer | Absolutely positioned image wrapper, transformed for zoom/pan |
| main-photo | Actual img, draggable=false, width/height 100%, display block |
| load-status | Loading/error status overlay within stage |
| retry-image | Button shown only on loading failure |
| previous-view / next-view | View navigation buttons |
| zoom-out / zoom-in / reset-view | Zoom controls |
| zoom-value | Text output for zoom percentage |
| view-caption / view-count | Active view title and count |
| thumbnails | Horizontally scrolling list of thumbnail buttons |
| view-details | Native details element with summary and description paragraph |
| help-dialog | Native dialog containing help text and close button |
| announcement | Visually hidden polite live region |

Use ordinary room buttons rather than ARIA tabs unless implementing the full tab keyboard pattern. A selected thumbnail uses `aria-current="true"`; inactive thumbnails omit it. Label each thumbnail button `Show [view label]`, with an empty alt on its nested image to avoid duplicate speech.

Suggested CSS foundation:

```css
:root {
  color-scheme: dark;
  --bg: #101412;
  --surface: #1c2420;
  --text: #f5f4ee;
  --muted: #b8c0ba;
  --accent: #d6e7bf;
  --line: #465049;
}
* { box-sizing: border-box; }
html, body { margin: 0; }
body { background: var(--bg); color: var(--text); font: 16px/1.4 system-ui, sans-serif; }
#tour { height: 100vh; height: 100dvh; display: grid; grid-template-rows: auto minmax(0, 1fr) auto; }
#stage { position: relative; min-width: 0; min-height: 0; overflow: hidden; }
#photo-layer { position: absolute; transform-origin: center; }
#main-photo { display: block; width: 100%; height: 100%; user-select: none; }
button { min-width: 44px; min-height: 44px; font: inherit; cursor: pointer; }
button:disabled { cursor: default; opacity: .45; }
:focus-visible { outline: 3px solid var(--accent); outline-offset: 3px; }
#thumbnails { display: flex; gap: 8px; overflow-x: auto; min-width: 0; }
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }
}
```

Add actual header, tray, button and dialog styling around this foundation. Desktop header/tray target heights are 64/112px; allow them to grow for text enlargement rather than cutting off controls. Mobile targets are approximate, not fixed clipping limits. At very short viewport heights, allow document vertical scrolling instead of making the viewer unusably small. Do not use `overflow:hidden` on body as a substitute for responsive layout.

Keep the details panel out of the viewport's geometry calculation: position it above the tray with a bounded height and its own scrolling, or let its expansion resize the stage through the grid. Use ResizeObserver to recalculate fitting after any size change.

## 6. Data validation, state and function responsibilities

On startup check that data contains exactly the expected rooms, unique view IDs, and valid defaults belonging to their room. Each view needs a nonempty `src`, `label`, `alt`, and `description`. If validation fails, render a readable setup error instead of continuing into undefined state. Do not create fallback rooms from unrelated portfolio assets.

Recommended state:

```js
const state = {
  roomId: null,
  viewId: null,
  zoom: 1,
  panX: 0,
  panY: 0,
  requestId: 0,
  pending: null,
  loading: false,
  failedTarget: null,
  lastViewByRoom: {},
  drag: null,
  baseWidth: 0,
  baseHeight: 0
};
```

| Function | Single responsibility |
|---|---|
| validateData(data) | Validate room/view IDs, required fields and defaults |
| getRoom(id), getView(roomId, viewId) | Resolve data without guessing |
| selectRoom(id) | Request remembered/default view for that room |
| changeView(delta) | Request adjacent view with modulo wrap |
| requestView(roomId, viewId) | Load candidate and commit newest successful request |
| renderSelection() | Update captions, active buttons, details and live announcement |
| renderThumbnails(room) | Create thumbnail buttons on committed room change |
| fitImage() | Calculate base image rectangle from natural dimensions and stage size |
| setZoom(value), resetView() | Set zoom, clamp pan and render transform |
| clampPan(), applyTransform() | Bound and apply pan/zoom |
| onPointerDown/Move/End | Manage a single captured pointer |
| preloadNearby() | Warm only neighboring/default image resources |
| showHelp(), toggleFullscreen() | Optional UI with graceful browser capability handling |

Do not rebuild the whole interface on every pointermove. Change only the image wrapper transform. Register persistent control listeners once. Use event delegation for thumbnail clicks if replacing their list.

## 7. Safe image loading and rapid navigation

Keep committed state separate from requested state. The old photograph and its labels remain matched during loading. Show a loading indicator with `aria-busy="true"` on the stage. Disable photo manipulation while loading; keep room/view navigation enabled.

Algorithm for requestView:

1. Resolve the target view. Increment requestId and capture that number locally. Set pending to the target and clear the previous error.
2. Create a candidate `Image`, attach load/error handlers before assigning its src, and assign its alt/draggable attributes. Start a 15-second load timeout.
3. On load, reject zero natural dimensions. If supported, attempt decode before commit; a decode failure may fall back to a successfully loaded image with valid dimensions. Clear the timeout.
4. If the request number is no longer current, return without changing DOM, loading indicators or state.
5. Replace the main image with the loaded candidate, preserving its ID. Commit roomId/viewId and lastViewByRoom. Clear pending/error/loading, reset zoom/pan, render selection and call fitImage.
6. Announce `[room name], [view label], view N of M`. Preload nearby resources after commit.
7. On load error/timeout, act only if this is still the newest request. Keep the last successful image/captions if available, clear the loading state, record failedTarget and show the error with Retry. Initial-load errors have no photograph and must still show usable room navigation.

For Next/Previous during loading, calculate from `pending` if present, otherwise the committed view, otherwise the default. This makes three quick Next clicks request three successive views instead of the same next image repeatedly. Retry requests failedTarget through the same loading function. Timed-out and superseded callbacks must never commit later; invalidate their request token or maintain a settled flag. Remember room views only after success.

Browser caches may satisfy images immediately; always attach listeners first. Keep preloading silent: its failure does not replace the main viewer or display an error. Do not use a shared mutable image loader for concurrent requests.

## 8. Image fitting, zoom and dragging precisely

Read `stage.clientWidth` and `stage.clientHeight`; the stage itself should have no padding. Using the loaded image's naturalWidth/naturalHeight, calculate the base fit from the earlier formula. Set photo-layer's width/height to the resulting pixel dimensions and its left/top to `(stageWidth-baseWidth)/2` and `(stageHeight-baseHeight)/2`. Then apply:

```js
layer.style.transform = `translate(${state.panX}px, ${state.panY}px) scale(${state.zoom})`;
```

This transform order keeps pan offsets in screen pixels. Avoid also applying `translate(-50%, -50%)` because left/top already centers the wrapper. At zoom 1, both pan bounds are zero. At larger zoom, one axis may remain letterboxed and still have zero allowable pan; that is correct.

Example geometry for a 1024 x 768 source in a 1440 x 724 stage: base size is approximately 965.33 x 724. At 2x zoom, horizontal limit is about 245.33px and vertical limit is 362px. These are calculations, not fixed app constants. Use actual dimensions for every view, especially photos 20 and 22.

Pointer behavior:

- Begin drag only for the primary pointer and primary mouse button, zoom above 1, no load pending, and pointer target inside the image region rather than a control.
- Save pointerId, pointer start coordinates and starting pan. Capture the pointer on the viewport. A second touch must not overwrite the active drag.
- On movement compute pan from starting pan plus client-coordinate delta, clamp and apply. Cursor is grab when eligible and grabbing while dragging.
- On pointerup, pointercancel or lostpointercapture, clear drag. Release capture if still held. Cancel drag before loading another view or resetting.
- Set touch-action:none on the image interaction surface only while zoomed. Leave thumbnails and buttons usable. Native browser page zoom need not be disabled; do not add maximum-scale=1 to viewport metadata.
- ResizeObserver invokes fitImage, clamps current pan and redraws. Preserve zoom on resize; reset it on view changes. Skip calculations while dimensions are zero, then retry when visible.

## 9. Keyboard, help, details and fullscreen

Scope shortcut handling to the stage when it has focus; never install unqualified global arrow-key prevention. Ignore shortcuts while Help is open or an editable field has focus. Prevent default only for a shortcut that the viewer actually handles. Zoom buttons disable at their limits and all photo controls disable before the initial successful load.

Help: record the opening control, call dialog.showModal(), focus Close, and handle dialog close/cancel to return focus. Use the dialog's native Escape behavior; do not trap Tab manually on top of a native modal. For browsers without showModal, expose help as an accessible inline panel with a close button instead of throwing an exception.

Details: use native details/summary if possible. The description follows the current photograph. Expanding details does not change rooms or reset zoom. If expansion changes the viewport size, ResizeObserver handles it.

Fullscreen: check `document.fullscreenEnabled` and the container's requestFullscreen method. On a supported click, await requestFullscreen or exitFullscreen in try/catch. Listen to fullscreenchange for state and button label updates. In fullscreen, ensure the container has the same dark background and fills the available dimensions. On rejection show a small status message, then keep the tour usable. Native Escape exiting fullscreen must update the button.

## 10. Build phases with completion gates

| Phase | Work | Gate before continuing |
|---|---|---|
| A: prepare | Copy assets, create data script, validate manifest | Two rooms, ten views and all files accounted for |
| B: render | HTML structure, CSS shell, initial loader | Photo 15 visible with correct caption and full framing |
| C: navigate | Room buttons, thumbnails, previous/next, memory | All ten views accessible, three bedroom views only |
| D: inspect | Fit calculation, zoom, pan, reset, resize | No stretched photos or pan past valid bounds |
| E: complete | Help, details, accessibility, fullscreen and errors | Every visible control works or is intentionally hidden if unsupported |
| F: verify | Manual scenarios below, file checks, final report | Actual failures fixed; unrun checks stated explicitly |

Do not add a landing page, contact form, backend, listing dashboard, map, background music or analytics to this demo. Do not leave decorative buttons that do nothing. An optional control that cannot be supported should be hidden, while required controls must be completed.

## 11. Concrete verification scenarios

These are future app acceptance tests; preparing this guide does not mean they have passed.

| Check | Steps | Expected result |
|---|---|---|
| Initial state | Open index.html | Living photo 15, view 1/7, 100%, seven thumbnails |
| Wrap forward | Select living-21, click Next | living-15, view 1/7 |
| Wrap backward | Select bedroom-22, click Previous | bedroom-27, view 3/3 |
| Room memory | Select living-19, switch Bedroom, then Living | living-19 restored at 100%, centered |
| Rapid requests | Click Next repeatedly while loading | Latest requested view wins; image/caption/selection agree |
| Zoom limits | Click Plus eight times, then Minus eight times | Never above 200% or below 100% |
| Pan limits | At 200%, drag hard in every direction | No excess empty area appears beyond fitted letterboxing |
| Cancel drag | Drag, cancel pointer or switch view | No stuck dragging state; next interaction works |
| Resize | Zoom and pan, resize landscape to portrait | Image refits, pan reclamps, controls remain reachable |
| Native ratio | Compare living-20 and bedroom-22 against originals | Both use their own natural aspect ratio |
| Keyboard | Tab through controls and focus viewer | Clear focus, shortcuts only active where intended |
| Help | Open Help, press Escape | Dialog closes and focus returns to Help trigger |
| Failure | Temporarily point one asset at a missing filename | Error and Retry appear; other views remain accessible |
| Recovery | Restore path and retry | Valid photograph loads and error clears |
| Fullscreen | Enter, then use native Escape | Viewer returns to page and control says Enter fullscreen |
| Reduced motion | Enable reduced motion | No fading or animated scrolling required |
| Small screen | Check 390 x 844 and short landscape | No clipped required controls or page horizontal overflow |
| Text scaling | Browser zoom to 200% | Controls wrap/scroll vertically rather than disappear |
| Offline | Load with network disabled from local files | No external service dependency |

A quick PowerShell asset check after building:

```powershell
$tourManifest = Get-Content .\property-tour-plan\tour-data.json -Raw -Encoding UTF8 | ConvertFrom-Json
$tourViews = @($tourManifest.rooms | ForEach-Object { $_.views })
if ($tourManifest.rooms.Count -ne 2 -or $tourViews.Count -ne 10) { throw 'Unexpected scope' }
foreach ($tourView in $tourViews) {
  $tourAsset = Join-Path .\property-tour $tourView.src
  $tourReference = Join-Path .\property-tour-plan $tourView.src
  if (-not (Test-Path -LiteralPath $tourAsset)) { throw "Missing: $tourAsset" }
  if ((Get-FileHash -LiteralPath $tourAsset).Hash -ne (Get-FileHash -LiteralPath $tourReference).Hash) {
    throw "Image changed: $tourAsset"
  }
}
Write-Output 'Two rooms and ten unchanged image assets verified.'
```

If Node is already available, `node --check property-tour/app.js` and `node --check property-tour/tour-data.js` check JavaScript syntax, not browser behavior. Open the HTML directly for file-URL verification. If Python is already available, `python -m http.server 8080 --directory property-tour` provides a local static preview at `http://localhost:8080`; do not install a framework just to preview. Stop only the preview process you started when finished. Browser automation is optional; actual manual browser validation is sufficient. Never report browser testing based solely on syntax or hashes.

## 12. Troubleshooting and final handoff

| Symptom | Likely cause and corrective action |
|---|---|
| Blank image on direct-file open | JSON fetch/module restriction or wrong path; use the ordinary data script and relative image src |
| Cropped photograph at 100% | object-fit:cover or fixed aspect ratio on main image; use fitted natural dimensions |
| Image jumps during drag | Pan calculated from changing state instead of pointer-start state, or duplicate centering transforms |
| Black gaps when zoomed | Pan bounds based on source dimensions instead of fitted dimensions |
| Wrong caption after fast clicking | Stale request committing; gate all success/error callbacks with request identity |
| Plus affects page scroll | Global wheel interception; remove it and keep explicit zoom buttons |
| Mobile controls disappear | Fixed overflowing header/tray or body clipping; allow wrapping and short-height vertical scrolling |
| Fullscreen throws | Unsupported or denied capability; guard and catch, hide when unavailable |
| Corrupt punctuation | File encoded or read incorrectly; consistently use UTF-8 |
| Thumbnail count grows | List appended repeatedly instead of replaced on committed room change |

Final app handoff must include the local HTML path, the files created, the two rooms and ten-view scope, tests actually run, remaining limitations, and local preview instructions if needed. Do not claim a deployed URL or a verified 3D reconstruction. Keep this guide and original asset copies intact for later revisions.
