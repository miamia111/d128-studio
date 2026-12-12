# D128 Studio

An English-language Three.js MVP for exploring a studio model in a browser.

[Open the studio](https://miamia111.github.io/d128-studio/)

## Explore

- **Overview:** drag to orbit, scroll to zoom; on touch screens, drag and pinch.
- **Walk:** drag to look and use WASD or the arrow keys to move. Escape stops movement. Touch devices provide press-and-hold movement buttons.
- **Entrance**, **Window display** and **Studio interior** open accessible interior viewpoints.
- Switch **Dimensions**, **Movable walls**, **People** and **Furniture** independently. Dimensions are actual 3D meshes.
- Hiding **Movable walls** also disables their collision and hides their attached pictures and partition labels. Showing them restores collision and moves the camera clear if necessary. The open layout has its own lighting bake, so removed walls leave no baked wall shadows.
- Adjust **Eye height** between 1.20 m and 1.90 m. The default is 1.60 m above the studio floor.
- **Floor plan:** the map at the upper right follows the model's walls and window openings. In Walk mode, the cyan marker tracks the camera, the short line shows its heading, and the shaded area shows its horizontal field of view over a four-metre local range, clipped by opaque walls. The map updates when movable walls are hidden. Its cone angle follows the actual camera aspect ratio, including on portrait screens.

Walking uses a 0.20 m body radius and collision segments derived from the actual architecture at two body heights, preserving openings between walls. The MVP stays on one floor and does not simulate stairs or movable objects.

## Run locally

Requires Node.js 20.19+ or 22.12+.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. To verify a production build:

```sh
npm test
npm run build
npm run preview
```

## Rendering and model

Static architecture uses an actual **Cycles diffuse lighting bake**, including direct light, indirect light and surface color, at 2048 × 2048 and 256 samples. The lighting is embedded in the GLB as an emissive surface with a black diffuse base, preventing duplicate diffuse lighting. Art, figures, furniture and window frames retain exported PBR materials. The runtime uses an environment map and ACES tone mapping.

This is an approximation of the authoring render. Glass uses a lightweight transparent approximation. Skin, fine hair, reflections, microgeometry and view-dependent lighting can differ from Cycles. The static bake includes the display configuration at export time; hiding furniture does not remove its baked shadows. Changing the model or lighting requires re-exporting and rebaking. Some bake grain remains at close range.

The web export simplifies high-detail frames, removes microscopic fur shells, and limits other textures to 1024 px. Figure and hair topology is preserved to avoid gaps in the hair cards. The two architectural bakes remain 2048 px. The original authoring model was not modified or saved by this workflow. The current GLB is approximately 40 MB, so the initial load can take time on mobile networks. Browser viewport tests do not substitute for testing on older physical phones.

The reference figure originally had an asymmetric shaved-side hairstyle. The web model adds 2,823 matching strand faces to each female figure, covering that side with the existing hair color, alpha texture and normal detail. The viewport background is neutral charcoal (#282d33); this changes the surrounding backdrop without altering the model's lighting.

## Privacy and publishing

Only the sanitized display model, baked appearance and web application are included. Original scans, videos, authoring files, local source paths and geographic coordinates are excluded. GLB metadata is reduced to semantic categories, collision flags and annotation-facing vectors; embedded image EXIF is removed and checked. Dimensions describe the model in metres and are reference measurements, not a certified building survey.

The site has no analytics, authentication, runtime API or external font dependency. The model is downloadable from a public deployment. It is shared for viewing and studio reference; third-party model assets remain subject to their original terms.

The GitHub Actions workflow builds and deploys the site to GitHub Pages. The repository must use **GitHub Actions** as its Pages source. Deployment is static and uses relative asset URLs.

## Validation and design

See [design specification](docs/design.md) and [fidelity and validation ledger](docs/fidelity.md). Browser checks cover desktop, laptop and mobile viewports, walking, wall collision, settings, viewpoints and real model loading. Run `node scripts/qa-interactions.mjs` against the development server to repeat the detailed browser checks; `QA_URL` can override its default local address. Chrome must be installed at the path configured in that script.
