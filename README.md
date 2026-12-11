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
| F6 or V | Toggle free camera |

### Free camera

Press **F6** to pause the chase and fly through walls, floors and terrain. Use **V** if the browser reserves F6. Toggle again to resume at your original position with your previous view and flashlight state.

| Input | While flying |
| --- | --- |
| Mouse or arrows | Look around |
| W / S | Fly along the view direction |
| A / D | Strafe |
| E or Space / Q or C | Rise / descend |
| Hold Shift | Fly fast |
| O | Jump to a north-up aerial view of the island |
| F | Toggle the camera flashlight |

From overhead, aim at a building and hold **Shift + W** to dive toward it.

<details>
<summary>Show the aerial camera</summary>

![The island from the free camera](docs/overview.webp)

</details>

The Keeper patrols the house and its approaches. A light makes you easier to spot. Lose him around corners and change direction before he can follow your trail. If he catches you, the screen fades and you wake on the dock again.

## Phase 1 · Explore the estate

The jetty is about 152 metres from the south arcade. Follow the carriage road north past the boatworks and gate office. Inside the fence, the garden lights mark the way to the house. The clinic and motor pool are east of the drive. The staff quarters and laundry are west. North of the house, the pool and guest lodges overlook the fountain court.

The current game is a solo exploration and pursuit build. The boat, radios, beds, cages, and altar are scenery for later gameplay. Escape puzzles, inventory, rescue, additional enemies and online sessions are still to come.

[Island survey](docs/island.svg) · [Ground floor](docs/floor-plan.svg) · [Private floor](docs/suites.svg) · [Observation floor and roof walks](docs/observation.svg) · [Attic](docs/attic.svg) · [Basement](docs/basement.svg)

![Survey of Saltwake and its coastal paths](docs/island.svg)

| Arrival road | Gate office |
| --- | --- |
| ![Palm avenue](docs/palm.webp) | ![Gate office](docs/gate.webp) |
| **Moon garden** | **South arcade** |
| ![Approach](docs/drive.webp) | ![House](docs/house.webp) |
| **East terrace** | **Entrance gallery** |
| ![Terrace](docs/side.webp) | ![Gallery](docs/entrance.webp) |

## Inside the manor

The grand staircase is behind reception. A second flight serves the kitchen wing. Two flights lead from the portrait floor to the observation wing, where doors on both sides open onto the roof walks. The last stair goes up to the attic.

| Dining room | West library |
| --- | --- |
| ![Six settings](docs/supper.webp) | ![Study desk](docs/books.webp) |
| **Music room** | **Kitchen** |
| ![Piano](docs/piano.webp) | ![Range](docs/kitchen.webp) |
| **Portrait hall** | **Private suite** |
| ![Portraits](docs/portrait.webp) | ![Bedroom](docs/suite.webp) |
| **Observation ward** | **Attic** |
| ![Operating light](docs/observation.webp) | ![Roof trusses](docs/loft.webp) |

<details>
<summary>Show the five floor plans and shortcuts</summary>

Blue marks denote windows. Brown flights link floors, and openings in the walls mark doors. Furniture footprints show where a route narrows. These plans are for development and never appear in play.

![Ground floor](docs/floor-plan.svg)
![Private floor](docs/suites.svg)
![Observation floor](docs/observation.svg)
![Attic](docs/attic.svg)

Two stairs descend to the lower works. The maze connects the boiler and morgue corridor to the cell block and ritual room. The northern pump passage leads to the pool. The long western gallery emerges at a vine-covered cave. The water makes each step easier for the Keeper to hear.

![Basement](docs/basement.svg)

| Detention aisle | Ritual chamber |
| --- | --- |
| ![Cell block](docs/cells.webp) | ![Chamber](docs/ritual.webp) |
| **West gallery** | **Cave mouth** |
| ![Flooded passage](docs/stream.webp) | ![Cave](docs/cave.webp) |

</details>

## Beyond the house

Outside the compound, the northern path forks toward the lighthouse, chapel and wireless station. West of the laundry gate, a trail runs from the abandoned settlement through a burial ground to a votive shed above the sea.

| Infirmary | Ward |
| --- | --- |
| ![Clinic](docs/clinic.webp) | ![Operating bay](docs/ward.webp) |
| **Motor pool** | **Staff quarters** |
| ![Garage](docs/garage.webp) | ![Dormitory](docs/dorm.webp) |
| **Fountain court** | **Bathhouse** |
| ![Fountain](docs/court.webp) | ![Bathhouse](docs/wash.webp) |
| **Generator yard** | **Water tower** |
| ![Shed](docs/shed.webp) | ![Tank](docs/tower.webp) |
| **Pool deck** | **Chapel** |
| ![Pool](docs/pool.webp) | ![Chapel](docs/chapel.webp) |
| **Old settlement** | **Votive shed** |
| ![Settlement](docs/village.webp) | ![Altar](docs/altar.webp) |

## Project layout

- `npm run model` runs `art/estate.py` with Blender on PATH (tested with 4.3.2). It rebuilds the editable local `art/estate.blend`, replacing any local edits to that file. Change `house.py`, `cellar.py`, `rooms.py`, `fittings.py`, `campus.py`, `coast.py` and the other construction scripts in `art/` to make lasting edits. Run `npm run plan` after layout changes to regenerate the SVGs. Labels live in `art/plan.mjs`.
- `public/estate.bin` contains gzip-compressed triangles with float positions and normals plus packed RGB and surface ID. `public/estate.json` contains layered collision rectangles, floor slabs, stair links and lamps. Both are committed so players need no Blender installation.
- `src/world.ts` defines the island, collision and layered half-metre navigation graph. Coordinates are metres, north is negative Z and the sea is at Y = 0. A shared ramp model handles player and Keeper movement. The Keeper searches with a weighted distance estimate, then checks shortcuts against his body radius. Sight rays can cross low barriers. Collision uses simplified footprints and continuous ramps. There is no swimming, jumping or climbing.
- `src/simulation.ts` runs at 60 Hz. Inputs, hearing, remembered sightings, transient prints, patrol and capture state are independent of browser rendering. `src/motion.ts` blends local poses between ticks. Its transport-independent pose buffer supports reordered snapshots, adaptive delay and short extrapolation for future remote players. Animations stay local. There is no live transport, server or anti-cheat in this build.
- `src/mesh.ts` and `src/paths.ts` generate deterministic planting, shoreline detail, paths and debris. `src/keeper.ts` animates the placeholder character and frames the capture. `src/sound.ts` synthesizes the soundscape with Web Audio.
- `src/render.ts`, `src/lights.ts` and `src/island.wgsl` implement the WebGPU renderer. It batches static geometry by location and size, packs normals, clusters lights in three dimensions, caches moon shadows, renders flashlight shadows and uses a half-resolution reflection target for the nearby sea or pool. The final pass adds grain, halation, exposure changes and peripheral darkening.

## Verification

```sh
npm test
npm run build
npm run smoke
```

The tests cover all 15 stair flights in both directions, routes through furnished rooms and detached buildings, patrol, stealth, capture, reset, and simulated packet jitter. The smoke test serves a production build on port 4173 and verifies the direct canvas entry, pointer lock, walking, turning and flashlight state. The browser scripts default to Linux Chromium at `/usr/bin/chromium`. Set `CHROMIUM` to override. They use SwiftShader software WebGPU for repeatable rendering. Hardware frame rates have not been benchmarked.

With `npm run dev -- --port 5173 --strictPort` running, use `npm run review` in a second terminal to render the fixed cameras to `.review/`. For a subset use `npm run review -- dock house pool shed`. The images here are captures from that renderer. The encounter fixture below places the Keeper in the gallery for inspection.

<details>
<summary>Show the Keeper</summary>

![The Keeper in the entrance gallery](docs/stalk.webp)

</details>
