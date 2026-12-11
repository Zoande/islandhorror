# Saltwake

A single-player, first-person horror game set on a storm-bound island. The game opens on the jetty with the house lights visible through the palms. There are no menus, overlays or HUD.

![The jetty at spawn](docs/dock.webp)

## Play

Use Node.js 24 and a desktop browser with WebGPU enabled. Serve over localhost or HTTPS. The page needs a working WebGPU adapter. Startup errors go to the browser console.

```sh
npm ci
npm run dev
```

Open the address Vite prints. Click the scene to capture the mouse and enable sound. Keyboard movement works immediately. Expect lightning, a sudden sound and a close-up on capture.

| Input | Action |
| --- | --- |
| WASD | Walk |
| Mouse or arrows | Look |
| Shift | Sprint until winded |
| Hold C | Move quietly and leave no fresh footprints |
| F | Toggle flashlight |
| Escape | Release mouse capture |

The Keeper patrols the house and its approaches. A light makes you easier to spot. Lose him around corners and change direction before he can follow your trail. If he catches you, the screen fades and you wake on the dock again.

## Island

The drive climbs from the south. The east fork leads to the generator yard and water tower. Cut west through the laundry garden or take the cross hall to circle back through the fountain court. The north side has three detached lodges and the pool deck.

| Main drive | South arcade |
| --- | --- |
| ![Wet drive](docs/palm.webp) | ![Arcade](docs/house.webp) |
| **East wing** | **Entrance gallery** |
| ![Terrace](docs/side.webp) | ![Gallery](docs/entrance.webp) |
| **Fountain court** | **Pool deck** |
| ![Fountain](docs/court.webp) | ![Swimming pool](docs/pool.webp) |
| **Generator yard** | **Water tower** |
| ![Generator](docs/shed.webp) | ![Tank](docs/tower.webp) |

## House plan

The blue marks are windows. Gaps in the walls are walkable openings. The rooms are connected shells with proposed uses. The reception gallery is the furnishing study. Puzzles, progression, final character art and multiplayer are outside this build.

![Ground floor of the mansion](docs/floor-plan.svg)

## Project layout

- `art/estate.py` and `art/grounds.py` build the architecture, jetty, boat and props in Blender. Run `npm run model` with Blender on PATH (tested with 4.3.2). This regenerates the editable local `art/estate.blend`, replacing any local edits to that file, and exports both assets in `public/`. Run `npm run plan` after layout changes to regenerate the SVG. Room labels are maintained in `art/plan.mjs`.
- `public/estate.bin` contains gzip-compressed triangles with float positions and normals plus packed RGB and surface ID. `public/estate.json` contains collision rectangles and lamps. Both are committed so players need no Blender installation.
- `src/world.ts` defines the island, XZ collision and navigation grid. The waterline is Y = 0 and north is negative Z. The agent navigates on a half-metre lattice and checks shortcuts against its body radius. Sight rays can cross low barriers. Collision uses simplified footprints and a ground-height function. Swimming, jumping and climbing are absent.
- `src/simulation.ts` runs the local 60 Hz simulation. Commands, hearing events, remembered sightings, transient prints, patrol and capture state are independent of browser rendering. There is one player and no networking or persistence.
- `src/mesh.ts` and `src/paths.ts` generate deterministic planting, shoreline detail, paths and debris. `src/keeper.ts` animates the placeholder character and frames the capture. `src/sound.ts` synthesizes the soundscape with Web Audio.
- `src/render.ts`, `src/lights.ts` and `src/island.wgsl` implement the WebGPU renderer. It batches static geometry by location, indexes lamps by surface position, caches a moon shadow map, renders flashlight shadows and uses a half-resolution reflection target for the nearby sea or pool. The final pass adds grain, halation, exposure changes and peripheral darkening.

## Verification

```sh
npm test
npm run build
npm run smoke
```

The smoke test serves a production build on port 4173 and verifies the direct canvas entry, pointer lock, walking, turning and flashlight state. The browser scripts default to Linux Chromium at `/usr/bin/chromium`. Set `CHROMIUM` to override. They use SwiftShader software WebGPU for repeatable rendering. Hardware frame rates have not been benchmarked.

With `npm run dev -- --port 5173 --strictPort` running, use `npm run review` in a second terminal to render the fixed cameras to `.review/`. For a subset use `npm run review -- dock house pool shed`. The images here are captures from that renderer. The encounter fixture below places the Keeper in the gallery for inspection.

<details>
<summary>Show the Keeper</summary>

![The Keeper in the entrance gallery](docs/stalk.webp)

</details>
