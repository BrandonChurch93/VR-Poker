# Donnie's head

Built by script from text. Nothing here is drawn by hand and no file is edited after it is built.

| File | What it is |
|---|---|
| `donnie.json` | Every number of the head: scale, the profile from P3, the outline and feature heights from F3, colours, the clay pieces (brows, mustache), the hair's slices, the fringe, the eyes, the two tiers, the four presets. |
| `measure_sheet.py` → `sheet_rows.json` | Reads copies of F3 and P3 (in `/tmp/ref`, never `references/approved`) and writes the outline row by row in millimetres. `donnie.json`'s profile, widths and hair slices were taken from these rows. |
| `template.json`, `templates.py`, `speech_from_units.json` | How the ICT FaceKit template is read (which points are skin, teeth, gums, eyes; the 68 landmarks) and how the 15 speech shapes are mixed from the 52. Copies of Sal's (`agent/blender-look`), unchanged in method. |
| `build_head.py` | Builds both files: `donnie-head.film.glb` and `donnie-head.rough.glb`. Writes `build_record.json` (what was fitted, how closely, and the stretch of every shape). |
| `shots.json`, `render_proofs.py` | The proof pictures: camera, light, ground, clay finish. Cycles on the processor. |
| `panels.json`, `compose_proofs.py` | Puts each render beside its sheet panel at the same millimetres per pixel with the eye lines level. |
| `metrics.py` | Points, bytes, the 67 names, stretch, the mustache on the lip, and every case of a tooth, the tongue or an eyeball inside skin. |
| `make_proofs.sh` | Runs the three above from a clean commit and refuses otherwise. |

## Build

```
bash pipeline/blender/install.sh
git clone https://github.com/ICT-VGL/ICT-FaceKit .tools/templates/ICT-FaceKit      # MIT licence; commit da5f95a6 was used
.tools/blender/blender --background --python pipeline/heads/donnie/build_head.py -- --out out/work/donnie_head
cp out/work/donnie_head/donnie-head.*.glb public/assets/men/
cp out/work/donnie_head/build_record.json pipeline/heads/donnie/
git commit ...                                             # code and files first
bash pipeline/heads/donnie/make_proofs.sh pipeline/look/bench/<folder>     # then the proofs, from that commit
```

## The route

1. The template (ICT FaceKit, 52 shapes) is scaled by 1.44: Donnie's pupils are 92 mm apart on F3, the template's 64.
2. Before the fine fit, three plain moves: the back of the head is drawn in a little; the heights of the brow, nose tip, under the nose, lips and chin are moved to the sheet's (a smooth map of height, fading out behind the face); the outline from the front is brought to F3's at 14 heights, and the ears to the sheet's height.
3. The fine fit is one smooth warp of space (thin-plate-like, `Rbf` in `build_head.py`): the middle line of the face is sent to P3's profile, the eyes' surroundings and the back are held. Both views weigh the same: the profile gives depth, the front gives width, the heights are common to both.
4. Every shape is carried by the same warp: a shape's end place is the warp of the template's end place. Lids are kept off the eyeballs at rest, at the end and along the way.
5. Brows, mustache and fringe are clay strips laid on the skin from the front view. Brows are stuck point by point to the skin under them. The mustache follows a row of 18 places on the upper lip, so it moves with the lip and does not stretch with the skin.
6. The hair is one carved lump: a closed shape from slices measured on both sheets, with P3's hairline (a prism) and the ear holes cut out of it, re-meshed as one skin, its cut edges laid onto the head, then strand grooves.
7. The head file's root steps 72 mm forward of the body's mount (see `mountOffsetNote` in `donnie.json`).

8. Lids: a blink is rebuilt so the upper lid comes down to a meeting line part-way up the opening, tucks under it, and the lower lid comes up and out to it. Nothing of the eyeball is left in sight (`lids` in `metrics.json`).
9. Lips and teeth: each shape is settled so no tooth, gum or tongue point is inside a lip; a shape whose lip would go far through the teeth is held to the largest share that settles (`lipsCarriedOffTeeth` in `build_record.json` lists them). The top of the upper gum leans back out of the way of the lip's fold.
10. The four faces of F3 are mixes of shapes in `donnie.json` `presets`. Each mix is measured as a whole (`presets` in `metrics.json`). Lids that a mix lays on an eyeball are put back and the difference goes into one shape of the mix (`presetLidCarriers`).
11. `wip_stills.sh <folder>`: two quick stills (front beside F3, side beside P3) from the commit checked out, at few samples, the commit in the file names.

## Frame

Millimetres in `donnie.json`; x is his left, y is back (forward is minus), z is up, the origin is the point midway between the centres of his eyeballs. The files are metres, y up, and he looks down +z, as `src/faces/head.ts` wants: nodes `head` (all 67 names), `eyeball_L`, `eyeball_R`.
