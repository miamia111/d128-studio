# Design specification

The reference is `concept.png`. The product is a full-screen studio viewer, with an actual interactive 3D scene.

White header and compact lower-left settings panel. Neutral gray canvas, charcoal text, fine gray borders, 8 px corners, blue switches. System sans-serif typography. The canvas is the principal content; there are no marketing sections, decorative icons, gradients or tinted overlays.

Allowed default copy: D128 Studio; Explore the space; Overview; Walk; Reset view; Explore; Entrance; Window display; Studio interior; View settings; Dimensions; People; Furniture; Eye height; 1.60 m; Drag to rotate · Scroll to zoom.

Required additional states: English loading progress and recoverable error, walk controls and keyboard instructions, mobile settings disclosure and directional movement buttons. These are functional extensions of the reference. Mobile keeps the same palette and typography with a collapsible panel. Motion is limited to view changes, with reduced-motion support.

Implementation modules: App shell and settings, Three.js viewer, navigation/collision helpers. Real scene assets replace the concept's illustrative studio image. The source geometry and spatial measurements determine the actual canvas composition.

## Requested revision: charcoal background and live map

The user explicitly replaced the pale canvas with neutral charcoal #282d33 and requested a plan map at the upper right. The existing white application chrome remains. The map surface is #17212a, with pale structural outlines, subdued partitions and a cyan camera marker/cone. Desktop width is 310 px and mobile width 196 px. The map preserves the room's proportions and does not cover the navigation controls. Added visible copy is limited to Floor plan and Live view; Overview is reused. The existing mode label has a charcoal backing so it remains readable over light interior walls.

The map uses actual body-height mesh intersections in model coordinates, not an illustrative image. The camera footprint uses horizontal FOV derived from the vertical camera FOV and viewport aspect. The local four-metre visibility fan is clipped against opaque walls and updates at up to 30 Hz. Moving-wall visibility changes the map and its occlusion. Overview shows the static plan; Walk adds the synchronized camera footprint.
