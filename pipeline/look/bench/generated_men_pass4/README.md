# Generated men, Pass 4: the seams, the pale patch, the image settings

Branch `agent/generated-men`, built on whole-game `155057ae`. Code commit
`e484bdbee055bac6ab5eb1f55bc8a48db723f37a`; every record here was made from it with no uncommitted change
(`test_carry.log` line 1, `seat/capture.json` `code`). Dec 4, 2026, 7:02 to 7:25 PM MT.

Every line is MEASURED (read by a script on the file named), STATED (said by someone else) or UNKNOWN. Nothing here
says how a man looks.

**Standing.** No delivered file has been seen. The four test files are the ones of Pass 3 (the same sha256), made by
`pipeline/generated/make_uv_test.py` from the Hunyuan3D-2mv mesh: **stand-in, never shipped** (Tencent Hunyuan 3D
2.0 Community License, https://huggingface.co/tencent/Hunyuan3D-2mv/blob/main/LICENSE). They stay under `/tmp`, are
over 10,000,000 bytes and are not committed. Their colour is a code of place and their normal and roughness images
are made up: none of it is a picture of a man. No derived picture and nothing of `references/approved/` is used in
this pass; the stand-in's own colour (built again in step 1, unchanged) is projected, not generated.

One command rebuilds every number of (i) (about 16 minutes):

    bash pipeline/generated/test_carry.sh        # OUT=/tmp/gen/uvtest

## (i) The seams (lead, B372)

**What Pass 3 did and where it broke.** It kept the file's own layout through the thinning. Thinning moves the rims
of the layout's parts, so a point on a rim read colour from beside its part: film 0.92 % of points over 10 mm, worst
90 mm; rough 5.09 %, worst 173 mm (MEASURED, Pass 3).

**What Pass 4 does.** `prep_mesh.py` makes a new layout for the thinned mesh (Blender `uv.smart_project`, 66 degrees,
margin 0.004 of the page). `bind_body.py` then bakes the delivered file's images onto it: for every texel of the new
layout, the place on the thinned mesh, the nearest place on the delivered surface (8 nearest of 1,437,422 sample
points, a face turned the other way costs 4 mm), the delivered UV there, and the delivered image read at that UV.
The normal image is turned into space with the delivered file's frame and written again in the frame three.js
r185 uses for a file with no tangents. Texels outside every part are filled from the nearest baked texel.
`GEN_COLOUR=carried` still gives Pass 3's way; `GEN_COLOUR=projected` the stand-in's.

**Two faults of the made layout, found and mended on the way** (MEASURED on trial builds before the commit, with the
same test file):

1. Smart projection laid parts of one island over each other (a sleeve's two sides on the same texels): 0.19 % of
   film points over 10 mm, but worst 122.8 mm.
2. After lifting those apart, parts of one island still lay side by side with no gap while being far apart on the
   body (a step of 25 mm across one texel): film worst 15.4 to 21.5 mm, rough worst 22.9 to 28.3 mm.

The mend (`prep_mesh.py` `laid_over()`): on a 1024 page, any triangle within 1.5 texels of an earlier triangle's
place that is more than 10 mm away on the body is projected again and the page packed again, until no texel has two
places. `record.*.json` `texture.bake.layout.rounds` shows the count each round.

MEASURED, all four test files (`test_carry.log`, `test_*/carry.*.json`, `test_*/record.*.json`). The aim (lead,
B372): under 1 % of all points over 10 mm, worst under 20 mm, on both tiers, seams apart.

| | `test_y` | `test_x` | `test_z` | `test_yrig` |
|---|---|---|---|---|
| film bytes | 7,548,076 | 7,541,332 | 7,561,192 | 7,548,076 |
| film sha256 (second build SAME for each) | `53608b2b...` | `871edcf2...` | `bda1e3f2...` | `53608b2b...` |
| film, all points: count / over 10 mm / worst | 18,548 / 0.01 % / 11.2 mm | 18,548 / 0.01 % / 12.0 mm | 18,426 / 0.01 % / 11.8 mm | 18,548 / 0.01 % / 11.2 mm |
| film, points on seams: count / over 10 mm / worst | 4,961 / 0.02 % / 11.2 mm | 4,961 / 0.02 % / 12.0 mm | 4,763 / 0.04 % / 11.8 mm | 4,961 / 0.02 % / 11.2 mm |
| film, points off seams: count / over 10 mm / worst | 13,587 / 0.00 % / 4.1 mm | 13,587 / 0.00 % / 3.0 mm | 13,663 / 0.00 % / 5.1 mm | 13,587 / 0.00 % / 4.1 mm |
| film, all points: median / p95 / p99 | 0.61 / 1.51 / 2.49 mm | 0.6 / 1.5 / 2.46 mm | 0.59 / 1.51 / 2.44 mm | 0.61 / 1.51 / 2.49 mm |
| film, triangle middles: median / worst | 0.54 / 6.4 mm | 0.54 / 7.0 mm | 0.54 / 8.9 mm | 0.54 / 6.4 mm |
| film, aim met | true | true | true | true |
| film, thinned mesh to the delivered surface: median / p99 / worst | 0.064 / 3.632 / 8.79 mm | 0.064 / 3.633 / 8.76 mm | 0.064 / 3.618 / 8.77 mm | 0.064 / 3.632 / 8.79 mm |
| film, made layout: share of the page / texels with two places by round | 56 % / [395, 0] | 55 % / [394, 0] | 55 % / [551, 2, 0] | 56 % / [395, 0] |
| film, normal read back off: median / p99 / worst | 0.168 / 0.297 / 80.58 deg | 0.168 / 0.297 / 43.53 deg | 0.168 / 0.298 / 100.1 deg | 0.168 / 0.297 / 80.58 deg |
| film, texels read from a face turned the other way | 12 | 10 | 9 | 12 |
| rough bytes | 4,807,960 | 4,813,432 | 4,806,236 | 4,807,960 |
| rough sha256 (second build SAME for each) | `a9dbaf62...` | `6dc9a878...` | `27f8cc85...` | `a9dbaf62...` |
| rough, all points: count / over 10 mm / worst | 6,118 / 0.10 % / 13.1 mm | 6,121 / 0.13 % / 18.1 mm | 6,159 / 0.13 % / 16.2 mm | 6,118 / 0.10 % / 13.1 mm |
| rough, points on seams: count / over 10 mm / worst | 2,544 / 0.24 % / 13.1 mm | 2,547 / 0.31 % / 18.1 mm | 2,583 / 0.31 % / 16.2 mm | 2,544 / 0.24 % / 13.1 mm |
| rough, points off seams: count / over 10 mm / worst | 3,574 / 0.00 % / 6.7 mm | 3,574 / 0.00 % / 4.9 mm | 3,576 / 0.00 % / 4.5 mm | 3,574 / 0.00 % / 6.7 mm |
| rough, all points: median / p95 / p99 | 0.93 / 3.14 / 5.63 mm | 0.98 / 3.1 / 5.19 mm | 0.95 / 3.0 / 5.2 mm | 0.93 / 3.14 / 5.63 mm |
| rough, triangle middles: median / worst | 0.73 / 17.5 mm | 0.74 / 8.7 mm | 0.73 / 8.3 mm | 0.73 / 17.5 mm |
| rough, aim met | true | true | true | true |
| rough, thinned mesh to the delivered surface: median / p99 / worst | 0.242 / 4.79 / 10.83 mm | 0.244 / 4.804 / 10.84 mm | 0.24 / 4.801 / 10.82 mm | 0.242 / 4.79 / 10.83 mm |
| rough, made layout: share of the page / texels with two places by round | 55 % / [396, 0] | 55 % / [397, 1, 0] | 57 % / [56, 0] | 55 % / [396, 0] |
| rough, normal read back off: median / p99 / worst | 0.168 / 0.299 / 119.53 deg | 0.168 / 0.299 / 21.78 deg | 0.168 / 0.299 / 76.29 deg | 0.168 / 0.299 / 119.53 deg |
| rough, texels read from a face turned the other way | 36 | 33 | 40 | 36 |

What the table says, worst first:

- The aim is met on all eight builds. Nearest to its edge: `test_x` rough, worst 18.1 mm (aim: under 20) at a seam
  point; `test_y` rough triangle middles, worst 17.5 mm. Off the seams no point of any build is over 10 mm.
- The worst of each build differs between the turned files (film 11.2 to 12.0 mm, rough 13.1 to 18.1 mm): the
  thinning takes other edges after a turn, and the layout is made from the thinned mesh.
- "Read from a face turned the other way": texels where the nearest delivered place faces more than 90 degrees from
  the thinned mesh (9 to 40 texels a page).
- Normal read back: median 0.17 degrees, p99 0.30 on every build; the worst is 21.8 to 119.5 degrees at single
  texels. In a trial before the commit those were texels whose value was cut at 0 or 255 (read once, not read again
  in this run).
- The stand-in built again: film `541a8d29...39c8` 6,133,680 bytes, rough `d16fffc8...ff60` 4,242,724 bytes, the
  same as Pass 2's record; second build SAME (`standin.log`).
- Baking costs bytes against carrying, on `test_y`: film 7,548,076 against 7,146,080 (+401,996); the normal image
  alone 1,142,530 against 696,595 bytes at 2048 x 2048, Q 90. Rough 4,807,960 against 4,659,876.

### The turned files against the y-up build (`test_*/turn.*.json`)

| | `test_x` | `test_z` | `test_yrig` |
|---|---|---|---|
| turn read | +x up, front +z | +z up, front -y | +y up, front +z |
| the fit's joints, largest difference | 0.0199 mm (forearm_L) | 0.025 mm (toe_L) | 0.0 mm (root) |
| collar cut, difference | 0.0 mm | 0.0 mm | 0.0 mm |
| film file | other bytes (7,541,332) | other bytes (7,561,192) | the same bytes |
| film points to the other file's surface: p99 / worst / over 1 mm | 0.026 mm / 1.818 mm / 0.004 % | 0.701 mm / 18.2 mm / 0.776 % | - |
| rough file | other bytes (4,813,432) | other bytes (4,806,236) | the same bytes |
| rough points to the other file's surface: p99 / worst / over 1 mm | 0.019 mm / 0.033 mm / 0.000 % | 0.483 mm / 27.651 mm / 0.576 % | - |

- (iv) The z-up difference at the hips: Pass 3 read 18.2 mm (film) and 27.7 mm (rough); this pass reads the numbers
  in the table. Which step makes it stays UNKNOWN (lead, B372: keep it in the list).

## (ii) The pale patch at the chest (lead, B372)

MEASURED: it is the test file's own code of place, not the roughness image and not the lamp.

- The code is a triangle wave per axis, `255 * pingpong(place - boxmin, h) / h`, h = 0.26, 0.22, 0.18 file units
  (`make_uv_test.py`). At x 0, y about 0.84 m, on the front of the chest, all three channels are near their top
  together: (220, 231, 248). That is the place the patch sits.
- The made-up roughness / metal / occlusion image is flat: occlusion 255, roughness 200, metal 0 at every texel.
- `seat/capture.json` now records what the page bound, per mesh. For `sal_gen_suit` (material `sal_gen_baked`,
  MeshStandardMaterial, 31,698 triangles, both sides drawn, casts a shadow): `map` 2048 x 2048 sRGB; `normalMap`
  2048 x 2048, `normalScale` [1, -1]; `roughnessMap`, `metalnessMap` and `aoMap` the one 1024 x 1024 image;
  roughness 1, metalness 1 (the file's factors). `sal_body`, `sal_ring`, `sal_shirt` and `sal_tie` bind no image.
- `seat/sheet_test_body_seat.jpg`: the same crop of Pass 3's and Pass 4's seat stills. MEASURED on the crop
  (columns 880 to 1840, rows 300 to 1260): 0.40 % of pixels differ by more than 30 (sum of 3 channels), median
  difference 0. The bands across the cloth are the made-up normal image's waves (`128 + 20 * sin(texel / 6)` in red and
  green); they sit at the same places in both stills.

## (iii) The JPEG quality and the page size of the other images (lead, B372)

Settings, read by `bind_body.py` (code `94070c82`, kept): `GEN_Q_COLOUR` (default 88), `GEN_Q_MAPS` (default 90),
`GEN_MAP_PX` (default 0 = the tier's page). The defaults are unchanged. MEASURED on `test_y` (`settings/`):

| | film default | film `GEN_Q_MAPS=80 GEN_MAP_PX=1024` | rough default | rough `GEN_Q_MAPS=80 GEN_MAP_PX=1024` |
|---|---|---|---|---|
| baked: file bytes | 7,548,076 | 6,654,560 | 4,807,960 | 4,662,488 |
| baked: sha256 | `53608b2b...7d18` | `7454f813...e568` | `a9dbaf62...b54ac` | `dc891e84...31d7` |
| baked: normal image | 2048, 1,142,530 bytes | 1024, 249,018 bytes | 1024, 396,595 bytes | 1024, 251,123 bytes |
| baked: roughness/metal/occlusion image | 1024, 29,302 bytes | 1024, 29,301 bytes | 1024, 29,302 bytes | 1024, 29,301 bytes |
| baked: colour off, points over 10 mm / worst | 0.01 % / 11.2 mm | 0.01 % / 11.2 mm | 0.10 % / 13.1 mm | 0.10 % / 13.1 mm |
| baked: normal image against the default's, angle median / p95 / p99 | - | 1.69 / 13.71 / 33.91 deg | - | 1.35 / 7.46 / 12.95 deg |
| carried (Pass 3's way): file bytes | 7,146,080 | 6,622,188 | 4,659,876 | 4,599,488 |

- The colour numbers do not move: the setting touches only the normal and the roughness images.
- The angle rows count every texel of the page, the filled ones outside the parts too (`settings/normal_settings.py`),
  and are on a made-up normal image. What a real file's normal image loses at these settings: UNKNOWN.
- The stand-in has one image and is untouched by the setting (`settings/standin_small.log`: the same sha256).
- Room under 10,000,000 bytes on the default film build: 2,451,924 bytes. The test file's base colour is a smooth
  ramp; the bytes of a real file's images are UNKNOWN.

## The rough tier's share (lead, B373), counted from the files, not built

MEASURED by reading the rough `.glb` (not with the joiner's `drawlines.mjs`, which lives on `agent/whole-game`):

| rough body | mesh primitives | materials | triangles |
|---|---|---|---|
| generated, test file (`test_y`) | 5 | 5 | 22,306: `sal_gen_suit` 9,400, `sal_shirt` 8,976, `sal_tie` 2,210, `sal_body` 1,656, `sal_ring` 64 |
| generated, stand-in | 5 | 5 | 22,300 (`sal_gen_suit` 9,394) |
| hand-built (`origin/agent/blender-sal` `2a7d9c65`) | 10 | 9 | 22,494 |

- So the generated rough body is 5 draws in the main pass and, each mesh casting a shadow, 5 in the lamp's pass:
  10 against the 3 ruled, and 12,306 triangles over the 10,000 ruled.
- The 233 in the lead's notes is `seat/capture.json` `draws`: the whole seat scene's draw calls in one frame
  (570,000 triangles with it), film tier, not the body's.
- What brings it to 2 + 1 and under 10,000 (a plan, STATED by this lane, not built): one mesh with one material and
  one atlas for all cloth (the suit, and only the part of shirt and tie that shows at the collar, the chest opening
  and the cuffs, baked into the same atlas; the shirt under the jacket, 8,976 triangles now, dropped), and a second
  mesh with one material for the hands, the neck and the ring (1,656 + 64 triangles now). The lamp's pass draws the
  cloth mesh only. About 6,000 suit + 2,000 shirt and tie + 1,720 = about 9,700 triangles. This is what starts next.

## The laugh trial (lead, B372 point 3): not done

- `head_pictures.json` now holds the laugh pair beside the nine (MEASURED rows and columns off the ground colour
  beside the lead's STATED numbers). Derived working inputs, not approved, not committed.
- The free Space `tencent/Hunyuan3D-2mv` refused the third and last try at 7:13 PM MT with the same answer ("You
  have exceeded your ZeroGPU runs limit..."). Three tries are used (rule 8). No head was made, rest or laugh, so how
  far two generated heads differ at the skull, the ears and the nape is UNKNOWN.
- Closed for this lane (STATED, lead): a token, a paid GPU, a CPU run. It waits for a Tripo file from Brandon.

## What could not be done and why, and what is UNKNOWN

- A delivered file: none has come. Every number above is on test files made from the stand-in.
- The bytes of real images, and what JPEG does to a real normal image: UNKNOWN.
- The frame a real file's normal image was baked in: assumed to be three.js's frame for a file with no tangents
  (STATED by this lane); a file that carries tangents is read with the same frame and would be off: not tested.
- A file with several materials or UV sets, with KTX2 or WebP images, with UV outside 0 to 1, standing at an angle
  that is not a quarter turn, or not in the A-pose: not tested; see `pipeline/generated/TRIPO_ARRIVAL.md`.
- The z-up difference at the hips: which step makes it, UNKNOWN.
- The seat still shows the film tier only; the rough tier was not captured in the seat.

## Rule checks before each commit (MEASURED)

`git status --short references/approved` printed nothing; `sha256sum -c MANIFEST.sha256` in `references/approved`
gave 15 OK. No paid call, no sign-up, no key. No game code touched (`npx tsc` and Sal's tests not run for that
reason). No file in this folder is over 10,000,000 bytes. No Hunyuan output is under `public/` or committed.
