# Sal's body: hand-over

SECTION S11 (sal_body_eleven, Dec 3, 2026) IS THE NEWEST AND STANDS FIRST; then S10 (sal_body_ten, Dec 3, 2026); then S9 (sal_body_nine, Dec 2, 2026, 10:19 PM
MT); then S8 (sal_body_eight, 7:59 PM MT); then S7 (sal_body_seven, 5:44 PM MT); then S6 (sal_body_six, 3:45 PM MT);
then section A.

## S11. Today, by sal_body_eleven (the eleventh builder), Dec 3, 2026. THE NEWEST SECTION: read it first

Labels: MEASURED (I ran it and read the number), STATED (a file or a person says so), UNKNOWN.

Scope (STATED in `kit/notes/mgr/M117.txt` pt 4, `kit/notes/r47.md`, and Manager M118 / Call 205):
- Merged `origin/main` (`5c7768a8`) into `agent/blender-sal` (`662e471e`) with `--no-ff`.
- Built trial `D3` in `pipeline/blender/sal/body.json` and `pipeline/blender/sal/build_body.py`:
  1. **P1 burgundy tie colour & thin pale diagonal stripes** (`sal_tie` / `sal_cloth_tie`): Added vertex-colour (`COLOR_0`) multiply support in `build_body.py` (`ShaderNodeVertexColor("Col") * baseColorFactor`, `Roughness = 0.65`, zero textures, still 1 primitive and 8 material slots; `sal_cloth_tie` stays in `wear.ts` `KEPT`). Set `names.sal_tie[2]` (pale stripe `baseColorFactor`) to `[0.80, 0.67, 0.77]` and `tie.bodyColour` to `[0.39, 0.225, 0.34]` calibrated for the warm bench lamp per M118 (`h ~ 10–15°`, `C* ~ 23–36`, blade `L*` near the same-sheet jacket). Added flush pale diagonal stripe ribbons (`widthM = 0.0022`, `liftM = 0.0003`) on the front of the blade (`bladeSlope = 1.0`, `bladeOffsets = [1.035, 1.078, 1.122]`) and knot (`knotSlope = -0.65`, `knotOffset = 1.196`), with `ni = max(16, nring(16))` so both film and rough render clean stripes.
  2. **Rough-tier collar leaf flecks (`r47`) & fuller leaf roll**: Raised rough collar leaf minimum density (`nu, nv = max(11, int(14 * DENS)), max(7, int(10 * DENS))`), raised `leaf.overLapelM` from `0.0115` to `0.0145` and `leaf.rollM` from `0.0085` to `0.0095` (keeping `leaf.thickM = 0.0035`), and widened the leaf drape clearance over the waistcoat and jacket lapel (`z_st <= J['topZ'] + 0.014`, `vf_drape = smooth((v - 0.06) / 0.22)`, `w_off = LAY['waistcoat'][0] + 0.0105`).
  3. **Rough-tier top inner collar rim smoothing**: Raised collar band ring minimum from `nring(40)` (`20` on rough) to `max(32, nring(40))`.
  4. **Down 31 deg sleeve-cap crease smoothing**: Lowered sleeve-cap welt ridge height from `r0 + 0.002` to `r0 + 0.0007`.

P1 tie colour measurements (`out/work/refs/P1.png`, crop `x=420..620, y=470..700`, MEASURED):
- Tie body (all non-stripe): `sRGB255=(107.6, 61.4, 69.7)`, `Lab=(31.6, +21.4, +3.8)` (`C*=21.7, h=10.1°`).
- Tie body (midtone): `sRGB255=(87.2, 43.9, 52.9)`, `Lab=(23.9, +21.0, +3.2)`.
- Blade pale stripe peak (top 20 px): `sRGB255=(195.3, 154.9, 162.7)`, `Lab=(67.7, +16.3, +1.7)`; stripe centreline (top 25%): `sRGB255=(176.8, 136.9, 141.8)`, `Lab=(60.9, +16.0, +3.3)`.

Bench colour measurements (`bench.page.ts`, `grade=aces`, `01_rest`, median RGB & `L* / C* / h`, MEASURED):
- `D2` film: blade `189/70/71` (`L* 46.5 / C* 54.1 / h 27.6°`), knot `195/73/74` (`48.1 / 55.1 / 27.6°`), jacket `163/119/113` (`54.2 / 19.2 / 31.6°`).
- `D3` film: blade `179/102/117` (`L* 52.3 / C* 33.1 / h 9.1°`, `-1.9 L*` vs jacket), knot `188/110.5/126` (`55.5 / 32.9 / 8.4°`), pale stripe `219/179.5/182.5` (`76.6 / 15.2 / 14.7°`), jacket `163/119/113` (`54.2 / 19.2 / 31.6°`).
- `D3` rough: blade `179/102/117` (`52.3 / 33.1 / 9.1°`), knot `188/110/126` (`55.4 / 33.2 / 8.0°`), pale stripe `219/179.5/182.5` (`76.6 / 15.2 / 14.7°`), jacket `164/119/114` (`54.3 / 19.5 / 29.9°`).

Build & checks (MEASURED, `make_body.sh quick`, Blender 5.3.0):
- `sal-body.film.glb` sha256: `961c70aed8cd936cc55731fcce5f18268166698e5faa67223efb2f19e186ed40` (`first == second`; `record.seated.film.json` sha256 `87d3e2ca56d3d39ee79d188ce1cfb0aabc07533a19eec17aceea03d7ab6fc711` byte-identical).
- `sal-body.rough.glb` sha256: `d5982e5a8843040e04d5aa4ee7ab99631983241d41395d845eeca251e995b9fa`.
- Film totals: `17324` points, `33654` triangles, `10` meshes, `8` materialSlots; `143` animations.
- Rough totals: `6789` points, `12886` triangles, `10` meshes, `8` materialSlots; `143` animations.
- `neck_turns.sh` across all 5 live turns (MEASURED): `yaw0`, `yaw32`, `yawm32`, `down31`, `up16.5` all have **`0` EYE cloth rays in head** and **`0` FRONT cloth rays in head**.
- `npx tsc --noEmit`: 0 errors (MEASURED).
- `npx vitest run tests/blender.sal.test.ts`: `17 passed (17)` (MEASURED).
- Blind sheets committed in `pipeline/blender/sal/sheets/`: `call205_tie_polish_film.png`, `call205_tie_polish_rough.png`, `call205_tie_polish.key.txt` (shared key: `U = D3`, `A = D2`).

## S10. Today, by sal_body_ten (the tenth builder), Dec 3, 2026. THE NEWEST SECTION: read it first

Labels: MEASURED (I ran it and read the number), STATED (a file or a person says so), UNKNOWN, SEEN (looked at, not
judged), READ (a file says it; not run).

Scope (STATED in `kit/notes/mgr/M111.txt` point 4 / Call 199, `kit/notes/r43.md`, `kit/notes/mgr/M112.txt`, `kit/notes/r37.md`):
- Merged `origin/main` (`fb7bf711`) into `agent/blender-sal` (`7e4a0b67`) with `--no-ff`.
- Mended the three upper-torso player's-eye faults on `D` (`7e4a0b67`) in `pipeline/blender/sal/body.json` and `pipeline/blender/sal/build_body.py`:
  1. **Curved dark shoulder seam lines**: Raised `jacket.collar.fromZ` from `1.185` to `1.212`, tapered `jcollar_lift(z)` from `0` at `fromZ` to full `liftM` (`0.006`) by `jacket.topZ` (`1.218`) + `topLiftM * t^2` above, tapered `frontX` from `x_open(fromZ)` to `0.095`, and ended the side seam welt (`a_seam = 0`) below the armhole (`z = 1.12`) instead of on the shoulder slope.
  2. **Stepped jacket-to-collar transition & lapel-vs-leaf kink**: Widened `jacket.openHalfTopM` from `0.085` to `0.092` and `jacket.collar.frontX` to `0.095` (with `leanToShirt.fromDeg: 62, fullDeg: 82`) so the jacket clears the `0.090 m` shirt collar band; smoothed the lapel notch and top-lift taper (`topZ = 1.214`, removed `-0.004` inward overhang); increased collar leaf density (`14x10 * DENS`), rounded the lower/outer leaf contour, and draped the leaves cleanly over both waistcoat and lapels (`overLapelM = 0.0115`, delayed below the jaw via `smooth((v - 0.14) / 0.22)`).
  3. **Open throat toward P1 (M112) & tie knot**: Opened `sal_shirt` collar band at `±18°` (`collarOpen: {halfDeg: 18, dipM: 0.006, frontDipM: 0.024}`) and dipped the front shirt chest panel behind the tie knot so shaded neck skin shows in a V between the collar leaves; softened the tie knot dome (`knotSquareness = 2.0`, top station `[1.218, 0.010, 0.004]`) and added a mirrored wine-red tie neckband (`fromDeg: 11, toDeg: 34`) running under each leaf.

Build & checks (MEASURED, `make_body.sh quick`, Blender 5.3.0):
- `sal-body.film.glb` sha256: `d895e7677522bb997753f63bdc1829c97ade976bfdad6d292990063bdf433098` (determinism double-build byte-identical: `first == second`; `record.seated.film.json` sha256 `f7bed86f855fe7217ba728da34c8de281cea23fdeb67ad545e1b8fc9657008dd` byte-identical).
- `sal-body.rough.glb` sha256: `13637b491ea9133eb05f4cc10b180f2e1a0ddab6f4c59d8ff34a99caed520e11`.
- Film totals: `17214` points, `33552` triangles, `10` meshes, `8` materialSlots; `143` animations, `0` `samplersNotStep`, `0` `keysOffTheStepGrid`, `0` `channelsOnNeckOrHead`, `0` layer faults, `0` through faults, `0` table faults.
- Rough totals: `6151` points, `11728` triangles, `10` meshes, `8` materialSlots; `143` animations, `0` `samplersNotStep`, `0` `keysOffTheStepGrid`, `0` `channelsOnNeckOrHead`, `0` layer faults, `0` table faults (`through` has 1 waistcoat-under-jacket point in `sal.action.pull-in-the-pot.1` at `[0.126, -0.129, 1.102]`, `5.3 mm`, same mesh region untouched from `D`).
- `neck_turns.sh` on the 5 3-night live turns (MEASURED, `out/work/neck/turns_D2_final/`):
  - `yaw0`: `in head 0/0/0/0`, `0.0 mm`, EYE skin outside `0`, **EYE cloth in head `0`**, FRONT cloth in head `0`.
  - `yaw32`: `in head 463/123/0/0`, `18.7 mm` (was `22.8 mm` on `D`), EYE skin outside `0`, **EYE cloth in head `0`**, FRONT cloth in head `0`.
  - `yawm32`: `in head 455/122/0/0`, `18.0 mm` (was `21.6 mm` on `D`), EYE skin outside `3`, **EYE cloth in head `0`**, FRONT cloth in head `0`.
  - `down31`: `in head 1293/204/435/24`, `28.9 mm` (was `33.1 mm` on `D`), EYE skin outside `314`, **EYE cloth in head `0`**, FRONT cloth in head `0`.
  - `up16.5`: `in head 172/51/0/0`, `12.8 mm`, EYE skin outside `0`, **EYE cloth in head `0`**, FRONT cloth in head `0`.
- `npx tsc --noEmit`: exit 0 (MEASURED). `npx vitest run tests/blender.sal.test.ts`: 17/17 passed (MEASURED).
- Blind game-bench comparison sheets (`bench.page.ts`, `grade=page`, player's eye, 5 live turns `01.rest..05.up16`, film and rough, with P1 front neck crop from `out/work/sal/ref/P1.png` copy; ONE shared key `X`/`Y`):
  - `out/work/sal_bench/call199_collar_polish_film.png`
  - `out/work/sal_bench/call199_collar_polish_rough.png`
  - `out/work/sal_bench/call199_collar_polish.key.txt`
- `references/approved/` untouched (`git status --short references/approved` empty, MEASURED).

## S9. Today, by sal_body_nine (the ninth builder), Dec 2, 2026, 9:13 PM to 10:22 PM MT.

Labels: MEASURED (I ran it and read the number), STATED (a file or a person says so), UNKNOWN, SEEN (looked at, not
judged), READ (a file says it; not run). Nothing here says a body, a pose or a picture is good or finished.

Commits of mine on `agent/blender-sal`, oldest first:
- `036ce1d1`: Job 1 — added the 7 remaining draw pieces for M83 way (ii) (`one-card-to-vince`, `one-card-to-sal`,
  `put-the-deck-down`, `sweep-donnie`, `sweep-you`, `sweep-vince`, `sweep-sal`) to `actions.json` + updated
  `tests/blender.sal.test.ts` + rebuilt `RESULTS.md`.
- `12aca4f0`: merge `origin/main` (`ee38c950`) into `agent/blender-sal`.
- `c33875c1`: Job 3 — 4 fixes in `actions.json` (A2 `use.clippers.newhair`, A7 `shuffle.1` right wrist steps 15–46,
  A9 `push-a-bet.1` `bet_release`, A.5 `call-the-ante.1` pat height) + rebuilt `RESULTS.md`.
- Final commit: this `S9` section in `HANDOVER.md` + merge of `origin/main` (Join 33 / Status 51).
`pipeline/blender/sal/body.json` was NOT changed (collar awaiting manager ruling); `pipeline/blender/sal/sal.json` was
never touched; `git status --short references/approved` is empty before every commit.

### S9.A JOB 1: THE DRAW, way (ii) one sweep (M83; `036ce1d1`, unchanged at `c33875c1`)

Built to `engine_owner_ten`'s ruling (8:28 PM MT): old cards swept in ONE SWEEP after `put-the-deck-down`, from
`table` to `table` (way (ii)). Way (i) (`deck_hold` to `deck_hold`) was NOT built.

All 10 `sal.trial.draw.*` rows (MEASURED on `out/work/sal/record.seated.film.json`, 15 Hz):

| Row | Steps | Seconds | `cardLeaves` | `chain` start -> end | `leadSteps` |
| --- | --- | --- | --- | --- | --- |
| `sal.trial.draw.take-the-deck-up.1` | 12 | 0.800 | none | `table` -> `deck_hold` | 2 |
| `sal.trial.draw.one-card-to-you.1` | 7 | 0.467 | step 1 (`You`, `deal_to_player`) | `deck_hold` -> `deck_hold` | 0 |
| `sal.trial.draw.one-card-to-donnie.1` | 7 | 0.467 | step 1 (`Donnie`, `deal_to_left`) | `deck_hold` -> `deck_hold` | 0 |
| `sal.trial.draw.one-card-to-vince.1` | 7 | 0.467 | step 1 (`Vince`, `deal_to_right`) | `deck_hold` -> `deck_hold` | 0 |
| `sal.trial.draw.one-card-to-sal.1` | 7 | 0.467 | step 1 (`Sal`, `deal_to_self`) | `deck_hold` -> `deck_hold` | 0 |
| `sal.trial.draw.put-the-deck-down.1` | 12 | 0.800 | none (also for Sal 0-draw) | `deck_hold` -> `table` | 0 |
| `sal.trial.draw.sweep-donnie.1` | 15 | 1.000 | none | `table` -> `table` | 0 |
| `sal.trial.draw.sweep-you.1` | 15 | 1.000 | none | `table` -> `table` | 0 |
| `sal.trial.draw.sweep-vince.1` | 15 | 1.000 | none | `table` -> `table` | 0 |
| `sal.trial.draw.sweep-sal.1` | 15 | 1.000 | none | `table` -> `table` | 0 |

- Arithmetic chain seconds (MEASURED piece lengths): 1 card = 1.267 s with take-up (0.467 s after); 2 cards = 1.733 s
  (0.933 s after); 3 cards = 2.200 s (1.400 s after); Sal put-down + 1..4 sweeps = 1.800 / 2.800 / 3.800 / 4.800 s
  (0.800 s put-down only if 0 sweeps).
- MEASURED checks: 0 across every Count on all 10 rows; 0 cloth points in head across all 112 draw-piece steps
  (`neck_steps.sh`).
- Notified `/root/sal_scene_six` and `/root/engine_owner_eleven` (STATED by `engine_owner_eleven`: `drawPieces` is live
  on `agent/core` at `46ea8afe`, ready for `sal_scene_six` to emit `ROW_SECONDS.drawPieces`).

### S9.B JOB 2: COLLAR CHECK, TRIALS, AND BLIND SHEET (NOT merged into `body.json`)

2a. Brown strip ray check on `acd76e7a` (MEASURED, `neck_gap.py` at rest and `y+32`):
- On picture left (his right) between jacket outer `J` and shirt leaf/band `L`/`B`, the strip is inside of jacket `j`
  (up to 5 mm / 103 eye rays at rest; 6 mm / 150 eye rays at `y+32`) plus shaded jacket facing `F` (up to 10 mm / 146
  eye rays at rest; 10 mm / 180 eye rays at `y+32`), plus inside of shirt band `b` at `y+32` (up to 9 mm / 180 eye rays).

2b. Trial comparison table (MEASURED on `out/t/meas_*`; all builds 0/0 `inHead` at rest; worst-to-best on rest behind rays):

| Build | rest behind E/F (facing / jktIn) | y+32 behind E/F | rim gap L/R/max mm | y+32 inHead jkt(mm)/sh(mm) | ym32 inHead jkt(mm)/sh(mm) | d+31 inHead jkt(mm)/sh(mm) | u-16.5 inHead jkt(mm)/sh(mm) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `before` (`89c94de7` pre-mend) | 1391/1323 (1129/950, 262/371) | 1251/1002 | 12.4/12.0/14.0 | 65(19.9)/314(13.6) | 63(18.9)/315(14.9) | 146(17.4)/1030(25.3) | 36(7.6)/143(12.8) |
| `Ta` (`leanToShirt` out) | 1033/1022 (771/649, 262/371) | 1064/844 | 9.4/9.2/12.0 | 65(19.9)/320(13.6) | 63(18.9)/321(14.9) | 146(17.4)/1008(25.3) | 36(7.6)/143(12.8) |
| `mend` (`acd76e7a`, current tip) | 495/364 (292/166, 203/196) | 510/374 | 9.4/9.2/12.0 | 113(22.8)/330(13.6) | 112(21.6)/330(14.9) | 218(17.4)/1022(25.3) | 46(7.5)/151(12.8) |
| `Tb50` (rim 50% `neck`) | 495/364 (292/166, 203/196) | 343/281 | 9.4/9.2/12.0 | 94(17.3)/330(13.6) | 95(16.8)/330(14.9) | 179(17.4)/1022(25.3) | 26(3.8)/151(12.8) |
| `Tb100` (rim 100% `neck`) | 495/364 (292/166, 203/196) | 360/302 | 9.4/9.2/12.0 | 78(11.3)/330(13.6) | 78(11.5)/330(14.9) | 157(17.4)/1022(25.3) | 0(0.0)/151(12.8) |

2c. Lettered sheet (`out/t/collar_sheet.jpg` 1568x1530, full PNG `out/t/collar_sheet.png`, key kept apart at
`out/t/collar_sheet.key.txt`: `A=Ta`, `B=Tb100`, `C=before`, `D=mend`, `P=out/work/sal/ref/P1.png` neck crop):
- STATED by `/root` (10:09 PM MT): blind reviewer `r40` ranked `1. D (ship verdict)`, `2. A`, `3. C`, `4. B` (cream
  strips burst through shoulders on `d+31`, matching our own visual check). Key sent to `/root` at 10:10 PM MT for
  manager ruling. No collar change landed in `body.json`.

2d. Words-and-numbers note (NOT built) for the 3 things `r37` named in P and in neither build:
1. Open V of neck skin down to tie knot: lower front-center `shirt.collar.band` cut by ~12–18 mm over +/-15 deg and
   extend neck skin mesh down to meet knot top.
2. Continuous cream shirt band above jacket collar round side to front: raise `shirt.collar.band` rim ~6–10 mm along
   +/-35..+/-110 deg and tuck jacket collar rim ~3–5 mm lower/closer behind it.
3. Large rolled shirt collar leaves wholly over jacket lapels: lengthen and roll both leaf panels ~15–22 mm forward/down
   in front of lapel plane (+Y/-Z) so they overlap lapel outer surface without lapel corners intruding.

### S9.C JOB 3: 4 FIXES LANDED (`c33875c1`) AND WHAT REMAINS OPEN

Landed in `pipeline/blender/sal/actions.json` at `c33875c1` (all counts 0 across 143 rows):
1. A2 (`sal.answer.use.clippers.newhair.sal.1`): separated `ans_hair_cover` from `act_hands_to_head` (`use.tonic.grow`)
   with asymmetric duck-and-shield flinch (`lean 14, side 8, shrug [14,14]`, left hand defensive ward, right hand
   shielding crown).
2. A7 (`sal.action.shuffle.1`): aligned `shuf_hold`/`shuf_lift` right hand direction with forearm (`[0.88, -0.42, 0.15]`
   / `[0.85, -0.45, 0.10]`, `grip: "cup"`). MEASURED right wrist bend on steps 15–46 dropped from `18.4–36.2 deg` to
   `2.6–8.8 deg`; `hand L in hand R` and `hand R in hand L` dropped from `0.0006/0.0008 m` to `0.0000/0.0000 m`.
3. A9 (`sal.action.push-a-bet.1`): lowered `bet_release` (`off [-0.1, 0.22, 0.045], grip "rest"`) and shortened hold
   from 5 to 2 steps (`sal.action.push-a-bet.1` now 36 steps / 2.400 s, was 39 steps).
4. A.5 (`sal.action.call-the-ante.1`): lowered `ante_pat_down` (`z=0.79`) and `ante_pat_up` (`z=0.845`) at `y=-0.59,
   lean=20`, dropping right-hand height over table by 40–45 mm (MEASURED: step 5 `139.2 -> 99.2 mm`, step 8
   `152.6 -> 107.6 mm`, 0 table poke, 0 reach short).

Current built files (`c33875c1`, MEASURED deterministic double build):
- `out/work/sal/sal-body.film.glb`: `e58446f0b01b8927eedcce084937c7da93a3f82cbff223ea4644fb2245104146` (143 animations, 5,863 samplers, 0 not STEP)
- `out/work/sal/record.seated.film.json`: `aefec31a1ac123b6ce53195f0f031b92a5fdd7e6cc390157db3de8c0620aab19`
- `out/work/sal/sal-body.rough.glb`: `9bde20af1c6de5ede0587f83b36377a86471b49bad4d51c283d1f9396d39e1ad`
- `out/work/sal/record.seated.rough.json`: `96b5379aa7f3c8dd4c54c66cfaa0feb14b06e47b78e8a2d582b34952dc5be8fe`
- MEASURED Counts across all 143 performances: 0 layer faults; 0 table pokes >= 2 mm; 0 reach short; 0 sleeve-out wrist
  shifts (max 0.0000 m); 0 hand/lower-sleeve in trunk; 0 in thigh; 0 hand in head; 0.0000 m hand-in-hand.

Still open for the next builder:
- Apply manager's collar ruling once issued (currently `body.json` holds `D = mend`, which `r40` ranked #1 ship).
- Remaining S8.C items: A2 remaining pairs (`call`/`raise`/`pushed-bet` rows, `fold`), A7 left cuff check, A8 (`laugh.1`
  / `D2.10` / `C6.02`), B measures (A.4 point 5), remaining A.5 BODY points, and rough record's 10 rows with 1 coarse
  waistcoat vertex (`[0.151, -0.121, 1.102]`, 3.0–3.1 mm `through` on rough only; 0 on film).

### S9.D Whole `npx vitest run` (alone) and build checks

- `npx tsc --noEmit`: pass (0 errors).
- `npx vitest run tests/blender.sal.test.ts`: 17/17 pass (447 ms).
- Whole `npx vitest run` alone on `c33875c1` (10:02:27 to 10:17:19 PM MT, 890.61 s, nothing else running):
  - MEASURED: **177 files: 174 passed, 3 failed. 1,904 tests: 1,899 passed, 3 failed, 2 skipped.**
  - The 3 failing tests (all known scene pinned-table tests on `main`, none in `pipeline/blender/sal/`, none skipped or
    re-pinned):
    1. `tests/scene.sal.joined.test.ts` (cigar at `moveOwnThing`: `expected 0 to be greater than 0`)
    2. `tests/scene.sal.places.test.ts` (`eyes[2] of src/scenes/sal/built/places.json is -0.659, the files give -0.6604: run npm run sal:places`)
    3. `tests/scene.sal.played.test.ts` (`sal.action.idle-at-the-table.4: expected [] to have a length of 1`)

---

## S8. Today, by sal_body_eight (the eighth builder), Dec 2, 2026, 6:24 PM MT on.

Written 7:27 to 7:59 PM MT. ITS TOP IS S8.A TO S8.D, in the order the lead asked at 7:34 PM MT (the collar before
and after; the draw; job 3; the commands and the whole run). S8.0 to S8.9 under them are the detail. Where this section and an older one differ, this one holds. Labels: MEASURED (I ran it and
read the number), STATED (a file or a person says so), UNKNOWN, SEEN (looked at, not judged), READ (a file says it; not
run). Nothing here says a body, a pose or a picture is good or finished.

Commits of mine on `agent/blender-sal`, oldest first: 0fe953e9 (the record holds no time), 89c94de7 (the collar),
acd76e7a (the draw's three trial rows), ada7ab11 (the merge of main's 8f7245d7, join 32, at 7:37 PM MT; it changed no
file under `pipeline/blender`), and the commit that holds this file with three measuring tools (`neck_turns.sh`,
`neck_turns_sum.py`, `neck_steps.sh`; no build moves with it). Main stood at 7c7f3f10 at every fetch before 7:34 PM;
the branch held it already.

### S8.A THE COLLAR, before and after, the worse numbers first (the lead, 7:34 PM MT: NOT RULED; a fresh reviewer reads the neck sheet by its letters first; the scene pushes no table of acd76e7a until then)

Before = 9227e7e8 (the seventh's). After = 89c94de7 (mine; the same body files on acd76e7a and on the merged tip).
All MEASURED by me on both builds unless marked. Rays are 1 mm by 1 mm, home pose, eye / front.

| What | Before | After | |
| --- | --- | --- | --- |
| Jacket points in the head, live turn yaw 32 left / right | 65 / 63 | 113 / 112 | WORSE |
| Jacket points in the head, chin down 28 / 31 | 133 / 146 | 190 / 218 | WORSE |
| Jacket points in the head, chin up 16 | 36 | 44 | WORSE |
| The yaw at which the jacket's count first leaves 0 (by 2 degrees) | 10 | 8 | WORSE |
| Shirt points in the head, yaw 20 / 32 / 60 left | 121 / 314 / 591 | 127 / 330 / 609 | WORSE |
| Cloth seen through the skin from the eye, yaw 6 left (shirt rays) | 2 | 5 | WORSE |
| Rays on the leaves | 193 / 260 | 551 / 595 | MORE (the leaf runs to 72 degrees, was 56) |
| Cream between jowl and jacket on the eye's still, widest, `neck_read.py` C | 104 px (0.342 W) | 118 px (0.388 W) | WIDER |
| The same, mean | 36.7 px (0.121 W) | 57.1 px (0.188 W) | WIDER |
| The same on the front still, widest (W moved 177 > 157) | 68 px (0.384 W) | 72 px (0.459 W) | WIDER |
| Film points / triangles | 16,160 / 31,456 | 16,400 / 31,936 | MORE |
| Shirt points in the head, chin down 8 / 16 / 31 | 220 / 576 / 1030 | 214 / 560 / 1022 | fewer |
| Skin seen outside the shirt from the eye, chin down 16 / 28 / 31 | 10 / 316 / 400 | 9 / 320 / 408 | 1 fewer, 4 more, 8 more |
| Gap all round, least, mm (at degrees) | 3.1 (-20) | 3.1 (-20) | the same |
| Shirt to skin at home, least, mm | 2.3 | 2.3 | the same |
| Rays behind, from his right and from his left | 0 | 0 | the same |
| Cloth points in the head at every step of every row | 0 at 5,059 steps (STATED, S7.1) | 0 at 5,085 steps | the same |
| Least shirt to skin at any step, mm | 1.6 (STATED, S7.1) | 1.6 (the cuff, S8.4) | the same |
| Rays on the facing | 1129 / 950 | 292 / 166 | fewer; NOT 0 |
| Rays on the inside of the jacket | 262 / 371 | 203 / 196 | fewer; NOT 0 |
| Rays to all that lies behind (facing + inside of jacket + inside of band) | 1391 / 1323 | 495 / 364 | fewer; NOT 0 |
| Gap all round, widest, mm (at degrees) | 14.0 (-70) | 12.0 (-70) | narrower |
| Places of 36 (by 10 degrees) where the gap is wider / narrower | | 0 / 6 | |
| Dark between jowl and jacket, widest, front still / eye still, `neck_read.py` D | 30 px / 22 px | 9 px / 21 px | less |

NOT MET: the rays behind are not 0. Where the 292 on the facing land from the eye (MEASURED, `whereTheyLand`, degrees
round the neck, -90 his front): -160: 112, -150: 32, -30: 110, -40: 33, four other bins 5 together. That is 60 to 70
degrees from his front on each side. The 203 on the inside of the jacket: -150: 42, -140: 60, -50: 60, -40: 40 (40 to
50 degrees from his front, ahead of where the lean begins at 45).

THE ONE SENTENCE, what would bring the jacket's points in the head at the live turns back down: of what was MEASURED,
only taking `jacket.collar.leanToShirt` out of `body.json` does it (MEASURED 7:58 PM MT on the trial with the leaf to 72 and no lean: 65 at yaw 32 left, 146 at chin down 31, 36 at chin up 16, the numbers of before), and it puts the rays on the facing back to
640 / 542 (the trial with the leaf to 72 only, S8.2).
THE TRIALS, MEASURED (jacket points in the head; rays on the facing at home). The first four rows do NOT bring them
down; the first three were read at 7:40 PM MT:

| `leanToShirt` | Yaw 32 left | Chin down 31 | Chin up 16 | Facing, eye / front |
| --- | --- | --- | --- | --- |
| `gapM` 0.002, from 45 to 75 degrees (pushed) | 113 | 218 | 44 | 292 / 166 |
| `gapM` 0.006 | 110 | 218 | 44 | 324 / 228 |
| `gapM` 0.010 | 109 | 213 | 44 | 386 / 298 |
| `gapM` 0.002, from 55 to 85 degrees, the leaf not closing (MEASURED 7:58 PM) | 110 | 209 | 44 | 343 / 222 |
| no `leanToShirt`, the leaf to 72, not closing (MEASURED 7:58 PM) | 65 | 146 | 36 | 640 / 542 |

NOT TRIED: the collar's rim weighted partly to the bone `neck` (way 1a of S8.3). By how much it would bring them down:
UNKNOWN. Four more trial files stand unbuilt in my notes (the lean from 35 to 65, 25 to 55, 30 to 75 and 15 to 45
degrees): the next builder writes them as copies of `body.json` with those two numbers; each is 30 s to build and read.

### S8.B THE DRAW, way B, a TRIAL (M83; acd76e7a): the rows, and what the scene must do to play them

MEASURED on the film record (15 steps a second):

| Row | Steps | Seconds | The card leaves | Starts in / ends in | `lead` |
| --- | --- | --- | --- | --- | --- |
| `sal.trial.draw.take-the-deck-up.1` | 12 | 0.800 | none | `table` (2 steps) / `deck_hold` (held 1) | 2 |
| `sal.trial.draw.one-card-to-you.1` | 7 | 0.467 | step 1 of the row, to You | `deck_hold` (0 steps) / `deck_hold` (held 2) | 0 |
| `sal.trial.draw.one-card-to-donnie.1` | 7 | 0.467 | step 1 of the row, to Donnie | the same | 0 |

Every count 0 on the three. BY ARITHMETIC, not played in any scene: the player's first card leaves 0.867, 1.333,
1.800, 2.267 s after the chain's start, behind 0, 1, 2, 3 cards to Donnie (M83's mark is 2.5 s; the engine's wait
before the row comes on top and is UNKNOWN to me). The built whole-draw rows .1, .2, .3 are not touched.

WHAT THE SCENE MUST DO (all STATED by the scene's owner at 6:34, 7:11 and 7:14 PM MT, or READ in the record; nothing
of it is built on the scene's side, and nothing in the body's folder waits on it):
1. Pick the pieces by name. Today `played.ts` line 108 picks one row by name and variant, a whole draw; the three
   trial rows have ids of their own so that nothing picks one as a whole draw. A chain needs new code there.
2. Play them end to start with NO blend: step 0 of a row right after the last step of the row before. The join costs
   no step: a "one card" row has `lead` 0 and starts in `deck_hold`, where the row before ends.
3. Read from each row of the record: `chain.piece`, `chain.to` (the seat: `You`, `Donnie`, the names `cardLeaves[].to` holds), `chain.startPose`,
   `chain.endPose`, `chain.leadSteps`, `steps`, `cardLeaves`. The scene's tool reads today `laughBeat` and a row's
   `name, what, steps, held, cigar, shows`; it does NOT read `cardLeaves`. `npm run sal:played` is to write
   `drawnByPlace` into `seconds.json` from `cardLeaves` (the scene's owner's job, not begun).
4. One draw = `take-the-deck-up` once, then one "one card" row for each card in the order of the seats, then "put
   the deck down". NOT MADE: "put the deck down", "take the old cards of <place>", one card to Vince, one card to
   Sal. Until "put the deck down" stands a chain ends in `deck_hold` and not at home: NOTHING MAY FOLLOW IT in a
   night, so no chain can be played in a scene yet.
5. `tests/scene.sal.played.test.ts`, `tests/scene.sal.places.test.ts` and `tests/scene.sal.joined.test.ts` fail today
   (S8.D): the scene's tables are of the body file before 89c94de7. They are the scene's to build again, after the
   collar is ruled (the lead, 7:34 PM MT).

### S8.C JOB 3, in its order. NOTHING OF IT IS BEGUN

Not one row of `actions.json` and not one pose was changed for job 3. In the order of A.4 and A.5 (read there):
1. A2: the rows that show one move to the reviewers though their step lists differ (use.clippers.newhair /
   use.tonic.grow; use.ball.head / use.clippers.sides; the call, raise and pushed-bet rows; fold). NOT BEGUN.
2. A7: shuffle 1, the right wrist at steps 15 to 46 (MEASURED by the fifth: 31 to 35 degrees); the left cuff: not
   measured. NOT BEGUN.
3. A9: push-a-bet 1, the hand held in the air and the thumb at step 17. NOT BEGUN.
4. B: measure first (the list of A.4 point 5). NOT BEGUN.
5. A.5's BODY points: the money's hand; call-the-ante 1's pat (122.5 mm over the table at step 5, 72.5 mm at step 8,
   MEASURED by the seventh); the rest in A.5's order. NOT BEGUN.
Also open, not job 3: the rough record's 8 rows with 1 waistcoat point through the jacket (S8.0), not looked into;
the turn's two ways, for the manager (S8.3); no reviewer has read the sheet.

### S8.D Every command I ran, with its minutes (MEASURED on this machine, 4 cores, 7 GB), and the whole run

- `bash pipeline/blender/install.sh`: 403 from download.blender.org; the mirror `mirror.ocf.berkeley.edu` gave the
  same archive. Minutes not kept.
- `bash pipeline/blender/sal/make_body.sh`: 14 min 54 s (6:26:25 to 6:41:19 PM, trials beside it); 19 min 26 s
  (7:00:40 to 7:20:06 PM, the every-step run beside it). `make_body.sh quick`: 5 to 6 min.
- One trial of the collar (a copy of `body.json`; `.tools/blender/blender --background --factory-startup --python
  pipeline/blender/sal/build_body.py -- config/showcase.json <copy> out/t/<name> --pose=seated --level=film --export
  --actions=pipeline/blender/sal/actions.json --only=sal.action.lean-back`): 11 to 14 s. Then `neck_gap.py --
  <glb> out/work/look/ict_facekit/sal-head.film.glb <out.json> sal.action.lean-back.1:0 record=<record> inner inhead
  between widths map=<map.json>`: 15 to 20 s. With `--stills --neckStills=<dir>
  --neckTurn="32,0;-32,0;0,31;0,-16.5"`: 2 min 9 s to 2 min 44 s.
- The same build with no `--only` (all 136 rows, film, no pictures): 3 min 18 s. Run again at 7:38 PM on the merged tip
  ada7ab11 with two trials beside it (minutes not kept; under 3 min): the film file's sha256 the same, 45bf5d0f...;
  the record differs in its `export.file` line only, the folder I built into. Rough: 1 min 15 s. Only the draw's six
  rows (`--only=sal.trial,sal.action.deal-the-draw`): 15 s.
- `bash pipeline/blender/sal/neck_steps.sh` (new; every step of every row, four runs side by side): 8 min 3 s for
  5,085 steps with the full build beside it (run then from my scratch copy of it). The file as committed, run once at
  7:41 PM on the three trial rows (`neck_steps.sh out/work/sal /tmp/ns sal.trial`): 9 s, 26 steps, 0 points.
  The file as committed has NOT been run on all rows.
- `bash pipeline/blender/sal/neck_turns.sh <folder> <out>` (new; 46 live turns, `inner inhead seen`, and the table of
  `neck_turns_sum.py`): 55 s (7:41 PM, the file as committed, on the pushed build; its numbers the same as the
  table of S8.3). One turn: 3 s.
- `python3 pipeline/blender/sal/neck_read.py <picture> p1|built <box> <chin row> [out.png]`: under 1 s.
- `python3 pipeline/blender/sal/neck_sheet.py out/t/base/neck out/t/c4s/neck out/work/sal/ref/P1.png
  out/t/sheets/neck-close.png`: 4 s.
- `git fetch origin` then `git merge --no-ff -m "Merge main 8f7245d7 (join 32) into agent/blender-sal" -m
  "Co-authored-by: Perplexity <noreply@perplexity.ai>" origin/main`: under 10 s, no conflict (ada7ab11).
- `npx tsc --noEmit`: about 20 s, no output. `npx vitest run tests/blender.sal.test.ts`: under 1 s, 17 of 17.
- THE WHOLE `npx vitest run`, alone, twice:
  - RUN 2, of the MERGED tip ada7ab11 (main's 8f7245d7 in it), with this file, `README.md` and the three new tools
    in the tree and not yet committed, nothing else running: 7:42:24 to 7:58:06 PM MT, 941 s. MEASURED: 177 files:
    174 pass, 3 fail. 1,904 tests: 1,899 pass, 3 fail, 2 skipped. The three that fail, none in my folder, all the
    scene's tables against the body file of 89c94de7 (the scene pushes no table until the collar is ruled):
    `tests/scene.sal.played.test.ts` ("sal.action.idle-at-the-table.4: expected [] to have a length of 1");
    `tests/scene.sal.places.test.ts` ("eyes[2] of src/scenes/sal/built/places.json is -0.659, the files give
    -0.6604: run npm run sal:places"); `tests/scene.sal.joined.test.ts` (the cigar at `moveOwnThing`: "expected 0 to
    be greater than 0").
  - RUN 1, of acd76e7a, BEFORE the merge, nothing else running: 7:25:04 to 7:37:06 PM MT, 722 s. MEASURED: 157
    files: 152 pass, 5 fail. 1,703 tests: 1,696 pass, 5 fail, 2 skipped. The same three, and
    `tests/pipeline-faces.test.ts` (row_moods.json) and `tests/sound.notebuy.test.ts` (the laugh's string), which
    pass on the merged tip.

### S8.0 What the files are now (MEASURED, full build 7:00:40 to 7:20:06 PM MT)

- sha256 film `45bf5d0f880d8609bea5c60375565bb3a42f0f1dcd37672daca0f00bb2cae5b1` (4,229,348 bytes); rough
  `2bc8347ad066203a25fe356f98ee8aa28db2a0a5fa6b3bd2e79d8d8879baf7c7` (3,406,556 bytes). Records: film
  `65ef155fcc58db8cec75371393e760fd539d859dab59b99883f6a2ec6e510de9`, rough
  `a9712e74d514df82cf9736592dcceb62b0c5ea32f666dd3538561f35bd7a60e4`. The film file AND its record built twice: the
  same (`out/work/sal/same.json` now holds `recordFirst` and `recordSecond` too).
- 136 rows (the 133 and three trial rows of the draw), 5,085 steps. Film: every count 0 (layer points, through points,
  table points, reach short, wrist moved, hand in trunk, lower sleeve in trunk, thigh); `touchTried` 6 of 6,
  `handInHeadTried` 3 of 3. The 133 old rows: `moveSha` and `steps` the same as before (MEASURED, all 133).
- Film 16,400 points, 31,936 triangles (were 16,160 and 31,456: the jacket's collar has 240 points more); rough 5,873
  and 11,184. 51 bones, 10 meshes, 8 material slots: as before. No node new or renamed.
- FOUND, NOT MINE, NOT MENDED: the ROUGH record has 8 rows with 1 point of `sal_waistcoat` through `sal_jacket`
  (3.0 to 3.1 mm; the point at rest x 0.151, y -0.121, z 1.102, at the chest): `sal.action.pull-in-the-pot.1` and `.3`,
  `sal.action.match-the-keys.1`, `sal.action.push-the-pot.1` and `.3`, `sal.act.E5.04.1`,
  `sal.answer.use.firecrackers.single.sal.1`, `sal.answer.use.extinguisher.blast.sal.1`. The same 8 on 0fe953e9
  (MEASURED in a worktree of it). The Counts line of `RESULTS.md` reads the film record only.
- A.6.1 (`RESULTS.md` section 3b): no line of the section differs from 0fe953e9's (MEASURED by diff).
- `npx vitest run tests/blender.sal.test.ts`: 17 of 17 (15 + the record's test + the chain's test).

### S8.1 The record is the same from the same source (job 0; 0fe953e9)

The record held a top-level `seconds` (the build's own run time), so two builds of one source gave two sha256.
`build_body.py` no longer writes it into the file (it still prints it on the `RECORD` line); `make_body.sh` `same()`
keeps the record's two sha256 beside the file's; one test (`the record is the same from the same source`). MEASURED:
the film record built twice, the same; the two glb did not move with this commit.

### S8.2 THE COLLAR (S7.1; 89c94de7). What a ray on the facing is, what was built, what is NOT met

WHAT IT IS, on the picture (MEASURED, `neck_read.py`, new numbers C and D: the cream and the dark between the neck's
last skin pixel and the jacket, row by row from the rim down 0.45 W; picture left = his right, front view):

| Picture | W px | C widest px (share of W) | C mean px (share) | D widest px, rows |
| --- | --- | --- | --- | --- |
| P1's copy (box 380,412,650,560; chin row 464) | 152 | 57 (0.375) | 21.1 (0.139) | 20, 47 |
| 9227e7e8, front still (box 130,240,510,436; chin 318) | 177 | 68 (0.384) | 29.2 (0.165) | 30, 54 |
| 89c94de7, front still | 157 | 72 (0.459) | 20.9 (0.133) | 9, 38 |
| 9227e7e8, eye still (box 60,236,580,436; chin 330) | 304 | 104 (0.342) | 36.7 (0.121) | 22, 61 |
| 89c94de7, eye still | 304 | 118 (0.388) | 57.1 (0.188) | 21, 29 |

P1 picture right: C 58 px (0.382 W), mean 26.3, D 2. Built picture right: UNKNOWN by this rule (the cigar's side; the
rule lands on the leaf). The rule's W moves with the picture (177, 157), so the shares are rough. READ OF IT: P1 has
cream between jowl and lapel (0.38 W at its widest): the shirt collar's leaf. On 9227e7e8 the facing's rays from the
eye were of two kinds: that cream ramp at 50 to 70 degrees from his front (710 of 1129), and at each side a level
cream floor seen over the jacket's shoulder with the jacket's dark inside round it (419). P1 has no like of the
second: on its three views the jacket's collar lies against the shirt's (SEEN).

WHY (MEASURED on the code and the record): at his sides the band stands 82 to 89 mm from the neck's axis; the rim of
the jacket's collar followed the trunk at 113 to 120 mm (the trunk's profile is 0.25 m wide at z 1.18 and 0.108 at
1.235). The facing was a level floor 25 to 33 mm wide between them, 10 mm under the jacket's rim; at home he leans 10
degrees forward and the eye looks into that ring through its open front.

WHAT IS BUILT, three numbers of `body.json`:
- `jacket.collar.leanToShirt` {aboveZ 1.220, gapM 0.002, fromDeg 45, fullDeg 75}: above z 1.220 (the jacket shell's
  top is 1.218) the jacket's collar leans in to the band, to 2 mm off it at the rim, growing from 45 to 75 degrees
  from his front (`jacket_collar()` and `jcollar_pt()` in `build_body.py`; the facing's outer edge follows it).
- `shirt.leaf.outerDeg` 56 > 72: the leaf's fold runs further round.
- `shirt.leaf.closeFromDeg` 56: from there to 72 the leaf's top edge comes in to the band (0.5 mm off it) and 1 mm
  under the band's rim.
`shirt.collarClearFrontM` 0.014 kept. Without the two new keys the film file is byte for byte the old one (MEASURED).

THE TRIALS, one change at a time (MEASURED, `neck_gap.py ... sal.action.lean-back.1:0 record=... inner inhead between`;
rays from the eye / from the front; all with 0 cloth points in the head and 2.3 mm shirt to skin at home):

| Build | On the facing | Inside of the jacket | The leaves | Gap widest / least mm | Places wider than 9227e7e8 |
| --- | --- | --- | --- | --- | --- |
| 0416297b (the seventh's table) | 647 / 710 | 313 / 391 | | | |
| 9227e7e8 | 1129 / 950 | 262 / 371 | 193 / 260 | 14.0 / 3.1 | |
| the leaf to 72 only | 640 / 542 | 262 / 371 | 682 / 688 | 12.0 / 3.2 | 2 |
| the lean only (from 55 to 85 degrees) | 832 / 630 | 212 / 221 | 193 / 260 | 14.0 / 3.1 | 0 |
| both (55 to 85) | 343 / 222 | 212 / 221 | 682 / 688 | 12.0 / 3.2 | 2 |
| both, the lean from 45 to 75 ("c3") | 165 / 71 | 203 / 196 | 678 / 670 | 12.0 / 3.2 | 2 |
| c3 + the leaf closing on the band = 89c94de7 | 292 / 166 | 203 / 196 | 551 / 595 | 12.0 / 3.1 | 0 |

Thrown away, with their numbers: the whole collar leaned from its foot (facing 805, inside of the jacket 677: the
shell's top edge came out bare, a black horn along each shoulder), and the same with the facing's floor raised (767,
672).

THE PULL-APART, both shown, not picked by taste: c3 has the fewest rays, and the rule's gap is WIDER at two places,
-170 degrees 3.8 > 11.1 mm and -20 degrees 3.1 > 10.4 mm. What the rule takes there is the highest shirt point of the
10 degrees: with the leaf run on to 72 that is the leaf's top edge (1 mm over the band's rim, 4.5 mm outside the
band; rim over the old top 27.5 > 28.5 mm), not the band, which did not move. The lead's rule is "no wider than the
seventh's by 10 degrees", so 89c94de7 is the build with the leaf closing on the band: wider at 0 of 36 places,
narrower at 6 (12.0 > 4.9, 11.9 > 4.9, 14.0 > 11.8, 14.0 > 12.0, 12.4 > 5.1, 12.4 > 5.2), and 127 / 95 rays more on
the facing than c3. c3 is one key away: delete `closeFromDeg`.

MEASURED on 89c94de7 and the full build: from his right and his left 0 rays behind (as before; by the rule's
construction a side view cannot count one); inside of the band 0 / 2; 0 cloth points in the head at each of the
5,085 steps (shirt, tie, waistcoat, jacket); least shirt to skin at any step 1.6 mm (S8.4); widest gap at any step
12.0 mm.

WORSE, MEASURED: jacket points in the head at the live turns rose (S8.3); the leaves' rays rose 193 > 551 (eye) and
260 > 595 (front); by the picture's rule the cream between jowl and jacket is wider on the eye's still (table above).

NOT MET: "no ray ... passing between the jowl and the collar to anything behind" from the eye and the front. To what
lies behind (facing + inside of the jacket + inside of the band): eye 1391 > 495, front 1323 > 364. Not 0. The
inside-of-the-jacket rays left (203 / 196) land at 40 to 50 and 140 to 150 degrees: a thin line along the jacket's
front edge beside the leaf (SEEN on `map=`'s letters; which face it is: UNKNOWN). Where the facing's 292 from the eye
land by 10 degrees: S8.A.

THE SHEET: `out/t/sheets/neck-close.png`, `.jpg`, `.key.txt` (not tracked; sent to the lead at 6:58 and 7:24 PM MT).
Made by `neck_sheet.py` from `--neckStills` of two builds; codes only on it.

### S8.3 THE LIVE TURN: MEASURED, NOTHING BUILT (the lead, 7:01 PM MT: "Build nothing for either way")

What the faces' code can reach (READ on origin/agent/faces): `src/faces/body.ts` holds no limit; `src/faces/live.ts`
holds the look to `faces.live.headMaxDegrees` (yaw 60, up 20, down 28); the accents `nod`, `lift` and the listener's 4
degrees are added. The scene MEASURED 32.09 yaw, 31.00 down, 16.47 up over three nights.

MEASURED (home pose, `turn=<yaw>,<down>`, `inner inhead seen`; A = 9227e7e8, B = 89c94de7). Points in the head
shirt/jacket/tie/waistcoat; from the EYE, rays of 1 mm by 1 mm: skin seen outside the shirt, cloth seen inside the
head, cloth the head hides:

| Turn | A in head | B in head | A eye | B eye |
| --- | --- | --- | --- | --- |
| yaw 8 left | 0/0 | 0/3 | 0, 1, 0 | 0, 0, 2 |
| yaw 10 left | 0/3 | 0/9 | 0, 0, 22 | 0, 3, 51 |
| yaw 12 left | 18/6 | 18/18 | 0, 1, 122 | 0, 1, 159 |
| yaw 16 left | 58/12 | 58/30 | 0, 0, 385 | 0, 0, 410 |
| yaw 20 left | 121/24 | 127/53 | 0, 0, 725 | 0, 0, 749 |
| yaw 32 left | 314/65 | 330/113 | 0, 0, 1963 | 0, 0, 2022 |
| yaw 60 left | 591/155 | 609/246 | 60, 1, 3327 | 58, 3, 3234 |
| yaw 12 right | 24/6 | 24/15 | 0, 0, 129 | 0, 0, 167 |
| yaw 16 right | 72/12 | 72/30 | 0, 0, 398 | 0, 0, 424 |
| yaw 20 right | 132/24 | 141/53 | 0, 0, 694 | 0, 0, 734 |
| yaw 32 right | 315/63 | 330/112 | 4, 0, 1983 | 4, 0, 2029 |
| chin down 2 | 4/0 | 4/0 | 0, 0, 0 | 0, 0, 0 |
| chin down 4 | 34/0 | 34/0 | 0, 0, 0 | 0, 0, 0 |
| chin down 8 | 220/0 | 214/0 | 0, 0, 1641 | 0, 0, 1641 |
| chin down 16 | 576/12/49/0 | 560/12/49/0 | 10, 0, 3433 | 9, 0, 3426 |
| chin down 28 | 987/133/65/12 | 968/190/65/12 | 316, 0, 7231 | 320, 0, 7271 |
| chin down 31 | 1030/146/65/24 | 1022/218/65/24 | 400, 0, 8943 | 408, 0, 9000 |
| chin up 4 | 2/0 | 2/0 | 0, 0, 4 | 0, 0, 4 |
| chin up 8 | 38/3 | 38/3 | 0, 1, 936 | 0, 3, 936 |
| chin up 16 | 138/36 | 140/44 | 0, 0, 2288 | 0, 0, 2288 |

From the front at chin down 31: 585, 0, 9243 (A); 593, 0, 9295 (B). The whole sweep (46 turns each, eye and front):
`out/t/m/seen_table.txt` (not tracked).
- The count of points first leaves 0 (by 2 degrees): shirt at yaw 12, chin down 2, chin up 4 on both; jacket at yaw
  10 on A and 8 on B. One lone shirt point at yaw 2 (14.0 mm deep; none at 4 to 10) on both: UNKNOWN whether it is
  the inside rule's error.
- WHAT SHOWS: cloth seen through skin is 0 to 5 rays at every turn inside the three nights' reach (5 shirt rays at
  yaw 6 on B, 2 on A). What the eye meets is skin: the jowl stands over the collar and the cloth in the head lies
  behind it, hidden. Skin seen outside the shirt: 0 to chin down 12 and at every yaw to 32 (4 at 32 right), 9 at chin
  down 16, 320 at 28, 408 at 31 (B). In the headset's pixels: UNKNOWN (the rule counts rays 1 mm apart at the neck's
  middle plane).
- The still pair at the worst seen turn inside the reach, chin down 31: cells A7, A8, B7, B8 of the sheet. SEEN: no
  cream or purple inside the face's outline on either; the chin covers the collar's front.
- HISTORY: before the seventh's mend the same turns held 41 (yaw 32) and 599 (chin down 31) shirt points.

THE TWO WAYS, for the manager's ruling; NEITHER IS BUILT, neither is tried:
1. THE COLLAR FOLLOWS THE TURN.
   - (1a, the body's folder only) The collar's upper band, the leaf and the leaned part of the jacket's collar are
     weighted today `chest` 1.0. Weight the rim partly to the bone `neck`, which takes `faces.live.neckShare` (0.4) of
     the live turn. Moves: `pipeline/blender/sal/build_body.py` (the collar's weights), `body.json` (one share),
     `tests/blender.sal.test.ts` (the rim's weights), both files and both records' sha256 (the scene's owner). No
     file of the faces. The bone `head` still takes 0.6 of the turn through the collar. By how much the counts fall:
     UNKNOWN; and an action that bends the neck bone would then move the collar too (no action keys the neck today:
     `actions.json` rules.note).
   - (1b, a node the faces drive) A new bone under `chest` that carries the collar's rim; `src/faces/body.ts` (the
     faces' owner) finds it by name and turns it by a share of the live yaw and pitch; one config key for the share
     (`config/showcase.json`, the lead's; `src/core/required-keys.json`, the engine's); `src/faces/CONTRACT.md`;
     tests `tests/faces.*.test.ts` (the faces' owner) and `tests/blender.sal.test.ts` (the node, the weights); the
     scene's tests where they name nodes. The other men's bodies need the node, or the code must take its absence.
2. THE REACH IS HELD UNDER THE FIRST DEGREE. `faces.live.headMaxDegrees` in `config/showcase.json` (the lead's file)
   from yaw 60, up 20, down 28 to under yaw 12 (8 for the jacket on 89c94de7), up 4, down 2; `src/faces/live.ts`
   adds `nod`, `lift` and the listener's 4 degrees on top (the faces' owner), so their sum must be held too; the
   tests that pin those numbers (`tests/faces.config.test.ts` and the live layer's tests: the faces' owner). Cost,
   STATED by the numbers: the head would turn at most a fifth of the 32 degrees and a fifteenth of the 31 the three
   nights reached; the eyes would carry the look. It holds for every man unless the key is made per man.
What `seen` adds to the choice: the count of points in the head does not say what the player sees; by `seen` it is
skin over cloth at every turn inside the reach.

### S8.4 The two steps where the shirt stands 1.6 mm from the skin (S7.1): NOT THE COLLAR, no mend

MEASURED (`neck_gap.py` now prints `shirtToHeadSkinLeastAt`: where the nearest shirt point stands): at step 9 of
`sal.act.G5.13.1` and of `sal.answer.use.tonic.grow.sal.1` the nearest point is #3276, 112.4 mm from the neck's axis
and 222 mm OVER the collar's old top: the shirt's cuff beside the top of his head, as both hands stand open there. At
steps 0, 8 and 10 the nearest point is the band's, 2.3 mm, at -9 degrees. The rim's gaps do not move at step 9; 0
hand points in the head.

### S8.5 THE DRAW, way B, A TRIAL (M83; acd76e7a). Three rows; NO OTHER ROW IS MADE until the lead has read the numbers

`actions.json`, after the third built draw (which is not touched, nor are .1 and .2):
- `sal.trial.draw.take-the-deck-up`: start `table`, beats [deck_pick, 2, 3], [deck_hold, 2, 1], chain {piece "take
  the deck up"}.
- `sal.trial.draw.one-card-to-you` and `sal.trial.draw.one-card-to-donnie`: start `deck_hold`, `lead` 0, beats
  [deal_to_player or deal_to_left, 0, 3], [deck_hold, 0, 2], chain {piece "one card", to "You" or "Donnie"}.
`actions.py`: a row's `lead` (how many steps of its start pose it draws first; default `rules.leadSteps`, 2) and
`chain`; the record's row carries `chain` {piece, to, startPose, endPose, leadSteps}. The ids are their own so that
nothing picks a piece as a whole draw (the scene picks by name and variant: `played.ts` line 108, STATED by the
scene's owner, who also STATED: two rows chain with no blend; the join costs no step when the second row's step 0 is
the pose after the first's last).

MEASURED on the film record:

| Row | Steps | Seconds | The card leaves | Starts / ends |
| --- | --- | --- | --- | --- |
| `sal.trial.draw.take-the-deck-up.1` | 12 | 0.800 | none | `table` (2 steps) / `deck_hold` (held 1) |
| `sal.trial.draw.one-card-to-you.1` | 7 | 0.467 | step 1 of the row, to You | `deck_hold` (0 steps) / `deck_hold` (held 2) |
| `sal.trial.draw.one-card-to-donnie.1` | 7 | 0.467 | step 1 of the row, to Donnie | the same |

Every count of the Counts line 0 on the three; hand in the head 0; hand over the face 0.0.
BY ARITHMETIC (not played in a scene): the player's first card leaves at chain step 12 + 7 k + 1 after k cards to
Donnie: 0.867, 1.333, 1.800, 2.267 s for k = 0 to 3. The first card of all: 0.867 s (the built row .1: 1.000 s).
With 8 steps a card (`deck_hold` held 3, as the built rows hold it between men): 0.867, 1.400, 1.933, 2.467 s. The
engine's wait from the press to the row's start comes on top (UNKNOWN to me: `src/capture/testing/drawwait.ts` on
`agent/core`): at 7 steps it may be 0.233 s at most for the player's card behind three of Donnie's to keep 2.5 s.
GIVEN UP: at 7 steps, one held step of the deck hand between men; in the take-up, `deck_hold` held 1 step before the
first flick, not 3.
DIFFERENT FROM THE LEAD'S WORDS: the take-up begins in `table`, not `deck_hold` (the deck lies on the felt).
NOT MADE: "take the old cards of <place>", "put the deck down", one card to Vince and to Sal. A chain of today's
pieces ends in `deck_hold`, not at home: nothing may follow it in a night. The scene's next owner writes
`drawnByPlace` into `seconds.json` from `cardLeaves` (`npm run sal:played`; STATED 7:11 PM MT) once the rows stand.

### S8.6 NOT done. The next builder's list, in order

1. The collar's rays are not 0 (S8.A, S8.2, NOT MET), and the collar is NOT RULED: a fresh reviewer reads the neck
   sheet first (the lead, 7:34 PM MT). Find which face the jacket's 203 are. The turn waits for the manager's ruling
   (S8.3).
2. The draw: the lead's word on the three rows' numbers, then the other pieces (S8.5).
3. Job 3 (S8.C): A.4 in its order: A2, A7 (shuffle 1's right wrist), A9, B (measure first). NOT BEGUN by me.
4. A.5's BODY points (the money's hand; call-the-ante 1's pat: 122.5 mm over the table at step 5, 72.5 mm at step
   8). NOT BEGUN.
5. The rough file's 8 through points (S8.0). Not looked into.
6. No reviewer has seen the sheet. I did not judge it.

### S8.7 and S8.8 Every command with its minutes, and the whole run: they stand in S8.D, at the top

### S8.9 Rules I kept, and what I got wrong

- `sal.json` not written. `references/approved/` not opened for writing; `git status --short references/approved`
  printed nothing before each commit. No paid service, no credential. Merge only, never a rebase, never a force: main was
  in the branch at every fetch until 7:34 PM MT; then one merge, a command of its own (ada7ab11). No number of the kit or the config relaxed. One test changed: the count of
  rows that deal is 8 (was 6), because two trial rows deal one card each; no assertion taken away.
- WRONG: heartbeat 3 says "7:27 PM MT" in its first line; the clock read 7:24. I wrote the time before reading it.
- WRONG at first: I ran the every-step check on trial c3 for 6 minutes before the gap's table showed c3 breaks the
  lead's rule at two places; I stopped it at 3,084 of 5,059 steps (all 0 so far) and ran it whole on the pushed build.
- My trial scripts lived in /tmp and are not in the repo; S8.D says what each ran. Two of them are in the repo now
  as `neck_turns.sh` (with `neck_turns_sum.py`) and `neck_steps.sh`.

## S7. By sal_body_seven (the seventh builder), Dec 2, 2026, 4:26 PM MT on. Read S8 first

Written 5:44 PM MT; the every-step reading added at 5:51 PM MT. Where this section and a later one differ, this one holds. Labels: MEASURED (I ran it and read the
number), STATED (a file or a person says so), UNKNOWN, SEEN (looked at, not judged), READ (two files say it; not
run). Nothing here says a body, a pose or a picture is good or finished.

Commits of mine on `agent/blender-sal`, oldest first: 969245cc (the collar fitted to the head's skin, the pat's sink
without overshoot, `laughBeat` in both records, `neck_read.py`), 7e61b511 (the seats' names in `cardLeaves`), and the
commit that holds this file. Main stood at 7c7f3f10 at every fetch of mine; the branch held it already.

### S7.0 What the files are now (MEASURED, full build of 5:23 PM MT, quick build of 5:31 PM MT)

- sha256 film `8ae228428391c9f24ad9ad21b1b6dda074fe9360aaa07ec1dbe2db9822f06626`; rough
  `2d87237727c054c1325419ad26c85ba25cfb8b505137b49d9a471932f7c15113`. Film built twice: the same. Records: film
  `66196e5810a74384c3572f7725cf0d62870e09f85465a3f08d0a114c4fef81f9`, rough
  `7883ab25b7250065d8a6b8e2def2ce69d7f0007774b7f81b64234bf28670140f`.
- 133 rows. Every count 0: layer points, table points, through points, reach short, wrist moved, hand in trunk, lower
  sleeve in trunk, thigh, hand in head. Cloth in the head 0 at rest and at all 789 held steps (`neck_gap.py inhead`,
  on the trial of the same code; at home and at the pat's two held steps on the built file). `touchTried` 6 of 6,
  `handInHeadTried` 3 of 3.
- Triangles: film 31456 (was 30336), rough 10944 (was 10384): only `sal_shirt` changed (2256 points, 4488 triangles;
  was 1696, 3368). Share of the triangle budget 0.157 and 0.055.
- `tests/blender.sal.test.ts`: 15 of 15 (two new: `laughBeat` in both records; the seats' names). `npx tsc --noEmit`: clean.
- The record's shape: NEW top-level `laughBeat`; NEW `collar.fit`; `cardLeaves[].to` names mended (S7.3). Node names
  and the 8 material names: the same. The scene's owner was told in one message, 5:32 PM MT.
- A.6.1 (the lengths by one rule, `shares.py`, `RESULTS.md` section 3b): not touched; MEASURED: the diff of `RESULTS.md`
  from 0416297b holds no line of section 3b. No key of `rules` in `actions.json` moved.

### S7.1 THE GAP AT HIS NECK (the manager, Dec 2, 4:15 PM MT). What was built, what was measured, what is NOT met

THE READING OF P1's COPY (`neck_read.py`, the rule is written at its top; it judges nothing). Front view, neck's
width W 152 px: at both sides the shirt's rim stands 44 px (0.29 W) OVER the chin's lowest row; the dark band between
skin and rim is 0 to 1 px (0.04 W lower down); the jacket's collar stands within 0.1 W of the rim. SEEN on P1's side
and back views: a cream band over the jacket's collar, the skin lying on it (not ruled, by eye).

THE MEND (`body.json` `shirt.collarFit`, its note beside it; `build_body.py`, search `collarFit`):
- The head's skin is read by rays at build time (`read_head`, `SKIN`, `skin_r`). Away from the throat the band's
  INNER skin stands `clearM` (3 mm) outside the outermost skin at that angle and height; the band is 3 mm thick; his
  two sides are the same. The fit comes in from 25 to 45 degrees from the middle of his front. Before that the band is
  the old oval: `shirt.collarClearFrontM` 0.014 is NOT touched.
- The rim rises from 35 to 75 degrees from his front to `overJacketM` (6 mm) over the rim of the jacket's collar: 38.4
  mm over the old top at the sides and behind. ONE number for the rise.
- The facing between the two collars lies LEVEL from the band to the inside of the jacket's collar (it rose out and up
  before, and curled into sight). Its outer edge is weighted as the jacket's collar (`trunk_w`), its inner as the band.
  WHY: in my first two trials (the facing rising as before, up to the higher rim) 53 and 51 rows had shirt points
  through the jacket: the facing crossed the jacket's collar (found by a cut drawing). Level, with these weights: 0.
- The record: `collar.fit` (new) holds, by 10 degrees, the rim's rise and the band's radius, and the jacket rim's z.
- `build_body.py --stills --neckStills=<dir> [--neckTurn=<yaw>,<down>;...]` (new, no part of the full build): the
  neck close from the player's eye, the front, his right, his left; with `--neckTurn` also the head turned as the
  faces' code turns it live, from the eye and the front.
- `neck_gap.py` (new words, each rule at the file's top): `record=`, `inner`, `between`, `inhead`, `seen`, `turn=`.

MEASURED, before (0416297b) > after, at rest (rule `inner`: of the rim's points within 1 mm of the highest, the one
nearest the skin):
- Gap rim to skin: his left side 13.7 > 7.1 mm; right side 12.9 > 7.4; behind 13.0 > 3.2; widest all round 22.4 (40
  deg before each side) > 14.0 (70 deg before each side, where the old oval stands); least 3.9 > 3.1.
- By 10 degrees (0 his left, 90 behind, -90 his front): -180:12.9>7.4 -170:14.0>3.8 -160:14.2>4.8 -150:22.4>12.0
  -140:21.6>11.9 -130:18.0>9.2 -120:14.0>14.0 -110:7.8>7.9 -100:4.8>4.8 -90:3.9>3.9 -80:7.7>7.8 -70:14.0>14.0
  -60:17.5>9.4 -50:21.5>12.4 -40:22.4>12.4 -30:14.2>4.7 -20:14.0>3.1 -10:11.8>7.5 0:13.7>7.1 10:13.5>6.9 20:10.4>6.9
  30:8.0>6.7 40:9.2>6.7 50:10.9>3.3 60:11.6>4.1 70:13.5>3.7 80:13.7>3.4 90:13.0>3.2 100:13.3>3.5 110:11.6>4.1
  120:10.3>3.2 130:9.1>6.9 140:8.2>6.3 150:11.0>6.4 160:13.5>5.9 170:13.7>6.9.
- At all 789 held steps of the 133 rows: the same gaps as at rest (no row turns the head against the chest); cloth
  points in the head 0 (shirt, tie, waistcoat, jacket); the shirt 2.3 mm from the head's skin at the least (9.0
  before).
- EVERY STEP of the 133 rows, the 4270 between held steps too (5059 steps, on the built film file, 5:45 to 5:51 PM
  MT, `inner inhead`): cloth points in the head 0 at every step (shirt, tie, waistcoat, jacket). The gaps the tool
  prints are the same at every step: widest at his left (-60 to 20 degrees) 12.4 mm, at his right 12.0, least all
  round 3.1; widest all round 14.0 at 4088 steps and 12.4 at 971 (115 rows hold some of those; UNKNOWN why that one
  bin, at -70, is read at some steps and not at others: I did not look). Shirt to head skin at the least: 2.3 mm at
  5057 steps, 1.6 mm at two: `sal.act.G5.13.1` step 9 and `sal.answer.use.tonic.grow.sal.1` step 9 (both hands up
  round his head; step 9 is not a held step). It is over 0 and under the 3 mm of `clearM`: for the next owner to look at.
- Rays between skin and collar (word `between`; 1 mm apart, counted by the first thing they meet, within 40 mm outside
  the outermost skin of their row). From the player's eye: on the inside of the band 190 > 0; on the inside of the
  jacket 313 > 262; on the facing 647 > 1129. From the front: 70 > 2; 391 > 371; 710 > 950. From his right and his
  left: 0 > 0.
- `neck_read.py` on the neck-close front still (`neck.front.png`, box 130,240,510,436, the chin's row given as 318
  of 440, read by eye on the still: the rule takes it as a number), picture left (his right): dark band 4 > 1 px; rim
  over the chin's row +0.11 W > +0.32 W (P1 +0.29 W); the jacket's collar over the rim 0.22 W > 0.07 W (P1 within 0.1
  W). Picture right: UNKNOWN by this rule (it lands on one point of the collar's leaf under the cigar's side, before
  and after). The rule's W moves with the picture (209 px before, 177 after): the shares are rough.

NOT MET, in the brief's words "no ray ... passing between the jowl and the collar to anything behind": rays still
land on the facing (more than before) and on the inside of the jacket. The facing is seen as a cream face where the
rim climbs from the front's height to the sides' (50 to 70 degrees from his front, each side). SEEN on the after
stills, not judged: cream over the jacket's collar at both sides and behind; cream wedges between jowl and lapel at
the front sides; a small dark notch at each front side. A NEXT STEP, not tried: let the collar's leaf or the band,
not the facing, fill the climb (the rise beginning nearer his front than 35 degrees pulls against
`collarClearFrontM`: measure cloth in the head first).

THE FACE'S LIVE TURN OF THE HEAD. No row of the body turns the head against the chest; the faces' code does, live
(`config faces.live.headMaxDegrees`: yaw 60, up 20, down 28; MEASURED by the scene's owner over three nights: yaw 32.09
and 30.91, chin down 31.00, up 16.47). The jaw sweeps through the rim. MEASURED at the home pose, before > after
(word `seen`; from the eye / from the front; 1 ray = 1 mm x 1 mm):
- (1) skin seen OUTSIDE the shirt: yaw 32 to his left 40/46 > 0/9; to his right 29/37 > 4/14; chin down 31: 394/572 >
  400/585; chin up 16.5: 0/0 > 0/0.
- (2) shirt the head hides (inside the head, not seen), from the eye: 45 > 1171; 47 > 1194; 5333 > 6484; 30 > 2348.
- (3) cloth seen inside the head (through the skin or in the mouth): 0 > 0 at each of these turns.
- Shirt points in the head: 41 > 314; 43 > 315; 599 > 1030; 6 > 143. Jacket and tie: the same before and after.
- At the config's limits (yaw 60, -60, down 28, up 20): skin seen outside the shirt from the eye 233, 219, 316, 0 > 60,
  86, 316, 0; shirt points in the head 228, 216, 542, 21 > 591, 574, 987, 189.
- `overJacketM` against the sweep (rise; shirt points in the head at yaw 32; at yaw 60): +0.006: 38.4 mm; 314; 591.
  -0.006: 26.4 mm; 249; 529. -0.018: 14.4 mm; 191; 416. -0.032: 0.4 mm; 178; 362. Before the mend: 41; 228. NO VALUE
  HOLDS THE RIM UNDER THE JAW'S SWEEP: it is the clear of 3 mm, not the rise, that puts the rim there.
- STATED by the lead, 5:00 PM MT: the choice stands, the rise stays one number; which join is shown is not ruled, the
  manager sees both first. The sheet with both is `out/work/neck/sheet/neck.sheet.png` (not tracked; sent 5:12 PM).
- CHIN DOWN 28 AGAINST THE GAME'S 31.00 (READ, not run): `src/faces/live.ts` line 376 holds only the LOOK's head pitch
  to `headMaxDegrees.down`; `src/faces/CONTRACT.md` line 140 says the accents `nod` and `lift` "are added to the
  head's pitch". So 31.00 is a turn past the number by an added term, not the limit read another way.

### S7.2 The pat on his head, and `laughBeat` in the records (the lead's jobs 2 and 3)

- `actions.json`, row `sal.answer.hands.head.sal`, first beat `["ans_head_sink", 1, 2, 0]` (the fourth number is the
  share the ease runs past the pose; it was absent). MEASURED, the head's mount against step 0, mm down / mm forward:
  step 1: 0.0 / 0.0; step 2: 17.1 / 0.8; step 3: 24.4 / 0.7; step 4 (held): 24.4 / 0.7; step 5: 24.4 / 0.7. Before:
  step 3 stood at 26.9 / 0.6 and came back 2.5 mm. From step 6 on the same as before (-8.6 / -57.8 at step 6).
- MEASURED against the record of 0416297b: of 133 rows only `sal.answer.hands.head.sal.1` has another `moveSha`. In
  that row the upper sleeve in the trunk's side went 32 points, 32.1 mm to 31 points, 31.1 mm (a number, not a count).
  No other key of any other row moved, but `cardLeaves` (S7.3).
- `build_body.py` writes the top-level key `laughBeat` into `record.seated.film.json` and `record.seated.rough.json`
  (and the standing record): `shoulderTurnDegAtBeat1` 9, `shoulderRiseAtBeat1M` 0.0271, `bones` {shoulder_L 1.0,
  shoulder_R 1.0}, `turn` (the words of `body.json`). One test in `tests/blender.sal.test.ts` holds both records' key
  to `body.json`.

### S7.3 The names of the seats in `cardLeaves[].to` (found by the scene's owner, 5:06 PM MT; mended)

`actions.py` named the man on Sal's left "Vince" and the man on his right "Donnie". From Sal's chair it is the other
way (`src/core/world.ts` line 17; the engine's order Donnie, You, Vince, Sal). ONE line of `actions.py` (search
`FROM SAL'S CHAIR`) and one test. It changes `to` in the three `deal` rows and the three `deal-the-draw` rows of both
records; no pose, no step and no built file's move changes. MEASURED after the mend, `to` by step: deal 1: 17 Donnie,
24 You, 31 Vince, 38 Sal; deal-the-draw 1: 15 Donnie, 22 Donnie, 30 You, 38 Sal; deal-the-draw 2: 15 You, 24 Vince, 32
Vince, 41 Sal; deal-the-draw 3: 14 Donnie, 21 You, 28 Vince, 35 Sal, 40 Sal. The scene's owner is told.

### S7.4 THE DRAW, the manager's M83 (4:53 PM MT), for the owner after me. NOTHING OF IT IS BUILT. It comes after the collar

STATED by the manager (whole text in the lead's message of 5:00 PM MT): the key stays false; "deal the draw" is made
for a PLACE (the left man, the player, the right man, himself) and a COUNT (1 to `game.maxSwap`, 3 in config); each new
card leaves his hand on its own step (B112) and lands with its own sound (M49); his hand takes the old cards, never
before the new ones; with Sal free the player's first new card leaves his hand within about 1.0 s of the row's start;
the longest press to first card stays at 2.5 s or under; the new performances follow the game's order of seats
(Donnie, You, Vince, Sal: `config/showcase.json` lines 518 to 523).

MY NUMBERS (MEASURED in `record.seated.film.json`, the three built rows `sal.action.deal-the-draw.1` to `.3`):
- Steps and seconds: 62 (4.133 s), 66 (4.400 s), 63 (4.200 s). 15 steps a second.
- The first card leaves at step 15, 15, 14 from the row's start (1.000, 1.000, 0.933 s): taking the deck up costs
  that. The cards leave at steps 15, 22, 30, 38 / 15, 24, 32, 41 / 14, 21, 28, 35, 40: 7 to 9 steps a card flicked or
  laid (0.47 to 0.60 s), 5 to 7 off the deck hand.
- After the last card the row runs 24, 25, 23 steps more (about 1.6 s): the deck goes down and the hands go home.

TWO WAYS TO CUT IT:
- (A) ONE PERFORMANCE FOR EACH PLACE AND COUNT. 4 places x 3 counts = 12 rows in one way of dealing (36 if all three
  ways are kept). Each row takes the deck up and puts it down: by the numbers above about 15 + 8 n + 24 steps: 47
  steps (3.1 s) for one card, 55 (3.7 s) for two, 63 (4.2 s) for three. First card at step 15 (1.0 s). A round of four
  seats pays the deck up and down four times: about 4 x 39 = 156 steps (10.4 s) that deal nothing, against 39 in one
  of today's rows. The old cards need their own rows besides (below).
- (B) A TAKE AND A ONE-CARD DEAL THAT CHAIN. Rows that begin and end in the pose `deck_hold` (a row may name its
  start: the key `start` of a row in `actions.json`): "take the deck up" (about 15 steps, once), "one card to <place>"
  x 4 places (7 to 9 steps each), "take the old cards of <place>" x 4, "put the deck down" (about 24 steps, once).
  About 10 rows for one way of dealing. Any count is that many one-card rows. The first card still leaves at step 15
  of the chain (1.0 s). A round of four seats pays the deck once. COST: the scene must play rows end to start with no
  step at home between them; UNKNOWN whether it does today (ask the scene's owner: one message). The take of the old
  cards is not built in any row: by the built money rows (`sal.answer.hands.cash.sal`: reach 2 + 3 steps, draw 3 + 3)
  about 11 to 16 steps (0.7 to 1.1 s) a place. UNKNOWN until built.
- WHICH FIRST: (B), and of it first "take the deck up" and "one card to the player", then "one card to the man on
  his left" (Donnie draws first by the game's order). Then MEASURE the first card's step and the wait behind Donnie's
  draw before any other row is made. Why, by ARITHMETIC on the numbers above (not measured, no row is built): in (A) a
  man who draws three before the player costs his whole row, 63 steps (4.2 s), before the player's row begins; in (B)
  the player's first card leaves 15 + 8 n steps after the start when n cards go out before his: n = 0: 1.0 s; n = 1:
  1.53 s; n = 2: 2.07 s; n = 3: 2.6 s. So Donnie drawing three puts even (B) past the 2.5 s mark by about 0.1 s unless
  a card costs 7 steps, not 8 (7: 2.4 s). UNKNOWN how the scene counts "press to first card": say these numbers to the
  lead before building.

THE MANAGER'S CHECK, "the man on his left": YES, it is Donnie's place. `src/core/world.ts` line 17: "Sal sits at -z,
Vince at -x (the player's left), Donnie at +x (the player's right)"; Sal faces +z, so his left hand is at +x. The
row's words are right; the NAMES in the record were wrong (S7.3).

### S7.5 The fold of the trunk at a slump over 10: MEASURED ONLY, no road built (the lead's job 6)

The pat's row with `ans_head_sink` at slump n, one trial each (`--only=sal.answer.hands.head.sal`, a copy of
`actions.json` under `out/t/`), nothing kept. Points through a layer / the worst gap of a layer / the mount down at the
held sink: 10 (built): 0 / 0 / 24.4 mm. 11: 0 / 0.4 mm / 27.5. 12: 5 / 5.6 mm / 30.8. 13: 10 / 12.1 mm / 34.1. 14: 15
/ 21.8 mm / 37.6. 16: 22 / 18.8 mm / 45.0. So 11 is the last slump with a count of 0. Which layer: STATED by the
sixth builder (S6.1 point 4): the shirt through the waistcoat at z 0.883 m before the belly; I did not read the pair.

### S7.6 NOT done. The next builder's list, in order

1. THE COLLAR, what S7.1 says is not met: rays from the player's eye and the front still land on the facing and on the
   inside of the jacket at the front sides. Where the facing's rays land, from the eye, by 10 degrees round the neck
   (before > after): at 50 to 70 degrees from his front, each side, 501 > 710 (the rim's climb); in all the other
   bins together (round his two sides, -20 to 20 and 150 to -170) 146 > 419. Read with `neck_gap.py ... between` (the key
   `whereTheyLand`). Then the two steps where the shirt
   stands 1.6 mm from the skin (S7.1). Then the live turn, when the manager has ruled which join is shown.
2. THE DRAW (S7.4), after the collar.
3. A.4 in its order: A2, A7 (shuffle 1's right wrist), A9, B. None of them begun by me.
4. A.5's other BODY points (the money's hand; call-the-ante 1's pat: 122.5 mm over the table at step 5, 72.5 mm at
   step 8; the rest), in A.5's order. None begun.
5. No reviewer has seen today's sheet or strips (`out/work/neck/sheet/`, `out/t/s7/strips/`, not tracked; sent to the
   lead at 5:12 and 5:33 PM MT). I did not judge them.

### S7.7 Every command I ran, with its minutes (MEASURED on this machine, 4 cores, 7 GB)

| Command | Minutes |
| --- | --- |
| clone, `npm ci`, install Blender into `.tools/blender` | about 3 |
| `bash pipeline/blender/sal/make_body.sh` (full) | 12 min 43 s alone (4:27 PM); 16 min 6 s beside other runs (5:07 PM) |
| `bash pipeline/blender/sal/make_body.sh quick`, then `python3 pipeline/blender/sal/results.py out/work/sal` by hand | 6 min 11 s beside the strips; seconds |
| `build_body.py -- config/showcase.json <body.json> <trial> --pose=seated --level=film --actions=<actions.json> --export` (all 133 rows) | 2 min 25 s |
| the same with `--only=<row id>` (the id, not the name with `.1`) | 20 to 40 s |
| the same with `--only=sal.action.lean-back --stills --neckStills=<dir>` (four neck views) | about 80 s beside a build |
| the same with `--neckTurn=32,0;-32,0;0,31;0,-16.5` added (eight more) | about 4 beside a build |
| the same with `--stills --strips --side --stripSize=448 --samples=12 --only=<six ids>` | 1 min 43 s beside a build |
| `python3 pipeline/blender/sal/answer_strips.py <trial> <out> sal. --one --first=1 --names=...` | seconds |
| `neck_gap.py -- <body glb> <head glb> <out.json> <perf>:<step>[,...] record=<record> inner inhead` (one step) | about 5 s |
| the same with `between` (first step only) | about 15 s |
| the same with `seen` and `turn=<yaw>,<down>` | about 15 s; six at once 33 s |
| the same over all 789 held steps, four runs side by side with `inhead inner` | about 1 |
| the same over all 5059 steps of the 133 rows, four runs side by side (the list: every `<name>:<step>` for step 0 to `steps`-1 of `actions.performances[]` in the record, cut in four) | 5 min 20 s |
| `python3 pipeline/blender/sal/neck_read.py <picture> <p1 or built> <box> <chin row> [out.png]` | seconds |
| `npx tsc --noEmit` | about 10 s |
| `npx vitest run tests/blender.sal.test.ts` | under 1 s |
| the whole `npx vitest run`, once, alone | 11 min 18 s (5:32 to 5:44 PM MT), nothing else running. 157 files: 152 pass, 5 fail. 1701 tests: 1694 pass, 5 fail, 2 skipped. See under the table |

THE FIVE FAILING FILES OF THE WHOLE RUN (MEASURED; the same five file names the sixth builder wrote in S6; none is in
my folder, none is `tests/blender.sal.test.ts`, I changed none):
- `tests/pipeline-faces.test.ts`: `row_moods.json` is not what the script gives today. STATED in S6: main's own.
- `tests/sound.notebuy.test.ts`: the laugh's string ("[a real laugh, caught off guard, three beats] ..." got, "[laughing,
  caught off guard, quick] [..." wanted). STATED in S6: main's own.
- `tests/scene.sal.played.test.ts`: `sal.action.idle-at-the-table.4` is in the built body file and has no row in the
  scene's `PLAYED.md` on this branch. The scene's (`npm run` of its table). That performance was not added by me.
- `tests/scene.sal.places.test.ts`: `eyes[2]` of `src/scenes/sal/built/places.json` is -0.659, the built files on this
  machine give -0.6604 (1.4 mm, the limit is 1 mm): "run npm run sal:places". The scene's file. UNKNOWN whether it failed
  for the same number in S6; at rest only `sal_shirt` changed in my build (the one `moveSha` that changed is the pat's).
- `tests/scene.sal.joined.test.ts` line 380: "expected 0 to be greater than 0" (the cigar at `moveOwnThing`). The
  scene's. UNKNOWN whether my build moved it; S6 names the same file as failing before my work.

### S7.8 Rules I kept, and what I got wrong

- No file under `references/approved/` opened for writing (P1 was read from the copy `out/work/sal/ref/P1.png`).
  Before every commit `git status --short references/approved` printed nothing. `sal.json` not written. No paid
  service. Nothing outside `pipeline/blender/sal/` and `tests/blender.sal.test.ts` changed. No number of the kit or
  the config relaxed; no test weakened. `actions.json` edited by hand (one beat).
- WRONG: my first heartbeat gave its hour as 5:01 PM MT; it was sent at about 4:56 PM MT. I had not read the clock.
  Its gap numbers were by the old rule (the rim's highest point) on an earlier trial; S7.1 holds.
- WHERE THE BRIEF AND THE REPO DIFFERED (the lead, 4:50 PM MT: the repo and the kit win on all three I named): the
  brief names P1's views as front, three-quarter and side, and P1's copy holds a front, a side and a back view (all
  three are on the sheet); the brief asked a merge of main before every push, and none was needed (main stood at
  7c7f3f10, held already). The third is in my first message to the lead (4:41 PM MT); I do not hold its wording now and
  do not write it from memory.
- Not read by me: kit/03-METHOD.md, kit/shared/quality-bar.md, this folder's README.md past its table of names,
  `parts/PARTS.json`. The README does not name `neck_gap.py` or `neck_read.py`; their rules stand at their own tops.

## S6. By sal_body_six (the sixth builder), Dec 2, 2026, 2:18 PM MT on. Read S7 first

Written 3:45 PM MT. Where this section and a later one differ, this one holds. Labels as above: MEASURED, STATED,
UNKNOWN, SEEN (looked at, not judged). Nothing here says a body, a pose or a picture is good or finished.

Commits of mine on `agent/blender-sal`, oldest first: 37794f8c (the head larger by 1.18), ad2bc7af (merge of main
fd119af6), d0eed555 (the laugh's number, laugh 1, `shares.py` by one rule, `rule_sheet.py`), 8f5a3509 (merge of main
9012fed4), 3cb414af (the other four laughing rows, the sink of the pat on his head), and the commit that holds this file.

### S6.0 What the files are now (MEASURED on my machine, quick build of 3:31 PM MT)

- sha256 film `c7449a9109ad58943ea9b21cde2ee02254f6261ecf1ffc7261d82580308a8e60`; rough `cfd8418e37d6866e09a218b6607bd27c6e4d02728e9ba8893269b67d5dd17016`. Film built twice: the same.
- 133 rows. Every count 0: layer points, table points, through points, reach short, wrist moved, hand in trunk,
  lower sleeve in trunk, thigh, hand in head, cloth in head. `touchTried` 6 of 6. `handInHeadTried` 3 of 3 (it was 2
  of 2 this morning: I added the third known case, a point in the open air 20 mm under the chin).
- Head: node `sal_head_mount` at [0, -0.125, 1.302], scale 1.18 in both files (`body.json` `headMount.scale`). Eyes
  1.3020 m. Crown 1.4259 m (before 1.4070). He stands 1.5129 m (before 1.494), 0.8405 of Vince; the config says 0.83
  with tolerance 0.03. STATED by the lead, 3:25 PM: inside the tolerance, nothing to change, it goes to the manager.
- Own test `tests/blender.sal.test.ts`: 13 of 13 pass. `npx tsc --noEmit`: 0 errors.

### S6.1 Done today, in the brief's order

1. THE HEAD LARGER BY 1.18 (B258, B262). One number, `body.json` `headMount.scale`, written as the node's scale. The
   head's files keep their bytes. With the number alone and nothing else changed, MEASURED: 146 shirt points in the
   head (deepest 23.0 mm), 46 tie points (7.0 mm), 9 jacket points (0.5 mm), 6 rows with a hand in the head (deepest
   18.5 mm). Now 0 of each. What changed for it: `shirt.collarClearFrontM` 0.014, `shirt.facing` (a facing between
   the two collars), `tie.knotFromZ` 1.155 (the knot follows the collar down), `jacket.collar.topLiftM` 0.006, the
   shirt front's top edge at least 4 mm under the band's rim; in `actions.py` the cigar's places are divided by the
   scale once, and the pose key `offHead` is in units of the head's half width (four poses use it).
   At rest (lean back 2, step 14), my reader `head_clear.py`: chin to shirt 10.1 mm, to tie 26.0, to jacket 14.6;
   jowls to shirt 13.4, to jacket 13.3; the back of the head to shirt 13.4, to jacket 5.2; 0 head points behind a
   cloth face. The collar's rim to the skin behind the neck 10.9, 14.3, 16.7 mm (old head 10.4, 13.5, 15.7).
   The hands at the head: the glass hand 37.9 mm from the head at glass up, 29.4 at the tilt, 29.2 at the toss; the
   cigar hand of idle 2 57.7 mm at steps 5 and 49.
2. `shares.py`: ONE rule by code on both pictures (the copy of P1 and my still), printed to
   `out/work/sal/shares.txt`. P1 px / built px, and the share of the standing height: head with ears 256 / 130,
   0.1702 / 0.1715; without ears 220 / 110, 0.1463 / 0.1451; over the ears 234 / 114, 0.1556 / 0.1504; crown to chin
   295 / 139, 0.1961 / 0.1834; shoulder corners 540 / 282, 0.3590 / 0.3720. Head with ears over the corners: P1
   0.4741, built 0.4610 (the old head by the same code 0.3929). The code's P1 numbers stand 1 to 8 px off the
   hand-ruled ones of A.6.1 (255, 220, 233, 292, 532). The chin's rule is per picture: `fold` for P1, `narrowest` for
   the still. No test reads `shares.py`: it is a printed table. `rule_sheet.py` draws the rule's lines on both
   pictures (`sheets/sal-rule`) and the close pair with the collar and the knot (`sheets/sal-pair-close`).
3. THE LAUGH (the lead, 3:04 PM and 3:25 PM). `body.json` `laughBeat`: at beat 1 the bones `shoulder_L` and
   `shoulder_R` each turn 9 degrees about their own X axis, share 1.0 each; 27.1 mm up at the shoulder's joint (the
   bone is 0.1732 m). A STARTING NUMBER, STATED. All five laughing rows now hold their posture with no shoulder pulse
   of their own: laugh 1 (`e5ea523587b9`), laugh 2 (`164629c9e943`), laugh 3 (`0c9a8702a041`), act D2.10 (`9554fdc0b647`), act D2.38 (`772be75ec39a`); the
   names in brackets are the new `moveSha`. Held steps and seconds did not change. The slap keeps its shoulder lift
   (it is the arm's; the lead agreed). MEASURED on a trial with 9 degrees more on every pose of the five rows: every
   count 0 on all 133 rows; the upper sleeve stands 34.5, 35.8, 28.2, 35.2, 24.2 mm in the trunk's side (a number,
   not a count). THE LEAD HOLDS THESE ROWS AT THE JOIN until the scene's shoulder beat is built (the scene's next
   owner; `man.ts`, `drawAt`, step 5). The scene has no bound for one tick at the shoulder (its owner, 3:22 PM).
4. THE PAT ON HIS HEAD, `sal.answer.hands.head.sal` (A.4 point 8, A.5 point 5). A new pose key `slump` (degrees) and
   the rule `rules.slumpShares` in `actions.json`: for one degree of slump each of the two low joints of the spine
   turns half a degree BACK and the chest folds 1.7 degrees FORWARD. `ans_head_sink` is now home's lean of 10 with
   `slump` 10 and `shrug` 12. MEASURED, the head's mount against step 0, mm down / mm forward, at each step to the
   held sink: step 1: 0.0 / 0.0; step 2: 17.1 / 0.8; step 3: 26.9 / 0.6; step 4 (held): 24.4 / 0.7; step 5: 24.4 / 0.7. It was 17.4 mm HIGHER and 49.4 mm further back before. Step 1 stands where step 0 does (`rules.leadSteps`:
   every row begins with that many steps at home). The ease runs past the pose and comes back 2.5 mm from step 3 to
   step 4 (`rules.overshootShare`). NOT DONE, one build: a fourth number 0 in the row's first beat
   (`["ans_head_sink", 1, 2, 0]`) takes that return out; then the mount never comes up before he draws back.
   After the sink he draws back as before. The record holds it: key `mountDownForwardMm` in that row. A slump of 14
   was tried: 20 shirt points come through the waistcoat at the fold (deepest 21.8 mm), so 10 stands. The neck does
   not shorten: the neck and head have no key of mine (the face player owns the head's own duck).

### S6.2 NOT done. The next builder's list, in order

1. A.4 in its order: A2, A7 (shuffle 1's right wrist), A9, B. None of them touched today.
2. A.5's other BODY points (the money's hand, call the ante 1's pat that does not reach the felt, and the rest).
3. Strips of the six rows changed after 3:14 PM (five laughing rows, the pat on his head) were made and sent to the lead at 3:32 PM (strips 11 to 16 of `out/t/hb3`, not tracked); no reviewer has
   seen them and I did not judge them. The strips of the 13 rows of the head are 1 to 10 of `out/t/hb2`, sent 3:14 PM.
4. SEEN, not judged, on `out/work/sal/sheets/sal-pair-close.png`: at each side of the neck under the jowls a small
   curled cream edge, and a dark gap between the skin and the collar's leaf; the neck's skin in shade between the
   jowl and the jacket's collar. STATED by the lead: it goes to a fresh reviewer with the pair, not mended blind.
   MEASURED at 3:58 PM MT with `neck_gap.py` (no build, the files of 3cb414af), asked by the lead:
   - The gap from the shirt collar's rim to the nearest skin (the head or `sal_body`), by 10 degrees round the neck:
     at home, widest 22.4 mm at his left (40 degrees before his left side) and 22.4 mm at his right (the mirror
     place); straight at the side 16.7 mm (left) and 16.0 mm (right); least all round 5.4 mm at the throat. The
     file's rest pose: 22.7 and 22.7 mm. Over all 789 held steps of the 133 rows: 22.4 to 22.7 mm each side; no row
     is wider (every rim point is weighted 1.0 to `chest`; the head rides the chest). The 4270 steps between held
     steps were not measured.
   - The cream edge is the mesh `sal_shirt`, seen from its front faces, not from inside; not the skin's cut edge,
     not the head's neck ring. Of 86 shirt rays at each side from the player's eye, 50 (his right) and 51 (his
     left) meet the FACING between the two collars (`shirt.facing`, added today), 3.2 to 21.5 mm over the band's rim
     top and 109 to 129 mm from the neck's middle; 36 and 35 meet the band or leaf at or under the rim. The curled
     upper part is the facing where it rises out and up to the jacket's collar.
   - The dark: lower, the body's neck skin 3.7 to 11.7 mm under the rim's top, seen down the gap between jowl and
     rim; upper, 4 to 6 px of 860 wide, rays that pass between the jowl and the facing's edge and meet the jacket's
     far shoulder about 245 mm further from the eye.
5. The fold of the trunk at a slump over 10 (the shirt through the waistcoat at z 0.883 m before the belly).
6. His reach: nothing (B108).

### S6.3 Where each row's seconds stand (the lead asked, for the engine's owner)

In `out/work/sal/record.seated.film.json`, `actions.performances[]`: `steps` (count), `seconds` (= steps / 15; the
key `stepHz (config clock.puppetStepHz)` is 15), `held` (the steps at which a pose is held) and `heldNames`. The
same lengths are the animations of both built files, by name. `actions.json` gives each row as `beats`: [pose, steps
on the way to it, steps it is held, and an optional share the ease runs past it]; `rules.leadSteps` steps at home come first. The four rows the scene's owner named, MEASURED in the record:
- "deal" 71 of 73: `sal.action.deal.2`, 73 steps, 4.867 s, last held steps 53, 58, 65.
- "lean back" 21 of 42: `sal.action.lean-back.1`, 42 steps, 2.8 s, held 5, 17, 34.
- "push the pot" 33 of 37: `sal.action.push-the-pot.1`, 37 steps, 2.467 s, last held 16, 24, 29.
- "call the ante" 5 of 33: `sal.action.call-the-ante.1`, 33 steps, 2.2 s, last held 11, 14, 25.
My files hold the whole of each row. I changed no row's length today.

### S6.4 Other owners

- The scene (`/root/sal_scene_three`): it built ad2bc7af with the same sha256 as mine. Its check "the cigar's tip
  moves under 2 mm at each take" read 2.13 mm on the larger head; the lead ruled the mend the scene's (its 6e11de5e).
  It adds no number of its own to the head's node.
- The faces (`/root/faces_owner_four`): `src/faces/body.ts` not changed. `face.breath.beat` (0 to 1, up in 0.05 s,
  down in 0.117 s) drives the shoulders' beat.
- The head's builder: trial heads on `agent/blender-look` (1470e734, dd4bb3cb, 733d4ec4), not joined, not chased.
  The head's size, place and the neck's cut are STATED the same.
- Main's two failing tests are STATED not mine by the lead: `tests/pipeline-faces.test.ts` (the mood row) and
  `tests/sound.notebuy.test.ts` (the laugh's string).

### S6.5 The whole run, once, alone

`npx vitest run`, began 3:31:55 PM MT, ended 3:43:50 PM MT, nothing else running, on 3cb414af with the built files
of 3:31 PM in `out/work/sal`. MEASURED: 157 files, 152 pass, 5 fail; 1699 tests, 1692 pass, 5 fail, 2 skipped; 715 s.
The five, by name:
1. `tests/pipeline-faces.test.ts`, "row_moods.json is what the script's how and to give today...": STATED by the lead
   as main's own (the manager's change of C6.21's direction). Not mine.
2. `tests/sound.notebuy.test.ts`, "the laugh's string is the script's, and the two rows are in the scene's order":
   the same, STATED by the lead. Not mine.
3. `tests/scene.sal.places.test.ts`: "eyes[2] of src/scenes/sal/built/places.json is -0.659, the files give -0.6604:
   run npm run sal:places". The scene's table on this branch is main's, made from an older body file.
4. `tests/scene.sal.played.test.ts`: "sal.action.idle-at-the-table.4: expected [] to have a length of 1": the scene's
   `PLAYED.md` and `cigar.json` on this branch are main's, made from an older body file.
5. `tests/scene.sal.joined.test.ts`, "the cigar does not jump at moveOwnThing...": "expected 0 to be greater than 0".
   The scene's owner mended its side of the cigar on its own branch (6e11de5e), not on main yet.
3, 4 and 5 read MY built files against the SCENE's committed tables. They are skipped on a machine with no built
body. They are the scene's to make again from the new files (`src/scenes/sal/`, not my folder). UNKNOWN: whether
they pass on the scene's branch with 3cb414af; its owner was building 8f5a3509 at 3:22 PM.

### S6.6 Every command, with its minutes (MEASURED on this machine)

| Command | Minutes |
| --- | --- |
| clone, `npm ci` | about 1 |
| install Blender into `.tools/blender` | about 1 |
| `bash pipeline/blender/sal/make_body.sh` (full) | 9 min 54 s alone; 13 min 24 s beside other runs |
| `bash pipeline/blender/sal/make_body.sh quick` | about 4 to 5 |
| `build_body.py ... --pose=seated --level=film --export --actions=...` (all 133 rows, a trial folder) | 1 min 39 s to 1 min 56 s |
| the same with `--only=<row id>[,<row id>]` | 5 to 40 s |
| the same with `--stills --strips --side --stripSize=448 --samples=12 --only=...` (13 rows) | about 4.5 |
| `answer_strips.py <trial> <out> sal. --one --first=1 --names=...` | seconds |
| `head_clear.py` (film file, head file, out json, `rest:0,<row>:<step>`) | about 20 s |
| `read_built.py ... --mouth` | about 30 s |
| `shares.py`, `rule_sheet.py`, `results.py` | seconds |
| `neck_gap.py` (one step with `rays`; the 789 held steps in four runs) | 2 s; 25 s |
| `npx tsc --noEmit` | about 10 s |
| `npx vitest run tests/blender.sal.test.ts` | under 1 s |
| `npx vitest run` (the whole) | 11 min 55 s (715 s) |

A trial is run on a copy of the folder (`cp -r pipeline/blender/sal out/t/sal`), never in the folder. `out/t/` is
not tracked and not ignored: never `git add` it. `results.py` is not run by the quick build: run it by hand after
(`python3 pipeline/blender/sal/results.py out/work/sal`) so `RESULTS.md` holds the last build.

## A. Today, by sal_body_five (12:27 PM MT on). Read this before every other section

The fifth builder. Commits of mine on this branch, oldest first: 74dd2792 (the 8 colours as linear light), 50008704
(the keys `cigar` and `shows`), 5b6e49a9 (idle 4, 5, 6), 37beef3b (the test, a reader of the built files), 1cb16b91
(the skin's one number; laid stand-in cards in the strips), f000adfe (the face's share; the cigar on a still step;
strips), 144722e6 (the reviewers' rows; the ante; match the keys), de980a1b and ccff29e4 (test and record of build 2),
4739e234 (hands to the head), and the commit that holds this file. Where a line of sections 0 to 8 gives a number of
an older build, today's number is here and in `RESULTS.md`. Nothing here says a move or a picture is good or finished.

### A.0 THE SUCCESSOR'S FIRST JOB: B258, the head larger by 1.18 at its mount. A TRIAL WAS RUN (2:03 to 2:07 PM MT), NOTHING OF IT IS PUSHED AS THE BUILD

B258, the lead, 2:05 PM MT, word for word: "RULED, B258: the whole head larger by ONE number, 1.18, at its mount; the
head's files keep their bytes; the number lives in YOUR build (`body.json`, written as the scale of the node
`sal_head_mount` in both files), because your poses reach the mouth, the cigar and the crown and must be solved
against the head at its drawn size; the scene mounts under that node (`src/faces/body.ts` 60 to 65: place 0, no
turn, scale 1 under your node) and adds no number of its own. The shoulders stay (0.947, under the manager's "about
a tenth"); road 2 is not built. `shares.py` (the smoke out, the chin and not the neck row) goes to your successor as
you wrote."

DO THE SOLVES READ THE HEAD THROUGH THE MOUNT? NO, with one exception. They read the head's FILE by itself, as
offsets from the file's own root, and add them to the eye's place (STATED by the code, read by me):
- `build_body.py` 81 to 98 (`read_head`): the top, bottom, neck cut, the neck's half widths and the width, from the
  file's points. Line 112: the eye's height is the standing height minus the head's top, so THE CROWN IS HELD and a
  larger head lowers the eyes. Line 113 the neck's middle. Lines 493 to 495 the collar, 862 to 865 the neck plug, 959
  the skull bone: all from those numbers.
- `actions.py` 49 to 56: `@cigar`, `@mouth`, `@cigarEnd` = eye + (the cigar's points minus the file's root). 764 to
  769: the face's box and the chin. 853 to 858: the head's solid for "hand in head" and "cloth in head".
- THE EXCEPTION: `actions.py` 1411 to 1414 carries the cigar's places with the mount node's matrix
  (`hm @ (place - eye0)`). `read_built.py` 37 to 46 hangs the head under the node, as the browser does.
- So a scale written ONLY on the node is seen by lines 1411 to 1414, by `read_built.py` and by the browser, and by
  NOTHING ELSE: every pose would be solved against the small head. The number has to be read in `read_head` as well.
  And once the places are measured on the larger head, lines 1411 to 1414 must not scale them a second time.

THE TRIAL. A scratch copy of this folder under `out/u/sal/` (not in git), two changes in its `build_body.py`, a key
`headMount.scale` (absent = 1, so off by default) and for the trial a key `headMount.hold`:
```
# in read_head, after  new = [o for o in bpy.data.objects if o not in before]
HK = float(B['headMount'].get('scale', 1.0))
if HK != 1.0:
    for o in new:
        if o.parent is None:
            o.scale = [c * HK for c in o.scale]
    bpy.context.view_layer.update()
# line 112, trial B only: the eyes held, not the crown
EYE = np.array([0.0, -B['eyeForwardOfHipsM'], H - HEAD['top'] / (HK if B['headMount'].get('hold') == 'eyes' else 1.0) + DZ])
```
In the trial the scale sits on the head file's root under the node, NOT on the node, so the built files' node still
has scale 1: writing it on the node (and taking it off the root in `place_head`, 1053 to 1060) is not done.
Run: `.tools/blender/blender --background --factory-startup --python out/u/sal/build_body.py -- config/showcase.json
out/u/sal/bodyA.json out/u/outA --pose=seated --level=film --export --actions=out/u/sal/actions.json` (film level
only, no pictures, built once: 104 s for A, 96 s for B, the two side by side). Trial A: the crown held (the code as
it stands). Trial B: the eyes held. Measures: the build's own record, and `/tmp/tr.py` (not kept) on the built file.

ALL MEASURED. "Before" is build 3 (b90f161a). Millimetres unless said.

| What | Before | Trial A: 1.18, crown held | Trial B: 1.18, eyes held |
| --- | --- | --- | --- |
| Counts line, of 133: layer fault; in the table; reach short; wrist moved by the trunk rule; hand in trunk; lower sleeve in trunk; hand or sleeve in a thigh | 0; 0; 0; 0; 0; 0; 0 | 0; 0; 0; 0; 0; 0; 0 | 0; 0; 0; 0; 0; 0; 0 |
| Rows with a hand point in the head | 0 | 6, deepest 19.0 | 6, deepest 18.5 |
| Rows with shirt points in the head (the build's own check, at every step) | 0 | 133, deepest 22.5, most 82 points | 133, deepest 23.0, most 61 points |
| Rows with tie points in the head | 0 | 133, deepest 26.7, most 17 points | 133, deepest 7.0, most 10 points |
| Rows with jacket points in the head | 0 | 0 (nearest 2.0 in) | 0 (nearest 1.6 in) |
| Rows with a new `moveSha` | - | 13 | 13 |
| Head: width; top over the eyes; cut under the eyes | 219.0; 105.0; 169.4 | 258.4; 123.9; 202.1 | 258.4; 123.9; 202.1 |
| The collar: half width; covers the head's cut by | 88.0; 11.4 | 102.5; 44.1 | 102.5; 44.1 |
| Build's rest pose, seated: eyes over the floor; crown | 1.3020 m; 1.4070 m | 1.2831 m; 1.4070 m | 1.3020 m; 1.4259 m |
| Seated at home (laugh 2 step 0): eyes; crown | 1.2756 m; 1.3980 m | 1.2569 m; 1.4015 m | 1.2756 m; 1.4201 m |
| Chin (lower front of the head) at rest: to the tie; shirt; jacket | 36.1; 37.7; 80.8 | 16.1; 32.4; 57.3 | 23.8; 34.4; 68.8 |
| Chin at lean-back 2 step 14: to the tie; shirt; jacket | 17.5; 2.2; 37.3 | 0.1 (14 points behind the tie's face); 0.0 (27 behind); 0.7 | 0.4 (13 behind); 0.0 (13 behind); 12.0 |
| Jowls (sides, low) at rest: to the jacket | 17.7 | 0.7 (1 point behind a face) | 5.8 (3 behind) |
| Head's back at rest: to the jacket | 17.7 | 1.2 (1 behind) | 1.5 (3 behind) |
| Jowls and back to the shirt at rest | 0.0 (the collar wraps the neck by the build) | 0.1; 2.7 | 0.1; 2.3 |
| Sip 1 and 3: the glass hand to the head; its hold node to the head | 29.6; 69.9 | 23.6; 63.7 | 23.9; 63.9 |
| Sip 2: the same | 24.7; 67.8 | 19.6; 61.9 | 19.4; 61.7 |
| Sips, idle 2: the cigar hand to the cigar (he holds it) | 0.0 to 0.4 | 0.0 to 0.1 | 0.0 to 0.1 |
| Idle 2: the right hand to the head | 49.0 | 56.7 | 57.1 |
| Look at his cards 3: the left hand to the head; to the cigar | 32.2; 38.6 | 21.7; 7.3 | 20.7; 25.9 |
| G5.04 (wiping his eyes): right hand to the head; to the cigar | 36.3; 32.4 | 26.7; 30.0 | 26.7; 30.0 |
| G5.07 and clippers.sides: right hand to the head | gap 2.4 | IN by 18.3, 37 points, steps 6 to 14 | IN by 18.4, 35 points, steps 6 to 14 |
| G5.13 and tonic.grow: left; right hand to the head | gap 8.6; 8.8 | IN by 14.2; 13.9, 18 and 18 points, steps 9 to 17 | IN by 13.3; 13.1, 18 and 17 points |
| clippers.newhair: left; right | gap 2.8; 3.3 | IN by 19.0; 18.2, 34 and 34 points, steps 12 to 21 | IN by 18.5; 17.7, 32 and 32 points |
| ball.head: right | gap 14.0 | IN by 9.7, 26 points, steps 10 to 16 | IN by 9.2, 26 points |
| H1.15 (both hands shielding): left; right | 70.3; 70.7 | 48.8; 49.6 | 48.8; 49.6 |
| Ask for cards 1: right hand to the head | 120.3 | 110.3 | 111.0 |
| hands.head 1 (his hands stay down): nearest hand to the head | 194.7 | 157.2 | 170.4 |

WHAT BREAKS, by the numbers:
1. EVERY ROW, at rest already: the shirt's collar stands inside the larger head (22.5 to 23.0 mm deep) and the tie's
   knot too (26.7 mm with the crown held, 7.0 mm with the eyes held). Cause, MEASURED: the collar's top stays at its
   height while the head's cut goes down 32.7 mm, so the collar covers the head's cut by 44.1 mm and not 11.4.
2. LEAN-BACK 2 step 14: the chin is on the shirt and the tie (0.0 to 0.4 mm, 13 to 27 points behind their faces).
3. SIX ROWS with a hand in the head by 9.2 to 19.0 mm: G5.07, G5.13, ball.head, clippers.sides, clippers.newhair,
   tonic.grow. Their hands go "round the outside" of the head at places that do not follow the head's size.
4. NOT broken by the numbers: the three sips (the glass hand 19.4 to 23.9 mm off the head), idle 2's take and return
   (the hand follows the cigar: 0.0 to 0.1 mm), G5.04, H1.15, ask for cards. The puffs (idle 1, 4, 5, E8.06, his
   tell) have no hand at the mouth; only point 1 touches them. Look at his cards 3 with the crown held: the left
   hand 7.3 mm off the cigar.
5. UNKNOWN: a mustache (no row names one; it would be the head's); hands.head 2 (one row of that name is in the
   file); the rough level; every picture (none was made); the scene's own tests on these files (not run).

ASKED OF THE LEAD, not decided by me: CROWN HELD OR EYES HELD. With the code as it stands (crown held, his standing
height stays 1.494 m) the eyes come down 18.9 mm (seated 1.3020 to 1.2831 m, against B72's seated eye line). With
the eyes held the crown goes up 18.9 mm and he stands 1.513 m. The tie is 19.7 mm deeper in the head with the crown
held. If no word comes: the eyes held (B72's number is the kit's, and it is the smaller break), and say so.

THE WORK, in order, with my minutes (a guess but for the builds): (1) the key `headMount.scale` in `body.json`, read
in `read_head`, written on the node, taken off the root in `place_head`, lines 1411 to 1414 not scaled twice, and
`read_built.py` and `results.py` 504 to 510 saying the node's scale: 20. (2) the collar and the tie's knot against
the larger neck (`body.json` shirt collar, the opening at the neck of A.3 point 9, the knot's place): 30, UNKNOWN
until tried. (3) the six rows' hands round the larger head (`actions.json`, the poses those rows hold): 20. (4) the
chin at lean-back 2: 10. (5) a quick build after each (104 s at film level alone; `make_body.sh quick` builds film,
rough and film again), then one full build 9 to 10, the strips of the 13 rows and of every row at rest, the scene's
owner told. About 110 in all.

### A.1 What is pushed, and the last full build (all MEASURED)

- Branch `agent/blender-sal`, pushed at the commit that holds this file (this file only changed after b90f161a,
  which holds build 3 and a merge of `origin/main` at 090b0b93; a later merge took `origin/main` at 5786a043, which
  changed `kit/CLOCK.json` and `kit/PROGRESS.md` only). Everything in the folder is pushed.
- BUILD 3, the last: `bash pipeline/blender/sal/make_body.sh`, 1:24:43 to 1:34:09 PM MT, 9 min 26 s with a strips
  run of 4 rows beside it. 133 performances (129 at my start: idle 4, 5, 6 were added before build 1; then ante 1 to
  3 and match-the-keys 1). EVERY COUNT 0 (the Counts line of `RESULTS.md` section 5); `touchTried` 6 of 6 true;
  `handInHeadTried` 2 of 2 true; 0 hand points inside his head in any row. The film built twice from the same text
  is the same file.
- sha256, film: `3f1e34870deaec56bb8b2387a4219c5268877417d14a832ec704ae2b0ada3e06`; rough:
  `a82151c051ef7d5d905479af3173ddf385f316fd82f8a164c9d0882cf6f9812b`. The scene's owner has the film's and the
  changed rows in one message (1:35 PM MT). It had read build 2 (film `b4464cf4...1a25`, rough `9b18cf7f...cc30`) on
  its own machine: the same two sha256 as mine, `npx vitest run tests/scene.sal` 40 passed (STATED by it, 1:36 PM
  by its clock). It did not take build 3: its next owner does (`make_body.sh quick`, `npm run sal:played`,
  `npm run sal:places`, `npx vitest run tests/scene.sal`: STATED by it).
- 123 different moves among the 133 (`moveSha`). Against build 1 of today (129 rows, 12:49 PM): 108 `moveSha` the
  same, 21 changed on purpose, 4 new. No deal row changed (steps, `round`, `cardLeaves`, `handsMeetThePile`). No
  target moved. `sal.json` not written. The material names are as they were.
- Longest performance: shuffle 2, 74 steps, 4.933 s. Upper sleeve in the trunk, deeper than at rest (B143, it
  stays): most 0.0744 m (act G5.04), 0.0740 m at deal 2 and deal-the-draw 2.
- `npx tsc --noEmit` clean; `npx vitest run tests/blender.sal.test.ts` 9 of 9 on the built file; the whole
  `npx vitest run`: see A.7.
- The three builds of today: build 1 at 0488fe0a (film `c5493140...7807c`, 129 rows), build 2 at ccff29e4 (film
  `b4464cf4...1a25`, 133 rows), build 3 at b90f161a (above).

### A.2 What is NOT pushed, not built, or not on any machine but mine

- Nothing of the folder is unpushed. One mend was tried and is not in the folder: A.4 point 8. The built files (`out/work/sal/`), the strips (`out/work/hb1`, `hb2`, `hb2w`,
  `hb3`) and the trial copies (`out/t/`, untracked, never added) lived on my machine only. The strips went to the lead
  by message. A fresh owner builds again with `bash pipeline/blender/sal/make_body.sh`.
- `parts/PARTS.json` has no row `sal.action.ante` (3 performances) or `sal.action.match-the-keys` (1). Not mine to
  write. The lead took it as a request (1:13 PM MT) and places it with its owner.
- Vince's and Donnie's eight rows of the table in section 0.3 stay unbuilt (the lead, 12:47 PM MT).

### A.3 What was done today, in the lead's order

1. THE COLOURS (B209, the fault of section 0.0): the 8 colours are written as linear light (`to_linear`). The skin has
   ONE number (the lead, B236): `sal_clay_skin` is read from `config/look.json`, `materials.clay.colourA`; `body.json`
   keeps none. `tests/blender.sal.test.ts` holds all 8 on the built file to 0.002. The skin's change moved no move:
   114 of the 129 older `moveSha` were the same after it, and the other 15 were changed on purpose in the same build.
2. THE KEY `cigar` (idle 2 and sips 1 to 3) and THE KEY `shows` (every performance), both written by the code from the
   beats and the rows, none typed by hand. `cigar.close` and `cigar.back` are the SECOND step of the held pose at his
   mouth (the scene's owner's test: the cigar's tip moves under 2 mm from the step before the take to the take). In
   all four rows close and back are one pose; read on the built file to 0.1 mm, `sal_hold_R` and `sal_head_mount`
   stand at one place at both. Steps: idle 2 close 6, away 12, back 50, leaves 57; sip 1: 10, 16, 43, 49; sip 2: 10,
   14, 55, 61; sip 3: 10, 14, 26, 31. THE TAKE OF IDLE 2 (the last row of the table in 0.0) is mended with it.
3. HIS OWN BUSINESS: idle 4 and 5 are two more puffs with the cigar in his mouth, idle 6 squares the deck (B228).
   `shows` counts: puff 3, square the deck 1, sip 3, lean back 3; `[]` for idle 2, idle 3 and the tell. The scene picks
   by the word in file order (the scene's owner, 12:53 PM MT): keep `shows` in every row and keep those counts.
4. THE ANTE AND THE KEYS (the lead, 12:47 PM MT). `src/scenes/sal/respond.ts`: `ante_paid` asks "ante" (3 kinds),
   `keys_matched` asks "match the keys" (1). `call-the-ante` is the dealer's call (`ante_called`) and is NOT what the
   game asks at `ante_paid`. New rows, right after the three `call-the-ante` rows: `sal.action.ante.1` to `.3` (shows
   "ante") and `sal.action.match-the-keys.1` (shows "match the keys").
5. THE REVIEWERS (four of them, strips 38 to 122; the lead's notes of 12:40, 12:46 and 12:50 PM MT). Mended, each with
   every count 0 after: N1 laugh 2 (the laugh is in the chest and shoulders, poses `laugh_dbl_a/b`); N2 shuffle 2 (one
   hand works on the other); N3 call-the-ante 1 (no longer the move of push-a-bet); A1 the three sips and A6 idle 2
   (the right hand takes the cigar from under it, palm up, at the corner of his mouth; the three sips differ); A4
   use.hairspray.fire and use.extinguisher.blast (held 14 steps, back in 7); A5 look-at-the-player 2 (no palm up);
   finding 1 hands.cash (reaches for the money and draws it in; no longer the pose of grab.money); finding 2
   hands.fist with act H1.04 (`ans_fist_dodge`) and hands.head (ends 9 degrees to the side); finding 5 temper.sal.2
   (a raised finger, then a finger pointed down); A3 and A10 the hands to his head (the table below).
6. THE FACE'S SHARE (A1, A6), new in every record: `handCoversFaceShare`, `handCoversFaceAtHeld`,
   `handOverMouthLineM`, `handOverMouthLineAtHeld`; the table is in `RESULTS.md` section 5. Right hand at the cigar:
   0.389 to 0.413 of the face's box before, 0.151 (sips) and 0.196 (idle 2) now, 46 and 52 mm over the mouth's line.
   The left hand with the glass: 0.253 (glass up), 0.316 to 0.335 (tilted). The test holds the right hand under 0.25
   and under 0.06 m at the cigar's pose. In transit the sips reach 0.324 to 0.343 and idle 2 0.319; act G5.04
   ("wiping his eyes") is the most, 0.513.
7. THE HANDS THAT SHOULD TOUCH HIS HEAD (A3, A10). Nearest point of a hand to the mesh `head`, `read_built.py`:

   | Row | Before | Now |
   | --- | --- | --- |
   | `sal.act.H1.15` and `hands.hair` (strips 101 and 58; 101 was passed) | 70 mm | 70 mm, LEFT AS IT IS (the lead, 1:13 PM MT: a passed row is not reopened on a number alone). It stands here beside the others for the next reviewer |
   | `use.ball.head` | 79 mm | 14.0 mm |
   | `use.clippers.sides` and act G5.07 | 65 mm | 12.8 mm |
   | `use.tonic.grow` and act G5.13 | 62 mm | 13.2 mm left, 14.1 mm right |
   | `use.clippers.newhair` | 55 mm | 9.6 mm left, 9.5 mm right |
   | act G5.04 | 37 mm | not changed |

   0 points of a hand in the head and 0 of one hand in the other, at every step. A hand flat on top of his head
   (`use.ball.head`) was tried and dropped: elbow 168.5 degrees, the jacket 13 mm in the head.
8. MEASURED AND SAID, nothing changed: finding 6, temper.sal.3 step 5: right elbow 138.5 degrees (84.8 at rest),
   shoulder to wrist 0.449 of 0.480 m. A6, idle 2 at the ashtray (steps 26, 30, 36): elbow 122.8, 121.6, 121.6 degrees.
   Finding 8, the fingertips at rest: the right hand's lowest point 3.6 mm over the table, the left 26.0 mm, 0 points
   inside. push-a-bet 2 step 12: right elbow 65 degrees; push-a-bet 1 step 17: 121.1.
9. THE DARK BANDS BESIDE THE NECK (0.4 point 2; the lead's 1:13 PM point 6), by the file, rays from the player's eye
   into a box beside the neck (|x| 0.04 to 0.20, z 1.06 to 1.18): of 1,561 rays that meet `sal_jacket`, 0 meet a back
   face first and no edge between joined faces folds more than 60 degrees; 472 meet first the INSIDE of the jacket's
   shell behind his neck, and 604 the inner skin of the collar piece. The eye (1.2 m) stands over the collar's rim
   (1.105 to 1.154) and looks down through the open ring between the shirt's collar (half width 0.088) and the
   jacket's collar (0.114 to 0.146). So it is an opening with the jacket's inside seen through it; not faces turned
   the wrong way, not a fold. An earlier grid of 61 by 41 rays at the neck found no gap to the room: 20 rays meet the
   clay neck of `sal_body` between head and collar. NOT MENDED. The jacket is two skins 4 mm apart in 455 pieces not
   joined to each other; the collar piece's lower edge runs over the shoulder and the chest and is closed by 39
   strips of 2 faces. The look's builder SEES a dark curved line there with the men's shadow on and off: the edge is
   the likely cause (STATED), UNKNOWN until a picture is laid over it.
10. HEAD OVER SHOULDERS (the lead's 1:13 PM point 4; nothing changed, the lead rules). Collar's top to the head's
    mount 0.158 m (`shirt.collarBelowEyesM`); the head file's neck ends 0.1694 m under the mount, so the collar's top
    stands 0.0114 m over the head's cut and no neck can show. Jacket's widest row at the shoulders 0.524 m
    (`trunk.profile`, half width 0.262 at 1.13 m); joints 0.424 m apart; sleeve tops to 0.600 m. The shares against
    P1 (`RESULTS.md` section 2, P1 first): shoulder width over standing height 0.3837 and 0.4024; head width over
    standing height 0.1965 and 0.1471; head width over shoulder width 0.5122 and 0.3654. The head is the head
    builder's file; the body's share is 0.0187 over P1.
11. FINDING 2 IN MILLIMETRES (hands.fist, grab.cigar, grab.cards, hands.head, each at its last held pose before the
    way home: steps 4, 4, 9, 11), `read_built.py` on a file built from the pushed `actions.json`. Between the places
    of `sal_head_mount`: fist and cigar 71.3 mm; fist and cards 93.4; fist and head 155.2; cigar and cards 37.8;
    cigar and head 86.9; cards and head 92.8. The hands: grab.cigar and hands.head hold both hands at the same
    places (0.0 mm), so only the trunk tells them apart (86.9 mm at the head, to his right and 6.5 mm lower);
    grab.cigar and grab.cards: left hold 53.9 mm apart, right 62.9; hands.fist has the right hold 200 mm from the
    other three (off the table, open). Their four `moveSha` differ (4bec6d970ba3, 9607b366f39e, 731267dc5ce3 and
    the head's). The nearest pair is grab.cigar and grab.cards: NOT CHANGED.
12. SIP 1 WITH A LINE SPOKEN IN IT (the scene's owner's sheet 7): at steps 18 to 33 the right hand covers 0.000 of the
    mouth's own box (`read_built.py --mouth`; the box is round the lips, 0.0919 by 0.0398 m); the left hand with the
    glass 0.581 to 0.81 at steps 18 to 29 and 0 at 30 to 33.

### A.4 OPEN, in the lead's order (12:50 PM MT: "N, then your colours and keys and puffs, then A, the ante and the keys, B, C, D")

1. A2, ROWS THAT SHOW ONE MOVE to the reviewers though their step lists differ. Not worked on: use.clippers.newhair
   / use.tonic.grow / strip 49; use.ball.head / use.clippers.sides (their hands now stand at different places: 14 mm
   on the crown's side and 12.8 mm at the side; no reviewer has seen them); the call, raise and pushed-bet rows
   (strips 83 to 88 and 102); fold (strips 90, 91; the first held picture of 89 to 91 is step 0).
2. A7, shuffle 1: the right wrist bent near a right angle at steps 15 to 46: MEASURED, in A.5 point 7 (the wrist
   31 to 35 degrees; the right angle is the knuckles and the fingers' curl added). The left cuff a wide ring: not
   measured.
3. A8: laugh 1 and act D2.10 share pictures and the hands and shoulders do not shake in laugh 1; act C6.02 is the
   first and last picture of call-the-ante 2 (both end on `toward_player_palm`). Not worked on.
4. A9: push-a-bet 1, the hand held in the air and the thumb at step 17 (elbow 121.1 degrees there). call-the-ante 2
   and 3 put nothing in: by the game they are the dealer's call, and the paying rows are the new `ante` rows.
5. B, measured and said only where A.3 says so. NOT MEASURED: the right forearm and cuff along the table (strips 86,
   87, 102); the pale band under the right sleeve by the cuff; the left fingertips against the right thumb (90, 91);
   the left hand behind the head's top (101); the chin over the collar and the tie's knot (38 step 5; 104, 109, 118,
   121); the card hand against the chest (41, 42, 43, 51); the right thumb on the card hand's fingers (47 step 4);
   the pale strip beside the tie (43, 44, 54); fingertips and palm at strip 110; the hand across the cards and the fingers at strip 116.
   MEASURED at 1:50 PM MT on build 3 (scratch scripts, nothing built or changed):
   - THE TRUNK'S FRONT TO THE TABLE'S NEAR EDGE (no sleeve; the table stand-in is a disc of radius 0.6 m, 0.662 to
     0.752 m high, its near edge at y -0.259). At rest the nearest point is a button, 0.9 mm; the waistcoat 4.1 mm;
     the trousers 19.5 mm; the jacket's trunk 32.4 mm; the shirt 106.6; the tie 128.3. At the deepest leans (laugh 2
     step 7, lean 24; idle 2 step 21; pull-in-the-pot 1 step 6; push-the-pot 1 step 11): a button 0.6 mm (1.7 at
     idle 2), the waistcoat 2.7 mm (3.6), the jacket 31.5 to 32.0 mm (18.8 at idle 2 step 21). 0 points inside.
   - THE CHIN OVER THE COLLAR AND THE KNOT (the head's points before the mount and 0.06 m or more under it, 0.02 m
     or more over the neck cut; the set of points differs by step, since the box moves with the mount). At rest:
     tie 36.1 mm, shirt 37.7, jacket 80.8. Laugh 2 step 7: tie 104.2, shirt 95.5. Idle 2 step 21: tie 99.8, shirt
     89.3. Lean-back 2 step 14: tie 17.5 mm, SHIRT 2.2 mm, jacket 37.3.
6. C, said by the record, NOTHING BUILT, the lead rules: act D1.58 ("mouth full of peanuts": the row turns his chest
   and opens his right hand; the words name no move of the body); hands.slap (the event names no cheek; built for
   his own LEFT); use.quarters.hit and use.tonic.nothing (the events name no move; the kit asks only the flinch and
   "the man still answers").
7. D: KEY.md of the strips now says which thing each row waits for (`answer_strips.py`, `THINGS`). The laid stand-in
   cards are drawn from the step his left hand leaves them. No chip, glass, dart, coin or peanut is in any strip:
   they are the scene's.
8. `sal.answer.hands.head.sal`: ITS WORDS AND ITS MOVE DIFFER (found by measure at 1:29 PM MT; no reviewer named
   it). The row says "he sinks under the hand at once". Built, the head's mount at step 4 (`ans_head_sink`, lean 4)
   stands 17.4 mm HIGHER and 49.4 mm further back than at step 0 (`home` leans 10). A lean of 16 was
   tried on one row and NOT pushed: the mount then stands 21.6 mm lower and 43.4 mm further forward at step 4 (23.4
   mm lower at step 3), every count 0, `moveSha` 798769e3ddbe; it is line 206 of `actions.json`, `"lean": 4` to
   `"lean": 16`. Left as it is: no reviewer named it, the kit asks only "The man flinches at once", and it brings his
   head toward the player's hand. The lead rules.
9. THE OLDER LIST, section 0.4, as it stood: the close wrist pictures (NOT MADE); the stepped corner at the sleeve's
   outer elbow and the ragged front edge of the jacket (not measured); the collar with `jawOpen` at 1 (not measured);
   the 93 crossing face pairs (not mended); the upper sleeve at the deal rows (B143, stays).
10. THE 47 PERFORMANCES NOT DRAWN AGAIN after the thumb's mend (0.4 point 9): none of them drawn by me. Today's strips
    are 123 to 125 (idle 4, 5, 6), 126 to 146 and 147 to 150 (the four moves of A3 and A10, from the eye and from his right side).
11. NO REVIEWER HAS SEEN strips 123 to 150. I did not judge them.

### A.5 THE NEXT BUILDER'S LIST: reviewer r16 on strips 126 to 146 (the lead, 1:42 PM MT), row by row

r16 (fresh, files only) against the rows' words: YES 8 (131, 132, 137, 140, 143, 144, 145, 146), IN PART 13 (126 to
130, 133 to 136, 138, 139, 141, 142), NO 0. All 21 show from the player's eye (141's step 4 alone "BARELY"). No part
through the table or the seat; no cigar in two places. Its answer is the lead's file `reviewer_r16.md`. NOTHING BELOW
IS MENDED (the lead: "Do not start a mend now"). For each point: BODY (this folder's to mend), STRIP (only the
picture's: a thing not drawn), or OTHER (another owner's). The numbers are MEASURED on build 3 with `read_built.py`.

ABOUT THE STRIPS, first: a strip shows step 0 and then each DIFFERENT pose once. A pose that comes again (the way
home) is not drawn again. So idle 2 (12 held poses) shows 6 pictures and ends on step 57 (`puff_away`); sip 2 (13)
shows 6 and ends on step 33 (`glass_tilt`). No strip draws the glass, the chips, the money, the ashtray, soot or
frost; the head file's cigar stays in his mouth in every picture (the scene moves it to the hand); the face is still.

1. THE SIPS (127 to 129; sip 1, 2, 3).
   - "the left hand lies on mouth and chin with the cigar running between its fingers, so there is no room for a glass
     at the lips". The cigar between the fingers: STRIP (from step 10 the scene has it in the right hand). The hand on
     mouth and chin: BODY. `glass_up` puts the left hold 0.09 m before and 0.10 m under the mouth; at step 21 of sip 1
     the left hand's nearest point is 33 mm from the head, and the hand covers 0.58 to 0.81 of the mouth's own box at
     steps 18 to 29. To mend: ask the scene's owner the glass's height and radius, then set the hold so the rim and
     not the hand is at his lips, and read the mouth box's share again.
   - "the fist is closed with no hollow seen": BODY. The grip `cup` must stand open by the glass's radius (the
     scene's number). Not measured.
   - "head hardly tips" (129 alone tips): the trunk leans back 3 degrees at `glass_tilt` and 11 at `glass_toss` (sip
     3): that is the BODY's share. The head's own tip is OTHER: the film has 0 channels on `neck` or `head`; the face
     player turns the head.
   - THE MANAGER (1:26 PM MT): "he is not to speak with the glass or his hand at his mouth". Which line plays in a
     sip is the scene's. What the body can give, NOT BUILT: one key in the record, written by the code, with the
     first and the last step at which a hand covers the mouth's box (sip 1: left hand, steps 18 to 29; the right hand
     covers 0.000 at steps 18 to 33). `read_built.py --mouth` measures it today on the built file, 6 s a step.
   - 127 and 128 share five pictures, 127 and 129 four: sip 2's swirl (steps 14 to 23) is small in the picture (r16
     saw one pose at step 17). BODY, if the lead wants the three told apart sooner.
2. THE ANTES (134 to 136; ante 1, 2, 3).
   - "a hand that touches or pokes a thing from above/behind; no fingers go round a stack": ante 1's own words are
     "pushes one stack over the line with two fingers and taps it once", so the poke is the row. The stack: STRIP. At
     step 5 the right hand's lowest point is 1.3 mm over the table. BODY only if the lead wants a grip round the stack.
   - 135 and 136 "leave the table at once", "No carry along the table after the touch-down": by their words ante 2
     lifts the stack and lets it fall (the hand 156 mm over the table at step 11) and ante 3 flips it in from where
     he sits. No carry is asked. The pinch closes on nothing: its opening against the chip's width is NOT MEASURED
     (the chip's size is the scene's). BODY after that number.
   - 135 and 136 share their step 5 (both start on `ante_pinch_grab`): BODY, small: give ante 3 its own take.
3. IDLE 2 (126).
   - "open and pointing, not a pinch" over the table: the poses `ash_reach` and `ash_tap` ask the grips `pinch` and
     `pinch_tap`, with the palm down; the cigar that would be in the pinch is not drawn there (STRIP). Whether the
     pinch reads as one with the cigar in it is UNKNOWN until the scene's picture. At step 26 the right hand's lowest
     point is 81 mm over the table.
   - "no hand goes to the cards to square them": idle 2's words ask no squaring (it takes the cigar and taps the
     ash). The strip's key gave one line for every idle row ("the ashtray, in the row that taps the ash; the deck, in
     the row that squares it"), and r16 read both for 126. STRIP: the key's wording, mine (`THINGS` in
     `answer_strips.py`); idle 2 waits for the ashtray only.
   - "the last picture has the hand still up": STRIP (step 57 is the last different pose; he is home at step 61).
4. THE MONEY (142, hands.cash): "The hand stays flat and open (never closes on anything)": the row's words are "his
   right hand goes out flat over it, draws it in". `ans_cash_reach` and `ans_cash_draw` ask the grip `flat`. BODY if
   the lead wants the hand to close on the money at the draw (one word in one pose, then every count and the strip).
5. THE PAT ON HIS HEAD (141, hands.head): "Nothing ties it to the head: no hand goes to the head, the head does not
   duck or pull away from above". BODY: A.4 point 8 is this from the measure's side (the "sink" lifts the mount 17.4
   mm; a lean of 16 lowers it 21.6 mm, tried, not pushed). The head's own duck is OTHER (the face player).
6. CALL THE ANTE 1 (133): "Nothing else marks a call" and "about one hand-height above the table". BODY, and the row
   is mine (N3): its words are "pats the felt toward the middle twice with his flat right hand", and the hand does not
   reach the felt: its lowest point is 122.5 mm over the table at step 5 and 72.5 mm at step 8 (`ante_pat_down`, hold
   z 0.84). To mend: bring `ante_pat_down` to about 3 mm over the table (rest stands at 3.6 mm), read the table's
   count, then the strip. The call itself (a word, a look) is the scene's and the face's.
7. IN EVERY STRIP.
   - "the right wrist bent down about a right angle in 132 (steps 36, 40)": shuffle 2, poses `deck_hold` and
     `deck_square`. MEASURED on the built bones (1:50 PM MT), the angle from the forearm's line, right hand: to the
     hand's bone 36.0 degrees at step 36 and 19.8 at step 40 (35.2 with the hand flat on the table at step 0); to the
     first bones of the index and middle fingers 53.2 and 58.2 (step 36), 58.0 and 57.8 (step 40); to their last
     bones 93.7 and 101.7 (step 36), 127.6 and 127.7 (step 40). So the right angle r16 sees is the wrist, the
     knuckles and the fingers' curl added up, not the wrist joint alone (the record's `wristBendDeg` for the row is
     38.4 right, 43.5 left). BODY, if the lead wants the hand flatter over the deck: the grip of those two poses.
     Shuffle 1 (the reviewers' A7), the same measure, right hand: step 20: 34.8, 69.7 and 68.8, 140.4 and 140.9;
     step 40: 31.2, 53.7 and 57.5, 101.9 and 108.0.
   - "the black gap between shirt collar and jacket in the forward leans" (126 steps 21 and 26, 130 step 7, 144 step
     6, 146 step 5): BODY: A.3 point 9, the open ring between the two collars; the eye looks deeper into it when he
     leans. To mend, on the lead's word: a facing that closes the ring, in the shirt's or the jacket's material.
   - "the pocket square cut by the lower edge of the left sleeve" (127 steps 16 and 21 and the like): BODY.
     MEASURED on the built file (1:50 PM MT; the faces of `sal_jacket` whose points go most with a bone of the left
     arm, against the faces of `sal_pocket_square`). Sip 1: at step 0, 11 pairs of faces cross (the square sits in
     cloth that goes with `upper_arm_L` already at rest) and those faces hide 6 of the square's 132 points from the
     player's eye; at step 16 (`glass_up`), 19 pairs cross and 51 of 132 are hidden; at step 21, 11 pairs and 6; at
     step 33, 0 pairs. Sip 3 step 17: 0 pairs. The shirt's cuff and the hand cross it at none of these steps. So
     at step 16 the upper sleeve's cloth passes through the square as the arm lifts; it is not only a sleeve seen
     before it. No count of the Counts line watches the square against the sleeve. To mend: weigh the square's
     pocket and the cloth round it to the trunk and not to the upper arm, then read the pairs again (0 asked).
   - "the hair above his ear is a flat brown band with a straight top edge": OTHER (the head file).
8. LAUGH 2 (130), THE FIRE (138), THE EXTINGUISHER (139): by r16's words the body's part is there (the trunk rocks
   and the hand comes down; one held pose leaning back with the palm up; turned away with the palm before the
   chest). What it misses is the laugh in the face, the soot, the frost and the cigar's tip: OTHER. I read no point
   of r16's on these three as the body's. I do not judge them.

### A.6 HEAD AGAINST SHOULDERS: the roads from the body's side (the manager, 1:26 PM MT: to be mended before the Look lock). NONE BUILT

What the record says (`RESULTS.md` section 2, from `shares.py`; P1 first, built second), MEASURED on pictures:
head width over shoulder width 0.5122 and 0.3654; head HEIGHT over standing height 0.1592 and 0.1591; head width
over head height 1.2343 and 0.9244; shoulder width over standing height 0.3837 and 0.4024. In metres, built: the head
file is 0.219 m wide; the sleeve tops stand 0.600 m apart; the jacket's widest row is 0.524 m; the shoulder joints
are 0.424 m apart. So by the record the head's height is P1's and its WIDTH is short (0.75 of P1's for its height);
the shoulders are 0.0187 of his height too wide (about 28 mm). ANSWERED at 1:58 PM MT in A.6.1 below: P1's 295 px
count both ears AND 43 px of cigar smoke and ground, and the code's head height stops 53 px over P1's chin. Read A.6.1
before a millimetre of this paragraph or of the roads is trusted.

| Road | What changes | What it reaches | What it moves in the body | Minutes (mine, MEASURED for the builds, the rest a guess) |
| --- | --- | --- | --- | --- |
| 1. The head's size at its mount | The head file wider and not taller (about 1.34 times across: 0.219 to 0.293 m). The head builder's file, not this folder's. A plain scale at the mount cannot do it: it would make the head taller too (0.1591 is P1's share already) | 0.5122 only together with road 2; alone 0.293 / 0.600 = 0.488 | THE COLLAR follows by itself: the build reads the neck's half width at the head's cut and adds `shirt.collarClearM` (today 0.076 + 0.012 = 0.088), if the neck widens with the head. THE HANDS AT HIS HEAD (147 to 150, hands.hair/H1.15, G5.04, the shield): their places are offsets of 0.082 to 0.13 m from the mouth's place and would stand INSIDE a head 0.146 m in half width: 7 poses to set again, `handInHead` reads it. THE CIGAR'S TAKE and the glass: their places hang on the head file's cigar and mouth places and follow by themselves if the head's builder keeps those nodes; the face's box and the mouth's box widen, so the shares are read again. THE SLEEVES: nothing. No bone of the body moves, so the other rows keep their `moveSha` | one full build 9 to 10; the 7 poses with their trials and strips 30 to 40; the test's two limits (0.25, 0.06 m) read again 5. About 50 |
| 2. The shoulders' width | `body.json`: `trunk.profile` at 1.13 and 1.18 m, the shoulder joints, the sleeve tops, 0.600 to about 0.572 m (P1's share of his height) | alone 0.219 / 0.572 = 0.383. It cannot reach 0.5122 alone: that asks 0.428 m, narrower than the jacket itself | EVERYTHING WITH AN ARM: the bones' rest places change, so every one of the 133 rows gets new keys and a new `moveSha`; the hands keep their asked places (they are places in the room), the elbows do not; THE SLEEVES in the trunk (B143's numbers, at rest and at the deal) move; the jacket's collar and lapels and the opening at the neck (A.3 point 9) are cut again; the hands at his head keep their gap to the head; the cigar's take keeps its place; the scene's owner reads every row again | the edit and a trial of all rows 20 to 30; one full build 9 to 10; each row whose count is not 0 after it 5 to 10 (how many: UNKNOWN); the strips of all 123 moves about 30. About 90 to 120 |
| 3. Both | Road 2 first (the body is then P1's by its own share), then the head 0.293 m wide on it | 0.293 / 0.572 = 0.5122 | Both lists. In this order the hands at his head are set once, on the final head | About 150, two full builds |

From the body's side road 1 is the larger share of the number and the smaller work here; it is the head builder's
work and the look's. Road 2 alone moves the number from 0.365 to 0.383. The lead rules.

#### A.6.1 What `shares.py` counts, and four lengths by one rule (the lead, 1:53 PM MT). MEASURED 1:54 to 1:58 PM MT, nothing built

BY THE CODE (`shares.py`, 116 lines). The figure is every pixel that differs from the plain ground (the three
colour differences summed: over 80 on P1, over 14 on the built still). The neck row is the narrowest row of the
outline between 0.10 and 0.30 of the standing height. HEAD HEIGHT is the top row down to that neck row: not the chin.
HEAD WIDTH is the widest row of the WHOLE outline over the neck row, from its leftmost to its rightmost pixel:
whatever stands in that row is counted, skin or not. SHOULDER WIDTH is the whole outline's width at 0.24 of the
height: the sleeves are in it.

BY THE PIXELS (P1's copy `out/work/sal/ref/P1.png`, first figure, columns 112 to 915, rows 173 to 1673; x and y are
the whole picture's):
- P1's head width, 295 px, is row y 306, from x 386 to x 680. The left end is the OUTER EDGE OF THE EAR at picture
  left (colour 133, 89, 80). The right end is CIGAR SMOKE (colour 189, 183, 181; the ground is paler): in that row
  the head's own run is x 386 to 637 (252 px, ear to ear), then 29 px of plain ground, then smoke from x 667 to
  680. So 43 of the 295 px are ground and smoke. The ears are counted, the jowls are
  not in that row, there is no hat, the hair bands lie inside the ears' span.
- P1's head height, 239 px, ends at y 411, the narrowest row, which lies ON THE JOWLS just over the collar. The fold
  under the chin is at y 464 (the darkest row of the middle columns x 500, 520, 540: y 463, 466, 463). So the code's
  head height is 53 px short of P1's chin.
- The built still (`out/work/sal/stills/standing.film.front.png`, rows 56 to 803): the code's 110 px is row y 111,
  x 265 to 374, EAR TO EAR, no smoke (the built man has none). Its neck row is y 174, at the chin (taken at y 176).
- So the two numbers of the record that looked equal and unequal are both off: the head HEIGHT shares 0.1592 and
  0.1591 compare P1's crown-to-jowl with the built crown-to-chin; the head WIDTH share of P1 has smoke in it.

ONE RULE, the same on both pictures (rows picked by eye from a ruled copy, the ends read from the pixels; a "head
run" is the unbroken run of figure pixels through the head's middle column):
1. with the ears: the widest head run in the rows of the ears;
2. without the ears: the widest head run in the rows under both ear lobes and under the cigar, over the collar
   (the jowls; at the ears' own rows the ear hides the cheek's edge on both pictures);
3. over the ears: the widest head run in the rows over the ears' tops (the hair band is in it), given as a second
   reading of "without the ears";
4. crown to chin: the top row of the head to the chin's lowest row (P1: the darkest row of the fold, plus or minus
   3 px; built: there is no fold in the still, the row where the outline stops narrowing, plus or minus 4 px, which
   is 8 mm);
5. shoulder corners: on each side, going down from the neck row, the first row where the outline, having gone out
   by more than 1.5 px a row, goes out by less than 1 px a row over the next 1 percent of the height; the width is
   between the two corner pixels (the sleeve's top is in it, the arm's fall is not).

| Length | P1 px (row, x to x) | P1 share of standing (1501 px) | Built px (row, x to x) | Built share (748 px) | Built metres (1.494 m standing, 2.0 mm a pixel) | P1's share on a 1.494 m man | P1 over built |
| --- | --- | --- | --- | --- | --- | --- | --- |
| The code's head width (for the record) | 295 (y 306, 386 to 680) | 0.1965 | 110 (y 111, 265 to 374) | 0.1471 | 0.220 | 0.294 | 1.336 |
| Head with the ears | 255 (y 318, 384 to 638) | 0.1699 | 110 (y 111, 265 to 374) | 0.1471 | 0.220 | 0.254 | 1.155 |
| Head without the ears, under the lobes | 220 (y 407, 405 to 624) | 0.1466 | 93 (y 153, 274 to 366) | 0.1243 | 0.186 | 0.219 | 1.179 |
| Head over the ears, hair band in | 233 (y 274, 396 to 628) | 0.1552 | 97 (y 106, 272 to 368) | 0.1297 | 0.194 | 0.232 | 1.197 |
| Crown to chin | 292 (y 173 to 464) | 0.1945 | 121 (y 56 to 176) | 0.1618 | 0.242 | 0.291 | 1.202 |
| Shoulder corners apart | 532 (y 492, 248 to 779) | 0.3544 | 280 (y 220, 180 to 459) | 0.3743 | 0.559 | 0.530 | 0.947 |
| The code's shoulder width (sleeves in, for the record) | 576 (y 533) | 0.3837 | 301 (y 235) | 0.4024 | 0.601 | 0.573 | 0.954 |

Ratios, P1 then built: head with the ears over the shoulder corners 0.479 and 0.393; without the ears 0.414 and
0.332; head with the ears over crown-to-chin 0.873 and 0.909; without the ears 0.753 and 0.769.

What the numbers say, and no more (no picture was judged):
- by this rule the built head is short of P1 in BOTH ways, by about the same share: 1.155 to 1.197 across, 1.202
  crown to chin. The record's "the height is P1's already, only the width is short" came from the neck row and does
  not hold by this rule; the record's 1.336 across had the smoke in it.
- a plain scale of the head at its mount by about 1.18 would then move both lengths toward P1's shares (0.220 to
  0.259 m with the ears, 0.242 to 0.285 m crown to chin). Road 1's "wider and not taller, 0.219 to 0.293 m" is
  WITHDRAWN as written; whether one number or two (across, and up) is asked is the head builder's and the lead's.
- the shoulder corners are 0.0199 of his height wider than P1's (0.559 m against 0.530 m, about 30 mm, 15 mm a
  side); road 2's size stands, read at the corners and not at the sleeves.
- UNKNOWN: the lens. P1 is a drawn picture; the still is a camera's. Shares along one row of one picture hold;
  a width against a height carries the lens. UNKNOWN: the chin on the built still to better than 8 mm.
- OPEN for the next builder, not done (no mend now): `shares.py` should leave smoke out (a run not joined to the
  head) and take the chin, not the neck row; `RESULTS.md` section 2 then changes. MEASURED by a search: no file under
  `tests/` or `src/` reads `shares.json` or `headWidth`; only `results.py` and `shares.py` do.

Files (not in git, on this machine): `out/work/rule/head_rule.png` and `.jpg` (the ruled sheet, P1's copy at the
left, the built still at the right, each line numbered with its pixels), `out/work/rule/head_rule.json` (every row
and end), `out/work/rule/p1_grid.png`, `built_grid.png` (the ruled copies the rows were picked from). Scratch
scripts `/tmp/rule1.py` to `/tmp/rule3.py`, `/tmp/grid.py` are not kept.

### A.7 Every command of today, with its minutes (MEASURED on this machine, 4 cores)

| Command | Minutes |
| --- | --- |
| `bash pipeline/blender/sal/make_body.sh` (the full build; it ends with `results.py`) | 8 min 34 s alone; 13 min with two strip runs beside it; 9 min 26 s with one strips run of 4 rows beside it |
| A trial of all 133 rows, counts only: `.tools/blender/blender --background --factory-startup --python pipeline/blender/sal/build_body.py -- config/showcase.json pipeline/blender/sal/body.json <out> --pose=seated --level=film --actions=pipeline/blender/sal/actions.json` | 1 min 6 s |
| The same with `--only=<id>,<id> --export` (a few rows, and the file to read back) | 13 to 25 s |
| The same with `--only=... --stills --strips --side --stripSize=448 --samples=12 [--stripFov=60 --stripSideM=2.4]` | 1 min 40 s for 2 rows; 8 min 53 s for 35 rows with a full build beside it |
| `python3 pipeline/blender/sal/answer_strips.py <trial> <out> sal. --one --first=<n> --names=<performance>,...` | 20 s for 19 strips |
| `.tools/blender/blender --background --factory-startup --python pipeline/blender/sal/read_built.py -- <body.glb> out/work/look/ict_facekit/sal-head.film.glb <out.json> <performance>:<step>,... [--neck] [--mouth]` | 2 to 5 s; with `--mouth` about 6 s a step |
| `python3 pipeline/blender/sal/results.py out/work/sal` (RESULTS.md again from the records) | under 5 s |
| `npx tsc --noEmit` | 10 s |
| `npx vitest run tests/blender.sal.test.ts` | 0.4 s |
| `npx vitest run` (the whole, once, alone) | 9 min 54 s (1:34:57 to 1:44:51 PM MT, at b90f161a, build 3 on the machine): 144 files passed of 144; 1,566 tests passed, 2 skipped, 0 failed. `tests/engine.headset.test.ts` did not time out |

A trial copy of the folder outside it (`out/t/sal/`, never added to git) let me try rows while a full build ran: the
build reads the folder's own files, so nothing there is edited while it runs.

### A.8 Exact next steps for a fresh owner, in order

1. Section 6, step 0 as it stands: merge `origin/main` (always with both messages), `npm ci`, the full build, and read
   the Counts line of `RESULTS.md` section 5: every count 0, `touchTried` 6 of 6, `handInHeadTried` 2 of 2,
   133 performances. `npx vitest run tests/blender.sal.test.ts` must pass on the built file (9 tests).
   Of the older sections: the colours (0.0, and section 6 step 1), the cigar's key (0.3, "THE RECORD HAS NO KEY"),
   the take of idle 2 (0.0) and the 14 rows of 0.3's table that are Sal's own (the puffs, the squaring, the ante,
   the keys) are DONE today; where those sections still call them open, this section holds.
2. Tell the scene's owner, in one message, any change of the record's shape, of a node or of a file's sha256.
3. The lead's rulings that are waited for: head over shoulders (A.3 point 10); the dark bands (A.3 point 9: the open
   ring could be closed by a facing between the two collars, on the lead's word); the sink of hands.head (A.4 point
   8); C (A.4 point 6). The rows of `parts/PARTS.json` for the ante and the keys are with the lead (A.2).
4. A.5, row by row (the points marked BODY; the pat of call-the-ante 1 and the sink of hands.head are one pose
   each), then A.4 in its order: A2, A7, A8, A9, then B (measure first), then the older list. A.6 on the lead's word.
5. Mend one row at a time: try it in a copy with `--only`, read every count, then the whole 133 rows, then the full
   build. Edit `actions.json` by hand, one item a line; never write it out again from code.
6. Do not change a deal row's steps, `round`, `cardLeaves` or `handsMeetThePile`; move no target; never write
   `sal.json`; keep the material names; keep `shows` in every row and the counts of A.3 point 3.


## 0. Today, by sal_body_four (10:37 AM MT on). Read this before the older sections

Commits of mine on this branch: 69725caa (the draw tools and the first strips), 91fb20ae (16 answers with a move of
their own; a hand against the head in depth), d7c51154 (today's mends; pushed with the merge ed027e27), and the
commit that holds this file (this file only; no built thing changed after ed027e27). Where a line of sections 1 to 8
gives a number of the 9:22 AM build, the number of today is here and in `RESULTS.md`.

### 0.0 The open table, first (the lead, B209, 11:56 AM MT). All MEASURED on the last build unless marked

| Open | Number | Where |
| --- | --- | --- |
| The upper sleeve in the trunk at the six deal rows, deeper than at rest | 0.0723 to 0.0740 m; it was 0.0655 to 0.0723 m at 91fb20ae. It went UP when the hands were moved apart | deal 1 to 3, deal-the-draw 1 to 3. B143: the upper sleeve stays; not a count of the Counts line |
| The forearm's turn | 172.0 degrees (use.ball.head, right); 170.3 (use.clippers.newhair, right and left); 168.3 (use.tonic.grow and G5.13, right and left) | the rows with the hands over his head. No number is ruled |
| The wrist's bend | 81.8 degrees (deal.1, right); 81.4 (use.hairspray.spray, right); 79.5 (deal.3 and deal-the-draw.3, right); 74.5 (call-the-ante.3, right); 71.4 (lean-back.3, right) | no number is ruled |
| The close wrist pictures (five largest turns, five largest bends) | NOT MADE | |
| Collar band against the head's neck | 93 pairs of faces cross, with no point of either inside the other | the back and sides of the neck, 0.12 to 0.167 m behind the chin's lowest point, 0.021 to 0.026 m under it |
| Rows with a step where a hand is before his face | 11 of 126, all kept by B134: idle 2, look-at-his-cards 1 and 3, ask-for-cards 1, sips 1 to 3, show-his-cards 1, swap-cards 1, A9.13, G5.04 | `handBeforeFaceSteps` |
| The colours of the 8 materials | screen values written into the linear field: a FAULT of the file (the lead, B209). Not mended: section 6, step 1 | `build_body.py`, line 878 |
| The collar with `jawOpen` at 1 | NOT MEASURED | |
| Idle 2, the take of the cigar | `sal_hold_R` moves 31.68 mm from step 4 to step 5 (the step past the pose, then the pose). The return was mended (0.00 mm from step 48 to 49); the take was not | read on the built glb |

### 0.1 The last full build

MEASURED on the full build of 11:40 to 11:54 AM MT (film level, every step of 1/15 s of every performance):

| What | Number |
| --- | --- |
| Performances in the file | 126; longest 4.867 s |
| The Counts line of `RESULTS.md`, section 5, word for word | Counts, MEASURED, of 126 performances: 0 with a layer fault; 0 with a point 0.002 m or deeper in the table stand-in; 0 with a reach that stops short; 0 where the rule that keeps the sleeves out of the trunk moved a wrist off the place the pose asks (most 0.0000 m); 0 with a hand point deeper than 0.002 m in the trunk; 0 with a lower-sleeve point deeper than 0.002 m in the trunk; 0 with a hand or sleeve point in a thigh. |
| A hand before his face from the player's eye | 11 of 126 performances have such a step, all kept by B134: idle-at-the-table.2, look-at-his-cards.1, look-at-his-cards.3, ask-for-cards.1, sip.1, sip.2, sip.3, show-his-cards.1, swap-cards.1, A9.13.1, G5.04.1 |
| A hand inside his head, in depth | 0 performances over 0.002 m; deepest 0.0000 m |
| A hand inside the other hand, in depth | 0 performances over 0.002 m; deepest 0.0008 m (sal.action.shuffle.1) |
| The shirt inside the head, in depth | 0 performances with a point over 0.002 m; deepest 0.0000 m; most crossing face pairs at one step 93 |
| The measures' own trials | `touchTried` 6 of 6 true; `handInHeadTried` 2 of 2 true |
| Upper sleeve in the trunk (B143: stays) | deepest 0.0752 m (sal.act.G5.04.1, step 4) |
| Different moves by `moveSha` | 116 among the 126; 33 among the 33 answers |
| Triangles, points, meshes, materials | film 29700, 15280, 10, 8 |
| Seated eyes, head top | 1.302 m, 1.407 m |
| Same input, same file | {"first": "36ddc6814cc4cd3ca0613f43ab53b3a0693ce77eb3ca3eef8de46957dc159c81", "second": "36ddc6814cc4cd3ca0613f43ab53b3a0693ce77eb3ca3eef8de46957dc159c81"} |


### 0.2 What was mended today, in the lead's order (each MEASURED before and after on a trial of all 126)

1. THE THUMB (`body.json`, `hand`): its three bones were 0.1155 m long together, longer than the forefinger
   (0.0979 m). Now 0.0393, 0.0318, 0.0271 m: 0.0982 m. Its root and its direction are as before (a try that moved
   the root put 2 hand points under the shirt cuff, so it was taken back). Every hand in every performance is drawn
   with this thumb.
2. THE OPEN HAND (`actions.json`, `grips`): `open` now bends the thumb [6, 8, 6] degrees. A new grip `open_wide`
   is used by `act_hands_out` and `act_hands_to_head`. Counts: `open` in 28 poses, 32 performances; `open_wide` in
   4 poses, 5 performances; one or the other in 37 of the 126 performances.
3. THE DART CATCH (`act_catch_hold`, used by G3.04 and `sal.answer.use.darts.hit.sal`): a new grip `dart`, the palm
   turned. The forearm's turn at the catch was 105.3 degrees and is 3 degrees.
4. ONE PART IN ANOTHER, IN DEPTH (new, `actions.py`, `_measure_touch`; `README.md`, "One part in another"). At every
   step of every performance: points of one hand inside the other hand, and points of the shirt inside the head.
   The build first tries the measure on 6 cases with a known answer (`touchTried` in the record) and stops if one
   fails. Before: 34 performances had a hand in a hand over 0.002 m; the shirt had 22 points in the head, deepest
   0.0083 m. Now: 0 and 0. How: the keys `apart` (each wrist outward, metres) and `lift` (the right wrist up) on a
   pose. 29 poses carry one. They are not passed on through `base`.
5. THE COLLAR (`body.json`, `shirt.collarBelowEyesM` 0.146 to 0.158): 0 shirt points in the head in every step.
   93 pairs of faces of the shirt and the head still cross with no point of either inside the other: at the back
   and sides of the neck, 0.12 to 0.167 m behind the chin's lowest point and 0.021 to 0.026 m under it. The head
   measured is the mesh `head` of `out/work/look/ict_facekit/sal-head.film.glb`, looking straight ahead, mouth
   shut; the cigar and the eyeballs are not in it. With `jawOpen` at 1: NOT MEASURED (UNKNOWN).
6. THE HANDS AT HIS MOUTH (idle 2 and the three sips): a hand was 0.0148, 0.0152 and 0.0192 m inside the head. Now
   0 in all 126. `puff_reach`, `glass_grab`, `glass_up` and `glass_tilt` hold the hand further from the face.
7. ANSWERS WITH A MOVE OF THEIR OWN: hands.pat (he looks, then waves it off with his right hand), temper.sal.2,
   hands.cutter, hands.grab.cards. Their step counts changed: pat 22 to 32, cutter 23 to 27, grab.cards 25 to 27,
   temper.sal.2 28 to 40. No other performance changed its length.
8. THE DEAL AND THE SHUFFLE (the lead, 11:12 AM MT): the hands stand apart in the poses below. Every `cardLeaves`,
   `handsMeetThePile` and `round` row is the same as before, step and seconds (36 rows compared: 0 differ). The
   rows carry no place (card, step, seconds, node, to, pose), so the table is of the poses:

   | Pose | Before | After |
   | --- | --- | --- |
   | `deck_pick` (deal 1 to 3, shuffle 1 and 3, deal-the-draw) | right hand on the deck in the left | right hand 0.052 m higher, over the deck, its own hold [-0.19, -0.36, 0.93] |
   | `deck_pick_low` (shuffle 2 only) | (was `deck_pick`) | wrists 0.044 m apart each |
   | `deck_hold` | as `deck_pick` | right wrist 0.052 m higher |
   | `deal_to_left`, `deal_to_self` | | lift 0.016; apart 0.032 |
   | `deal_lay_left`, `deal_lay_self` | | apart 0.088; apart 0.03 |
   | `deal_spin_left`, `deal_spin_player`, `deal_spin_self` | | lift 0.04; lift 0.04; apart 0.04 |
   | `deck_square` | | lift 0.072 |
   | `shuf_hold`, `shuf_lift`, `shuf_drop` | | lift 0.048, 0.02, 0.052 |
   | `riffle_set`, `riffle_up`, `riffle_push` | in the push the hands came together | apart 0.044, 0.04, 0.044: in the push the hands do NOT come closer than in the set |
   | `cut_lift`, `swap_pick` | | apart 0.016, 0.072 |

   The deck stays in the left hand (`sal_hold_L`) in all of them. Three beats carry a fourth number 0 (no step
   past the pose): `deck_square` in deal.2, `deal_spin_player` in deal.3 and deal-the-draw.3. The step counts are
   the same. Other older poses with a hand in a hand, moved the same way: `fold_lay` 0.014, `pot_pat` 0.036,
   `lean_back_belly` 0.06, `potpush_you_over`, `_set`, `_go` 0.052, `act_shield` 0.068, `peek_flat` and
   `peek_flat_lift` 0.088, and `table` (left hand at x 0.158).
9. THE CIGAR'S RETURN IN IDLE 2 (from the scene's owner, 11:39 AM MT): the beat that brings the hand back to the
   mouth carries a fourth number 0. MEASURED on the built glb (the node `sal_hold_R`, by the file's own numbers):
   the hand is on the pose at step 48 and moves 0.00 mm from step 48 to 49 (before: 21.33 mm, the scene owner's
   number). The record still names step 49 (`held`).
10. THE FOURTH NUMBER OF A BEAT (0: no step past the pose). The rows that use it: idle 2 (`puff_reach`, the return);
   deal.2 (`deck_square`); deal.3 and deal-the-draw.3 (`deal_spin_player`); G5.13, H1.15, use.clippers.newhair,
   use.tonic.grow and hands.hair (`table`, after `act_hands_out`). deal.2's `round` (steps 12 to 53, 41 steps,
   2.7333 s) and its length (73 steps) are as at 91fb20ae: MEASURED, compared row by row.

### 0.3 Read from the code, for the scene's owner (STATED unless marked)

- A BEAT is `[pose, steps of change, steps held]` or with a fourth number. `timeline()` in `actions.py` adds one
  step after the change that stands past the pose by `rules.overshootShare` of the way; the fourth number sets that
  share for the beat (0: the step stands on the pose).
- THE HELD THING. This file carries no card, no glass, no cigar and no money. The record says when the left hand
  has laid its cards down and taken them up: `cardsDown` and `cardsUp`, each row `{step, seconds, node
  'sal_hold_L', pose}`; 17 performances have a `cardsDown` (MEASURED on the record).
- THE CIGAR. It is the head file's mesh. This file holds no cigar; my stills draw the head file as it is, so in my
  pictures the cigar stays at his mouth and the pose `cigar_out` shows an empty hand. No code of mine moves it. The
  scene hangs the head's cigar on `sal_hold_R` between the take and the return (the lead, B209).
  THE RECORD HAS NO KEY that names the step the cigar leaves the mouth or the step it is back. What it has is `held`
  and `heldNames` (the first step of each held pose). Read from them, for the four performances that take it out:

  | Performance | His right hand is at the cigar (the fingers close) | The hand is away with it from | The hand is back at the mouth | The hand leaves again |
  | --- | --- | --- | --- | --- |
  | `sal.action.idle-at-the-table.2` | step 5 (`puff_reach`) | step 12 (`cigar_out`) | step 49 in the record (`puff_reach`); on the pose from step 48 | step 58 is `home` |
  | `sal.action.sip.1` | step 9 (`glass_grab`) | step 16 (`glass_up`) | step 37 (`glass_grab`) | step 44 is `table` |
  | `sal.action.sip.2` | step 9 (`glass_grab`) | step 14 (`glass_swirl_a`) | step 54 (`glass_grab`) | step 61 is `table` |
  | `sal.action.sip.3` | step 9 (`glass_grab`) | step 14 (`glass_up`) | step 24 (`glass_grab`) | step 30 is `table` |

  In every other performance no hand takes the cigar (STATED: no other row's beats name `puff_reach`, `cigar_out` or
  `glass_grab`). `cigarAtTheHoldNode` in the record moved today with `puff_reach`.
- NEW KEYS in each row of the record: `touch`, `wristBendDeg`, `forearmTurnDeg`, `handInHeadM`, `handInHeadPoints`,
  `handInHeadSteps`, `cardsDown`, `cardsUp`; at the top: `touchTried`, `handInHeadTried`.
- THE MATERIAL NAMES (the lead, B202, 11:43 AM MT: kept stable from now; a rename is named to the lead first). From
  `body.json`, `names`; `build_body.py`, `make_material`, line 878, writes the three numbers as they stand into the
  Principled `Base Color` with no change from screen values to linear light. So: yes, they are screen fractions in
  the linear field. The look's own materials are put on by these names in the browser.

  | Material | Meshes | The plain colour in the file |
  | --- | --- | --- |
  | `sal_clay_skin` | `sal_body` | 0.80, 0.52, 0.42 |
  | `sal_cloth_shirt` | `sal_shirt` | 0.86, 0.80, 0.64 |
  | `sal_cloth_tie` | `sal_tie` | 0.42, 0.14, 0.20 |
  | `sal_cloth_pinstripe` | `sal_waistcoat`, `sal_jacket`, `sal_trousers` | 0.34, 0.27, 0.33 |
  | `sal_button` | `sal_buttons` | 0.16, 0.12, 0.14 |
  | `sal_cloth_square` | `sal_pocket_square` | 0.90, 0.88, 0.84 |
  | `sal_leather_shoe` | `sal_shoes` | 0.03, 0.03, 0.035 |
  | `sal_metal_ring` | `sal_ring` | 0.83, 0.62, 0.22 |

  8 materials, 10 meshes, 0 textures.
- `src/scenes/sal/built/PLAYED.md`, section C, on `origin/agent/scene-sal`: 14 rows whose performance says
  something else. THE LIST TO BUILD (the lead, B209): none of the 14 has a performance of its own in this file.

  | Row of the game | Plays today | The nearest this file has |
  | --- | --- | --- |
  | ante #0, #1, #2 | `push-a-bet` 1, 2, 3 | `sal.action.call-the-ante` 1 to 3, but in them he calls FOR the ante (points at the felt; raps and opens a palm; his finger goes round the table). He pays nothing in them |
  | match the keys #0 | `push-a-bet.1` | none |
  | puff his cigar #2 | `idle-at-the-table.3` | the puff is `idle-at-the-table.1` (one performance); `sal.action.his-tell.1` is the faster puff. A second and a third puff: none |
  | square the deck #0 | `idle-at-the-table.1` | the pose `deck_square` inside deal.2 and shuffle.1 |
  | shoot his cuffs #0 | `idle-at-the-table.1` | none |
  | smooth his jacket #0 | `idle-at-the-table.1` | `sal.action.lean-back.3` (his right hand at his lapel) |
  | fix his hair #0, #1, #2 | `idle-at-the-table` 1, 2, 3 | none |
  | play with his chain #0 | `idle-at-the-table.1` | none. This file has no chain |
  | drum the rail #0 | `idle-at-the-table.1` | `idle-at-the-table.3` shifts his weight and drums his fingers |
  | eat a peanut #0 | `idle-at-the-table.1` | none |

- B148 (fresh reviewers see each different move at least once). On the files of this commit the 33 answers are 33
  different moves by `moveSha` (they were 21 at the third builder's hand-over). Strips 38 to 70 cover all 33, one
  move each, in the file's order (strip 38 is use.lighter.flame, strip 70 is temper.sal.3; `KEY.md` beside them
  names each). Strips 77 to 82 are the deal 1 to 3 and deal-the-draw 1 to 3; strips 83 to 101 are call 1 to 3, raise 1 to 3, fold 1 to 3, sip 1 to 3, look-at-the-player 1 to 3, C2.09, D1.58, G3.04, H1.15; strips 102 to 119 are push-a-bet 1 to 3, ask-for-cards 1 to 3, laugh 1 to 3, shuffle 1 to 3, call-the-ante 1 to 3, C6.02, D2.10, G5.13; strips 120 to 122 are idle 1 to 3. All of these are on the files of this commit. Made by:
  the trial command of section 3 with `--only=sal.answer --stills --strips --side --stripSize=448 --samples=12`
  into `out/work/d1`, then `python3 pipeline/blender/sal/answer_strips.py out/work/d1 out/work/d1/strips
  --first=38`. Strips 1 to 37 and 71 to 76 were drawn on older files (69725caa, 91fb20ae).

### 0.4 Open, with its measure

1. THE WRIST, THE SLEEVE AT THE DEAL, THE COLLAR BAND, THE COLOURS: the table of section 0.0.
2. THE REVIEWERS' POINTS 5 AND 8 (11:00 AM MT), none measured: the stepped corner at the sleeve's outer elbow; the
   black patches beside the neck; the ragged front edge of the jacket. All three are the body's. The upper sleeve
   in the trunk is B143's and stays. The dark patch round the ear is on the head file, which is not this folder's.
3. THE COLLAR WITH THE MOUTH OPEN (`jawOpen` at 1): not measured.
4. THE 93 CROSSING FACE PAIRS of the collar band and the neck of the head (0.2, point 5): no point is inside; not
   mended.
5. THE ROWS THE REVIEWER FOUND "IN PART": ball.head, quarters.hit, hairspray.spray, hands.head. The kit asks no
   more than the flinch (`kit/13-SHOP.md`, section 6: "The man flinches at once."), so the moves were left. The
   `what` of hands.slap now names the cheek the move is built for: his own LEFT.
6. THE HAND THAT CLOSES ON NOTHING (reviewers' point 10): the money, the glass and the cigar are the scene's.
7. WHICH ROWS SHARE A MOVE. The 33 answers have 33 different `moveSha` (two rows are one move when every step of
   the one is every step of the other); the 126 performances have 116. That is a count of step lists, not of
   pictures: two rows with different lists can still show much the same picture. 10 answers take the act of their
   line by the kit's words ("An act that both name is done once", `kit/13-SHOP.md`, section 6): lighter.flame
   (C9.03), darts.hit (G3.04), camera.shot (G3.14), clippers.sides (G5.07), tonic.grow (G5.13), hands.fist (H1.04),
   hands.drink (H1.10), hands.hair (H1.15), grab.cigar (H1.16), temper.sal.3 (H2.02).
8. FROM THE SCENE'S OWNER, still to come: a table of the seconds the game gives each paced action against the
   performance's seconds. No seconds were changed for it.
9. STRIPS NOT DRAWN AGAIN today after the thumb's mend: 47 of the 126 (79 were drawn again: strips 38 to 70 and 77 to 122). Not drawn: look-at-his-cards 1, 2, 3; pull-in-the-pot 1, 2, 3; lean-back 1, 2, 3; look-at-another-man 1, 2, 3; top-up-his-money 1; show-his-cards 1; swap-cards 1; check 1; his-tell 1; push-the-pot 1, 2, 3; A9.13; A11.07; B5.01; C6.20; C8.02; C8.04; C9.03; C11.01; C11.04; C11.05; D1.20; D2.34; D2.38; E2.01; E5.04; E8.06; G3.14; G4.08; G4.22; G5.04; G5.07; G5.15; H1.04; H1.10; H1.16; H2.02; H2.03. Their numbers are in `RESULTS.md`; their pictures on the action sheets of the full build (`out/work/sal/sheets/`) are of today's files, at sheet size.

## 1. What the third builder pushed (9:37 AM MT). TODAY: the numbers of the last build are in section 0.1

All in `pipeline/blender/sal/`, plus one line in `package.json` (`"sal:body"`, not changed by me). `sal.json` is the
head builder's and was never written. The files and what each is: `README.md`.

MEASURED on the last full build (9:22 to 9:28 AM MT, film level, every step of 1/15 s of every performance; the head
is the one on `main` at 3b25ed4c):

| What | Number |
| --- | --- |
| Performances in the file | 126 (126 animations, 5166 samplers, 0 not STEP, 0 keys off the grid, 0 channels on `neck` or `head`, longest 4.8 s) |
| Layers | 0 points through over all 8 pairs; 0 performances with a layer fault |
| Belly and all else against the table stand-in | 0 performances with a point 0.002 m or deeper; deepest 0.0000 m |
| Reach short | 0 performances; no target was moved |
| Hand in the trunk, lower sleeve in the trunk | 0 points and 0 points; deepest 0.0001 m (hand, sal.answer.hands.grab.glass.sal.1) and 0.0 m |
| Wrist moved by the trunk rule | 0 performances (before B134: G5.07 0.0662 m, G5.13 0.0191 m) |
| A hand before his face from the player's eye | 11 of 126 performances have such a step, all kept by B134: idle 2, G5.04, the three sips, look-at-his-cards 1 and 3, ask-for-cards 1, show-his-cards 1, swap-cards 1, A9.13. Most: G5.04 right hand 0.2612 m over the chin's line, 17 of 30 steps |
| Upper sleeve in the trunk | deepest 0.0752 m (sal.act.G5.04.1, step 4), 62 points deeper than at rest by more than 0.002 m; at rest 0.0666 m. Not mended |
| Triangles | film 29700, rough 10068 |
| Seated eyes, head top, standing height | 1.302 m, 1.407 m, 1.494 m (`hipAboveSeatM` 0.023, B72, not moved) |
| Same input, same file | b65ede25f253 and b65ede25f253: the same |
| Rows of `parts/PARTS.json` for Sal | 86 of 90 have the performances they ask: all 23 `sal.action.*`, 31 of 34 `sal.act.*`, 32 of 33 `sal.answer.*` (see section 2, point 1, before counting the answers). Counted apart (B143): actions and acts 54 built, 51 with a move and 3 holds; answers 32 built, 31 with a move and 1 hold. Before the answers: 54 of 90. 4 are STAND-INS (`sal.act.E5.04`, `H2.02`, `H2.03`, `sal.answer.temper.sal.3`: built, not the act's performance) |

The built files are in `out/work/sal/` (git-ignored) and are not committed: the recipe is. At the Look lock, and not
before (the lead, B91), they go to `public/assets/men/sal-body.film.glb` and `sal-body.rough.glb`.

What I did, in the order of the lead's brief (each MEASURED before and after):

0. HIS REACH (the manager's call M43; commit 1b2b78d): `reach_roads.py` writes `REACH-ROADS.md` and `reach/`: four
   roads (as built; more lean; a half rise; standing at his place), each with how far short his hands stop of the pile's
   far edge, the pile's middle, the player's money and the ashtray, the belly's depth in the table stand-in, and stills
   from the player's eye. Nothing is built into the game for any road. The solver has a key that moves the hips for these
   stills only (`hips` in a pose; no pose of `actions.json` uses it).
1. A HAND BEFORE HIS FACE, C6.20 and E8.06 (commit 0885c72). A new measure (README, "A hand before his face").
   `sal.act.C6.20.1`: right hand 0.1822 m over the chin's line for 13 of 57 steps, now 0: the left hand lifts and turns
   the glass. `sal.act.E8.06.1`: 0.2016 m for 18 of 32 steps, now 0: the chest and shoulders rise and fall.
2. THE WRISTS AND THE SLEEVE (commit 3348f73): `wristMovedSteps` and `upperSleeveDeepestStep` in the record,
   `--stepStills`, the stills in `job2/`. G5.07 and G5.13 were then mended under B134 (below) and the trunk rule moves
   no wrist in any performance now. G5.04's upper sleeve: read, not mended (the lead, 9:01 AM MT: "not mended, as you
   read my rule; the still goes to a reviewer with the body").
3. B134 (the lead, 9:01 AM MT), the seven rows with a hand before his face: `RESULTS.md` section 5 has the table with
   each row's own words word for word, whether they ask a hand at his face, and the number before and now. Mended, same
   step count, every other check 0: idle 1 (44 steps), G5.07 (26), G5.13 (32), H1.15 (31), G3.04 (27). Kept because the
   words ask it: idle 2 ("takes the cigar out", "puts it back": right hand 0.2044 m, 16 of 68 steps) and G5.04 ("wiping
   his eyes": right hand 0.2612 m, 17 of 30 steps). Kept by the ruling's part (a): the three sips and the card rows
   (0.013 to 0.044 m).
4. THE 14 ACT ROWS that were not built, in the kit's order: A11.07, C2.09, C6.02, C8.02, C11.01, C11.04, C11.05, D1.58,
   G3.14, G4.08, G4.22, H1.10, and H2.02 and H2.03 as named STAND-INS (he reaches toward the player's money as far as he
   can from his chair and draws his hand back; nothing is built beyond his reach, B108). Twelve of these rows name no
   move of the body in their words: the smallest move that fits the words was built, and G4.08, G4.22 and H1.10 are a
   hold at home (the act is the face's). Which is which: `actions.json` `notBuilt` and `RESULTS.md` section 5.
5. THE DEAL'S ROUND (the lead, B112 and B133): the key `round` in the record of the three `sal.action.deal`
   performances, beside `cardLeaves` (shape not changed). deal.1: steps 12 to 42 (30 steps, 2.0 s); deal.2: 12 to 53
   (41, 2.7333 s); deal.3: 10 to 31 (21, 1.4 s); `times` 5. Five rounds with the ways in and out once: 183, 237 and 141
   steps (12.2, 15.8, 9.4 s). The game's code that plays the round five times is not built (the engine's owner's).
   `cardLeaves` rows exist for all three `sal.action.deal` and all three `sal.action.deal-the-draw` performances (card,
   step, seconds, node `sal_hold_R`, to, pose); `handsMeetThePile` exists for the three pull-in-the-pot, the three
   push-the-pot and E5.04. No deal performance lacks its rows (MEASURED on the record).
6. THE 33 ANSWERS (`sal.answer.*`, `script/shop_events.json`; built 9:21 AM MT, after heartbeat 3), one performance
   each, in the file's order, every check 0 on the first trial. READ SECTION 2, POINT 1, BEFORE COUNTING THEM: 23 of them
   are my reading of `kit/13-SHOP.md`, section 6, and many share one move.

## 2. What is not built, not mended, or UNKNOWN. Read this first

1. TODAY: the 33 answers were drawn move by move and sent to the lead's reviewers three times; 20 rows got a move of
   their own (16 in 91fb20ae, 4 today); the 33 rows now have 33 different `moveSha`; "THE SAME MOVE UNDER SEVERAL
   NAMES" below no longer holds (section 0.4, point 7). The rest of this point is the third builder's, as written.
   THE 33 `sal.answer.*` ROWS WERE MADE IN ONE PASS, AND NO REVIEWER HAS SEEN THEM. Built 9:21 AM MT, 36 minutes before
   my limit. The lead, 9:27 AM MT: they stay in, and they are still the next owner's first job (B143). What each is, with the kit's words it rests on, is its `what` in `actions.json` and in
   `RESULTS.md` section 5.
   - 10 take the move of the act of their moment's line of Sal's (`kit/13-SHOP.md`, section 6: "An act that both name is
     done once"): lighter.flame (C9.03), darts.hit (G3.04), camera.shot (G3.14), clippers.sides (G5.07), tonic.grow
     (G5.13), hands.fist (H1.04), hands.drink (H1.10: a hold, "he has not moved"), hands.hair (H1.15), grab.cigar (H1.16),
     temper.sal.3 (H2.02: a STAND-IN, B108).
   - 23 have no act in words. Built is what `kit/13-SHOP.md`, section 6, says of the man: "The man flinches at once";
     "The gentlest; often only a look"; "He holds on, pulls back or covers them"; "he pulls back or pushes it away";
     "Then he warns"; "Money the player throws at a man is the man's to keep". Four new poses carry them: `ans_flinch`
     (lean back 7 degrees, shoulders up), `ans_flinch_big` (11), `ans_flinch_side` (5, with 4 to one side), `ans_duck`
     (lean forward 7, shoulders up).
   - THE SAME MOVE UNDER SEVERAL NAMES: 5 rows share the flinch back (ball.hit, quarters.hit, hands.peanut, hands.cards,
     hands.throw), 5 the duck (ball.head, clippers.bald, clippers.newhair, tonic.nothing, hands.head), 3 the larger flinch
     (hairspray.fire, firecrackers.single, extinguisher.blast), 3 the flinch to one side (hairspray.spray, clippers.skin,
     hands.slap). 21 different lists of beats for 33 rows; and hands.cutter and grab.cards hold the pose of grab.cigar
     (`lean_back`) for other lengths, hands.pat and temper.sal.2 one pose (`toward_player`) for other lengths. Whether one
     move may serve several rows is the lead's to say.
   - UNKNOWN: which way the thing comes from. Every flinch is the same whichever side the player throws from; the side
     flinch goes one way only. UNKNOWN: which performance the game plays for an event, and whether an answer and its
     line's act are one animation or two (no code names `sal.answer` yet: MEASURED by a search of `src/` and `tests/`).
   - I did not read `kit/13-SHOP.md` sections 1 to 4, 7 and 9, nor `kit/11-TALK.md`, nor most of
     `kit/addenda/001-shop-lines.md`.
   - SEEN on action sheets 9 to 11 at sheet size, no judgement: `ans_flinch`, `ans_flinch_side` and `ans_duck` stand
     close to the home pose (his head a little higher or lower in the frame, the hands where they were); the larger
     flinch and `lean_back` show his head higher and smaller. In grab.glass his left hand stands at the glass's place
     on the felt, thumb up; there is no glass in this file to see it against.
   The table at the end of this file (section 8) sets each row beside its moment and its line.
2. THE UPPER SLEEVE IN THE TRUNK: not mended. The sleeve is set into the trunk by the build, so at rest its points lie
   up to 0.0666 m inside the trunk's solid. In the actions the deepest is 0.0752 m (sal.act.G5.04.1, step 4), 62 points deeper than at rest by more than 0.002 m. The still at that step from the
   player's eye: `job2/G5.04-step004-near.jpg` and `job2/G5.04-step004-v1.jpg`. Whether it reads as a fault is a
   reviewer's to say.
   The lead, B143 (9:24 AM MT): it "stays as it is".
3. SEEN on `job2/G5.04-step004-near.jpg`, not hunted (the lead, 9:01 AM MT), cause UNKNOWN, one line each:
   - a saw-toothed edge at his left shoulder;
   - a notch on the lapel over the pocket square;
   - a ragged edge at the left thumb.
4. HIS REACH (B108 and M43). Nothing on the table moves for his reach and nothing is built beyond it. What plays until
   Brandon's word: `sal.action.pull-in-the-pot` with his hands at the pile's NEAR edge when he wins; `sal.act.E5.04`,
   `H2.02` and `H2.03` are named stand-ins. The four roads and their numbers: `REACH-ROADS.md`; the first measure:
   `REACH.md`. From the manager (8:55 AM MT), by way of the lead (9:01 AM MT), for the record, nothing to build: Sal's
   reach is with Brandon as one question ("Keep Sal seated?") with reach-01, 04, 06, 08 and the table; until his word
   the stand-ins play and nothing is built for any road. "One thing meanwhile, when it costs nothing: once Vince's body
   exists, the yardstick made exact (his hand to the player's money and to Sal's side of the pile), so that the answer
   can be acted on the hour it comes. Vince's body and acts are not shaped for it before then." That yardstick is NOT
   MADE: Vince's body is not mine and I did not measure it.
5. THE HEAD AGAINST P1 (`shares.py`, `RESULTS.md` section 3b), on the head now on `main`. Like for like, P1's copy
   against the build: head height over standing height 0.1592 against 0.1591 (-0.0001); hand over head height 0.9749
   against 0.9454 (-0.0295); shoulder width over standing height 0.3837 against 0.4024 (+0.0187); hand over standing
   height 0.1552 against 0.1504 (-0.0048); the neck row and the row under the neck within 0.001. More than 0.05 off: head
   width over shoulder width 0.5122 against 0.3654 (-0.1468), and head width over head height 1.2343 against 0.9244
   (-0.3099). Both are set by the head's width, which is the head builder's (B104: the head stays built to F1): no part
   of `body.json` sets it and nothing was mended. The lead, B143: B104 stands, `body.json` is not touched, and the number
   goes to the head's builder as a measure to make on the head with hair and ears on: on the build the head's widest row
   is 110 px against shoulders 301 px; P1's share gives 154 px, 1.40 times; width over height 1.2343 on P1 against 0.9244.
   THE RULE, for the head's builder to run on F1 (`shares.py`, `measure()`; the same rule reads P1's copy and the build):
   - The figure is every pixel that differs from the plain ground. A row counts when more than 1 in 100 of its pixels are
     figure. The standing height is the top such row to the lowest. A row's width is its leftmost figure pixel to its
     rightmost (so the ears, the hair and the glasses' arms count, and so would a cigar that sticks out sideways).
   - The neck row is the narrowest row between 0.10 and 0.30 of the height. The head's height is the top row to the neck
     row. The head's width is the widest row from the top to the neck row.
   - The shoulder width is the figure's width at 0.24 of the standing height. On P1 no line is drawn between head and
     collar: the head's edge is the figure's own edge on the widest row over the neck row, nothing else.
6. THE STANDING OUTLINE (`outline.py`): the numbers of the last build are in `RESULTS.md` section 3. Not worked on by me.
7. TODAY: there is a check of a hand against the head in depth (91fb20ae) and of a hand against the other hand and
   the shirt against the head (today): section 0.2, points 4 to 6. All 0. Still no check of a finger against a finger
   of the same hand, nor of a hand through what it holds (this file holds no thing). The third builder wrote:
   A HAND AGAINST THE HEAD in depth: still no check. The new measure is on the picture's plane from the player's eye; it
   does not say whether a hand passes through the head. UNKNOWN for G5.04, G5.07, G5.13, H1.15, the sips and idle 2.
   Nor a finger against a finger, nor a hand through what it holds.
8. PUSH THE POT TO THE PLAYER has 0.0075 m of way (the second builder's number, not measured again by me: STATED).
9. THE DEALT CARD (B97): the record gives the step and the node (`cardLeaves`) and now the round; no code reads either
   yet (STATED by the engine's owner). A man who is out gets no card: the performance still plays his beat.
10. A MERGE WITHOUT THE TRAILER: e114c8f (the merge of `main` 3d90552 into this branch) was pushed with git's own
   message and no trailer line. The lead, 9:01 AM MT: it "stands as it is (nothing is rewritten)". Every merge after it
   carries both `-m` lines.
11. NOT READ by me: `kit/03-METHOD.md`, `kit/06`, `kit/07`, `kit/shared/quality-bar.md`, most of `kit/02-SUBJECT.md`
   (I read line 54) and of `kit/14-FACES.md` (I read lines 40 and 51), and the `sal.` rows of `parts/PARTS.json` other
   than through `results.py`. So "the kit's order" for the act rows is the order of `script/lines.json` (STATED), and
   the smallest body move for the twelve rows is my reading of each row's `detail` and `how`, not a kit rule.
12. THE NEW POSES were looked at by me only on the strips at sheet size; I do not judge them. The sheets go to the
    lead's reviewers.

## 3. Every command, with its minutes (MEASURED on this machine, Dec 2, 4 cores)

From the repo's root.

| Command | What | Time |
| --- | --- | --- |
| `bash pipeline/blender/install.sh` | Blender with no window, once | not timed by me (it was on the machine) |
| `bash pipeline/blender/look/fetch_templates.sh` | the head's starting file, once on a fresh clone; step 0 of `make_body.sh` runs it when it is missing | not timed by me |
| `rm -rf out/work/look/ict_facekit` | before the first build, and whenever the head's scripts change on `main` (`pipeline/blender/look/`): step 0 builds the head only when its file is missing | at once |
| `bash pipeline/blender/sal/make_body.sh` (or `npm run sal:body`) | everything from text: head if missing, copies of the pictures, standing and seated stills, both levels, the pose pictures, the other seat number's stills, outline, shares, V1 measures, sheets, the film file a second time for the sha256, `RESULTS.md` | 6 min 47 s with 79 performances (8:47 AM MT); 5 min 39 s with 93 (9:05 AM MT); 5 min 49 s with 126 (9:22 AM MT, the last build) |
| `bash pipeline/blender/sal/make_body.sh quick` | the two files and the checks, no pictures; then `python3 pipeline/blender/sal/results.py out/work/sal` for `RESULTS.md` | 1 min 18 s |
| `.tools/blender/blender --background --factory-startup --python pipeline/blender/sal/build_body.py -- config/showcase.json pipeline/blender/sal/body.json out/work/sal_dbg --pose=seated --level=film --actions=pipeline/blender/sal/actions.json` | a trial into a side folder: every performance measured, no file, no picture; read `out/work/sal_dbg/record.seated.film.json` | 31 to 36 s |
| the same with `--poses` | one line of checks for every pose (`grep "^POSE"`) | 10 to 36 s more |
| the same with `--only=<part of an id> --stills --strips --samples=12` | one row with its pose pictures | about 1 min 30 s |
| the same with `--stepStills=<performance>:<step, deep or moved>` | one step from the player's eye, room.v1's frame and a near one | inside the 1 min 30 s |
| `python3 pipeline/blender/sal/reach_roads.py` | the four roads of his reach: `REACH-ROADS.md` and the stills in `reach/` | about 4 min; with `nostills` 1 min 45 s |
| `python3 pipeline/blender/sal/reach_measure.py` | the first measure of his reach: `REACH.md` | not run by me (the second builder: under 50 s) |
| `python3 pipeline/blender/sal/make_sheets.py out/work/sal seat_p1` | Sal from the seat beside the copy of P1 (it also runs in `make_body.sh`) | not timed alone by me (the second builder: 2 s) |
| TODAY: `bash pipeline/blender/sal/make_body.sh` | the full build | 6 min 59 s alone (the build of 91fb20ae); 14 min 13 s beside two to three other Blender runs (11:40 to 11:54 AM MT) |
| TODAY: the trial command (above) on all 126 with the new measures | the record and the POSE lines | 1 min 15 s alone; about 2 min 20 s beside another Blender |
| TODAY: the same with `--poses --spread` | for each pose with a hand in a hand, the smallest `apart` and `lift` that clear it (`grep "^SPREAD"`) | inside the trial's time |
| TODAY: the same with `--only=<part of an id> --stills --strips --side --stripSize=448 --samples=12` | the rows drawn from the player's eye and from his right side | 6 performances about 2 min; 33 about 8 min beside other work |
| TODAY: `python3 pipeline/blender/sal/answer_strips.py <out> <out>/strips [part of an id] --first=<number>` | one strip for each different move, with `KEY.md` and `CHECKS.md` | a few seconds |
| TODAY: the hand alone, before and after, in each grip (a work script in `out/work/hs/`, not committed) | one sheet | about 4 min |
| `npx tsc --noEmit` | printed nothing | about 2 s |
| `npx vitest run` | the whole suite, once, alone on the machine (TODAY, 11:57 AM to 12:04 PM MT, on ed027e27, nothing beside it but text edits) | 6 min 56 s. 128 files passed of 129, 1 FAILED; 1,434 tests passed, 3 skipped (1,437). The failed file: `tests/engine.headset.test.ts` (the engine's, not this folder's): `TimeoutError: page.waitForFunction: Timeout 120000ms exceeded` at line 181, so its 5 tests were not counted. Run alone right after (12:04 to 12:06 PM MT, 1 min 39 s): 1 file passed, 5 tests passed. Cause of the timeout in the whole run: UNKNOWN. The third builder's last whole run (750a09e5): 126 files passed of 126 |

Run Blender in the foreground of the command. A job sent to the background and left is killed when the command ends.
Two Blender runs side by side (`&` and `wait`) are fine on 4 cores.

How a row is built and checked (what I did for each row I touched):

1. Write the poses and the beats into a copy of `actions.json` in `out/work/` (a beat is `[pose, steps of change, steps
   held]`; the length is 2 lead steps, plus for each beat the change, 1 more if the change is over 0, and the hold).
2. Run the trial command on the copy. Read the row in the record (`actions.performances[]`): `layerPointsThrough`,
   `throughPoints`, `tableWorstM` (under 0.002), `reachShortM`, `wristMovedByTrunkRuleM`, `inTrunkPoints` and
   `inThighPoints` (hand and lower sleeve), `handBeforeFaceSteps`.
3. Only when every one is 0 does the row go into `actions.json`. No row is half mended.
4. A hand that must go up beside or over his head goes by a pose that holds it outside the head's half width first
   (`act_hands_out`, `act_head_side_out`): one step of it on the way up and one on the way down.

## 4. Rulings that hold

- B72: `hipAboveSeatM` 0.023. The eye line is not chased. B79: nothing of Sal is scaled to V1; his proportions are held
  against P1. B104: the head stays built to F1.
- B108, M43: the ashtray stays where T puts it; nothing on the table moves for his reach; nothing is built into the game
  beyond his reach; the stand-ins play until Brandon's word; the roads are stills and numbers only. "The half rise stays
  a picture only" (the lead, 8:20 AM MT).
- B97, B100: the deal stands; the card leaves his hand over his own side of the felt and the game moves it; the table's
  folder is the engine's owner's. B112, B133: the round (section 1, point 5).
- B134 (the lead, 9:01 AM MT): a row whose own words ask a hand or a thing at his face keeps it; where they do not, the
  hand passes outside the head's half width or under the chin's line, same step count, every other check kept.
- B143 (the lead, 9:24 AM MT): the readings of B134 stand (G5.04 and idle 2 ask a hand at his face; the five mends
  stand); the measure keeps the line of the top of his head; a hold at home counts as built and is counted and named
  apart; B104 stands and the head's width goes to the head's builder as a measure; the 33 answers are the next owner's
  first job; the upper sleeve in the trunk stays as it is.
- B130: close only the browser you started, by its own handle or process id. I started no browser.
- B91: the body's files go to `public/assets/men/` at the Look lock and not before.
- `sal.json` and the head's file are read at build time; their numbers are never copied into `body.json`.
- `cardLeaves` and `handsMeetThePile` keep their shape; tell the lead before any change to it.
- TODAY (the lead, 11:00 to 11:43 AM MT). Hand in hand, shirt in head, hand over the pocket square: measure at every
  step of all 126 and mend what is over 0.002 m. The hands may move apart in the deal's and the shuffle's poses if
  every `cardLeaves` and `handsMeetThePile` row keeps its step and its seconds and the deck stays in the hand that
  holds it. The thumb is mended once where the shape is made. The collar's front is lowered until no shirt point is in
  the head. The wrist: no number is ruled; the bend and the turn stay in the record. `cardsDown` and `cardsUp` as
  built. One flinch as the first beat of an answer: taken. A new measure is first tried on a case with a known answer.
  Where the kit asks no more than the flinch, the move is left. "Your own count over the 126 performances is the one
  that stands."
- B202 (the lead, 11:43 AM MT): the scene puts the look's materials on by this file's material names; the stripe is
  the world's; no material is changed for it; the names are kept stable and a rename is named to the lead first.
- From the engine's owner (10:44 AM MT): which side of Sal a thing comes from is not set: UNKNOWN, not built.


## 5. For the face player and the browser

Not changed by me; the second builder's notes hold (STATED, read back from the glb at every build, `RESULTS.md` section
5, the last table): `sal_head_mount` hangs under the bone `head` at the head file's own origin; `sal_hold_L` and
`sal_hold_R` hang under `hand_L` and `hand_R`, 0.07 m from the wrist along the fingers and 0.03 m off the palm; no
action carries a key on `neck` or `head`. New from me: in idle 1 and in E8.06 the cigar stays in his mouth for the whole
performance (no hand takes it), and in C6.20 the glass is in his LEFT hand (`sal_hold_L`). In H2.02 and H2.03 his right
hand is empty for the whole performance: the money's move is the game's and is not built.

WHAT A HOLD IS IN THE FILE (the lead, B143; for the scene's owner). The holds: `sal.act.G4.08.1`, `sal.act.G4.22.1`,
`sal.act.H1.10.1` and `sal.answer.hands.drink.sal.1`. MEASURED on the film file of the last build: each has 41 channels, all `rotation`, one for each bone the actions pose; every sampler is STEP and has two keys, at 0 s and on the last step (1.7333 s for G4.08 and G4.22, 2.1333 s for H1.10, 1.2 s for hands.drink); the two keys of every channel are the same numbers, and they are the home pose, the same numbers as the first key of a performance that starts at home (read against `sal.act.C11.01.1`). No translation, no scale, no key on `neck` or `head`.
Read in `actions.py`, `write_actions`: every animation has one rotation channel for each bone the actions pose, with a
key on step 0, a key on each step where the pose changes and a key on the last step, so that the animation has the
performance's length. In a hold no step changes, so each channel has two keys, both the home pose (forearms on the rail,
the cards up in his left hand). It is not empty and it carries no move.

DOES HIS BREATH GO ON UNDER AN ACT?
- In the built file: no animation carries a breath of its own, other than idle 1 and E8.06, where the chest's rise IS the
  act. No action keys `neck` or `head`. So if the game plays one animation of this file alone, his body does not breathe
  during it, and during a hold nothing of the body moves at all.
- The code that plays the built file: NOT THERE TO READ. No file under `src/` names `sal-body` or loads this glb
  (MEASURED by a search, 9:24 AM MT). So for the built body the answer is UNKNOWN.
- The puppet that plays him today (`src/scenes/sal/puppet/pose.ts`, `poseOf`, lines 420 to 446 at 346d8fb4; read, not
  run: STATED): the idle life is "laid on top" of what the action tells at every step. The breath is
  `idle.breathM` times a sine of the tick (0.007 m every 3.6 s in `src/scenes/sal/character.ts`) and goes into the trunk
  with no test of which action plays. So there the breath goes on under every act and under a hold.
- `src/faces/CONTRACT.md` says "the scene turns its shoulders by face.shoulders and its chest by face.breath": the faces'
  breath is for the scene to lay on the chest. Whether it will be laid on this file's bones: UNKNOWN, not built.

## 6. Exact next steps for a fresh owner, in order

TODAY'S LIST, first:

0. Step 0 of the third builder's list below (merge, the head if `pipeline/blender/look/` changed, the full build),
   then read the Counts line and section 5's "One part in another, in depth" of `RESULTS.md`: every count 0,
   `touchTried` 6 of 6.
1. THE COLOURS (the lead, B209: step 1 of this hand-over). The fault: `build_body.py`, `make_material`, line 878,
   `bsdf.inputs['Base Color'].default_value = (*colour, 1)` writes `body.json`'s `names` colours, which are screen
   values, into a field that is read as linear light. So the file's colours draw lighter than `body.json` says.
   The change: turn each of the three numbers from a screen value to linear light before it is written
   (c <= 0.04045: c / 12.92; else ((c + 0.055) / 1.055) to the power 2.4), for all 8 materials. `body.json` keeps
   its screen values. Line 1063 (`standin_card`) uses the same function: check whether that card is in the built
   file before changing its colour.
   The test: read the built `sal-body.film.glb`, each material's `pbrMetallicRoughness.baseColorFactor`, and hold it
   against `body.json`'s colour turned to linear light, to 0.002, for all 8 names of section 0.3. `tests/` is not
   this folder: ask the lead where the test lives, and it needs the built file (`out/work/sal/` is git-ignored).
   Then one full build; the file's sha changes, no `moveSha` does. Tell the scene's owner: it still draws six of
   the eight from this file (shirt, tie, square, buttons, ring, shoes).
2. The reviewers' word on today's strips (38 to 82 and the ones after) and on the hand sheet. Mend what they name, one
   row at a time, whole.
3. The open list of section 0.4, in its order: the wrist's close pictures (five largest turns, five largest bends);
   the sleeve's elbow, the patches beside the neck and the jacket's front edge, each with a measure first; the collar
   with `jawOpen` at 1; the 93 crossing face pairs.
4. Draw again the performances not drawn after the thumb's mend (section 0.4, point 9).
5. When the scene's owner sends the table of seconds (section 0.4, point 8): answer it; change no seconds without the
   lead's word.
6. How a pose with a hand in a hand is cleared: run the trial with `--poses --spread`, read the `SPREAD` line, write
   `apart` or `lift` on the pose, run the trial again, read `touch` in the record. If the fault is on the way between
   two poses and not in a pose, give the beat a fourth number 0. Never add a beat to a deal performance: it moves
   `round` and the `cardLeaves` steps.
7. Idle 2, the take of the cigar: give the first `puff_reach` beat a fourth number 0 if the scene's owner asks the
   hand still at step 4 (section 0.0, last row); it needs a full build and a word to the scene's owner.
8. The 14 rows of the game with no performance of their own (section 0.3, the list to build): on the lead's word
   only, one row at a time, each through every check.

THE THIRD BUILDER'S LIST (its steps 1 and 5 are done; the others stand):

0. `git fetch origin && git merge origin/main -m "Merge origin/main into agent/blender-sal" -m "Co-authored-by:
   Perplexity <noreply@perplexity.ai>"`. If `pipeline/blender/look/` changed: `rm -rf out/work/look/ict_facekit`. Then
   `bash pipeline/blender/sal/make_body.sh` and read the Counts line of `RESULTS.md` section 5: every count must be 0
   (the wrist count too, now).
1. The 33 answers (the lead, B143: the next owner's first job). They exist in one pass (section 2, point 1). Give their
   sheets (action sheets 9 to 11, and the last three rows of sheet 8) to a reviewer first, then make each row its own, in this order:
   a. The 7 rows with words of their own and one move each already: hands.grab.glass, hands.grab.cards, hands.grab.money,
      hands.cutter, hands.cash, hands.pat, temper.sal.2. Mend what the reviewer names.
   b. The 16 rows that share four moves, by the part of him and the side the thing comes from: the head (ball.head,
      hands.head, clippers.bald, clippers.newhair, tonic.nothing); a thrown thing from the front (ball.hit, quarters.hit,
      hands.peanut, hands.cards, hands.throw); the large ones (hairspray.fire, firecrackers.single, extinguisher.blast);
      the side (hairspray.spray, clippers.skin, hands.slap: the player sits in front of him, so say which side with the
      engine's owner).
   c. The 10 that take a line's act (lighter.flame, darts.hit, camera.shot, clippers.sides, tonic.grow, hands.fist,
      hands.drink, hands.hair, grab.cigar, temper.sal.3) last: they change only when the act of their line changes.
   HOW ONE ANSWER ROW IS MADE, start to finish, with its minutes:
   - Read its words: `when` in `script/shop_events.json`; its moment in `script/moments.json` and the line's `detail` in
     `script/lines.json`; what the man does in `kit/13-SHOP.md`, sections 5 and 6. About 2 minutes (STATED).
   - Copy `actions.json` to `out/work/<folder>/trial.json`. Write the pose (a `base`, then `lean`, `side`, `twist`,
     `shrug`, and for a hand `hold` or `at`, `dir`, `palm`, `elbow`, `grip`) and the performance (`id` the row's id in
     `parts/PARTS.json`, `what` in plain words with the kit's words it rests on, `beats`). About 2 minutes (STATED).
   - Run the trial command of section 3 on the copy with `--poses`: 39 s for all 126 performances (MEASURED, 9:21:27 to
     9:22:06 AM MT); read the POSE line and the row in the record. Every number must be 0, the face steps too unless the
     row's own words ask a hand at his face (B134). Each new try is another 39 s.
   - Draw the row: the trial command with `--only=<id> --stills --strips --samples=12`, about 1 min 30 s; look at the
     strip; send it, do not judge it.
   - Put the row into `actions.json`; `bash pipeline/blender/sal/make_body.sh` (5 min 49 s); the sheets and `RESULTS.md`
     to the lead. One row alone, with one try: about 12 minutes, 6 of them the full build (STATED: a sum of the
     numbers above). My 33 rows took one pass of writing and one trial, because 26 of them use poses that were already
     measured and the 4 new poses move no hand.
2. The reviewers' word on the sheets of this build (the lead has them): the five rows mended under B134, the 14 act rows,
   the 33 answers, G5.04's sleeve still. Mend what they name, one row at a time, whole.
3. His reach: wait for Brandon's word ("Keep Sal seated?"). Do not move a target and build no road before it. When
   Vince's body exists: the yardstick (section 2, point 4), with Vince's builder.
4. The three lines seen on G5.04's still (section 2, point 3) and the upper sleeve (point 2), if a reviewer names them.
   The smallest try for the sleeve: the elbow's swing weighing the upper rings as it does the lower (`solve()` in
   `actions.py`, where `sleeveOutOfTrunk` picks the swing).
5. A check of a hand against the head in depth (section 2, point 7): the head's meshes are loaded at build time
   (`HEAD_OBJS`); measure the hand's points against them as `_solid_depth` does against the trunk.
6. The game's side of the round and of `cardLeaves`: the engine's owner's, not this folder's.
7. After the Look lock: commit the built files to `public/assets/men/`, then ask the lead to change the states in
   `parts/PARTS.json`.

## 7. Rules I kept, and the one I broke

TODAY (sal_body_four). No paid service, no credential, nothing bought. No browser started. `references/approved/` was
not opened for writing; `git status --short references/approved` printed nothing before every commit. Merge only, no
rebase, no force; every merge with both `-m` lines. No number of the kit or the config was relaxed and no test
weakened. Only `pipeline/blender/sal/` was written, never `sal.json`. Processes closed: only my own, by their process
numbers (one full build of mine that held a wrong `actions.json`, and one draw). Broken: heartbeat 3 carried a time
(11:31) that I wrote without reading the clock; it went out at about 11:28. And for about two minutes `actions.json`
on disk (never committed) held a beat that changed deal.2's `round`; it was taken out before any commit.

The third builder wrote:

No paid service, no credential, nothing bought. No browser started. `references/approved/` was only read: copies are in
`out/work/sal/ref/`. `git status --short references/approved` printed nothing before every commit. Merge only, no
rebase, no force. No number of the kit or the config was relaxed and no test weakened. Only `pipeline/blender/sal/` was
written, never `sal.json`, never `package.json`. Disk free at the end: 14G. Broken once: the trailer on the merge
e114c8f (section 2, point 10).

## 8. The 33 answers beside their moments and lines (made before the answers were built; read from `script/shop_events.json`, `script/moments.json` and the record)

| Row | When (script/shop_events.json, word for word) | Moment | Sal's lines in that moment, each with its act in its own words | Performance of that line's act in the file |
| --- | --- | --- | --- | --- |
| `sal.answer.use.lighter.flame.sal` | The player holds the lighter's flame out to Sal's cigar | C9.m02 | C9.03 "he leans in" | `sal.act.C9.03` |
| `sal.answer.use.darts.hit.sal` | A dart the player threw reaches Sal | G3.m03 | G3.04 "he catches it" | `sal.act.G3.04` |
| `sal.answer.use.ball.head.sal` | The ball bounces off Sal's head | G3.m08 | G3.09 "" | G3.09: none |
| `sal.answer.use.ball.hit.sal` | The ball bounces off Sal and he does not catch it (off Sal's head it is use.ball.head.sal) | none: "no line answers, only what the man does" | | none |
| `sal.answer.use.quarters.hit.sal` | Quarters the player threw reach Sal | none: "no line answers, only what the man does" | | none |
| `sal.answer.use.camera.shot.sal` | The camera flashes with Sal nearest the middle of the picture | G3.m13 | G3.14 "he turns his head the other way" | `sal.act.G3.14` |
| `sal.answer.use.hairspray.spray.sal` | Hairspray lands on Sal | G4.m03 | G4.04 "" | G4.04: none |
| `sal.answer.use.hairspray.fire.sal` | The ball of fire reaches Sal. Raised after use.hairspray.fire | G4.m05 | G4.08 "sooty, his cigar burning brighter" | `sal.act.G4.08` |
| `sal.answer.use.firecrackers.single.sal` | A single firecracker the player threw goes off at Sal | none: "no line answers, only what the man does" | | none |
| `sal.answer.use.extinguisher.blast.sal` | The extinguisher's blast reaches Sal | G4.m14 | G4.22 "frosted white, his cigar is out" | `sal.act.G4.22` |
| `sal.answer.use.clippers.sides.sal` | The clippers cut the grey at the sides of Sal's head, before the tonic has grown his new hair | G5.m05 | G5.07 "a hand goes to the side of his head" | `sal.act.G5.07` |
| `sal.answer.use.clippers.bald.sal` | The running clippers pass over the bald top of Sal's head, before the tonic has grown his new hair | G5.m06 | G5.08 "" | G5.08: none |
| `sal.answer.use.clippers.newhair.sal` | The clippers cut a strip of the hair the tonic grew on Sal | G5.m07 | G5.09 "" | G5.09: none |
| `sal.answer.use.clippers.skin.sal` | The running clippers touch Sal where he has no hair to cut, and slide off (the bald top of Sal's head is use.clippers.bald.sal) | none: "no line answers, only what the man does" | | none |
| `sal.answer.use.tonic.grow.sal` | The tonic lands on Sal's head and hair grows: his full head of hair the first time tonight, and after that whatever the clippers have cut from it | G5.m11 | G5.13 "both hands go up to it" | `sal.act.G5.13` |
| `sal.answer.use.tonic.nothing.sal` | The tonic lands on Sal's head while his new hair is whole | none: "no line answers, only what the man does" | | none |
| `sal.answer.hands.slap.sal` | The player's open hand slaps Sal's cheek | H1.m01 | H1.01 "" | H1.01: none |
| `sal.answer.hands.fist.sal` | The player swings a fast closed fist at Sal. It does not land | H1.m04 | H1.04 "he leans back out of reach" | `sal.act.H1.04` |
| `sal.answer.hands.pat.sal` | The player pokes or pats Sal's shoulder, chest or arm | H1.m07 | H1.07 "" | H1.07: none |
| `sal.answer.hands.drink.sal` | A drink the player poured or threw lands in Sal's face | H1.m10 | H1.10 "dripping, he has not moved" | `sal.act.H1.10` |
| `sal.answer.hands.hair.sal` | The player's hand touches the hair the tonic grew on Sal | H1.m15 | H1.15 "both hands shielding it" | `sal.act.H1.15` |
| `sal.answer.hands.head.sal` | The player's hand pats or rubs Sal's bald head, before the tonic has grown his new hair | C14.m01 | C14.01 ""; C14.04 "" | C14.01: none, C14.04: none |
| `sal.answer.hands.peanut.sal` | A peanut the player threw hits Sal | C6.m02 | C6.03 "1st time" | C6.03: none |
| `sal.answer.hands.cards.sal` | Cards the player threw hit Sal, and the throw is not a fold | C10.m03 | C10.07 "" | C10.07: none |
| `sal.answer.hands.cash.sal` | Money the player threw reaches Sal | C10.m01 | C10.01 "" | C10.01: none |
| `sal.answer.hands.throw.sal` | Any other thing the player threw reaches Sal | none: "no line answers, only what the man does" | | none |
| `sal.answer.hands.cutter.sal` | The player holds the cigar cutter to Sal's finger, cigar or toothpick | none: "no line answers, only what the man does" | | none |
| `sal.answer.hands.grab.cigar.sal` | The player takes hold of Sal's cigar | H1.m16 | H1.16 "he pulls his head back, the cigar in his teeth" | `sal.act.H1.16` |
| `sal.answer.hands.grab.glass.sal` | The player takes hold of Sal's glass | none: "no line answers, only what the man does" | | none |
| `sal.answer.hands.grab.cards.sal` | The player takes hold of Sal's cards | none: "no line answers, only what the man does" | | none |
| `sal.answer.hands.grab.money.sal` | The player takes hold of money in Sal's pile | B9.m03 | B9.09 "" | B9.09: none |
| `sal.answer.temper.sal.2` | Sal ends on step 2 of his temper, and the act that took him there got no line of its own | H2.m01 | H2.01 "" | H2.01: none |
| `sal.answer.temper.sal.3` | Sal, at the last step, has taken his fine from the money in front of the player | H2.m02 | H2.02 "1st time; he takes the money himself"; H2.03 "2nd time; he takes the money himself" | `sal.act.H2.02`, `sal.act.H2.03` |

Counts, MEASURED on the files: 33 rows; 9 with no moment; 24 with a moment, of which 12 have a performance in the file for every line of Sal's in that moment.
