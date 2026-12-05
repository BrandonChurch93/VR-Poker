# Donnie's hair piece: the page for his head builder

Written 1:45 PM MT by the hair's builder. Every number below is MEASURED from the files named, unless it is marked STATED. The files themselves never go into git; they are in `/tmp/tripo/out/hair/`.

CHANGED 3:10 PM MT (B1081 (1), B1093 (1) and (3)), MEASURED: the body triangles whose winding opposed their points' normals are re-wound, and the rim's triangles whose middle lies behind z -0.02 of the file's frame are left out of the triangle list. No point is moved, added or taken away and no point's number changes; the points of the rim left out stay in the file unused. film: 11 body triangles re-wound, 682 of the rim's 1016 triangles left out, 20576 triangles now, 340 points unused; rough: 10 body triangles re-wound, 308 of the rim's 398 triangles left out, 2553 triangles now, 153 points unused. The numbers and points of every triangle changed or left out are in `donnie.hair.<tier>.rewind.json`. The tables below that count triangles are of 1:45 PM, before this; the sha256 and bytes of the four changed files are of now.

Made by: `sh tripo_hair_all.sh /tmp/tripo donnie /tmp/tripo/out/hair 20300 2500 0.212 0.275 529.262 0.02 2`

## The files and their sha256

| file | bytes | sha256 |
|---|---|---|
| `donnie_hair.film.glb` | 1,189,448 | 5239e81ca58ef9037992cc3f9ffb663a9ed24bc4ca3755fa93f80c02b84fb0f8 |
| `donnie_hair.rough.glb` | 65,504 | abb21c82dafa77f17ad545d70ef992d58ea2f7dbc1dc7c1883a012d5c0f2dbbe |
| `donnie_hair.film.npz` | 777,556 | f5ff074216e61c301e6bbb13bb9392367f19deddaf2005fc7cf86814aa805b51 |
| `donnie_hair.rough.npz` | 108,240 | 32c7e10f84560dfafc40f45c0bbb031a426add1917a112ae4681fb0626b17824 |
| `donnie_hair.film.edge.npy` | 6,116 | ba56196917e5a8af5c97868625e874f2b4ed94ba69bdeeaeeefb76df5960b159 |
| `donnie_hair.rough.edge.npy` | 2,516 | 7d2bd17d0e9e71ee7b7ae7d3a4ff84117170c24186c36c8ac2d3d3e7bbd4c450 |
| `donnie_hair.rough.colour.jpg` | 19,323 | e589897538f63ad81570c5a9a9c6da5f3c64ed48efc0073d78c22c4fcb08e81d |
| `donnie_hair.rough.normal.png` | 361,502 | 4f36372c59306fbd448a9ed2a1304f929844490693038088fbf1ece50234201c |
| `donnie_hair.kept.npz` | 16,008 | 5b28bce6f01d15dfef0d783e8be4f7648a8eea664f620b769c06c303d3cb943f |

## What each tier is

| | film | rough |
|---|---|---|
| points in the file (seams and rim included) | 10,882 | 1,531 |
| triangles (of them the rim) | 21,258 (1,016) | 2,861 (398) |
| charts; seam edges | 1; 0 | 1; 0 |
| in the GLB | POSITION, NORMAL, TEXCOORD_0, TANGENT; colour and normal JPEG at 1024 px inside | POSITION, NORMAL, TEXCOORD_0; no pictures inside (colour JPEG and normal PNG at 512 px beside it) |
| the cut's loops (points each) | 499, 5, 4 | 199 |

## Scale and origin

The piece is in his file's own frame and units, untouched. STATED by his head builder: 529.262 mm to a unit; origin [-0.0012, 0.51888, 0.2155]. STATED by him: he moves the points to his head's frame himself. Film: the piece is the head's own `hair` draw (no draw more than today). Rough: joined into the head's draw and atlas. His room, STATED 1:37 PM MT: film at most 11,000 points; rough at most 1,600 points and 3,800 triangles. The collar line the piece is cut at, agreed with him: y 0.212 in the file's frame; the under-turned strip behind it is cut up to y 0.275.

## Material

`donnie_clay_hair`, roughness 0.638 (the mean of his file's roughness picture over the hair; B1017 (3): it stays as the file's own number), metal 0.0, one-sided. One mesh, one primitive, one material in each file.

## Tangents

The tangents the normal picture was drawn in (Blender's MikkTSpace at the corners, one a point) are in the film GLB as TANGENT and in both npz files as `ta`: xyz in the file's frame, w the bitangent's sign as in glTF. A head builder who draws the normals again from his file's surface into his own atlas does not need them.

## The rim and its loop, for the seam

Each point on the cut's edge stands a second time 0.003 units inward along the surface's normal, joined by one band of triangles (the rim); the rim has the edge's own unwrapping, normals and tangents. The cut's edge itself, as ordered points in the file's frame (float32, one row a point, the loop closes from the last to the first), is committed beside this page: `donnie.hair.film.edge.npy` (499 points) and `donnie.hair.rough.edge.npy` (199 points): the longest loop of each tier. Every loop is in the tier's npz as `edge0`, `edge1`, ... .

## The npz

`co` (points), `no` (normals), `ta` (tangents), `uv` (v running down the picture, as glTF's), `tri` (triangles; the first `trianglesBeforeTheRim` are the hair, the rest the rim), `edge0`, `edge1`, ... (the cut's loops). The tier's measures are in `donnie.hair.film.json` and `donnie.hair.rough.json` beside this page. `donnie_hair.kept.npz` says which triangles of his file are in the piece; what the edge lost is in `donnie.hair.prep.json`.

## UNKNOWN

How either tier draws in the game and on his reduced head. That is the head builder's to draw; the hair's builder mends what comes back.
