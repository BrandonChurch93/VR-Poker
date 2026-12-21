# Requests between the two teams

A team that needs a change in the other team's folders writes it here. The lead passes it on (`kit/shared/quality-bar.md`, rule 48; folders in `kit/05-ARCHITECTURE.md`, Folders). Neither team edits the other's folders.

How a row is written: a number, the date and time in Mountain Time, who asks, whose folder, what is needed in one or two lines, why, and the state: open, done (with the commit) or declined (with the reason).

1. Dec 2, 2026, 3:38 AM MT. Asks: the room's owner (`agent/scenes-room`). Whose folder: `src/scenes/table/` (the table's owner).
   What: `ROOM` in `src/scenes/table/layout.ts` (now x0 -2, x1 2, z0 -2.3, z1 2.1, ceiling 2.6, "until the room unit gives the room's own") should read the room's shell from `src/scenes/room/layout.ts` (`shell`): xLeft -1.3, xRight 2.5, zBack -2.0, zOutside 2.0, ceiling 2.6.
   Why: the room was placed again under the fitted V1 (MEASURED: its left wall meets the back wall at x -1.26, 0.7 m nearer the table than the stand-in says), and the code that reads the stand-in `ROOM` works with walls that are not where the room's are. State: open.

2. Dec 2, 2026, 4:52 AM MT. Asks: the face player's owner (`agent/faces`; `src/faces/CONTRACT.md`, section 10). Whose folder: `pipeline/blender/look/` (the head's builder).
   What: in the head files, on the node `head`, `extras.eyeTurnDegrees { in, out, up, down }` and `extras.blinkShutAt { left, right }`; on the node `cigar` (a child of `head`), `extras.rideM`, one [x, y, z] in metres for each shape name at value 1, in the space of `head`, a shape not listed moves nothing; a point attribute `_PART` on the head (0 skin, 1 upper teeth, 2 lower teeth, 3 tongue, 4 gums, 5 the mouth's inside); all eight `eyeLook*` and both `eyeBlink*` on the rough head (B51); no point of an eyeball showing through a shut lid (its test is red on the rough head at `eyeBlinkRight` 1).
   Why: the live layer turns the eyes and blinks on every man every tick, the cigar must ride the lips, and the checks of kit/14 need to know which points are lips and teeth.
   State: open; passed to the head's builder Dec 2, 2026, 5:00 AM MT. Dec 2, 2026, 5:25 AM MT, MEASURED by the face player's owner on the head of `8a77c1c` (the work of `041ea20`): its reader finds `eyeTurnDegrees`, `blinkShutAt`, `partNumbers`, `ridesOn`, `rideM` (film 47 shapes, rough 51) and `_PART` on every point of both files; the rough head has all eight `eyeLook*` and both `eyeBlink*`. Still open: one point of `eyeball_R` (number 46, the inner lower corner) shows at `eyeBlinkRight` 1 on both files (a hole between the shut lids; shut at 1.05 film, 1.02 rough); the cigar's ride on the rough head is about a tenth of the film head's. Both passed to the head's builder at 5:28 AM MT.
3. Dec 2, 2026, 4:52 AM MT. Asks: the face player's owner. Whose folder: `src/scenes/sal|vince|donnie/`, `src/main.ts`, `src/capture/` (the engine's owner).
   What: each man's slice gives `startledAt` and `lastLineId`; `?mode=face` mounts the viewer with three lines (`import { mountFaceViewer } from "./faces/viewer"`; `mountFaceViewer({ container, config, man, lineId, stepped, url: import.meta.env.BASE_URL })`; `dispose()` on leaving); the take `review.hand`.
   Why: kit/14, sections 6 and 9; kit/11, section 8.
   State: open; in the engine owner's brief of 4:56 AM MT. The take `review.hand`: done on `agent/core` at `48eeaf3` (STATED by its owner, 5:22 AM MT). The viewer's three lines passed on Dec 2, 2026, 5:24 AM MT (`src/faces/` is on `main` since join 21).
4. Dec 2, 2026, 5:01 AM MT. Asks: the face player's owner. Whose folder: `config/` (the lead).
   What: the 34 numbers of `src/faces/CONTRACT.md`, section 7, as `faces.live.*`, each with its unit and reason; all STATED starting numbers.
   Why: a number that tunes the look lives in the config (kit/05, The config).
   State: open; the lead adds them at the join that lands the player on `main`.
5. Dec 2, 2026, 5:00 AM MT. Asks: the look's builder (`agent/world`). Whose folder: `src/capture/api.ts` and the folders that draw the men, the hands and the loose things (the engine's owner, the table's owner).
   What: `grade()` reads its numbers from one function in `src/world/`; the headset path applies the grade's gain, lift and saturation; what is drawn with a material that takes no light changes to the world's materials. The exact calls follow from the look's builder.
   Why: kit/04: one grade, one set of lights, for everything in the room.
   The exact calls (the look's builder, 5:21 AM MT): (a) `src/capture/api.ts`, `grade()`: `import { gradeNumbers } from "../world"` and `const g = gradeNumbers()` (fields `exposure`, `toneCurve`, `gain[3]`, `lift[3]`, `saturation`) in place of the reads of `look.exposure`, `look.toneCurve`, `look.grade`; (b) a thing that should be lit by the lamp and throw its shadow: `import { worldMaterial } from "../world"`; `mesh.material = worldMaterial("clay" | "wool" | "leather" | "satin" | "knit" | "denim" | "wood" | "steel", stage.tier)`; `mesh.castShadow = true`; `mesh.receiveShadow = true`.
   State: open; the engine's owner told Dec 2, 2026, 5:03 AM MT, and given the exact calls at 5:24 AM MT; done after `agent/world` is on `main`.
6. Dec 2, 2026, 5:04 AM MT. Asks: the lead for the manager (M31). Whose folder: `pipeline/sound/`, `public/audio/` (the sound's owner), `src/sound/` (the sound engine's owner), `tools/` (the tools' owner).
   What: `lufs` and `measure` on every piece of every bed, loop and music item, by the mixer's `levelLufs`; `src/sound/levels.ts` used by both players; the ranking pinned to `peakDb`; the test of the two players (B58).
   Why: the live game sets a bed as the mix does.
   State: open; all three owners told by 5:09 AM MT.
7. Dec 2, 2026, 5:30 AM MT. Asks: Sal's body builder (`agent/blender-sal`) through the lead. Whose folder: `config/` (the lead), `src/scenes/sal/puppet/picture.ts` and `src/scenes/table/layout.ts` (the engine's owner, the table's owner).
   What: two numbers that set how high a man sits are not in the config: `NOT_IN_CONFIG.vinceStandingM` (1.8, `picture.ts`) and `SEAT_HEIGHT_M` (0.45, `layout.ts`, line 139). Both go under the config key `seat`, each with its unit and reason, and the two files read them from there.
   Why: a number that places a man lives in the config (kit/05, The config); the built body, the stand-in and the table must sit a man by the same numbers.
   State: open; the lead adds the keys, the engine's owner changes the two reads.
8. Dec 20, 2026, 9:00 PM MT. Asks: the shop builder (B15438) through the lead. Whose folder: `src/faces/` (B15441, temporarily assigned exclusive playback owner under kit/05).
   What: the blade must lower the existing tonic shell where newly cut, not always through the middle.
   Why: match the clippers and tonic in kit/addenda/001-shop-lines.md.
   State: open; gameplay only.
9. Dec 20, 2026, 9:07 PM MT. Asks: the shop builder (B15458) through the lead. Whose folder: `src/faces/` (B15459, temporarily assigned exclusive playback owner under kit/05).
   What: on Vince's slicked hair, lay each new strip where the clippers passed and keep the earlier strips until regrowth or reset.
   Why: kit/13-SHOP.md section 5, clippers and tonic; G5.06 offers the other side.
   State: open; gameplay only.
