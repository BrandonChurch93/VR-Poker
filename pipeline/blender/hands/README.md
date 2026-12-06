# Phase 4 `hands` Unit — Sculpted Player Hands & Wristwatch

Deterministic Blender 5.3.0 builder (`build_hands.py`) for the player's left and right sculpted clay hands, indigo denim cuffs with outer-wrist tack buttons, and 1980s wristwatch on the left wrist.

## Rebuild

```bash
./pipeline/blender/hands/make_hands.sh both
# or individually:
./pipeline/blender/hands/make_hands.sh film
./pipeline/blender/hands/make_hands.sh rough
```

Outputs under `public/models/hands/`:
- `left-hand.film.glb`, `right-hand.film.glb`, `build.film.json`
- `left-hand.rough.glb`, `right-hand.rough.glb`, `build.rough.json`

## The two tiers' files

The film tier's file holds every part as a mesh of its own, each with its own material: the clay, the nails, the
denim cuff, its button, and on the left the watch's strap, case and face (7 meshes left, 4 right).

The rough tier's file is built for the rough tier's ruled share (B373, B390: both hands with their cuffs, the main
pass and the lamp's shadow pass counted, in 6 draws and 30,000 triangles):

- `<side>_hand`: the clay (`--roughRatio`, 0.06 of the film clay's triangles), the cuff, the nails, the button and on
  the left the watch's strap and case, ONE mesh with ONE material, `hand_rough`. Its pictures are the parts' own
  pictures laid side by side on one sheet (`ROUGH_SHEET_AT` in `build_hands.py`); each part's UVs are moved to its
  place and never turned, and each part's normal-map strength is already in the sheet. Two small pictures give each
  part its own shine (`KHR_materials_specular`). Each vertex says its part in the attribute `_PART`
  (`HAND_PART` in `src/hands/clay-pose.ts`): the sleeve's parts follow the forearm bone.
- `<side>_hand_shadow`: a coarser clay (`--shadowRatio`, 0.025) and the cuff, the same bones. It is never drawn as a
  mesh: `captureClayHandRest` puts it into `<side>_hand`'s geometry as a second range, which the lamp's shadow pass
  draws in place of the first. One draw in each pass.
- `left_watch_dial`: the watch's face, a mesh of its own with its own material and picture, on both tiers.

Not kept on the rough tier: the denim's sheen (one material cannot carry it for the cuff alone).
`--roughOne=0` builds the rough tier's parts apart, as the film tier has them.

## Skeleton & Coordinate Contract (`src/hands/skeleton.ts`)

- Exported with `export_yup=True` into the engine's exact WebXR wrist-local frame:
  - Origin `(0, 0, 0)` at `wrist`
  - Fingers point along `-Z`, forearm along `+Z`, dorsal `+Y`, palm `-Y`, thumb `+X` (left) / `-X` (right)
- Exact 25-joint hierarchy matching `src/hands/skeleton.ts`:
  - `wrist`
  - `thumb-metacarpal`, `thumb-phalanx-proximal`, `thumb-phalanx-distal`, `thumb-tip`
  - `{index,middle,ring,pinky}-finger-{metacarpal,phalanx-proximal,phalanx-intermediate,phalanx-distal,tip}`
- The watch: see "The watch's seat" below. (The stand-in box's `DRAWN.watchAtM = [0, 0.018, 0.035]` is an older number in the wrist's frame; it is not where the built watch sits.)
- The thumb's size (ruling B541 (3), `tests/hands.size.test.ts`): bones 30.0, 24.0, 25.5 mm (`HAND.thumbBones`, the same
  three numbers in `build_hands.py`); the clay ends about 6 mm beyond the tip joint, so tip to end joint is 31.3 to
  31.5 mm, 0.352 to 0.354 of the game's card's long side (H5: 0.367); 19.8 to 20.5 mm across, 0.312 to 0.322 of the
  card's short side (H5: 0.309). Change a bone's length in both files, rebuild, then
  `npx tsx pipeline/look/bench/hands_tools/hold_fit.ts --refit 1 --side left` (and `right`) gives the card fan's rows
  for `src/hands/grips.ts` again. The knuckle row (92 mm, 1.45 of the card's short side) has no bar: H5's is behind
  its cards.
- No rings on either hand (settled rule S9). No real brands or logos on the watch dial.
- All procedural PBR textures use explicit IEC 61966-2-1 sRGB-to-linear conversion before linear mixing and encode back to sRGB for albedo maps (roughness/normal maps are linear `Non-Color`).

## The watch's seat (hand-over to whoever draws a watch on the wrist; ruling B561 (3), B569)

One watch, one strap. This file keeps the strap (`left_watch_strap` on the film tier, `_part` 4 of `left_hand` on the
rough tier), wrapped round the arm. Its own case and face (`left_watch_case`, `left_watch_dial`; `_part` 5 on the rough
tier) are not drawn while the page's watch is: `showClayWatch(rig, !pageWatchDrawn(world))` in `src/hands/built.ts`.
The page's watch is drawn while `world.ui.watchUp || world.ui.helpOpen` (`pageWatchDrawn`).

The one named place: `WATCH_SEAT` and `watchSeat(world.hands.left.wrist)` in `src/hands/watch-seat.ts` (also exported
from `src/hands`). Nobody else holds a number for it.

| what | value | where it comes from |
| --- | --- | --- |
| bone it rides | `forearm` (the sleeve's bone of `clay-pose.ts`: stands at the wrist's bone, turned by the wrist's bend, `sleeveAim`) | `splitForearm` |
| place in that bone's frame | 0, 20.5, 12.5 mm (+y out of the back of the arm, +z up the arm, -z to the fingers): the middle of the strap's outer face, where a case's back lies | `WATCH_CENTER_B`, `build_wristwatch` in `build_hands.py` |
| turn | none against that bone: the face looks along its +y, twelve o'clock is the maker's choice about +y | the same |
| place in the wrist's own frame, at rest | -2.9, 21.9, 9.3 mm; the bend is 17.1 degrees | measured Dec 5, 2026, `restPose` |
| place in the wrist's own frame, watch raised | 4.8, 18.5, 14.6 mm; the bend is 21.8 degrees | measured Dec 5, 2026, `watchPose`, eye (0, 1.2, 0.9) |
| strap | 17.5 mm wide along the arm, 3.0 mm thick; its middle line runs through the seat | `STRAP_W`, built file |
| this file's own case | 31.6 mm across, 41.6 mm across the lugs along the strap, bezel's top 3.0 mm off the seat | built file |
| this file's own face | 27.2 mm across, 2.1 mm off the seat | built file |

Because the place moves in the wrist's own frame as the wrist bends (7.7 mm sideways between the two poses above), a
watch placed by a fixed number in the wrist's frame stands off the strap; `watchSeat()` gives the pose in the room with
the bend in it. `tests/hands.one-watch.test.ts` holds `WATCH_SEAT` to the built files of both tiers.

The cuff over the watch (rulings B561 (4) and B732 (4); Dec 5, 2026). The built files still have the lip dipping
back up the arm at the watch (`WATCH_LIP_BACK_M`; measured on the files 22.1 mm rough, 22.2 mm film). It is mended
as a hand is made ready, not in the files: `src/hands/clay-pose.ts` draws the cloth forward there to one level round
the arm (`CUFF` of `src/hands/sleeve.ts`; the lip then differs 3.3 mm rough and 3.5 mm film round the arm), and gives
the band with its button a bone of its own, which rides 36 mm back up the forearm when the watch's face is turned to
the seat's eyes and brought near them (`cuffRide` of `src/hands/watch-seat.ts`), and at no other time. It is read off
the wrist's pose alone. `tests/hands.cuff.test.ts` holds it on both tiers. Standing fault: a rebuild of the files
with a level lip would let the mend at making-ready go; the right hand's cuff has no dip and no ride.

The arm's end (ruling B823; Dec 5, 2026). The built sleeve ends in a flat cap 0.52 m from the wrist, and a head that
turns brings it into its own picture. The files keep the cap. As a hand is made ready every material that draws
cloth within 0.10 m of the cap is given a rule in its own programs (`thinSleeveEnd` of `src/hands/clay-pose.ts`,
`SLEEVE.thinM` and `SLEEVE_THIN_GLSL` of `src/hands/sleeve.ts`): by a fixed pattern of 4 by 4 picture points the
cloth is left undrawn more and more toward the end, and wholly at the cap. No blending, no draw, no shape and no
file added. `tests/hands.upper-arm.test.ts` holds it on both tiers. Standing faults: the lamp's shadow pass is not
thinned, so the arm's shadow keeps its end; the cloth is drawn on both sides, so where the near wall is thinned the
inside of the far wall shows through it.

The sleeve's ease (ruling B866 (1); Dec 5, 2026). The solved elbow swings as far as 31.0 degrees in one tick when a
hand turns over (the right sleeve, a look after a show). The right sleeve is drawn on the mean of the solved lines of
its tick and the seven before it (`SLEEVE.easeTicks`, `sleeveAimDrawn` and `armAimDrawn` of `src/hands/sleeve.ts`):
13.7 degrees a tick at the most over the four nights, 0 arm-ticks over 15 (`tests/hands.arm.test.ts`). The seven
earlier ticks' wrists come in the frame (`FrameInfo.wristsBefore` of `src/core/world.ts`): a capture reads them from
the take (`wristsBeforeAt` of `src/capture/worldtake.ts`), and in live play the night keeps them as it steps
(`keepWrists`, called from the engine's `after`). Nothing of it is in the world's state, and a still at T is the same
arm whether T was reached by the whole night, from the take alone, or stepped from T - 8
(`tests/hands.ease.test.ts`). The left sleeve is drawn on its own tick's line (8.0 degrees at the most), so the
watch's seat on it is where the words' watch reckons it. While the right hand turns over, the drawn sleeve trails the
solved one for a few ticks (by as much as 60.3 degrees on the mean line alone, where the wrist's whole bend was 83.3
degrees against 70.7 on the solved line).

The wrist's bend as drawn (ruling B904 (1); Dec 5, 2026). The drawn sleeve's line stands no more than 75 degrees off
the hand's own (`SLEEVE.wristBendMostDeg`). Where the mean line would pass that, it is brought toward the tick's solved
line along the arc between them by the least amount that holds it (`sleeveBrought` says how far), and on such a tick
alone the sleeve's turn may pass 15 degrees. Measured over the four nights: 0, 3, 3 and 3 such ticks (seeds 1987, 2,
5, 9; the test's bar is 20 a night), the turn past 15 on one of them (17.0 degrees, seed 9 tick 7167); the wrist's
bend 74.999 degrees at the most; the drawn sleeve off the solved one by 55.1 degrees at the most
(`tests/hands.arm.test.ts`).

The button (ruling B575 (3)): what a fingertip presses is `watchButton(wrist)` of `src/hands/watch-seat.ts`, the
middle of the watch's top (3.0 mm off the seat, 0.9 mm over the face's middle), in the left wrist's frame for that
wrist's pose, with the way out of the face. `handsTuning.watchButton` is the same place with the sleeve straight and
holds no number of its own. `tests/hands.watch-button.test.ts`. Until Dec 5, 2026 it stood at `[0, 0.022, 0.035]`,
22.5 mm up the arm from the watch.

Standing fault: the watch's two stand-in balls against the table (`HAND.watchColliders`, `src/hands/skeleton.ts`) are
still numbers in the wrist's frame. The first stands at the old place, 22.5 mm up the arm. The second stands over the
case with the sleeve straight and does not follow the seat as the wrist bends, so with the watch raised the pressing
fingertip's ball reads 0.86 to 1.28 mm inside it while its pad is 0.5 mm off the watch's real top. They were to
follow the seat in the sleeve's commit (B561 (4): the collider follows); the cuff's commit of Dec 5, 2026 does not
move them, since a ball moved against the table can move a pose: that is a commit of its own, with its line ticks.

## Bench & Comparison Sheet

```bash
node pipeline/look/bench/hands_pass1/run_hands_pass1.mjs
python3 pipeline/look/bench/hands_pass1/make_sheet.py
```

Writes `pipeline/look/bench/hands_pass1/hands_pass1_vs_H1_H5.jpg` rendered in the live Three.js scene under live `L3` lighting (zero overrides), comparing `film` and `rough` at rest, `film` at `lamp.knock` far point (`+0.153983 rad`), close-ups, and grip poses against read-only copies of `H3`–`H5` (no `H1`/`H2` exist in `references/approved/`).
