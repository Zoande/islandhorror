# The Sitting

> Archive of an earlier build. [Current objectives and escape routes](../assignment/README.md).

[How to run Saltwake](../../README.md#play) · [Earlier room survey](../departure/rooms.md)

*The last contact sheet from our missing reporter was marked “Find out who sat in thirteen.”*

![First person at the jetty with a field camera and flashlight](camera.webp)

## Field notes

**Hold right mouse** to frame a shot. The scroll wheel zooms up to 3×. **Left click** takes the picture. The viewfinder turns gold when the composition qualifies. Take as many other pictures as you like, including during an evacuation. The flashlight and camera each have their own hand. Selecting a tool replaces the lowered camera until you aim again or select an empty slot.

**P** opens the journal. Click a print to enlarge it, browse with the arrow keys or download it. Photos are WebP files stored in IndexedDB for the current browser profile and site address. A different port, host or browser has a different archive. Clearing site data clears that archive. The room receives the shot parameters, never the pictures. Evidence is shared for the current run. A new run starts with a blank assignment and keeps your prints.

![An actual dock exposure inside the journal](journal.png)

## First contact

| The launch at the end of the jetty | Inside the boatworks |
| --- | --- |
| ![Launch moorings](slip.webp) | ![Hull cradle and porter](port.webp) |
| The cutter bench | Two guards at the main gate |
| ![Cutter bench](blades.webp) | ![Guard detail](inspection4.webp) |

The porter rushes when he sees you inside the boatworks. Face him and left click twice, with a short beat between strikes. Hold E over the sleeper to change clothes. The first fight gives you time to learn. Guards can take three hits, and nearby witnesses can raise the alarm. Get behind an unsuspecting employee or guest and hold E for a quieter knockout. Hold E again to take the outfit.

Watchers study you from a distance. **Looking straight at one or getting close sends it running.** The Keeper starts hunting when evacuation begins. See [Under cover](../cover/README.md) for disguise memory, guards and the window to stop a report. Neither can be knocked out. A mask buys time, especially if you walk, keep the light off and stay in the right part of the estate.

## The assignment

**J** changes the lead in the gold guide. The household follows a twelve-minute program. If you miss a scene the guide points to the next opportunity. The journal remembers what the crew has already proved.

<details>
<summary>Show the three compositions and timing clues</summary>

| The exchange | The patron |
| --- | --- |
| ![Doctor and numbered mask in the clinic](exchange.webp) | ![Host in the north mirror salon](patron.webp) |
| The empty chair | The gallery angle |
| ![The Sitting from the aisle](sitting.webp) | ![The Sitting from the upper gallery](upper.webp) |

1. Find the doctor in the clinic’s east ward. Frame the face and the numbered mask. Intake repeats during the first three minutes.
2. Go up two flights in the manor. Catch the host with his mask down at the north mirror during the sixth minute.
3. East of the clinic, take the floor aisle or either stair to the projection gallery. Include the host, chair and screen as the guests turn away. The projection repeats between minutes eight and ten.

The shutter makes noise. A confirmed sighting ends the gathering and preserves the evidence you already have. If nobody sees you, go back to your launch after the third photograph.

</details>

## Two ways home

| Music room | Motor pool |
| --- | --- |
| ![Cantor at the piano](keyboard.webp) | ![Restored motor pool](sports.webp) |
| Cooling rig | East passenger pier |
| ![Dial puzzle in the boatworks](rig.webp) | ![The Argosy and its pier](yacht.webp) |

<details>
<summary>Show the route rules and departure shots</summary>

### The Argosy

Wear guest silk from the west dressing room, assembly hall checkroom or a sleeping guest. Go east through the side gate. **Hold E at the pier bell to call the passengers** without a blackout. Alternatively pull one breaker in the generator shed or basement. Either starts the same four-minute departure window. Getting caught starts it too.

While the alarm is quiet, wind the bell for 26 seconds of distraction. Cross to the red runner and hold E at the gangway. If a report countdown expires, three more Watchers come to the pier. **After that alarm, another player has to stay at the freight bell while you board.** A blackout cannot undo the report. That volunteer can still use the launch. The yacht leaves once.

![Red runner up the boarding ramp](ramp.webp)
![The Argosy pulling away from the pier](outward.webp)

### The launch

After the assignment or a crisis, try the ignition at the south jetty. Get the spare pump at the garage. Fit it to the left bench in the boatworks. Tap E to turn each valve and match the marks underneath. Hold E to test. A bad test makes noise and costs no parts. The tested pump goes in a free slot or waits on the bench.

Carry it to the launch and hold E to fit it. Survive the 26-second restart. The first passenger starts a 22-second boarding window. This route also works in darkness and after the yacht has left.

![Launch leaving the south jetty](runabout.webp)

Boarded players watch the remaining crew. When nobody can still escape, the closing shot shows who made it out and how much of the story survived.

</details>

## Reproduce the views

These are WebGPU renders. The household scenes use timed rehearsals. The offshore views use fixed camera positions along the departure animation. The journal is a browser capture from the production smoke test.

With Vite on port 5173, run the following in a second terminal.

```sh
npm run review -- camera slip port blades inspection4 keyboard sports rig yacht ramp exchange patron sitting upper outward runabout
REVIEW=1 npm run smoke
```

The views are written to `.review/`. The boatworks layout draws on the hull cradles and overhead timber storage in the [boatbuilding workshop photographs](https://en.wikipedia.org/wiki/Boat_building). The meshes are generated in Blender.

