# B5266 (4): the page's lit stills of Vince's opening, the placed pair beside the fitted pair (a read, no build)

All MEASURED on Dec 9, 12:43 to 12:56 PM MT, in /dev/shm; no bar is set here.

**What was drawn.** Eight stills, one at a time (`chain.sh`, `drawlit.sh`, printout `chain.out`): the page's lit still of Vince from seat1's camera
(eye 0, 1.25, 0.898; aim -0.859, 1.23, 0; upright 70 degrees; 1280 x 720), by the head's builder's `proofb29.mjs` and his `draw3.sh`'s flags
(scratch/vince_head_second-tools d42f18f6; his files are not committed here), in a scratch clone of the joiner's top d3a519d4, at the laugh's peak
(C6.21, tick 60) and at the widest speech (viseme_aa 1, jawOpen 0.749 baked over the rest), both tiers, for
- placed: the head pair as d3a519d4 holds it (film sha256 e46e8164…, rough cf2fda54…), whose mouth parts are the head's own;
- fitted: trial VT90Rp's film file (e681627e…) and VT90L's rough file (ad91a0d7…).

**A slip.** The first run of the chain stopped at its first draw in 32 s (`chain.first.out`, `log.rough.laugh.first.txt`): the page's startup check
refused because the scratch clone's sparse set left out references/approved. The browser was not lost. The sparse set was widened (75 MB in /dev/shm,
15 OK by the MANIFEST there) and the chain run again.

**The reads.** `litopen.py` (READ A and READ B; its recipe was written before any lit px was read) and `litopen2.py` (READ A2 and A2g, WRITTEN AFTER the
print was seen; say so wherever its numbers go). Luma is Rec. 709 on the 8 bit values. The masks are the head's builder's files-alone read
(`skin_paint/lip_mid_read.py` at 7007b60b with his page weights; `shares.sh`), 8 x 8 sub-px a px, which draws no stick, no body and no light.
- READ A (half or more lining or tongue) FAILS on the fitted files: its mask takes in a band under the lower lip (film laugh: 627 px, of which 381
  lie under the cut) where the files-alone read has the lining nearest the eye and the lit still is px for px the placed pair's skin. Cause UNKNOWN
  (the files-alone read draws both sides of a triangle; whether the page leaves the back side out there was not read).
- READ B on the page's stills FAILS too: the skin of the lower lip passes its tooth rule, and the placed pair shows no lower teeth at the laugh.
  It stands only for the copy of F2.
- READ A2 = READ A's px at or above the lowest row of teeth or tongue in its column. READ A2g = the same with the gums (the placed pair's own gums
  stand where the fitted pair's lining does).

**READ A2g IS SUPERSEDED (1:03 PM MT).** Its cut by rows left out true px of the opening at the sides (lining under the upper teeth in columns with
no lower teeth). `band.py` (printout `band.out`) found the band's cause on the fitted film file at the laugh: of the band's lining, 0.807 is seen
from its BACK (the lining's outer side stands in front of the placed file's nearest surface there, middle 1.48 mm), and the page draws clay_head
one-sided (doubleSided false in the file), so the page does not draw it; the other 0.193 is true opening that A2's cut wrongly left out. READ A3 /
A3g (`litopen3.py`, masks by `shares_cull.sh`: the same files-alone read with a triangle seen from its back left out, no cut by rows; printout
`read3.out`) is the read to use. It too was written after the print.

| still | READ A3g px (lining, tongue, gums; one-sided) | under luma 70 | under 35 | middle luma |
|---|---|---|---|---|
| film, laugh, placed | 319 | 285 (0.89) | 261 (0.82) | 24.1 |
| film, laugh, fitted | 270 | 177 (0.66) | 101 (0.37) | 50.5 |
| film, widest speech, placed | 896 | 697 (0.78) | 589 (0.66) | 28.6 |
| film, widest speech, fitted | 831 | 590 (0.71) | 363 (0.44) | 38.5 |
| rough, laugh, placed | 336 | 278 (0.83) | 87 (0.26) | 41.4 |
| rough, laugh, fitted | 272 | 189 (0.69) | 157 (0.58) | 29.5 |
| rough, widest speech, placed | 887 | 648 (0.73) | 115 (0.13) | 42.7 |
| rough, widest speech, fitted | 802 | 586 (0.73) | 388 (0.48) | 35.9 |

The widest speech's box here reaches y 410 and no longer cuts the mouth. Picture: `stills/mouth1/b5266_lit_opening_a3.png`.

The superseded table (READ A2g), kept as it was first written:

| still | READ A2g px | under luma 70 | under 35 | middle luma |
|---|---|---|---|---|
| film, laugh, placed | 241 | 224 (0.93) | 204 (0.85) | 23.4 |
| film, laugh, fitted | 246 | 123 (0.50) | 59 (0.24) | 69.8 |
| film, widest speech, placed | 885 | 697 (0.79) | 588 (0.66) | 28.6 |
| film, widest speech, fitted | 831 | 585 (0.70) | 363 (0.44) | 38.5 |
| rough, laugh, placed | 252 | 218 (0.87) | 57 (0.23) | 42.0 |
| rough, laugh, fitted | 200 | 130 (0.65) | 101 (0.51) | 32.7 |
| rough, widest speech, placed | 881 | 648 (0.74) | 115 (0.13) | 42.7 |
| rough, widest speech, fitted | 790 | 586 (0.74) | 388 (0.49) | 35.2 |
| a copy of F2's laughing mouth, READ B, as it stands | 5,594 | 2,110 (0.38) | 1,573 (0.28) | 107.4 |
| the same brought to 59 px across the lips' corners | 497 | 183 (0.37) | 127 (0.26) | 106.7 |

The box's bottom (y 400) cuts the widest speech's mouth at the lower teeth. F2's read is between the two rows of teeth only, in the columns that
have both; the page's reads take the corners in. The copy of F2 was made by `cp` into /dev/shm (sha256 as the MANIFEST's line) and removed after.

**Seen in the stills** (picture: `stills/mouth1/b5266_lit_opening.png` on branch stills/mouth1): the fitted stills show a row of lower teeth at the
laugh and the placed stills none; the placed stills have black px at the laugh's two corners (least luma 0.2); the fitted stills have a thin bright
red line along the opening's edge (the left corner at the laugh, both sides at the widest speech) that the placed stills have not; the fitted film
tongue at the widest speech is pale grey (middle luma 134.6) where the placed pair's is dark red; the fitted rough still has more px under 35 than
the placed rough still at both poses (by READ A3g 157 against 87; 388 against 115).
