# Design specification

The reference is `concept.png`. The product is a full-screen studio viewer, with an actual interactive 3D scene.

White header and compact lower-left settings panel. Neutral gray canvas, charcoal text, fine gray borders, 8 px corners, blue switches. System sans-serif typography. The canvas is the principal content; there are no marketing sections, decorative icons, gradients or tinted overlays.

Allowed default copy: D128 Studio; Explore the space; Overview; Walk; Reset view; Explore; Entrance; Window display; Studio interior; View settings; Dimensions; People; Furniture; Eye height; 1.60 m; Drag to rotate · Scroll to zoom.

Required additional states: English loading progress and recoverable error, walk controls and keyboard instructions, mobile settings disclosure and directional movement buttons. These are functional extensions of the reference. Mobile keeps the same palette and typography with a collapsible panel. Motion is limited to view changes, with reduced-motion support.

Implementation modules: App shell and settings, Three.js viewer, navigation/collision helpers. Real scene assets replace the concept's illustrative studio image. The source geometry and spatial measurements determine the actual canvas composition.
