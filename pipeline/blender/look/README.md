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
| `speech_from_units.json` | The 15 speech shapes as mixes of the face units, and the tongue's moves. Used only where a template brings none |
| `build_head.py` | The Blender script: builds the head, measures the stretch, draws the stills, exports film and rough, writes `record.json` |
| `make_sheets.py` | Plain Python and Pillow: the sheets and `numbers.md` from the stills and records. Pictures carry letters only |
| `../sal/sal.json` | Sal: the sculpt, the cigar, the four presets, how F1 frames him, and what one template needs that the other does not |

## Commands

```bash
pipeline/blender/install.sh                    # Blender into .tools/blender (Phase 0)
pipeline/blender/look/fetch_templates.sh       # both templates into .tools/templates

# copies of the sheets; nothing under references/approved is ever opened by these scripts
mkdir -p out/work/look/ref && cp "$(python3 -c "import json; print(json.load(open('config/showcase.json'))['keys']['F1']['file'])")" out/work/look/ref/F1.png

# one head: stills, exports and record.json into out/work/look/<template id>/
.tools/blender/blender --background --factory-startup --python pipeline/blender/look/build_head.py -- \
  config/showcase.json Sal ict_facekit out/work/look/ict_facekit \
  --stills=presets,eyes,speech,stretch,rough --export
#   the same with mpfb2 in both places; any part of --stills may be left out

python3 pipeline/blender/look/make_sheets.py config/showcase.json out/work/look Sal   # sheets and numbers.md

# three.js: the unchanged Phase 0 check, against a config that lists this man's names only
node pipeline/blender/test/check_three.mjs <folder with one .glb> <that config>
```

## The route in plain words

1. Both templates are read into one frame: X to his left, Y to his back, Z up, the origin between the eyes, metres, the eyes `eyeDistanceM` apart. Skin below `neckCutBelowEyesM` is left out (the collar hides it).
2. The template's eyeballs are replaced by two balls of the builder's own, fitted to them. They are separate objects that turn with the `eyeLook*` weights; the lids are shapes on the head.
3. The sculpt is one warp of space, written once in `sal.json`, and applied to either template. So both give the same Sal, and the template gives only the layout of points and the set of shapes. Each shape is carried through the warp as `warp(point + move) - warp(point)`. Teeth, tongue and gums are moved as stiff pieces.
4. Brows and the fringe are raised strips of darker clay. Thumb marks are low waves along the surface. Both are part of the rest surface, so they ride with every shape.
5. What a template does not bring is made by the builder, and said in `record.json`: the speech shapes as mixes, `tongueOut`, a dark inside of the mouth, and `sal_cigarClench` for either.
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
5. The cigar is its own object. It sits in the corner of the mouth, follows that corner through every shape, and `sal_cigarClench` closes the lips round it.
6. Where the same weights give a different result on one head, that head gets its own number (`shapeGainByTemplate`, `presetTuning` in `sal.json`), and the minutes are counted in that head's hours.
7. `shapeGain` in `sal.json` scales the brow shapes for both heads: under Sal's heavy brow the templates' own brow moves were hard to see.
8. The 15 speech shapes are as they come (MPFB2's pack) or as first mixed (ICT-FaceKit); they were not tuned by eye.

## What was measured

See `RESULTS.md` in this folder: it is `numbers.md` as `make_sheets.py` wrote it for the run named there, with the key and the hours.

## What did not work, and what is not done

1. EEVEE and Workbench cannot draw on this machine (Phase 0). All stills are Cycles on the processor.
2. Blender crashed (signal 11) when the mouth socket of ICT-FaceKit was reduced on its own: the socket shares points with the skin, so its faces pointed at points that were not there. Skin and socket are now reduced as one piece.
3. The first exports had a head mesh named `head.001` (a second build kept the first mesh's name) and several materials. Both stopped `check_three.mjs` from finding `head`. Fixed in `build_objects`.
4. MPFB2's teeth are a plain band of 68 points per jaw, with no separate teeth. They are used as they come, set a little lower so a laugh shows them.
5. MPFB2's base mesh has no inside of the mouth; the builder adds a dark bag behind the teeth.
6. ICT-FaceKit brings no speech shapes and no `tongueOut`; its tongue is one piece with the gums and is found by place.
7. A darker band crosses the bridge of the nose between the brows on both heads. Moving the brow strips apart did not move it: it is shadow in the fold the sculpt makes there, not brow clay. Left as it is.
8. Not done: the look itself (materials, the lamp, the smoke), `config/look.json`, the other two men, the choice of the winner, textures (the exports carry colour per point only), a check on a real headset.
9. UNKNOWN: whether either head reads as clay under the real light of the scene. The stills here are plain clay under one key.
