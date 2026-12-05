# Generated men, Pass 5: the rough body as 2 meshes, and the axis

Branch `agent/generated-men`, built on whole-game `155057ae`. Dec 4, 2026, 7:26 to 8:25 PM MT.

Code commits: `4cbe48232586137483358e4add252449bde51695` (the rough body) and
`88a59c9d2dce6cb54793b680e81ecb8d6adca0b6` (the axis test; it adds `exact_turn.py` and `test_axis.sh`, one printed
line in `arrive.sh` and a paragraph in `TRIPO_ARRIVAL.md`, and changes nothing the build runs). `test_carry.log` and
the four seat captures were made from `4cbe4823`, `axis/test_axis.log` from `88a59c9d`, each with no uncommitted
change (line 1 of each log; `seat/*/capture.json` `code`).

Every line is MEASURED (read by a script on the file named), STATED (said by someone else) or UNKNOWN. Nothing here
says how a man looks.

**Standing.** No delivered file has been seen. Every body here is built from the Hunyuan3D-2mv mesh: **stand-in,
never shipped** (Tencent Hunyuan 3D 2.0 Community License,
https://huggingface.co/tencent/Hunyuan3D-2mv/blob/main/LICENSE). No Hunyuan output and nothing fitted to or baked
from it is in a shipped file or under `public/`; no `.glb` is committed here. The stand-in's colour is **projected,
not generated**, from the **derived working input (lead, Dec 4, 3:00 PM MT)**
`pipeline/generated/inputs_derived/sal/apose_{front,back}.png`; a derived picture is not an approved one. The four
test files (own UV and images, x up, z up, own rig) are the ones of Passes 3 and 4, the same sha256; their colour is
a code of place. Nothing of `references/approved/` is read or written in this pass.

Rebuild:

    OUT=/tmp/gen/pass5 bash pipeline/generated/test_carry.sh     # about 23 minutes: the stand-in and four test files
    OUT=/tmp/gen/pass5 bash pipeline/generated/test_axis.sh      # about 9 minutes: the exact turns
    # seat, run from the site tree (agent/blender-sal 2a7d9c65 at /tmp/wt-sal); <men> holds assets/men/sal-{body,head}.{film,rough}.glb
    node pipeline/generated/capture_seat.mjs --site /tmp/wt-sal --men <men> --out <dir> --shots rest --tier rough --cast-as-file --lines
    python3 pipeline/look/bench/generated_men_pass5/seat/make_pair_sheet.py /tmp/gen/pass5/seat <out> <commit>

## 1. The rough body (lead, B373 and B392 point 2)

**What it is.** `GEN_JOIN=cloth` (the default on the rough tier for a man whose `men.json` row has `roughJoin`):

- `sal_gen_cloth`, one mesh, one material, one atlas: the generated suit (6,150 triangles asked) and its caps, with
  the hand-built shirt and tie thinned by `thin_ours.py` and the ring joined in. The joined pieces keep their flat
  colours: vertex colour = the piece's flat colour times its own vertex colours, and their UV sits on white 16 px
  patches in the atlas's bottom strip. Roughness and metal of each piece are patches on the roughness page (the
  file's own page when it has one, else a 128 x 128 PNG made here).
- `sal_body`, the hand-built skin mesh, untouched, with `extras.castShadow = false` on its node.
- The film tier is as it was (`GEN_JOIN=0`).

**MEASURED on the stand-in** (`standin.log`, `standin.record.rough.json`, `test_carry.log` lines 2 to 11):

| | file | bytes | triangles | meshes / materials / images |
|---|---|---|---|---|
| rough, joined | `de75b1f75355cd71f202f3fcea7f5124c6eb929cccfb31487573c7a67d22cbc8` | 3,671,912 | 9,888 against 10,000 | 2 / 2 / 2 |
| rough, five meshes (`GEN_JOIN=0`) | `d16fffc8...ff60`, the same as Pass 2's record | 4,242,724 | 22,300 | 5 / 5 / 1 |
| film | `541a8d29...39c8`, the same as Pass 2's record | 6,133,680 | 54,967 against 55,038 | 5 / 5 / 1 |

- Second build of each: the SAME bytes.
- The 9,888: `sal_body` 1,656; `sal_gen_cloth` 8,232 = suit and caps 6,230, shirt 1,442, tie 496, ring 64.
- Images of the joined file: base colour 1024 x 1024 JPEG 185,799 bytes; roughness page PNG 378 bytes.
- Thinning the hand-built pieces: shirt 8,644 to 1,442 triangles, thinned points to the hand-built surface worst
  2.9 mm, hand-built points to the thinned surface worst 3.5 mm (one piece asked again once, over 5 mm the first
  time); tie 1,936 to 496, worst 1.7 and 4.1 mm.
- Patches read back from the written file: roughness 0.349 / 0.851 / 0.459 and metal 1 / 0 / 0 (ring, shirt, tie),
  base colour 255, as asked.

**MEASURED on the four test files** (own UV and images; `test_carry.log`, `test_*/`): joined rough 9,890 triangles,
2 meshes, 4,232,364 to 4,237,220 bytes, each built twice to the SAME bytes; film files the same bytes as Pass 4's.

Colour off along the surface, joined rough against Pass 4's five-mesh rough (suit 6,150 against 9,300 triangles):

| test file | Pass 4: over 10 mm / worst | Pass 5: over 10 mm / worst | aim (under 1 %, worst under 20 mm) |
|---|---|---|---|
| y up | 0.10 % / 13.1 mm | 0.21 % / 16.5 mm | met |
| y up, own rig | 0.10 % / 13.1 mm | 0.21 % / 16.5 mm | met |
| z up (Blender-turned) | 0.13 % / 16.2 mm | 0.30 % / 22.5 mm | **worst NOT met** |
| x up (Blender-turned) | 0.13 % / 18.1 mm | 0.28 % / 29.0 mm | **worst NOT met** |

All the worst points are on seams; off seams the worst is 4.4 to 8.6 mm. The three files are one man to within
4.5e-8 m (section 3), so 16.5, 22.5 and 29.0 mm are three readings of the same thing: with the suit at 6,150
triangles the worst seam point is not held under 20 mm. Film is unchanged (0.01 %, worst 11.2 to 12.0 mm).

**From the seat** (`seat/`, 2720 x 1530, Sal's site tree `2a7d9c65`, rest face, one still a tier):

- `seat/sheet_rough_film_pair.jpg`: the rough body beside the film body, each still whole.
- `seat/sheet_rough_film_crop.jpg`: the same pair cropped to Sal (columns 880 to 1840, rows 300 to 1260), one pixel
  for one.
- `seat/sheet_rough_five_joined_crop.jpg`: the five-mesh rough body of Passes 2 to 4 beside the joined one.

Draws, read with the method of `drawlines.mjs` (the body's meshes drawn alone, once as they stand and once with
their shadows off; `--lines`, written into each `capture.json` and `seat/pair.json`):

| body | body alone | whole frame | triangles in its meshes |
|---|---|---|---|
| rough, joined, the file's `castShadow` honoured (`--cast-as-file`) | 3 = 2 main + 1 lamp's shadow | 226 | 9,888 in 2 |
| rough, joined, the loader as it stands | 4 = 2 + 2 | 227 | 9,888 in 2 |
| rough, five meshes | 10 = 5 + 5 | 233 | 22,300 in 5 |
| film | 10 = 5 + 5 | 233 | 54,967 in 5 |

Pixels, crop named above, difference = sum of the 3 channels:

- rough joined against film: 16.4 % of pixels differ by more than 30; median difference 3. The two tiers are also
  lit and filled differently by the room (the table things differ between the two stills too).
- rough joined against rough five-mesh: 7.3 % differ by more than 30.
- joined, skin shadow off against on, whole still: 0.01 % differ by more than 30; largest difference 168.

What differs between the rough and the film body in the crop, largest first (seen on the sheet, not measured apart
from the numbers above): the chest between the lapels (film shows the shirt's placket and a button, rough a flat
shirt); the tie below the knot (rough is wider and flat-sided); the jacket's folds at the elbows and forearms
(rough has none of the film's small folds); the overall brightness of the tier.

## 2. A fault of Passes 2 to 4, found here

In the five-mesh rough files of Passes 2 to 4 the hand-built shirt's whole front panel (332 triangles, 2,872 cm2)
lies over the generated suit as seen from the seat (`seat/sheet_rough_five_joined_crop.jpg`, left). Cause, MEASURED:
the share of a hand-built piece hidden under the generated cloth was read by triangles, and on the rough tier's few
large triangles it read 0.238; read at points 3 mm apart it is 0.775, as on the film tier (0.803), and the panel is
taken out whole. The joined build reads it that way (`under_ours(fine=True)`). The rough tier had not been drawn
from the seat before this pass, so no earlier sheet shows it. The `GEN_JOIN=0` rough file is left as it was, to
hold Pass 2's bytes.

## 3. The axis (lead, B392 point 3): the cause, found inside the 30 minutes (7:57 to 8:12 PM MT)

Pass 4 measured the z-up test file's build up to 18.2 mm (film) and 27.7 mm (rough) from the y-up build's. MEASURED
now (`axis/`):

1. **The axis is not the cause.** `exact_turn.py` writes the y-up test file again with z up and with x up by moving
   the float32 values between columns and changing signs, computing none. `test_axis.sh` builds both, twice:
   **film `53608b2b...7d18` and rough `a88999b9...7dac`, the SAME bytes as the y-up build's, all four files**
   (`axis/test_axis.log`). The turn the pipeline already makes (`turn.py`, in the fit and before the thinning) is
   exact.
2. **The two older test files are not the same man to the last digit.** `make_uv_test.py` turned them in Blender
   and wrote them again: places up to 4.5e-8 m from the y-up file's after turning back, and 449,736 (z) and 449,742
   (x) points against 449,752.
3. **The chain from there** (`axis/stages.txt`, film, z against y): the thinning takes other edges (12,879 of 15,848
   places shared). At those shared places the first weights differ at 7 points by over 0.01 (most 0.047). Unposed,
   the places are up to 16.3 mm apart (4 over 5 mm); after the easing 29.6 mm (15); after the fit to our shape
   35.2 mm (48). The fit is not it: the z build's fit with the y build's thinned mesh gives the y build's points to
   0.0001 mm. With the easing off the worst is still 22.1 mm.
4. **Where.** The worst point's weights mix `spine_1` 0.47 and `shin_L` 0.30. 55 of the 15,848 film points carry over
   0.1 on the spine, chest or neck and over 0.1 on a shin or foot; they stand between 0.19 and 0.54 m, up to 0.27 m
   from the middle. Whether those mixed weights are themselves wrong is UNKNOWN; they were not looked at further.

So: a file with another axis up builds to the same bytes as its y-up form, and `arrive.sh` now prints the axis it
took straight after the arrival check. What is left is another thing: a difference in the last digit of a file can
move a few points with mixed weights by centimetres. The lead's fallback (turn the file as the very first step) was
not needed and is not built.

## 4. Not done, and why

- **The ring is in the cloth mesh, not the skin mesh.** B392 said "one skin mesh with the ring". Putting it in the
  cloth atlas leaves `sal_body` and `sal_clay_skin` untouched and keeps the ring's metal through the roughness
  page. The lead may rule otherwise.
- **The shadow from the cloth only needs one line in the game's loader**, which is not this unit's file:
  `src/scenes/sal/built/load.ts` sets `castShadow = true` on every mesh; it would have to honour
  `userData.castShadow === false`. Until then the body draws 4 = 2 + 2, not 3 = 2 + 1.
- **`drawlines.mjs` itself was not run.** STATED from reading it: it reads only its own tree's `public/`, where a
  stand-in may not go. A second full tree for it would take the disk under the 5 GB floor (Sal's tree is 1,043 MB,
  MEASURED, and this clone would fetch its files besides). Its method was run in `capture_seat.mjs --lines`.
- **The seam worst on the joined rough** (section 1) is not mended.
- **The two rough stills not in the pair** are not committed (4.1 MB each); their sha256: five-mesh
  `b58091fd58ccb89f955eb65d4362cc783e98617c5e0474c9993294a828733bc3`, joined as loaded
  `940db330f84a3b482907868c0c4c76c796388bfa82c5905935ba17df5c2ff607`.

## 5. One thing that went wrong on the way

About 7:52 PM MT an automatic `git gc` in this clone began fetching file contents and took the free disk to 5,165 MB
for a moment. It was stopped; `gc.auto 0` and `maintenance.auto false` are set in this clone's own config. The
repository is whole (`git status` and the push after it ran as before).

## Files

- `test_carry.log`, `standin.log`, `standin_unjoined.log`, `standin.record.{film,rough}.json`
- `test_{y,x,z,yrig}/`: arrival check, build log, fit, records, colour-carry records, turn record
- `seat/`: four `capture.json`, the pair's two stills, three sheets, `pair.json`, `make_pair_sheet.py`
- `axis/`: `test_axis.log`, the two exact-turn arrivals, builds and fits; `stages.py`, `stages.txt`,
  `stage_dump.patch` (the dump added to a copy of `bind_body.py` under `/tmp`, not committed as code);
  `note1` to `note3`, the scripts of the first readings
