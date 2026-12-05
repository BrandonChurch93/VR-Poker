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
| 2 | `build_body.sh <man>` | fit to our skeleton, reduction to the film and rough targets, bind; each file built twice and the two compared by sha256; triangles a mesh; bytes; that the skeleton and every performance are the same as the base file's. |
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

## What is not built yet (said before the file comes)

1. The file's own texture. STATED: Tripo delivers base colour (and, at the higher settings, normal and
   roughness/metallic maps) on its own UV layout. Today `prep_mesh.py` drops UV and `bind_body.py` projects colour
   from the derived working inputs (front and back A-pose pictures; derived working input, lead, Dec 4, 3:00 PM MT).
   Carrying the file's UV through the reduction and writing its images into our file is not written. Until it is,
   a delivered body is shown with projected colour and the record says so. The arrival check prints what maps came.
2. Vince and Donnie on their own base. MEASURED: Sal's stand-in pushed through Vince's and Donnie's base files as a
   plumbing test (no generator run, 3 tries) reads their tables without error up to the bind and then fails: the fit
   finds a lower-trunk stretch of 0.50 on Vince and no elbow for Donnie's right forearm. UNKNOWN whether their own
   mesh goes through; it is the first thing run when one arrives.
3. A seat still of Vince or Donnie. STATED: the seat scene at `agent/blender-sal 2a7d9c65` has a built head for Sal
   only. Steps 4 and 5 are skipped for the other two and the run says so.
4. A delivered head. STATED (lead, Dec 4, 3:01 PM MT): "the head is ours". Step 1b checks and records a head file;
   this lane builds nothing from it. STATED by the head unit (`/root/head_try2_depth_six`, Dec 4, 5:32 PM MT; not
   run here): `pipeline/heads/sal/wrap_head_to_target.py` on `agent/blender-look` `d10e27b8` wraps our head (27,680
   points, 68 shape keys) to a target head file and was tried on this lane's shape-only head trial in
   `trial/sal_head/`. UNKNOWN here: its result on a Tripo head, and who runs it on arrival (the lead's call).
5. Axes. MEASURED on the stand-in: up is y and the toes point to +z, as our files. A file with another up axis or
   front is named by the arrival check; the turn before the fit is not written (the fit asserts and stops).
6. A file with several pieces (hair, props, loose shells). The arrival check counts them; the fit takes the largest
   piece's outline as the man's. UNKNOWN what a delivered file holds.
7. Geometry compression (Draco, meshopt). The reader cannot open it: STOP, ask for an export without compression.

## Rules that stand

- STATED (lead, Dec 4, 3:46 PM MT): no Hunyuan output and nothing fitted to or baked from it goes into a shipped file;
  the stand-in stays out of `public/`. The stand-in's licence: Tencent Hunyuan 3D 2.0 Community License,
  https://huggingface.co/tencent/Hunyuan3D-2mv/blob/main/LICENSE.
- STATED: nothing under `references/approved/` is read by a tool here; V1 is read from a copy under `/tmp/`.
- STATED: derived pictures are not approved: every record and sheet title that uses one says "derived working input
  (lead, Dec 4, 3:00 PM MT)" (side views: 4:19 PM MT).
