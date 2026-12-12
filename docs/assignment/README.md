# The assignment

[Play and controls](../../README.md#play) · [Disguises and pursuit](../cover/README.md)

![The launch and first three leads](launch.webp)

Your crew has one assignment. Everyone can work on different floors at the same time. Gold lines cross out as you finish. If a report sticks or someone cuts power, the gathering ends and everyone has to get out with whatever evidence they have.

- **Aula.** Head east and frame the central chair with at least three costumed guests. The gallery upstairs also has a view. The guests move on a twelve-minute schedule. If the floor is empty, come back during the gathering.
- **Radio tower.** Upstairs, find the lit receiver and hold E for three seconds. The telephone is across the hall.
- **Mansion.** Hold E at each white camera outline. Look above the furniture. There are four on the ground floor, three upstairs, two on the private floor and one in the attic. The mounts supply their own cameras.

| A mount in the mansion | Radio receiver |
| --- | --- |
| ![A white camera outline](spot3.webp) | ![The receiver on the console](receiver.webp) |

## Photographs

Your press camera starts in slot 3. Tap left click to snap a photo, or hold to zoom up to 3× and release. A gold viewfinder means the ritual is in frame. There is a spare camera upstairs in the tower. You can keep taking pictures after the story ends.

![Crew photo album](paper.webp)

Press **P** to open or close the album. Click a print to see it full size. The arrows at the foot of the page and the left and right arrow keys move between sheets or enlarged prints. Time keeps passing.

Solo prints stay in this browser’s IndexedDB. In co-op everyone in the room receives the same prints for this round. The host process keeps up to 16 MiB per room for reconnects. Existing clients retain earlier prints until the round changes. Room photos expire when the round ends.

## Three ways home

### The launch

Walk over the plate beside the starting dock and press E at the wheel after the assignment ends. The first attempt exposes the engine fault. Find the spare pump at the motor pool, test it on the boatworks rig and bring it back. The markings on the rig show the required flow. The crew can pass the pump between players. The motor needs 26 seconds to prime. The first boarding starts a 22-second departure window.

### The yacht

A clean guest disguise can get you aboard early at the eastern pier. The first person to slip aboard starts the evacuation. During an evacuation the yacht leaves after six minutes, and boarding still requires a guest outfit. Only a blackout adds the yacht to the gold checklist.

<details>
<summary>How to draw away the Watchers</summary>

Let the scout spot you on the approach. When the scout follows, slip past while they search the pier. The other Watcher responds to the north lighthouse. Check the property office downstairs in the mansion and the white outline on the top floor of the lighthouse. The diversion waits for the midpoint of the evacuation. If you arrive later it triggers immediately, until the yacht leaves.

A confirmed report adds a third Watcher. Another player has to stay visible on the approach, away from the gangway. That player can still try a different escape. Cutting power after the report leaves the third Watcher on duty.

</details>

### Police rescue

![Dialling the tower phone](dial.webp)

Press E at the tower telephone, then use the keypad or type a number and press Enter. Calling 911 before the evacuation ends with an apology. Call again once the evacuation has begun to start the eight-minute wait. The Keeper searches the island and Watchers relay sightings. A second call cannot reset the countdown.

![Rescue team at the west lawn landing pad](landing.webp)

When the helicopter lands on the west lawn inside the compound, press E at the open cabin door. Five soldiers hold the pad for a short time. The Keeper survives their fire and can break through the cordon. The pilot leaves when everyone is aboard or after three minutes, whichever comes first. If you miss the helicopter, the launch remains an option until it leaves.

| Cabin entrance | Departure |
| --- | --- |
| ![Boarding at the open door](airlift.webp) | ![Helicopter over the west lawn](liftOff.webp) |

## Reproducing the views

These are staged captures from the running WebGPU client. With Vite on port 5173, run `FIELD=1 node tests/cover.mjs` for the equipment, phone and rescue, or `MOUNTS=1 node tests/cover.mjs` for all ten mounts, the lighthouse, the mansion note and the basement item. The production album capture uses `REVIEW=1 npm run smoke`.
