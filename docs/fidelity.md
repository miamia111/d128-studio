# Fidelity and validation ledger

## Reference and method

Reference: [generated UI concept](concept.png). Implementation: [production overview](preview.png), [readable 3D dimensions](dimensions-preview.png), [mobile overview](mobile.png).

The in-app Browser API was attempted first but returned a missing network-policy integration error before it could open a tab. Its documented troubleshooting guidance was checked. Testing therefore used the installed Chrome through Playwright, with temporary browser files kept in the project QA directory on the E drive.

Both the reference and the latest production screenshots were opened using `view_image` in the same visual QA pass. The reference's native **1568 × 1004** viewport was checked, alongside **1024 × 768** and an emulated touch viewport of **390 × 844**. Physical phone hardware was not tested.

## Visual comparison

| Point | Concept evidence | Implementation evidence and result |
| --- | --- | --- |
| English copy | D128 Studio, Explore the space, Overview, Walk, Reset view; three destinations and three visibility switches | Exact default visible wording and order retained. Default above-the-fold copy comparison passed with no added or removed strings. Functional loading, error, walk and mobile strings are listed below. |
| Layout | 90 px white header; mode title at upper left; lower-left settings panel; bottom-center help | Same composition and dimensions at the native desktop size. Initial model framing was too small; camera distance and target were corrected before signoff. |
| Typography | Bold compact title, medium section labels, quieter control text | Explicit 32 px desktop title, 23 px panel title, 15–17 px controls. System sans-serif is used rather than an unidentified generated font. Mobile labels are deliberately reduced; no default browser button typography remains. |
| Palette | White surfaces, cool light-gray canvas, charcoal text, blue switches | White #fff, canvas #edf0f2, text #202830 and accent #2784ee. No gradients, canvas color overlay or decorative icons added. |
| Control geometry | Fine borders, compact rounded buttons, white slider thumb with blue outline | Header button widths and slider thumb were corrected after comparison. The small panel uses the same compact stack, divider and restrained shadow. |
| Scene treatment | Studio fills most of the canvas; the concept depicts an illustrative model | The actual measured model replaces the illustration. Geometry and imported art determine its appearance. A subsequent user review identified dark floor/wall regions as a bake fault, rather than an intentional material difference; this has been corrected. No screenshot is used as the renderer. |
| 3D annotation readability | Spatial dimension labels | Real mesh labels remain fixed in space. Mirrored overlapping front/reverse labels were found in production screenshots and repaired using per-label surface normals; the appropriate face is selected by camera position. Frame width 195.3 cm and height 65.1 cm are now readable from inside. |
| Responsive behavior | Desktop panel and full-width canvas | On narrow screens the settings panel collapses, touch movement controls appear in walk mode, and camera framing fits the room. No horizontal overflow at tested sizes. A long room necessarily appears smaller in portrait overview. |

The tool chrome was implemented and faithfully verified against the reference. Intentional canvas and font-family differences are recorded above; this is not a claim of pixel-identical illustration reproduction or full Cycles render parity.

## Allowed functional copy deviations

- Loading the studio; actual byte-transfer progress; Preparing the model.
- Recoverable English model-loading, WebGL support and context-interruption errors; Try again.
- Walk help: WASD / Arrow keys to move · Drag to look · Esc to stop.
- Touch help: Drag to rotate · Pinch to zoom; Drag to look · Hold buttons to move.
- Explore & settings; Close settings; Forward; Left; Back; Right.
- Eye-height numeric output reflects the actual selected value.

There are no extra marketing headings, captions, badges, cards or counters.

## Functional evidence

- `npm test`: seven passing navigation/map tests cover thin-wall tunnelling, sliding, actual mesh openings, hidden-furniture collision, safe viewpoint recovery, camera FOV and map occlusion.
- Development browser checks: real GLB loading; orbit drag and reset; all destinations; all visibility switches; keyboard walking; range-input eye height; collapsed mobile settings; touch-style hold controls; no page errors.
- Walking starts at x = 2.80 m and stops around x = 6.32 m at the right partition, rather than crossing it. Eye height 1.80 m places the camera at world y = 1.5682 m, relative to floor y = −0.2318 m.
- The latest scene produces approximately 509,185 visible triangles and 300 draw calls in the tested default overview, reduced from approximately 1.71 million triangles in the first web export. Full figure topology and the added hair cards account for the increase from the earlier 340,345-triangle version.
- Production build checked separately: GLB, local scripts and textures load; viewpoint and Dimensions controls work; no page or console errors. All production resources are same-origin or embedded blobs.
- The deployed [GitHub Pages site](https://miamia111.github.io/d128-studio/) was also opened in Chrome. The model, viewpoints and readable 3D dimensions loaded successfully with zero captured page or console errors at desktop and mobile viewport sizes. GitHub Actions build and deployment completed successfully.
- `npm run build`: passes without bundle-size warnings after splitting engine and React chunks.

## Export and privacy

The revised GLB is approximately 40 MB with 30 embedded images. Static architecture uses two real 2048 px, 256-sample Cycles diffuse bakes, for closed and open layouts. High-detail art frames are simplified only for the web export. Figure and hair topology is preserved; microscopic fur shells are omitted. The authoring scene is not saved by the export workflow.

Source scans, source video, authoring files and local paths are not in the project. Only category, collision and annotation-facing metadata are retained in the GLB. Approximately 27 KB of embedded image metadata was removed without re-encoding pixels; the final embedded-image EXIF scan reports zero. Public filenames are generic and contain no geographic coordinates.

## Remaining rendering limits

Glass, skin, microdetail and view-dependent reflections are approximations. Baked lighting remains static, including furniture shadows when Furniture is switched off. Some close-up bake grain remains. The initial model download is substantial for a slow mobile connection. The model is a reference for studio planning and does not certify surveyed building dimensions.

## Material and layout repair

The user requested brighter, correctly rendered floor/wall/door surfaces, a straight wall-mounted painting, complete hair and a Movable walls switch. The extra switch is an explicitly requested extension of the concept; all other chrome and English wording remain consistent.

- The open room shell's floor normal pointed down and perimeter normals pointed away from the occupied interior. Baking these sides caused the dark regions. Interior bake directions and mirrored door normals were corrected. Source texture coordinates were pinned before creating the bake atlas.
- The two paintings on opposite partition faces had approximately 2.61 degrees of intrinsic mesh tilt. Their planes were squared to the wall, with 4 mm back clearance.
- Whole-figure decimation was removed, preserving all hair cards and the remaining figure topology. Hair uses two-sided alpha-tested rendering with a lower cutoff and alpha-to-coverage. Close views from both sides were inspected.
- Movable partitions now form their own export mesh. Hidden partitions have no collision; restoring them resolves an intersecting camera to the nearest clear point. Attached artwork and partition measurements follow their visibility.
- Closed/open architecture has separate light bakes. Switching layouts replaces the bake together with the walls.
- Four navigation tests pass, including hidden-wall passage and restored collision. The local browser test stops near x = 6.32 m with the wall present, then reaches approximately x = 7.99 m after it is hidden. No captured page errors.
- The in-app browser was retried and still failed on its network-policy integration. Local Chrome/Playwright was used for the targeted visual and interaction checks. No new decorative controls or copy were added beyond Movable walls.
- The overview camera near plane was increased to 0.50 m to preserve depth precision for overlapping wall skins when the full model is viewed from a distance on portrait screens. Walk mode retains its 0.05 m near plane. The resulting mobile overview was inspected and the dark overlap patches were removed.

Repair views: [hair detail](hair-detail.png), [painting alignment](painting-detail.png), [open layout](open-layout.png).

## Shaved-side hair fill, dark background and synchronized plan

The user's second hair report correctly identified a remaining exposed temple on the second figure. The previous change preserved the original asymmetric undercut; it did not fill that area. The repaired export now mirrors 2,823 original hair-card faces from the covered side to the shaved side on each figure. Strand UVs, color and normal detail are preserved. Front, both sides, back and top views were inspected on the marked figure; the exposed patch is covered.

The pale canvas is intentionally replaced with #282d33 at the user's request. The upper-right Floor plan is another requested extension of the original concept. Existing navigation, type hierarchy, controls and white panels remain; a dark mode-label backing improves contrast against light walls. The added map copy is English. These are intentional deviations from the original reference.

The map is generated from the model's wall intersections. Camera position, heading and aspect-correct horizontal FOV are synchronized in Walk mode; the four-metre local cone is clipped at opaque walls. Movable walls and their occlusion follow the existing visibility switch.

Seven unit tests pass, including map ray/wall intersection, camera FOV math and hidden partition behavior. Browser checks confirm actual camera position (2.800, 1.130) matches the drawn marker, a 0.52 rad turn updates its heading, and horizontal FOV changes from approximately 1.1647 rad on desktop to 0.4078 rad on mobile. The requested dark palette, new map location and hair fill were visually inspected, with no captured page or console errors.
