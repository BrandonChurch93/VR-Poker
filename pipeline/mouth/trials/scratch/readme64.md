
## B2413, B2421: Vince's tongue on the light's view; whose mouth sheet b29 showed (Dec 7, 4:05 AM)

The readers' 183 for Vince's tongue (B2393 (3)) was read on the light's sheet b29. The light's builder gave its view
(preset hand.before-draw, seed 1987, 1,280 x 720, the seat's eye [0, 1.25, 0.898] on [-0.827, 1.26, 0], 13.3 degrees
upright, line C6.21, tick 60 of the line, the voice at its peak), its tree (338e7b936) and Vince's head blobs in it:
rough 68d887f7, film 224ba001. Read from those blobs: rough 7,442 points with 3,192 triangles of inside, film 28,273
points with 11,663: the inside the head's builder ships (the film counts are those of the pair of 85191cf93 before any
fit), not the fitted piece (WN: 6,240 points on rough, blob 70dbf49c; 24,524 on film, blob 9ccda212). So the flat
salmon slab and the folded khaki plates the readers named there are not the fitted piece's.

`proofb29.mjs` (a copy of proof.mjs kept in the scratch tree, with --w, --h, --preset and a view `cam` laid by --cam)
and `vb29.sh <tier> <head glb> <name>` draw that view over merge 31 with a head served in place of the tree's and the
face driven by the game. `maskhead.py` on the same head gives the part mask's still. `vshare.py <plain> <mask>` is the
row of B2413 (1): the tongue's mean lum as a share of the upper row's (each part less its 1 px rim).

| | tongue | upper row | hollow | tongue over upper row |
|---|---|---|---|---|
| WN rough, b29's view | 130.2 (rgb 211, 98, 85) | 167.1 | 13.9 | 0.78 |
| WN film, b29's view | 103.2 (rgb 180, 73, 57) | 170.2 | 5.4 | 0.61 |
| the light's rough frame, through WN's mask (the mouths do not lie px on px) | 182.2 | 116.4 | | |
| a copy of F2's laughing mouth, parts by colour (925 and 514 px) | 74.1 | 176.1 | 17.5 (dark inside) | 0.42 |

`fit_mouth.py`: `oneLight` takes `towardByPart {"3": [x, y, z]}`, a part's own direction in place of `toward`.
`vince.VT1.json` is WN with the tongue's normals turned toward the back of the mouth (0, 0, -1) and nothing else.
`vbench.sh` draws the same row on the bench's plain bake (faceFront, 13.3 degrees upright, --noChain).

The grey-brown that colour alone leaves on Sal's tongue (P12T1: rgb 60, 39, 28 with the colours at 3 hundredths):
STATED from the head's material and three's shading, no control drawn: the lamp's mirror-like share (specular) of the
standard material, which does not pass through the base colour; at the piece's texel (uv 0.4475, 0.4781) the
material's roughness is 0.54 and its metalness 0.02.

Rows on 402ebbc50 (`rowsum.py`), MEASURED. P12 film: straight piece 31 (front, laugh; MET against 32), 31 (widest
speech), 41 and 38 from the seat; teeth 24/24, 18/18 front and 12/12, 10/10 seat MET; hollow front laugh spread 3.4,
thirds 12.9/14.7/16.2, mean 15.5 NOT MET; step front 26, 28 against 17 and seat 16, 17 against 9 NOT MET. P12T3 rough:
as P12 rough in every row but the older tongue floors (+0.2 where +20 stood; that floor is withdrawn for Sal by
B2421 (2)); hollow front laugh spread 7.1, thirds 17.1/15.3/16.9, mean 18.2 NOT MET.
P12T3 film: as P12 film in every row but the withdrawn floors (+2.0); hollow front laugh spread 3.4, mean 15.4 NOT MET.

Bar 1 for Sal on 402ebbc50 (`sface.sh`, read in short by `sfsum.py`), P12T3 rough (blob ceaa4828), one draw, rest,
smile, laugh, widest speech from the seat, the front and both three-quarter views (16 stills): far sheet over the
piece's picture 0 px in all 16; the painted body in the piece's box 0 px in 15 and 813 px in one (left three-quarter,
widest speech), all in rows 822 to 857 of the still, under the chin and outside the lips (SEEN: the body beside the
neck; the box's lower edge there is the piece's own lowest point, not the lips'); the shell's px (far sheet inside
the head, off the piece) 29 in three stills of the left three-quarter view, at x 184 to 186, y 274 to 283. By the
letter of B2139 (4) the bar is NOT MET on that one still; said to the lead. P12, P12H and P12T3 have the same
positions on both tiers (greatest difference 0.0, MEASURED), so the draw holds for the three. Film: drawing.
