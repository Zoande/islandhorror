# The Sitting

**Design archive** · [Current rules, screenshots and controls](../sitting/README.md)

This proposal predates playtesting. The shipped game supports a quiet departure call, a staffed bell after discovery, simpler launch repairs and Watchers that flee when spotted.

[87 current screenshots and room notes](rooms.md) · [Island plan](routes.svg) · [Current game](../../README.md)

A missing reporter sent one last contact sheet. In every photograph of the island’s charity dinner, the same chair is empty. The back of the sheet reads *Find out who sat in thirteen.*

You arrive under cover of rain in a borrowed launch. Each player is a journalist on the same assignment. The editor needs three photographs that connect a patient, a public figure and the society that erased the patient’s name. If the crew pulls it off unseen, the music is still playing when you reach the jetty. You turn the key. The engine catches once, then water starts bubbling through the floorboards.

That should be the first moment a careful player thinks, *We have to go back in.*

![Proposed east addition and two ways off the island](routes.svg)

The lines show connections between destinations, with the original island survey underneath. The coral line connects the assignment locations, gold follows the evacuation and blue shows a possible repair run. The game itself has no route overlays.

## 1 · First five minutes

Keep the existing dock lobby and glide into first person. A camera strap settles against the wrist. The editor’s note is clipped inside the camera cover. No cutscene or tutorial dialog.

| Trigger | Gold heading | Smaller line underneath |
| --- | --- | --- |
| First step | Photograph the private gathering | Get past the gate guards. Try the boatworks on the right. |
| Enter the boatworks | Find the wire cutters | Look on the lit bench to the right of the hull. |
| Look at the tool | Take the wire cutters | E · Pick up |
| Carry them outside | Bypass the gate | Follow the survey tape to the wire east of the gate. |
| Reach mesh | Cut a way through | Select the cutters with 2. Hold E on the mesh. |
| Cross into the grounds | Find patient XIII | The clinic is beside the water tower. |
| Finish the last exposure | Get the photographs off the island | Return to your launch at the south jetty. |
| Try the ignition | Keep the launch afloat | Check under the engine cover. |

The slot digit comes from the actual inventory. Show a drop hint if full. The camera and outfit leave all three slots free. Fade the hint when learned, and bring it back on the next relevant surface. No arrow, objective diamond, minimap or permanent checklist.

**The cutters already spawn in the boatworks.** See [02C](views/02C.webp). Their red handles disappear among five bottles. Move the bottles to a shelf, angle the tool in a pale oil-stained recess and hang a cut sample of mesh behind it. The bench should catch light from the doorway. Keep the second pair in the garage. Use the existing south-east run of wire at x≈57, z=75 for the example [29B](views/29B.webp). A break in the grass and a strip of survey tape lead around the office. Cutting makes a short sound and leaves a permanent breach a guard can investigate.

Bypass the lesson if someone has already opened a way in. A player on the wrong side of the fence gets the gap location. Someone already inside gets a lead. Slipping past a shift change or cutting a different panel works too.

## 2 · The photographs are the mission

Hold right mouse to bring the camera to the eye. Left click takes a picture while it is raised. Wheel changes optical zoom only in this state. Lowering it restores the equipped item. F still controls the flashlight. The lens catches candlelight, the shutter makes a real sound and raising a camera in front of a Watcher is suspicious even in silk. Every exposure briefly shows the actual frame on the rear screen. A small brass needle steadies when the required elements are visible. A rejected frame says what is missing, for example *The number is hidden.* No film limit.

| Photograph | What proves the story | Two ways to get the shot | Risk and recovery |
| --- | --- | --- | --- |
| **The exchange** · East ward | A doctor takes the XIII wristband from a discharge tray and fastens it around a porcelain mask. Get the glove, number and mask together. | Borrow staff clothes and stand by the basin, or shoot diagonally through the curtain from the adjoining bay. | The orderly looks up at the shutter. A shielded trolley gives a retreat. The doctor repeats the transfer at the next intake. |
| **The patron** · Mirror salon | The host lifts his mask for a formal portrait. Catch his face beside the same numbered mask, which the courier brings up from the clinic. | Pose as a late guest beside the dress forms, or use the long lens down the side aisle as the official flash goes off. | The flash masks your shutter for about two seconds. A house Watcher turns toward the aisle just afterward. Another print is made each circuit. |
| **The empty chair** · New assembly hall | The host puts the mask on an empty chair. Twelve guests turn away in unison as a portrait of the missing reporter is projected behind it. Frame the host, chair and portrait together. | Lean into the floor aisle in guest dress during the turn, or open a noisy projection shutter on the upper gallery and line up a narrower angle. | Floor staff face the crowd. A gallery patrol can see the open shutter. The image stays lit for about eight seconds and repeats twice per Sitting. |

The implication lands through the match between the three photographs. The society appears to be turning people into records it can erase. Leave the exact fate of the reporter open. A press card in basement property and old prints in the darkroom reward exploration. An optional photograph of the ledger supplies the reporter’s real name in the ending.

**Difficulty comes from exposure.** Let players study the shot ahead of time. The plate number, sightline and upcoming move must be legible before the decisive moment. One player can get all three in sequence. A team can post a lookout or divide locations. Order is free and accepted frames persist across cycles. The darkroom’s contact sheet points toward any missing composition, the surveillance feeds reveal the next handoff and a folded program gives the timetable without requiring sound.

At shutter time test visible projected size, angle, occlusion of several subject points and the live animation beat. Allow a short grace interval for latency. No single magic camera coordinate. Screen captures of a monitor, old prints, bodies through walls and free camera never count. Keep the images local and send only accepted shot IDs and times to teammates. Rejoining players recover the shared evidence list.

### What changes the night

| Event | Consequence |
| --- | --- |
| A witness is unsure | Local investigation. Leave sight or act normally. The gathering continues. |
| All three frames secured quietly | The guide sends you home. No forced alarm, repair clue or engine prompt before the return. |
| Ignition after the assignment | The launch fails under load. A cracked cooling housing from the reef crossing finally gives out. A crewmate guarding the boat sees the same failure. The cough can draw the porter, but nobody magically knows. |
| A report is confirmed at any stage | The household evacuates under lockdown, including during a planned blackout. The yacht closes to new infiltrators. The Keeper hunts immediately. Remaining live photographs become unavailable. |
| A real mains failure occurs before a report | The household evacuates under storm procedure. Disguised boarding is possible. The Keeper is loose. Deliberately ending the Sitting early forfeits missing live photographs. |
| Early alarm or early blackout | Survival replaces the unfinished assignment. Anyone can now try the launch and discover its damage. Preserve earned evidence. Offer archive leads for a partial story. |
| Yacht casts off | The island goes quiet. Survivors ashore keep playing. The launch can still be repaired even with no power, no robes and no photographs. |

The first ignition is a shared, one-time event. Before the assignment or a crisis, the idle helm offers the editor’s brief. A teammate camping at spawn cannot spoil the discovery. On a clean run, players can still choose the yacht after seeing the damage or even depart directly if they have already understood the evacuation plan. The guide never spoils the broken boat on that path.

The **report** and **power** flags are independent. Confirmed exposure sticks. Restoring or cutting power afterward cannot erase a report or summon another yacht. A team may finish the repair quietly. The final launch test is loud enough to draw the Keeper from below even on a perfect infiltration.

## 3 · Room for a larger household

Move the east perimeter from x=95 to about 111 between z=−38 and −5. This adds roughly 530 m² inside the fence. Terrace the slope and bend the current carriage drive west toward x=77, leaving the clinic, pool, generator and east gate in place. Survey [19](rooms.md#room-19) shows where the road and fence conflict today.

**The assembly hall** occupies a 24 × 26 m footprint centered around (94, −22). Give it the manor’s pale hipped roof, a high clerestory and a white arched loggia. From the lawn, silhouettes move across the wet glass. Inside, sea-green walls rise into black timber. A single warm chandelier lights the porcelain faces. At the turn, the chandelier dims and the projector makes the rain on the windows seem to run upward.

![Proposed assembly hall, entrances and camera positions](hall.svg)

- A west vestibule takes arrivals from the clinic road. A recessed checkroom and full-length screens conceal changes. Two staff can work here without blocking the entrance.
- A double-height chamber holds twelve assigned guest chairs and the empty thirteenth. Leave a walking ring, two cross aisles and a standing bay wide enough for all six players. Everyone has a place to look and a reason to move.
- A north service passage carries the mask case from the portrait room. The usher waits for the real courier. A second stair and rear door prevent the gallery becoming a trap.
- A narrow upper gallery links the projection booth, overlook and staff stair. Sound travels up the void. A moving film beam briefly reveals a silhouette crossing it.
- South doors empty onto the processional path through the existing east gate. Keep a covered service route alongside the crowd and clear approaches for the Keeper. The existing mirror salon, chapel and distant altar retain separate identities.

**The east pier** starts near (167, 20) and reaches an inspection head near (188, 20). A roughly 36 m motor yacht lies parallel to shore. Model the boarding ramp, aft lounge, crew passage and enclosed saloon. Other spaces can be seen through rain-streaked glass. Only the saloon threshold secures escape. The new pier needs genuine deck heights, rail collisions, walkable gangway, water reflections, shelter, sound zones, expanded world bounds and AI paths. Today the shore has no dock. See [20–21](rooms.md#room-20).

## 4 · Thirty-five people to watch

Today there are 12 household members, three Watchers and the Keeper. Target **17 staff, 12 guests, five Watchers and one Keeper**, up from 16 to 35 NPCs. Keep every role physically present from the opening. The extra checkpoint detail on exposure comes from redeployment.

| Cast | What players will see |
| --- | --- |
| Nine existing employees | Porter checks the boatworks, cook and steward send out plates, dresser counts garments, laundress sorts hems, orderly files admissions, engineer tests backup power, courier carries the numbered case and registrar crosses out names. |
| Eight additional employees | Two gate guards trade the road and duty desk. Two doctors work opposite sides of the clinic. A projectionist threads the film, an usher straightens the chairs, a purser checks the manifest and a deckhand readies the ramp. |
| Twelve guests | Keep host, cantor and patron. Add nine guests in three small parties. One group follows the recital, one compares portraits and one smokes under the east arcade. They meet only in the hall. |
| Five Watchers | Gate, house and choir continue their rounds. Add a gallery inspector and a maritime Watcher. They check faces, follow leads in pairs and take distinct departure posts. |
| Keeper | Audible behind the lower doors during the party. Dangerous to basement intruders from the start. Released into the grounds by a report, a blackout or the launch test. The only pursuer remaining after evacuation. |

**Visual language.** Give staff tailored work clothes and simple half masks, with recognizable sleeves, keys, aprons, cuffs and wet boots. Guests wear full-length silk over evening clothes and individual porcelain faces. Watchers carry shuttered lamps and wear dark fitted coats. The Keeper should be unmistakable even in silhouette. Use original costumes, music and choreography. The unease comes from everyone observing the same etiquette.

**A repeatable 12-minute program.** Keep the two-minute bell. Minutes 0–2 are arrival and clinic intake, 2–4 the transfer and private supper, 4–6 portraits, 6–8 a procession from several buildings, 8–10 the Sitting and 10–12 a recess. The clinic exchange happens early in its interval and repeats before the courier leaves. Recess returns the case to the clinic. When the journalists arrive late they can scout the next angle or work on a disguise between beats. A missed window always has a useful next lead.

Use physical task reservations, walking time, handoffs and staggered departure groups. The service staff set out the next scene before guests enter. If the courier is delayed the usher holds the room. A cleared obstruction resumes the task. A persistent blockage triggers a second runner and a spare case at the booth. No permanently missed evidence because someone wedged a door. Every alarm overrides ordinary work.

### Detection with room to recover

1. **Notice.** A passing employee slows, looks at a bare face or glances at a shutter click. A guest may back away or fetch a guard. A single sound gives a location to check.
2. **Inspect.** A Watcher raises the lamp and closes in. At roughly 9 m a plausible outfit and calm walk pass. Inside 4 m, sustained face exposure for around three seconds is dangerous. The patched hem shortens that time. Averted faces, other people, shadows and solid cover buy space. Walking away early works. Sprinting, a lit torch, a raised camera or occupying a restricted post draws attention faster.
3. **Report.** A clear violation makes a staff member run to a call bell or guard. You can interrupt the report with a distraction or the existing Hush. A Watcher who completes a face check whistles immediately. The responding guards know the reported place, description and departure direction. Nobody gets live player coordinates.
4. **Aftermath.** The house lights change, music falters and the crowd leaves in waves. One bell means staff move, two means guests file out, the long horn means last boarding. The Keeper investigates noise, tracks and last sightings. Preserve solo struggle, the whole physical drag to a cell, rescue during the drag, locked cells, medical revival and late capture risk.

Retain the one-use Hush and garment theft from an isolated sleeper. A doctor can enter the ward, a guard can use the office, and a guest can join the procession. Employees cannot board through the guest line. Missing clothing creates a local search first. A sleeping victim is helped back up and evacuated by a colleague. Wire breaches, doors left open, abandoned tools and missing invitations give NPCs specific things to investigate. A decoy loses credibility if repeated in the same place.

## 5 · Escape A — The last guests

**Prerequisite** · Cause a sustained island blackout before any confirmed report. Learn this from the storm procedure in the gate office, the purser’s duplicate in records or a drill heard from the pier. A local light switch cannot fake it.

1. **Dress the group.** Provide six distinct guest outfits even without knocking anyone out. One silk outfit stays upstairs, two weather cloaks with masks hang behind the checkroom counter and three formal sets are in the locked return rail in laundry. A staff key or the service shutter opens the rail. All six are fixed. Borrowing a guest’s own identity is an alternative. The patched laundry robe gives access to staff spaces only. Garments occupy no inventory slot.
2. **Read the drill.** A real departure sends the maritime and gallery Watchers to opposite ends of the checkpoint. The purser admits guest robes. The Watchers hold their lamps on each face too long for an undistracted impostor to pass. Two additional Watchers arrive on a confirmed alarm and the purser locks the guest passage. Brute force or waiting for the last guard to leave cannot reopen it.
3. **Prepare the hard solo diversion.** Study the order of the three named stops on the duty sheet. Record their matching call from the cantor’s piano using the emergency recorder in surveillance. Set the three destination drums on the pier’s battery-backed porter bell to that order. The test needle advances one stop for each correct tone. A mistake rings the local bell, drawing the deckhand. This can all be rehearsed before cutting power. Captions and engraved note shapes carry the same clue.
4. **Create the crisis.** At the generator shed, observe the engineer’s automatic test and set the reserve to maintenance. In the basement, match the two switch banks to the shed’s embossed transfer diagram. A wrong setting trips one wing, summons the engineer and resets that wing. The final marked handle starts a 45-second delayed trip with an audible countdown. It warns that guests will leave and unfinished photographs will be lost. Reset it before the last click to cancel. No simultaneous operators required.
5. **Leave in the crowd.** After the island falls dark, aim for a 210-second evacuation, tuned against real walking times. Staff go first, guest parties follow and Watchers sweep last. A disguised player at the pier can release the prepared call once the queue forms. The two inspectors walk around a blind freight turn to verify a false muster, opening roughly 22 seconds for six people to cross. A friend can instead pull them away with a risky disturbance at the freight shed. A confirmed sighting there will still close the passage. The decoy is a real escape option for the whole party, including solo.
6. **Commit.** Crossing into the saloon saves that person. The ramp locks before the last inspectors board. An alarm during the crossing stops those still outside. Anyone left behind can repair the launch. The yacht departs once, with the staff, guests and all five Watchers aboard. The Keeper remains.

Let someone at the sheltered head of the pier see both lamps turn away before committing. A bell that rings too early should be legible as a mistake. Keep ordinary evacuation paths moving around a player, and make the last horn and swinging gate unambiguous. Use a minimum guest window plus a bounded delay for delayed crowds so a long walk from the chapel never cancels the opportunity.

## 6 · Escape B — The borrowed launch

The small boat is the reliable way out after discovery. A team that lost its photographer in the first minute must still be able to solve this from the island itself. The boat takes all six. Its failure is mechanical. **Only the yacht requires a clean island blackout.** The launch uses a local dock disconnect that can also be opened manually after an alarm.

**Diagnose at the south jetty.** Lift the cover after the failed start. A leaking housing, a plate stamped with a heron and an empty cooling gauge point to a matching spare in the motor pool. Disconnect the shore lead at the boatworks before removing the housing. After a blackout the lead is already dead. The broken housing carries a cutaway drawing and fits into the boatworks jig. An inspection copies the drawing to the camera back.

**Build the pump.** The fixed heron-marked pump in the garage has an adjustable flow plate. Take it to the opposite bench from the cutters. Fit it into the boatworks test tank and rotate three brass elbows to route water from the strainer through the jacket and back over the glass lip. The casting is reversed relative to the old housing. A stamped arrow and a transparent inspection window show why. For example, the working path enters from the west, turns north, then east, then south into the outlet. A mirrored copy sends the middle stream into the red drain. Each elbow clicks through four orientations. The hand lever only fills connected segments, so a failed test shows exactly where flow stops. A bad test makes noise but consumes nothing.

**Get the boat level.** Once the pump is installed, move a captive ballast trolley along marked rails while looking at the waterline in the two side windows. The launch lists toward the flooded compartment. Moving one notch changes the angle immediately. Find the range where both intake mouths are submerged and the discharge clears the surface, then lock it. The physical waterline and a floating brass marker teach this in darkness. Rain and waves animate around a stable average. Player weight never changes the solution.

**Survive the restart.** The first true cranking cycle wakes the Keeper anywhere on the island. Moving belts and rising engine pitch signal a roughly 35-second priming period. The player can leave the helm, hide among the boat ribs or lure him down the wrong approach. A stuck vent lifts a brass flag halfway through. Return to bleed it before departure. Missing it stalls priming at that checkpoint. The pump, alignment and completed work remain. The boat has no consumable retry cost.

Once running, hold E at the helm to cast off. A brass dial shows occupied seats. A second deliberate hold with a short cancel window is required to abandon someone still ashore. Survivors at the helm choose whether to wait for a rescue. The launch leaves only once. If both vessels have gone, resolve stranded players explicitly. Avoid an unwinnable endless round.

### How the branches meet

- Recovering a staff outfit helps with the clinic shot, the reserve switch and the garage. It fails the guest check at the pier.
- Surveillance teaches guard routes for photography and supplies the decoy. A drill card in records helps either a journalist or a lookout.
- Players can stage the garage part early. The failed housing still has to be examined before the bench test. A spare mounted in the jig or boat is removed from inventory and is safe from disconnects.
- Cutting power grants a dark escape from the clinic and kills the cameras. The emergency pier bell, physical gauges and manual boatworks rig continue to work. A torch helps with the pump but exposes a player on the open dock.
- If a Watcher spots the last player, people already in the saloon are safe. Someone can deliberately miss the yacht to rescue a captive and restart the launch. The game ends only when everyone has escaped, died or can no longer be saved.

## 7 · Keep the guide personal

Use a small antique-gold serif heading and a warm, quieter second line, with a soft dark falloff at the upper left. Hold new instructions long enough to read, then fade to a single line. Avoid covering the subject while the camera is raised. Respect UI scaling and offer optional captions for whistles, tones and horns.

Resolve the most urgent **local** instruction first. A player being dragged sees the struggle or rescue state. A nearby friend sees the rescue opportunity. Someone in the last boarding queue sees the horn countdown. Everyone else follows their own active lead, then the team’s missing photographs. Inspecting a manifest offers the yacht lead. Turning the ignition starts the launch lead. Hold J to review the contact sheet and pin either known route. Never switch everyone’s objective because one person opened a drawer.

| Situation | Example |
| --- | --- |
| Doctor missed | *The mask is on its way upstairs.* · Follow the courier to the portrait room. |
| A lamp lifts | *He’s checking your face.* · Turn away and break sight. |
| Report confirmed | *They know.* · The east pier is sealed. Get back to your launch. |
| Power out, crew disguised | *Join the guests.* · Follow the white lanterns through the east gate. |
| Mixed escape | *Two aboard. One still below.* · Rescue your colleague or cast off. |
| Quiet departure | *Three frames. No witnesses.* · Keep the engine running. |

End on a contact sheet. The surviving crew can publish the complete sequence, return with a fragment, or get home without proof. A perfect run keeps every journalist alive, gets all three pictures and avoids a report. Show who made each vessel and who was left behind. Carry secured evidence with any escaping journalist. No extra currency or progression layer.

## 8 · Build order and acceptance

| Milestone | What must be playable before moving on |
| --- | --- |
| 1 · Teaching the breach | Refine the existing cutter bench and first wire sightline. Add two guards, personal gold hints and the camera interaction. Test bypass, full slots, team pickup, remapped hints and a late join after a cut. |
| 2 · Build for the crowd | Block out the east annex, covered path and deck in Blender. Bake levels, doors, alternate paths, shelter and sound zones. Walk the full journey with six players. Check both photo angles and all queue widths before detailing. |
| 3 · The Sitting | Add distinct masks, work clothes, station animations and role checks. Deliver the twelve-minute routine, three live pictures and a full unseen return to a broken launch. Run three unattended cycles with delays and blocked doors. |
| 4 · Crisis and launch | Implement reports, evacuation, Keeper release, persistent water puzzle and endings. Complete an early detection run with zero evidence and no mains power. Check cells, disconnects, one player left alive and all six seats. |
| 5 · Yacht | Enable storm procedure, recorder, false muster and split escapes. Test a solo boarding without sacrificing anyone, six through one opening, a late alarm, crowd obstruction, a missed trip and a blackout after exposure. |
| 6 · Final polish | Compare before and after against [every survey frame](rooms.md). Check silhouettes, low-light legibility, sound occlusion, stalled traffic, WebGPU frame times and Pi room load. Tune warning times with first-time players. |

Keep close-range movement and animation smooth on the client. Replicate named tasks, destinations, causes of evacuation, shared evidence bits, installed components and individual escape state. Use stable IDs for people, garments and stations. Today’s spare and fitted outfit numbers already follow the Watcher IDs, so adding residents by index would collide with them. Keep one simulation for solo and co-op, share coarse path planning, stagger distant checks, interpolate movement and reserve high-detail faces and cloth for nearby characters. No networked photo files or competitive anti-cheat.

**Recovery rules.** A disconnected carrier leaves critical parts in the world. Items overboard return to the last reachable surface. Occupied cells, reserved roles and a started diversion survive reconnects. A sealed ramp and a confirmed report are permanent. Test the smallest and largest groups with latency, including simultaneous shutters and an alarm on the same tick as a blackout. Give the report priority.

**Scope.** These are proposed systems. The current gallery shows the existing build, including the unbuilt sites. Helicopter rescue, the distant sacrifice, additional escapes, voice chat and new combat systems are outside this pass.

### Reproduce the review

Start `npm run dev -- --port 5173 --strictPort`, then use `npm run review -- --departure` in another terminal. Add frame IDs to render only a subset, for example `npm run review -- --departure 02C 29B`. Outputs land in `.review`. Captures use fixed viewpoints, game lighting and selected flashlight levels. Some frames run the actual household clock, others show the architecture without actors. 10B opens the existing admissions drawer. For an offline review open `index.html` beside `rooms.js` and `views/`. Notes remain local until downloaded.
