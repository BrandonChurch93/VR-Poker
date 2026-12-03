# pipeline/blender/look: the men's head, built from a starting head

The first of the two choices made by measuring in `kit/14-FACES.md`, section 7: which starting head. Sal's head is built by script from each of `faces.templates.candidates` to the same point, so that the two can be judged side by side. This folder holds what the three men share; `pipeline/blender/sal/` holds what is Sal's own.

No built head is in the repo yet ("commit built assets once per round, after the best take is chosen"). Everything is rebuilt from text by the commands below, into `out/work/look/` (git-ignored).

Claims are labelled MEASURED, STATED or UNKNOWN. Everything MEASURED was measured on Dec 2, 2026 (Mountain Time) on one cloud machine: 4 cores (Intel Xeon, 2.90 GHz), 7.8 GiB memory, Ubuntu 26.04.1, no graphics card, Blender 5.3.0, Pillow 13.0.0 and numpy 2.5.5 in the system Python, Node 20.20.2, three r185.

## Files

| File | What it is |
| --- | --- |
| `look.json` | The numbers of the route: the common frame, where each template keeps its parts, the stretch limits, the size and light of the stills |
| `fetch_templates.sh` | Fetches both templates into `.tools/templates/` at the commits and hashes in `look.json` |
| `templates.py` | Reads either template with plain numpy into one form: points, faces, parts, and one set of moves per name of `faces.shapes`. Says which names the template does not bring |
| `sculpt.py` | The sculpt as a warp of space (ramps, blobs, creases), kept rigid round each eye; brows and fringe as raised strips; thumb marks |
| `speech_from_units.json` | The 15 speech shapes as one recipe for every template: mixes of the template's own face units, and the tongue's moves (the set called `units`). What a template brings of its own is kept as a second set (`template`) |
| `build_head.py` | The Blender script: builds the head, measures the stretch, draws the stills, exports film and rough, writes `record.json` |
| `rebuild_all.sh` | One command from the root of the clone: installs Blender and fetches the templates if they are missing, copies F1 and P1, builds both heads, runs both checks on all four exports, makes the sheets with a freshly drawn key |
| `make_sheets.py` | Plain Python and Pillow: the sheets and `numbers.md` from the stills and records. Pictures and file names carry letters only: one letter a head, one letter of its own for every sheet of mouths |
| `../sal/sal.json` | Sal: the sculpt, the cigar, the four presets, how F1 frames him, and what one template needs that the other does not |

## Commands

```bash
pipeline/blender/look/rebuild_all.sh --not=AB  # everything below in one command (about 6 minutes on 4 cores once Blender and the templates are there)

pipeline/blender/install.sh                    # Blender into .tools/blender (Phase 0)
pipeline/blender/look/fetch_templates.sh       # both templates into .tools/templates

# copies of the sheets; nothing under references/approved is ever opened by these scripts
mkdir -p out/work/look/ref && cp "$(python3 -c "import json; print(json.load(open('config/showcase.json'))['keys']['F1']['file'])")" out/work/look/ref/F1.png

# one head: stills, exports and record.json into out/work/look/<template id>/
.tools/blender/blender --background --factory-startup --python pipeline/blender/look/build_head.py -- \
  config/showcase.json Sal ict_facekit out/work/look/ict_facekit \
  --stills=presets,eyes,speech,stretch,rough --export
#   the same with mpfb2 in both places; any part of --stills may be left out
#   --speech-set=units|template  which set carries the 15 speech names in the files (default units; stills are drawn of every set built)
#   --samples=N                  fewer Cycles samples, for a quick look while tuning

python3 pipeline/blender/look/make_sheets.py config/showcase.json out/work/look Sal --not=AB   # sheets and numbers.md; --not: letters of an earlier round

# every name on both exports (a config that lists this man's extra names only: the repo's lists all three men's)
python3 pipeline/blender/test/check_glb.py --config <that config> --names out/work/look/<template id>/sal-head.film.glb

# three.js: the unchanged Phase 0 check, against a config that lists this man's names only
node pipeline/blender/test/check_three.mjs <folder with one .glb> <that config>
```

## The route in plain words

1. Both templates are read into one frame: X to his left, Y to his back, Z up, the origin between the eyes, metres, the eyes `eyeDistanceM` apart. Skin below `neckCutBelowEyesM` is left out (the collar hides it).
2. The template's eyeballs are replaced by two balls of the builder's own, fitted to them. They are separate objects that turn with the `eyeLook*` weights; the lids are shapes on the head.
3. The sculpt is one warp of space, written once in `sal.json`, and applied to either template. So both give the same Sal, and the template gives only the layout of points and the set of shapes. Each shape is carried through the warp as `warp(point + move) - warp(point)`. Teeth, tongue and gums are moved as stiff pieces.
4. Brows and the fringe are raised strips of darker clay. Thumb marks are low waves along the surface. Both are part of the rest surface, so they ride with every shape.
5. What a template does not bring is made by the builder, and said in `record.json`: a tongue, `tongueOut`, a dark inside of the mouth, and `sal_cigarClench` for either. The 15 speech shapes are made on every head by the one recipe of `speech_from_units.json` (set `units`); a template's own are kept beside them (set `template`). Both heads get the builder's own row of separate teeth, fitted to the template's arch.
6. Film head: the template's layout as it comes, or subdivided once if that fits `faces.budgets.film`. Rough head: the layout as it comes if it fits `faces.budgets.rough`, else reduced by edge collapse with every shape carried over by where each new point sits on the old surface. The rough head carries the 15 speech shapes and the shapes the presets use (`faces.budgets.rough.shapes`).
7. Export is Blender's glTF exporter with sparse shapes and no shape normals (Phase 0). The exported head has one material and each part's colour per point: with several materials three.js splits the mesh into `head_1`, `head_2` and none is named `head`.
8. Stills are Cycles on the processor, plain clay, one soft key light, on a plain stand that is never exported.

## The surface stretch measure

For a shape at value 1 and every skin triangle it moves, the two principal stretches of the triangle (rest to posed) are found from its edge lengths. A triangle is stretched when the larger is over `stretch.stretchedOver` and squeezed when the smaller is under `stretch.squeezedUnder`. Per shape the record keeps the 99th percentile and the largest stretch, the 1st percentile and the smallest squeeze, the area stretched and the area squeezed, and where the worst triangle is. The `stretch.worstCrops` shapes with the highest 99th percentile are drawn as crops, at rest and at full value.

## Choices made while building (each can be undone in the json files)

1. One sculpt for both heads, so that the template is the only thing that differs. The two templates' skull tops (109.1 mm and 123.7 mm above the eye line) are first brought to one height (`sculpt.dome`).
2. The templates are read as data by `templates.py`. No code of MPFB2 is run; its GPL code stays under `.tools/` and nothing of it is shipped.
3. Eyeballs are the builder's own balls, fitted to the template's, so that both heads have the same eyes. ICT-FaceKit's lashes, tear line and eye-shadow shells are dropped: they are not clay parts.
4. Brows and fringe are colour per point on a raised strip. At the film head's layout their edge is as coarse as the layout; a texture would be finer and belongs to the look.
5. The cigar is its own object. Round 2: it sits on the line of the lips, `cigar.inFromCornerM` in from the corner, and follows that place through every shape. `sal_cigarClench` parts the lips round it: which lip a point belongs to is read from `jawOpen` (what the jaw carries is the lower lip), the gap follows the cigar's roundness and runs out along its tangent before the corner, and the corner itself is not parted.
6. Where the same weights give a different result on one head, that head gets its own number (`shapeGainByTemplate`, `presetTuning` in `sal.json`), and the minutes are counted in that head's hours.
7. Round 2: `shapeGain` is empty. Where a template's unit does too little or the wrong thing under Sal's sculpt, the same push is added to that unit on both heads (`shapeOps` in `sal.json`: brows that lift, one brow alone, the cheek that rides up into the eye, the lids, the wing of the nose, the lower lip). A name ending in `*` is written for his left and mirrored for his right.
8. Round 2: the rest face holds a share of the template's own `eyeWide` (`restMix`), the lids, bags and the hood of the brow are pushes laid on after the stiff eye region (`sculpt.lateOps`), and the eyeballs are larger and set back (`eyeScale`, `eyeSetBackM`).
9. Round 2: the 15 speech shapes in the files are the set `units` on both heads. They were looked at once per pass and the two tongue numbers of `viseme_TH` were changed by eye. MPFB2's own 15 are drawn as a second set of stills and are not in the files unless `--speech-set=template` is given.
10. Round 2: a small surface detail one template needs and the other does not is a relief of that template alone (`sculpt.reliefsByTemplate`), laid on the rest surface in the template's own frame, not a push in the warp. MPFB2's nose ends about 5 mm lower and has no nostril holes: a sunk, shaded spot under each wing (`kind: spot`, `clay: shade`). `sculpt.opsByTemplate` is kept as a hook and holds no push.

## What was measured

See `RESULTS.md` in this folder: it is `numbers.md` as `make_sheets.py` wrote it for the run named there, with the key and the hours.

## What did not work, and what is not done

1. EEVEE and Workbench cannot draw on this machine (Phase 0). All stills are Cycles on the processor.
2. Blender crashed (signal 11) when the mouth socket of ICT-FaceKit was reduced on its own: the socket shares points with the skin, so its faces pointed at points that were not there. Skin and socket are now reduced as one piece.
3. The first exports had a head mesh named `head.001` (a second build kept the first mesh's name) and several materials. Both stopped `check_three.mjs` from finding `head`. Fixed in `build_objects`.
4. MPFB2's teeth are a plain band of 68 points per jaw, with no separate teeth. Round 2: neither template's teeth are used; both heads get the builder's row (`teeth` in `sal.json`), which moves as the template's teeth did at each place.
5. MPFB2's base mesh has no inside of the mouth; the builder adds a dark bag behind the teeth.
6. ICT-FaceKit brings no speech shapes and no `tongueOut`; its tongue is one piece with the gums. Round 2: sliding that piece forward did not bring a tip past the teeth (three tries: the middle stayed behind the lower teeth, the sides came through as spikes). The head now gets a tongue of the builder's own (`tongue` in `sal.json`, 108 points) that rides with the lower teeth; `tongueOut` slides it until the tip passes the front teeth, measured on the sculpted head.
7. A darker band crosses the bridge of the nose between the brows on both heads. Moving the brow strips apart did not move it: it is shadow in the fold the sculpt makes there, not brow clay. Left as it is.
8. Round 2, tried and left: a nostril dent placed at one height for both heads did nothing on MPFB2 (its nose ends lower); as a crease in the warp of that template alone it cut grooves under the nose whenever the lip moved through it (SEEN in the laugh), so it is now a sunk shaded spot on the rest surface. SEEN: the spot does not show from the front, because the underside of MPFB2's nose faces straight down. A double-chin blob that moved 40 mm with a 16 mm radius folded space (the flat shelf under the jaw in round 1); pushes are now kept under about 0.6 of their radius. The cigar clench in the laugh was tried at 0.5 (SEEN: a dark pit at the mouth corner above the cigar on MPFB2, the upper lip cutting into the cigar), at 1.0 (SEEN: an opening above and below the cigar on MPFB2, lower teeth under the cigar on ICT-FaceKit) and is left at 0.7.
9. Not done: the look itself (materials, the lamp, the smoke), `config/look.json`, the other two men, the choice of the winner, textures (the exports carry colour per point only), a check on a real headset.
10. Round 2, second pass: `look.json` `stretch.mixes` lists shapes that are only meant to be used together; they are measured together and kept apart from the table of single shapes (`record.json` `stretch_mixes`). `jawOpen 1 + mouthClose 1` is the first: `mouthClose` alone is the worst single shape of one head because it shuts the lips over a jaw that is not open.
11. Round 2, second pass, tried and left: brow pushes centred at the height of the lids (they lifted the lids with the brow and the laugh showed only the white of the eye); they are now centred above the brow strip, so the brow travels about 12 mm and the lid about 2 mm. A brow that comes down 9 mm shut the eye under it; it is 7.5 mm.
12. UNKNOWN: whether either head reads as clay under the real light of the scene. The stills here are plain clay under one key.

## Round 2, third pass (the chosen head, `ict_facekit`, decision B40)

- `cigar_skin.py <head.glb> ...` reads the cigar against the skin from outside the ride: the cigar's own mesh points, moved by the file's `rideM`, against the nearest place on the skin at `jawOpen` 0 to 1 and three visemes with the clench at 1 (the least distance; the points in the flesh). It is not part of the one command and of no test. Its first table is in `HANDOVER.md`, step 0.
- `cigar_hold.py <head.glb> ... [--json=path] [--mix=name:shape=v,...]` reads how the cigar is held, from outside the ride, with the clench at 1: a ring of rays round the cigar where it crosses the lips (how far its face is bedded in the lower lip, the upper lip and the corner), the mouth as seen from the front (the inside seen over and under the cigar, in mm and mm2, and which part shows), the cigar's points in the flesh in front of the lip line, and the teeth (tooth points inside the cigar's body, cigar points inside a tooth). 20 rows and any mixes; about 40 s a file; needs numpy and scipy. It holds no bar. `cigar_skin.py` reads only the cigar's own mesh points, and every one of them it finds under the skin is on the ring 18 mm inside the mouth (the held end), so it cannot read the lips.
- `pose_stills.py` (in Blender: `.tools/blender/blender --background --factory-startup --python pipeline/blender/look/pose_stills.py -- <head.glb> <out folder> <tag>:<shape>=<v>,... [--views=front,three,left,player]`) draws a built file at any mix of shapes with the cigar moved by the file's ride, from the front, three quarter, his left and the player's eye (front, 1.2 m, 8 degrees above: STATED, mine). About 15 s a still. With `--lamp-in-eyes=0` (off unless given; without it every pixel is as before) the still's own lamp is taken out of the eyeballs' mirror and nothing is put in its place: the pale grey block on the iris goes, the eyes carry no point of light; outside the eyes 1,639 (front) and 1,683 (player's eye) of 728,800 pixels differ, by 1 grey level at the most (MEASURED, `trials/sheets/eye_lamp.table.md`). A sheet for a reviewer or the manager uses it, on both sides of a pair alike.
- `held_end.py <head.glb> [--json=path] [--mix=name:shape=v,...]` reads what the cigar's held end needs to clear the teeth (no Blender, 9 s a file; it changes nothing and holds no bar): the teeth's points inside the cigar as built; where the held end would have to stop for 0 of them, beside where the lips' own skin lies along the cigar; how far the whole cigar would have to move, one way at a time; where the lips' skin lies round the cigar in each pose (points over it, under it, on the corner side and on the inner side: the hold, and the pieces of lip the reviewers named as peak and hook); and what a ride with the lower lip alone would do (the lead ruled that ride out at 9:09 AM MT on 2 December: it leaves the upper lip clear of the cigar, a gap the pictures do not show). "Along" is millimetres along the cigar's own middle line from the place the lips hold it; minus is into the mouth.
- `cigar_inside.py <head.glb> [--mix=name:shape=v,...]` reads which points of the skin and of the mouth's inner wall sit inside the cigar, pose by pose (rest, `jawOpen` 1, `viseme_U` 1, then every mix): how many, how deep, and where round the cigar (0 degrees = toward the mouth's corner, 90 = up, 180 = toward the middle of the face, 270 = down). No Blender, under 5 s for three files; it changes nothing, holds no bar and is part of no test. It does not say what is seen. Its first table is in `HANDOVER.md`, "The fold at frame 68".
- `end_seen.py <head.glb>... [--mix=name:shape=v,...]` reads how much of the cigar's held end (its wall from its end to the node at the lips) is seen bare from the straight front, pose by pose (no Blender, 6 s a file; it changes nothing and holds no bar): the held end seen in mm2 and as a share of its own, where along the cigar the bare wall begins, the flat end seen in mm2, and how wide and tall the seen part is. A lip that covers the end gives 0 mm2 and a bare wall that begins at or past the node (MEASURED Dec 2, 2026 on the head with `even_under_the_lip`: rest 38.2 mm2, 0.65 of its own, bare from 3.0 mm inside the node).
- The skin's colour has one home (ruling B212, point 4): `build_head.py` reads `materials.clay.colourA` of the repo's `config/look.json` (`#d9a08e` today) and paints the skin part's points with it. The lips' tint, the nostrils' shade, the thumb marks' shade and the fades into the hair's clay at the brows and the fringe are mixed from it, so they move with it; the hair's clay, the eyes, the teeth, the tongue and the cigar do not. `tests/look.clay.test.ts` reads the built head's skin points against the config (it skips when no built head is on the machine).
- `lips_out_of_the_cigar` (step 5) is in `build_head.py` and is switched off (ruling B219): it runs only with a `cigar.lipsHold.neverDeeper` key in `sal.json`, and there is none. The numbers tried are under `neverDeeperTried` and in `HANDOVER.md`. It is not put on without a ruling.
- A band relief's mask may lean (`sculpt.py`): `"lean": {"axis": "z", "per": 1.0, "at": 0.005}` moves the fade's line back `per` metres a metre past the height `at`. No relief in `sal.json` uses it (the fringe trial of 2 December, in `HANDOVER.md`); without the key the built head is the same bytes.
- `rebuild_all.sh --only=<template id>` builds one head alone with the teeth-and-tongue table and both checks; no sheets, no key, no letters.
- `build_head.py --through` writes the table `through` into `record.json`: for every shape alone, the points of teeth and tongue that sit inside the flesh, beyond those at rest; with `through` in `--stills=` the four worst are kept as crops `stills/through_1.png` to `through_4.png`. Its limits are in `RESULTS.md`. Each row also carries `with_rest_points` (the same count with the rest's points left in), and `through_notes` in the record says both sums, the rows with points, the five worst rows and why the first count can grow when the rest gets clean. `sal.json` `teethClearOfLipAtRest` moves a point of the named teeth that counts at rest straight back into the mouth until it is `gapM` clear (at most `mostM`): 6 points of the upper teeth, furthest 1.7 mm (MEASURED, 2 December 2026); the rest row reads 0 since then, the rows of the shapes alone do not (41 of 68 rows have points).
- `sal.json` `teethClearOfLipByShape` (`build_head.py`, `teeth_clear_of_the_lip_by_shape`; step 6, the teeth for a shape alone): with one of the named `shapes` at 1, a tooth of the named `parts` that has a point in the flesh (the `through` table's own ray rule) is tried whole, 0.1 mm at a time, in each of the `ways` (`back`: straight into the mouth; `in`: toward the middle of the mouth), until no point of it counts and the points that counted are `gapM` clear, never further than `mostM`. The shortest way is added to that shape's own moves of the tooth's points; a tooth that needs more is left where it was. No skin and no rest position is moved. The record's `teeth_cleared_of_the_lip_by_shape` says, for each shape, the points that counted, the teeth moved and by which way, the furthest move and the points not cleared. Without the key the step does nothing.
- `sal.json` `teeth.lowerShare` and `teeth.widthShare`: the lower row's size as a share of the upper row's, and a tooth's width as a share of its place on the arch.
- `look.json` `templates.<id>.mouthPartsShiftM`: a part of the mouth (here `teeth_lower`, and `gums_lower`: the gum points that the template's `jawOpen` moves by more than 1 mm) set lower for one template; the tongue keeps the jaw's height (`tongueOut`, `tongueTip` and `tongueBack` are lifted by as much).
- `make_sheets.py` prints, for every mix of `stretch.mixes`, the number of the mix beside the number of each of its shapes alone, and one line on how `mouthClose` is meant to be used.
- `sal.json` is now tuned for the chosen head; the other head as last built is commit `aa3915b`.
- `before_after_sheet.py`: F1's four panels over the four presets of an earlier build and of the build now; no letters on it.
- `labelled_sheet.py presets|fringe <copy of F1> <stills of head 1> <stills of head 2> <out folder> <tag>`: the same three rows with a label on every panel (TOP: key picture; MIDDLE and BOTTOM: built head), as TWO JPEGs with the two built rows swapped and a key file, for reviewers who are not told which head is newer. `fringe` shows the rest face from the player's eye and from his left (`pose_stills.py ... --views=player,left --height=0.44 --size=720`) with a closer cut of the hair. 3 s.
- A relief of kind `patch` (`sculpt.py`, 2 December, ruling B226): a closed `outline` drawn on the head's side (pairs of y back, z up, in the builder's frame), with a fade `fadeM` inward from the outline, `edgeWaves` that move the edge out and in along its run (so no edge is a straight line), and `masks` as a band has (a mask may hold `only` in a range of a second axis: the fringe's cut at |x| 76 to 82 mm holds only at the ear's height). A relief may carry `strokes` (`angleDeg`, `lengthM`, `depthShare`, `lightShare`, `bendM`, `bendLengthM`): grooves across the strip, `depthShare` of the lift deep, with `lightShare` of the skin's clay showing on each ridge. Sal's `fringe` is a patch with strokes; the brow is a line as before. The film head's points lie 4 to 5 mm apart at the temple (MEASURED), so a stroke shorter than about 14 mm cannot be drawn in points.

## What the build does today (2 December 2026, after rounds 4 to 7 and the session of head_builder_four)

This section is the folder as it is now. Where the text above says otherwise, this section holds.
`HANDOVER.md` has the commands with their minutes, the numbers and the next steps; `RESULTS.md` has the
numbers of each session. Nothing here says a face is good or finished.

Files added since the text above: `measure_face.py` (the outline's widths at each twentieth of the height
and where the features sit, a picture of F1 against stills of the build), `check_winding.py` (which way the
eyeballs, teeth, tongue and cigar face; `rebuild_all.sh` runs it and fails if an eyeball faces its middle),
`HANDOVER.md`. Test added: `tests/look.winding.test.ts` (skips by name, with the reason, where no head is built).

The steps of `build_head.py`, in their order, for `ict_facekit`:

1. The template is read and put in the common frame (x to his left, -y front, z up, metres). `record.json`,
   `landmarks_common_frame_mm`, says where its nose, lips, chin, mouth corner and brow are: every place in
   `sal.json` is written in this frame, before the sculpt.
2. The sculpt (`sculpt.py`, numbers in `pipeline/blender/sal/sal.json`, `sculpt`): `scale` and `dome`, then
   `ops` (ramps, blobs, creases; summed), then `forms`, then `lateOps` (lids, pouches, the groove under each
   bag; laid over the stiff eye regions), then `reliefs` (brow, hair band, lip tint).
3. `forms` (new this session) are named volumes of the lower face: the hanging cheek (two blobs a side),
   the chin's ball with its dimple, the second chin with the crease over it, the neck's ramp. Their places
   are shares of `formsFrame` (the crown, the head's height and width). `formsKeep` holds the mouth's line
   still while they move the flesh round it. The two ramps that widened the under-jaw and the neck to F1's
   collar rows (1.19, and 1.52/1.45) are gone. The older lower-face pushes of `ops` (jowl blobs, groove,
   double chin, chin knob, dimple, hollow, fold) are still there under the forms: not yet moved into forms.
4. A crease may carry `fadeEndsM`: it rises from nothing over that length at both ends. The groove under
   each bag has 16 mm (fault 18, the dark tick beside the nose, was this groove's inner end at full depth).
   The thumb marks stop at the lids (they made sliver triangles at the lower lid's edge).
5. The shapes. A shape is carried through the sculpt point by point, except: `sculpt.carriedAsTheJaw`
   (the jaw's shapes keep the template's own move, scaled as the teeth are), and `sculpt.jawSwing`
   (new): below the lips (`fromShare` 0.72 to `toShare` 0.80 of the head's height the two rules blend) the
   jaw's shapes are the lower teeth's own stiff swing (a fit on the lower teeth; `record.json`, `jaw_swing`:
   jawOpen 20.67 degrees) and every other shape there moves as the template's move times the teeth's scale
   (`lipShapesBelowAsTheTeeth`). Before this the chin travelled 36.97 mm at jawOpen 1 (58.6 mm on 2aa71f1)
   and the faces' jaw check read 29 of 30; now 57.8 mm and 30 of 30.
6. Teeth, gums and tongue: `sculpt.mouthPartsWidthShare` (0.85 of the widened jaw), `look.json`,
   `templates.ict_facekit.mouthPartsShiftM` (the lower row 3 mm back and 8 mm down).
7. The 15 speech shapes: the recipe of `speech_from_units.json`; `speechJawShare` (1.19 in `sal.json`, the
   builder's own choice, in the record) multiplies jawOpen's share in every recipe mix so that the lips open
   as far as on 2aa71f1 at the widest speech shape. `viseme_PP` and `viseme_FF` are not mixed: `fit_speech`
   searches their weights on the mesh (record, `speech_fit`). The blink is fitted too (`fit_blink`, record `lids`).
8. The cigar is its own node. Its middle line crosses the lips `cigar.acrossFromMiddleM` (24.1 mm) from the
   middle of the face and lies ON the lip line there (`axisOnTheLipLine`). `sal_cigarClench` parts both lips
   round it (1,389 points of the skin and the mouth's inside, most 11.8 mm: MEASURED).
   **`sal_cigarClench` at 0 is the face without the clench**: with every shape at 0 the lips are shut along
   their whole line and the cigar's mesh passes through them (MEASURED on the points: at the cigar's place,
   18 to 30 mm left of the middle, the lips stand 12.5 mm apart with the clench at 1 and are not apart at 0;
   the record's `mouth_checks` numbers are all read WITH the clench at 1). So a player
   that takes the cigar out of the mouth sets `sal_cigarClench` to 0 and hides or moves the cigar node; the
   stills' preset "neutral" is NOT every shape at 0: it has the clench at 1, both frowns at 0.4 and
   `mouthShrugLower` at 0.6 (`sal.json`, `presets`).
9. The cigar's ride (node `cigar`, extras `rideM`, one move for each shape, and its place in the stills):
   the mean move of the 24 skin points nearest the cigar's own surface with every shape at 0, read on each
   head by itself (`cigar.rideFromNearestSkinPoints`; record, `cigar_ride_ring`). Before, it was the mean
   of a ring of both lips' points, which since step 8 was half the lower lip's move: at jawOpen 1 the film
   cigar ended 10.4 mm from the skin beside it. The face player's test reads the same 24 points, so its
   number is now near 0 by the way the ride is made: it no longer checks the ride from outside.
10. Two exports (`sal-head.film.glb` 68 names, `sal-head.rough.glb` 53 names), `record.json`, the stills,
    the stretch table, the teeth-and-tongue table (`through`), `check_winding.py`.

`LOOK_DUMP=<path.npz>` in front of `build_head.py` also writes the points before and after the sculpt, the
skin flag, the parts, the jawOpen and mouthClose moves, the eyes and the triangles, plus
`<path.npz>.shapes.npz` (every shape as built) and `<path.npz>.template.npz` (the template's own shapes).

Record keys a reader may need: `lids`, `speech_fit`, `mouth_checks`, `neck_edge`, `landmarks_common_frame_mm`,
`cigar_lip_line_mm`, `forms`, `jaw_swing`, `cigar_corner_point`, `cigar_in_from_corner_mm`,
`cigar_axis_raised_to_the_lip_line_mm`, `cigar_ride_ring`, `stretch`, `through`, `through_notes`, `teeth_cleared_of_the_lip_at_rest`, `exports`.

What is not built: see `HANDOVER.md`, "What is not done".
