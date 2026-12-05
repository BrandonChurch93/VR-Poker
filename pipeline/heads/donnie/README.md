# Donnie's head

Built by script from text. Nothing here is drawn by hand and no file is edited after it is built.

| File | What it is |
|---|---|
| `donnie.json` | Every number of the head: scale, the profile from P3, the outline and feature heights from F3, colours, the clay pieces (brows, mustache), the hair's slices, the fringe, the eyes, the two tiers, the four presets. |
| `measure_sheet.py` → `sheet_rows.json` | Reads copies of F3 and P3 (in `/tmp/ref`, never `references/approved`) and writes the outline row by row in millimetres. `donnie.json`'s profile, widths and hair slices were taken from these rows. |
| `template.json`, `templates.py`, `speech_from_units.json` | How the ICT FaceKit template is read (which points are skin, teeth, gums, eyes; the 68 landmarks) and how the 15 speech shapes are mixed from the 52. Copies of Sal's (`agent/blender-look`), unchanged in method. |
| `build_head.py` | Builds both files: `donnie-head.film.glb` and `donnie-head.rough.glb`. Writes `build_record.json` (what was fitted, how closely, and the stretch of every shape). |
| `shots.json`, `render_proofs.py` | The proof pictures: camera, one light, ground. Cycles on the processor. The render adds nothing that is not in the file: every material number and both normal maps are the GLB's own, and only the colour of the points is wired to the base colour, as the page reads it. Each `.record.json` carries the light's numbers. |
| `panels.json`, `compose_proofs.py` | Puts each render beside its sheet panel at the same millimetres per pixel with the eye lines level. |
| `metrics.py` | Points, bytes, the 67 names, stretch, the mustache on the lip, and every case of a tooth, the tongue or an eyeball inside skin. |
| `make_proofs.sh` | Runs the three above from a clean commit and refuses otherwise. |

## Build

```
bash pipeline/blender/install.sh
git clone https://github.com/USC-ICT/ICT-FaceKit .tools/templates/ICT-FaceKit      # MIT licence; commit da5f95a6 was used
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
5. Brows, mustache and fringe are clay strips laid on the skin from the front view. Brows are stuck point by point to the skin under them. The mustache is moved as one piece in three overlapping stiff lengths, each fitted (turn and shift, no scale) to the skin under its points that lie on the lip (`pieces.mustache.follow`, `stiff_ride`). It still slides and stretches by the amounts in `metrics.json` `mustache`.
6. The hair is one carved lump: a closed shape from slices measured on both sheets, with P3's hairline (a prism) and the ear holes cut out of it, re-meshed as one skin, its cut edges laid onto the head, then strand grooves.
7. The head file's root steps 72 mm forward of the body's mount (see `mountOffsetNote` in `donnie.json`).

8. Lids: a blink is rebuilt so the upper lid comes down to a meeting line part-way up the opening, tucks under it, and the lower lid comes up and out to it. Nothing of the eyeball is left in sight (`lids` in `metrics.json`).
9. Lips and teeth: each shape is settled so no tooth, gum or tongue point is inside a lip; a shape whose lip would go far through the teeth is held to the largest share that settles (`lipsCarriedOffTeeth` in `build_record.json` lists them). The top of the upper gum leans back out of the way of the lip's fold.
10. The four faces of F3 are mixes of shapes in `donnie.json` `presets`. Each mix is measured as a whole (`presets` in `metrics.json`). Lids that a mix lays on an eyeball are put back and the difference goes into one shape of the mix (`presetLidCarriers`).
11. `wip_stills.sh <folder>`: two quick stills (front beside F3, side beside P3) from the commit checked out, at few samples, the commit in the file names.
12. Hair strands: the hair has its own unrolling (UVs) and a strand picture written by the script (`strand_picture`) and embedded in the file as a normal map; the strands turn about two hinge lines (`HairFlow`). The fringe is two layers of locks; the mullet ends in tips. Brows, mustache and fringe use the same picture. The strands' colour (`hair.strandPicture.colour`): a second, grey picture on the same strands, embedded in the file as the material's colour picture; the points' colour is multiplied by it (grooves darker than crowns; each lock and each strand in it a little lighter or darker than its neighbour). The points carry the lightest strand's colour, so the middle strand reads the colour named in `colours`. Brows (`colours.brow`) and mustache (`colours.mustache`) have their own browns. `render_proofs.py` multiplies the points' colour by this picture, as the page does; `measure_colour.py` reads the same boxes on a sheet's tile and on the render; `same_shape.py` compares two head files point for point.
13. Marks on the face (`FaceRelief`, `faceRelief` in `donnie.json`): grain, thumb dishes, tool strokes and crease lines (lid fold, under the lower lid, nose wing to mouth corner, second chin, under the lower lip) are drawn by the script into one normal map, unrolled about an upright axis, and embedded in the file. They are shading only: the forms themselves are not in the points. They are fixed to the skin's own unrolling, so they stay on the surface when the face moves.
14. `tongueOut`: the template's tongue is one end of a box of the mouth's inside. The floor and back of that box stay; the tongue is lifted over the lower teeth and lower lip column by column, narrowed, and its underside brought up onto the lip. The points that come out are thinned apart from the gums so the two are never merged.
15. Inside the mouth: skin of the lips that lies inside the mouth is painted dark (`insideOfLips`); the gums part beyond 5 mm of a tooth is the mouth's socket and is painted dark (`mouthSocket`). The body's neck stands up inside the head as a column whose front is 22 mm behind the eye origin at mouth height; the mouth is drawn in, in depth only, to end in front of it (`mouthDepth`), so the back teeth are flattened in depth.
16. The mouth at rest. (a) `lipsMeet` (`lips_meet`): the template's lips stand a little apart at the middle (1.19 mm; the record's `fitted.lipsMeetAtRest` gives the gap by column). Column by column across the mouth the lower lip's upper edge is raised and the upper lip's lower edge lowered until they overlap by `overlapMm`, fading out over `reachMm` away from the edge and to nothing at the corners; this is done on the rest shape, before the lips are settled off the teeth, so every shape starts from closed lips. (b) `lipsPaint` (`lips_picture`): the lips' colour is not on the points (they are 3 mm apart at the lips) but in a colour picture of the skin, embedded in the file as the face material's colour picture on the same unrolling as the marks of the face (about 0.5 x 0.4 mm a point); the points' colour (the skin's) is multiplied by it, as the hair's is by its strands, so `render_proofs.py` and the page draw it the same way. The upper lip is the band between `upperTop` and the meeting line, the lower lip between that line and `lowerBottom` (both read off F3 by column, in mm on the front view); the colour ends at those edges over `edgeMm`; the lower lip's colour turns to `lowerColourAtItsLowerEdge` on the way down. The meeting line is not drawn by hand: it is where, seen from the front, the skin that goes down with the jaw begins; it is drawn dark over `lineHalfMm`, weaker toward the sides (`lineStrengthAcross`) where the fold itself is already dark. The picture rides the skin in every shape. (c) Two `sculpt` lobes (the last two) roll the lower lip's lower half forward and set the dip under it lower, so the lip has a lower edge with shade under it. What breaks first: move `mouthLineMm` or the lip heights and `upperTop`/`lowerBottom` must be read off the sheet again; the picture is filled from the rest shape, so a point of the picture between two triangles of the unrolling stays white if the unrolling is changed (`lipsPicture.pointsOfThePictureNotWhite` in the record is the check).

## Frame

Millimetres in `donnie.json`; x is his left, y is back (forward is minus), z is up, the origin is the point midway between the centres of his eyeballs. The files are metres, y up, and he looks down +z, as `src/faces/head.ts` wants: nodes `head` (all 67 names), `eyeball_L`, `eyeball_R`.
