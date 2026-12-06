# B1016: Sal's shirt, vest and tie on the rough tier, on the join's own page

Derived picture, not an approved one. Made 1:33 PM MT, Dec 5, 2026 (`TZ=America/Boise date`), on a
detached checkout of the join's `ad6669fb40509667a86c86dc66bf84a1c7b1d4cf` with no uncommitted change
(the record beside the picture names that commit with no "+changes").

    VRPOKER_AGENT=<name> node pipeline/look/bench/shop_tools/seat3x.mjs --tier rough --out <folder> --only 3x --aim-at 0,1.0,-0.72 --name sal

The page's road: take hand.before-draw, frame 33, the seat's eye place [0, 1.2, 0.9], the field of view
that makes everything 3 times as large (26.28 degrees), 1280x720, rough tier.
`sal_3x_rough_ad6669fb.jpg` is the tool's PNG saved as JPEG at quality 90; the numbers below were read
from the PNG's pixels before it was saved so.

MEASURED, mean colour of a box of the PNG (0 to 255, R G B):
- the vest, box x 560-620, y 470-560: 37.4, 22.1, 27.7
- the tie, box x 650-690, y 440-500: 67.1, 12.4, 26.6
- the shirt's front, box x 690-730, y 430-470: 169.3, 131.3, 103.2
- the collar, box x 570-610, y 340-400: 241.0, 211.0, 187.6

MEASURED on the file `public/assets/men/sal-body.rough.glb` at that commit: two meshes, `sal_jacket`
(material `sal_cloth_pinstripe`) and `sal_body` (material `sal_clay_skin`, colour factor 1, 1, 1, with a
COLOR_0 of 5,014 points). The points' colours, rounded to 0.05, most first: 0.70 0.60 0.35 (1,041
points; the film file's `sal_cloth_shirt` is 0.711 0.604 0.367), 0 0 0 (745), 0.45 0.35 0.20 (437),
0.40 0.10 0.10 (430), 0.05 0.05 0.05 (366; the film file's `sal_cloth_waistcoat` is 0.047 0.030 0.051),
0.15 0.00 0.05 (265; the film file's `sal_cloth_tie` is 0.233 0.040 0.095).

So: on the join's own page the three are not drawn in one cream. The rough file carries each part's
colour in the points of `sal_body`, and the wear's list keeps `sal_clay_skin` as the file has it.
A harness that draws `sal_body` without its points' colours draws all three in the material's colour.
Not measured here: the 15-in-100 bar against the film tier's same boxes (no film still was made).
