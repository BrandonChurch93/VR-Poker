# The mustache on the lip: every route measured, Dec 4, 2026

All rows MEASURED by `metrics.py` on a film build with only `pieces.mustache.follow` changed, the head otherwise as at
commit `a6b1b007`. Slide = the furthest any point of the piece lying on the upper lip ends from the skin that was under
it at rest, over the 67 shapes at full strength. Stretch and squeeze = the longest and shortest any edge of the piece
becomes, as a share of its length at rest. The code for every row is in `build_head.py` at commit `c5b0ee57`; the
setting is named in the row.

| Route | Worst slide, mm | Worst stretch | Worst squeeze | Skin comes through the piece | Tucked edge lifts clear, mm |
| --- | --- | --- | --- | --- | --- |
| Stuck point by point, every point (`root.everywhere`) | 1.79 (mouthClose) | 4.379 (jawOpen) | 0.021 (mouthClose) | 140 pts, 6.85 mm (mouthClose) | 0.67 (mouthClose) |
| Ride line of 18 places (no `follow`) | 10.61 (viseme_U) | 1.331 (mouthSmileLeft) | 0.730 (mouthRight) | 56 pts, 6.54 mm (mouthRight) | 6.37 (noseSneerLeft) |
| One stiff length (`patches` 1) | 12.67 (mouthSmileLeft) | 1.019 (mouthLowerDownRight) | 0.981 (mouthLowerDownLeft) | 181 pts, 4.34 mm (mouthClose) | 5.06 (mouthFunnel) |
| Three stiff lengths (`patches` 3; the route of Pass 3) | 10.25 (mouthSmileLeft) | 1.346 (mouthSmileLeft) | 0.730 (viseme_O) | 14 pts, 5.15 mm (mouthSmileRight) | 4.90 (mouthFunnel) |
| Seven stiff lengths (`patches` 7) | 6.50 (mouthSmileLeft) | 2.016 (mouthSmileLeft) | 0.273 (mouthRight) | 72 pts, 7.55 mm (mouthSmileRight) | 5.17 (mouthFunnel) |
| Mix: upper edge stuck, share falling evenly to none at the free edge, 3 lengths (`root` freeAt -1, rootAt 1) | 10.21 (mouthSmileLeft) | 1.765 (viseme_U) | 0.185 (mouthSmileLeft) | 14 pts, 5.15 mm (mouthSmileRight) | 4.90 (mouthFunnel) |
| Mix: upper edge stuck, share falling to none at the middle line, 3 lengths (`root` freeAt 0, rootAt 1; commit `1bf6c955`) | 10.25 (mouthSmileLeft) | 1.738 (jawOpen) | 0.200 (mouthSmileRight) | 14 pts, 5.15 mm (mouthSmileRight) | 4.90 (mouthFunnel) |
| Mix: upper 40 in 100 stuck, 3 lengths (`root` rootAt 0.2) | 10.06 (mouthSmileLeft) | 1.861 (viseme_U) | 0.154 (mouthSmileLeft) | 14 pts, 5.15 mm (mouthSmileRight) | 4.90 (mouthFunnel) |
| The same, 5 lengths | 6.88 (mouthClose) | 1.861 (viseme_U) | 0.345 (viseme_U) | 49 pts, 6.62 mm (mouthSmileRight) | 4.93 (mouthFunnel) |
| The same, 7 lengths | 6.50 (mouthSmileLeft) | 2.014 (mouthSmileLeft) | 0.273 (mouthRight) | 72 pts, 7.55 mm (mouthSmileRight) | 5.17 (mouthFunnel) |
| Mix: upper 70 in 100 stuck, to 6 mm past the corners, 7 lengths (`root` rootAt -0.4, pastCornersMm 6) | 6.44 (mouthFunnel) | 2.610 (mouthClose) | 0.153 (mouthSmileLeft) | 72 pts, 7.55 mm (mouthSmileRight) | 5.17 (mouthFunnel) |
| The same, 5 lengths | 6.48 (mouthFunnel) | 2.878 (mouthClose) | 0.023 (mouthSmileLeft) | 49 pts, 6.62 mm (mouthSmileRight) | 4.93 (mouthFunnel) |
| Hairs rooted in the lip, root row at 0.3, hairs turned by the 3 lengths (an earlier cut of `hairs`, not kept in the code) | 9.34 (mouthFunnel) | 2.617 (mouthSmileLeft) | 0.059 (cheekPuff) | 31 pts, 4.57 mm (mouthSmileRight) | 7.16 (mouthFunnel) |
| Hairs, root row at 0.3, turn fitted over 3 columns | 10.58 (mouthFunnel) | 2.514 (mouthSmileLeft) | 0.208 (mouthRight) | 30 pts, 4.57 mm (mouthSmileRight) | 8.86 (mouthFunnel) |
| Hairs, root row at 0.3, turn over 7 columns | 10.10 (mouthFunnel) | 2.992 (mouthSmileLeft) | 0.168 (cheekPuff) | 31 pts, 4.57 mm (mouthSmileRight) | 8.26 (mouthFunnel) |
| Hairs, root row at -0.25, turn over 5 columns | 7.72 (mouthFunnel) | 2.233 (mouthSmileLeft) | 0.156 (mouthRight) | 51 pts, 5.04 mm (mouthSmileRight) | 6.79 (mouthFunnel) |
| Hairs, root row at 0.45, turn over 5 columns (commit `c5b0ee57`, the one in the file now) | 10.37 (mouthFunnel) | 2.921 (mouthSmileLeft) | 0.169 (mouthRight) | 31 pts, 4.57 mm (mouthSmileRight) | 8.63 (mouthFunnel) |

## Where the slide sits in the route in the file now (MEASURED, his left half)

Slide in mm, by how far up the piece the point is (rows) and how far from the parting (columns, x in mm):

| mouthSmileLeft | 0-8 | 8-16 | 16-24 | 24-30 | 30-34 |
| --- | --- | --- | --- | --- | --- |
| Upper edge down to the root row | 0.0 | 0.0 | 0.0 | 0.0 | 0.4 |
| Next band down | 0.7 | 0.8 | 1.0 | 1.2 | 2.0 |
| Middle | 1.4 | 1.8 | 2.2 | 2.4 | 3.9 |
| Next band down | 2.9 | 3.8 | 4.3 | 5.3 | 6.9 |
| Free edge | 3.5 | 4.3 | 4.7 | 6.4 | 7.7 |

| mouthFunnel | 0-8 | 8-16 | 16-24 | 24-30 | 30-34 |
| --- | --- | --- | --- | --- | --- |
| Upper edge down to the root row | 0.0 | 0.0 | 0.0 | 0.0 | 0.2 |
| Next band down | 2.2 | 1.6 | 1.2 | 1.2 | 1.0 |
| Middle | 3.2 | 2.4 | 2.5 | 2.2 | 1.1 |
| Next band down | 5.0 | 5.1 | 5.0 | 2.7 | 2.8 |
| Free edge | 10.4 | 9.9 | 6.5 | 2.6 | 3.8 |

What the worst number is made of: in mouthFunnel the skin under the free edge at the middle rises 13.1 mm toward the
nose while the skin under the upper edge rises far less, so the lip under the piece gets shorter top to bottom. A piece
that keeps its own height cannot stay over the same skin at both edges. The root row's height (`rootUp`) is the one
number that trades the two: lower it and the free edge slides less and the piece gets thinner top to bottom in the laugh.

The worst stretch and squeeze of the hairs routes sit on edges 0.3 to 0.5 mm long at rest, on the tucked free rim near
x 9 mm, where two points of the rim lie almost on each other at rest; the 99th in a hundred of stretch in mouthSmileLeft
is 1.574 and the 1st in a hundred of squeeze in mouthRight 0.532.

## After the rest form changed (commit `28a97ffd`)

The same route (hairs, root row at 0.45, turn over 5 columns) on the piece's new rest form, whose drawn line has its
corners rounded so that no two rim points lie on each other: MEASURED worst slide 10.8 mm (mouthFunnel), worst stretch
1.953 (viseme_U), worst squeeze 0.307 (viseme_U). The shortest edges along the rim are 0.93 mm at rest (0.3 mm before).
The other rows of the table above were not measured again on the new rest form.
