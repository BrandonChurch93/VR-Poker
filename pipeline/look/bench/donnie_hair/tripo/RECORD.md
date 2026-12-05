# Brandon's Tripo heads: the kinds of triangle (B972 (5)(a))

Words: MEASURED = a number a tool here printed; STATED = seen by eye in a picture named beside it; UNKNOWN = not looked at.
The three files are in the repo's draft release `tripo-heads-20261205` and never go into git. They are worked on in `/tmp/tripo`, outside the tree.
Clock readings are Mountain Time.

## Tools (this folder)

- `tripo_load.py`: the file to arrays (points, normals, unwrapping, triangles) and its three pictures, in a work folder outside the tree.
- `tripo_feat.py`: for each triangle his colour, his roughness and metal (read from his pictures at the triangle's middle in the unwrapping), its middle, its area; the points welded by place so that joined pieces can be found.
- `tripo_kinds.py --file <glb> --work <folder> --name <man> --out <folder> [--set '{...}']`: the kinds. Writes `<man>.kinds.2048.png`, `<man>.kinds.json`, `<man>.kinds.tri.npz`.
- `tripo_draw.py --work <folder> --name <man> --out <jpg> [--face [--box x0,x1,y0,y1]]`: front, his left, back, his right by the triangles' middles; top row his own colours, bottom row one colour a kind.

## What is written for each man

- `<man>.kinds.2048.png`: one grey level a kind in the file's own unwrapping, 2048 square. Row 0 is v = 0 and column 0 is u = 0, as his own three pictures lie. Bled outward 2 px.
  Grey: 0 no triangle, 28 skin, 56 hair of the head, 84 brow, 112 moustache, 140 eye, 168 lip, 196 cloth, 224 chain, 255 not told.
- `<man>.kinds.tri.npz`: array `kind`, one number a triangle in the file's own order of triangles (0 none, 1 skin, 2 hair, 3 brow, 4 moustache, 5 eye, 6 lip, 7 cloth, 8 chain, 9 not told).
- `<man>.kinds.json`: the counts by kind, the numbers used, what was found on the way (eyes' places, pieces).
- `<man>.kinds.views.jpg`, `<man>.kinds.face.jpg`, `<man>.kinds.chest.jpg`: the drawings.

## How the kinds are told (the order of the steps in `kinds_of`)

1. By his colour and roughness pictures at each triangle: dark (the largest of red, green, blue under `darkMax`) and less rough than `roughSplit` = hair-like; dark and rougher = cloth; light and not pink = white cloth, or in the upper half and on the front the white of an eye; metal over `metalLeast` or yellow = chain; pink = skin.
2. A joined metal piece whose middle colour is not yellow (the zip's teeth) goes to the cloth.
3. The two whites give the eyes' places and the distance between them; every box after is in that distance.
4. Hair-like triangles are split into pieces joined across shared points. The largest is the hair of the head. A piece in the brows' box is a brow, in the moustache's box the moustache, in an eye's box the eye. A small one elsewhere on the face goes to what lies round it. Any other piece takes the kind most triangles round it have.
5. What is still not told takes the kind most of its neighbours have, in rounds.
6. A joined piece of skin or cloth that is not the largest of its kind and is not on the face takes the kind round it.
(Added with Vince and Sal, 12:46 PM; Donnie's kinds were run again with the changed tool and came out the same triangle for triangle, MEASURED.)
A cloth of skin-like colour is told by his roughness picture where a number is given for it (`clothRoughLeast`: Vince's roll-neck, Sal's shirt). A dark piece of some size below the cloth's top is cloth whatever lies round it (Sal's tie). A hair-like piece with nothing told round it is asked again after step 5 (the hollows of Vince's ears went to skin this way).

7. Lip: skin in a box under the moustache that is redder or less rough than `lipRoughMost`; only the largest joined piece stays.
8. Light triangles in the upper half that are not on the front lie inside the head: left as not told.

## Donnie (`donnie_head_tripo_5b6fceb5.glb`), run at 12:33 PM

MEASURED: sha256 `dbde8338...0e03`, as in his list. 2,547,792 points (2,497,660 welded by place), 4,995,584 triangles. Box x -0.5 to 0.5, y 0 to 0.8528, z -0.3136 to 0.3136, in the file's units. y up, face toward +z, his left at +x.

MEASURED (`donnie.kinds.json`):

| kind | grey | triangles | share of triangles | share of area |
|---|---|---|---|---|
| skin | 28 | 435,079 | 8.71% | 16.82% |
| hair of the head | 56 | 2,358,419 | 47.21% | 37.81% |
| brow | 84 | 37,934 (two pieces 18,447 and 18,778) | 0.76% | 0.44% |
| moustache | 112 | 38,518 | 0.77% | 0.44% |
| eye | 140 | 5,672 | 0.11% | 0.11% |
| lip | 168 | 14,934 | 0.30% | 0.45% |
| cloth | 196 | 2,016,748 | 40.37% | 43.07% |
| chain | 224 | 81,074 | 1.62% | 0.72% |
| not told | 255 | 7,206 | 0.14% | 0.15% |

- MEASURED: eyes at (0.0853, 0.5159, 0.2034) his left and (-0.0912, 0.5162, 0.2042) his right, 0.1765 apart.
- MEASURED: the hair of the head is one joined piece of 96.48% of all hair-like area; the brows and the moustache are pieces of their own, not joined to it or to each other.
- MEASURED: hair against the black jacket is told by his roughness picture: the hair's roughness lies near 162 to 165, the black cloth's near 212 to 214; the split is 190. Their colours are close (hair about (75, 39, 43), jacket about (42, 24, 34)).
- MEASURED: of 415 hair-like pieces not joined to the hair (31,748 triangles), 30,097 triangles went to the cloth by what lies round them (dark, less rough bits of the jacket), 9 to skin, 4 to the chain, 1,638 to not told.
- MEASURED: 19,220 metal triangles in 30 pieces that are not yellow (the zip's teeth) went to the cloth. The chain is one joined piece.
- MEASURED: the share not told is 0.14% of triangles (7,206): 5,350 light triangles and a dark piece of 1,638 joined to them, which lie inside the head behind his right eye (x about -0.05, y about 0.51, z -0.12 to 0.01), and 218 more that touch nothing told.
- STATED from `donnie.kinds.views.jpg`, `donnie.kinds.face.jpg`, `donnie.kinds.chest.jpg` beside his own colours: the hair's edge follows his drawn fringe and sideburns and its lower edge on the collar; the ears and the neck are skin; the collar's edge is the cloth's edge.

Weak, said plainly:

- The lip is the weakest kind: told by redness and roughness in a box, its lower edge is ragged and its sides reach as far as the moustache's ends (STATED from `donnie.kinds.face.jpg`).
- The eye is the white and the dark of the eye inside the whites' box; the lids are skin. The eye's edge was not checked closer than the face drawing.
- CORRECTED at 12:46 PM: the band of metal triangles in the chain's piece that runs straight across from one corner of the chain to the other is NOT under the shirt. MEASURED (for its middle part, |x| < 0.06, y > 0.08, 6,819 triangles): none of it has cloth in front of it; its colour in his colour picture is (225, 200, 196), the shirt's ((227, 201, 197) just above it); its metal in his metal picture is 201, the chain's (203), where the shirt's is 2. So it lies at the surface, wearing the shirt's colour and the chain's metal, and it cannot be told by a place under the cloth. It is left as chain. It could be told by colour (not yellow) if that is wanted. `donnie.chain_behind_cloth.png`: the chain's triangles from the front, yellow = no cloth in front, blue = cloth in front by less than 0.005 units, pink = by more (14,468 triangles, at the two corners where the chain goes behind the jacket's edge, and a few at the bottom).
- Where a zip's tooth touches the chain it stays chain.
- The stubble's dots on the cheeks and neck are skin.
- The numbers are Donnie's. Vince's and Sal's files have their own, below.

## Vince (`vince_head_tripo_e754451b.glb`), run at 12:43 PM

Numbers that differ from Donnie's (`vince.set.json`): roughSplit 113, clothRoughLeast 170, and for the lip lipY [-1.0, -0.83], lipXMost 0.44, lipRedOverGreenLeast 81, lipRoughMost 0.

MEASURED: sha256 `7c04bca4...5af6`, as in his list. 2,531,473 points (2,499,863 welded), 4,999,726 triangles. Box x -0.4725 to 0.4725, y 0 to 1.0, z -0.3545 to 0.3545.

| kind | grey | triangles | share of triangles | share of area |
|---|---|---|---|---|
| skin | 28 | 886,818 | 17.74% | 27.26% |
| hair of the head | 56 | 2,066,717 | 41.34% | 30.54% |
| brow | 84 | 75,187 (two pieces 32,562 and 42,232) | 1.50% | 0.69% |
| moustache | 112 | 0 | | |
| eye | 140 | 12,833 | 0.26% | 0.24% |
| lip | 168 | 11,125 | 0.22% | 0.21% |
| cloth | 196 | 1,946,203 | 38.93% | 41.06% |
| chain | 224 | 0 | | |
| not told | 255 | 843 | 0.02% | 0.01% |

- MEASURED: eyes at (0.1137, 0.6041, 0.2126) his left and (-0.1318, 0.5995, 0.2042) his right, 0.2455 apart.
- MEASURED: his hair and his jacket are the same colour (hair about (39, 27, 38), jacket about (41, 28, 39)); they are told apart by his roughness picture alone: the hair's roughness lies 102 to 110, the jacket's 118 to 126, with a dip at 112 to 114 (19,773 dark triangles in that step against 671,109 and 395,467 at the two peaks). The split is 113. This gap is narrow.
- MEASURED: the hair of the head is one joined piece of 96.89% of the hair-like area; between it and the jacket lies the neck's skin all round (STATED from the back and side drawings).
- MEASURED: the roll-neck has a skin-like colour (about (177, 125, 110)) and is told by roughness: 242 to 251 against the skin's 80 to 103; the split is 170.
- MEASURED: 2,695 hair-like triangles (the hollows of the ears) went to skin, 11,518 to cloth.
- Weak: the lip. His lips are hardly redder than his skin (red over green 82 to 87 at the mouth against 72 to 82 round it); the lip kind is a thin band at the mouth's line. The eye as for Donnie.

## Sal (`sal_head_tripo_d1bfb1bd.glb`), run at 12:43 PM

Numbers that differ from Donnie's (`sal.set.json`): darkMax 145, roughSplit 210, clothRoughLeast 190, moustacheXMost 0 (no moustache), and for the lip lipY [-1.14, -0.92], lipRedOverGreenLeast 71, lipRoughMost 0.

MEASURED: sha256 `cafbfc00...89cc`, as in his list. 2,533,952 points (2,499,942 welded), 4,999,882 triangles. Box x -0.5 to 0.5, y 0 to 0.7091, z -0.3426 to 0.3426.

| kind | grey | triangles | share of triangles | share of area |
|---|---|---|---|---|
| skin | 28 | 1,487,397 | 29.75% | 28.60% |
| hair of the head | 56 | 930,558 | 18.61% | 7.22% |
| brow | 84 | 86,704 (two pieces 48,255 and 38,274) | 1.73% | 0.48% |
| moustache | 112 | 0 | | |
| eye | 140 | 13,818 | 0.28% | 0.14% |
| lip | 168 | 20,811 | 0.42% | 0.23% |
| cloth | 196 | 2,457,786 | 49.16% | 63.30% |
| chain | 224 | 0 | | |
| not told | 255 | 2,808 | 0.06% | 0.03% |

- MEASURED: eyes at (0.0793, 0.4929, 0.2486) his left and (-0.0839, 0.4910, 0.2489) his right, 0.1632 apart.
- MEASURED: his hair is brown (about (110, 66, 72), roughness 150 to 190); his suit is darker (about (86, 50, 69), roughness 240 to 256). The split is 210. The hair is lighter than Donnie's, so the dark line is 145.
- MEASURED: the hair of the head is one joined piece (the ring round the back from temple to temple; the crown is skin), 72.49% of the hair-like area. The rest of the hair-like area is the tie (dark red, roughness 122 to 146, like hair by the numbers): 154,461 triangles went to cloth by the rule of a dark piece below the cloth's top.
- MEASURED: the shirt is cream (about (208, 159, 136) to (230, 188, 163)), close to his skin in colour, and is told by roughness: 190 and over against the skin's 120 to 150.
- STATED from `sal.kinds.chest.jpg`: a few skin-coloured specks stay on the collar's edges and on the tie's knot; the nostrils' shadow under the nose shows as a dot of not told.
- Weak: the lip (a band at the mouth's line, the lower lip mostly). The eye as for Donnie. Light streaks in the brows were given to the brow by their neighbours.
