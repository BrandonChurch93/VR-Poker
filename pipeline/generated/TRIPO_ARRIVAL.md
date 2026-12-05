# When a man's generated file arrives

Every line is labelled MEASURED (read by a script in this folder, on the file named), STATED (said by someone else,
or a rule this lane was given) or UNKNOWN. Nothing here says how a man looks.

## One command

    bash pipeline/generated/arrive.sh <sal|vince|donnie> [body.glb] [--head head.glb]

With no file named it takes the newest `.glb` in `/tmp/gen/arrivals/<man>/` as the body and the newest in
`/tmp/gen/arrivals/<man>/head/` as the head. Delivered files stay outside the repository; a file over 10,000,000
bytes is never committed, its sha256 and size are recorded (STATED: the lane's rule).

| step | script | what it prints (all MEASURED on the file) |
|---|---|---|
| 1 | `check_arrival.py <man> [file]` | bytes and sha256; generator named in the file; compression; meshes, primitives; its own rig and clips; triangles, points in the file and one per place; triangles with no area; pieces and their sizes; open edges, edges shared by over 2 triangles; box min, max, size, height; up axis and which way the toes point; scale to our standing height; images with their sizes; each material's maps; arms clear of the trunk (rows with arm, gap, trunk, gap, arm), the gaps; legs apart, crotch height; head in one piece with the body; layers of surface in the mouth box. A STOP (compressed geometry, arms not clear, legs joined) ends the run. |
| 1b | `check_arrival.py <man> --head [file]` | the head file, if one came: the same file, mesh, box and texture numbers; a guess at which way the face points; open edges under the neck; the mouth box. No stance, no scale. Nothing is built from it. |
| 2 | `build_body.sh <man>` | turn into our frame if another axis is up; the file's own rig dropped; fit to our skeleton, reduction to the film and rough targets, bind; each file built twice and the two compared by sha256; triangles a mesh; bytes against 10,000,000; which colour each file has (the file's own images on its own UV, or projected) with each image's size and bytes; that the skeleton and every performance are the same as the base file's. |
| 3 | `measure_body.py` | every performance, every step: sleeve in trunk, sleeve in thigh, hand in trunk, hand in hand, hand in head, cloth and skin through the table (worst depth, how many performances over 5 mm); cloth stretch a bone, and the generated cloth's alone. `QUICK=N` plays every Nth step (a look, not a record). |
| 4 | `capture_seat.mjs` | the seat still from the player's eye (film, 2720 x 1530) and its plate. Only for a man whose row in `men.json` says `seatScene` (today Sal), only from a commit with no uncommitted change. `SEAT=0` skips it. |
| 5 | `seat_metrics.py` | the widths on rows 700/760/820/840 against V1's spans and the six colour patch distances of Pass 1. |

Output goes to `/tmp/gen/arrive_<man>/` (`OUT=` to change): `arrival.json`, `arrival_head.json`, `build/`,
`metrics.json`, `seat/`, `seat_metrics.json`.

## The per-man table

`men.json` holds one row a man: standing height, film and rough triangle targets, the film budget, the skin mesh,
what is kept of the base file, which hand-built cloth is taken out, which stays as OURS at the joins (`ours`), which
cloth the weights and the trunk's shape are read from, whether a seat scene with a built head exists, the side of the
side view, the table's place. The fit, the bind, the measure, the arrival check and the build script read the man's row. MEASURED
(`rg -n "sal_|\"sal\"" pipeline/generated/*.py pipeline/generated/*.sh pipeline/generated/*.mjs`): Sal's name is
still written in `capture_seat.mjs` (the seat scene and its hold points are Sal's only), in `build_body.sh` (the
stand-in's path, used when no file lies in Sal's arrival folder), in `fit_body.py` line 19 (a default the man's row
replaces at start) and in the scripts that made the derived inputs and Pass 1's record.

## What carries over from the stand-in to a delivered file

- STATED (method, the same code): the arrival check; the fit of the standing mesh to our rest joints; the cut at the
  head mount and at the cuffs; OUR hands, ring and head; the envelope that brings the generated sleeves and trunk to
  the hand-built radii a cell; the second weights taken in our rest pose; OUR collar, tie and cuffs kept at the joins;
  the measurement of all performances; the seat still and its numbers.
- MEASURED on the stand-in only: every number in `pipeline/look/bench/generated_men_pass2/`. A delivered mesh has its
  own folds, its own sleeve length and its own collar; the numbers are measured again on it.

## What is written for a delivered file and tested on test files only

No delivered file has been seen here. The test files are made by `make_uv_test.py` from the Hunyuan3D-2mv stand-in
(stand-in, never shipped; Tencent Hunyuan 3D 2.0 Community License): thinned to 150,000 triangles, given a UV layout,
a base colour image that is a code of place, a made-up normal image and a made-up roughness/metal/occlusion image.
One command runs all of it: `bash pipeline/generated/test_carry.sh`. Its numbers are in
`pipeline/look/bench/generated_men_pass3/` (the file's own layout carried) and `generated_men_pass4/` (baked).

1. The file's own UV and images (lead, B363 3a; seams, B372 2i). `prep_mesh.py` carries the file's UV through the
   cuts and the reduction, and makes a second layout for the thinned mesh itself (Blender's smart projection; a
   part of an island that lies over or hard against another part is projected again and everything packed again,
   until no texel of a 1024 page has two places of the body more than 10 mm apart within 1.5 texels). `bind_body.py`
   bakes the file's images onto that made layout: each texel reads the nearest place of the delivered surface at
   that place's own UV (base colour, metal-roughness, occlusion; the normal image is turned from the delivered
   surface's frame into the thinned mesh's). So the colour no longer depends on how the delivered seams came
   through the thinning. Each map is on a page of its own (`GEN_MAPS` names which; an image two maps share stays
   one image; a map smaller than the page is not blown up). Film pages 2048 x 2048, rough pages 1024 x 1024, JPEG.
   The build prints each file's images, their sizes and bytes, and the file's bytes against 10,000,000
   (`repo.hostedFileMaxMb` 10); over that it exits 4. `GEN_COLOUR=carried` keeps the file's own layout as it came
   through the thinning (Pass 3's way: 0.9 % of film points and 5.1 % of rough points over 10 mm, worst 90 and
   173 mm, MEASURED on the test file); `GEN_COLOUR=projected` forces the old projected colour. For a file that runs
   over: `GEN_Q_MAPS` (JPEG quality of the normal and roughness pages, 90), `GEN_Q_COLOUR` (88), `GEN_MAP_PX`
   (largest side of a normal or roughness page), `GEN_MAPS` (which maps are written); the record's
   `texture.imageSettings` names what was used, `texture.bake` what the bake read and how far the thinned mesh
   lay from the delivered surface. The numbers of the baked build on the test file are in
   `pipeline/look/bench/generated_men_pass4/README.md`.
   UNKNOWN: the bytes of a real delivered image (the made-up normal and roughness images are
   smooth and pack small; a photographic normal map packs larger), whether a delivered file has one material and one
   UV set (only that case is carried: more than one image a map, or a second UV set, falls back to projected colour
   and the record's `texture.fileOwn` says why), emissive and other maps (named in `notCarried`, not written).
2. Another axis up (B363 3b). `turn.py` reads which way the man stands from the mesh alone (up = the box's longest
   axis; feet = the end with two-leg rows; front = the toes) and gives a whole-number rotation, never a mirror. The
   arrival check, the fit and the reduction use it; `fit.json` records it under `turn`; `arrive.sh` prints the axis
   taken straight after step 1. The turn changes column and sign of the values and computes none. MEASURED
   (`test_axis.sh`, Pass 5): the y-up test file written again with z up and with x up by `exact_turn.py` builds to
   the same bytes as the y-up file, film and rough. The two test files of `make_uv_test.py` with x up and z up are
   another matter: Blender turned them and wrote them again, so they are not the same man to the last digit (places
   up to 4.5e-8 m apart, 449,736 and 449,742 points against 449,752). MEASURED on them: the fit's joints within
   0.03 mm of the y-up fit's, the built surface within 0.03 mm (x) and 0.7 mm (z) at the 99th percentile, the z-up
   file's worst 18 mm (film) and 28 mm (rough). The cause, MEASURED in Pass 5: the reduction takes other edges
   (12,879 of 15,848 film places shared) and the first weights then differ at a few of the shared places (7 by
   over 0.01, most 0.047). Unposed, those places are up to 16 mm apart (4 over 5 mm); after the easing up to 30 mm
   (15 over 5 mm); after the fit to our shape up to 35 mm (48 over 5 mm). The worst point's weights mix spine_1
   (0.47) and shin_L (0.30); 55 of the 15,848 film points carry both a spine and a shin weight over 0.1 (standing
   height 0.19 to 0.54 m). So a difference in the last digit of a delivered file can move a few points by
   centimetres; the axis is not what does it. Whether those mixed weights are themselves wrong is UNKNOWN. UNKNOWN
   also: a file that
   stands at an angle that is not a quarter turn, a man who is not in the A-pose (arm span over height), a file
   whose feet end cannot be told (the record says so and takes the low end).
3. A rig of the file's own (B363 3b). The arrival check records its bones (count, first names) and clips;
   `prep_mesh.py` deletes the armature, the bone groups, the shape keys and the clips before anything is read, and
   prints what it dropped. A delivered rig is not used. Why (STATED, lead): the men keep the game's skeleton and its
   143 performances; the bind here puts the delivered surface on that skeleton. MEASURED on the test file with 3
   bones and one clip of its own: its two built files are the same bytes as the files built from the same mesh with
   no rig. UNKNOWN: a delivered file whose rig holds the mesh in a pose other than the file's rest (the mesh is read
   as the file stores it, at rest).
4. Long triangles. The fit reads outlines from rows of points 8 mm tall. A file thinned to long triangles leaves rows
   with no point of the back in them: MEASURED on the z-up test file before the change, the collar cut landed 28 cm
   too low while the same mesh with y up read right, by a rounding of 0.00000007 m. Now every triangle with an edge
   over 8 mm gets sample points no more than 4 mm apart for the fit's readings (`fit.json` `longTriangles`). The
   stand-in has no such triangle (longest edge 6.87 mm) and its two files are the same bytes as Pass 2's record.
5. The rough body's draws (lead, B373 and B392: 2 draws in the main pass, 1 in the lamp's shadow pass, at most
   10,000 triangles). On the rough tier `build_body.sh` sets `GEN_JOIN=cloth` for a man whose row in `men.json` has
   `roughJoin`: the hand-built shirt and tie that show are thinned piece by piece (`thin_ours.py`, Blender's
   Decimate; a piece left more than `roughJoinWorstMm` from the hand-built surface is asked again for twice the
   triangles) and go, with the ring as it is, into the generated mesh: one mesh `<man>_gen_cloth`, one material,
   one base colour page. A joined part keeps its look without a page of its own: its flat colour times its vertex
   colours is written as the mesh's vertex colours (the generated cloth's are 1, 1, 1), all its points sit on one
   white 16-pixel patch in the page's bottom strip, and its roughness and metal are that patch on the roughness
   page (a delivered file's own page, or a 128 x 128 PNG made here when the file has none, as the stand-in). The
   skin mesh stays as it is, with its own material. Its node carries `extras.castShadow = false` (three.js:
   `userData.castShadow`); the game's loader (`src/scenes/sal/built/load.ts`, not this unit's file) sets
   `castShadow = true` on every mesh as it stands, so the shadow pass draws 2 until one line there reads it.
   `capture_seat.mjs --cast-as-file --lines` applies it after loading and counts the body alone by the method of
   `drawlines.mjs`. The hand-built pieces that the jacket hid are read at points 3 mm apart for this build
   (`under_ours(fine=True)`): read the old way, the rough file's large triangles leave the shirt's whole front panel
   in, over the generated suit (so it is in the five-mesh rough files of Passes 2 to 4, which `GEN_JOIN=0` still
   builds to the same bytes). The film tier is not joined and its bytes are unchanged.

## Notes for the next reader: what was found on the stand-in and what was ruled out (lead, B412 2)

So that nobody searches these again. The stand-in is never shipped; no further pass is made on it.

1. The shirt's front panel in the five-mesh rough files of Passes 2 to 4. MEASURED: with the hidden share of a
   hand-built piece read at its triangles' middles (the old way), the rough shirt's large triangles read 0.238 hidden
   and the whole front panel stays in the file, over the generated suit; read at points 3 mm apart
   (`under_ours(fine=True)`) the same piece reads 0.775 hidden and the panel goes. The joined rough build uses the
   fine reading. `GEN_JOIN=0` still builds the old five-mesh rough file to the same bytes, panel and all: it is kept
   only so those passes' records can be rebuilt, and is not the build to look at.
2. The axis is ruled out as a cause of anything. MEASURED (`test_axis.sh`, Pass 5 at `88a59c9d` and again at
   `8022ba7e`): a test file turned exactly to z up or to x up (`exact_turn.py`: whole quarter turns, no rounding)
   builds to the SAME bytes as the y-up file, film and rough. The x-up and z-up files of `test_carry.sh` differ
   from the y-up one only because they are not exact turns of it: their numbers differ in the last digit, the
   thinning then keeps other corners, 7 corners get other first weights and 55 points get mixed weights. Those 55
   sit where the jacket's skirt meets the trousers, between the knee (0.27 m) and the hip (0.50 m), with weights of
   spine_1, hips, thigh and shin mixed by the bind's smoothing; the hand-built meshes have no such points.
3. The seam's worst places were a fault in the bake, mended at `8022ba7e` (not a tuning of the stand-in, which is
   not baked: its bytes are unchanged). A texel whose middle lies just off its triangle read the triangle's corner
   shares clipped at 0; on a sliver triangle that place is up to the sliver's length away. It now reads the nearest
   place on the triangle (`GEN_RIM_CLIPPED=1` gives the old reading). MEASURED on the test files, worst colour off
   along the surface, before to after (`pipeline/look/bench/generated_men_pass5/test_carry.log` to
   `generated_men_pass6/test_carry.log`): y up, film 11.2 to 5.1 mm, joined rough 16.5 to 11.2 mm; x up, film 12.0
   to 8.7 mm, rough 29.0 to 13.2 mm; z up, rough 22.5 to 17.2 mm, film 11.8 to 11.9 mm (0.1 mm more). Share over 10 mm after: 0.00
   to 0.01 % film, 0.05 to 0.09 % rough. Those are test files. STATED (lead, B412 2): the aim (under 1 % of points
   over 10 mm, worst under 20 mm, both tiers) is measured again on the first delivered file and stays open until
   then.
4. The ring (lead, B412 3). On the stand-in it stays in the cloth mesh. On a delivered file it sits in whichever of
   the two meshes keeps the body at 2 draws, and a cut at three times the size from the seat then shows whether it
   still reads as a ring.
5. OPEN, to do before a delivered file's rough body is built: the triangle count. `roughBudget` is held against the
   triangles in the two meshes (9,888 on the stand-in). The share is counted with BOTH passes
   (`drawlines.mjs`: what the renderer draws; `config/showcase.json`, `budgets.rough.shares`), and the cloth mesh
   casts, so it is drawn twice: MEASURED 18,120 on the stand-in (9,888 + 8,232), over 10,000 by 8,120. The sum to
   hold is 2 x (the mesh that casts) + (the mesh that does not) under 10,000. Two ways: ask the generated cloth for
   about 2,100 triangles with the shirt, tie and ring still in it; or put the shirt, tie and ring into the skin mesh
   as painted corners (the way `tools/sal_rough_pack.mjs` on `agent/scene-sal-body` and
   `pipeline/blender/rough_pack.mjs` on `agent/rough-bodies` do), which leaves the generated cloth about 3,170.
   Not done on the stand-in (no further pass on it).

## What is not built yet (said before the file comes)

1. Vince and Donnie on their own base. MEASURED: Sal's stand-in pushed through Vince's and Donnie's base files as a
   plumbing test (no generator run, 3 tries) reads their tables without error up to the bind and then fails: the fit
   finds a lower-trunk stretch of 0.50 on Vince and no elbow for Donnie's right forearm. UNKNOWN whether their own
   mesh goes through; it is the first thing run when one arrives. STATED (lead, B363 5): nothing more with Sal's
   stand-in through their bases.
2. A seat still of Vince or Donnie. STATED: the seat scene at `agent/blender-sal 2a7d9c65` has a built head for Sal
   only. Steps 4 and 5 are skipped for the other two and the run says so.
3. A delivered head. STATED (lead, B363 3c): a delivered head file goes through the head unit's wrap tool
   (`pipeline/heads/sal/wrap_head_to_target.py` on `agent/blender-look`, `d10e27b8` when last named), not through a
   second fit of this lane's. Until the lead sends the commit at which the head unit's Step 5 is proved, step 1b
   only checks and records a head file; nothing is built from it.
4. A file with several pieces (hair, props, loose shells). The arrival check counts them; the fit takes the largest
   piece's outline as the man's. UNKNOWN what a delivered file holds.
5. Geometry compression (Draco, meshopt). The reader cannot open it: STOP, ask for an export without compression.
6. Texture compression (KTX2/Basis, WebP) in a delivered file. UNKNOWN whether the image reader opens them; the
   arrival check prints each image's type.

## To measure first on the first delivered file (lead, B363 1 and 2)

- The stand-in's list, each against the hand-built body with the same script: chest stretch (stand-in +31 %), upper
  arm stretch (+15 % and +12 %), row 760 of the seat still (+12.5 % against V1's span), sleeve in trunk (0.8 cm
  deeper), how much of the shirt front the generated cloth covers, the colour under the chin, the shoulder tops,
  whether the waistcoat reads darker than the jacket. The stand-in's numbers are not a delivered file's.
- The shoulder caps both ways in one sheet: `GEN_BALL=1` (the default) and `GEN_BALL=0`, each with its stretch
  numbers and row 700. STATED (lead): no choice is made on a stand-in; the blind pair's reviewer sees both.
- The blind pair (delivered body against the hand-built one, same framing, key outside `blind/`): not made before
  the first delivered body.

## Rules that stand

- STATED (lead, Dec 4, 3:46 PM MT): no Hunyuan output and nothing fitted to or baked from it goes into a shipped file;
  the stand-in stays out of `public/`. The stand-in's licence: Tencent Hunyuan 3D 2.0 Community License,
  https://huggingface.co/tencent/Hunyuan3D-2mv/blob/main/LICENSE.
- STATED: nothing under `references/approved/` is read by a tool here; V1 is read from a copy under `/tmp/`.
- STATED: derived pictures are not approved: every record and sheet title that uses one says "derived working input
  (lead, Dec 4, 3:00 PM MT)" (side views: 4:19 PM MT).
