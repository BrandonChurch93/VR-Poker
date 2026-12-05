# Sal's hair piece: the page for his head builder

Written 2:12 PM MT by the hair's builder. Every number below is MEASURED from the files named, unless it is marked STATED. The files themselves never go into git; they are in `/tmp/tripo/out/hair/`.

CHANGED 3:10 PM MT (B1081 (1), B1093 (1) and (3)), MEASURED: the body triangles whose winding opposed their points' normals are re-wound, and the rim's triangles whose middle lies behind z -0.02 of the file's frame are left out of the triangle list. No point is moved, added or taken away and no point's number changes; the points of the rim left out stay in the file unused. film: 1 body triangles re-wound, 220 of the rim's 392 triangles left out, 10170 triangles now, 108 points unused; rough: 0 body triangles re-wound, 96 of the rim's 180 triangles left out, 1680 triangles now, 45 points unused. The numbers and points of every triangle changed or left out are in `sal.hair.<tier>.rewind.json`. The tables below that count triangles are of 1:45 PM, before this; the sha256 and bytes of the four changed files are of now.

CHANGED AGAIN 3:18 PM MT (B1096 (1)), MEASURED: the points no triangle uses (the left-out rim's) are taken out of the files. The points kept stay in their order, so every point of the body keeps its number and each kept point of the rim's second ring moves down by the unused points before it. film: 108 points taken out, 5186 points now, numbers unchanged below 5110; rough: 45 points taken out, 889 points now, numbers unchanged below 855. The old number of every point whose number changed is in `sal.hair.<tier>.compact.json`. These are the files to take in place of those of 3:12 PM.

Made by: `sh tripo_hair_all.sh /tmp/tripo sal /tmp/tripo/out/hair 10000 1600 -1e9 -1e9 535`

## The files and their sha256

| file | bytes | sha256 |
|---|---|---|
| `sal_hair.film.glb` | 580,776 | 6e9b76370594d3a769e8b2f24040a1971449beb0d1f055213631479b0d336571 |
| `sal_hair.rough.glb` | 39,712 | 013e66754bd8cee5c56e59555b586929d7e2b714d45dbafcca27c7c5a469c09d |
| `sal_hair.film.npz` | 375,048 | 1e2ecc53458010fb07f1aa8ebea9d7028a19dab79599a16aa0356b9389b90168 |
| `sal_hair.rough.npz` | 65,640 | 848b572839fdd5344d16440e301354cab699ed5cf510c3359f72b985fc88767b |
| `sal_hair.film.edge.npy` | 2,480 | d3b74ddb1bf2605c6a94b33e208ace82db4e95aa27ec6cc2241f65461672edab |
| `sal_hair.rough.edge.npy` | 1,208 | e195f75f7104c643d9a3f24475754c69e68f1f41585e6d5bf8ba51223ec041ac |
| `sal_hair.rough.colour.jpg` | 21,242 | 34ffa14a089f7db046be5a16ad019581155c4350d5a4bb1d85a7bde39c375a70 |
| `sal_hair.rough.normal.png` | 118,762 | 9cbf123e3750ff6e31435fda3d8ea8d02743a1aa5aaf2f1b9686d3d76ef3f53d |
| `sal_hair.kept.npz` | 9,240 | 0311b4eb9d54a618f0c8cde4bae4b95a65fa1d1fc37f3907340a9822b9b0247c |

## What each tier is

| | film | rough |
|---|---|---|
| points in the file (seams and rim included) | 5,294 | 934 |
| triangles (of them the rim) | 10,390 (392) | 1,776 (180) |
| charts; seam edges | 1; 0 | 1; 0 |
| in the GLB | POSITION, NORMAL, TEXCOORD_0, TANGENT; colour and normal JPEG at 1024 px inside | POSITION, NORMAL, TEXCOORD_0; no pictures inside (colour JPEG and normal PNG at 512 px beside it) |
| the cut's loops (points each) | 196 | 90 |

## Scale and origin

The piece is in his file's own frame and units, untouched. STATED by his head builder: 498.95 (his correction of about 1:57 PM MT, after his iris-alignment step; he stated 535 at 1:06 PM MT and 520.36 at about 1:52 PM MT) mm to a unit; origin X -0.0018, Y up 0.4738, Z front 0.1993 in the file's frame (his correction of about 1:57 PM MT; eye line Y 0.492, X 0.0, front of the eye Z +0.249 stated at 1:06 PM MT). STATED by him: the piece would be joined into his `head` mesh and atlas (no draw more), and the sizes fit his room. STATED by the lead (B1042 (3)): his head's builder tried this set at about 2:02 PM MT and did NOT keep it: turned 42 degrees either way the crown splits into an island with 15 to 25 px of skin through it from the seat at 3x, patches of 20 to 40 px above and behind the ear, a jagged open edge at the nape; cause stated by him, the rigid shell against his fitted scalp (-5.40 mm at the 5th hundredth to +5.98 at the 95th). Sal's own hair stays; no more work on this piece unless the lead asks.

## Material

`sal_clay_hair`, roughness 0.6637 (the mean of his file's roughness picture over the hair; B1017 (3): it stays as the file's own number), metal 0.0, one-sided. One mesh, one primitive, one material in each file.

## Tangents

The tangents the normal picture was drawn in (Blender's MikkTSpace at the corners, one a point) are in the film GLB as TANGENT and in both npz files as `ta`: xyz in the file's frame, w the bitangent's sign as in glTF. A head builder who draws the normals again from his file's surface into his own atlas does not need them.

## The rim and its loop, for the seam

Each point on the cut's edge stands a second time 0.003 units inward along the surface's normal, joined by one band of triangles (the rim); the rim has the edge's own unwrapping, normals and tangents. The cut's edge itself, as ordered points in the file's frame (float32, one row a point, the loop closes from the last to the first), is committed beside this page: `sal.hair.film.edge.npy` (196 points) and `sal.hair.rough.edge.npy` (90 points): the longest loop of each tier. Every loop is in the tier's npz as `edge0`, `edge1`, ... .

## The npz

`co` (points), `no` (normals), `ta` (tangents), `uv` (v running down the picture, as glTF's), `tri` (triangles; the first `trianglesBeforeTheRim` are the hair, the rest the rim), `edge0`, `edge1`, ... (the cut's loops). The tier's measures are in `sal.hair.film.json` and `sal.hair.rough.json` beside this page. `sal_hair.kept.npz` says which triangles of his file are in the piece; what the edge lost is in `sal.hair.prep.json`.

## UNKNOWN

How either tier draws in the game and on his reduced head. That is the head builder's to draw; the hair's builder mends what comes back.
