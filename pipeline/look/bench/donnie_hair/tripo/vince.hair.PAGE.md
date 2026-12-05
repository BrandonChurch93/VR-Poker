# Vince's hair piece: the page for his head builder

Written 1:45 PM MT by the hair's builder. Every number below is MEASURED from the files named, unless it is marked STATED. The files themselves never go into git; they are in `/tmp/tripo/out/hair/`.

Made by: `sh tripo_hair_all.sh /tmp/tripo vince /tmp/tripo/out/hair 10600 2500 -1e9 0.46 477`

## The files and their sha256

| file | bytes | sha256 |
|---|---|---|
| `vince_hair.film.glb` | 839,476 | 34e02831916aaae752eaf6cd3e449d38daba1fe7b25ca78ed4f145d342e73c26 |
| `vince_hair.rough.glb` | 61,580 | 417612ee362cb32e53272e2af2c427357524113adceeb7694eecf8bf417b8b38 |
| `vince_hair.film.npz` | 403,320 | a0e285b7308f4b8988e03d017f29aff192f8f0a58e5b6dd55385b156ac68314e |
| `vince_hair.rough.npz` | 101,424 | 2b1628d17797ca3b752d4ae10c19813b05db0bfff3d02b7d3a7158976a2057ca |
| `vince_hair.film.edge.npy` | 2,300 | baacd1cc90f69812a665d3b993f9b941cc222b20465cd08c63bd0912c665cccc |
| `vince_hair.rough.edge.npy` | 1,208 | 351fddc5fa138fb5850dea58a103bc16c6d507761fc1b116da17fcde6c1dfe88 |
| `vince_hair.rough.colour.jpg` | 15,730 | 168506e541266080eee52778af1ed147a56dbd60fa7fe6c8021c07490eda359c |
| `vince_hair.rough.normal.png` | 456,870 | 30712c5eaf6e732a7e82e2143efd583057fecde04f2162490ab788c964893fa2 |
| `vince_hair.kept.npz` | 13,158 | c777f29cc3b6b1d95db6ba459ed13a028192a3f453669b182a5255858e3edc41 |

## What each tier is

| | film | rough |
|---|---|---|
| points in the file (seams and rim included) | 5,578 | 1,385 |
| triangles (of them the rim) | 10,973 (362) | 2,678 (180) |
| charts; seam edges | 1; 0 | 1; 0 |
| in the GLB | POSITION, NORMAL, TEXCOORD_0, TANGENT; colour and normal JPEG at 1024 px inside | POSITION, NORMAL, TEXCOORD_0; no pictures inside (colour JPEG and normal PNG at 512 px beside it) |
| the cut's loops (points each) | 181 | 90 |

## Scale and origin

The piece is in his file's own frame and units, untouched. STATED by his head builder: 477 mm to a unit; origin (0, 0.6083, 0.1558). STATED by him: eye line y 0.6083, front of the eye z 0.2166; a point of the file goes into his frame as (co - origin) x 0.477 m. STATED by him 1:36 PM MT: he joins co, uv and tri into his head's one primitive and atlas and draws colour and normals again from his own surface, so the pictures, the tangents and the material's name of this piece are not used on his head. His room: film 5,578 points fits; rough at most 1,500 points and 2,750 triangles, rim included.

## Material

`vince_clay_hair`, roughness 0.4183 (the mean of his file's roughness picture over the hair; B1017 (3): it stays as the file's own number), metal 0.0, one-sided. One mesh, one primitive, one material in each file.

## Tangents

The tangents the normal picture was drawn in (Blender's MikkTSpace at the corners, one a point) are in the film GLB as TANGENT and in both npz files as `ta`: xyz in the file's frame, w the bitangent's sign as in glTF. A head builder who draws the normals again from his file's surface into his own atlas does not need them.

## The rim and its loop, for the seam

Each point on the cut's edge stands a second time 0.003 units inward along the surface's normal, joined by one band of triangles (the rim); the rim has the edge's own unwrapping, normals and tangents. The cut's edge itself, as ordered points in the file's frame (float32, one row a point, the loop closes from the last to the first), is committed beside this page: `vince.hair.film.edge.npy` (181 points) and `vince.hair.rough.edge.npy` (90 points): the longest loop of each tier. Every loop is in the tier's npz as `edge0`, `edge1`, ... .

## The npz

`co` (points), `no` (normals), `ta` (tangents), `uv` (v running down the picture, as glTF's), `tri` (triangles; the first `trianglesBeforeTheRim` are the hair, the rest the rim), `edge0`, `edge1`, ... (the cut's loops). The tier's measures are in `vince.hair.film.json` and `vince.hair.rough.json` beside this page. `vince_hair.kept.npz` says which triangles of his file are in the piece; what the edge lost is in `vince.hair.prep.json`.

## UNKNOWN

How either tier draws in the game and on his reduced head. That is the head builder's to draw; the hair's builder mends what comes back.
