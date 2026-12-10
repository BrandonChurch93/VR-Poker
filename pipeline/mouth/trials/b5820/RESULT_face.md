# RESULT_face.md: B5820 (2): the two reads by files. Written 5:08 AM MT, Dec 10. Nothing built, nothing mended, no file changed

Files: the carried VT102f 20dd89b6 and the closed scratch trial VT104f aa6c8e56, both in shared memory alone. Prints: face104.out, both102.out.

## Read 1 (MEASURED, face104.py, one run): which way the triangles face the twelve eyes at the laugh's peak
The angle is between the drawn face's upright and the line to the eye, at the triangle's middle; under 90 is turned to the eye. The upright
agrees with the lay's own rule on 100.000 in 100 of 43,167 triangles before E0, on both files.

| triangle | file | E0 | E0+R20 | E0+L20 | E0+U15 | E0+D15 | E0+IN30 | C | C+R20 | C+L20 | C+U15 | C+D15 | C+IN30 | drawn from |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 43155 | VT102f | 103.5 | 113.5 | 93.6 | 103.2 | 103.5 | 102.8 | 103.5 | 113.5 | 93.6 | 103.3 | 103.4 | 102.8 | 0 of 12 |
| 43155 | VT104f | 86.7 | 96.4 | 77.0 | 88.3 | 85.0 | 86.2 | 86.0 | 95.8 | 76.4 | 87.7 | 84.4 | 85.5 | 10 of 12 (not the two R20) |
| 43156 | VT102f | 98.1 | 108.1 | 88.3 | 98.9 | 97.2 | 97.5 | 97.8 | 107.7 | 87.9 | 98.6 | 96.7 | 97.2 | 2 of 12 (the two L20) |
| 43156 | VT104f | 94.3 | 104.3 | 84.4 | 94.4 | 94.2 | 93.7 | 94.2 | 104.2 | 84.3 | 94.3 | 94.0 | 93.6 | 2 of 12 (the two L20) |

So the UNKNOWN of RESULT_t104.md is a number: the 5.0 mm move turned triangle 43155 by 16.8 degrees at E0 (103.5 to 86.7), past 90, to ten of
the twelve eyes, and those ten are the ten eyes that read it THROUGH on VT104f (read104.out). On VT102f it stands turned from all twelve, the
nearest 93.6 degrees from the two eyes 0.20 m left: 3.6 degrees from being drawn. Triangle 43156 on VT102f is drawn from the two left eyes at
88.3 and 87.9 degrees (the 31 and 32 px). The other four triangles that hold row 24253 (42703, 42705, 42706, 43157) are turned from all twelve
eyes on both files (the nearest: 43157 on VT102f, 91.0 degrees from C+L20).
The 40.7 mm side joins rows 24253 and 24484 and is shared by 43155 (rows 24484, 24253, 24252) and 43156 (rows 24484, 24483, 24253).
My forecast in WORDS_face.md held on both lines.
A SLIP OF MINE in the tool's print: each line says "drawn from 12 of 12 eyes"; that count is wrong (my test for the word "drawn" also took
"NOT drawn"). The per-eye words on the same line are right and the table above is taken from them. The tool is not mended and not run again.
Whether the upright's sign was +1 is not printed; by the lay's formula (y down the picture, den < 0 = counter-clockwise seen from the eye)
it is the glTF front face: STATED from reading the code, not printed.

## Read 2 (by the page's own files; my tree, main's src not fetched: UNKNOWN whether main differs)
- The game's page draws Vince's head on ONE side: src/scenes/vince/built/load.ts:37 (loadHead) and :49 (wearWorld);
  src/faces/head.ts:84-87 (GLTFLoader at :85); src/scenes/vince/built/wear.ts:35 ("clay_head" in KEPT) and :78-81 (a kept material is
  returned as it is); the head file's material "clay_head" has no doubleSided key (MEASURED on VT102f's JSON);
  node_modules/three/examples/jsm/loaders/GLTFLoader.js:3610-3612 (DoubleSide only when doubleSided === true);
  node_modules/three/src/materials/Material.js:87 (FrontSide), three 0.185.0. src/world/lights.ts:486 changes that material's shader and
  sets no side. So the lay's rule is the game page's rule. (b5266/README.md said the same of the file on Dec 9.)
- The faces viewer's picture() (src/faces/viewer.page.ts:88-91) draws with the head's own materials: one side.
- The faces viewer's bench picture parts() (src/faces/viewer.page.ts:92-112) draws with flat materials made with side: THREE.DoubleSide
  (:70, :74; set at :101): BOTH sides. It is the picture on which a tool counts the px between the lips that are not skin (:43).
A SLIP OF MINE: WORDS_both.md gives wear.ts:76-79, viewer.page.ts:89-92 and :93-112; the lines above are the right ones.

## The lay with the rule off (MEASURED, both102.py, one run, 48 lays; (K0) MET 31 px, 138 cells, [43156]; (K1) MET)
VT102f, a triangle that is not skin drawn on both sides. THROUGH px, rule on / rule off:
- the widest speech: E0 0/950, E0+R20 0/737, E0+L20 0/1096, E0+U15 0/863, E0+D15 0/987, E0+IN30 0/1682, C 0/969, C+R20 0/743,
  C+L20 0/1109, C+U15 0/894, C+D15 0/991, C+IN30 0/1709; on 12 lining triangles (43059-43061, 43121-43127, 43153, 43154), each from 12 eyes.
- the laugh's peak: E0 0/13241, E0+R20 0/12703, E0+L20 31/12663, E0+U15 0/12062, E0+D15 0/13772, E0+IN30 0/24193, C 0/13455,
  C+R20 0/12924, C+L20 32/12866, C+U15 0/12470, C+D15 0/13747, C+IN30 0/24658; on lining triangles 43120-43156 without a gap, each from 12
  eyes but 43156 (11) and with 43085 from 3. Triangle 43155 comes through from all 12 (2,205 cells from E0); so its 16 of 45 points outside
  the skin are seen in a both-sided picture.
- PAST BACK is the same with the rule on and off in all 24 pairs (0 at the widest speech; at the laugh 1, 2, 2, 3 px from E0+R20, E0+D15,
  C+R20, C+D15). Of the THROUGH cells at most 1 has skin turned from the eye in front of it.
- px whose part differs between rule on and off: 797 to 1,870 at the widest speech, 12,062 to 24,660 at the laugh.
From E0 at the laugh the cells lie in x 439..742, y 422..542: a band under the lower lip from corner to corner (painting b5820_both.png).

## What it is and is not
- A FOUND FAULT OF THE CARRIED FILE, by name: in a picture drawn on both sides (the bench's parts picture is one), the lining's outer side
  comes through the showing skin under the lower lip: 737 to 1,709 px at the widest speech and 12,062 to 24,658 px at the laugh from the
  twelve eyes. It is not mended. On the game's page and in every lit still (one side) the same lay reads 0 but the two left rows.
- It is of the kind of the row already on my list by name, "the lining's outer side in front of the skin under the lower lip at the laugh"
  (b5288/lining/README.md, LIST_B5545.md row 5; no trial: B5445, B5446, B5508). Whether the triangles are the same rows as that record's
  42 rows: UNKNOWN, not read. Whether the placed film file B (e46e8164) reads the same with the rule off: UNKNOWN, not laid.
- No bench parts picture was drawn here (no browser file); what the count "between the lips" makes of the band: UNKNOWN.
