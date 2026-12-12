# The Night Assembly

[Play and controls](../../README.md) · [Floor plans](../../README.md#inside-the-manor) · [Before the remodel](../phase3/rooms.md)

![An inspection in the front hall](inspection.webp)

## A night without interference

The player waits at the dock. A fixed camera observes the shared simulation with the same WebGPU renderer as the game. These are separate runs of the same clock, so you can visit the same moment in different rooms. Once you enter the house, the timings can change.

| Four seconds, at the gate | Four seconds, at the clinic |
| --- | --- |
| ![The gate Watcher at his post](bell.webp) | ![The orderly at admissions](rounds.webp) |
| **Four seconds, in the music room** | **Three minutes and forty seconds, at supper** |
| ![Cantor at the keys](keyboard.webp) | ![Guests at supper](rehearsal.webp) |
| **Six minutes and eighteen seconds, in the chapel** | **Six minutes and forty-five seconds, at the chapel piano** |
| ![Host waiting in the chapel](after.webp) | ![The cantor follows the host after supper](walkIn.webp) |

The host and cantor take different paths north. The time between their arrivals is useful for crossing the nave. The choir Watcher also changes posts. Listen at the doors before stepping through.

## Disguises

| West dressing room | Laundry |
| --- | --- |
| ![Silk waiting for the late guest](fitting.webp) | ![Repaired linen on the middle hook](exchange.webp) |
| **Net hut** | **Borrowed sleeves** |
| ![The Hush on the workbench](refuge.webp) | ![First-person costume and porcelain music box](hush.webp) |

The conspicuous repair gives you less time to retreat from a close inspection. The silk gives you a reason to be upstairs. The dresser and laundry worker can notice the missing clothes. A stolen role works best where its owner belongs. A lantern lifting towards eye level gives you a chance to back away.

## From the arcade to the private floor

| The host, a guest and a Watcher | The west reading desk |
| --- | --- |
| ![Mask and costume study in reception](assembly.webp) | ![Low book rest beneath the window](library.webp) |
| **Kitchen service** | **Games room** |
| ![Stove and pans](service.webp) | ![Brass pockets and felt under three shaded lamps](billiards.webp) |
| **Drawing room** | **Grand stair** |
| ![Facing chairs, tea and books](lounge.webp) | ![Recessed landing](stairs.webp) |
| **Portrait passage** | **Dressing table** |
| ![Portraits and timber doors](portrait.webp) | ![A stool below the mirror](vanity.webp) |
| **Music suite** | **Guest lodging** |
| ![Gramophone with brass horn](record.webp) | ![Half-unpacked travelling case](case.webp) |

## Clinic, staff quarters and workshops

| Arrival | Admissions |
| --- | --- |
| ![Clinic entrance from the drive](clinic.webp) | ![Admissions and records board](groundWard.webp) |
| **Ward key** | **Clinic stair** |
| ![The red tag inside a sliding drawer](admissions.webp) | ![Tiled stair below the clock](clinicstairs.webp) |
| **Mess** | **Staff bunks** |
| ![Long bench and place settings](staffhall.webp) | ![Bunks, partitions and lockers](dormback.webp) |
| **Motor pool** | **Chapel** |
| ![The service bay](garage.webp) | ![Nave and organ loft](chapel.webp) |

## Above and below the house

| Mask casting | Monitoring |
| --- | --- |
| ![Plaster moulds, casting chair and surgical lamp](casting.webp) | ![Observation floor](monitors.webp) |
| **Plant passage** | **Switch room** |
| ![Return pipe gauges](boiler.webp) | ![Switchboards and cable runs](switch.webp) |
| **Cold storage** | **Holding aisle** |
| ![Cold store and steel worktable](coldstore.webp) | ![Holding bay lights](cells.webp) |
| **Witness chamber** | |
| ![Empty seats around the candle ring](witness.webp) | |

## Reproduce the views

Start `npm run dev -- --port 5173`. With Chromium installed, run the following from a second shell.

```sh
npm run review -- bell rounds keyboard rehearsal after walkIn fitting
npm run review -- assembly inspection admissions hush service groundWard
npm run review -- --atlas portrait clinicstairs dormback staffhall monitors switch boiler coldstore cells
```

The first command advances a round from the dock. The other captures use selected camera and lighting settings. The entrance group, inspection, first-person sleeves, opened drawer and some task poses are staged for inspection. The game has no built-in photo overlay. The original 281-shot survey remains available as a historical comparison.
