# Donnie's ears (B1158): the cause counted, and a proposal for his head's builder

Read on the head files of `origin/agent/head-donnie` at 0011d5b0 (0d2d1d4e holds the same bytes): `donnie-head.film.glb` 9,994,108 B sha256 cfcac93e…,
`donnie-head.rough.glb` 3,107,984 B sha256 387b161d…. The head files are not in this folder and not in this branch. Nothing here is named to the joiner.
The scratch branch of B1158 is kept on this machine only: the hair's builder pushes `agent/head-donnie-hair` and nothing else, so the proposal is this
folder's tools, which take his file in and write a patched copy out by a rule of place (no point index is stored).

The ear here is: the head mesh's skin triangles whose middle stands in the box |x| > 50 mm, y -34..38 mm, z -98..-44 mm in the file's own frame
(529.262 mm a unit). The box also takes the side skin of the head that lies under the hair.

## Counts (MEASURED; `ear_counts.py`, `ear_overlap.py`, `ear_stretch.py`; the json files beside them; his left / his right)

| | film | rough |
|---|---|---|
| triangles | 1,811 / 1,810 | 768 / 762 |
| points | 1,172 / 1,139 | 522 / 525 |
| winding opposes the file's own normals | 45 / 35 (30.3 / 23.8 mm2) | 32 / 24 (22.3 / 21.6 mm2) |
| the same in the whole head's skin | 494 (1,026 mm2) | 288 (232 mm2) |
| edges folded over 120 degrees (over 150) | 92 / 72 (47 / 41) | 47 / 49 (29 / 25) |
| triangles at such a fold | 158 / 128 | 86 / 86 |
| doubled points: rows at places | 404 at 177 / 355 at 162 | 212 at 98 / 209 at 92 |
| of those, places whose normals differ | 0 / 0 | 0 / 0 |
| triangles lying within one texel | 25 / 53 | 11 / 5 |
| triangles covering no texel's middle | 154 / 187 (129 / 162 mm2) | 74 / 58 |
| triangles mirrored in the picture | 173 / 30 | 18 / 27 |
| texels that two triangles over 1 mm apart both cover | 6,862 of 97,992 / 5,556 of 99,100 | 1,372 of 16,462 / 1,278 of 16,531 |
| triangles with over half their texels so | 287 (788.5 mm2) / 253 (688.3 mm2) | 159 (977.5 mm2) / 148 (749.7 mm2) |
| texels a mm, the ear's middle | 4.83 / 4.78 | 1.74 / 1.84 |
| triangles under a fifth of that in their thinnest direction | 255 (392 mm2) / 277 (419 mm2) | 80 (161 mm2) / 75 (206 mm2) |
| in any of the three picture lists (shared, no texel, thin) | 505 (1,046 of 5,529 mm2) / 507 (1,000 of 5,557 mm2) | 240 (1,080 of 5,375 mm2) / 221 (886 of 5,208 mm2) |
| normal picture tilted over 45 degrees at the triangle's middle (over 70) | 457 / 422 (140 / 121) | 121 / 128 (20 / 15) |
| colour picture under 100 at the triangle's middle | 401 / 419 | 164 / 170 |

No edge is run the same way by two triangles, none has more than two triangles, none is open: the winding is agreed across the mesh, so a triangle whose
winding opposes its normals is one that lies folded over under its neighbours. The point colours are all white. The triangles lying within one texel are
25 / 53 on film (the most on one texel 7 / 23); the colour of those texels was not read. The file's point normals are the area-weighted mean of the triangles at each place.

## The cause, in three parts

1. Winding (MEASURED, small): the 45 / 35 film and 32 / 24 rough triangles above. The material is two-sided and the page turns the normal of a triangle
   that faces away by its winding, so these are lit from the wrong side: by eye, the thin black slivers along the fold through the hollow of the ear.
2. The picture (MEASURED counts; the reading of the stills is by eye): the ear is laid into the picture by the round-the-head unwrapping, so its front
   and back and the head's side behind it lie over one another and the triangles that face along the view of that unwrapping are squeezed to a line.
   About a fifth of each ear's area is in the three picture lists. By eye on the marked stills the flat lighter facets and the brown streaks of the
   plain still lie in the violet and green triangles, and the one-grey still (pictures unread) is smooth there.
3. The shape (MEASURED counts; by eye): the folds over 120 degrees. In the one-grey still the hollow of the ear and the lobe's root still show creased
   facets and slits. This part cannot be mended without moving points and is left.

## Proposal 1: `ear_rewind.py` (index bytes only)

Swaps the second and third index of each ear-box skin triangle whose winding opposes the mean of its three points' normals; the bytes are written in
place in the index block. MEASURED (`mend.film.json`, `mend.rough.json`, `ear_shapes.py`): film 45 + 35 triangles, 208 bytes changed, 9,994,108 B before
and after; rough 32 + 24, 158 bytes, 3,107,984 B before and after; opposed in the boxes after: 0; point rows changed: 0; shapes 67 film and 57 rough
before and after; largest ear-point move at eyeBlink 1 film 0.0 / 0.0 mm, rough 0.000273 / 0.000219 mm, at the laugh (his `shots.json` page_laugh)
film 1.5198 / 1.574317 mm, rough 1.526123 / 1.574595 mm, equal before and after. The normals are not changed, so his normal bake stands. If the
re-wind is done in his fit before the normals are computed, the bake must be done again.
By eye (`stills6/rewind.*.jpg`, before | after): only the thin black slivers go or lighten; the facets and streaks stay.

## Stills (`stills6/`, made by `ear_still.py`)

`tri.<tier>.<seatL|seatR>.jpg`: plain | marked | one grey, at 6 times from the seat set-up of the B1131 pairs, cropped to the ear (seatL shows his
right ear, seatR his left). Marks: red opposed winding, yellow a fold over 120 degrees, light blue within one texel, green thin in the picture,
dark blue no texel, violet shared texels; the earlier colour wins. `rewind.<tier>.<view>.<seat|soft>.jpg`: before | after proposal 1.
Limits: the camera and both lights are this bench's (a sun as in the B1131 pairs; "soft" is an even sky with one lamp 34 degrees to the side, a
stand-in for a studio light), not the game's page and not his proof light.

## His new tip d946d098 (4:42 PM): both tools run again by place

His head files changed at d946d098 (points of the head's mesh film 16,589 -> 16,548, rough 6,354 -> 6,206; whole file film 9,977,896 B sha256 180d6a20…,
rough 3,068,752 B sha256 7b0f7b3b…). Everything from here on is read on those files; the json of this section is in `d946d098/`. The ears' triangles,
points, opposed triangles and folds count the same as at 0011d5b0 (MEASURED: 1,811 / 1,810 and 768 / 762 triangles; 45 / 35 and 32 / 24 opposed;
92 / 72 and 47 / 49 folds over 120 degrees).

## Proposal 2: `ear_repaint.py` (the two pictures of the face's material only), run after proposal 1

The rule is in the tool's head. In short: only ear triangles whose middle stands over 5 mm from the hair's surface are mended (MEASURED at 0011d5b0: beyond
5 mm no ear triangle has a fifth or more of its texels under 100, so the skin under the hair keeps its dark texels). A texel one of them reads is
repainted when two triangles read it at places over 1 mm apart or facing over 90 degrees apart, or when it is under 100 and only such triangles read it, or when the triangle reading it
is squeezed (under a fifth of the ear's middle count of texels a mm in its thinnest direction; its inside and a band of one texel), with the gutter
texels beside those. Colour: the mean of the 6 nearest sound texels of the ear in space. Normal picture: flat, so the point's own normal lights it.

MEASURED at d946d098 (`d946d098/repaint.<tier>.json`, his left / his right):

| | film | rough |
|---|---|---|
| ear triangles clear of the hair | 909 / 891 of 1,811 / 1,810 | 437 / 435 of 768 / 762 |
| texels repainted | 9,079 / 8,145 of 97,871 / 98,988 the ear reads | 1,838 / 1,880 of 16,453 / 16,527 |
| of them: shared or faces turned / squeezed more / gutter | 6,816 + 1,788 + 475 / 5,570 + 2,144 + 431 | 1,312 + 399 + 127 / 1,321 + 378 + 181 |
| reach to the sound texels, middle and largest | 0.99, 4.03 mm / 0.93, 4.16 mm | 1.39, 5.62 mm / 1.43, 5.73 mm |
| left because a triangle outside the box reads them | 0 / 0 | 0 / 0 |
| colour picture, bytes before -> after | 452,105 -> 454,207 (JPEG, the file's own tables) | 421,701 -> 422,008 (PNG) |
| normal picture, bytes before -> after | 1,275,897 -> 1,269,274 | 853,871 -> 848,732 |
| the file, bytes before -> after both proposals | 9,977,896 -> 9,973,372 (4,524 fewer) | 3,068,752 -> 3,063,916 (4,836 fewer) |
| blocks of the file byte for byte the same | 240 of 242 (the two pictures written again) | 163 of 165 |
| texels not repainted that moved by writing the JPEG again | colour: 27,042, largest 17, 780 over 4; normal: 430,889, largest 32, 7,757 over 4 (mean 0.08) | 0 (PNG) |
| shapes before / after | 67 / 67 | 57 / 57 |
| largest ear-point move at eyeBlink 1, before = after | 0.0 / 0.0 mm | 0.000273 / 0.000219 mm |
| largest ear-point move at the laugh, before = after | 1.5198 / 1.574317 mm | 1.526123 / 1.574595 mm |

No point, index or shape block changes (they are among the blocks that are byte for byte the same; proposal 1 before it changes 208 film and 160 rough
index bytes). The film file does not grow, so no cut is named. The cost on film: the JPEG is written again, so texels outside the ear move a little
(the row above); on rough nothing outside the repainted texels moves.

By eye (`pairs/pair6.*.jpg` at 6 times, `pairs/pair3.*.jpg` at 3 times with the head at rest, turned to his left and to his right; before | after both
proposals): on both tiers the streaks and the flat lighter facets of the ear's rim and outer bowl are gone or much less and that part reads as one
smooth pink form. What stays: the creased fold through the hollow of the ear with its dark slits and the creases at the lobe's root (the shape, part 3);
on film a small dark stepped mark by the lobe of his left ear, there before as well; on rough, under the soft light, two small stepped blocks on the rim
of his left ear that the streaks covered before (cause not yet read). The ear after is plainer than a drawn ear: where it was repainted it has no
drawn detail, only the points' own normals.

## Proposal 2, second reading (4:56 PM), and where the work stands (B1184, 4:58 PM)

The two stepped blocks on rough were islands of drawn normal texels left inside the flat part (seen in the picture itself). `ear_repaint.py` now also
repaints whole every triangle clear of the hair that has a quarter or more of its texels marked (`--whole 0.25`). MEASURED at d946d098
(`d946d098/repaint.rev2.<tier>.json`): triangles repainted whole film 114 / 112, rough 103 / 71; texels repainted film 12,868 / 12,020, rough 2,980 / 2,686;
film file 9,977,896 -> 9,969,584 B (8,312 fewer), rough 3,068,752 -> 3,061,608 B (7,144 fewer); blocks the same 240 of 242 and 163 of 165.
`pairs/pair6.*.jpg` are drawn with this reading; `pairs/pair3.film.*.jpg` with the first reading (the 3x pairs of the second reading and of rough were
not drawn: the work stopped here). By eye on `pair6.rough.seatR.soft.jpg` the two stepped blocks are gone; two small flat facets stay (the shape).

B1184 (lead, 4:58 PM): the ears counted here are the game net's ears laid on Brandon's; Brandon's word is to go on with his own files. The re-wind and
the repaint are NOT taken as the mend. They stay here as measured. The ears are to come from Brandon's own surface as a piece each (next folder).
