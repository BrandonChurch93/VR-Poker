# Sal's hair piece: the page for his head builder

Written 1:45 PM MT by the hair's builder. Every number below is MEASURED from the files named, unless it is marked STATED. The files themselves never go into git; they are in `/tmp/tripo/out/hair/`.

Made by: `sh tripo_hair_all.sh /tmp/tripo sal /tmp/tripo/out/hair 10000 1600 -1e9 -1e9 535`

## The files and their sha256

| file | bytes | sha256 |
|---|---|---|
| `sal_hair.film.glb` | 587,280 | 6aa9ceba92eef053238c7635bb1444075eeeb715b4b67706898764d4eadb8da1 |
| `sal_hair.rough.glb` | 41,728 | 08cace836a68e3e32d87c39d54ec866d728c0d2fa2972d16fa0782d5bb7e6def |
| `sal_hair.film.npz` | 382,872 | b4017ada703b6e1b157fc2fff087e309a1c6ffdea3c6ba7ccfe3e3da66f487dc |
| `sal_hair.rough.npz` | 68,952 | 88e5de0af4d4f73ce3f08ce87f9dcf161631ed1a0e54e6a6772e6558018fcb81 |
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

The piece is in his file's own frame and units, untouched. STATED by his head builder: 535 mm to a unit; origin not stated to the hair's builder (UNKNOWN here); what he stated instead: eye line Y 0.492, X 0.0, front of the eye Z +0.249. STATED by him: the piece is joined into his `head` mesh and atlas (no draw more), and the sizes fit his room (no re-cut for size).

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
