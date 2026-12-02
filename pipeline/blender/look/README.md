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

- `rebuild_all.sh --only=<template id>` builds one head alone with the teeth-and-tongue table and both checks; no sheets, no key, no letters.
- `build_head.py --through` writes the table `through` into `record.json`: for every shape alone, the points of teeth and tongue that sit inside the flesh, beyond those at rest; with `through` in `--stills=` the four worst are kept as crops `stills/through_1.png` to `through_4.png`. Its limits are in `RESULTS.md`.
- `sal.json` `teeth.lowerShare` and `teeth.widthShare`: the lower row's size as a share of the upper row's, and a tooth's width as a share of its place on the arch.
- `look.json` `templates.<id>.mouthPartsShiftM`: a part of the mouth (here `teeth_lower`) set lower for one template; the tongue keeps the jaw's height (`tongueOut`, `tongueTip` and `tongueBack` are lifted by as much).
- `make_sheets.py` prints, for every mix of `stretch.mixes`, the number of the mix beside the number of each of its shapes alone, and one line on how `mouthClose` is meant to be used.
- `sal.json` is now tuned for the chosen head; the other head as last built is commit `aa3915b`.
- `before_after_sheet.py`: F1's four panels over the four presets of an earlier build and of the build now; no letters on it.

## Rounds 4 to 7 (2 December 2026): read `HANDOVER.md`

`HANDOVER.md` in this folder is the written account of these rounds: what is pushed, every command with
its minutes, the numbers of the head as pushed, where each thing is set, what is not done and the next
steps. New files since the text above: `measure_face.py` (the outline's widths and where the features
sit, a picture of F1 against stills of the build), `check_winding.py` (which way the eyeballs, teeth,
tongue and cigar face; run by `rebuild_all.sh`), `HANDOVER.md`. The text above this section does not yet
describe them, nor the record's new keys (`lids`, `speech_fit`, `mouth_checks`, `neck_edge`,
`landmarks_common_frame_mm`, `cigar_lip_line_mm`), nor `sculpt.carriedAsTheJaw` and
`sculpt.mouthPartsWidthShare` in `sal.json`.
