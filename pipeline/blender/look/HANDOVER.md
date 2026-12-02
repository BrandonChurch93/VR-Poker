# Hand-over: Sal's head (pipeline/blender/look), head_builder_four

Written 2 December 2026, Mountain Time. Branch `agent/blender-look`. This builder worked from 6:28 AM to
8:13 AM. It replaces head_builder_three's note (in git history: `git show 39da6afc:pipeline/blender/look/HANDOVER.md`).
Every number is marked MEASURED (a command printed it), STATED (set by hand, read by eye or taken from a
message) or UNKNOWN. Nothing here says a face is good or finished: the lead gives each sheet to fresh
reviewers. No mouth shape is proven by a talking clip (addendum 009, section 4).

## What is pushed

Tip of `agent/blender-look`: see `git log -1` (the commit that adds this file). The base the reviewers
compare against is ad65ac4 (the middle row of every sheet). Commits of this session, oldest first:

| Commit | What |
|---|---|
| 1317fa2 | `tests/look.winding.test.ts` (the eyeballs, teeth, tongue and cigar face out; skips where no head is built) |
| 70a52f5 | the lower face from named forms (`sculpt.forms`, `formsFrame`, `formsKeep`); the two ramps that widened the under-jaw and neck (1.19; 1.52/1.45) deleted |
| 22f27c0 | fault 18, first mend: the thumb marks stop at the lids; `LOOK_DUMP` also writes `close`, `eyes` |
| 86d4769 | merge of origin/agent/faces 4c3acf4 (the lead asked: the faces' check with its jaw line) |
| 4369213 | `sculpt.jawSwing`: below the lips the jaw's shapes are the lower teeth's stiff swing, other shapes the template's move times the teeth's scale. The faces' jaw check 29 of 30 to 30 of 30 |
| 4991aca | the F and V distance and the lips' opening: `cigar.acrossFromMiddleM`, `cigar.axisOnTheLipLine`, `speechJawShare` 1.19 |
| 7a9eba8 | fault 18, the cause: the groove under each bag began at full depth on the nose's side wall; `fadeEndsM` on a crease |
| 09054da | the hanging cheek's outward move 0.03/0.045 of the width to 0.01/0.015 |
| b102d6e | the eyes: upper lid's roll 7 to 9 mm out, the pouch 10.5 to 14 mm out; the groove's ends fade over 16 mm |
| b4f8755 | the cigar's ride from the 24 skin points nearest it (`cigar.rideFromNearestSkinPoints`) |
| 7b7dcd4 | the lower gum goes with its row of teeth (`mouthPartsShiftM.gums_lower`); README and RESULTS |
| (the tip) | this file; `cigar_skin.py`, the cigar against the skin read from outside the ride |

Merges of origin/main between them (f18dc06, 2490b8d, 1db259f, 8f46980, a66dac7 and the last one) each end with the
trailer. One old fault stays: the merge commit c2865ba (before this session) has no trailer; it was not
rewritten (merge only, never force).

The head files are not committed (the rule before the Look lock; ruling B91: the shipped heads will live at
`public/assets/men/<man>-head.film.glb` and `.rough.glb`, written only at the Look lock). Nothing is under `public/`.

## What must stay as it is

- The one command: `pipeline/blender/look/rebuild_all.sh --only=ict_facekit`.
- The three files it writes: `out/work/look/ict_facekit/sal-head.film.glb`, `sal-head.rough.glb`, `record.json`.
- The 68 shape names (the 52, the 15, `sal_cigarClench`). Film head at most 30,000 points (now 17,777), rough at most 8,000 (now 7,902).
- Read by other builders by NAME: node `head` extras `eyeTurnDegrees` (`in 30, out 32, up 22, down 26`),
  `blinkShutAt` (`left 1.0, right 1.0`), `partNumbers`; node `cigar` extras `rideM` (metres, Y up, +Z front,
  one move for each shape) and `ridesOn: "head"`; point attribute `_PART` on mesh `head` (0 skin,
  1 teeth_upper, 2 teeth_lower, 3 tongue, 4 gums, 5 mouth_interior). The face player's test counts the
  eyeball's 240 front points an eye: a highlight must be its own small mesh, and the lead is told before a
  count changes. If a name, a path, a count or the command must change, tell the lead before the push.
- `pipeline/blender/sal/sal.json` is this owner's file (decision B16). Nobody else writes it. This owner
  writes nothing outside `pipeline/blender/look/`, that file, `tests/look.<what>.test.ts` and one line of
  `package.json` for each npm script added. `pipeline/faces/` is the faces' owner's.
- `references/approved/` is never opened for writing. Work on the copies under `out/work/`.
- B70, after every change: read `jawOpen`'s stretch, `mouthClose` with `jawOpen`, the upper teeth through
  the skin at rest, `cigar_lip_line_mm`, run the gate, and run the faces' check (`npm run faces -- check`):
  its pass line is 30 of 30 jaw lines at or over 0.5; the lips' opening and the F and V distance no worse
  than 2aa71f1 (26.68 mm; median 1.66 mm). The check is not changed to fit the head.

## Every command, with its minutes (MEASURED on this machine, 4 cores)

| Command | Time | What it gives |
|---|---|---|
| `pipeline/blender/look/rebuild_all.sh --only=ict_facekit` | 2 min 29 s to 2 min 42 s once Blender (`.tools/blender`) and the template are there | both head files, `record.json`, stills, the stretch table, the teeth-and-tongue table, the winding check |
| `LOOK_DUMP=out/work/try.npz .tools/blender/blender --background --factory-startup --python pipeline/blender/look/build_head.py -- config/showcase.json Sal ict_facekit out/work/try --stills=presets --samples=16 --through --export` | 45 s (18 s without `--export --through`) | the four preset stills at 16 samples, both head files, the record, and the dump (points before and after, parts, triangles, every shape as built) |
| `FACES_HEAD_DIR=<folder with the two glb> npx vitest run tests/faces.head.test.ts tests/look.winding.test.ts` | 1 to 2 s | the gate: 12 tests (8 of the face player on the two files, 4 of the winding). It prints the cigar's ride lines |
| `npm run faces -- check` | 5 s | the faces' check. It ALWAYS reads `out/work/look/ict_facekit/` (`FACES_HEAD_DIR` moves only the head test): copy a quick build's two glb and record there first, or run the one command |
| `python3 pipeline/blender/look/measure_face.py F1=<copy of F1's rest panel>,chin=0.83 base=<still> now=<still> --out=overlay.png --json=numbers.json` | 2 s | the outline's width at each twentieth of the height and where the features sit |
| `python3 pipeline/blender/look/before_after_sheet.py out/work/look/ref/F1.png <middle row stills folder> <bottom row stills folder> <out path without ending>` | 3 s | the three-row sheet, one JPEG 1568 wide and the full PNG |
| `python3 pipeline/blender/look/check_winding.py <film.glb> <rough.glb>` | 1 s | which way the eyeballs, teeth, tongue and cigar face (the one command runs it) |
| `python3 pipeline/blender/look/cigar_skin.py <film.glb> <rough.glb>` | 5 s a file | the cigar's own mesh points against the skin at `jawOpen` 0 to 1 and three visemes, clench at 1: the least distance and the points in the flesh (step 0 below). Needs numpy and scipy |
| `npx tsc --noEmit` | under 1 min | types |
| `npx vitest run` (whole, alone on the machine) | 4 min 54 s to 6 min 10 s | run once on 7b7dcd4 at 7:48 AM, nothing heavy beside it: 100 files passed of 100; 1,199 tests passed of 1,199; none failed, none skipped (the head was built, so `tests/look.winding.test.ts` ran). Run a second time at 7:56 AM on 7e4cad5 (after the merge of origin/main f7d299f, which brought new test files): 111 files passed of 111; 1,266 tests passed of 1,266; 6 min 10 s |

The copy of F1's rest panel is the first of the four equal columns of `out/work/look/ref/F1.png`. The
middle row of every sheet is the stills of ad65ac4: `git worktree add ../wt_base ad65ac4`, the one command
there (2.5 min), keep its `stills` folder; remove the worktree after.

## The numbers of the head as pushed (full build of the tip; all MEASURED unless marked)

| What | ad65ac4 (base) | The tip |
|---|---|---|
| Film head: points, names, bytes | 17,777, 68, 7,403,016 | 17,777, 68, 7,402,392 |
| Rough head: points, names, bytes | 7,898, 53, 2,563,512 | 7,902, 53, 2,561,376 |
| Gate (8 of the face player + 4 winding) | 8 of 8 | 12 of 12 |
| Stretch `jawOpen` | 3.159 | 3.08 |
| Stretch `mouthClose` with `jawOpen` | 2.026 | 2.015 |
| Stretch `mouthClose` alone | 10.505 | 8.76 |
| Stretch `mouthRollUpper`, `mouthRight`, `mouthLeft` | 3.469, 3.251, 3.067 | 3.287, 3.182, 3.041 |
| Stretch, median of 65 shapes | 1.661 | 1.695 |
| Through at rest: upper teeth | 6 of 280 | 6 of 280, 1.15 mm (kit/14 section 9 NOT met) |
| Through at rest: lower teeth, tongue | 0, 0 | 0, 0 |
| Through `viseme_FF`: upper, lower | 9; 4 (0.67 mm) | 0; 20 (2.8 mm) |
| Through `viseme_PP`: upper | 31 (1.96 mm) | 2 (0.21 mm) |
| Through `viseme_aa`: upper | 21 (1.82 mm) | 24 (2.15 mm) |
| Shapes adding points through, sum | 792 (sum) | 40 shapes, 762 |
| Jaw line of `npm run faces -- check` | 29 of 30; lowest 0.47, median 0.702 | 30 of 30 at or over 0.5; lowest 0.66, median 0.782 |
| INFO line: jaw point | 36.97 mm under the lip | point 966, 57.82 mm (33.38 down), 37.87 mm under the lower lip; `mouthShrugLower` lifts it 8.46 mm |
| Closures; lip-to-teeth by height | - | 31 of 31; 25 of 25 |
| Lips' opening (2aa71f1: 26.68 mm) | 22.96 mm | 26.81 mm |
| F and V distance, lowest to highest (median) (2aa71f1: 1.23 to 5.44 (1.66)) | 4.11 to 8.33 (4.74) | 0.24 to 5.33 (0.84) |
| Cigar at `jawOpen` 1, film: "they end ... apart" (2490b8d: 2.3 mm) | - | 0.0 mm; ride (0.0, -20.8, -13.3) mm |
| Cigar at `jawOpen` 1, rough | - | 1.6 mm; ride (0.0, -12.2, -7.3) mm |
| Cigar node: left of the middle, under the eye line, in front | 20.7, 66.1, 46.3 mm | 24.0, 63.8, 44.2 mm; `rideM` 46 shapes |

`cigar_lip_line_mm`: -, -, -3.65, -3.38, -4.65, -4.87, -2.70, -0.69, 0.69, 1.29, 1.29, 0.97.
Record: `viseme_aa` opens 27.01 mm, `jawOpen` 33.33 mm; lip to upper teeth at rest 2.98 mm, at `viseme_FF`
0.81 mm (all with the clench at 1). The film cigar's test reads the same 24 points the ride is made from,
so its 0.0 is near 0 by construction: it no longer checks the ride from outside.

`measure_face.py`, rows above 0.75 (F1 / base / the tip): 0.80: 0.688 / 0.679 / 0.693; 0.85: 0.706 / 0.673
/ 0.626; 0.90: 0.713 / 0.685 / 0.558; 0.95: 0.713 / 0.697 / 0.423. Outline's gap to F1, all rows: base mean
0.018, largest 0.033; the tip 0.044, 0.29. Rows 0.05 to 0.85: base 0.018, 0.033; the tip 0.023, 0.080.
The base column's "-" cells were not read by this builder: UNKNOWN.

## Where each thing is set

- The man's form: `pipeline/blender/sal/sal.json`, `sculpt`: `scale`, `dome`, `ops` (ramps, blobs, creases
  in the template's common frame BEFORE the sculpt; summed), `forms` with `formsFrame` and `formsKeep`
  (the lower face's named volumes, places as shares of the head), `lateOps` (index 1 the upper lid's roll,
  2 the pouch, 3 the groove under the bag with `fadeEndsM`), `reliefs` (brow, hair band, lip tint).
- The jaw: `sculpt.carriedAsTheJaw` (which shapes keep the template's move) and `sculpt.jawSwing`
  (`fromShare` 0.72, `toShare` 0.80, `lipShapesBelowAsTheTeeth`). Code: `build_head.py`, where
  `REC["jaw_swing"]` is written. Both must be kept whatever else is taken back.
- Teeth, gums, tongue: `sculpt.mouthPartsWidthShare` (0.85); `look.json`, `templates.ict_facekit.mouthPartsShiftM`
  (`teeth_lower` and `gums_lower`, each [0, 0.003, -0.008]: Blender's frame, 3 mm back, 8 mm down); `sal.json`, `tongue`.
- Speech: `speechJawShare` (1.19) in `sal.json`; `fit_speech` in `build_head.py` (P and F, the candidate
  weights are in the loops); record `speech_fit`, `mouth_checks` (all read WITH the clench at 1).
- The cigar: `sal.json`, `cigar`: `acrossFromMiddleM`, `axisOnTheLipLine`, `rideFromNearestSkinPoints`;
  code `builder_shapes` (the clench), `cigar_mesh`, `ride_ring` in `build_head.py`; record `cigar_lip_line_mm`,
  `cigar_corner_point`, `cigar_in_from_corner_mm`, `cigar_axis_raised_to_the_lip_line_mm`, `cigar_ride_ring`.
- The stand under the head (stills only): `sal.json`, `stand`. The presets of the stills: `sal.json`, `presets`.
- Blink fit: `fit_blink`, record `lids`. The neck's edge: record `neck_edge`.
- Landmarks of the common frame, mm (x to his left, -y front, z up; record `landmarks_common_frame_mm`):
  nose tip (0, -46.5, -35.3); lip line z -69.7; lower lip front (0, -32.1, -77.6); chin front
  (0, -25, -104.9); mouth corner (24.3, -17.9, -71.0); brow (21.2, -20.9, 27.5); eye line about z 0
  (STATED: read by head_builder_three; not read again this session).
- The camera of the stills looks along +Y: the viewer's right is +X, his left, the cigar's side.

## What is not done, in the lead's order

The lead's order (7:40 and 7:51 AM): step 0, the cigar's ride measured from outside; then the hole under the
cigar, the fold at frame 68's shapes, the dent under the lower lip, the teeth, the rough head's cigar at a
wide jaw; after them the rest of the list. What two pairs of fresh reviewers named (STATED
by the lead, on stills of row D1.79, the letters' way, builds of 2490b8d and 1db259f, each reviewer alone):
a dark hole under the cigar at the right of the lower lip in 15 frames (largest at 49, 131, 178; a pale
piece in it in 9), at frame 68 a folded, rolled-out lower lip with a separate lump beside the cigar, and a
square dent under the lower lip at frames 52, 63, 87, 167, 170, 174.

The shapes worn at those frames (MEASURED by faces_owner_two from the job the stills were drawn from; frames
at 60 a second). On every one: `sal_cigarClench` 1.000, `mouthFrownLeft/Right` 0.318, and below 0.2:
`mouthSmileLeft` 0.19, `cheekSquintLeft/Right` 0.17, `mouthSmileRight` 0.14, `mouthShrugLower` 0.07,
`mouthUpperUpLeft` 0.04, `mouthUpperUpRight` 0.02.

| Frame | Named | Mouth shapes |
|---|---|---|
| 49 | hole, largest | `viseme_TH` 0.800, `jawOpen` 0.290, `viseme_aa` 0.03 |
| 131 | hole, largest | `viseme_aa` 0.702, `jawOpen` 0.05, `viseme_I` 0.05 |
| 178 | hole, largest | `viseme_aa` 0.714, `viseme_PP` 0.20, `jawOpen` 0.06 |
| 68 | folded lower lip, lump beside the cigar | `viseme_U` 0.996, `jawOpen` 0 |
| 174 | square dent under the lower lip | `viseme_kk` 0.824, `jawOpen` 0.11 |
| 52, 87 | dent | `viseme_aa` 0.28 and 0.42, `jawOpen` 0.06 and 0.03 |
| 63 | dent | `viseme_kk` 0.73, `jawOpen` 0.09 |
| 167, 170 | dent | `viseme_O` 0.31; `viseme_RR` 0.51, `jawOpen` 0.04 |

UNKNOWN (faces_owner_two's words): which makes the hole, the `viseme_` shape alone or its sum with the
clench at the cigar's side. faces_owner_two's list of stills that would say which of the two it is (its
list, not drawn by anyone yet): `viseme_aa` 0.7; `viseme_TH` 0.8 with `jawOpen` 0.29; `viseme_U` 1;
`viseme_kk` 0.82; each one twice, with and without `sal_cigarClench` 1 and `mouthFrownLeft/Right` 0.318.

The rest face and the clench (the lead's question 4a, answered as written in README): `sal_cigarClench` at 0
is the face without the clench, lips shut. The clench at 1 parts the lips 12.5 mm at the cigar's place
(1,389 points move, the most 11.8 mm) (MEASURED). The stills' preset `neutral` is not the rest shape: it
wears `sal_cigarClench` 1, `mouthFrownLeft/Right` 0.4 and `mouthShrugLower` 0.6 (`sal.json`, `presets`).

### Step 0: the cigar's ride needs a measure from outside (the manager's word, 7:45 AM)

In the manager's words (STATED by the lead, 7:51 AM): "The cigar's ride: a test that reads the same 24 points
the ride is made from no longer proves it, as its builder says. Give it a measure from outside (other skin
points, or the stills at the widest jaw before a fresh reviewer) before that head is called passed." So no
head with `rideFromNearestSkinPoints` is called passed on the ride until that measure exists.

A first measure from outside was read at 7:54 AM (MEASURED; `python3 pipeline/blender/look/cigar_skin.py <head.glb> ...`,
added with this file; its output of 7:54 AM is the work file `out/work/h4/cigar_skin.txt`). It takes the 260 points of the cigar's own mesh
from the file, moves them by the file's `rideM`, and for each finds the nearest place on the skin's
triangles (`_PART` 0) with the shapes worn. "Least" is the smallest distance of a cigar point that is not
in the flesh. "Under" is the count of cigar points in the flesh (a ray from the point straight to the front
crosses the skin an odd number of times) and how far the deepest of them is from the nearest skin (a
negative number). Every row wears `sal_cigarClench` 1. "Before" is the build of b102d6e (the ride from the
lips' ring, the same rule as 1db259f; 1db259f itself was not built for this).

| Shapes (clench 1) | Film now: least; under | Film before: least; under | Rough now: least; under | Rough before: least; under |
|---|---|---|---|---|
| `jawOpen` 0 | 0.29 mm; 11, -11.51 | 0.29; 11, -11.51 | 0.22; 12, -11.91 | 0.22; 12, -11.91 |
| `jawOpen` 0.25 | 0.42; 0 | 1.04; 3, -11.24 | 0.82; 3, -10.72 | 1.24; 4, -12.55 |
| `jawOpen` 0.5 | 1.60; 0 | 3.44; 0 | 3.28; 0 | 3.81; 1, -9.70 |
| `jawOpen` 0.75 | 2.73; 0 | 7.33; 0 | 6.91; 0 | 6.03; 0 |
| `jawOpen` 1 | 4.70; 0 | 10.06; 0 | 9.66; 0 | 8.28; 0 |
| `viseme_aa` 1 | 3.85; 0 | 7.47; 0 | 7.29; 0 | 6.32; 0 |
| `viseme_O` 1 | 4.41; 4, -8.73 | 1.27; 0 | 4.95; 0 | 3.85; 0 |
| `viseme_U` 1 | 2.39; 6, -12.44 | 1.93; 6, -6.20 | 2.17; 8, -11.23 | 1.37; 7, -14.33 |

What this says, and no more:
- The face player's line "they end 0.0 mm apart" is not the cigar's distance from the skin. By this
  measure the film cigar's surface is 4.70 mm from the nearest skin at `jawOpen` 1 (10.06 before the ride
  was changed), and 0.29 mm at `jawOpen` 0.
- On the ROUGH head the cigar is FARTHER from the skin than before at `jawOpen` 0.75 and 1 and at
  `viseme_aa` and `viseme_O` (9.66 against 8.28 mm at `jawOpen` 1). The lead's bar of 7:33 AM ("no farther
  from the skin beside it than on 2490b8d ... on the film head and on the rough one") was read with the
  test's line (1.7 to 1.6 mm); by this measure it is NOT met on the rough head.
- On the film head at `viseme_O` 1 four cigar points now stand in the flesh (none before) and the least
  distance of the others went from 1.27 to 4.41 mm; at `viseme_U` 1 the deepest point is 12.44 mm in
  (6.20 before). `viseme_U` is the shape of frame 68 (the fold and the lump).
- Limits: 260 points, not the cigar's whole surface; nearest place, not a ray along the cigar's own
  outward direction; "under" by one ray to the front; no still was drawn; 2490b8d and 1db259f were not built.

Still to do for step 0 (the lead's list): the same by rays from the cigar's surface along its outward
direction if the nearest-place reading is not taken; and four stills at `jawOpen` 1 with the clench (front,
three quarter, side from his left, from the player's eye) of 1db259f and of the tip, same framing, for two
fresh reviewers. For 1db259f: `git worktree add ../wt_1db 1db259f`, the one command there (2.5 min).

### The open steps, in the lead's order (7:40 and 7:51 AM)

1. The hole under the cigar. Two things were changed for it, both AFTER the reviewers' stills; whether the
   hole is still there on stills of the tip is UNKNOWN (no talking still was drawn by this builder).
   - The cigar's ride (b4f8755): at the frames' own shapes the film cigar now sits lower than on 1db259f by
     4.4 mm (frame 49), 5.1 mm (131), 5.2 mm (178), 4.0 mm (68), 2.5 mm (174) (MEASURED from `rideM` of the
     two files).
   - The lower gum goes with its row of teeth (7b7dcd4; `look.json`, `mouthPartsShiftM.gums_lower`).
     Before, the lower gum's front stood up to 6.0 mm ABOVE the lower teeth's top edge at the middle (at
     rest: gum z -62.8 mm, teeth -68.8 mm), because the row had been set 8 mm down without it. Now at rest
     the gum's top is 3.7 mm under the teeth's edge and 4.2 mm behind their front.
   - What a ray from the front first meets at frame 131's shapes (4 mm steps, 6 to 38 mm left of the
     middle; the place is given as its y: the front is negative, the lips' skin beside the opening stands
     at y -22 to -41 mm). Before: the gum across the whole opening, its front at y -8 to +26 mm in the
     lower three rows; the lower teeth on 3 rays. Now: the lower teeth on 9 rays (y -12 to +15, the lowest
     8 mm of the opening), the gum's front at y +6 to +11 on 4 rays just above them, and above that the gum
     mesh at y +15 to +84. Tables: `out/work/h4/gap_frame131_before_the_gum.txt`, `gap_frame131_now.txt`,
     `gap_under_the_cigar_jawOpen1.txt` (b4f8755) (work files).
   - With the gum's move: gate 12 of 12; `jawOpen` 3.08, the pair 2.015, rest upper 6, the cigar's line and
     the F and V distance did not move (MEASURED).
   - SEEN on the laugh's still after the gum's move: the pink slab inside the mouth sits lower; a small
     pale piece under the cigar's lower edge, between the cigar and the lower lip, not SEEN before
     (`out/work/h4/laugh_sheet6.jpg`). Which mesh it is: UNKNOWN (the lower teeth are the first guess).
   - Still open: over most of the opening the first surface met is the gum mesh's far wall, at y +48 to
     +84 mm (the template's gum mesh reaches back to y +84 mm; its clay is pink, `CLAY`, `gums`
     (0.55, 0.25, 0.25)), not the mouth's dark inside and not the tongue. Untried: a dark clay for the
     gum's points behind y 0, or the mouth's inside brought in front of that wall.
     `out/work/h4/gap.py <dump.npz> <shape>=<value> ...` (work file) prints the table for any shapes.
2. The fold at frame 68's shapes (clench 1 with `viseme_U` 0.996): not looked at on a still. One number
   from step 0: at `viseme_U` 1 six of the cigar's points stand in the flesh, the deepest 12.44 mm in.
3. The square dent under the lower lip (clench 1 with `viseme_kk` 0.73 to 0.82, `viseme_aa` 0.28 to 0.71, `viseme_O`,
   `viseme_RR`, each with the clench): not looked at. UNKNOWN. One thing to read first: `sculpt.jawSwing`
   blends two rules between 0.72 and 0.80 of the head's height, just under the lower lip.
4. Teeth through lips.
   - Lower teeth in the lower lip at `viseme_FF`: 20 of 280 points, deepest 2.8 mm (ad65ac4: 4, 0.67 mm).
     They are the front faces of the lower front teeth (z -72.7 to -80.5 mm, x within 7.5 mm). The F's fit
     chooses `mouthRollLower` 0.3 and the roll drives the lip back through the row. One try, taken out
     (note in `fit_speech`): with rolls 0.0 and 0.15 allowed the fit chose roll 0 and shrug 0.6; lower teeth
     through 0, upper 4 (0.27 mm), but the lip stood 3.99 to 5.45 mm from the upper teeth at the F and V
     sounds (median 4.86; the aim is 1.66 or under). Untried: the lower row further back at rest
     (`mouthPartsShiftM.teeth_lower` and `gums_lower` together, y now 0.003) and read the F again; or a
     roll between 0.15 and 0.3.
   - Upper teeth at rest: 6 of 280, deepest 1.15 mm: kit/14 section 9 is NOT met at rest. The six points
     are the top row (the roots' edge, z -55.1 mm) of the upper front teeth, x within 10.2 mm, y -36.3 to
     -37.6: they stand in the upper lip's inner wall. Untried: `mouthPartsShiftM.teeth_upper` about 1.3 mm
     back (it will add about that much to the F and V distance, now median 0.84 mm), or thinning the upper
     lip's inner wall there.
   - `out/work/h4/thru.py <dump.npz> '(rest)' viseme_FF` (work file; the same ray rule as `through_table`,
     in numpy) lists the points; it gave the build's own counts (6; 20).
5. The rough head's cigar at a wide jaw. Its ride at `jawOpen` 1 is (0.0, -12.2, -7.3) mm against the
   film's (0.0, -20.8, -13.3): its 24 nearest skin points hold both lips. By step 0's measure its surface
   is 9.66 mm from the nearest skin at `jawOpen` 1 (8.28 before the ride was changed). What it shows under
   its cigar at a wide jaw: UNKNOWN (no still of the rough head was drawn). Untried: the rough head's ride
   taken from the film head's ride, or its points chosen on the lower lip's side only (on the film head a
   ring cut to the lower lip failed the gate: film 4.1, rough 15.1 mm).
   Also the cigar on both heads: the lips do not wrap it; `sal_cigarClench` parts the lips, the hole is
   not shaped round the cigar. In the laugh a dark gap is SEEN above it at his left corner.
   The cigar's rule for finding the lip line is touchy: after any push near the mouth read
   `cigar_lip_line_mm` and run the gate.
6. The eyes. Lid roll and pouch were raised once (b102d6e); no highlight mesh (the bright mark is the
   light's own reflection). The deeper groove (6 mm, 4 mm wide) brings fault 18 back. Untried:
   `shapeOps`, `browDown*`, crease depth 0.008 and width 0.0032; the nose bulb radius [0.02, 0.019, 0.02],
   move [0, -0.011, -0.014].
7. The old lower-face pushes into forms, one at a time: `sculpt.ops` still holds the jowl blobs, the
   groove, the double chin, the chin knob, the dimple, the hollow and the fold, under the forms.
8. The laugh: a tall open mouth with the tongue as a slab, no line of lower teeth (SEEN). Untried: preset
   `open laugh` `jawOpen` 0.5, `tongue.belowEdgeM` 0.013.
9. `mouthRollLower` alone drives the lip back through the lower row (over 200 points, 15 mm).
10. `mouthClose` alone: stretch 8.76 (it is only meant with `jawOpen`; the pair is 2.015).
11. Hair: a raised band of hair-coloured clay on the skin (`reliefs`, `fringe`). No strands or cards.
12. The outline. Rows 0.05 to 0.85 of the height: gap to F1 mean 0.023, largest 0.080 (the base 0.018,
   0.033). Rows 0.90 and 0.95 are his collar on F1 and the body's to cover (the lead's ruling, 7:33 AM):
   the neck stays as it is.
13. `speechJawShare` 1.19 is this builder's own choice; the lead let it stand as a means, the faces' check
    and the reviewers' stills judge it.

## The measure's limits

- `measure_face.py` reads the built mouth's width short (the lip line turns pale toward the corner).
- Its brow line takes in the temple's hair on the builds.
- F1's chin row is set by hand (0.83 of the picture, the same number as `sal.json`, `frame.chinShare`):
  the collar hides the chin's end. F1's rows 0.90 and 0.95 are collar (STATED by eye), his neck there UNKNOWN.
- It did not find the eye and mouth lines on P1's head (a laughing face): no tool number for P1's features.
- The face player's cigar test reads the same 24 skin points the ride is now made from: near 0 by construction.

## Exact next steps for a fresh owner

1. `git checkout agent/blender-look && git pull`, `npm ci`, then the one command (2.5 min). Check that the
   numbers above come out the same. Build the base's stills once (ad65ac4 in a worktree) for the sheets.
2. The gate (2 s) and `npm run faces -- check` (5 s): 12 of 12, and the jaw line 30 of 30.
3. Step 0 first (the cigar's ride from outside: `pipeline/blender/look/cigar_skin.py`'s table above, then the eight stills
   for two fresh reviewers). Then work down "What is not done" in its order, one change at a time. After each: a quick build (45 s), the
   B70 numbers, the gate, the faces' check on a copy, the measure (2 s); one full build before each sheet.
4. A sheet at every heartbeat: top row a copy of F1, the base and the head now in the other two rows, two
   JPEGs with the built rows swapped and neutral names, a key file, the PNG of the first, and the numbers.
5. Before every push: `git status --short references/approved` prints nothing; `git fetch origin`;
   `git merge origin/main` with a message that ends with the trailer; `npx tsc --noEmit`; the gate; then push.

## Work files (git-ignored, on this builder's machine only; a fresh clone does not have them)

`out/work/h4/`: `base/` (full build of ad65ac4), `old2aa/` (build of 2aa71f1), `b3` to `b5` (the builds
of sheets 3 to 5), quick builds `q13` to `q19` with their dumps, the sheets `sheet_h4_*`, helper scripts
(`rows.py` the B70 numbers from a dump and a record, `thru.py` the teeth through the skin point by point,
`gap.py` what a ray from the front meets first in the mouth's opening, `fv.mjs` and `open.mjs` the faces'
F and V distance and lips' opening on one glb, `sheet.sh` a whole sheet with its numbers). None is needed:
every number above can be made again with the commands of the table.
