# Saltwake

A first-person island horror game for one to six players. Infiltrate the gathering as a journalist, photograph the ritual, bug the radio station and plant ten cameras. Get away by launch, yacht or helicopter. A report can empty the estate while you’re still inside with the Keeper.

[Current assignment and three escapes](docs/assignment/README.md)

![Six survivors on the jetty below the palms](docs/crew.webp)

[Under cover · Detection, combat and the hunt](docs/cover/README.md) · [The Sitting · 17 views from an earlier build](docs/sitting/README.md) · [Original mission proposal](docs/departure/README.md) · [87 earlier location views](docs/departure/rooms.md)

[Tour the Night Assembly](docs/night/README.md) · [Original proposal](docs/phase3/README.md) · [281 views before the remodel](docs/phase3/rooms.md)

## Play

Use Node.js 24 and a desktop browser with WebGPU enabled. Serve over localhost or HTTPS.

```sh
npm ci
npm run play
```

Open the address Vite prints. For solo play, choose **Host**, leave the count at one and select **Create → Start**. Solo simulation stays in the browser and also works with just `npm run dev`. For co-op, choose a capacity of two to six, then share the four-digit code. Friends can type or paste it into the boxes and select **Join**. The host can start early. Seats are assigned distinct characters without classes or stat bonuses.

The camera moves from the offshore view into your character’s eyes. Click the scene if the browser hasn’t captured your mouse. Expect lightning, sudden sounds and a close-up on capture.

| Input | Action |
| --- | --- |
| WASD, mouse or arrows | Walk, look |
| Shift | Sprint |
| Hold C or left Ctrl | Crouch and move quietly |
| Space | Jump or vault a clear sill. Sprint through intact glass at the cost of 8 health |
| F, R | Toggle the flashlight, fit a spare cell |
| E | Take, open, close, hide, exit or drag |
| Hold E | Inspect an object or complete the indicated action |
| 1–3 or wheel | Select a slot |
| Left click | Punch, swing a selected tool, break glass or use a consumable |
| G | Hold to guard a frontal blow, raise just before impact to parry |
| E at the empty place in the dining room | Sit down or stand up |
| Camera selected, left click | Tap for a picture or hold to zoom and release to shoot |
| P | Open or close the crew album. Click a print to enlarge it, use the arrows to turn pages |
| E at the telephone | Dial with number keys or the keypad, Enter to call, Escape to hang up |
| E at piano, then 1–8 | Sit and play notes. E to stand |
| I | Inspect the selected item |
| Q | Drop the selected item |
| Escape | Release mouse capture, press again to leave |
| F6 or V | Toggle free camera in solo play |

## Staying alive

Your press camera starts in slot 3. Drop it or transfer it like any other item. The flashlight stays with you. The flashlight has five charge segments. The white stamina line disappears at full recovery. Blood at the edges of the screen and a weakening image show injury.

![First-person cutters and flashlight in the motor pool](docs/equipment.webp)

- All pickups have fixed homes. Start at the jetty and boatworks. Pull out individual drawers in the desks and fitted cabinets, then aim down into the tray. The red-tagged key is in the clinic admissions desk.
- Select a tool and hold E at the matching surface. Wire cutters make a permanent ground-level gap in a wire panel. Pry bars lift boards, screwdrivers remove service shutters and the staff key opens green locks. A doorstop buys a few seconds against the Keeper.
- Bottles break on impact. Set a wind-up alarm for a delayed distraction. Matches and light sticks leave lit markers. Tool use, footfalls and broken glass carry different distances.
- Crouching leaves no fresh trail. Break sight before entering wardrobes, lockers, beds, the laundry lines or chapel confessionals. The Keeper checks hiding places he saw you enter. Keep your light off and crouch among dense shrubs to shorten sight range.
- In solo play, click repeatedly during a grab. Breaking away costs 32 health. Bandages can restore health before the next encounter.
- In co-op, hold E to pull a friend free, including during the entire drag to the ward. The Keeper uses the stairs and corridors, opens a vacant cell, leaves the captive inside and locks the grille. Prisoners can rattle the bars. Use the infirmary’s ward key or force the grille with a pry bar.
- A third completed capture or depleted health leaves a player down. A medical case revives them on site. Alternatively drag them to an infirmary bed, then hold E to resuscitate. A fourth completed capture is fatal. Survivors can use bandages on each other. When nobody remains able to rescue the crew, the run ends.

## The Night Assembly

![The guests at supper, 220 seconds into a rehearsal](docs/night/rehearsal.webp)

Seventeen employees, twelve guests and five lantern-bearing Watchers follow a twelve-minute program. The bell sounds every two minutes. The Keeper is inactive during infiltration, even downstairs. He begins hunting when the evacuation starts. Frame the gathering around the central chair in the eastern aula. A gold viewfinder means the composition qualifies. Anyone can finish the next objective. You can still take pictures after the evacuation begins.

**Borrow a mask.** Hold E at the patched robe over the laundry rail, or look in the west dressing room upstairs for the late guest’s silk. The workers check those hooks on their rounds. Either hook can take a borrowed outfit back. Clothes leave all three slots available.

**Steal a specific role.** Crouch behind a guest or employee and hold E to knock them out. Alternatively face the porter in the boatworks and land three punches, letting your hands recover between strikes. Hold E on the sleeper for the outfit. Other ordinary members take four punches and guards take six. Tools hit harder and recover faster. Watch for **GUARD** and **MOVE** above an attacker.

**Create an opening.** Find the Hush on the worktable in the old net hut at the west settlement. Select it, approach a lone ordinary member and hold E to play. Hold E again at the sleeper to borrow their robe and mask. The music box has one charge. A second member within four metres with a clear view spoils the attempt and saves the charge. Watchers are immune. You have 45 seconds before the sleeper wakes.

**Pass inspection.** Go slowly, switch off the torch and stay in the right part of the estate. The orderly can work the ward. The engineer can go below. Watchers observe from a distance and flee when you look at them or get too close. A white dot marks someone who can see through the outfit here. A gold ring fills as they grow suspicious. Duck out of sight before it closes. The dining room has a stricter guest list than the rest of the house.

**Stop a report.** Some witnesses run to a senior member. Others confront you or call directly. Break sight and change before the alarm countdown expires. Only eyewitnesses and Watchers who received the report remember that particular disguise on you. A second report about the same outfit gives you less time. Once the evacuation begins, the Keeper can catch anyone, in any outfit.

**Get away.** Check the wheel on the launch, follow the guests to the east pier or call for help from the radio tower. [Route details and screenshots](docs/assignment/README.md).

## Hosting

[Pi setup, systemd service and Cloudflare Tunnel](deploy/README.md)

The room process runs on loopback port 3016. Vite forwards `/api` in development. Production can serve the build and WebSockets through one hostname, or use a separate static site. Start one process per deployment. Rooms are memory-only. The server transfers host controls when the host disconnects and holds disconnected seats for 60 seconds. Keep the tab open for automatic reconnection.

## Free camera

In solo play, press **F6** to pause the chase and fly through walls, floors and terrain. Use **V** if the browser reserves F6. Toggle again to resume at your original position with your previous view and flashlight state.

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

## Explore the estate

The jetty is about 152 metres from the south arcade. Follow the carriage road north past the boatworks and gate office. Inside the fence, the garden lights mark the way to the house. The clinic and motor pool are east of the drive. The staff quarters and laundry are west. North of the house, the pool and guest lodges overlook the fountain court.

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
| ![Six settings](docs/night/rehearsal.webp) | ![Study desk](docs/night/library.webp) |
| **Music room** | **Kitchen** |
| ![Piano](docs/sitting/keyboard.webp) | ![Range](docs/night/service.webp) |
| **Portrait hall** | **Private suite** |
| ![Portraits](docs/night/portrait.webp) | ![Bedroom](docs/night/case.webp) |
| **Observation ward** | **Attic** |
| ![Operating light](docs/night/casting.webp) | ![Roof trusses](docs/loft.webp) |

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
| ![Cell block](docs/night/cells.webp) | ![Chamber](docs/night/witness.webp) |
| **West gallery** | **Cave mouth** |
| ![Flooded passage](docs/stream.webp) | ![Cave](docs/cave.webp) |

</details>

## Beyond the house

Outside the compound, the northern path forks toward the lighthouse, chapel and wireless station. West of the laundry gate, a trail runs from the abandoned settlement through a burial ground to a votive shed above the sea.

| Infirmary | Ward |
| --- | --- |
| ![Clinic](docs/night/clinic.webp) | ![Admissions desk](docs/night/rounds.webp) |
| **Motor pool** | **Staff quarters** |
| ![Garage](docs/sitting/sports.webp) | ![Dormitory](docs/night/dormback.webp) |
| **Fountain court** | **Bathhouse** |
| ![Fountain](docs/court.webp) | ![Bathhouse](docs/wash.webp) |
| **Generator yard** | **Water tower** |
| ![Shed](docs/shed.webp) | ![Tank](docs/tower.webp) |
| **Pool deck** | **Chapel** |
| ![Pool](docs/pool.webp) | ![Chapel](docs/night/chapel.webp) |
| **Old settlement** | **Votive shed** |
| ![Settlement](docs/village.webp) | ![Altar](docs/altar.webp) |

## Project layout

- `npm run cast` runs the Blender rig exporter in `art/cast.py`. Six survivors share a thirteen-joint hierarchy. `src/cast.ts` animates the character meshes and the matching first-person arms locally.
- `src/round.ts` runs the same shared interactions, pursuit, escort and rescue rules in solo and multiplayer. `server/rooms.ts` handles room membership, starts and reconnects. Movement and camera control respond locally. The server distributes 20 snapshots per second. `src/motion.ts` adapts its interpolation delay to jitter, then coasts for up to 80 ms if a packet is late.
- `src/assignment.ts` defines equipment locations. `src/departure.ts` handles evidence, evacuation, boarding and the pump puzzle. `src/response.ts` runs the pier watch, distress call and rescue. `src/airlift.ts`, `src/field.ts` and `src/staging.ts` draw the dynamic props. `src/journal.ts` manages the guide, dial and viewfinder. `src/album.ts` renders the prints and stores solo photographs in IndexedDB.
- `src/etiquette.ts` defines room access and enforcers. `src/attention.ts` projects cues above visible actors outside the photo canvas. `src/incidents.ts` handles witness memory and the alarm. `src/encounters.ts` resolves attacks, blocks and knockouts.
- `src/household.ts` runs the bell cycle, movement and garment ownership. The room server sends compact role and pose rows. `src/regalia.ts` animates the masks, clothing, gestures and lanterns locally. Blender exports marks for the actors to line up with the furniture.
- `src/fittings.ts` uses the Blender metadata for moving collision and visibility. `src/items.ts` defines the fixed spawns and icons. `src/equipment.ts` builds the held and dropped models. `src/panels.ts` draws articulated furniture and gates.

- `npm run model` runs `art/estate.py` with Blender on PATH (tested with 4.3.2). It rebuilds the editable local `art/estate.blend`, replacing any local edits to that file. Change `house.py`, `cellar.py`, `rooms.py`, `fittings.py`, `campus.py`, `coast.py` and the other construction scripts in `art/` to make lasting edits. Run `npm run plan` after layout changes to regenerate the SVGs. Labels live in `art/plan.mjs`.
- `public/estate.bin` contains gzip-compressed triangles with float positions and normals plus packed RGB and surface ID. `public/estate.json` contains layered collision rectangles, floor slabs, stair links, fixtures, work positions and lamps. Both are committed so players need no Blender installation.
- `src/world.ts` defines the island, collision and layered half-metre navigation graph. Coordinates are metres, north is negative Z and the sea is at Y = 0. A shared ramp model handles player and Keeper movement. The Keeper searches with a weighted distance estimate, then checks shortcuts against his body radius. Sight rays can cross low barriers. Collision uses simplified footprints and continuous ramps. Vaults require a clear landing at a similar height and either a broken pane or a running jump.
- `src/simulation.ts` runs movement, stamina, perception and navigation at 60 Hz. The local controls and rig stay responsive without waiting for a server round trip.
- `src/mesh.ts` and `src/paths.ts` generate deterministic planting, shoreline detail, paths and debris. `src/keeper.ts` animates the placeholder character and frames the capture. `src/sound.ts` synthesizes the soundscape with Web Audio.
- `src/render.ts`, `src/lights.ts` and `src/island.wgsl` implement the WebGPU renderer. It batches static geometry by location and size, packs normals, clusters lights in three dimensions, caches moon shadows, renders flashlight shadows and uses a half-resolution reflection target for the nearby sea or pool. The final pass adds grain, halation, exposure changes and peripheral darkening.

## Verification

```sh
npm test
npm run build
npm run smoke
npm run smoke:coop
```

The tests cover inventory contention, access to the item spawns, moving doors, wire cuts, hiding, continuous escorts, rescues, six-seat rooms, all 17 stair flights in both directions, routes through furnished rooms and detached buildings, patrol, stealth, capture, reset, simulated packet jitter, close combat, Watcher flight, evidence framing, mounted camera progress and all three escape routes. The smoke test serves a production build on port 4173 and verifies the lobby transition, pointer lock, walking, turning, flashlight, free camera and the capture and storage of a real photograph. The co-op smoke test uses port 4179 and two browser contexts to verify hosting, joining, live state, photo delivery and disconnection against the production HTTP and WebSocket handler. The browser scripts default to Linux Chromium at `/usr/bin/chromium`. Set `CHROMIUM` to override. They use SwiftShader software WebGPU for repeatable rendering. Hardware frame rates have not been benchmarked.

With `npm run dev -- --port 5173 --strictPort` running, use `npm run review` in a second terminal to render the fixed cameras to `.review/`. For a subset use `npm run review -- dock house pool shed`. Run `node tests/cover.mjs` against the same development server to capture staged first-person encounters and verify the enforcer, combat and supper cues. The encounter fixture below places the Keeper in the gallery for inspection.

<details>
<summary>Show the Keeper</summary>

![The Keeper in the entrance gallery](docs/stalk.webp)

</details>
