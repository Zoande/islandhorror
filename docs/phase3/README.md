# The Night Assembly

This proposal and its gallery document the estate **before the remodel**. [Open the implemented room tour and play notes](../night/README.md).

**Saltwake · Phase 3, part one · Proposal**  
[Room-by-room review](rooms.md) · [Capture manifest](cameras.json) · [Door survey](doors.csv)

![The drive approaching the manor](shots/drive.webp)

**The island is getting ready for supper.** On the jetty you see one warm window in the boatworks. A porter carts a delivery uphill. The cook is waiting for it. In the manor six places are laid, but one guest has yet to surrender their coat. The wet patch under the empty hook is fresh.

Build an evening that would run without the players. Let them learn the house by following the people who use it, then use that knowledge to pass as one of them. The dark turn comes when everyone at the table turns to look at the same empty chair.

## What the camera found

We reviewed the running WebGPU build at `5608441`. The [atlas notes](rooms.md) group **281 selected captures into 127 review entries** across nine areas. This includes approaches, stairways, shared spaces and separate reviews of all eight detention bay pairs. The pictures show the current game. Every proposed room change, activity and costume below is design work for the next build.

| [Clinic waiting room](shots/clerk.webp) | [West dressing](shots/pinch.webp) | [Pantry](shots/glasses.webp) |
| --- | --- | --- |
| ![Chairs](shots/clerk.webp) | ![Wardrobes](shots/pinch.webp) | ![Wine rack](shots/glasses.webp) |
| Four chairs wait in the middle of the floor. A stretcher has to go around them. | A doorframe is visible above two wardrobes. Their 58 cm gap almost erases the entrance. | Wine shelving fills the opening. The table has no clear relationship to the dining room. |
| **[Workers’ quarters](shots/staffbeds.webp)** | **[Bunkhouse kitchen](shots/stove.webp)** | **[Clinic sign](shots/cross.webp)** |
| ![IV poles](shots/staffbeds.webp) | ![Cooker](shots/stove.webp) | ![Cross](shots/cross.webp) |
| Even healthy staff sleep beside IV stands. The reused hospital asset tells the wrong story. | A handle and door panels peek out from behind the stove. | The cross lands over a window. Its glow draws attention to the misalignment. |

The biggest problem is **the same evidence of human activity everywhere**. An identical lamp, papers on the floor, three books and a tall red chair tell the same story in a ruin, a clinic and a bedroom. The strongest existing rooms have a hierarchy. The dock has a route through distinct pools of light. The dining room has a table worth walking around. The portraits have a disturbing detail you only notice close up. Keep those strengths.

## Three rooms to build first

These sketches describe relationships and routes. They omit adjoining spaces and are not dimensioned construction drawings. Mint lines are movement, orange is a conflict, wall gaps are thresholds. Use the existing [ground](../floor-plan.svg), [private](../suites.svg), [observation](../observation.svg), [attic](../attic.svg), [lower](../basement.svg) and [island](../island.svg) drawings to locate them.

![Check-in and waiting](clinic.svg)

**Make the clinic the first finished building.** From outside, see one cross supported by brackets over the canopy. Through the entry, see wheeled beds past a wired-glass door. Turn left to reach the key drawer, right to find an empty seat with a wet coat draped over it. The wall behind that coat has a clean strip where heads rub the paint. Above, the fluorescent fixture sits in a real ceiling recess with a dirty louvre. Trace its conduit to the light switch. Give the room a sound when the power dips. The most important test is carrying a friend from the rain straight to a recognizable bed without stopping to guess.

![Dressing and fitting](dressing.svg)

**Make the dressing room the first playable disguise scene.** An ordinary robe hangs in silhouette, the mirror is angled toward the fitting riser, and the bench carries the same thread used to mend the sleeve. The dresser hangs a finished garment, takes the basket and leaves. They return expecting to see the same garment. Use worn silvering and a view-dependent sheen for the mirror. No extra full scene render. Retain the through doors here, with hardware on the correct side. If the measured footprint still pinches, remove a redundant lateral link and retest the loop.

![Receiving and preparation](kitchen.svg)

**Make the kitchens the test of believable work.** A cook must get supplies from the service stair, use the sink and face the range. On the other side of the house the pantry plates meals and the scullery takes returns. Give covered carts a service lane along the rear of reception. Carry dirty dishes across the short east passage. During supper the staff corridor is busy and the garden becomes quieter. At the end of service reverse the advantage. If the route is too long in play, move hot preparation beside the pantry and repurpose the west room as a bakehouse.

## Art direction for the whole island

Use the references for their discipline. The treatment room has one object that explains why you are there. Its light, wiring and wall equipment serve that object. The stair is nearly empty but you can infer how the building was made, where water ran and where hundreds of hands have been. Retain Saltwake’s low-resolution grain, wet blue exterior and pockets of amber. Allow bright material detail close to the player. Keep black space between destinations.

### Furniture to model in Blender

| Family | Build once, vary by room | Individual pieces worth spending geometry on |
| --- | --- | --- |
| House | Tapered feet, shaped aprons, recessed drawer fronts, worn pulls, seat rails, piped cushions with weight, cloth pooling at the hem | Curved check-in desk, library ladder and window seat, carved host chair, piano with opening front, drinks cabinet, cue rack and banquette |
| Private | Proper headboards with a wall side, bolsters, quilt folds, rails at arm height, travel cases with different locks | Triptych mirror, kneeling stool, steamer case, walnut sleigh bed, brass guest bed, tailor’s dummy and rolling wardrobe |
| Clinical | Steel tube bends, casters and brakes, glazed upper cupboards, sinks with traps, switch plates on conduit, bored ceiling grilles | Nurse counter, casting chair, jointed examination lamp, wheel-in recovery bed, face moulds, operating trolley |
| Service | Bolted angle-iron legs, shelf brackets and baseboards, sloped drains, folded wet canvas, racks with actual retainers | Staff bunk, linen press, mess hatch, wringer, kitchen block, skiff cradle, pressure panel and reeled bench |
| Ceremony and coast | Bell cords, woven screens, rubbed brass, warped boards, fasteners and wind-driven edges | Mask stalls, organ console, witness benches, property wall, lighthouse bearing desk, wireless rack and abandoned net frame |

Start from an empty floor plan. Mark each opening, shoulder turn, task, seat, clear wall, source of water or power, and the direction the worker faces. Attach heavy objects to architecture. Allow an island only when people work or gather around it. Give it its own light, support and wear pattern. Make the most repeated parts convincing at hand distance. Use a bevel on the silhouette and material variation on the rest. Bake contact darkening beneath fixed furniture. Give a movable object a soft contact shadow and a scuff where it belongs. Test every change on the actual grainy render with the flashlight off and on.

**Doors.** Reserve broad pairs for public rooms. Build a single raised-panel leaf with a real jamb, stop, hinge pins, escutcheon and inset latch for bedrooms. Use frosted wired glass and kick plates for clinical circulation, rebated painted timber for service rooms, riveted steel for utilities and a visible bolt on active cages. Fit each leaf to its lintel. The existing 3.26 m mesh exceeds the attic’s 3.08 m clear height. Use pocket doors where useful and model the receiving pocket. Give doors latch clicks, closer tension and distinct timbres. Make handles line up with hands and use the same pivot for animation and collision. A locked service door must visually explain what holds it.

**Continuity.** One brass token goes from the gate clerk to the coat hook, the place setting, the mask tray and finally the property wall. The player's first impression is hospitality. The implications change downstairs. Reserve the complete candle circle for the remote shed. The house already has enough symbols.

## People before patrols

Start playtesting with **12 ordinary members, three Watchers and one Keeper**. These are persistent people with jobs, never a spawn at each room. The room notes describe moments over several cycles. Some are alternate stops for the same person. Use original formal silhouettes, hand-finished masks and hierarchy in the clothes. Keep the existing Keeper unmistakable even with the lights out.

| Who | Read at a distance | Work and path |
| --- | --- | --- |
| Porter, cook, steward, laundress, dresser | Ash linen half-capes, short hems, oval plaster masks, cuffs specific to each task | Boatworks to receiving, kitchen to pantry, dining to returns, laundry to linen, linen to dressing |
| Orderly, engineer, courier, registrar | Work aprons over black clothes, dull pewter mask edges, practical footwear | Clinic rounds, shop to plant, wireless to gate, accounts to archive. Alternate stops include the fitting room, garage and lighthouse. |
| Host and two guests | Wine silk, asymmetric ivory masks, gloves, a high-backed collar for the host | Parlor, music, garden, supper and procession. One guest doubles as cantor, the other tends the distant votives between services. |
| Three Watchers | Floor-length graphite wool, one pale vertical seam, tall brass brow and a shaded hand lantern | Gate and drive, portrait landing and regalia, surveillance and chapel. Rotate one to the coast on a quiet cycle. Leave a real gap when a post is empty. |
| Keeper | Existing bare, distorted profile and irregular gait. No borrowed formal mask. | The only sustained pursuer. Investigates fresh evidence, searches beyond the last sighting and physically takes captives to a vacant cell. |

**An eight-minute rehearsal.** Begin with about two minutes of deliveries and private routines. A service bell draws guests toward supper and empties the fitting rooms for the next two. A second bell sends pairs through the court to chapel over roughly two minutes. During the return, staff count clothes and Watchers change posts. Repeat with staggered starts and a different guest absent. People finish a task or take a detour if interrupted. Bells never teleport them or force a reset. Tune against walking times. A distinctive hand action, a sound, a visible result and a reason to leave make a useful routine. Avoid permanent sentries on the ward key, beds, cages or only route out.

### What the player can do

1. **Read the room.** Unmasked in public, a curious guest stops talking, turns, then takes a breath. Walk away before recognition or break sight behind an actual screen. A member who sees an obvious theft calls immediately. Nearby people can hear the cry. Distant people learn only if someone reaches a bell or a Watcher. The bell identifies a zone. The Keeper investigates a last known place with an age and a direction.
2. **Borrow a role.** Use a fixed, single-charge fictional relic called the Hush, a stopped porcelain music box in the old net hut. Select it in one of the three slots and hold E for one uninterrupted musical phrase near an isolated ordinary member. Their mask closes its eyes and they fall into an enchanted sleep for an initial 45 seconds. A second hold takes the outer robe and mask, leaving base clothes. These sit over the survivor rig with matching first-person sleeves. Return the outfit at a hook. The flashlight stays separate. Give a patient player a second route through the laundry’s unattended spare, with a much more conspicuous repair.
3. **Act the part.** Walk through appropriate rooms without close scrutiny from ordinary members. A servant carrying laundry belongs by the west stair. A dinner guest going downstairs to the cages draws attention. Sprinting, an active torch in a face, tool use or taking a forbidden door gives a witness evidence. A passing glance alone cannot expose a disguise. No suspicion bar. A raised chin, a lantern held steady and a lifted bell hand give the player time to retreat.
4. **Survive inspection.** Watchers come closer to check the stitching, mask and role. Begin with a three-second close look inside four metres in good light. Walking back to an allowed area or losing sight interrupts it. Seeing an uncovered sleeper, a duplicate credential or a theft makes that witness remember the token. They can pass it on locally. Give the sleeper a spare cloak on waking and a short route to report. Only witnessed evidence spreads. A disguise cannot stop an active Keeper chase.
5. **Recover.** Members flee or warn. Watchers shadow for a short distance and search the last corner. Only the Keeper grabs. Fade stale reports, limit simultaneous responses and allow quiet routes to recover. A robe is never required for rescue or traversal. Preserve solo struggle, health, dragging, full cell lock-up and friend intervention. The Keeper stays committed to the physical drag even if a bell rings.

**Co-op.** One player might send the Watcher toward the laundry with a wind-up alarm while another walks the key out in an orderly’s cape. A third might accidentally bring a witness back to the door. Suspicion belongs to the observed player and garment. Sharing a room with a suspect is no automatic conviction. Claim each robe once, settle simultaneous grabs in round order, restore on reconnect and return abandoned gear to a recoverable hook. A solo player can set the same distraction and circle back. Test the messiest case with six people, a closing door, one occupied hiding spot and a dragged friend.

## Build order and exit tests

1. **Clinic from rain to bed.** Finish exterior sign, waiting, wards, stairs, dispensary and isolation with a full orderly routine. Test the key drawer, backward stretcher turn, night visibility and revive. Get one furnished room, one quiet landing and one exterior to the intended quality before multiplying assets.
2. **Manor service and public rooms.** Rebuild both kitchens, thresholds and dinner route. Introduce the porter, cook and steward. Fix the gate office, staff hall and dormitory as their supporting spaces. Check hot meals can actually travel and guests can sit without hovering.
3. **Private rooms and social stealth.** Finish the two distinct wings, garden outbuildings, laundry, wardrobes and all first-person sleeve variants. Add guests, inspection, the music box and disguise handoff. Demonstrate a quiet infiltration and a recoverable failed inspection.
4. **Observation, loft and lower works.** Finish the clinical contrast, paper trail, pipes, maze landmarks, all sixteen cell sides and ritual distinctions. Integrate reports with Keeper search. Run full co-op captures from the far coast and top floor, including mid-drag rescue.
5. **Island routines and final art pass.** Finish the remaining outbuildings and shores, light, radio, settlement and chapel. Stage the procession, replay the whole atlas in both lighting conditions, then walk each route in first person. Audit every entry in the [room list](rooms.md) before calling the pass done.

**For every room**, show a threshold view, reverse angle, one hand-distance view and a neighboring transition. Identify the owner, what happened recently, task light, main object, secondary trace and one deliberately quiet surface. Show a character actually reaching, sitting, passing and leaving. A furnished room fails if a chair faces the wrong way, a cupboard cannot open, the artist cannot explain a central object, or moving it breaks a fixed pickup. A quiet landing can pass with almost no furniture.

**Implementation.** Add named anchors in the Blender generator for doors, furniture, object sockets, task poses, sight breaks and light sources. Replace coordinate-dependent stash and lock lookups before moving their furniture. Keep the same 32 baseline item identities and deterministic homes. Bake simple colliders and local path links. Update path decisions at low frequency in the shared round, reserve narrow passages with a timeout, yield to rescues and interpolate transforms locally. Replicate changes of task, clothing, alert and ownership. Animate hands and cloth locally. Use distance-based detail and shared meshes, and schedule far routines less often. Measure CPU, frame times and traffic during the procession and a six-player chase on the actual host before increasing population.

**Deferred.** Preserve a plausible connection from generator to switch room, emergency lights, muster tags and a walking route to the jetty. A later outage could draw most members to evacuation, leaving Watchers checking the boat. A teammate could stay behind to pull the search away, or solo players could prepare a delayed false muster. This pass includes no crisis, departure, sacrifice, new ending or escape requirement.

## Using the gallery

Run `npm run dev` and open [the gallery](http://localhost:5173/docs/phase3/) on the dev server. Use the area selector or search for a word such as **robe**, **ward** or **sink**. Open a shot to page through the filtered results with the left and right arrow keys. Escape returns to the same entry. These files live outside the game bundle.

## Rechecking the evidence

Run `npm run dev` on port 5173 and, with Chromium available, run `npm run review -- --atlas pinch cross stove` or omit the names for all views. Set `CHROMIUM` to your browser executable if needed. Images write to the ignored `.review` directory. The [manifest](cameras.json) stores eye X/Y/Z, yaw, pitch and optional flashlight, time and actor settings. The captures use the game renderer at a fixed moment, including staged survivor and Keeper views. They do not prove live NPC behavior. Some cameras are exterior, elevated or detail views. Replace a camera if a remodel puts it inside a wall.

The [survey](doors.csv) samples all 137 hinged door fixtures in both directions. An open door was tested along a 3 m straight approach with 28 cm body radius. **104** had a clear centre line, **9** needed an offset, **24** lacked a straight line in this test. Separately, **19** had a possible overlap between a moving panel and a static footprint during an 18-step sweep. The groups overlap. A nearby stair, turn or low fitting can trigger a flag. These are review locations, not counts of unreachable rooms. Positive means travel toward increasing Z for an east-west wall or increasing X for a north-south wall. Sweep values give candidate centre X/Z and width/depth in metres. Verify visually and by walking before cutting new openings.
