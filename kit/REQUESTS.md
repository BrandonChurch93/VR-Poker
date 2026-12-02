# Requests between the two teams

A team that needs a change in the other team's folders writes it here. The lead passes it on (`kit/shared/quality-bar.md`, rule 48; folders in `kit/05-ARCHITECTURE.md`, Folders). Neither team edits the other's folders.

How a row is written: a number, the date and time in Mountain Time, who asks, whose folder, what is needed in one or two lines, why, and the state: open, done (with the commit) or declined (with the reason).

1. Dec 2, 2026, 3:38 AM MT. Asks: the room's owner (`agent/scenes-room`). Whose folder: `src/scenes/table/` (the table's owner).
   What: `ROOM` in `src/scenes/table/layout.ts` (now x0 -2, x1 2, z0 -2.3, z1 2.1, ceiling 2.6, "until the room unit gives the room's own") should read the room's shell from `src/scenes/room/layout.ts` (`shell`): xLeft -1.3, xRight 2.5, zBack -2.0, zOutside 2.0, ceiling 2.6.
   Why: the room was placed again under the fitted V1 (MEASURED: its left wall meets the back wall at x -1.26, 0.7 m nearer the table than the stand-in says), and the code that reads the stand-in `ROOM` works with walls that are not where the room's are. State: open.

2. Dec 2, 2026, 4:52 AM MT. Asks: the face player's owner (`agent/faces`; `src/faces/CONTRACT.md`, section 10). Whose folder: `pipeline/blender/look/` (the head's builder).
   What: in the head files, on the node `head`, `extras.eyeTurnDegrees { in, out, up, down }` and `extras.blinkShutAt { left, right }`; on the node `cigar` (a child of `head`), `extras.rideM`, one [x, y, z] in metres for each shape name at value 1, in the space of `head`, a shape not listed moves nothing; a point attribute `_PART` on the head (0 skin, 1 upper teeth, 2 lower teeth, 3 tongue, 4 gums, 5 the mouth's inside); all eight `eyeLook*` and both `eyeBlink*` on the rough head (B51); no point of an eyeball showing through a shut lid (its test is red on the rough head at `eyeBlinkRight` 1).
   Why: the live layer turns the eyes and blinks on every man every tick, the cigar must ride the lips, and the checks of kit/14 need to know which points are lips and teeth.
   State: open; passed to the head's builder Dec 2, 2026, 5:00 AM MT.
3. Dec 2, 2026, 4:52 AM MT. Asks: the face player's owner. Whose folder: `src/scenes/sal|vince|donnie/`, `src/main.ts`, `src/capture/` (the engine's owner).
   What: each man's slice gives `startledAt` and `lastLineId`; `?mode=face` mounts the viewer with three lines (`import { mountFaceViewer } from "./faces/viewer"`; `mountFaceViewer({ container, config, man, lineId, stepped, url: import.meta.env.BASE_URL })`; `dispose()` on leaving); the take `review.hand`.
   Why: kit/14, sections 6 and 9; kit/11, section 8.
   State: open; in the engine owner's brief of 4:56 AM MT; the viewer's lines passed on when `src/faces/` is on `main`.
4. Dec 2, 2026, 5:01 AM MT. Asks: the face player's owner. Whose folder: `config/` (the lead).
   What: the 34 numbers of `src/faces/CONTRACT.md`, section 7, as `faces.live.*`, each with its unit and reason; all STATED starting numbers.
   Why: a number that tunes the look lives in the config (kit/05, The config).
   State: open; the lead adds them at the join that lands the player on `main`.
5. Dec 2, 2026, 5:00 AM MT. Asks: the look's builder (`agent/world`). Whose folder: `src/capture/api.ts` and the folders that draw the men, the hands and the loose things (the engine's owner, the table's owner).
   What: `grade()` reads its numbers from one function in `src/world/`; the headset path applies the grade's gain, lift and saturation; what is drawn with a material that takes no light changes to the world's materials. The exact calls follow from the look's builder.
   Why: kit/04: one grade, one set of lights, for everything in the room.
   State: open; the engine's owner told Dec 2, 2026, 5:03 AM MT.
6. Dec 2, 2026, 5:04 AM MT. Asks: the lead for the manager (M31). Whose folder: `pipeline/sound/`, `public/audio/` (the sound's owner), `src/sound/` (the sound engine's owner), `tools/` (the tools' owner).
   What: `lufs` and `measure` on every piece of every bed, loop and music item, by the mixer's `levelLufs`; `src/sound/levels.ts` used by both players; the ranking pinned to `peakDb`; the test of the two players (B58).
   Why: the live game sets a bed as the mix does.
   State: open; all three owners told by 5:09 AM MT.

