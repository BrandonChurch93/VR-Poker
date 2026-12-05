# Generated men, Pass 3: what a delivered file needs that the stand-in does not have

Branch `agent/generated-men`, built on whole-game `155057ae`. Code commit
`0b70f9acf17222aba16b03f351223e1fca211898`; every record here was made from it with no uncommitted change
(`test_carry.log` line 1, `seat/capture.json` `code`). Dec 4, 2026, 6:16 to 6:23 PM MT.

Every line is MEASURED (read by a script on the file named), STATED (said by someone else) or UNKNOWN. Nothing here
says how a man looks.

**Standing.** No delivered file has been seen. The four test files are made by `pipeline/generated/make_uv_test.py`
from the Hunyuan3D-2mv mesh: **stand-in, never shipped** (Tencent Hunyuan 3D 2.0 Community License,
https://huggingface.co/tencent/Hunyuan3D-2mv/blob/main/LICENSE). They stay under `/tmp`, are over 10,000,000 bytes
and are not committed. Their colour is a code of place and their normal and roughness images are made up: none of it
is a picture of a man. No derived picture and nothing of `references/approved/` is used in this pass.

One command rebuilds every number below (about 6 minutes):

    bash pipeline/generated/test_carry.sh        # OUT=/tmp/gen/uvtest

## The test files (MEASURED, `test_*/arrival.*.json`, `test_*/test_file.json`)

| file | bytes | sha256 | what |
|---|---|---|---|
| `test_y.glb` | 18,816,344 | `0007ad6b4ed32f49a995ae41803651bdca0df37060e9d5fb8cbfde4d81f7648c` | 150,000 triangles, 449,752 points in the file, one UV set, one material, 3 PNG images: base colour 2048 x 2048, normal 2048 x 2048, roughness/metal/occlusion 1024 x 1024; y up, toes to +z |
| `test_x.glb` | 18,816,024 | `450a5b3a0897b5e7cc3dd59dd41b63ea2ea1339165e7aa0f957944ac1616a950` | the same, x up |
| `test_z.glb` | 18,815,832 | `781b45aab660db1cf253c5fab515641d0fc47aac0ae02d5e6ed7304226a5e999` | the same, z up, toes to -y |
| `test_yrig.glb` | 27,814,844 | `ae37f6137a68d82b6941e7482aeb1541828820ba70d77ffecd8869a653afc113` | `test_y` with 3 bones of its own (Hips, Spine, Head), every point bound, one clip |

Made twice (before and after the commit): the four sha256 came out the same both times.

## (a) The file's own UV and images through the reduction (lead, B363 3a)

MEASURED on `test_y` (`test_y/build.test_y.log`, `record.*.json`, `carry.test_y.*.json`):

| | film | rough |
|---|---|---|
| bytes | 7,146,080 | 4,659,876 |
| against `repo.hostedFileMaxMb` 10 (10,000,000 bytes) | under by 2,853,920 | under by 5,340,124 |
| sha256, second build | `f616b799...825a`, SAME | `ab052fe3...8bbd`, SAME |
| triangles (all meshes) | 54,997 (budget 55,038: within) | 22,306 |
| generated mesh: triangles / points before / after the seam split | 31,698 / 15,848 / 18,487 | 9,400 / 4,699 / 6,068 |
| images that survive | 3 of the file's 3 | 3 of the file's 3 |
| base colour | 2048 x 2048 JPEG, 756,017 bytes | 1024 x 1024 JPEG, 290,039 bytes |
| normal | 2048 x 2048 JPEG, 696,595 bytes | 1024 x 1024 JPEG, 232,409 bytes |
| metal-roughness and occlusion (one shared image, as in the file) | 1024 x 1024 JPEG, 29,302 bytes (the file's is 1024: not blown up) | 1024 x 1024 JPEG, 29,302 bytes |
| images together / the file without them | 1,481,914 / 5,664,166 bytes | 551,750 / 4,108,126 bytes |
| room left for images under 10,000,000 | 4,335,834 bytes | 5,891,874 bytes |
| colour off along the surface, at the points: median / p95 / p99 | 0.73 / 3.76 / 9.57 mm | 1.64 / 10.05 / 19.78 mm |
| points over 10 mm: all / on seams / off seams | 0.92 % / 3.3 % / 0.06 % | 5.09 % / 12.1 % / 0.25 % |
| at the triangles' middles: median / p95 | 0.66 / 1.83 mm | 1.22 / 5.11 mm |
| the same reading if the layout were lost (points put through a wrong UV) | median 88.8 mm, 99.8 % over 10 mm | median 89.5 mm, 99.9 % over 10 mm |

How the distance is read: the base colour of the test file codes the place on the body; the colour found under a
built point's UV is turned back into a place and compared with where the point came from
(`pipeline/generated/check_colour_carry.py`). It holds the weld, the cuts, the thinning, the seam split, the resize
and the JPEG; it also holds that the thinned mesh no longer lies on the delivered surface, which cannot be told apart
here.

What differs most, worst first:

1. Rough, points on seams: 12.1 % are over 10 mm off (film 3.3 %). The thinning moves seam points along and across
   the seam; the worst single point is 173 mm (rough) and 90 mm (film).
2. The sizes are those of made-up images. The test's normal image is smooth and still takes 696,595 bytes on film;
   UNKNOWN what a delivered normal map and a delivered colour image take. Film has 4,335,834 bytes of room for all
   images; over it the build stops with exit 4. `GEN_MAPS` chooses which of normal, metallicRoughness, occlusion are
   written. A setting for JPEG quality or for a smaller page a map is not written.
3. Only one case is carried: one material, one image a map, UV set 0. Anything else falls back to projected colour
   and the record says why. UNKNOWN what a delivered file holds.
4. The seat still (`seat/sheet_test_body_seat.jpg`, `seat/rest.film.png`, `seat/capture.json`): the page draws the
   test body's mesh with the material `sal_gen_own`, 233 draws, no page error. `capture.json` does not record which
   images the page bound; that the three images are in the file is from the carry record. The still has a pale patch
   at the middle of the chest: UNKNOWN whether it is the code's own colours there, the made-up roughness image or
   the lamp.

## (b) Another axis up, and a rig of the file's own (lead, B363 3b)

MEASURED (`test_carry.log`, `test_x/turn.test_x.json`, `test_z/turn.test_z.json`, `test_yrig/turn.test_yrig.json`),
each against the `test_y` build:

| | `test_x` | `test_z` | `test_yrig` |
|---|---|---|---|
| read by the arrival check | +x up, toes +z | +z up, toes -y | +y up; own rig 1 skin, 3 bones, 1 clip |
| the fit's joints, largest difference | 0.020 mm | 0.025 mm | 0 |
| collar cut, difference | 0.0 mm | 0.0 mm | 0 |
| film file | other bytes (7,146,028) | other bytes (7,146,080) | the same bytes |
| film points to the other file's surface: p99 / worst / over 1 mm | 0.032 mm / 1.8 mm / 0.007 % | 0.68 mm / 18.2 mm / 0.76 % | - |
| rough points: p99 / worst / over 1 mm | 0.019 mm / 0.033 mm / 0 % | 0.47 mm / 27.7 mm / 0.57 % | the same bytes |
| colour off along the surface, film points median / over 10 mm | 0.73 mm / 0.93 % | 0.73 mm / 0.92 % | 0.73 mm / 0.92 % |

- The turned files do not give the same bytes: the turn rounds the numbers differently and the reduction then takes
  some other edges. On `test_z` the points more than 3 mm from the y-up build (123 of 35,752 on film, 51 of 15,894
  on rough; read once before the commit with the same files) lie at the hips and thigh tops (0.28 to 0.68 m up),
  none on the arms. UNKNOWN which step makes them.
- The rig: `prep_mesh.py` printed `PREP dropped the file's own rig: {"armatures": ["deliveredRig"], "boneGroups": 3,
  "shapeKeys": 0, "clips": 1}`. A delivered rig is not used: the men keep the game's skeleton and its 143
  performances (STATED, lead).
- Found on the way and changed: the fit read the collar cut from rows of points; on `test_z`, before the change, the
  cut landed 28 cm too low while the same mesh with y up read right, by a rounding of 0.00000007 m, because a row
  of the thinned file had no point of the back in it. Triangles with an edge over 8 mm now get sample points for
  the fit's readings (`fit.json` `longTriangles`: 76,017 triangles, 826,399 points added, longest edge 46.9 mm).
  With them the y-up test fit moved too: joints by up to 14.4 mm against the stand-in's fit before, median 3.4 mm
  (points only: worst 13.3 mm, median 5.2 mm; read once before the commit).
- The stand-in is untouched by all of it (`standin.log`): film `541a8d29...39c8` 6,133,680 bytes, rough
  `d16fffc8...ff60` 4,242,724 bytes, the same as Pass 2's record; its longest edge is 6.87 mm.

## (c) The head

STATED (lead, B363 3c): a delivered head goes through the head unit's wrap tool; this lane only checks and records
a head file until the lead sends the head unit's commit. Nothing changed here.

`head_pictures.json`: the nine head-only pictures the lead sent at about 6:00 PM MT (working inputs made from
generated pictures and derived crops; never files of `references/approved/`, never shipped; not committed, sha256
recorded). MEASURED on copies under `/tmp`: all 2048 x 2048 RGB; Sal's first and last rows off the ground colour
379 and 1617 (front), Vince 254 and 1919, Donnie 253 and 1690 (STATED by the lead: 380 and 1618, 257 and 1920, 255
and 1691). Nothing was made from them in this pass.

## What could not be done and why

- A delivered file: none has come. Every number above is on test files made from the stand-in.
- The bytes of real images: UNKNOWN until a file comes.
- A file with several materials or UV sets, with KTX2 or WebP images, standing at an angle that is not a quarter
  turn, or not in the A-pose: not tested; see `pipeline/generated/TRIPO_ARRIVAL.md`.

## Rule checks before each commit (MEASURED)

`git status --short references/approved` printed nothing; `sha256sum -c MANIFEST.sha256` in `references/approved`
gave 15 OK. No paid call, no sign-up, no key. No game code touched (`npx tsc` and Sal's tests not run for that
reason). No file in this folder is over 10,000,000 bytes.
