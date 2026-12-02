# Hand-over: Sal's head (pipeline/blender/look), head_builder_three

Written 2 December 2026, Mountain Time. Branch `agent/blender-look`. The builder before this note worked
from 4:37 AM to 6:22 AM. Every number is marked MEASURED (a command of this folder printed it), STATED
(set by hand or taken from a message) or UNKNOWN. Nothing here says a face is good or finished: the lead
gives each sheet to fresh reviewers.

## What is pushed

Tip of `agent/blender-look`: see `git log -1` (the commit that adds this file's last numbers).
The commits of this session, oldest first:

| Commit | What |
|---|---|
| 65d2ac9 | rounds 1 to 5 of the first hour; the reviewers' base (the middle row of every sheet) |
| 041ea20 | the cigar clench parts the lips from the lip line; the face player's four requests; blink fit; mouth checks; the neck's edge levelled |
| fac828e | the lower face rebuilt under the chin (the stand had hidden it); lid fit made finer; P and F fitted on the mesh |
| 7ea4917 | first `measure_face.py` |
| 15a5058 | the rough head's cigar rides on its own lip ring; rough P and F fitted on the rough head |
| 69e898e | `measure_face.py` reads F1 with the chin's row set by hand |
| 2c2ff49 | round 6: the base shape moved by the measure's numbers; the jaw's shapes keep the template's move; tooth rows inside the mouth |
| 39da6afc | round 7: the eyeballs and all 28 teeth wound to face out, with `check_winding.py` run by the one command; each eye 4.5 mm further out; the iris brown with a black centre |

One fault: the merge commit c2865ba carries git's own message and no trailer line. It is pushed; it was
not rewritten (merge only, never force).

The head files are not committed (the rule before the Look lock). They are built by the one command.

## What must stay as it is

- The one command: `pipeline/blender/look/rebuild_all.sh --only=ict_facekit`.
- The three files it writes: `out/work/look/ict_facekit/sal-head.film.glb`, `sal-head.rough.glb`, `record.json`.
- The 68 shape names (the 52, the 15, `sal_cigarClench`). Film head at most 30,000 points, rough at most 8,000.
- Two other builders read the head by shape NAME and by these fields: node `head` extras `eyeTurnDegrees`
  (`in 30, out 32, up 22, down 26`), `blinkShutAt` (`left 1.0, right 1.0`), `partNumbers`; node `cigar`
  extras `rideM` (metres, Y up, +Z front, one move for each shape) and `ridesOn: "head"`; point attribute
  `_PART` on mesh `head` (0 skin, 1 teeth_upper, 2 teeth_lower, 3 tongue, 4 gums, 5 mouth_interior).
  If a name, a path or the command must change, tell the lead before the push.
- `pipeline/blender/sal/sal.json` is this owner's file (decision B16). Nobody else writes it.
- `references/approved/` is never opened for writing. Work on the copies under `out/work/`.

## Every command, with its minutes (MEASURED on 4 cores unless it says otherwise)

| Command | Time | What it gives |
|---|---|---|
| `pipeline/blender/look/rebuild_all.sh --only=ict_facekit` | 2.5 min (149 to 152 s) once Blender and the template are there | both head files, `record.json`, stills, the teeth-and-tongue table, both checks |
| `.tools/blender/blender --background --factory-startup --python pipeline/blender/look/build_head.py -- config/showcase.json Sal ict_facekit out/work/try --stills=presets --samples=16 --through` | 18 s | the four preset stills at 16 samples and a `record.json` with stretch, mouth checks and the teeth table; no exports |
| the same with `LOOK_DUMP=out/work/try.npz` in front | 18 s | also the points before and after the sculpt, the parts, the triangles and the jawOpen move (for the one who places a push) |
| `python3 pipeline/blender/look/measure_face.py F1=out/work/h3/F1_1.png,chin=0.83 base=<still> now=<still> --out=overlay.png --json=numbers.json` | 2 s | the outline's width at each twentieth of the height and where the features sit, F1 against the builds |
| `python3 pipeline/blender/look/before_after_sheet.py out/work/look/ref/F1.png <middle row stills folder> out/work/look/ict_facekit/stills <out path without ending>` | 3 s | the three-row sheet, one JPEG 1568 wide and the full PNG |
| `FACES_HEAD_DIR=out/work/look/ict_facekit npx vitest run tests/faces.head.test.ts` | 2 s | the face player's gate on the two head files (lids, own numbers, the cigar's ride) |
| `python3 pipeline/blender/look/check_winding.py <film.glb> <rough.glb>` | 1 s | which way the eyeballs, the teeth, the tongue and the cigar face; the one command runs it and fails if an eyeball faces its middle |
| `npx tsc --noEmit` | under 1 min | types |
| `npx vitest run` (whole, alone on the machine) | 4.6 min (275 s) | run once at 5:59 AM on the tip 54bcf063 with this file's changes not yet committed: 88 test files passed of 88; 1105 tests passed, 2 skipped (both in `tests/pipeline-faces.test.ts`), of 1107; exit 0 (MEASURED) |

`F1_1.png` is the first of the four panels of the copy `out/work/look/ref/F1.png` (cut it again with any
picture tool: four equal columns). The middle row of every sheet is the stills of 65d2ac9; build them by
checking out that commit in a worktree and running the one command there (2.5 min).

## The numbers of the head as pushed (full build of 39da6afc, all MEASURED)

Full build 147.8 s, exit 0. Sheet 5 is this head.

- Film head: 17,777 points, 68 shape names, 7,403,016 bytes. Rough head: 7,898 points, 53 shapes, 2,563,512 bytes.
- The face player's gate (`tests/faces.head.test.ts` of origin/agent/faces e25869a): 8 of 8 passed. This
  branch's older copy of that test: 4 of 4 passed.
- Lids: points of the eyeball showing in a blink 0, both eyes, both heads; `blinkShutAt` 1.0 and 1.0.
  The blink's scale found by the fit: film 1.08 left, 1.11 right; rough 1.05 left, 1.04 right.
- Cigar at jawOpen 1, distance between the file's ride and the skin beside it: film 2.5 mm, rough 1.9 mm.
- Winding (`check_winding.py`), the same in both files: each eyeball 696 of 696 triangles and 432 of 432
  stored point normals face out (before: 0 of 720 and 0 of 432); each tooth row 504 of 504 and 280 of 280
  (before: 0 and 0); tongue 178 of 192 and 108 of 108; cigar 356 of 396 and 260 of 260 (the others are
  flat ends, measured against the middle of the part's box; not inside out).
- Stretch p99 at value 1: median 1.661; 65 of 67 over 1.25. Five worst: mouthClose 10.505, mouthRollUpper
  3.469, mouthShrugLower 3.255, mouthRight 3.251, jawOpen 3.159. jawOpen with mouthClose 2.026.
  sal_cigarClench 1.792. tongueOut has no number (the skin does not move in it).
  The same from the record of 65d2ac9 built again in a worktree: median 1.670; 63 of 67 over 1.25;
  mouthClose 12.525, sal_cigarClench 4.160, mouthRollUpper 3.381, jawOpen 3.129, mouthRight 3.099; the
  pair 4.564. (An earlier message of this builder gave 3.099 for that jawOpen: 3.099 is its mouthRight.)
- Teeth and tongue through the flesh. At rest: upper row 6 of 280 points, deepest 1.15 mm; lower row 0;
  tongue 0. (Sheet 3: 64 and 26.) 40 of 68 shapes add points, 792 points summed. Worst: mouthRollLower
  211 points 15.1 mm; mouthRollUpper 89, 7.23 mm; viseme_nn 3, 6.4 mm; viseme_U 25, 4.38 mm; mouthLeft
  47, 4.19 mm. jawOpen 50, 2.81 mm; viseme_PP 28, 1.42 mm; viseme_FF 15, 0.88 mm.
- Mouth checks: lips' gap at rest 1.19 mm (slightly parted); open 24.31 mm (viseme_aa), 34.34 mm (jawOpen);
  viseme_PP gap -0.48 mm (the lips overlap by that much; the fit's window is 0 to 0.5 mm);
  viseme_FF: upper lip 4.24 mm above the upper teeth's edge (z -62.9 mm), lower lip's top 0.03 mm from
  that edge, lower lip to upper teeth point to point 2.53 mm (NOT touching; 5.46 mm at rest).
  No preset uses a value over 1.0.
- The measure against F1's rest panel (F1 / 65d2ac9 / this head), shares of the head's height from the
  crown: eye line 0.388 / 0.412 / 0.394; brow underside 0.366 / 0.390 / 0.373; brow line 0.312 / 0.259 /
  0.269; nose underside 0.562 / 0.601 / 0.581; mouth line 0.659 / 0.751 / 0.667; nose to mouth 0.097 /
  0.150 / 0.086. Shares of the face's width: nose 0.306 / 0.307 / 0.312; gap between the eyes' inner
  corners 0.277 / 0.259 / 0.262; mouth 0.355 / 0.333 / 0.203 (see the measure's limits below).
  Outline, width as a share of height at nineteen levels, gap to F1: mean 0.018, largest 0.033
  (65d2ac9: 0.076 and 0.291). Read the next section before trusting the rows from 0.75 down.
- F1's chin row is STATED (0.83 of the picture). Whether any of this is nearer to F1 as a face is for the
  reviewers: UNKNOWN here.

## Where each thing is set

- The man's form: `pipeline/blender/sal/sal.json`, `sculpt.ops` (ramps, blobs, creases, in the template's
  common frame BEFORE the sculpt; the pushes are summed), `sculpt.lateOps` (lids, pouches, laid over the
  stiff eye regions), `sculpt.reliefs` (brow, hair band, lip tint), `sculpt.scale`, `sculpt.dome`.
- `sculpt.carriedAsTheJaw`: the shapes that keep the template's own move, scaled as the teeth are. All
  other shapes are carried through the sculpt point by point.
- `sculpt.mouthPartsWidthShare`: the width of the tooth rows, gums and tongue against the widened jaw.
- `look.json`, `templates.ict_facekit.mouthPartsShiftM`: where the lower tooth row sits.
- The stand under the head (stills only): `sal.json`, `stand`.
- Blink fit (`fit_blink`), P and F fit (`fit_speech`), mouth checks, the cigar's ride: `build_head.py`.
  What they found is in `record.json` under `lids`, `speech_fit`, `mouth_checks`, `cigar_lip_line_mm`,
  `neck_edge`, `landmarks_common_frame_mm`.
- Landmarks of the common frame, mm (x to his left, -y front, z up; MEASURED, `landmarks_common_frame_mm`):
  nose tip (0, -46.5, -35.3); lip line z -69.7; lower lip front (0, -32.1, -77.6); chin front
  (0, -25, -104.9); mouth corner (24.3, -17.9, -71.0); brow (21.2, -20.9, 27.5); eye line about z 0.
- The camera looks along +Y: the viewer's right is +X, his left, the cigar's side.

## What is not done, in the lead's order

1. Eyes. The lid is thin and the under-eye is flat (SEEN by reviewers). The iris is now a brown disc
   (0.16, 0.085, 0.045 in `build_head.py`, `CLAY`) with a black centre. There is no built highlight: the
   bright mark on the eye is the light's own reflection. The lead's rule: a highlight is a small bright
   disc on the eye's own material or a tiny mesh, never a grey patch. Take care: the face player's test
   counts the eyeball's points (240 front points an eye), so a highlight mesh should be its own mesh or
   the count must be told to the lead first. Values written but never applied, as a starting point:
   in `lateOps` the pouch radius [0.019, 0.012, 0.009] and move [0, -0.014, -0.001], the groove under it
   depth 0.006 and width 0.004, the lid's roll move [0, -0.009, -0.0006]; in `shapeOps`, `browDown*`,
   the crease depth 0.008 and width 0.0032; for the laugh `presets`, `open laugh`, `jawOpen` 0.5 and
   `tongue.belowEdgeM` 0.013; the nose bulb radius [0.02, 0.019, 0.02], move [0, -0.011, -0.014]. None of
   these was built or measured: UNKNOWN what they do.
2. The laugh: a tall oval with the tongue as a pink slab; cheeks not bunched; no line of lower teeth
   (SEEN). F1: shallow and wide, cheeks up, lower teeth showing. Not touched this session.
3. The cigar: its whole point is in view on top of the lips in columns 1 and 3 (SEEN). The lips do not
   wrap it. `sal_cigarClench` parts the lips from the lip line; the hole is not shaped round the cigar.
   The cigar's rule for finding the lip line is touchy (`build_head.py`, `builder_shapes`, the lines that
   set `a0`): a push whose far edge moved the lips by 0.1 mm made it pick a lip line 3.6 mm lower, and
   the face player's cigar test then failed on the film head (7.4 mm apart). After any push near the
   mouth, read `cigar_lip_line_mm` in the record and run the gate.
4. Hair: it is a raised band of hair-coloured clay on the head's own skin (`reliefs`, `fringe`). Strands
   or cards are not built.
5. The F's touch. Lower lip to upper teeth, point to point: see the numbers above. The rule in z is met
   (upper lip above the teeth's edge, lower lip's top at the edge). Tried and taken out: adding the
   distance to the fit's score chose more lip roll; the touch came to 0.81 mm but the lower teeth stood
   4 to 8 mm inside the lower lip (52 and 101 points through). The touch has to come from the rest shape:
   the upper teeth nearer the lip's inner side, or the lower lip's inner side nearer the teeth.
6. Pass-through: see the numbers above. The largest by far is `mouthRollLower` alone (over 200 points,
   15 mm): the roll drives the lip back through the lower row.
7. Stretch: `mouthClose` alone is over 10 (it is only meant with `jawOpen`; the pair is about 2.0).
   `mouthRollUpper`, `mouthRight`, `mouthLeft`, `mouthShrugLower` are over 3.
8. The lower face as SEEN on sheet 4: straight sides from the cheeks down into the stand, no curve inward
   at the bottom, a fold across under the chin, the mouth close under the nose. The outline's numbers are
   near F1's, the form inside the outline is not shaped: jowls, chin ball and second chin are volumes to
   build on this base (the lead's words).
9. The measure's own limits. On the builds the mouth's width is read too short (the lip line turns pale
   toward the corner, and the script follows the dark line). The brow line (middle of the dark band)
   takes in the temple's hair on the builds. F1's chin row is set by hand (0.83, the same number as
   `sal.json`, `frame.chinShare`): the collar hides the chin's end.
10. `README.md` and `RESULTS.md` of this folder do not yet describe this session's changes (the record
    keys named above, the 53 rough shapes, `LOOK_DUMP`, `measure_face.py`, `carriedAsTheJaw`,
    `mouthPartsWidthShare`, the stand). This file is the only written account.

## The outline measure and the lower face: what the successor must know before trusting it

The lead SAW on sheet 4 (said as seen, not a reviewer's finding): the built lower face runs down as a
straight-sided block as wide as the skull into the stand; on F1 the face swells out below the cheekbones
to jowls wider than the temples and ends in a short chin over a fold, with the collar hiding what is
under it; the head of 65d2ac9 (the middle row) has that swell. The reviewers' answers on sheet 4 decide;
this section only gives what is needed to act on them.

(a) What the masks hold in the rows 0.75 to 0.95 of the head's height (SEEN on the mask pictures,
`measure_face.py ... --mask=<path>` writes one for each picture):

- F1: skin AND collar. The script takes off the grey ground, then the purple of the suit and the cream
  of the shirt by colour. The shaded parts of the collar are not taken off: below the jowls the mask is
  a broken patch of collar and shirt joined to the skin. So F1's widths in the rows from about 0.75 down
  (0.656, 0.688, 0.706, 0.713, 0.713) are jowl and collar together, not the face's own outline, and F1's
  chin row is not found by the script at all: it is set by hand (0.83 of the picture).
- The built head: skin only, down to the stand. The rows 0.75 to 0.95 hold the jaw's underside, the fold
  and the short piece of neck above the stand; the stand (a purple-grey) is taken off by colour.
- So in those rows the two pictures were not measured alike, and round 6 widened the built head's
  under-jaw and neck to match numbers that hold collar on F1. The rows above 0.75 and the feature lines
  (eye, brow underside, nose underside, mouth) do not have this fault.

(b) The numbers of `sal.json` that round 6 moved by the measure, before then after (all under `sculpt`):

| Where | Before (fac828e, sheet 3) | After (2c2ff49, sheet 4) |
|---|---|---|
| `dome.topM` | 0.113 | 0.105 |
| `scale` | [1.24, 1.12, 1.0] | [1.15, 1.12, 1.0] |
| `ops`, the first ramp (the mouth and nose up) | z from -0.04 to -0.078, move [0, 0, -0.004] | z from -0.02 to -0.07, move [0, 0, 0.012] |
| `ops`, the ramp that narrows the dome | scale [0.89, 1, 1] | scale [0.84, 1, 1] |
| `ops`, the ramp "the chin and all under it go down" | z from -0.085 to -0.12, move [0, 0, -0.008] | z from -0.075 to -0.125, move [0, 0, -0.028] |
| `ops`, the ramp "the cheeks hang wider than the temples" | z from -0.085 to -0.108, scale [1.45, 1, 1] | z from -0.09 to -0.112, scale [1.52, 1, 1] |
| `ops`, a new ramp "F1 grows wider from 0.75 ... down to the collar" | not there | z from -0.108 to -0.128, y from 0.09 to 0.06, scale [1.19, 1, 1] |
| `ops`, a new blob "the side of the cheek at the mouth's level comes out" | not there | at [0.07, 0.03, -0.052], move [0.0055, 0, 0] |
| `reliefs`, `brow` | line z 0.0285 / 0.0345 / 0.0345 / 0.0255, halfWidth 0.0095 | line z 0.021 / 0.0265 / 0.0265 / 0.019, halfWidth 0.0065 |
| `reliefs`, `fringe` | z mask from 0.058 to 0.04, heightM 0.011 | z mask from 0.042 to 0.026, heightM 0.007 |

Round 7 added one more: the last blob of `ops` (each eye 4.5 mm out, radius [0.03, 0.06, 0.022]).
The two rows most likely behind the straight sides are the new ramp (1.19) and the ramp at 1.52: both
widen the under-jaw and the neck to F1's collar rows.

What must be kept whatever is taken back: `sculpt.carriedAsTheJaw` and `sculpt.mouthPartsWidthShare`
(with their notes) in `sal.json`; `mouthPartsShiftM.teeth_lower` [0, 0.003, -0.008] in `look.json`; the
lids need nothing in `sal.json` (the blink is fitted by `build_head.py` on every build).

(c) The commands (each full build 2.5 min):

- The head as pushed: the one command on the tip of the branch.
- Sheet 3's lower face with the jaw mend and the tooth rows:
  `git show fac828e:pipeline/blender/sal/sal.json > pipeline/blender/sal/sal.json`, then add the two keys
  `carriedAsTheJaw` and `mouthPartsWidthShare` under `sculpt` again (copy them from `git show HEAD:pipeline/blender/sal/sal.json`),
  then the one command. Only those two keys were added to the file's form since fac828e, and both are
  read with a default, so the old file builds with the scripts as pushed (STATED, not run).
- The lower face of 65d2ac9: the same with `git show 65d2ac9:pipeline/blender/sal/sal.json`. UNKNOWN
  whether that older file builds unchanged with the scripts as pushed (keys were added between 65d2ac9
  and fac828e: the stand's two numbers, the lateOps). If it does not, take only the `ops` from 65d2ac9
  that sit below z -0.06 and leave the rest of the file as pushed.
- A smaller step, keeping round 6's feature lines (eye, nose, mouth): delete the new ramp (1.19), set the
  ramp at 1.52 back to z -0.085 to -0.108 and 1.45, and build the jowls as blobs wider than the temples
  at the mouth's level; then one quick look and the measure.
- The middle row of the sheets (65d2ac9 itself): `git worktree add ../wt65 65d2ac9`, the one command there.

## Exact next steps for a fresh owner

1. `git checkout agent/blender-look && git pull`, then `npm ci`, then the one command (2.5 min). Check that
   the numbers above come out the same.
2. Run the face player's gate (2 s). It must stay at every test passed before any push.
3. Run `measure_face.py` on `stills/preset_1.png` beside F1's rest panel and keep its table on every sheet.
4. Work down the list above in its order. After each change: the quick look (18 s), the measure (2 s),
   then one full build before the sheet. Say on each sheet what the change cost in stretch and pass-through.
5. Before every push: `git status --short references/approved` prints nothing; `git fetch origin`;
   `git merge origin/main` with a message that ends with the trailer line; `npx tsc --noEmit`; the gate.

## Work files (git-ignored, on the builder's machine only; a fresh clone does not have them)

`out/work/h3/`: `mid65/stills` (the middle row), `build3` to `build9` (full builds of this session),
`sheets/sheet_1` to `sheet_5`, quick-look helpers. None is needed: every one can be made again with the
commands above.
