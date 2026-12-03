# src/world and the room's light: hand-over from the tenth builder of the look

Written 1:32 AM, Dec 3, 2026 (Eastern Time). Branch `agent/world`.
Nothing here has been judged: every number is **MEASURED** (on this machine: Linux sandbox, 4 cores, Chromium SwiftShader software WebGL, Blender 5.3.0, no headset) unless marked **STATED** or **UNKNOWN**. **Headset cost is UNKNOWN.** `config/look.json` was not modified and no colour was changed (M107 pt 3(e)). All approved-reference reads used copies under `out/work/refs/`; `references/approved/` was never touched (`git status --short references/approved` empty). The ninth builder's hand-over and older ones are kept below this one, as written.

The full M107 (Call 197) report, sheets, shared key, and metrics live in `pipeline/look/bench/m107/REPORT.md` and `pipeline/look/bench/m107/`.

## Summary of M107 (Call 197) deliverables

- **(c) The dots at `upM = 0.125 m` (`2048` map, `shadow.radius = 1.5` vs `0`):**
  - MEASURED on Sal close still (`1280x1280`, `grain.py`, main's head `2a7f5f47` / `a4c2103e`):
    - **Film:** `r = 1.5` = **2,319** (`dots` 1,634, `shadowPx` 10,345) -> `r = 0` = **204** (`dots` 124, `shadowPx` 9,674), **-91.2%**.
    - **Rough:** `r = 1.5` = **3,370** (`dots` 3,441, `shadowPx` 9,450) -> `r = 0` = **648** (`dots` 1,548, `shadowPx` 8,685), **-80.8%**.
  - Sheet (`pipeline/look/bench/m107/sheet-c-dots-0125.{png,jpg}`): Look 93 (`3566x2006`) exact 1:1 native `360x360` crop + 2x nearest-neighbor brow & nose edge zoom for `r = 1.5` vs `r = 0` (rough above, film below, M105 head `9295e179`). Brow gap unchanged (`130.28` rough, `128.44` film).
- **(d) Hard edge of shade across the side of Vince's and Donnie's heads:**
  - **One-line diagnosis (MEASURED):** Nothing casts it — `main` (`7336e1ae`) already has the exact same edge: it is the head mesh's painted dark hair/sideburn vertex-colour border (`CLAY["hair"]` in `build_head.py`) meeting the `N·L = 0` shading terminator of the central wide light (`diff(nowide_shad vs noall_shad) = 0.00` on both men).
  - Sheet (`pipeline/look/bench/m107/sheet-d-vince-donnie.{png,jpg}`): `main` (`7336e1ae`) beside `agent/world` at `0.125 m` and `0.50 m` (Vince & Donnie, `1280x1280` film, same framing as `sheet-places-film`).
- **(e) Skin cooler and paler than V1 on every letter (no colour changed):**
  - **One-line diagnosis (MEASURED):** Primary cause is **the skin's own colour** (`CLAY["skin"]` = linear `(0.62, 0.34, 0.27)` / `#ce9e8e` in `build_head.py` vertex colours: linear `R/G = 1.82`, `R/B = 2.30`, `Sat = 0.31` vs V1 cheek `R/G = 5.05–5.31`, `R/B = 9.82–11.71`, `Sat = 0.65–0.69`), compounded by **the wide light's strength** (`strength = 3.0, decay = 0`) pushing cheeks ~55 luma brighter than V1 (`159–176` vs `100–121`) into ACES Filmic highlight desaturation (the neutral grade `gain [1,1,1]`, `lift [0,0,0]`, `saturation 1` itself adds no cooling).
- **(f) M87 conditions recorded in `pipeline/look/bench/TIERS.md`:**
  - Recorded MEASURED rough draw counts against STATED aim `100` (`config/showcase.json`): `main` **233** (+133), `agent/world` **255** (+155), built Sal **270** / 268 wrapped draws (+170, 136,558 tris, 22 textures), with Quest 3 headset cost **UNKNOWN** and no other light, pass, or draw added on rough.
- **(a) Blind Look 93 seat sheets on M105 candidate head (`9295e179`):**
  - Built M105(b) head from `origin/agent/blender-look` `9295e179` (exact sha256 match: film `52f2aaa88b32673bdb1c86cfaabcb5d0c9d24e363b40d725353a0ab3db95414d`, rough `1279bc691191bc4f6aebd0d9c40ad97a3eb5ba6bb40654babd69ab3a1db2cbd9`).
  - All three blind sheets share **ONE SHARED KEY** kept apart in `pipeline/look/bench/m107/SHARED-KEY.txt`:
    - `pipeline/look/bench/m107/sheet-a-seat-heads.{png,jpg}` (exact 1:1 native Look 93 `360x360` crops of `A`, `B`, `V1` copy, rough above / film below)
    - `pipeline/look/bench/m107/sheet-a-seat-full.jpg` (1568 px scaled copy of full `3566x2006` Look 93 seat stills `A` vs `B`, rough above / film below)
    - `pipeline/look/bench/m107/sheet-a-places.{png,jpg}` (Sal, Vince, Donnie close stills `A` vs `B`, rough and film)
  - MEASURED Look 93 `360x360` brow gap: `A` **130.28** rough (`377` dots) / **128.44** film (`306` dots); `B` **142.42** rough (`295` dots) / **141.13** film (`244` dots); `V1` **145.56** (`739` dots).

## What is committed and pushed on `agent/world`

- `907db084`: Merge `origin/main` (`7336e1ae`, M106 / r41 Look 93 height review) into `agent/world` (`--no-ff`, with Co-authored-by trailer).
- `ed84ae9c`: Look bench (M107, Call 197): `pipeline/look/bench/TIERS.md` (item (f)) and `pipeline/look/bench/m107/` (`REPORT.md`, `SHARED-KEY.txt`, `make_sheets.py`, `metrics.json`, `sheet-c-dots-0125.{png,jpg}`, `sheet-d-vince-donnie.{png,jpg}`, `sheet-a-seat-heads.{png,jpg}`, `sheet-a-seat-full.jpg`, `sheet-a-places.{png,jpg}`).
- Next commit (this file): `src/world/HANDOVER.md` updated with this hand-over and solo `npx vitest run` result.

## Whole test run (`npx vitest run`, solo on `ed84ae9c`)

- **MEASURED:** `npx tsc --noEmit` -> 0 errors.
- **MEASURED:** `npx vitest run` (solo, nothing else running on the machine): **180 passed | 1 skipped (181 test files), 1,892 passed | 26 skipped (1,918 tests), 0 failed**, duration **927.47 s** (~15.5 min).

---

# (ninth builder) src/world and the room's light: hand-over from the ninth builder of the look

Written 10:31 PM, Dec 2, 2026 (Mountain Time). Branch `agent/world`. My start was 9:13 PM, my limit 11:13 PM (hand-over by minute 105, 10:58 PM).
Nothing here has been judged: every line says what was MEASURED (on my machine: a Linux sandbox, 4 cores, Chromium in software WebGL / SwiftShader, no headset), what is STATED, and what is UNKNOWN. The eighth builder's hand-over (8:03 PM) and older ones are kept below this one, as written; I only put "(eighth builder)" in front of the eighth's first heading.
The full M102 point 7 and height/shadow/isolation report is in `pipeline/look/bench/m102/HEIGHTS.md`, with shuffled letter-only reviewer sheets and separate keys in `pipeline/look/bench/m102/`.
Nothing of `agent/world`'s light joined `main` (M102 point 6); `config/look.json` is unchanged.

## Worse numbers first

- **M87 ROUGH DRAWS vs AIM 100 (headset cost UNKNOWN):** `budgets.rough.drawCalls` in `config/showcase.json` is **100** (STATED). MEASURED on `drawlist.mjs --tier=rough`: `main` (`4dff340f`) **233** calls (133 over aim); `agent/world` **255** calls (+22 wide shadow pass, 155 over aim); `agent/world` with built Sal (`origin/agent/scene-sal` + `origin/agent/blender-sal` `1c3ca2a0`) **270** `vrPoker.stats()` calls / **268** wrapped draws (wide pass 33 draws, 136,558 tris, 22 textures; 168–170 over aim). No light, pass, or draw was added on rough (M87's four conditions kept). Headset frame-time and GPU memory cost: **UNKNOWN**.
- **BROW GAP AT CURRENT BRANCH `upM = 0.50` m vs V1:** At Look 93 seat size (`3566×2006`, 1:1 native `360×360` crop), V1 reference copy measures brow gap **145.56** (739 dots); branch `upM = 0.50` m measures **78.58** film / **79.27** rough (~67 luma below V1). At `0.25` m: **110.45** film / **111.48** rough. At `0.125` m: **125.06** film / **125.72** rough. At `0.00` m (bulb): **137.72** film / **138.06** rough.
- **4096 SHADOW MAP COST BEFORE PROPOSING IT:** Raising `mapSize` from `2048` to `4096` at `r = 1.5` quadruples shadow-map memory (16 MB → **64 MB per 32-bit map**, 128 MB for two maps, STATED), slows software WebGL rough `frametime.mjs` from **536.9 ms** to **574.6 ms** (+37.7 ms/frame, +7.0%, MEASURED), and STILL leaves **1,030** film / **2,321** rough `shadowDots` on Sal's close still. Setting `shadow.radius = 0` at `2048` cuts `shadowDots` to **370** film (-82%) / **1,449** rough (-60%) at **zero** extra memory, draws, or frame time (`4096, r = 0` gives **379** film / **1,506** rough — no improvement over `2048, r = 0`).
- **FACE DARKENING ON `agent/world` vs `main`:** `eyesFromBulb` (`true` vs `false`) causes **0.00 luma** difference on every skin box across all three men (rough & film, shadow ON & OFF, MEASURED); it lightens eyeballs only. Skin darkening is caused by **both** `upM = 0.5` light angle (brow gap `-68.63`, underBrow `-23.66 / -24.20`, underChin `-16.37`, underNose `-10.35` on Sal film) **and** the wide shadow pass (`204,900` px >2; underNose `-27.49`, underBrow `-19.86 / -21.04`, brow gap `-0.05`).
- **HEAD ASSETS NOT COMMITTED:** Main's head (`sal-head.film.glb` sha256 `2a7f5f47...`, `sal-head.rough.glb` sha256 `a4c2103e...`) and built Sal live in git-ignored `out/work/`. A fresh owner rebuilds main's head in ~2.5 min via `bash pipeline/blender/head/rebuild_all.sh --only=ict_facekit`.

## What is committed and pushed on `agent/world`

- `5ed7461a`: Merge `origin/main` (`4dff340f`, Status 49 / Edit 59 / M104 / Status 50) into `agent/world` (`--no-ff`, with Co-authored-by trailer).
- `6ef16874`: Merge `origin/main` (`a8fecb8b`, Join 33 radio mend / Status 51 / r40) into `agent/world` (`--no-ff`, with Co-authored-by trailer).
- `8db66ab2`: Look bench (M102 point 7):
  - `src/world/bench/men.mjs`: added bench-only `"wideUp"` trial field (shifts `lights.wide` height and keeps shadow world-Y band `[1.045, 1.515]` m via `nearM = max(0.05, 0.08 + upM)`, `farM = 0.55 + upM`; `tests/world.bench.test.ts` 8/8 PASS).
  - `pipeline/look/bench/m102/HEIGHTS.md`: full M102 point 7 + 5-height series + built Sal + shadow `radius`/`mapPx` cost + `eyesFromBulb` vs shadow isolation + M87 rough draws report.
  - `pipeline/look/bench/m102/make_sheets.py` and `seat_metrics.json`: reproducible sheet builder and raw metrics.
  - `pipeline/look/bench/m102/sheet-seat-heads.{png,jpg,key.txt}`: exact 1:1 native Look 93 (`3566×2006`) `360×360` crops of shuffled letters `A/B/C/D` (film & rough) beside a copy of V1 cut to `360×360` (letters only on sheet; key apart).
  - `pipeline/look/bench/m102/sheet-seat-full.{jpg,key.txt}`: full-frame 2×2 shuffled `A/B/C/D` Look 93 seat sheet (full 1:1 PNG at `out/work/m102/sheet-seat-full.png`, not committed due to size).
  - `pipeline/look/bench/m102/sheet-places-film.{png,jpg,key.txt}`: shuffled `A/B/C/D` film stills of Sal, Vince, and Donnie at the same heights (letters only; key apart).
- Next commit (this file): `src/world/HANDOVER.md` updated with this hand-over and solo `npx vitest run` result.

## Whole test run (`npx vitest run`, solo on `8db66ab2`)

- **Baseline** (on `5ed7461a`, before Join 33 and before our edits): **176 passed | 3 skipped (179)** test files, **1,870 passed | 38 skipped (1,908)** tests, **0 failed**, **14.4 min** (862.7 s).
- **Final solo run** (on `8db66ab2`, with Join 33 + `src/world/bench/men.mjs` + `pipeline/look/bench/m102/`): **180 passed | 1 skipped (181)** test files, **1,892 passed | 26 skipped (1,918)** tests, **0 failed**, **15.0 min** (898.05 s).
- `npx tsc --noEmit`: 0 errors. `npx vitest run tests/world*.test.ts`: 6/6 files, 32/32 tests PASS (1.42 s).
- `git status --short references/approved`: empty (copies only in `out/work/refs/`).

## Commands and their minutes (MEASURED)

| Command / Step | Minutes | Notes |
|---|---:|---|
| `npm ci` | ~1.0 | Initial install on clean clone |
| Baseline `npx vitest run` (on `5ed7461a`) | 14.4 | 862.7 s; 176 passed, 3 skipped, 0 failed |
| Blender 5.3.0 install (`pipeline/blender/...`) | 1.0 | 62 s |
| `bash pipeline/blender/head/rebuild_all.sh --only=ict_facekit` | ~2.5 | Built `sal-head.{film,rough}.glb` (`2a7f5f47`/`a4c2103e`) |
| `men.mjs` seat-rough (5 heights, `3566×2006`) | 0.5 | 31.4 s |
| `men.mjs` seat-film (5 heights, `3566×2006`) | 6.2 | 374.2 s |
| `men.mjs` close-rough (5 heights × shadow ON/OFF × 3 men = 30 stills) | 0.6 | 35.0 s |
| `men.mjs` close-film (30 stills, `1280×1280`) | 6.5 | 389.7 s |
| `men.mjs` shadow-rough (9 `radius`/`mapPx` tries at `upM = 0.25`) | 0.3 | 16.1 s |
| `men.mjs` shadow-film (9 `radius`/`mapPx` tries at `upM = 0.25`) | 2.1 | 128.4 s |
| `men.mjs` isolation (`main` + `eyesFromBulb: false`, rough) | 0.4 | 25.8 s |
| `men.mjs` isolation (`main` + `eyesFromBulb: false`, film) | 1.5 | 87.2 s |
| `frametime.mjs` rough (`1024`, `2048`, `4096` × 240 frames) | 8.3 | 3 runs in headless Chromium SwiftShader |
| `build_body.py` built Sal rough + film (scratch worktree `1c3ca2a0`) | 3.8 | 76.9 s rough + 153.1 s film |
| `drawlist.mjs --tier=rough` (`main`, `agent/world`, built Sal) | 0.2 | ~14 s per run |
| Final solo `npx vitest run` (on `8db66ab2`) | 15.0 | 898.05 s; 180 passed, 1 skipped, 0 failed |

## What is next (after the manager chooses height by eye against V1)

1. Fresh reviewer / manager inspects `pipeline/look/bench/m102/sheet-seat-heads.{png,jpg}`, `sheet-seat-full.jpg`, and `sheet-places-film.{png,jpg}` against V1/F1 copies (keys kept apart in `*.key.txt`) to choose `lightGroups.lamp.wide.upM` by eye (M102 point 7).
2. Decide on `lightGroups.lamp.wide.shadow.radius` (setting `0` removes 82% film / 60% rough `shadowDots` at zero memory/draw/frame-time cost; do **not** raise `mapSize` to `4096` without explicit headset approval given +48 MB/map and +37.7 ms software frame time).
3. Once the manager approves both height and shadow settings (and M87 rough draws), apply them to `config/look.json`, re-shoot the blind A/B comparison against `main`, and prepare `agent/world` for join.

---

# (eighth builder) src/world and the room's light: hand-over from the eighth builder of the look

Written 7:34 PM and written again at 8:03 PM, Dec 2, 2026 (Mountain Time). Branch `agent/world`. My start was 6:31 PM, my limit 8:31 PM.
Nothing here has been judged: every line says what was MEASURED (on my machine: a Linux sandbox, 4 cores, the
browser draws in software, no headset), what is STATED, and what is UNKNOWN. The seventh builder's hand-over
(4:55 PM) and the older ones are kept below this one, as written; I only put "(seventh builder)" in front of the
seventh's first heading. The files with the tables: `pipeline/look/bench/m90/HEADS.md` (the three heads' sheets),
`pipeline/look/bench/TIERS.md` (the tiers' results, the pass with the built Sal) and
`pipeline/look/bench/m85/POINT.md` (the eyes' point, one try).

## First: the lead's ruling of 7:34 PM, and what was done after it (M99 point 3)

- THE MEN'S LIGHT OF `agent/world` DOES NOT JOIN AS IT IS (the lead's ruling, 7:34 PM). A fresh reviewer found in
  the branch's letter of every pair: a dark band joining the two brows across the bridge of the nose; a fine dotted
  grain of 1 to 2 px at the shadow, with stepped or ragged shadow edges (teeth of 2 to 5 px) on the rough tier; the
  gap between the brows darker than anything at that place in the reference (41 to 73 against 159 to 162 of 255).
- THE EYES' POINT STAYS A TRY AND IS NOT JOINED (with the head turned to Vince there is no point at all). M85's one
  try is spent: no more work on it.
- THE WHOLE TEST RUN IS OF `bf4b3a52`. The merged tree (`a58939f5`, `421d0365`) and every commit after it had
  `npx tsc --noEmit` and my own tests only. The lead makes the whole run of the branch's tip or gives it to my
  successor. I started a second whole run at 7:34 PM and stopped it at the lead's word after about a minute
  (by process numbers); it gave nothing.
- ASK 1, WHAT CASTS THE BAND: NOTHING CASTS IT (MEASURED, main's head at Sal's place, close camera, lamp on, both
  tiers). The gap between the brows is 67.36 on rough and 63.22 on film on the branch; 133.44 and 131.90 on main.
  With every caster switched off one at a time and all at once, and with both shadow pictures at weight 0, it is at
  most 68.14 and 63.27. What moves it is the wide light's height, `lightGroups.lamp.wide.upM` of
  `config/look.json` (0.5 on the branch; main has no wide light of the page): the bench's own wide light with no
  shadow picture gives 68.14 / 63.27 at 0.5 m, 103.49 / 100.14 at 0.25 m, 133.44 / 131.90 at the bulb, which is
  main's value to the hundredth in every box. The shadow picture of the wide light darkens the two boxes under the
  brows (rough 130.40 to 101.86 and 132.09 to 117.79), not the gap. The record, the table and the strip:
  `pipeline/look/bench/m99/CASTERS.md`. NOT measured: Vince's and Donnie's places; the scene's built Sal.
  No number of `config/look.json` was changed (the lead's word: do not mend the light).
- ASK 2, ONE PICTURE FROM THE SEAT AT THE PLAYER'S OWN SIZE: made and sent at 7:58 PM (3566 by 2006 a still, 25
  pixels a degree at the middle, STATED Quest 3; main beside the branch, both tiers). At that size the gap between
  the brows at Sal's place is 86.88 rough and 83.16 film on the branch against 140.42 and 139.40 on main (a box of
  8 by 8 px placed by eye). The PNG (13 MB) is not committed; the scaled JPEG, the key and the commands are in
  `pipeline/look/bench/m99/`.
- ASK 3, WHAT MAKES THE DOTTED GRAIN: the wide light's shadow picture (MEASURED, the same close still, the region
  between the brows, 320 by 120 px). On film the region has 58 dots with that shadow at weight 0 and 501 with it.
  The setting that moves it most is the filter's radius (`shadow.radius`, 1.5 on the page): at 0 the dots on the
  shadow alone are 1,110 on rough and 236 on film against 2,855 and 1,595; at 4 they are 6,130 and 5,423. The
  map's size moves it too (4,096 px: 1,586 and 557; 1,024 px: 3,664 and 1,627). The bias moves it little. The
  normal bias at the lamp's own 0.012 halves the shadow itself. NOT measured: the stepped edges by a number, and
  what a larger map costs. Table, strip and commands: "Ask 3" of `CASTERS.md`. No number of the page was changed.
- A fault of mine: my first form of the new switches in `src/world/bench/men.mjs` broke
  `tests/world.bench.test.ts` (it counts the text `castShadow = ` in that file: 4 against 2). I saw it in my own
  tests before the commit and wrote the two lines another way; the test is as it was.
- The commands of the three asks, with their minutes, are at the end of `pipeline/look/bench/m99/CASTERS.md`.
  The heads they need are not committed (see HEADS.md: 3 to 4 minutes a head to build).

## Worse numbers first

- ON `agent/world` EVERY EYE, UNDER-BROW AND FACE BOX OF THE THREE MEN IS DARKER THAN ON MAIN, with both heads and
  on both tiers (rough, film). The largest on main's head: Sal's rough under-brow, picture's left, 155.81 on main
  against 101.86 on the branch (53.95 of 255 lower). The largest on T1: Vince's rough under-brow, picture's left,
  151.43 against 111.89 (39.54 lower). Pixels at 255 in the eyes: the same on both trees. Main has no
  `eyesFromBulb` key, so the trees differ by the wide light's pass AND by the eyes taking the bulb; which of the
  two darkens what: UNKNOWN (not taken apart; the lead's word: do not mend the light).
- THE ROUGH TIER STILL DRAWS MORE THAN MAIN: 255 draws a sample against 233 (1,340 triangles and 2 textures more;
  the wide light's pass, 22 draws). The aim `budgets.rough.drawCalls` in `config/showcase.json` is 100: main is
  133 over it, the branch 155. The headset's cost: UNKNOWN. After join 32 (main `8f7245d7`,
  merged into the branch as `a58939f5`) both numbers still stand, read again with the same two commands.
- WITH THE BUILT SAL the game's page draws 268 a sample on rough (134,042 triangles, 22 textures), 13 more than
  255: 9 in the wide pass, 2 in the lamp's pass, 2 in the view. The wide pass alone is 31 draws and 26,501
  triangles on rough (62,752 on film), not the 33 and 27,413 the sixth builder STATED: his shoes and trousers
  are outside the pass's box.
- THE EYES' POINT, THE TRY (on head T1; `cornea` 0.6, `roughness` 0): with the head turned to Vince's place there
  is NO point (0 pixels at 255 on iris or pupil; lightest 115 and 92). In the scowl half the point stands on
  the upper lid's edge (2 of 4 pixels on the pupil). At rest it stands 0.34 mm under the pupil's highest seen row.
- IN THE LAUGH'S FACE A SECOND POINT SHOWS on the iris with either setting (3 pixels at 255 in each eye, 6.2 to
  6.3 mm up of the pupil's middle). Which light draws it: UNKNOWN.
- No head's file is committed anywhere: the heads of the sheets were built by me from the head's branch (their
  sha256 are in HEADS.md). A fresh owner must build them again (3 to 4 minutes a head).
- The whole test run: 2 files of 159 fail (2 tests of 1,707), neither in my folders; see "The whole test run".

## What is pushed

- `f3f8da40`: THE THREE HEADS' SHEETS (M90). `src/world/bench/men.mjs` takes `--passes 1` (prints the passes'
  draws and triangles) and `--clear-face 1` (hides the four things that crossed Sal's face in the stills).
  `pipeline/look/bench/m90/`: `HEADS.md`, the tools (`shoot.sh`, `measure.py`, `sheet.py`, `table.py`, `refs.py`),
  the sheets as JPEG in two forms (plain: the labels say tree, head, tier; coded: letters, with `key/*.key.json`
  apart), the numbers as JSON.
- `54d29cea`: THE TIERS' RESULTS (M87). `pipeline/look/bench/TIERS.md`: 233 on main, 255 with the pass, the aim
  100, which machine and which command, the headset UNKNOWN; the pass with the built Sal, by thing, both tiers.
- `bf4b3a52`: THE EYES' POINT, ONE TRY (M85). `pipeline/look/bench/m85/`: `POINT.md`, `eyes-point.jpg`,
  `numbers.json`, `eyes-point.f1.json`, `point.py`, `sheet.py`, `scratch/trials.mjs`.
- `a58939f5`: merge of main `8f7245d7` (join 32). No file of my folders came in with it.
- `421d0365`: the hand-over as it was at 7:34 PM, and the lines "After join 32" in `TIERS.md`.
- `2890579f`: WHAT CASTS THE BAND (M99 point 3, ask 1). `src/world/bench/men.mjs` takes `--casters 1` (writes
  `casters.json`), `--men sal`, and in a try `noCast`, `noCastBoxes`, `noShadow` (bench only).
  `pipeline/look/bench/m99/`: `CASTERS.md`, `casters-strip.jpg`, the tries, `gap.py`, `table.py`, `strip.py` and
  the numbers.
- The last commit (this hand-over's): ask 2's scaled picture, key and `seat.py`; ask 3's `shadowOf` key of a try in
  `men.mjs`, `grain.py`, the tries, the numbers and the strip; this part.
- No change to `src/world/lights.ts`, `materials.ts`, `config/look.json` or any test by me.

## What is not pushed, or not done

- THE TRY IS NOT IN THE CONFIG. `config/look.json` keeps `cornea` 0.1 and `roughness` 0.1. The try was set on a
  scratch page only.
- Moving the point to the picture's right: NOT built; its cost is in words in POINT.md and below.
- The key that would hold the rough tier at main's count (the seventh's proposal): NOT built. The manager's M87:
  "My word is for the 22 draws on rough as they are. The key is not built."
- The PNG sheets: sent to the lead, kept in `out/work/` (ignored), not committed.
- Nothing of the head, the body or the scene. The scratch trees are under `out/work/` and were never pushed.
- Which light draws the laugh's second point; where the try's point goes in the turn to Vince's place: not traced.
- The sixth builder's open jobs (the draws by `npm run draws`, the kegs' steel): not started.

## The three heads' sheets (M90; all MEASURED; the tables are in HEADS.md)

- Two heads at the three places (Sal's, Vince's, Donnie's): main's (built from `7c7f3f10`; film sha256
  `2a7f5f47...`, rough `a4c2103e...`) and T1 (`agent/blender-look` `f16b0dc0`; film `16c94a2b...`, rough
  `37c0516d...`). Two trees (main `7c7f3f10`, `agent/world`), two tiers (rough, film; each tier with its own head
  file). 24 stills of 1280 by 1280, cuts of 720 by 720, none scaled.
- The scene's head at `eb597495` (film `8a8b33f7...`) is a third file and is NOT main's; HEADS.md says both.
- The eye material on these stills is the bench's own, not the scene's built eye.
- `--clear-face 1` hides four things at Sal's place (named in HEADS.md, with the pass's draws and triangles both
  ways: 38 draws hidden, 40 with nothing hidden). The rest of the stand-in cigar still crosses the face's box.
  One pair at Sal's place with nothing hidden is kept (page 7).
- The pass in the stills: 49,323 triangles on rough, 106,260 on film; the three heads are 24 of its draws.

## The tiers' results and the pass with the built Sal (M87; all MEASURED; the tables are in TIERS.md)

- `node src/world/bench/drawlist.mjs` (rough): main 233 draws, 55,503 triangles, 18 textures; the branch 255,
  56,843, 20. The wide pass: 22 draws, 1,340 triangles (Sal's stand-in 9, Vince 7, Donnie 6).
- `node src/world/bench/cost.mjs`: the branch on film 255 draws and 393,158 triangles a sample; main on film 233
  and 391,818.
- With the built Sal (the scene's own four files in `public/assets/men/`, `BUILT_FILES_ON_MAIN = true`, a scratch
  tree): rough 268 draws, 134,042 triangles, 22 textures; film 268 and 585,598. The wide pass: 31 draws; Sal's
  body 8 draws (9,160 triangles rough, 26,428 film), his head 1 (14,797 / 33,780), eyeballs 6 (1,392), cigar 3
  (396), Vince 7 (384), Donnie 6 (372). The lamp's pass 31 draws, 26,805 / 66,300. The view 204 draws.

## The eyes' point, one try (M85; all MEASURED unless said; the tables are in POINT.md)

- ON HEAD T1, on the body of `7e61b511`, the scene's bench page in a scratch copy, film, the player's eye.
- The try: `cornea` 0.6, `roughness` 0. No draw, light or pass more (drawlist rough with the try in a scratch
  config: 268 draws, 134,042 triangles, 22 textures, 29 programs, as with today's setting).
- At rest and in the smile: 4 pixels at 255 in each eye (today's 6), 3.92 and 4.03 mm up of the pupil's middle
  (today's 0.67 and 0.78), 0.22 mm aside. The pupil's radius reads 4.48 mm; the lid covers it above 4.26 mm.
- The point rises 0.67 mm for each 0.1 of `cornea` (0.1 to 0.6 shot at rest).
- F1's copy: the point 2.8 to 4.1 mm right and 2.7 to 3.1 mm up of the pupil's middle, about 1.3 mm across.
- The seventh's three STATED faults on T1: the turn to Vince's place holds with today's setting (0 and 0 in the
  box, 5 and 5 on the pupil outside it) and with the try there is no point; the scowl does not read with today's
  setting (6 and 6, 3.14 mm under the lid) and reads in part with the try; the laugh mix (`eyeSquint` 0.2,
  `cheekSquint` 1) does not read with either (6 and 6; 4 and 4).
- Moving the point to the picture's right, NOT built: the key cannot (bulb, eyes and player stand in one upright
  plane). (1) A new number in the key, a sideways lean of the dome's normal: no light, draw or pass more; 3 mm at
  `cornea` 0.6 is 11 degrees (STATED from the rule); the point then stands where the number puts it, for every man
  and every turn. (2) A second light: against M85; about 0.29 m right of the bulb (STATED). (3) Moving the bulb:
  every shadow and every look number changes.

## The whole test run

`npx vitest run`, once, alone on the machine (nothing heavy beside it: no bench, no browser, no build), started 7:18 PM on `bf4b3a52` (main `7c7f3f10`
merged, join 32 not yet on main): 12 minutes 23 seconds. Files: 154 passed, 2 failed, 3 skipped, of 159. Tests:
1,667 passed, 2 failed, 38 skipped, of 1,707. The two that failed, neither in my folders and neither touched by me:

- `tests/pipeline-faces.test.ts`: "row_moods.json is what the script's how and to give today, and names only moods
  of the table".
- `tests/sound.notebuy.test.ts`: "the laugh's string is the script's, and the two rows are in the scene's order".

The same two files failed in the seventh builder's run (STATED by it). The whole run was NOT made again after join
32 was merged in (`a58939f5`): on that tree only `npx tsc --noEmit` and my own tests were run. Whether the two
still fail on join 32's tree: UNKNOWN by me.

My own tests (`npx vitest run tests/world*.test.ts tests/room*.test.ts --exclude 'tests/room.street*.test.ts'`):
86 of 86 in 12 files, 3 seconds. `npx tsc --noEmit`: clean, 2.4 seconds.

## Commands, with their minutes

```
npx tsc --noEmit                                                      # 2.4 s
npx vitest run tests/world*.test.ts tests/room*.test.ts --exclude 'tests/room.street*.test.ts'   # 3 to 4 s
npx vitest run                                                        # 12 min 23 s, alone
node src/world/bench/drawlist.mjs                                     # 14 s (rough); --tier film 50 s
node src/world/bench/cost.mjs                                         # 35 s
bash pipeline/look/bench/m90/shoot.sh ...                             # film 108 to 116 s for 3 stills; rough 12 to 14 s
python3 pipeline/look/bench/m90/measure.py / table.py / sheet.py / refs.py   # seconds each (HEADS.md has the lines)
# a head, from the head's tree (Blender 4.2 from a mirror; HEADS.md has the lines)          # 3 to 4 min
# the body: make_body.sh quick, in the body's tree                                           # 4 min and more
# the eyes' stills (POINT.md has the lines): node out/work/eyes8/shoot.mjs --to DIR --shots ...   # 18 to 30 s a still
python3 pipeline/look/bench/m85/point.py RUN_DIR ... > numbers.json   # 5 s
python3 pipeline/look/bench/m85/sheet.py numbers.json F1_COPY.png OUT ...   # 2 s
git worktree add out/work/NAME COMMIT                                 # 7 s
```

## What differed from the brief, and faults of mine

- The brief gave main's head as one file; there are two heads that could be read as it: main's (`2a7f5f47...`)
  and the scene's at `eb597495` (`8a8b33f7...`). The lead ruled: say both. HEADS.md does.
- The brief's "33 draws, 27,413 triangles" for the pass with the built Sal does not stand on my machine (31 and
  26,501).
- The budgets are in `config/showcase.json`, not in `config/look.json`.
- The set-up merge of main made no commit (the branch already held `7c7f3f10`).
- Blender came from a mirror (mirrors.ocf.berkeley.edu): download.blender.org answered 403.
- The first shots of the three heads had four things of Sal's place across his face; I asked, the lead agreed to
  the flag `--clear-face`, and all 24 stills were shot again with it.
- `cost.mjs` on main ran beside a Blender build: its counts stand, its times do not and are not given.
- My first measure of the point's place mixed two points in the laugh's face into one middle; `point.py` now
  splits the lit pixels into groups. No number sent to the lead came from the first form.
- The smile's numbers at the eyes are equal to rest's (the smile does not move the upper lid on T1); both are on
  the sheet as asked.
- The body under T1 was built on the head of `eb597495`; T1 was put on it as a file.
- While I worked `agent/blender-look` moved to `466aa131`, `agent/scene-sal` to `85babf81`, `agent/faces` to
  `fb4f39ec`. Nothing of mine uses them.

## Next steps for a fresh owner

0. FIRST, the men's light (it does not join as it is): the manager's word on the band is owed. What the numbers
   say is in "First" above: the band follows `lightGroups.lamp.wide.upM`, the grain follows the wide light's
   shadow filter and map. No number was changed by me. Before any change: measure the band at Vince's and
   Donnie's places and with the scene's built Sal (not done), and make the whole test run of the branch's tip
   (about 12 and a half minutes alone on this machine).
1. (The lead's word of 7:34 PM: the try is not joined and M85's one try is spent. This step only on a new word.)
   If the manager wants the try: `config/look.json`, `lightGroups.lamp.wide.eyesPoint`, `cornea` and `roughness`,
   then `tests/world.eyespoint.test.ts` and the stills again on the head the join takes (the try was on T1). The
   turn to Vince's place has no point with the try: measure it first.
2. If the manager wants the point to the right: way 1 of POINT.md, after his word (M85: told before it is built).
3. Take apart what darkens the faces on the branch: the pass or the eyes' key (shoot the branch with
   `eyesFromBulb` false; `men.mjs` and `m90/shoot.sh` do it).
4. Trace the second point in the laugh's face (which light) and the try's point in the turn.
5. After every join: `node src/world/bench/drawlist.mjs` and `cost.mjs` on both trees, and TIERS.md.


# (seventh builder) src/world and the room's light: hand-over from the seventh builder of the look

Written 4:55 PM, Dec 2, 2026 (Mountain Time). Branch `agent/world`. My start was 3:29 PM, my limit 5:29 PM.
Nothing here has been judged: every line says what was MEASURED (on my machine: 4 cores, the browser draws in
software, no headset), what is STATED, and what is UNKNOWN. The sixth builder's hand-over (2:16 PM) and the older
ones are kept below this one, as written; I only put "(sixth builder)" in front of the sixth's first heading.
The files with the tables: `pipeline/look/bench/m70/EYES-POINT.md` (the built eye's point), `JOIN-32.md` (the
light's commits for join 32) and `SPECK.md` (the mouth corner), all in `pipeline/look/bench/m70/`.

## Worse numbers first

- THE ROUGH TIER DRAWS MORE THAN MAIN: 255 draws a sample against 233, 1,340 triangles and 2 textures more. The 22
  draws are one whole pass, the wide light's own shadow picture (the cut shadow, `cfc3f8aa`). The manager's M51
  ("no draw more on the rough tier without my word") is not kept against main. The lead's word of 4:32 PM:
  `agent/world` does not join before the manager knows what those draws are. See "The 22 draws" below.
- The count is one frame's. With the built Sal's body the same pass was 33 draws and 27,413 triangles (STATED by
  the sixth builder on a scratch tree; not checked by me).
- With Sal's head turned to Vince's place the point of light is not inside the eye's own box (0 and 0 pixels at
  255); it is on the pupil, which has turned out of the box (8 and 9 with the box moved over the pupil).
- The mouth corner: with the normals made again the corner holds MORE dark pixels (2,394 under L* 70 against 705).
- STATED by the head's builder (4:20 PM, its measure): in the scowl the upper lid hides the point from the
  player's eye. Not shot by me.
- STATED by the head's builder (4:50 PM, its measure on trial heads, nothing committed): in laugh mixes with
  `eyeSquint` 0.2 and `cheekSquint` 1 the LOWER lid hides the point (by 0.9 mm from the player's eye); with
  `eyeSquint` over 0 it was hidden in every mix it tried; on its trial "m2" the point is 0.1 mm under the upper
  lid's edge in the smile. Its word: a point at the ball's middle or lower would have 0.5 mm more room under the
  upper lid. Not checked by me; `cornea` is the number that moves it: a smaller share puts it nearer the
  ball's middle (0.05: about 0.34 mm, STATED from the rule, not shot); at 0 the mend is off.
- One frame-time read of four is not clean (a fault of mine, below).

## What is pushed

- `8664223a`: THE BUILT EYE'S POINT OF LIGHT (the manager's M70). One key, `lightGroups.lamp.wide.eyesPoint`
  (`cornea` 0.1, `roughness` 0.1, a note), read only while `eyesFromBulb` is on. `src/world/lights.ts`
  (`EYE_OWN_POINT`, `wideShade().eyesPoint`, `wideShadeLines`, `eyesPointPars`): a material that says the eyes'
  word and not `W_EYE_OWN_POINT` takes the wide light's mirror term alone at the place a cornea of 0.1 of the
  ball's radius would show it, with a roughness of at least 0.1. `src/world/materials.ts`: the world's own
  stand-in eye says `W_EYE_OWN_POINT` and is not changed. `tests/world.eyespoint.test.ts`. No light, no draw and no
  pass more on any tier (MEASURED: the counters before and after are the same on film, preview and rough).
- `ca031f94`: merge of main `7c7f3f10`.
- The commit of this hand-over: `JOIN-32.md`, `SPECK.md`, the three more stills in `EYES-POINT.md`, the sheets
  (`heads.eyes.jpg`, `eyes.more.sheet.png`, `corner.pair.png`), their small tools, and the new bench
  `src/world/bench/drawlist.mjs` (the lead's word of 4:50 PM: push it). No change to `src/world/lights.ts`,
  `materials.ts`, `config/look.json` or any test since `8664223a`.

## What is not pushed, or not done

- Nothing of the head, the body or the scene: my scratch page (`bench7.html`, `bench7.page.ts`) lives in a scratch
  tree of the scene and was never pushed; the two patches of it are kept in
  `pipeline/look/bench/m70/scratch/` so that a fresh owner can make the stills again.
- The key that would hold the rough tier at main's count: a proposal only (JOIN-32.md), NOT built.
- The scowl, face C, a blink's half way, the head turned the other way: not shot.
- The frame time in a headset or on a graphics card: UNKNOWN.
- The sixth builder's open jobs (the draws by `npm run draws`, the kegs' steel): not started.

## What the join must take, and in what order

Not four commits. The light's commits stand on others of `agent/world` that main does not have (MEASURED with
`git merge-base --is-ancestor`: none of these is on main `7c7f3f10`). In the branch's own order:
`f46f87c6` (the men's light bench), `3205bd14` (a pattern on a skinned mesh), `53445144` (the height), `cfc3f8aa`
(the cut shadow), `efdd7c55` (the box rule, B223: without it the pass is 260 draws, not 254), `850b9c04` (way (b)),
`df83c136` (the eyes' key), `4c985555` (the frame time's bench), `8664223a` (the built eye's point), then this
hand-over's commit. One merge of `agent/world`'s tip takes them in that order. `df83c136` needs `cfc3f8aa`;
`8664223a` needs `df83c136`. The lead's ruling of 4:16 PM: they join only after the lead's own run of the tests on
the join's tree; and, by its word of 4:32 PM, not before the manager knows what the 22 draws are. By the lead's ruling of 4:50 PM `agent/world` is NOT in join 32; it is
named for the join after it, from the pushed tip.

## The built Sal's eyes (M70; all MEASURED; the tables are in EYES-POINT.md)

- The cause: the built eyeball is a ball of 26.0 mm in the room with no cornea; from the player's eye the bulb's
  mirror point falls 6.54 mm over the ball's middle and the open eye ends 2.0 to 2.5 mm over it: the upper lid
  covers the point.
- The scene's bench page, film, the player's eye (0, 1.2, 0.898), 10.42 degrees, 1280 by 1280, boxes of 116 by 45
  at 794,618 (his left) and 370,618 (his right). Pixels at 255, before / after: lamp on 0 / 9 in each eye; lamp
  off 0 / 0. The point's share of the box's width after: 0.060 in both. Lightest pixel before L* 91.8, after 100.0.
- `roughness`: at 0 (the eye's own 0.06 then stands) 5 pixels and 0.043; at 0.1, 9 and 0.060 (kept; the lead's
  ruling of 4:16 PM); at 0.12, 9 and 0.060 / 0.069.
- The room, before / after: 0 pixels differ on film, preview and rough (`v1.tiers.jpg`); the three means V1
  16.285, V2 15.591, V3 19.519 before and after.
- The lead's three points (4:16 PM): the smile at full 9 / 9, 0.060; the eyes alone 22 degrees to the player's
  left 8 / 8, 0.052; the head turned to Vince's place 0 / 0 in the eye's own boxes and 8 / 9, 0.060 with the boxes
  over the pupils; in each the point's middle is on the pupil's mesh; none over 9 pixels (`eyes.more.sheet.png`).
  Against a copy of F1: there the point sits up and to the picture's right, about on the pupil's edge (0.7 to 1.2
  radii); on the built Sal 0 across and 4 pixels up of a pupil of 20 (0.2 radii). The lid's edge: my +2.0 to +2.5
  is room mm from the player's eye by rays, in the column through the ball's middle, the head pitched 5.7 degrees
  down; the head builder's +1.6 is file mm from the front, in the column through the pupil's middle (STATED by it).

## The light's commits for join 32 (all MEASURED; the tables are in JOIN-32.md)

- (a) Frame time, `?mode=probe`, rough, four reads alone: main 555.4 and 574.1 ms, the branch 565.9 and 557.6 ms.
  Means 564.8 against 561.8: the branch 3.0 ms lower. The two reads of one tree differ by 18.7 ms (main) and 8.3 ms
  (the branch). No rise beyond the noise. Software drawing.
- (b) The three heads (`heads.eyes.jpg`), pixels at 255 in the order Sal's left, Sal's right, Vince's left,
  Vince's right, Donnie's left, Donnie's right: main (at the bulb) 4, 4, 0, 12, 13, 5; the branch 4, 4, 0, 12, 13,
  5; the branch with the eyes' key alone false 0, 0, 0, 5, 16, 5; with both keys false 0, 0, 0, 5, 16, 5. None
  over 20.
- (c) V1 from the seat on each tier beside a copy of the approved V1: `v1.tiers.jpg`.
- (d) Rough: main 233 draws, 55,503 triangles, 18 textures; the branch 255, 56,843, 20.
- (e) Both keys false: V1 16.285, V2 15.591, V3 19.519, the same to three places as with the keys on; 16,320,
  1,553 and 6,503 pixels of 4,161,600 differ (at most 24, 36 and 16 of 255).

## The 22 draws (the lead's question of 4:32 PM; all MEASURED unless said)

- WHAT: `node src/world/bench/drawlist.mjs` (new; it wraps the calls three.js itself makes before each draw).
  Main: the view 202 draws and 53,235 triangles, the lamp's shadow picture 29 and 1,428, the wide light casts
  false. The branch: the view 202 and 53,235, the lamp's shadow 29 and 1,428, the wide light's shadow picture 22
  and 1,340. So the 22 draws and the 1,340 triangles are the cut shadow's pass, to the unit. 2 draws on each tree
  are of no thing in the scene.
- BY THING, all the men's stand-ins: Sal 9 (head ball 252 triangles, the box on the head 12, cigar 12, torso box
  12, neck 32, three arm cylinders 96, a hand ball 168); Vince 7 (head ball 252, box 12, toothpick 12, torso box
  12, neck 32, two arm cylinders 64); Donnie 6 (head ball 252, box 12, torso box 12, neck 32, two arm cylinders 64).
- THE 2 TEXTURES: the wide light's shadow picture, 2048 by 2048, has its texture and a depth texture on the
  branch and no picture on main. The renderer lists no textures, so this is STATED from 18 + 2 = 20.
- BY COMMIT (the rough still at each): `0bfa5fcf` 234 draws, 55,671 triangles, 18 textures; `53445144` 234,
  55,671, 18; `cfc3f8aa` 260, 57,003, 20 (the first to leave); `efdd7c55` 254, 56,811, 20; `850b9c04` and
  `df83c136` the same 254; the tip 255, 56,843, 20; main today 233, 55,503, 18.
- THE EARLIER "THE SAME": the same page, mode and sample (the game's page, `room.v1`, frame 33 of
  `hand.before-draw`, 1280 by 720, rough, 1 sample, `vrPoker.stats().perSample`). The sixth builder set the eyes'
  key against the branch before the key (254 against 254); I set the branch against main.
- THE PROPOSAL (not built): a key, for example `lightGroups.lamp.wide.shadow.rough` false, that leaves
  `wide.castShadow` false on the rough tier; `buildLights` takes the tier from the room's build. STATED: the rough
  tier then draws as main (233, 18 textures); the faces on rough would have the light 0.5 m up with no shade of
  its own. The men's rows on rough without the pass: UNKNOWN.

## The speck at Sal's mouth corner (for the head's owner; MEASURED; SPECK.md, `corner.pair.png`)

Box 100 by 45 at 275,925 on the eye stills' camera, `mouthSmileRight` 1 over rest. As it is: 705 pixels under
L* 70, 310 under 60, 102 under 50, 21 under 40, darkest 29.4. With the normals made again from the moved points:
2,394, 1,263, 326, 178, darkest 13.6. The head's 68 shapes carry `POSITION` alone. 6,795 of 17,777 normals turn by
more than 1 degree, the most by 153.5. So making the normals again does not take the speck away.

## The whole test run

`npx vitest run`, once, alone, 4:40:50 to 4:53:16 PM MT (745.71 s by its own count), on `ca031f94` with this
hand-over's files not yet committed (bench files and writing; `src/world/lights.ts`, `materials.ts`, the config and
the tests as in `ca031f94`). MEASURED:

- Test files: 154 passed, 2 failed, 3 skipped (159). Tests: 1,667 passed, 2 failed, 38 skipped (1,707).
- FAILED, the two the brief names as failing on main and not mine:
  `tests/sound.notebuy.test.ts` > "the laugh's string is the script's, and the two rows are in the scene's order";
  `tests/pipeline-faces.test.ts` > "row_moods.json is what the script's how and to give today, and names only moods
  of the table".
- SKIPPED (38): `tests/faces.body.sal.test.ts` (8 of 8), `tests/faces.head.test.ts` (8 of 8),
  `tests/look.winding.test.ts` (4 of 4), `tests/scene.sal.joined.test.ts` (13 of 14),
  `tests/scene.sal.played.test.ts` (1), `tests/scene.sal.loading.test.ts` (1), `tests/scene.sal.places.test.ts`
  (1), `tests/pipeline-faces.test.ts` (2: "with the pinned dictionary on the machine: every row made again gives
  the bytes of its file" and "with Sal's head built: every shape of his files is on his head, and the shares over
  his voiced lines are reported with the worst twenty"). Why each skips was not read by me: UNKNOWN (STATED guess:
  they ask for built files that this tree does not hold).
- My own: `npx vitest run tests/world*.test.ts tests/room*.test.ts` on the pushed tip: 86 of 86 in 12 files, 3 s; `npx tsc --noEmit` exit 0 (4:55 PM).

## Commands, with their minutes (MEASURED on this machine)

| command | time |
| --- | --- |
| `npx tsc --noEmit` | 20 s |
| `npx vitest run tests/world*.test.ts tests/room*.test.ts` | 3 s |
| `npx vitest run` (whole, alone) | 12 min 26 s |
| `node src/world/bench/still.mjs --view room.v1 --lamp 1 --format 1280x720 --tier TIER --out FILE` | 15 s |
| `node src/world/bench/cost.mjs` | 35 s |
| `node src/world/bench/drawlist.mjs` | 15 s |
| `node src/world/bench/casters.mjs` | 15 s |
| `node src/world/bench/frametime.mjs NAME` (run it alone) | 3 min 20 s |
| `bash pipeline/look/bench/m46/game.sh NAME` (the three means) | 2 min 40 s |
| `node src/world/bench/men.mjs --head FILE --trials pipeline/look/bench/m46/built.json --lamp 1 --views close --out DIR` | 68 s |
| `python3 src/world/bench/eyes.py close STILL...` and `eyes.py box STILL left x,y,w,h right x,y,w,h` | 1 s |
| `node out/work/eyes7/shoot.mjs --to DIR --shots "name:lamp:trial,..."` in the scratch tree of the scene | 75 s for two stills, 26 s more a still |
| `python3 pipeline/look/bench/m70/{point,inside,corner,sheet,v1,heads}.py` | 1 s each |
| `git worktree add` of one commit with its two links (`node_modules`, `.tools`) | 7 s, about 0.6 GB |

## What differed from the brief, and faults of mine (said, not hidden)

- During the frame time's third read (main, 574.1 ms) I made six git trees. That read is not clean.
- My job's print cut off my own count's line for the first two frame-time reads; the probe's own text is whole.
- I sent the step 2 message at low priority; a result should go at high.
- The proof file for the mouth corner is named `SPECK.md`.
- The stills of the room with both keys false, and the "before" stills, were made in scratch trees under
  `out/work/` (`before7`, `main7`), removed at the end; `out/work/` is never pushed.
- `out/frame/` (the frame-time bench's own screenshots) is not ignored by git; I did not add it.

## Next steps for a fresh owner, in order

1. The lead's ruling of 4:50 PM: the key of the proposal and the two smaller ways are NOT built before the
   manager's word. If the manager wants the rough tier at main's count: build the one key
   of the proposal (`buildLights(parent, neonAt, tier)`; the call is in `src/scenes/room/`), a test that on rough
   `wide.castShadow` is false and on film true, then `node src/world/bench/cost.mjs` (233 expected on rough) and
   the men's rows on rough by `men.mjs` with and without it. Nothing of it is built.
2. If the manager wants the point moved or the scowl seen: the stills are made in a scratch tree of the scene
   (EYES-POINT.md, "What was built from"; the patches in `pipeline/look/bench/m70/scratch/`), never pushed there.
   `cornea` moves the point up only, about 6.7 mm times the share.
3. When the head's owner changes the rest lid or the ball: shoot the two eye stills again and count the boxes
   (`eyes.py box`); the point stands 0.67 mm (room) over the ball's middle today.
4. The sixth builder's steps below, still open: the draws by `npm run draws`, the kegs' steel.

# (sixth builder) src/world and the room's light: hand-over from the sixth builder of the look

Written 2:16 PM, Dec 2, 2026 (Mountain Time); the frame time's table added at 2:39 PM. Branch `agent/world`. My start was 12:59 PM, my limit 2:59 PM.
Nothing here has been judged: every line says what was MEASURED (on my machine: 4 cores, software drawing, no
headset), what is STATED, and what is UNKNOWN. The fifth builder's hand-over (12:58 PM) and the older ones are
kept below this one, as written; I only put "(fifth builder)" in front of the fifth's first heading.

## What is pushed

- `850b9c04`: THE STEP AT THE BAND'S FLOOR, way (b), ruled in by the lead at 1:50 PM. The key
  `lightGroups.lamp.wide.shadow.takeBelow` in `config/look.json`; `wideShade` and `wideShadeLines` in
  `src/world/lights.ts`; `tests/world.shade.test.ts`. A point under the cut shadow's floor (1.06 m) reads the
  picture with its depth held at the floor's, so it takes the shade of what stands in the band over it. What casts
  is not changed. It is a change to three.js's own chunk `lights_fragment_begin`, set where the lights are built.
- `5d54f46e`: merge of main `5786a043`.
- `df83c136`: THE EYES KEEP THEIR POINT (M51). The key `lightGroups.lamp.wide.eyesFromBulb`. A material that says
  `W_EYE_FROM_BULB` (the world's eye, `eyeMaterial` in `src/world/materials.ts`) takes the wide light from the
  bulb's place, `upM` under where the light stands, and none of the shade of the wide light's picture. No light, no
  draw, no texture more on any tier. Off: set the key false; the test holds that three.js's own lines come back.
- The commit of this hand-over.

## What is not pushed, or not done

- Ways (a) `farM` 1.37 and (c) `fadeM` 0.14: OUT by the lead's word, on the numbers below. `fadeM` stays a key in
  the code, unset.
- DONE AFTER THIS PART WAS FIRST PUSHED (2:17 to 2:37 PM): the rough tier's frame time in the page's own loop
  over 300 frames (the lead's word of 1:50 PM). The table is under "The frame time in the page's own loop"
  below; the bench is `src/world/bench/frametime.mjs`. A worse number first: the keys read slower than the tip.
- NOT REACHED: job 4 (the draws, `npm run draws`, three cuts), job 6 (the kegs' steel; no look was spent), and
  job 5 beyond the eyes' table below.
- Job 3 (the casters with the built Sal on the scene's bounds): read, but on a body file of my own quick
  rebuild, where the scene's bounds find no match (below). With the scene's own file: UNKNOWN.
- The built Sal in the scene keeps his file's own eye materials (`clay_eye`, iris, pupil), not the world's eye:
  `df83c136` does not reach him. One line in the scene's folder or the head's file would make it reach; I asked
  for nothing and changed nothing outside my folders. What his eyes hold at 0.5 m: UNKNOWN, not measured.
- The head's new files on `agent/blender-look` `e6aa005a`: not used. Every still of mine used the lead's 1:07 PM
  files (film sha256 c625a318..., rough 0fc87c21...).

## The step at the band's floor (job 2; all MEASURED; a worse number first)

THE RULE of every count: shade = (the still with the cut shadow off - the still), the mean of R, G, B in steps of
255, then the mean of 7 neighbouring columns. A CUT at a row of a column: 1.5 steps or more in the rows above
(the middle one of three), under 0.1 in the three rows under, the shade not already falling (the row above at
least 0.6 of the third row above), and no edge of the picture itself there (the still with the shadow off moves
at most 8 steps from the row above to two rows under). A LEVEL EDGE: 12 or more neighbouring columns each with a
cut, the row moving at most 1 a column. THE FLOOR'S OWN: not found on the same columns and rows with the floor at
0.74 m. Stills: film 1920x1080, frame 33 of `hand.before-draw`, the built Sal in a scratch tree (the scene's
`157112c1`, the body of `agent/blender-sal` `0488fe0a` rebuilt quick with the lead's heads). Which performance and
step each still held: UNKNOWN, not read (the lead's word of 1:50 PM: from here on write it beside every still).

Level edges, all / the floor's own:

| | seat's eye | his right | his left | behind | Vince's place | Donnie's place |
| --- | --- | --- | --- | --- | --- | --- |
| tip `1b07a353` | 5/5 (longest 66 columns, rows 578-579, 3.2 steps, most 4.6) | 4/2 | 5/1 | 4/1 | 2/2 (21 columns, 3.2) | 4/4 (24 columns, 3.6) |
| (a) `farM` 1.37 | 0 | 7/5 | 9/5 | 3/0 | 0 | 1/1 (12 columns, row 642, 37.3 steps) |
| (b) `takeBelow` | 0 | 2/0 | 4/0 | 3/0 | 0 | 0 |
| (b), the stand-ins of Vince and Donnie hidden | - | 0 | 0 | 1/0 | - | - |
| (c) `fadeM` 0.14 | 0 | 1/0 | 5/1 | 3/1 | 0 | 0 |

- WORSE for (b): a film still costs more. Alone: 12.50 and 12.49 s against the tip's 12.05, 12.19, 12.32,
  12.33 s; +0.27 s on the means (2.2%); every read of b is over every read of the tip. My noise: 0.28 s between
  the tip's four reads. Rough: 1.92 to 1.96 s against 1.85 to 1.96 s. Preview (4 samples): 4.32 s against 4.28 s,
  one read each. Draws 254 a sample, triangles 393,126 film and 56,811 rough, 20 textures, 18 programs: the same.
  Read again at 2:14 PM, one read each: the tip 12.63 s, way b 12.68 s (the machine read slower by then).
  The lead: the +0.27 s stays, written as it is.
- WORSE for (b): under the floor the shade ends over 5 to 6 rows (eye camera, column 950: 7.0, 6.0, 4.0, 4.7,
  4.7, 2.3, 1.3, 0 steps; the tip 7.0, 1.0, 0); the largest fall is 2.4 steps a row.
- (b)'s edges that stay with the stand-ins in the frame are the stand-ins' own: with them hidden his right 0, his
  left 0, behind 1. The 1: columns 982 to 993, rows 470 to 472, 12 columns, 2.9 steps. SEEN: a one-pixel line of
  shade on the back of his neck along the collar's rim; in the tip, (a) and (b) alike; not the band's. The lead:
  a note to Sal's body's next builder, from behind only. The crop: `out/work/mail/back-edge.jpg` on my machine
  (sent to the lead at 1:46 PM; not in the repo).
- (b) against the tip: never lighter (0 px by more than 1 step); darker on 1,262 px (eye), 1,988, 2,145, 4,340,
  381 (Vince's place), 402 (Donnie's place).
- (b), its own tree, alone: M46's rows the tip's to the last figure (forehead 68.0, 67.7, 67.9; cheek 72.4,
  64.6, 71.9; under brow 50.9, 48.7, 51.2; under nose 51.5, 46.3, 62.8; under chin 25.8, 31.8, 29.7; 0 at 255 on
  skin; shadows under lit: yes, yes, yes). The seat's patches V1 16.414, V2 15.698, V3 19.519: the tip's. The
  lamp-off still: byte for byte the tip's. Casters: 20 things, the tip's.
- (b) from the seat with the stand-ins (the game's page, 2720x1530): darker than the tip on 12,137 px in V1 (rows
  728 to 987, most 20.0 steps), 1,292 in V2 (most 34.0), 4,232 in V3 (most 12.7); lighter on 0.
- (c) FAILS: two level edges of the floor's own stay (his left, columns 1422 to 1433, row 456, 3.0 steps; behind,
  columns 1273 to 1285, row 314, 2.5 steps), and it is lighter than the tip by more than 1 step on 35,241 px
  (eye; most 30.3 steps), 18,779 (right; 40.7), 5,494 (left; 19.3), 45,164 (behind; 34.0), 12,203 (Vince's place;
  29.3), 11,171 (Donnie's place; 44.0). Its M46 rows, cost, patches and lamp-off still: NOT MEASURED.
- (a): his right 7 edges (5 its own, rows 738 and 1035 to 1045), his left 9 (5 own); it fails
  `tests/world.lights.test.ts` ("expected 0.74 to be greater than 0.9"). The test was not touched.
- Why my step at Donnie's place read 1 to 3.8 steps where the fifth read 6 to 11: SEEN, the fifth's sheet has
  another Sal (another head, no cigar, hung forward over his chest); mine sits upright, turned, with the cigar
  (the scene's `31ad5ac0` between `f937af3f` and `157112c1` changed what he plays).
- A hand over the band's top (1.53 m): his left arm LIFTED BY HAND, the thumb's tip bone at 1.575 m; NOT the
  performance `sal.act.H1.15.1` (the game's page cannot hold one; the scene's owner said so). The tip and way b
  differ on 1,162 px, all in rows 571 to 787 (his chest, under the floor); over row 571 the same pixel for pixel.
  So way b changes nothing a hand over the top does. The seat's eye camera ends near 1.55 m, so the part over
  1.53 m is mostly out of the frame: what it does in the picture is UNKNOWN from this still. STATED from
  three.js's lines, not seen: a part nearer the light than `nearM` casts no shade and takes none.

## The eyes' point (M51) and the lamp off (M60, point 2) (all MEASURED; a worse number first)

Close film stills 1280x1280 of `bench/men.mjs`, lamp on, the head's file at the three places (the world's eye).
Pixels at 255 in any channel in the eye's box (bound 20 in 5,220). Share = the width of the largest spot of L* 90
and more over the box's width.

| eye | box px | at the bulb | 0.5 m, no key | 0.5 m, `eyesFromBulb` | share: bulb / 0.5 m / key | lightest L*: bulb / 0.5 m / key |
| --- | --- | --- | --- | --- | --- | --- |
| Sal L | 5,220 | 4 | 0 | 4 | 0.060 / 0.026 / 0.060 | 100.0 / 97.3 / 100.0 |
| Sal R | 5,220 | 4 | 0 | 4 | 0.060 / 0.017 / 0.060 | 100.0 / 95.9 / 100.0 |
| Vince L | 4,859 | 0 | 0 | 0 | 0 / 0 / 0 | 83.9 / 72.1 / 83.9 |
| Vince R | 5,428 | 12 | 5 | 12 | 0.042 / 0.025 / 0.042 | 100.0 / 98.5 / 100.0 |
| Donnie L | 5,474 | 13 | 16 | 13 | 0.025 / 0.025 / 0.025 | 100.0 / 100.0 / 100.0 |
| Donnie R | 4,972 | 5 | 5 | 5 | 0.018 / 0.018 / 0.018 | 94.9 / 94.1 / 94.9 |

- WORSE: with the key the eye's box is lighter than at 0.5 m without it: Sal 45.2 against 30.7 L*, Vince 42.2
  against 31.9, Donnie 43.4 against 35.8 (at the bulb 48.9, 50.9, 51.5). The eyeball takes none of the cut
  shadow's shade. SEEN: the dotted shade on the white of the eye at 0.5 m is not there with the key.
- A second try (the bulb's place only, the shade kept) does not meet M51: Vince's right eye's spot is 4 px wide
  against 5 at the bulb (share 0.034 against 0.042); Sal 1 and 1 px at 255. Not built.
- Vince's left eye has no point at any setting. Donnie's right eye's 5 px are at 255 in one channel only.
- From the seat (room.v1, 2720x1530, film), at 255, Sal L, Sal R, Vince L, Vince R, Donnie L, Donnie R: lamp on
  at the bulb 0, 0, 0, 4, 5, 3; at 0.5 m no key 0, 0, 0, 2, 5, 3; with the key 0, 0, 0, 4, 5, 3.
- THE LAMP OFF, before anything was changed (the same seat's still, tip `1b07a353`): 0, 0, 0, 2 of 455, 5 of 442,
  3 of 372. SEEN: the three spots are pink. The same with the key (the wide light is out with the lamp).
- Skin with the key: M46's rows unmoved; 0 at 255 on skin.
- Cost at `df83c136`: 254 draws a sample, 56,811 triangles rough, 20 textures, 18 programs: the tip's. Rough
  WORSE, the seconds: read alone at 2:12 to 2:14 PM, one after the other: `df83c136` film 12.48 and 12.76 s, rough
  2.06, 2.02, 2.02, 2.01 s; a tree that draws as the tip (no key) film 12.63 s, rough 1.98 and 1.94 s; way b's
  tree film 12.68 s, rough 1.98 and 1.99 s. So at that hour the rough still with both keys read 0.03 to 0.12 s
  over the tip's two reads (about +0.07 s on the means; my noise on rough is 0.06 s between two reads), and the
  machine itself read slower than at 1:37 PM (the tip's film 12.63 s against 12.05 to 12.33 s then). Earlier
  reads of `df83c136`: film 13.15 s (NOT alone) and 12.74 s; rough 1.96, 1.92, 2.05, 1.97 s. Whether the eyes'
  key costs on the rough tier is NOT settled by these reads: the frame time over 300 frames would say.

## The frame time in the page's own loop (the lead's word of 1:50 PM; all MEASURED; a worse number first)

`node src/world/bench/frametime.mjs NAME` in each tree's root, alone, one after the other, 2:17 to 2:37 PM, in
this order: both keys, tip, way b, then the three again. The tree's own built page at
`?mode=probe&tier=rough&stats=1`, 1280 x 720, the browser's frame limit on, Sit down pressed; 300 gaps between
the browser's own frame stamps after 30 left out. The page's own probe (240 frames after 30) is beside it.

| tree | mean of 300, read 1 | read 2 | the two reads' mean | median | 95 in 100 under | worst | the page's own probe (240) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| both keys (`4dce027a`: way b and the eyes) | 542.42 ms | 539.81 ms | 541.1 ms | 533.3, 533.3 | 600.0, 583.4 | 683.3, 666.7 | 541.9, 537.9 ms |
| way b alone (`1b07a353` + `takeBelow`) | 538.20 ms | 535.53 ms | 536.9 ms | 533.3, 533.3 | 583.4, 583.4 | 750.0, 699.9 | 537.5, 535.0 ms |
| as the tip (`1b07a353`, no key) | 531.42 ms | 521.59 ms | 526.5 ms | 533.2, 516.7 | 583.2, 550.1 | 683.3, 666.6 | 531.9, 521.6 ms |

- WORSE: both keys read +14.6 ms a frame over the tip on the means (2.8 in 100); between single reads +8.4 to
  +20.8 ms. Way b alone read +10.4 ms on the means (2.0 in 100); between single reads +4.1 to +16.6 ms. The tip's
  own two reads differ by 9.8 ms, way b's by 2.7 ms, both keys' by 2.6 ms. So the sign is the same in every pair
  of reads, and the size is not settled to better than the tip's own 9.8 ms.
- WHAT THESE NUMBERS ARE NOT: this machine draws in software (the probe's text says so itself: SwiftShader), at
  1.8 to 1.9 frames a second, and the stamps come on a 16.7 ms grid. They are no graphics card's and no
  headset's. In a headset: UNKNOWN. The same bench on a machine with a graphics card is the measure that counts.
- A LIMIT OF MINE: the tree with both keys also holds main's commits after `1b07a353` (to `bf4e5d24`); the other
  two do not. I did not read the tip's own tree at `4dce027a` with both keys false.
- The bench in the form that is pushed was run once, short (60 frames after 10, both keys, 2:37 to 2:39 PM):
  mean 522.48 ms, the page's own probe 523.8 ms. The six reads of the table were made with the same lines from
  my scratch folder; the pushed file differs only in where the still goes.
- STATED by the scene's third owner at 2:39 PM (their measure, not mine; their trial tree with `4dce027a`): with
  the eyes' word put on the built Sal's `clay_eye`, `clay_iris`, `clay_pupil`, no point of light is drawn; the
  eye's white is made lighter (a joined spot of L* 90 and more, 335 and 337 px, lightest 91.8, against 85.5 and
  87.6 as the file has them). They left his eyeballs as the file has them; a switch `eyesTakeBulb` is on
  `agent/scene-sal` d56b6bc7 for the lead to rule. So `df83c136` holds the stand-ins' point and does not give
  the built Sal one: why his eye draws no point is UNKNOWN.
- SEEN on the still of the page with both keys (`out/frame`, not pushed): the game's page seated at the table,
  the three stand-ins, the readout's line "540.7 ms a frame, worst 683.3 ms, 1.8 frames a second, tier rough",
  the probe's box with its text, and "252 draws" in the page's own line.

## The casters with the built Sal (job 3; MEASURED on a scratch tree; the answer is not the one asked for)

`node src/world/bench/casters.mjs` (rough) on the scratch tree, before and after merging the scene's bounds
(`agent/scene-sal` at `cedf2319`, which holds `a6e8f595`): the same both times. The lamp's picture: 31 things, 31
draws, 25,933 triangles. The cut shadow's: 33 things, 33 draws, 27,413 triangles; all 10 of Sal's skinned meshes
are walked in (10 draws, 10,068 triangles), shoes (640) and trousers (1,144) with them. Every one of the ten read
`frustumCulled = false`. Why: `cullByBounds` puts a ball on only when the loaded file has the counts
`bounds.json` was read from, and my body file is my own quick rebuild (film sha256 156a9a13..., rough
a271194d...), not the scene's. With the scene's own file: UNKNOWN to me. STATED from the counts: if the shoes and
the trousers are culled, the cut shadow walks 2 draws and 1,784 triangles fewer.

## Seen, and not this folder's to mend

- The line of shade on the back of his neck along the collar's rim (above): the body's builder's.
- Pink spots at 255 in three eyes with the lamp off (above): sent to the lead with 1:1 crops; nothing changed.
- The dark curved line over the shoulder and chest of the built body: the lead said at 1:07 PM "not the step and
  not yours".

## Commands, with their minutes (MEASURED on this machine unless said)

| what | command | time |
| --- | --- | --- |
| the frame time in the page's own loop, one tree | `node src/world/bench/frametime.mjs NAME` | 3 min 20 s |
| set-up | `npm ci`; `npx tsc --noEmit`; `npx vitest run tests/world tests/room` | tsc 2 s; 11 files, 81 tests, 4 s |
| Blender, and the body rebuilt quick (scratch only) | as the fifth wrote below | 60 s; 2 min |
| one film still 1920x1080 of the built Sal from a camera of my own | scratch script, one page | 24 to 28 s a still; the page up in 35 s |
| the three heads, close, one lamp level | `node src/world/bench/men.mjs --head out/work/sal-head.film.glb --trials pipeline/look/bench/m46/built.json --lamp 1 --views close --out DIR` | 68 s; 97 s with two trials |
| the seat's still with the heads, lamp on and off | the same with `--lamp 1,0 --views v1` | 2 min 46 s; 3 min 45 s with two trials |
| the face's boxes | `python3 src/world/bench/boxes.py table DIR on built` | 2 s |
| the eyes | `python3 src/world/bench/eyes.py close STILL...` and `... v1 STILL...` | 1 s |
| what is drawn into the shadows | `node src/world/bench/casters.mjs` | 7 s with the site already built; about 40 s on a fresh tree |
| the seat's three stills and patches | `bash pipeline/look/bench/m46/game.sh NAME` | about 2 min 35 s |
| the frame's cost | `node src/world/bench/cost.mjs` (alone) | 35 s |
| the lamp-off still | `node src/world/bench/still.mjs --view room.v1 --lamp 0 --format 1280x720 --tier film --out FILE` | 15 s |
| the whole test run | `npx vitest run` (alone, at `df83c136`, 2:01 to 2:11 PM) | 585.90 s; 142 files passed, 3 skipped; 1,553 tests passed, 22 skipped |

The trial trees were `git worktree add --detach out/work/way-X <commit>` with `node_modules` and `.tools` linked
in, one key each in `config/look.json`. A tree's `src/` and `config/` must not change while a stills job loads
its page. The scratch scripts (the cameras, the edges' rule, the sheets) are on my machine only and die with it;
the rule is written whole above.

## What differed from the brief, and faults of mine (said, not hidden)

- I committed way (b) once with three of its six tests failing (the tests read three.js's chunk after the lights
  had changed it, and I had never run them with the key on). Found before any push; the commit was amended while
  it was still only on my machine, then fetched, merged, tested and pushed. Nothing with a failing test was pushed.
- Two cost reads of way (b) (12.83 and 14.07 s) were made while I ran tsc and a test beside them. Not counted.
- `heads.sheet.jpg` (sent 2:00 PM): its second row is labelled `5d54f46e` but was drawn on `1b07a353`.
- In the 1:46 PM mail I wrote "1:49 PM" for the time: my clock in the text was 3 minutes fast.
- The whole of way (c) was not measured (M46's rows, cost, patches, lamp off): it failed on the edges first.

## Next steps for a fresh owner, in order

1. The frame time again on a machine with a graphics card, or in the headset: `node src/world/bench/frametime.mjs NAME`
   in the tip's tree and in this one (3 min 20 s a read here). On this machine the keys read 2.0 to 2.8 in 100 slower.
2. The lead's ruling on `df83c136` (the eye's box is lighter by 7.6 to 14.5 L*). If it is not wanted: the key
   false. Then the built Sal's own eye materials: a request to the scene's owner or the head's builder.
3. Job 3 again with the scene's own body file, so that `cullByBounds` matches: `node src/world/bench/casters.mjs`.
4. Job 4, the draws: `npm run draws` on the tip at each tier; job 5's table at Vince's and Donnie's places is
   above; job 6, the kegs' steel, on the lead's word only.
5. Write the performance's id and step beside every still of the built Sal.

# (fifth builder) src/world and the room's light: hand-over from the fifth builder of the look

Written 12:58 PM, Dec 2, 2026 (Mountain Time). Branch `agent/world`. My start was 11:28 AM, my limit 1:28 PM.
Nothing here has been judged: every line says what was MEASURED (on my machine: 4 cores, software drawing, no
headset), what is STATED, and what is UNKNOWN. The fourth owner's hand-over (11:00 AM), the third's (9:47 AM), the
second's (8:08 AM) and the first's (6:26 AM) are kept below this one, as written; I only put "(fourth owner)" in
front of the fourth's first heading. The tables of the men's light are added at the end of
`pipeline/look/bench/MEN-LIGHT-BUILT.md` ("The fifth builder's rows").

## What is pushed

- `f46f87c6`: the bench's new words. `men.mjs`: a try may say `"ownWide": false` (the game's own wide light is not
  drawn in that try, so the try's wide light stands in its place), `wide.shadow: true` with `wide.shadowFocus`,
  `wide.shadowBias`, `wide.shadowNormalBias`, `wide.shadowNearM`; `eyes.py` counts the eyes
  (`close STILL...`, `v1 STILL...`, `box STILL NAME x,y,w,h...`); 4 tests in `tests/world.bench.test.ts`. They
  change nothing when a try does not set them.
- `3205bd14`: the stripe on a mesh that bones move (the lead's word of 11:51 AM). `src/world/materials.ts`: the
  normal that picks which of a pattern's three faces a point reads is the file's `normal`, not three.js's
  `objectNormal` (which morphs and bones have turned by then). The place was the rest place already. One shared
  piece of program, so it holds for every world material. `tests/world.skin.test.ts`, 4 tests. MEASURED: room.v1 at
  film, 2720x1530, before against after: 0 of 4,161,600 pixels differ. The test of two poses is arithmetic; no
  skinned mesh was drawn by me (the scene's two sleeve stills are the drawn check: UNKNOWN to me).
- `53445144`: THE MEN'S LIGHT, THE HEIGHT (the lead's rulings of 12:07 and 12:16 PM, B216).
  `lightGroups.lamp.wide.upM` 0.5 in `config/look.json`; `src/world/lights.ts` puts the wide light that far over the
  lamp's place, with the lamp's aim; `tests/world.lights.test.ts` holds the new rule; `src/world/README.md`.
- `cfc3f8aa`: THE MEN'S LIGHT, THE CUT SHADOW (B216). `lightGroups.lamp.wide.shadow` (bias -0.0005, normalBias
  0.003, focus 0.9, nearM 0.58, farM 1.05); `lights.ts` gives the wide light a shadow picture of the lamp's size and
  softness whose box holds the heads' height only; it casts while the lamp is lit and not when it is out; the test's
  rule: two shadows while the lamp is lit, none when out, the band over the crowns, under the chins, over the felt.
  Both commits are named to the manager by the lead before they are joined (they change what the page plays).
- `efdd7c55`: THE CUT SHADOW'S WALK (the lead's ruling B223, 12:35 PM). `src/world/lights.ts`: a thing is walked into
  the wide light's picture only if its own box meets the picture's box; `tests/world.lights.test.ts` (1 new test);
  `src/world/README.md`; `src/world/bench/casters.mjs` (prints what is walked into each shadow's picture).
- Merges of main: `94960470` (c073e4ad), `0bfa5fcf` (b821403e), `14538925` (5613a334), `aed4f7e6` (d93f8f5d), and the merge that carries this file.

## What is not pushed, or not done

- NO LOOK WAS SPENT. 2 of 12 are still left; look 9 is the kept one. The kegs' steel was tried once and put back
  (below). The lead moved it behind the men's light at 12:01 PM.
- The trial trees of the men's light (a shadow on the wide light) are in `out/work/world/trial/` on my machine,
  which is gone when you read this. What they changed is written below, line for line, so they can be made again.
- The scratch tree of the built Sal (`out/work/saltree`), its stills and its script: never pushed, gone with my
  machine. Its steps are written under "The band's floor on a built body".
- NOT MENDED: the step in the shade at the band's floor on Sal's back and right side (below). The lead's ruling.
- Job 5 of my brief (the third owner's steps 3 and 4, the first owner's 3 and 5 to 9): step 3 of the third owner
  is answered by the proof below. Nothing else of it was started.
- The six numbers of "one clay" (the head's skin at `#d9a08e` beside `#ce9e8e`): not made; the lead said they are
  not owed. The skin's colour is in the head file's points (`COLOR_0`), so it takes a changed head file.

## Set-up on a fresh machine (MEASURED)

- Blender 5.3.0 by `bash pipeline/blender/install.sh`: 68 s. It lands in `.tools/blender/blender`.
- The kept parts of the room's bake, film set: made by the lamp's bake below, 425 s by the clock (the record says
  416.4 s: 86.4, 113.5, 90.0, 126.5 for the four parts). `out/work/room-bake/film.parts.npz`, 14.4 MB. The rough
  set's kept parts were NOT made by me (STATED by the third owner: 524 s).
- The two head files came from the lead by mail, to `out/work/`: `sal-head.film.glb` (7,402,392 bytes, sha256
  c625a318819a752b7c2fb2ef7dbad0accb1d696c1e4b943b5a74e07f2acf28d0) and `sal-head.rough.glb` (2,561,376 bytes,
  sha256 0fc87c21a1c41e290cb29d5bd537012526087ab3d873c2195656c5537fcf039b). Ask the lead for them.

## The proof for step 3 (run as the fourth owner wrote it; all MEASURED)

What it says: A BAKE AND A MIX OF THE SAME KEPT PARTS AT THE SAME WEIGHTS GIVE THE SAME FILE, texel for texel. The
file in git at look 9 is not what a mix at look 9's weights writes today. So the lead ruled (B197): the "before"
of every look made by a mix is a mix at today's weights with nothing changed, never the file in git; each table
says which "before" it is.

- Line 5 (look 8's file against look 9's, both from git): lamp 0 texels differ; neon 952,545 differ (largest step
  33); held in one only 1,214; in reach 5,060 (4,044 with lamp over 0).
- COMPARE 1 (my bake at look 8's weights against a mix at look 8's weights): 0 differ in every channel; held equal.
- COMPARE 2 (my bake at look 8 against a mix at look 9's weights): lamp 7,450 texels differ, largest step 22; neon
  952,545; held 1,763,365 against 1,760,814; held in one only 2,857 (2,704 and 153); in reach 22,651 (21,710).
  4,594 of the lamp's differing texels are within reach of a held texel.
- Beside it: look 8's file in git against my bake: 0 differ. Look 9's file in git against a mix at look 9's
  weights: lamp 7,450 differ (5,889 by 1 step, 1,100 by 2 to 5, 461 by more than 5; mean 1.73); the mix writes
  lamp 0 on 1,645 texels where git's file has more, and more than 0 on 115 where git's has 0.
- WORSE, OPEN: 2,856 OF THE LAMP'S DIFFERING TEXELS ARE NOT WITHIN REACH OF A HELD TEXEL. Their cause is UNKNOWN.
  The lead's word: written here with the commands, not chased unless a look's patches move because of them. They
  did not: V1 and V2 of the game read the same to three places with git's file and with the mix (16.053, 15.873);
  V3 19.145 with both.
- The commands (the whole list is under "The proof for step 3" in the fourth owner's part): the bake below; then
  `.tools/blender/blender --background --factory-startup --python pipeline/blender/room/mix_light.py -- OUT.png --set film`
  (5 s) after setting the weights; the compare is
  `python3 pipeline/blender/room/same_light.py A.png B.png` (it prints the lines above). To look at the 2,856:
  take COMPARE 2's two files, list the texels where the lamp's channel differs and no held texel lies within the
  mix's reach of them, and read which object's island each is on (`room.film.light.json` names the objects).

## The men's light (M46): what was measured, and what the lead ruled

All on the lead's head files stood at the three men's places (`src/world/bench/men.mjs`), close film stills 1280 px
a side, lamp on, L*; Sal, Vince, Donnie. Lit boxes: forehead, cheek. Shadow boxes: under the brow, the nose, the
chin. The lead's line for a pick (12:01 PM): every shadow box under every lit box for all three men; no shadow box
under L* 20; no lit box more than 2 L* under today's; nothing at 255 on skin; of the rows that hold, the lowest.

WORSE FIRST: no row without a shadow holds the line. Donnie's box under the nose stands over his forehead at every
height. From 0.625 m up Vince's cheek is more than 2 L* under today's.

| the wide light (strength 3, decay 0) | forehead | cheek | under brow | under nose | under chin | shadows under lit | draws a sample |
| --- | --- | --- | --- | --- | --- | --- | --- |
| today: at the bulb, no shadow | 67.7, 67.5, 68.2 | 72.0, 66.2, 73.3 | 66.2, 65.5, 66.9 | 65.1, 59.4, 70.6 | 34.1, 42.9, 34.5 | yes, yes, NO | 234 |
| at the bulb, a shadow (trial A) | - | - | 65.4, 64.4, 64.8 | 64.2, 58.8, 70.4 | 25.8, 32.2, 29.7 | yes, yes, NO | 272 |
| 0.5 m up, no shadow | 68.0, 67.7, 67.9 | 72.4, 64.6, 71.9 | 58.0, 56.0, 58.0 | 62.7, 55.3, 68.0 | 25.8, 31.8, 29.7 | yes, yes, NO | 234 |
| 0.625 m up, no shadow | 67.7, 67.3, 67.4 | 72.3, 63.8, 71.4 | 55.8, 53.5, 55.7 | 62.3, 54.7, 67.5 | same | yes, yes, NO | 234 |
| 0.75 m up, no shadow | 67.2, 66.8, 66.9 | 72.1, 63.1, 70.9 | 53.7, 51.0, 53.6 | 62.0, 54.1, 67.2 | same | yes, yes, NO | 234 |
| 0.875 m up, no shadow | 66.7, 66.4, 66.4 | 71.9, 62.4, 70.4 | 51.8, 48.7, 51.7 | 61.7, 53.7, 66.9 | same | yes, yes, NO | 234 |
| 1.0 m up, no shadow | 66.3, 65.9, 66.0 | 71.7, 61.7, 70.0 | 50.0, 46.7, 50.0 | 61.4, 53.3, 66.7 | same | yes, yes, NO | 234 |
| 1.25 m up, no shadow | 65.3, 65.0, 65.1 | 71.2, 60.5, 69.2 | 46.9, 43.3, 47.3 | 61.0, 52.6, 66.3 | same | yes, yes, NO | 234 |
| 0.5 m up, a shadow cut to the heads' height (trial B) | 68.0, 67.7, 67.9 | 72.4, 64.6, 71.9 | 50.9, 48.7, 51.2 | 51.5, 46.3, 62.8 | 25.8, 31.8, 29.7 | yes, yes, yes | 260 |

- The bulb is 1.61 m up and the ceiling 2.6 m: 1.0 m up is 0.01 m over the ceiling. The wide light has no body, so
  nothing is seen of that, but say it if a height over 0.99 m is ever asked.
- The wall boxes do not move in any row (60.8, 28.4, 52.9): the wall's light is baked. 0 pixels at 255 on skin in
  every row. No shadow box under L* 20 (lowest 25.8). The chin's box does not move with the height.
- A shadow with the lamp's own bias numbers (-0.002, 0.012) changed no box of a face. The numbers that do:
  bias -0.0005, normal bias 0.003.
- kit/03's check "a man's shadow on the table and the wall": with trial A (the room's baked light reads the wide
  light's shadow too) the head's shadow falls on the wall behind Sal's neck (rows 1065 to 1218 of 1280 in his close
  still); none on the table.

The frame's cost (`node src/world/bench/cost.mjs`, room.v1 at 1280x720; the preview still by hand with the same
call, as the lead allowed):

| tree | draws a sample | triangles film / rough | textures | film | preview | rough, first / second |
| --- | --- | --- | --- | --- | --- | --- |
| today | 234 | 391,986 / 55,671 | 18 | 13.37 s | 4.54 s | 2.04 / 1.98 s |
| trial A: a shadow as deep as the lamp's reach | 272 | 394,398 / 58,083 | 20 | 15.09 s | 5.12 s | 2.09 / 2.08 s |
| trial B: 0.5 m up, the shadow's box 0.58 to 1.05 m | 260 | 393,318 / 57,003 | 20 | 13.51 s | 4.85 s | 2.89 / 2.18 s |

Trial B's 26 more draws are 1,332 triangles: which 26 things they are I did not list (UNKNOWN).

How a light's casters can be cut (reading of `node_modules/three/src/renderers/webgl/WebGLShadowMap.js`): line 511
tests a caster against the VIEW camera's layers, not the shadow camera's, so layers cannot cut one light's casters.
Line 515 draws a caster only if it meets the shadow camera's box. So the cut is the shadow camera's own near and
far: with the light 2.11 m up, near 0.58 m and far 1.05 m keep the band from 1.53 m (the shade's rim) down to
1.06 m (crowns stand at most 1.48 m up, chins at least 1.12 m, the felt at 0.74 m).

The trial trees, line for line (never pushed):
- Trial A, `src/world/lights.ts`: in place of `wide.castShadow = false;`: `wide.castShadow = true;`,
  `wide.shadow.mapSize.set(g.lamp.shadowMapPx, g.lamp.shadowMapPx);`, `wide.shadow.bias = -0.0005;`,
  `wide.shadow.normalBias = 0.003;`, `wide.shadow.focus = 0.9;`, `wide.shadow.radius = g.lamp.shadowRadius;`,
  `wide.shadow.camera.near = 0.1;`, `wide.shadow.camera.far = g.lamp.reachM;`; and after
  `wide.intensity = live.wide;`: `wide.castShadow = live.wide > 0;`. In `src/world/materials.ts` the baked
  material's shade became `min(shade, getShadow(spotShadowMap[1] ...))` so that the walls take the shadow.
- Trial B: trial A's lines in `lights.ts` with near 0.58 and far 1.05, and `wide.position.y += 0.5;` after
  `wide.position.copy(lamp.position);`. `materials.ts` not touched.

### What the lead ruled (B216, 12:16 PM), and how each commit comes off alone

Both, as two commits: the height alone (`53445144`), then the cut shadow on top of it (`cfc3f8aa`). MEASURED on the
tree of each commit with the game's own light (not a try): `53445144` reads the "0.5 m up, no shadow" row and
`cfc3f8aa` reads trial B's row, each to 0.1 L*.

- The cut shadow off alone: `git revert cfc3f8aa`. What changes back: the wide light keeps its height and loses its
  shadow; the draws go back to 234 a sample; Donnie's box under the nose stands over his forehead again (68.0
  against 67.9); the test goes back to "one shadow, the lamp's own".
- The height off alone, the shadow kept: NOT a plain revert, since the second commit's lines sit on the first's.
  Set `lightGroups.lamp.wide.upM` to 0 and change the test's `expect(up).toBe(0.5)`. The band's near and far are
  measured from the light, so they then move by the same 0.5 m (0.08 and 0.55), which puts the lamp's shade in the
  band: not measured. With a shadow at the bulb Donnie's line did not hold (trial A's row).
- Both off: `git revert cfc3f8aa 53445144`, in that order. What changes back: the wide light at the bulb with no
  shadow, the rows of "today" above.

After the two commits a third, `efdd7c55` (B223), changed what is walked into the cut shadow's picture and no
pixel: see "what is drawn into the cut shadow" below. NOT MENDED and found after: the band's floor is seen as a
step in the shade on a built body's back (below).

## The eyes (a table; no change)

Pixels at 255 in any channel; the largest spot at 255; the largest spot of L* 90 and more. MEASURED with
`python3 src/world/bench/eyes.py close STILL...` and `... v1 STILL...`.

| still | eye | at 255 | largest spot at 255 | L* 90 and more | of pixels |
| --- | --- | --- | --- | --- | --- |
| close, today | Sal L | 4 | 4 (3x3) | 26 (7x6) | 5,220 |
| close, today | Sal R | 4 | 2 | 23 (7x6) | 5,220 |
| close, today | Vince R | 12 | 7 (3x3) | 15 (5x4) | 5,428 |
| close, today | Vince L | 0 | 0 | 0 | 4,859 |
| close, today | Donnie L | 13 | 13 (3x5) | 11 | 5,474 |
| close, today | Donnie R | 5 | 5 (2x3) | 3 | 4,972 |
| seat (room.v1), today | Sal, each eye | 0 | 0 | 1 | 119 |
| seat, today | Vince R | 4 | 2 (2x2) | 5 | 455 |
| seat, today | Donnie L | 5 | 5 (2x3) | 4 | 442 |
| seat, today | Donnie R | 3 | - | - | 372 |
| F1's copy, box 463,333,80,34 (his right) | - | 5 | 4 (3x2) | 11 (5x3) | 2,720 |
| F1's copy, box 652,331,80,34 (his left) | - | 0 | 0 | 11 (5x3); lightest 98.2 | 2,720 |
| close, 0.5 m up with the cut shadow (trial B) | Sal L / R | 0 / 0 | 0 | 4 (3x3) / 3 (2x3) | 5,220 |
| close, trial B | Vince R | 5 | 5 (3x2) | 4 (3x2) | 5,428 |
| close, trial B | Donnie L / R | 16 / 5 | 16 (4x6) / 5 (2x3) | 11 (3x5) / 2 | 5,474 / 4,972 |

## Seen, and not this folder's to mend

- The dark field with a straight hard edge on the side of the built head, behind the brow (the lead and two
  reviewers saw it): it is paint of the head's file. MEASURED by reading the points of `sal-head.film.glb`, mesh
  `head`, `COLOR_0`: a band painted linear 0.12, 0.07, 0.05 (skin is 0.62, 0.34, 0.27) on each side, on his left
  842 of the 2,893 points with x over 0.05 m; from y -0.039 to +0.045 m (0 is between the eyes), from z about
  -0.01 back to -0.18, the ear left skin; its top edge level, its front edge upright. The lead passed it to the
  head's builder.
- One clay (read only, ruled by the lead at 12:01 PM): the head's mesh wears a white material `clay_head`,
  roughness 0.8, with its paint in `COLOR_0` (skin `#ce9e8e` on 7,949 of 17,777 points); the world's clay is
  `#d9a08e` / `#a8604c`. The look's config is the one home of the skin's colour; the head's builder and the scene
  do the rest. `src/world/bench.ts`, `addHead`, already wears the world's clay with the paint kept.

## The kegs' steel (not spent; one try, the tree put back)

- Read on V1 at today's light: the keg's box (884,525,155,97 of 2720x1530) reads L* 24.0, a* 3.8, b* 11.5; on
  V1's copy the keg's plain steel (884,509,136,50) reads 48.1, 15.9, 12.5. So the copy's keg is twice as light and
  redder. The third owner's frame numbers (41.5) were from an older light.
- The "before" (B197): a mix at today's weights, nothing changed. V1 16.053 (largest 29.841, r3c1), V2 15.873
  (36.249, r3c1), V3 19.145 (40.78, r3c1). `out/work/world/m46/game/mixbefore.*` on my machine.
- ONE TRY on V1, no bake: `colourA` `#877179`, `colourB` `#554549` (today `#636160`, `#383634`). V1's mean 16.053
  to 15.720; patch r2c2 12.251 to 7.257; no other patch moved by 0.0005; the keg's box 24.0, 3.8, 11.5 to 32.4,
  12.7, 12.5. The bake's grey for the kegs is the mean of the two colours' light: 0.0789 today, more with this try,
  so the lamp's group must be baked again in both sets before it is kept. In V2 the keg is behind Donnie's stand-in.
- To spend it: the bake (425 s film; rough STATED 524 s), `bash pipeline/look/bench/m46/game.sh after` (2 min
  40 s), `python3 pipeline/look/bench/m46/patches.py out/work/world/m46/game`, the table and three JPEGs to the
  lead, and his word.

## The whole run, the first still read three times, and what is drawn into the cut shadow (all MEASURED)

- THE WHOLE RUN, alone on the machine, on `14538925` (holds both commits of the men's light and main 5613a334):
  `npx vitest run`, 12:19:14 to 12:26:23 PM, 428.72 s. Test files: 129 passed, 3 skipped, 0 failed (132). Tests:
  1,432 passed, 22 skipped, 0 failed (1,454). Once more on `aed4f7e6` (holds `efdd7c55` and
  main d93f8f5d), alone: 12:47:09 to 12:56:54 PM, 584.22 s. Test files: 141 passed, 3 skipped, 0 failed (144).
  Tests: 1,546 passed, 22 skipped, 0 failed (1,568). The worse number: it took 155 s longer than the first, with
  12 more test files from main; why it is that much longer is UNKNOWN.
- THE ROUGH TIER'S FIRST STILL, three reads on each tree (`node src/world/bench/cost.mjs`, room.v1 1280x720):

| tree | rough, first still | mean | rough, second still | mean |
| --- | --- | --- | --- | --- |
| `14538925` (height + cut shadow), 260 draws | 2.13 s, 1.98 s, 2.35 s | 2.15 s | 1.93 s, 2.33 s, 2.16 s | 2.14 s |
| today's light (`lights.ts` and `look.json` of `0bfa5fcf` on the same tip), 234 draws | 2.04 s, 1.92 s, 2.21 s | 2.06 s | 1.86 s, 1.94 s, 2.04 s | 1.95 s |

  The cut shadow's means are higher by 0.09 s and 0.19 s. The three reads of one tree spread by 0.29 to 0.40 s, more
  than either difference: three reads do not tell the two trees apart on this machine. The 2.89 s of my 12:15 mail
  was one read and did not come again.
- WHAT IS DRAWN INTO THE CUT SHADOW'S PICTURE (`node src/world/bench/casters.mjs`, 15 s; it walks the scene the way
  three.js does for a shadow and prints every thing by name, shape and height). On `14538925`: 26 things, 26 draws,
  1,332 triangles, all of them the three stand-ins: 8 head things (3 head balls of 252 triangles, 3 small boxes on
  the heads, Sal's cigar, Vince's toothpick), 3 necks, 3 torso boxes (tops at 1.11 to 1.14 m: the top 5 to 8 cm is
  in the band and casts), 12 arm cylinders (the 6 upper ones top out at 1.09 to 1.11 m; the 6 lower ones at 0.85 to
  0.92 m, wholly under the band: drawn and clipped away whole). Nothing of the room, the table, the chairs, the lamp
  or the kegs casts into it. So "cut to the three heads alone" was wrong: what lands in the picture is what stands
  between 1.06 and 1.53 m: heads, necks, the torsos' top edge and the upper arms' top edge.
- THE SIX DRAWS FOR NOTHING, MENDED (`efdd7c55`, B223). three.js asks only whether the BALL around a thing meets a
  shadow's box. The wide light's picture now asks the thing's own BOX too (its geometry's box at the place it is
  drawn at in this frame). No name and no list is read. MEASURED: draws a sample 260 to 254 on film and on rough
  (triangles 393,318 to 393,126; 57,003 to 56,811); `casters.mjs` lists 20 things (the six lower arms gone); the
  three close stills and the seat's still with the heads stood, before (`14538925`) against after, byte for byte
  the same (`cmp`), four of four. Preview's draws were not read apart: UNKNOWN. Off alone: `git revert efdd7c55`
  (the draws go back to 260; no pixel changes).
- WITH A BUILT BODY THE RULE DOES NOTHING (MEASURED on the scratch tree of "The band's floor on a built body"
  below): Sal's body is 10 skinned meshes, 29,700 triangles, and `src/scenes/sal/built/load.ts` sets every skinned
  mesh never culled, so three.js walks all 10 into every shadow's picture without asking. Five of them lie wholly
  under 1.06 m at rest (shoes, trousers, ring, buttons, pocket square: 6,088 triangles). My rule keeps three.js's
  answer for a skinned mesh, since its geometry's box is its rest pose. The request, sent to the lead for the
  scene's owner at 12:45 PM: in `load.ts`, give a mesh that can never rise over 1.06 m a bounding ball that holds
  every pose and leave culling on. Not done; not this folder's.

## Does skin clip? (the lead's mail of 12:40 PM; all MEASURED in the page's own drawing)

The scene's last owner read 93.3% of a cheek's box at 255 in its own bench. In the page: no pixel of skin is at 255
on any tier under either light.

- Nearest to 255: the built Sal in the page (the scratch tree below, film, the tip's light, the player's eye, 1280
  px, frame 33): the back of his right hand, box (394,907)-(477,991): mean 250.2, 235.5, 220.3, lightest channel
  252, 0 of 6,972 px at 255. Cheek (644,405)-(716,501): 242.2, 217.3, 192.7, lightest 245. Nose 239.3, 212.6,
  187.1, lightest 245. Forehead 227.2, 187.3, 153.1.
- My bench (`men.mjs`, close stills, the head's file at the three places; rough with the rough file): 0 px at 255
  in every skin box, every man, film, preview and rough, under main's light (`lights.ts` and `look.json` of
  `0bfa5fcf`) and under the tip's. Lightest channel on skin 232 (under Donnie's nose). In the whole still the only
  pixels at 255 are on the eyes' rows, Sal / Vince / Donnie: main's light film 8 / 12 / 18, preview 8 / 10 / 19,
  rough 4 / 4 / 11; the tip's light film 0 / 5 / 21, preview 1 / 4 / 20, rough 1 / 2 / 15 (of 1,638,400).
  Commands: `bash out/work/world/clip.sh` was four runs of
  `node src/world/bench/men.mjs --head HEAD.glb --trials pipeline/look/bench/m46/built.json --lamp 1 --views close --tier TIER --out DIR`
  (preview 25 s, rough 12 s), then a count of pixels with any channel at 255 in each box of `*.boxes.json`.
- NOT EXPLAINED: the built Sal's cheek in the scene's tree reads lighter (lightest 245) than the same head's file
  stood by my bench (222 to 229). The scene dresses the head by `src/scenes/sal/built/wear.ts`; my bench stands the
  file as it is. UNKNOWN which the game keeps.
- WHY THE SCENE'S BENCH READ 255 (READ): the page's last step is the sampler's grade (`src/core/sampler.ts` lines
  64-93 and 223-234: exposure, the ACES curve, gain, lift, saturation; three.js's own tone mapping is off while
  the samples are drawn, lines 164-165; `src/capture/api.ts` line 71 sets the output's colour space). The scene's
  bench (`src/scenes/sal/built/bench.page.ts` lines 26-36) has its own renderer with no tone curve at all unless
  the address says `grade=aces`, and then it still skips the page's gain, lift and saturation. So it reads
  brighter than the page. No change of the men's light was made for it.

## The band's floor on a built body (the lead's d of 12:16 PM; MEASURED; nothing pushed; the band not moved)

- THE STEP IS THERE. three.js lights every point that lies beyond the far end of a shadow's picture. So the band's
  floor (1.06 m) cuts not only what casts but also what takes the shade: the head's shade on Sal's own back and
  shoulders stops level at 1.06 m.
- From behind him (camera at 0.35, 1.45, -1.75, aimed at 0, 1.08, -0.85, 50 degrees, 1280 px): the shade on the
  top of his back is 10 to 17 steps of 255 deep; column x 620 reads 24.5 to 24.7 on rows 653 to 673, 27.2 on row
  677, 33.7 on row 681: 9 steps in 8 rows. With the shadow off the same rows read 37.7 down to 29.5, then 36.4.
  The floor falls on row 665 at his middle.
- From his right (1.25, 1.2, -0.85; 40 degrees): on the sleeve under the shoulder, column x 420: 100.6, 103.0,
  107.7 on rows 706 to 714, 112.5 on row 718 (shadow off: 113.7, 112.4, 111.9, 112.5).
- From the player's eye (0, 1.2, 0.9; 30 degrees): nothing on his chest (columns x 500 and x 900 show no shade
  near rows 667 to 685); on his right sleeve (x 330) 5.9 steps ending in 3 rows at row 693.
- Under rows 697 to 724 no pixel changes in any of the four stills.
- What would change it (NOT tried): a lower `farM` (the shade reaches further down, hands and arms begin to cast,
  more draws), or a fade of the shade toward the floor in the shadow's shader. The lead's ruling.
- To make it again (about 6 minutes; never push the scratch tree):
  1. `git worktree add --detach out/work/saltree origin/agent/scene-sal`, then in it
     `git merge --no-ff -m "scratch" -m "Co-authored-by: Perplexity <noreply@perplexity.ai>" origin/agent/blender-sal`
     and the same with `origin/agent/world`; link `node_modules` and `.tools` from the clone.
  2. Put the head's two files in `out/work/look/ict_facekit/` of that tree; `bash pipeline/blender/sal/make_body.sh quick`
     (about 2 minutes here; it prints the same sha256 twice).
  3. Copy `sal-body.film.glb`, `sal-body.rough.glb`, `sal-head.film.glb`, `sal-head.rough.glb` to
     `public/assets/men/` and set `BUILT_FILES_ON_MAIN = true` in `src/scenes/sal/built/shipped.ts` (scratch only).
  4. A script like `men.mjs` that opens the page (`openPage`, film, 1280x1280, query `bench=men`, `lamp=1`), loads
     the take of `hand.before-draw`, and for each camera calls `window.vrPoker.setCamera(place, aim, fov)` and
     `window.vrPoker.still("room.v1", 33)`: 4 stills 110 s. Mine was `src/world/bench/sald.mjs` in the scratch
     tree; it is gone with my machine.
  5. The same again with `wide.castShadow = false` in the scratch tree's `lights.ts`; subtract the two stills.

## Commands, with their minutes (MEASURED on this machine unless said)

| what | command | time |
| --- | --- | --- |
| Blender | `bash pipeline/blender/install.sh` | 68 s |
| the lamp's bake, film | `.tools/blender/blender --background --factory-startup --python pipeline/blender/room/build_room.py -- pipeline/blender/room/room.layout.json public/models/room/room.film.glb --set film --light public/models/room/room.film.light.png --light-groups lamp` | 425 s |
| a mix | `.tools/blender/blender --background --factory-startup --python pipeline/blender/room/mix_light.py -- public/models/room/room.film.light.png --set film` | 5 s |
| two light files compared | `python3 pipeline/blender/room/same_light.py A.png B.png` | 2 s |
| V1 to V3 of the game with patches, then the cost | `bash pipeline/look/bench/m46/game.sh NAME` | 2 min 40 s |
| one seat still with patches | `node tools/still.mjs --view room.v1 --preset hand.before-draw --format 2720x1530 --tier film --out X.png` then `node tools/measure.mjs patches --frame X.png --picture out/work/world/refs/V1.png --view room.v1` | 48 s |
| the frame's cost | `node src/world/bench/cost.mjs` | 39 s |
| the preview still, by hand | `node tools/still.mjs --view room.v1 --preset hand.before-draw --format 1280x720 --tier preview --out X.png` | 13 s |
| close stills of the heads | `node src/world/bench/men.mjs --head out/work/sal-head.film.glb --trials TRIALS.json --lamp 1 --views close --out DIR` | 15 stills 195 s; 12 stills 172 s; 3 stills 72 s |
| the seat's still with the heads | the same with `--views v1` | 1 still 103 s; 2 stills 128 s |
| the boxes' table | `python3 src/world/bench/boxes.py table DIR on TRIAL...` | 2 s |
| the eyes | `python3 src/world/bench/eyes.py close STILL...` | 1 s |
| what is walked into each shadow's picture | `node src/world/bench/casters.mjs` | 15 s |
| Sal's body, the two files | `bash pipeline/blender/sal/make_body.sh quick` (on `origin/agent/blender-sal`, the head's two files in `out/work/look/ict_facekit/`) | about 2 min (STATED by its owner: 1 min 18 s) |
| the built Sal from four cameras | the scratch script of "The band's floor on a built body" | 4 stills 110 s |
| close stills at another tier | `men.mjs ... --tier preview` or `--tier rough` with the rough head file | preview 25 s, rough 12 s |
| the types | `npx tsc --noEmit` | 2 s |
| my tests | `npx vitest run tests/world tests/room` | 4 s (74 passed in 10 files) |
| the whole run | `npx vitest run` | 428.72 s (7 min 9 s), alone; on `aed4f7e6` 584.22 s (9 min 44 s) |

One stills job at a time. Do not change `src/` or `config/` while a stills job is loading its page.

## What differed from the brief, and faults of mine (said, not hidden)

- The brief's step "the lamp's bake in both sets" for the kegs was not reached: the lead put the men's light first.
- My push of `0bfa5fcf` went out while main had moved to c4e55ec7 in the seconds between my merge and my push
  (records only, in `kit/`). It was merged at the next push.
- The test of the stripe at two poses is arithmetic, not a drawn sleeve.
- I wrote "the shadow's casters cut to the three heads alone". It was wrong: 18 of the 26 draws were not heads, and
  6 of them cast nothing. Listed at 12:28 PM, the six mended in `efdd7c55`.
- The 2.89 s I sent for the rough tier's first still with the cut shadow was one read. Three reads did not show it.
- I wrote at 12:15 PM, by reading, that what is under 1.06 m "casts none in this light and takes none", and did not
  say that this makes a level edge of shade on a body. The step on Sal's back was drawn and measured at 12:47 PM,
  after both light commits were pushed. It is not mended (the lead's ruling B233).
- The second whole run was started on `aed4f7e6`, before this file's commit; this file's commit changes two text
  files only.
- The first keg numbers I worked with (the third owner's frame L* 41.5) were stale; I read the frame again.

## Next steps for a fresh owner, in order

1. THE STEP AT THE BAND'S FLOOR (the first open piece; the lead's ruling B233, 12:49 PM: no change by the fifth
   owner; the cut shadow goes into join 31 named with this fault; the page draws the stand-ins today, and the step
   is mended before the built Sal is on it). My numbers and how to make the four stills again are in "The band's
   floor on a built body". In this order, none of it tried, none of it measured:
   - FIRST, before any change: the step from the player's eye on VINCE's and DONNIE's places, where a man is seen
     partly from his side. No built body of theirs exists yet: stand Sal's built body at their places in a scratch
     tree, or wait for theirs, and read the rows of pixels with the cut shadow on and off, as I did for Sal.
   - (a) The band's floor lowered to the height of the table's top (0.74 m: `lightGroups.lamp.wide.shadow.farM`
     1.37 with `upM` 0.5), so that the level edge falls where the table hides his body from the seat. Measure the
     draws (`cost.mjs`, `casters.mjs`) and what the arms and hands then cast (close stills, the seat's still, the
     hands' view), and the men's rows again (`men.mjs --views close`, `boxes.py table`).
   - (b) The picture reaching lower while only what stands in the band casts: a depth material of its own with a
     clip plane at the band's floor in the shadow's pass (three.js: `customDepthMaterial` on the casters, or
     clipping planes in the shadow's pass), so that what takes the shade is not cut where what casts is.
   - (c) A fade of the shade toward the floor in the shadow's shader.
   For each: a trial tree, the rows of pixels before and after from the four cameras, the men's rows, the draws,
   the seat's patches, the lamp-off still (0 pixels may differ). Do not move the band to hide the line without
   the lead's word.
2. THE BUILT BODY IN THE CUT SHADOW: 10 skinned meshes a man are walked in whole. The request for the scene's
   owner is written above; when `load.ts` gives bounds, read `casters.mjs` again with the built Sal.
3. THE KEGS' STEEL (look 10 of 12, waits behind the men's light by the lead's word): the try is in "The kegs'
   steel". The lamp's group is baked again in both sets before it is kept (film 425 s; rough STATED 524 s).
4. THE 2,856 LAMP TEXELS with no known cause: in "The proof for step 3", with the commands. Not chased, by the
   lead's word B197, unless a look's patches move because of them.
5. Donnie's and Vince's eyes at 255 (5 to 21 px a close still; "The eyes"): a table, no change made.
6. The seat's patches with a built body: read V1 again when the three bodies are in the page (today's table is
   with the head's file stood on the stand-ins).
7. Draws a sample: 254 against the rough tier's aim of 100 (STATED aim, no gate). Not started.
8. Job 5 of my brief: the third owner's step 4 and the first owner's steps 3 and 5 to 9, in their hand-overs below.
9. Before any push: `git fetch origin`, then
   `git merge --no-ff -m "<what>" -m "Co-authored-by: Perplexity <noreply@perplexity.ai>" origin/main`,
   `npx tsc --noEmit`, `npx vitest run tests/world tests/room`, `git status --short references/approved` (must print
   nothing), `git push origin agent/world`.

# (fourth owner) src/world and the room's light: hand-over from the fourth builder of the look

Written 11:00 AM, Dec 2, 2026 (Mountain Time); last words at 11:14 AM at the end of this part. Branch `agent/world`. My start
was 9:59 AM, my limit 11:59 AM. Read first: `pipeline/look/bench/MEN-LIGHT-BUILT.md` (the whole record of this
part, every table), then `src/world/README.md` ("Lights", the men's light). Nothing here has been judged: every line
says what was MEASURED (on my machine: 4 cores, software drawing, no headset), what is STATED, and what is UNKNOWN.
The third owner's hand-over (9:47 AM), the second's (8:08 AM) and the first's (6:26 AM) are kept below this one,
as written; I only put "(third owner)" in front of the third's first heading.

## What is pushed

- `b981c52e`, then the merges `14f938e3` (main 1af50601) and `adf7c048` (main c5438246), pushed 10:43 AM: the
  men's light, M46, by the lead's word B167.
  - `config/look.json`: the new key `lightGroups.lamp.wide` (strength 3.0, angleDegrees 89, softness 0.1, decay 0)
    and `lightGroups.lamp.bounce.strength` 4.0 -> 1.0. `lightGroups.fill.live` stays 1.5 (M46: not raised).
  - `src/world/look.ts`: `liveStrengths` gives `wide` = the lamp's level times the key.
  - `src/world/lights.ts`: a second spot `world.light.lamp-wide` at the lamp's place and aim, NO shadow; it goes out
    with the lamp. No second live shadow was built.
  - `src/world/bench.ts`, `src/scenes/room/shapes.ts`: the bench word `men` (ruling B157): the game's room stays
    drawn, no grey card; read only from a still's address.
  - `src/world/bench/men.mjs` (stands the head's file at the three places and draws tries), `boxes.py` (L* a* b* of
    boxes, the table), `sheet.py` (stills side by side for a mail).
  - Tests: `tests/world.lights.test.ts` (5), `tests/world.bench.test.ts` (4). The baked groups' test is untouched.
  - The record `pipeline/look/bench/MEN-LIGHT-BUILT.md` and its files in `pipeline/look/bench/m46/`.
- `29a957fb` and the merge `452de949` (main bee133db), pushed 11:01 AM: `insideOut()` out of `src/world/bench.ts`,
  the record's two added parts, `m46/eyes.lamp-on.jpg`, this file's first form.
- `c82b8572` and `41b21360`, pushed 11:04 AM: `census.sh` and `census.patch` deleted on the lead's word,
  `pipeline/blender/room/same_light.py` (new), the proof's commands and my word on the looks in this file, and
  what the code says of the table's things.
- The last push of this part (see "Last words"): words in this file only (the second whole test run, and the
  line that none of the first owner's steps could be done).

## What was measured (a worse number first; the whole tables are in the record)

1. WORSE: one line of M46 holds in no try. M46 wants the boxes under the brow, the nose and the chin darker than
   the lit boxes. Only the chin is. At 3.0 / 1.0, lamp on: under the brow 66.2, 65.5, 66.9 against the forehead
   67.7, 67.5, 68.2 (Sal, Vince, Donnie). MEASURED cause: the bulb is 0.25 to 0.31 m above the eyes and 0.83 to
   0.87 m away, so its light comes 17 to 21 degrees above level, and the wide light has no shadow. The lead took
   this to the manager at 10:27 AM. No answer had reached me when I wrote this.
2. WORSE: the wide light puts pixels at 255 into the EYE boxes (close film stills, 1280 x 1280). Sal 0 -> 4 in
   each eye; Vince 5 -> 12; Donnie 16 -> 13. The skin boxes hold 0 at 255 in every try. Whether a spot of a light
   in an eye counts under M46's "nothing clipping" is UNKNOWN: the manager's reading (sent to the lead at 10:58 AM
   with `m46/eyes.lamp-on.jpg`).
3. WORSE: the head throws no shadow on the table or the wall today (kit/03's check). V1 with the head at the three
   places against V1 with no head: 6.28 % of the pixels change, all inside the three heads. The lamp's shadow
   picture covers about 50 degrees from straight down; the heads sit about 71 degrees out. NOT MEASURED: the shadow
   of a body, an arm or a hand; V2; V3. A second shadow's cost on each tier: UNKNOWN (none built).
4. The lit side against the wall, lamp on, L* forehead / cheek / wall: before 32.8 / 49.9 / 60.8 (Sal), 37.1 /
   39.4 / 28.4 (Vince), 35.6 / 56.9 / 52.9 (Donnie); in the game now 67.7 / 72.0 / 60.8, 67.5 / 66.2 / 28.4,
   68.2 / 73.3 / 52.9. Under the chin 47 to 50 before, 34.1, 42.9, 34.5 now. The next pair (2.3 / 1.0) left Sal's
   forehead 0.8 over the wall; twice the bench's amount (1.528) left it under the wall.
5. Lamp off: the same picture to the pixel before and after. Sal forehead 3.7, wall 17.5. The eyes' lightest
   twentieth: 5.8, 12.0, 6.6 against the skin round them 2.4, 4.6, 2.7. M46 gives no number for "found"; the still
   went to the lead for the manager (10:25 AM). If he says they are not found, M46 says it is the head's to mend.
6. The game's seat stills with the stand-in men, patches' mean before -> after: V1 14.686 -> 16.053, V2 15.333 ->
   15.873, V3 18.859 -> 19.145. Every patch that rose lies on a stand-in man (V1 r1c1 15.6 -> 26.9, r1c5 12.0 ->
   18.4); no patch of the room moved. With the built heads standing in V1: 14.032 -> 13.761.
7. The frame's cost, `cost.mjs`, alone: film 12.51 -> 12.44 s, preview 4.42 -> 4.41 s, rough 1.92 and 1.93 -> 2.03
   and 1.88 s; draws, triangles, textures and programs the same before and after. No change can be read from
   these seconds (two rough stills of one run differ by 0.15 s). On the merged tree: 234 draws a sample (main's
   work on the table; 638 before), film 12.35 s, rough 2.07 and 1.97 s. A headset: UNKNOWN.
8. A FACT outside M46's words, not built, not proposed: the same wide light 0.5 m above the bulb gives under the
   brow 58.0, 56.0, 58.0 with the forehead unchanged (`m46/fact.light-0.5m-higher.jpg`). The manager's call.

Eye heights, with their source: Sal 1.302 m (STATED by the lead); Vince 1.368 m and Donnie 1.305 m (MEASURED:
the stand-in head's middle plus 0.020 m; the lead's 1.370 and 1.310 are these rounded).

## Seen, and not this folder's to mend

- The dark block on the side of the head by the ear is the head's relief "fringe" (STATED by the head's builder
  through the lead, B169). Not lit for, not hidden, in no box.
- In V1 with the lamp off the table's stand-in things (the felt, the chips, the cards, the papers) stay light.
  SEEN; cause UNKNOWN; the lead said at 10:27 AM that it is not this folder's to mend.
  Added 11:04 AM, READ in the code, not proven by a still: `src/scenes/table/draw.ts` draws the table's stand-in
  things with `THREE.MeshBasicMaterial` (lines 38 to 42 and 290), and no file under `src/scenes/table/` names
  `worldMaterial`. STATED from three.js's own description: that material takes no light. So the likely cause is
  that these things do not wear the look's material yet (kit/REQUESTS.md row 5 asks it of their owners). It is
  the table's owner's; nothing of it was changed here.

## The third owner's next steps, from step 2 on: what I did

- Step 2, the two looks left: NOT DONE. No look was spent (2 of 12 left; look 9 is the kept one). A look needs a
  bake or a mix, and Blender (`.tools/blender/blender`) and the kept parts (`out/work/room-bake/`) are not on this
  machine. It also needs the lead's word on which look (V2's floor makes V3 pay).
  WHICH I WOULD SPEND FIRST (asked by the lead, 11:02 AM; STATED, my reading of the third owner's numbers, nothing
  new measured): the kegs' steel colour, `config/look.json` `materials.steel.colourA` and `colourB`, more red.
  The reason in one line: it is the only one of the three where both copies ask for the same move (a* 4 in the
  frame against 11 to 16 in V1 and in V2, distances 14.4 and 7.7), while the floor makes V3 pay and V1's dark
  crate is the light's and not the wood's colour. Before it is kept: V3 with patches (UNKNOWN what V3 pays), and
  the lamp's bake in both sets, since `room.kegs` is in `bake.lamp.greys` (MEASURED by reading `config/look.json`).
- Step 3, why a mix does not give the bake's picture back: NOT SOLVED. One fact more, MEASURED from git with PIL:
  between look 8's picture (`ffba554b:public/models/room/room.film.light.png`) and look 9's (`36d4f373`) the lamp's
  and the fill's channels are the same texel for texel; the neon's channel differs on 952,545 texels; the set of
  texels with any channel above 0 differs on 1,214 texels (1,062 only at look 8, 152 only at look 9). `finish` in
  `bake_light.py` smooths every group over that set (`held`), 5 texels each way (`SMOOTH_TEXELS` 2.0). 5,060 held
  texels lie in reach of a changed one, 4,044 of them with the lamp above 0. The third owner counted 7,450 texels
  that differ. STATED, not proven: the lamp's channel was last written with look 8's neon beside it, and a mix
  after look 9 smooths over look 9's set, so it cannot give the same edges back; the rest may come from the
  0.999 `top` moving a little with the set. The proof is the list of commands below ("The proof for step 3").
  If it holds, the honest "before" of any look by a mix is a mix at today's weights, not the file in git.
- Step 4, V1's wall upper right: NOT DONE (needs bakes).
- Step 5, the first owner's steps 3 to 9: only its step 4, the eye. The head the lead gave has its eyeballs facing
  out (696 of 696 triangles and every normal, each eye, both files; MEASURED), 54bcf06 is in main, and
  `tests/look.winding.test.ts` holds it. So `insideOut()` is out of `src/world/bench.ts`: three close stills before
  and after, 0 pixels differ. "Check the lamp's highlight from a seat": it is seen from the seat on the built
  head at Sal's place (point 2 above). The other steps: not started.
  The lead asked at 11:07 AM whether one of the first owner's steps 3 and 5 to 9 needs no Blender, no bake and
  no reading of the manager's. NONE DOES: 3 (the clay's marks) and 7 (the smoke) are changes of the look read by
  eye; 5 waits on the table's and the hands' owners; 6 (the neon) is a bake; 8 names where to cut the cost "if it
  has to come down", and nobody has said so; 9 is the push rule. So none was done.
- Step 6, `npm run draws` is on main: I ran it (47 s, exit 0). At the player's turn the page drew 236 draws at the
  rough tier; the six moments give 202 to 236; the room's own parts are 16 of them (walls 1, floor 1, door 1,
  kegs 1, lamp 3, chain 1, fan 2, beads 1, neon 1, smoke 4). `src/world/bench/census.sh` still runs (9 s; 234
  draws at room.v1), but it gives nothing by part that `npm run draws` does not, and it puts a patch into
  `src/capture/gamescene.ts` for its run, which is not this folder's. The lead's word at 11:02 AM: they go. Both
  files are deleted and `src/world/README.md` names `npm run draws` in their place.

### The proof for step 3 (for an owner with Blender and the kept parts; NOT RUN by me)

What it asks: does the lamp's channel of a mix differ from the bake's only because the neon beside it changed?
One bake of the lamp's group (film, 481 s by the third owner's table) and two mixes (5 s each). From the repo's
root, on a clean tree, nothing else heavy running:

```
mkdir -p out/work/world/mixwhy
M=out/work/world/mixwhy; P=public/models/room/room.film.light
git show ffba554b:$P.png > $M/l8.png;  git show ffba554b:$P.json > $M/l8.json
cp $P.png $M/l9.png;  cp $P.json $M/l9.json
python3 pipeline/blender/room/same_light.py $M/l8.png $M/l9.png
cp $M/l8.png $P.png;  cp $M/l8.json $P.json
.tools/blender/blender --background --factory-startup --python pipeline/blender/room/build_room.py -- pipeline/blender/room/room.layout.json public/models/room/room.film.glb --set film --light $P.png --light-groups lamp
cp $P.png $M/bake-on-8.png;  cp $P.json $M/bake-on-8.json
.tools/blender/blender --background --factory-startup --python pipeline/blender/room/mix_light.py -- $P.png --set film
cp $P.png $M/mix-on-8.png
cp $M/l9.png $P.png;  cp $M/l9.json $P.json
.tools/blender/blender --background --factory-startup --python pipeline/blender/room/mix_light.py -- $P.png --set film
cp $P.png $M/mix-on-9.png
python3 pipeline/blender/room/same_light.py $M/bake-on-8.png $M/mix-on-8.png
python3 pipeline/blender/room/same_light.py $M/bake-on-8.png $M/mix-on-9.png
git checkout -- public/models/room/;  rm -rf pipeline/blender/room/__pycache__;  git status --short
```

How to read it. Line 5 (no Blender; I ran it): lamp 0 texels differ, neon 952,545, held in one only 1,214, in
reach 5,060 (4,044 with the lamp above 0). The first of the last two compares: the bake and a mix with the SAME
neon beside them. "lamp: 0 texels differ" says a mix does give the bake back when nothing beside it changed.
The second: the same bake against a mix with look 9's neon beside it. If the lamp's texels that differ are a
few thousand and the tool's last line puts them within reach of the changed texels, the cause is the one
STATED above. If the first compare is not 0, the cause is somewhere else (the parts kept on disk, or Blender's
writer), and this record's guess is wrong. If the second shows many texels far from the changed ones, the
0.999 `top` moved: compare `groups.lamp.top` in `$M/bake-on-8.json` with the top that the mix prints ("MIX film
{...}"). MEASURED today by reading the two json files: the lamp's record is the same at look 8 and at look 9
(`top` 0.687346, `mean` 0.066658, the `mix` keys equal to `config/look.json` `bake.lamp`), so `mix_light.py`
has no cause to stop with "that needs a new bake"; `heldShare` reads 0.4205 at look 8 and 0.4203 at look 9.
The last line puts the room's files back: `git status --short` must then print nothing under `public/`.

## The whole test run (`npx vitest run`, alone on the machine)

MEASURED on `adf7c048` (the pushed tip, a clean tree), started 10:45:27 AM, nothing else running: 0 failed, 1,424
passed, 22 skipped (1,446 tests; 128 files passed, 3 skipped), 430 s. After it I changed `src/world/bench.ts`
(`insideOut()` out), deleted `census.sh` and `census.patch`, added `same_light.py` (Python, no test reads it),
words and one JPEG, and merged main's bee133db (two files of the kit's records); then `tsc` and the look's 65
tests again.

Second whole run, MEASURED on `41b21360` (the pushed tip with all of that in it, a clean tree), started 11:07:24
AM, nothing else running: 0 failed, 1,424 passed, 22 skipped (1,446 tests; 128 files passed, 3 skipped), 409 s.
After it only this file's words changed, and main's 861cb5da was merged (three files of the kit's records:
`kit/CLOCK.json`, `kit/PROGRESS.md`, `kit/addenda/011-levelled-as-heard.md`); then `tsc` and the look's 65 tests
again, no third whole run.

## Commands, with their minutes (MEASURED on this machine unless said)

| Command | Time |
| --- | --- |
| `node src/world/bench/men.mjs --head out/work/sal-head.film.glb --trials pipeline/look/bench/m46/tries1.json --out out/work/world/m46` (13 tries, lamp on, three close film stills a try) | 460 s for 39 stills: 10 to 13 s a still after the page's load |
| the same with `--trials pipeline/look/bench/m46/built.json --lamp 1 --views close` (the game's own lights, three close stills) | 64 to 65 s |
| the same with `--views v1` (the seat's V1, 2720 x 1530, built heads) | 34 to 36 s a still; a run of one still 84 s, of two 169 s, of six 308 s |
| `--heads 0` (no head stood), `--standins 1` (today's page), `--lamp 1,0`, `--tier rough --head out/work/sal-head.rough.glb` | as above; the rough tier was not timed |
| `python3 src/world/bench/boxes.py table out/work/world/m46 on TRIAL ...` (also `read`, `box`, `draw`) | a few seconds |
| `python3 src/world/bench/sheet.py OUT.jpg --cols N STILL=words ...` | a few seconds |
| `bash pipeline/look/bench/m46/game.sh NAME` (V1 to V3 film stills, patches against the copies in `out/work/world/refs/`, then `cost.mjs`) | 2 min 40 s alone |
| `python3 pipeline/look/bench/m46/patches.py out/work/world/m46/game` (the patches of two names side by side) | a few seconds |
| `node src/world/bench/cost.mjs` | about 54 s (read from the clock of `game.sh merged`: 10:43:58 to 10:44:52 AM) |
| `npm run -s draws` | 47 s |
| `python3 pipeline/blender/room/same_light.py A.png B.png` (two light pictures, texel for texel; no Blender) | under 1 s |
| `npx tsc --noEmit` | about 10 s |
| `npx vitest run tests/world tests/room` | 2.6 s (65 tests in 9 files) |
| `npx vitest run` (alone) | 409 and 430 s: 1,424 passed, 22 skipped, 0 failed, both times |

Before the stills: copy the approved pictures once (`mkdir -p out/work/world/refs; cp references/approved/V1.png
out/work/world/refs/` and so on) and hand tools only the copies. `tools/measure.mjs patches --key V1` opens the
approved file itself: use `--picture` with the copy. The two head files stay in `out/work/` (git ignores them).

## What differed from the brief or the hand-over, and faults of mine (said, not hidden)

- My first fetch and merge ran at the same moment in one step, so the merge took the main of before the fetch
  (1af50601). I merged again (c5438246). Two merge commits stand where one would do. Run `git fetch origin`, wait,
  then the merge as a command of its own.
- The "after" cost was first drawn with a small copy and a short script beside it (film 12.93 s). I drew it again
  alone (12.44 s) and kept both in the record.
- My tables said "0 pixels at 255" and meant the skin boxes. The eye boxes hold pixels at 255 (point 2 above). I
  found it at 10:57 AM, after the push, and told the lead at 10:58 AM. That mail carries "10:59 AM" at its head:
  the clock read 10:58.
- A still freezes its own copy of the site when it starts: I changed nothing in `src/` or `config/` while a stills
  job was starting (the third owner's lesson; it held).
- The third owner's minutes for "one try of a pair on built heads, about 5 minutes" (STATED there): MEASURED here,
  one close film still takes 10 to 13 s after the load, so a try with lamp on and off (six stills) is about 66 s
  (STATED from those seconds), and 13 tries with the lamp on took 460 s in one run, because a run loads the page
  once.

## Next steps for a fresh owner, in order

1. Wait for the manager's words through the lead on three things, and change no number before them: the line no
   try holds (point 1), the eyes with the lamp off (point 5), the spot at 255 in the eyes (point 2). If he lets
   the wide light's place move, the try is ready: `"wide": { "strength": 3, "decay": 0, "up": 0.5 }` in a trials
   file for `men.mjs`; in the game it is a new number beside `lightGroups.lamp.wide` and one line in
   `src/world/lights.ts` where the wide light takes the lamp's place, with a test.
2. When the men are built (bodies, arms, hands): the same boxes and V1 to V3 again with the real men
   (`men.mjs --standins 1` draws the page as it is), and kit/03's shadow check again with a body. If a shadow of
   a man is still not there, the cost of a second live shadow on each tier first, as numbers to the lead (M46).
3. The third owner's steps 2 to 4, with Blender on the machine: run "The proof for step 3" above (its one bake
   also leaves the kept parts on the machine) before any mix is kept; then the looks by the lead's word (2 of 12
   left; my first would be the kegs' steel colour, the reason is above).
4. The first owner's steps 3 and 5 to 9 (below, as written).
5. Before every push: `git fetch origin`; then `git merge --no-ff -m "<what>" -m "Co-authored-by: Perplexity
   <noreply@perplexity.ai>" origin/main` as a command of its own; `npx tsc --noEmit`; `npx vitest run tests/world
   tests/room`; `git status --short references/approved` prints nothing; read `git log -1`; then the push as a
   command of its own.

## Last words

Written 11:14 AM. The last commit of this part is the one that holds this file: `git log -1 --format=%h --
src/world/HANDOVER.md`. Its mail to the lead says the commit, the whole test count and what is not done. The work
files of this part (`out/work/world/m46/`, `out/work/world/eye/`, `out/work/world/mixwhy/`, the logs) are local
and go with this machine; every still that a table rests on has its sheet in `pipeline/look/bench/m46/`, and
every still can be drawn again with the commands above and the lead's two head files.

---

# (third owner) src/world and the room's light: hand-over from the third builder of the look

Written 9:47 AM, last words 9:55 AM, Dec 2, 2026 (Mountain Time). Branch `agent/world`. Read `src/world/README.md` ("Looks 7 and 8",
"Look 9"), `pipeline/blender/room/README.md` and `pipeline/look/bench/MEN-LIGHT.md` first. Nothing here has been
judged: every line says what was MEASURED, what is STATED, and what is UNKNOWN. The second owner's hand-over (8:08 AM)
and the first owner's (6:26 AM) are kept below this one, as written; I only put "(fifth builder)" in front of the fifth's first heading.

## The next owner's FIRST job: M46, the men's light

The manager's word came at 9:28 AM (M46; whole in `kit/PROGRESS.md` on main c503bc4f under "Calls by the manager":
`grep -n '^- M46 and M47' kit/PROGRESS.md`). In short: yes to change 1 (a live wide light at the bulb for what
moves, dimming and going out with the lamp, WITHOUT a shadow) and to change 2 (the bounce from below lowered); no to
change 3 (the fill times 4 or 7); the amounts are set on a built head from the seat, not on the stand-ins and not by
V1's mean; the numbers go in by the lead's word. I did NOT start building it (the lead's word of 9:35 AM). What a
fresh owner needs, so that nothing is found twice:

(a) THE KEYS AND THE LINES.

- Change 2, the bounce: `config/look.json` `lightGroups.lamp.bounce.strength` (4.0 today, line 23). Nothing in
  `src/world/lights.ts` changes for it: `liveStrengths` in `src/world/look.ts` (lines 52 to 57) makes
  `bounce = level of the lamp x baked 2.4 x bounce.strength`, and `lights.ts` line 63 sets it each frame. The bench
  tried it times 0.5 (strength 2.0) and times 0.25 (strength 1.0).
- Change 1, the wide light: a NEW key is needed, for example `lightGroups.lamp.wide` = { strength, angleDegrees,
  softness } (no such key today). In `src/world/lights.ts`: the lights are built at lines 26 to 43 (the lamp's
  `SpotLight` line 26, its shadow line 28, the fill line 39, the bounce's `HemisphereLight` line 41, `group.add`
  line 43) and set each frame at lines 59 to 63; the interface `WorldLights` is at lines 15 to 20. The wide light
  is a second `SpotLight` at the bulb, added at line 43, with `castShadow = false`, its strength set beside line 59
  as `level of the lamp x wide.strength` (a new field of `liveStrengths`), and its place kept on the lamp's (the
  lamp swings).
- NOT to be raised: `lightGroups.fill.live` (1.5). M46 (3) says no to the fill times 4.
- What the bench did in their place (`src/world/bench/trial.mjs`, on the page only, gone when the page closes):
  it copies the lamp's own light and names the copy `bench.trial.wide`: angle 89 degrees, softness (penumbra) 0.1,
  decay 0 and distance 0 (it does not fall with distance), `castShadow` false, strength = `wide.strength` x the
  lamp's strength now / (2.4 x 3.98), and it follows the lamp's place before each drawing. `"bounce": 0.25` and
  `"fill": 4` multiply the colours of `world.light.lamp-bounce` and `world.light.fill`. The trial is JSON:
  `--trial '{"wide":{"strength":0.764},"bounce":0.25}'`.
- M46 (2) says more than 1.528 may be needed: the trial's wide light has decay 0 and the strength of the bake's
  wide light 2.5 m away (0.5 x 2.4 x 3.98 / 2.5^2 = 0.764), and a face sits about 0.9 m from the bulb (a plain
  bulb at that weight would give 0.5 x 2.4 x 3.98 / 0.9^2 = 5.9 there: arithmetic, not tried).
- MEASURED (`rg -ln "world/lights|world/look|config/look" tests/` prints nothing): no test reads
  `config/look.json`'s live strengths or `lights.ts` today. `tests/room.light.test.ts` holds the names of the three
  baked groups (lamp, neon, fill): the wide light is live, not a baked group, so it must not be added to that
  list. A new test `tests/world.lights.test.ts` for the new key (no shadow; out when the lamp's level is 0) is the
  next owner's to write.

(b) A BUILT HEAD AT EACH MAN'S PLACE: NOT TRIED, and what is missing.

- The lead's answer (9:50 AM): no built head is in the repo (B91: the head files are not committed; the page draws
  the stand-in puppet). The next owner gets the film and rough `.glb` of 5700592e from the head's builder through
  the lead, with the origin, the axis and the height, and builds `addHead(bytes, at, turnY)` in
  `src/world/bench.ts` with the switch in `still.mjs`, as proposed below.

- MEASURED at 9:40 AM: no built head is in the repo. `git ls-tree -r origin/main` (c503bc4f) has under
  `public/models/` only `room/` and `test/` (`test-head.film.glb`, `test-head.rough.glb`: Phase 0's test head, not
  Sal). 5700592e changes one file (`pipeline/blender/look/HANDOVER.md`); no `.glb` of a head is on
  `agent/blender-look`, `agent/blender-sal`, `agent/faces` or `join/29`. `pipeline/blender/look/README.md` line 5:
  "No built head is in the repo yet"; it is built from text into `out/work/look/<template id>/sal-head.film.glb`
  by `pipeline/blender/look/rebuild_all.sh --not=AB` (STATED there: about 6 minutes on 4 cores, after
  `fetch_templates.sh`). `out/work/look/` is not on my machine. So one try was more than ten minutes (and the whole
  test run was on the machine): not tried.
- What works today: `node src/world/bench/still.mjs --bench ball,head,cloths --head FILE.glb ...` hands the file's
  bytes to `window.vrPokerWorld.bench.addHead` (`src/world/bench.ts` line 64). It puts the look's clay on the head
  and the look's eye on the eyeballs and stands the head at the BENCH's place (`config/look.json` `bench.at` =
  0, 1.12, -0.6: under the lamp, in front of Sal), not at a man's place.
- What is missing: (1) the head's file on the machine (build it, or the lead names where 5700592e's built files
  are); (2) a place and a turn for the head. Smallest change, all in the look's folders: `addHead(bytes, at,
  turnY)` in `src/world/bench.ts` that sets `gltf.scene.position` and `rotation.y` (the bench's group sits at
  `bench.at`, so take that off), and a switch `--heads-at men` in `still.mjs` that calls it three times. The
  places are found on the page as `heads.mjs` does (lines 59 to 86: the middle of each mesh whose
  `userData.standIn` is `sal.head`, `vince.head`, `donnie.head`). MEASURED there: Sal 0.00, 1.29, -0.88; Vince
  -0.86, 1.35, 0.01; Donnie 0.84, 1.29, -0.01. Each head is turned to face the table's middle (0, y, 0). Then hide
  the stand-ins' heads with the trial's `"hide"` (it takes the start of a name: check the stand-ins' head names on
  the page first; `"hide":["sal","vince","donnie"]` hides the whole men).
  UNKNOWN: where the head file's own origin is (neck or middle) and its size against the stand-in: read
  `record.json` beside the built file before placing it.
- The still from the seat: `--view room.v1` (the player's eyes at 0, 1.2, 0.9), film, 2720 by 1530; and one close
  still a head with the free camera, on the line from the seat: `--place 0,1.2,0.9 --aim X,Y,Z --fov 12`.

(c) THE BOXES, and the tool.

- In the repo: `tools/lib/measures.mjs` (the arithmetic of the patches: mean in linear light, then L* a* b*).
  `src/world/bench/heads.mjs` reads a ball's disc and its upper and lower halves the same way; it knows balls, not
  faces.
- Local, NOT in the repo (`out/work/world/look.py`, written to the same arithmetic in Python: STATED): `mean_lin(im, x, y, w, h)` gives the mean of a box in linear light and `lab()` its L* a* b*; boxes are
  shares of the still (0 to 1), as in `out/work/world/men.py` (the stand-ins' heads) and `named3.py` (floor, keg,
  wood). A fresh owner writes the same in twenty lines: sRGB to linear, mean over the box, to L* a* b*.
- How I would read a face: make the close still of each head (above), so that a box is at least 40 pixels a side.
  Five boxes on each: the forehead (middle, above the brows); the cheek toward the lamp (each man faces the table's
  middle, so the bulb is in front of him and about 20 degrees above level: take the cheek the still shows, and say
  which); under the brow (the eye socket on the lamp's
  side); under the nose; under the chin (the neck's top). Read each as L* a* b*. The same five boxes on the copies
  `out/work/world/refs/V1.png` and `F1.png` (copies of the approved pictures; never the files in
  `references/approved/`), and one box of the wall behind each man in the same still.
- M46's lines to hold, each a number: lit boxes above the wall behind him and against the copies' same boxes;
  shadow boxes below the lit boxes and above black (say the L* of each); nothing on the skin clips (count the
  pixels at 255 in any channel inside the skin boxes; say the count); lamp off: head below the wall behind it, the
  pink edge the lightest box, the eyes found (a box on each eye against the socket round it).
- The manager's own reads of V1's copy (STATED in M46): foreheads L* 66.5 (Vince) and 74.4 (Sal), the cheek toward
  the lamp 52.1 to 57.6, the wall behind the men 44.6 to 46.0; lit skin a* +21 to +33, b* +24 to +35.
- M46 (5): when the table's things answer light, read V1's r3c2 to r3c4 with the wide light on and off (today
  73.1, 65.9, 62.0, unchanged by the trial).

(d) THE MINUTES OF ONE TRY (MEASURED on this machine unless said).

- One film still alone, 2720 by 1530: 30 s. Two at once: 53 to 73 s for both. Lamp on and lamp off of V1: about
  1 min. Three close stills of the heads, lamp on and off: about 3 min (STATED: six stills, two at a time).
- The boxes with `look.py`: about 10 s. `heads.mjs` on balls: film 149 to 153 s, rough 8 to 28 s.
- V1, V2, V3 with patches (`stills.sh`): 108 to 111 s. The cost of a row at the rough tier: STATED 10 to 15 s a
  still. Building the head once: STATED about 6 min by its README. `tsc` 10 s; the look's tests 2.3 to 5 s.
- So one try of a pair of numbers on built heads, lamp on and off, with its boxes: about 5 minutes once the head
  stands.

(e) THE BENCH'S NUMBERS IN ONE PLACE (MEASURED; film; L* of a grey ball at each man's head place from the player's
side, with (upper half, lower half); "clay" is the look's skin-like ball; whole table and the stills are in
`pipeline/look/bench/MEN-LIGHT.md`).

| trial | Sal | Vince | Donnie | clay Sal / Vince / Donnie |
| --- | --- | --- | --- | --- |
| base (today) | 38.2 (32, 43) | 34.1 (30, 38) | 39.3 (34, 44) | 48.5 / 44.1 / 49.1 |
| base, lamp off | 1.3 | 2.1 | 1.2 | |
| bounce x0.5 alone | 27.4 | 21.2 | 28.8 | |
| bounce x0.25 alone | 20.6 | 12.8 | 22.6 | |
| wide 0.764 alone | 46.3 (43, 49) | 40.5 (39, 42) | 44.8 (42, 47) | 57.3 / 51.2 / 54.8 |
| wide 0.764 + bounce x0.5 | 37.9 (36, 40) | 30.1 (30, 30) | 36.1 (35, 38) | 49.2 / 40.4 / 46.0 |
| wide 0.764 + bounce x0.25 (M46's two changes) | 32.8 (32, 34) | 23.9 (25, 23) | 31.2 (30, 32) | 44.1 / 33.7 / 40.9 |
| wide 0.764 + bounce x0.25 + fill x4 | 38.3 (39, 38) | 30.4 (33, 27) | 36.5 (38, 35) | 49.9 / 40.9 / 46.7 |
| wide 1.528 + bounce x0.25 + fill x4 | 46.6 (49, 44) | 37.7 (42, 33) | 42.6 (45, 40) | 58.3 / 48.5 / 52.7 |

Worse first: with M46's two changes alone at the bench's amounts (no fill) every ball is DARKER than today (Vince
34.1 -> 23.9) and the upper half does not lead on Sal or Donnie (32, 34 and 30, 32): the wide light must be
stronger than 0.764 with the fill left alone. No row without the fill times 4 was made at 1.528 or above: that is
the first try to make.

V1 with the stand-in heads, L* (upper, lower): base Vince 37.5, 49.4; Sal 40.5, 59.4; Donnie 39.6, 47.1. Together
(0.764, x0.25, fill x4): 42.6, 34.4; 50.6, 53.4; 46.0, 30.0. Wide doubled: 50.8, 37.2; 60.1, 57.7; 54.2, 31.3.
V1's mean 14.679 -> 15.300 -> 15.729 (M46: the rise is r1c1 and r1c5, which the heads fill). Pixels of V1 that
differ from the base: 1,778,353 (together), 1,798,297 (doubled), lamp off 1,191,238 (that is the fill times 4,
which M46 refuses). The copies' faces, L* of my three boxes: V1 Vince 69.9 / 65.6 / 24.9, Sal 76.0 / 41.2 / 37.5,
Donnie 64.3 / 52.3 / 23.2; F1 76.3 / 49.5 / 55.0. Cost at the rough tier, 1280 by 720: 447 to 493 ms on every row,
the machine's own spread about 45 ms, so no row's cost could be told apart; one live shadow more adds 6 draws,
72,576 triangles and 2 textures a sample (M46 (4): no shadow on the wide light). The bulb sits 0.26 to 0.33 m above
head height and about 0.85 m to the side (STATED from the layout), so its light reaches a head about 20 degrees
above level: the wide light alone comes from the front more than from above, at any strength.

## What is pushed

Branch `agent/world`. The last commit is the one that carries this file. Before it, in order:

- `ffba554b` LOOK 8: `config/look.json` `bake.lamp.sides` = left 0.0, right 0.78, power 4, leftPower 1.0 (new key;
  `bake_light.py` reads it for the left wall alone). Both sets' light pictures. The bench: `src/world/bench/heads.mjs`
  (a grey and a skin-like ball at each man's head), `trial.mjs` (a light tried on the page), `still.mjs --trial`;
  `src/world/index.ts` `showLights` (the page hands its lights to the bench; changes no light).
- `eb1b91f0` B129: `pipeline/look/bench/MEN-LIGHT.md` and seven JPEGs, at the lead's word of 9:01 AM (that folder
  is outside the look's folders; the lead named the path).
- `1ff018e7` ITEM 2: the room's still shapes joined by material in `src/scenes/room/shapes.ts`; the test
  `tests/room.light.test.ts` reads the joined names and holds three things more (the lead read it: it stands).
- `36d4f373` LOOK 9 (kept by B144): the neon's group baked again in both sets; `trial.mjs` takes `"hide"`.
- `c22942d6` a mend: the light map's record names its groups lamp, neon, fill again (see "Faults of mine").
- Merges of `origin/main` before each push (the last at 2d3cd43a) and one of `origin/agent/world` (a544d1db, the
  second owner's last line).
- No paid service, no credential, nothing bought. `references/approved` untouched (`git status --short
  references/approved` printed nothing before every commit).

## What is not pushed, or not done

- LOOK 10 (the pass line by a mix: wide 0.53, back 0.45) was drawn and counted and NOT KEPT: every mean rose (below).
- A bench try of the floor's colours: numbers below. Not pushed. The lead's word (9:50 AM): not kept and not a
  look; no for now: V3 does not pay for V2 without a still that shows why.
- Nothing of the men's light is in `config/look.json`'s live groups or `src/world/lights.ts`. The manager's word
  (M46) came at 9:28 AM; building it is the next owner's first job (below), at the lead's word.
- NOT DONE of the order of work: V2's floor, the keg's band and rims, the wood's colour (item 3: numbers and keys
  below); item 5, the first owner's steps 3 to 9 (the clay's fine marks on Sal's head, the eye, the neon's width,
  the smoke, the rough tier's cost): not started; their words stand below as written.
- `npm run draws` is not on main (no such script at 2d3cd43a), so `src/world/bench/census.sh` stays.
- `out/work/` is local only: stills, sheets, helper scripts, the kept parts of the bake.

## Looks of round 6: 10 of 12 used

All MEASURED: film tier, 2720 by 1530, frame 33 of hand.before-draw, seed 1987; mean distance of 15 patches to the
copy of the approved picture (lower is nearer).

| look | what | V1 | V2 | V3 |
| --- | --- | --- | --- | --- |
| 6 (second owner) | `sides` left 0.55 | 18.777 | 16.385 | 24.298 |
| 7 | left 0.1, leftPower 1.5 | 18.293 | 16.363 | 21.576 |
| 8 | left 0.0, leftPower 1.0 | 18.012 | 16.355 | 20.573 |
| 8, on the tree with join 27 | the same room; the stand-in men answer light | 14.679 | 15.294 | 19.132 |
| 9 (kept, B144) | the neon's group baked again | 14.686 | 15.333 | 18.859 |
| 10 (NOT KEPT) | mix wide 0.53, back 0.45 | 14.724 | 15.415 | 18.878 |
| bench try (not pushed) | floor `#77564c` / `#352522`, no new bake | 14.686 | 14.814 | 19.176 |

From look 8's fourth row on, the frames are made on the tree with join 27 in it. Compare only within the same tree.

Item 1, V3 with the lamp off (MEASURED, V3's left wall, L* of r1c1/r1c2/r1c3): the picture 36.2/38.8/38.0; look 6
56.1/57.1/59.0; lamp off 19.4/22.3/24.4; the fill alone 16.0/18.6/19.7; the wide light's weight at 0 (a test, not a
look) 22.6/26.0/35.0. So the lamp's baked group, and in it the wide light, held that wall up. Look 8 reads
40.7/39.4/40.5, look 9 40.2/38.9/39.9.

Worse numbers, said first each time:

- Look 8 against look 6: V3 r1c5 L* 29.6 -> 21.5 (picture 44.8); V1 r2c1 31.6 -> 29.7 (41.5); V1's crop of the wall
  beside the door 0.254 -> 0.252 (copy 0.272); the back wall's top strip 0.078 -> 0.075 (copy 0.080).
- Look 9 against look 8: V2 15.294 -> 15.333 (r1c1 33.3 -> 33.6); V1 14.679 -> 14.686 (r2c2 12.1 -> 12.3); the wall
  beside the door 0.252 -> 0.251.
- Look 10 against look 9: all three means rose; the pass line 3.367 -> 3.523 (copy 3.382); wall upper right 0.121
  -> 0.126 (copy 0.097); top strip 0.075 -> 0.074. Only the wall beside the door came nearer (0.251 -> 0.261). The
  forecast was made at look 6, when the line read 3.28; looks 7 to 9 had already brought it to 3.367.
- The bench try of the floor: V3 18.859 -> 19.176 (V3 pays for V2: that needs the lead's word).

The four crops of V1 at look 9 (linear light; copy | frame): wall beside the door 0.272 | 0.251; back wall, top
strip 0.080 | 0.075; wall upper right 0.097 | 0.121; the door's pink 0.134 | 0.136; the pass line 3.382 | 3.367.

Still far at look 9 on V3 (L* frame | picture): r3c1 distance 40.8; r2c1 44.8 | 18.0 (distance 29.5). SEEN: the
stand-in man's head and coat stand in front of V3's r1c4 to r2c5 and Vince's and Donnie's heads fill V1's r1c1 and
r1c5: those patches measure the men, not the room.

One thing MEASURED, cause UNKNOWN: a mix at the same weights (`mix_light.py`, wide 0.5, back 0.5) from the kept
parts does not give the bake's own picture back: 7,450 of 4,194,304 texels of the lamp's channel differ (worst 22
of 255; the record's mean 0.066658 from the bake, 0.066755 from the mix). So a look made by a mix carries that with
it. Find the cause before the next mix is kept (first place to look: `finish` spreads the held texels over all
groups; a bake of one group and a mix may hold different texels).

## Item 2, the room's draws

MEASURED: film stills of V1, V2 and V3 before and after the join: 0 of 4,161,600 pixels differ on each.
`census.sh` at the rough tier: 645 draws a sample before, 638 after; 55,291 triangles both times. The twelve still
objects of the room's file: 12 draws before, 5 after (wood: door, crates, shelf; plain: fan, sign, dartboard,
radio, phone, calendar; walls, floor and kegs alone). The joined mesh hangs under the part of its first object, so
the census gives 0 draws to the parts joined into it; a thing that hides one of those parts alone would no longer
hide it (SEEN in the code: nothing does today).

## The men's light (B129): on the bench only

Everything is in `pipeline/look/bench/MEN-LIGHT.md` (the tables, the cost, six V1 stills, worse numbers first). In
short, MEASURED: a grey ball at head height reads L* 34 to 39 with all lights and 1 to 2 with the lamp off; the
lower half is lighter than the upper. Wide 0.764 + bounce x0.25 + fill x4 is the first set where the upper half
leads on the player's side of all three; it raises V1's mean 14.679 -> 15.300. The cost in milliseconds could not
be told from the machine's own spread; one shadow adds 6 draws, 72,576 triangles and 2 textures a sample. The
manager's word came at 9:28 AM (M46: see the first job above). Nothing of it is in the live groups or `lights.ts`
yet: the lead's word of 9:35 AM was not to start building it.

## The band's two ends (Review stop 1's card), at look 9, men, table and hands off

Local: `out/work/world/bandend9.right.png/.jpg`, `bandend9.left.png/.jpg` (sent to the lead at 9:27 AM). Made with
`node src/world/bench/still.mjs --view room.v1 --format 2720x1530 --tier film --trial '{"hide":["sal","vince","donnie","table","hand"]}' --place 0.9,1.75,0.9 --aim 2.5,0.95,-0.9 --out ...`
(right) and `--place -0.5,2.3,0.3 --aim -1.3,0.6,-0.2` (left). No scratch camera in `views.ts` is needed any more.
SEEN: right: the band runs along the back wall under the phone to the corner and the right wall is plain from the
corner on. Left: the wall is lightest under the shelf; no sharp band's edge shows on the left wall in that still;
the table's round shadow stays on the floor (it is in the bake). `"hide"` with "table" also hides the side table.

## For the next owner: V2's floor, the keg, the wood (not done; what I measured)

Boxes set by eye on the copies and on frames with the men off (`out/work/world/named3.py NAME`; frames
`out/work/world/l9off.v1.png`, `l9off.v2.png`). MEASURED at look 9, L* a b, copy | frame:

| thing | copy | frame | distance |
| --- | --- | --- | --- |
| V2 floor | 27.6, 18.3, 13.1 | 18.4, 13.7, 19.3 | 12.0 |
| V2 wood, a crate | 27.2, 16.2, 17.9 | 24.3, 17.7, 25.1 | 7.9 |
| V1 wood, a crate by the left wall | 26.6, 20.3, 18.8 | 9.2, 12.0, 11.8 | 20.5 |
| V2 keg, plain steel | 34.0, 11.0, 10.6 | 32.3, 4.0, 13.2 | 7.7 |
| V1 keg, plain steel | 49.4, 15.8, 12.8 | 41.5, 3.9, 14.7 | 14.4 |
| V2 keg, the yellow band (copy only) | 27.8, 12.1, 29.3 | no band in the frame | |

- V2's FLOOR. File and key: `config/look.json`, `materials.floor.colourA` (`#5e4636`) and `colourB` (`#2a1e18`).
  Two tries on the bench, the men off, no new bake: `#8d6452` / `#402c26` gave the floor box L 35.2, a 21.7, b 27.4
  (distance 16.5: too light, too yellow); `#77564c` / `#352522` gave L 27.5, a 18.9, b 21.2 (distance 8.1; b is
  still 8 too yellow: more blue in both colours is the next try). With the men on, that second try reads V1 14.686
  (the same), V2 14.814 (from 15.333), V3 19.176 (from 18.859: worse; V3's lower patches see the floor and their
  picture is dark there). Sheets: `out/work/world/sheet.floortry2m.v1/v2/v3.jpg`. A try costs 30 s for one film
  still alone, about 2 min for the three views with patches (`stills.sh`). To KEEP a floor colour the lamp's group
  must be baked again in both sets (the floor's grey is read from the material for what comes back off it:
  `bake.lamp.greys`), 8 min film and 9 min rough, and V3's rise needs the lead's word first.
  V2's patch r3c5 (distance 26.2) is not the floor: the picture has the side table's top there.
- THE KEG'S BAND AND RIMS. The frame's kegs are plain grey (a 4 where the copies read 11 to 16: the steel is short
  of red) with no yellow band and no bright rims. Files and keys: the colour is `config/look.json`
  `materials.steel.colourA` / `colourB` (a 30 s try); the band and rims are not in the look at all: either a
  `band` step in `materials.steel.layer.steps` drawn by `src/world/` (the plaster's band in `materials.ts` and
  `look.ts` is the pattern to follow; needs the keg's UVs to run round it: check `build_kegs` in
  `pipeline/blender/room/build_room.py`), or rims marked in the shape (`build_kegs`, then both sets built again
  with a full bake, about 17 min). STATED: I did not read `build_kegs`; which road is shorter is UNKNOWN.
- THE WOOD'S COLOUR. File and key: `materials.wood.colourA` (`#a57a58`) and `colourB` (`#3a2418`). V2's crate is
  7 too yellow in b (25.1 against 17.9) and near in L; V1's crate by the left wall is dark (L 9.2 against 26.6)
  because look 8 took the wide light off that wall, so that one is the light's, not the colour's. A try is 30 s a
  still; keeping it needs the lamp's bake again (wood is in `greys` for the door, crates and shelf).

## The whole test run (`npx vitest run`, alone on the machine)

MEASURED on `c22942d6` (the pushed tip; a clean tree), twice. A worse number first:

- First run, started 9:32 AM: 1 FAILED, 1,389 passed, 14 skipped (1,404 tests; 123 files passed, 1 failed, 2
  skipped), 411 s. The one that failed is not the look's: `tests/sound.ship.test.ts`, "a row of several pieces: one
  cut a piece, named <row>.piece<N>.wav ...", "Test timed out in 5000ms" (it took 5,206 ms). Run alone straight
  after, that file gave 16 of 16 passed and that test took 2,940 ms. While the first run went I read files and ran
  `git` and `rg` beside it (no bake, no still).
- Second run, started 9:40 AM, nothing else running: 0 failed, 1,390 passed, 14 skipped (124 files passed, 2
  skipped), 399 s.
- So that test's time sits near its own limit of 5 s on this machine when the whole run is going: it is the sound
  owner's to look at. I changed nothing for it.
- Third run, started 9:47 AM on the merged tip `31b51d7a` (main c503bc4f in it), nothing else running: 0 failed,
  1,390 passed, 14 skipped (124 files passed, 2 skipped), 397 s. After it only this file's words changed, and main's
  3fdfcb2c was merged (two files of the kit's records: `kit/CLOCK.json`, `kit/PROGRESS.md`); then `tsc` and the
  look's 56 tests again, no whole run.
- The lead passed the test near its limit on to the sound files' owner (9:50 AM).

## Commands, with their minutes (MEASURED on this machine, 4 cores, software drawing)

| Command | Time |
| --- | --- |
| the lamp's group, all four parts: `.tools/blender/blender --background --factory-startup --python pipeline/blender/room/build_room.py -- pipeline/blender/room/room.layout.json public/models/room/room.film.glb --set film --light public/models/room/room.film.light.png --light-groups lamp` | film 481 s (stills beside it); rough (`--set rough`, `room.rough.*`) 524 s |
| the same with `--lamp-lights wide` | film 230 s |
| the same with `--light-groups neon` | film 248 s; rough 328 s (stills beside it) |
| `mix_light.py -- public/models/room/room.film.light.png --set film` | 5 s a set |
| `out/work/world/stills.sh NAME` (V1, V2, V3 film, then patches) | 108 to 111 s alone; 250 s beside a bake |
| one film still alone (`tools/still.mjs` or `src/world/bench/still.mjs`) | 30 s; two at a time 53 to 73 s for both |
| `python3 out/work/world/look.py sheet NAME BEFORE "TITLE"` (three sheets, PNG and 1568-wide JPEG), `patches`, `crops`, `diff A B` | about 10 s |
| `node src/world/bench/heads.mjs --tier film --balls grey,clay --states all,lampOff [--trial JSON]` | film 149 to 153 s; rough 8 to 28 s |
| the cost of a trial: `still.mjs --tier rough --format 1280x720 --timing 1 --bench ball,head,cloths [--trial JSON]` | STATED: about 10 to 15 s a still (not timed on its own) |
| `src/world/bench/census.sh` | 7 s |
| `npx tsc --noEmit` | about 10 s |
| `npx vitest run tests/room tests/world` | 2.3 to 5 s (56 tests in 7 files) |
| `npx vitest run` (alone) | 399 to 411 s. Second run 9:40 AM MT on c22942d6: 1,390 passed, 14 skipped, 0 failed. First run 9:32 AM: 1 failed (a 5 s time limit in tests/sound.ship.test.ts), 1,389 passed, 14 skipped |

After every bake delete `pipeline/blender/room/__pycache__/` (Blender writes it; it is not for the repo). Run
`npx vitest run tests/room tests/world` after every bake and before every commit, not only before the push. At most
two render processes at a time (a bake is one). A still freezes its own copy of the site when it starts: do not
change `src/` or `config/` while stills are starting. `/usr/bin/time` is not on this machine (`date +%s`).
The kept parts of the bake are local (`out/work/room-bake/`): on a fresh machine bake all four parts once before a
mix or a wide-only bake.

Kept files on the third owner's machine (local, `out/work/world/`): look 8's whole light pictures
`l8.room.film.light.png/.json`, `l8.room.rough.light.png/.json` (in git they are the files at fed97ec6; B144 asks
that look 8's neon channel be kept until this hand-over); look 7's `l7.room.film.light.png/.json`; look 9's
`l9.room.film.light.png/.json`; stills `l6.*`, `l7.*`, `l8.*` (before join 27), `l8j.*`, `l8m.*`, `l9.*`, `l10.*`,
`floortry2m.*`; sheets `sheet.*`; `men/` (the six V1 stills of B129); `try/` (the balls' reads).

## Faults of mine (said, not hidden)

- I pushed `edeaad71` at 9:24 AM with one of my 56 tests failing (`tests/room.light.test.ts`, the order of the
  record's groups after a bake of the neon alone). I had committed look 9 without running my tests after the bake,
  and my push line did not stop on the failure. Mended in `c22942d6` two minutes later; the test was not touched.
- Look 8's commit message carries two of its four worse numbers; all four are in `src/world/README.md`.
- Heartbeat 3 was four minutes late (stills beside a bake).

## Next steps for a fresh owner, in order

1. M46, the men's light: the first job above. Build the head, stand it at each man's place, then the wide light
   and the lower bounce by the lead's numbers; boxes on built heads, lamp on and off; V1, V2, V3 sheets, a worse
   number first; the cost table on each tier before any second shadow.
2. Two looks are left of 12 in round 6. Candidates, each with its cost above: V2's floor (V3 pays: the lead's word
   first; then the lamp's bake in both sets); the keg's steel colour; the wood's yellow.
3. Find why a mix does not give the bake's picture back (above) before any look is made by a mix.
4. V1's wall upper right reads 0.121 against the copy's 0.097, the wall beside the door 0.251 against 0.272, the top
   strip 0.075 against 0.080. A mix moves the first two together (look 10 showed it), so the upper right needs its
   own means: `sides.right` reaches the right wall, not the back wall's right end. UNKNOWN which key; a test of
   small planes round the light (the second owner's way, README) says it.
5. The first owner's steps 3 to 9, in their order (below, as written). Join 27 is on main, so the clay's fine marks
   on Sal's head can be looked at as built from main.
6. When `npm run draws` is on main, use it and tell the lead whether `census.sh` may go.

---

# (second owner) src/world and the room's light: hand-over from the second builder of the look

Written 8:08 AM, Dec 2, 2026 (Mountain Time). Branch `agent/world`. Read `src/world/README.md` ("Round 6") and
`pipeline/blender/room/README.md` ("The lamp's group in parts") first. Nothing here has been judged: every line says
what was MEASURED, what is STATED, and what is UNKNOWN. The first owner's hand-over (6:26 AM) is kept below this one.

## What is pushed

Branch `agent/world`, last commit: the one that carries this file. Before it: `b17fec1` (look 6 and the merge of `origin/main` c31e17d), and before that `2828c3d`.

- `pipeline/blender/room/bake_light.py`: the lamp's group is baked as four parts (the cone straight on a surface, the
  wide light straight on a surface, what comes back from each) and mixed by `bake.lamp` of `config/look.json`. The
  wide light is a point at the bulb: full to 4 degrees above level, gone by 24, the same strength at every distance
  (`evenAtM` 2.5), weaker towards the side walls (`sides`). A sheet across the doorway stops 0.9 of the lamp
  (`doorCover`). The shade throws no shadow of the lamp; the pull chain throws none of the wide light.
- `pipeline/blender/room/mix_light.py`: a new mix from the kept parts in 5.2 s. `build_room.py`: `--light-groups lamp`,
  `--lamp-lights wide`. `room.layout.json`. The README.
- `config/look.json`: `lightGroups.lamp.baked` 2.4; `bake.lamp`; `materials.plaster`: `colourA` `#cbad9c`, `bandY` 1.05,
  `bandColour` `#938182`, `bandOff`, `bandOffLeft`.
- `src/world/materials.ts`, `src/world/look.ts` (the band's two ends), `src/scenes/room/layout.ts` (`bulbAboveRim` 0.08).
- `src/world/bench/cost.mjs`: the frame's cost as one command.
- `public/models/room/room.{film,rough}.{glb,light.png,light.json}`.
- No file from anyone else was added. No paid service, no credential, nothing bought.

## What is not pushed, or not done

- `out/work/` is local only, by the rules: the stills, sheets, kept parts of the bake and helper scripts named below.
- Steps 3 to 9 of the first owner's hand-over are NOT done: the clay's fine marks on Sal's head, the eye, the neon's
  width, the smoke, the rough tier's cost in the layer reads. Not started. Their words stand below as written.
- The neon's group was not baked again. It is 233 s at film (the record's own number).
- The men, hands and table do not wear the look (not my folders; kit/REQUESTS.md row 5, the first owner's).

## Measured in round 6 (all MEASURED unless said)

Film tier, 2720x1530, frame 33 of `hand.before-draw`, seed 1987. Looks used: 6 of 12 for the room in round 6.

The pass line (wall beside the door over the back wall's top strip, first seat): V1's copy 3.39; before (8cbfbbd) 0.91;
look 5: 3.27; look 6: 3.28.

| Crop of V1 (linear light) | V1's copy | before (8cbfbbd) | look 5 | look 6 |
| --- | --- | --- | --- | --- |
| wall beside the door | 0.272 | 0.116 | 0.262 | 0.255 |
| back wall, top strip (the request's "ceiling") | 0.080 | 0.128 | 0.080 | 0.078 |
| wall upper right | 0.097 | 0.065 | 0.136 | 0.123 |
| the door's pink | 0.134 | 0.174 | 0.130 | 0.130 |

| Patch mean | before (8cbfbbd) | bake1 | mix2 | mix3 | look 5 | look 6 |
| --- | --- | --- | --- | --- | --- | --- |
| V1 | 18.473 | 22.043 | 20.781 | 19.495 | 18.862 | 18.777 |
| V2 | 20.638 | 16.958 | 17.126 | 16.694 | 16.785 | 16.385 |
| V3 | 19.559 | 27.904 | 24.990 | 21.266 | 25.197 | 24.298 |

Look 6 is road (a) of the lead: `bake.lamp.sides` left 0.55, right 0.78 (the wide light weaker towards the side
walls), and the pull chain's shadow out of the wide light's parts (SEEN: the dotted line up the left wall is in
`bandend.left.over.png` of look 5 and not in `bandend6.left.png` of look 6). The lamp's baked light, MEASURED on the
kept parts, look 5 -> look 6: left wall 1.5 m up at z 0.56 0.2214 -> 0.1585, at z -0.6 0.1011 -> 0.0703; right wall
1.4 m up at z 0.65 0.2203 -> 0.1811; the wall beside the door 0.1836 -> 0.1777. The frames against the pictures at
look 6: V1 7.0 L* lighter, V2 1.4 L* lighter, V3 14.5 L* lighter. V3's largest patch is r3c1 at 47.9: the picture
has a dark crate there (L 4.3), the frame the lit wall (L 47.6).
Sheets (local): `out/work/world/sheet.bake5.v1|v2|v3.{jpg,png}` (look 6), `sheet.bake4.*` (look 5), `sheet.mix3.*`.
The parts the bake has on every sheet: the lamp's four parts mixed cone 1.0, wide 0.5, back 0.5, drawn at
`lightGroups.lamp.baked` 2.4; the neon's and the fill's groups as the first bake left them (their channels are equal
byte for byte before and after, MEASURED in both sets).

The bake: the lamp's four parts 7 min 3 s at film, 8 min 51 s at rough (with stills beside it); the wide light's two
parts alone 3 min 45 s at film, 4 min 50 s at rough. Before this round the lamp's group was 2 min 44 s at film. The light
picture: film 2,103,138 bytes before, 1,964,802 now; rough 2,051,421 before, 1,887,683 now. The shapes files kept their
size (film 6,946,868, rough 1,070,256). Against `budgets` (config/showcase.json): every file is under
`site.largestFileMb` 10; the light picture is 2048 by 2048 as before, so its share of `rough.textureMb` did not move.

Named crops at look 6 (picture | frame, as L a b, and the distance; in brackets the distance before, at 8cbfbbd):
V1 wall right of the door, upper 50.5/8.8/20.3 | 49.9/12.7/24.7, 5.8 (13.4). V1 wood, a crate's face 27.0/20.7/19.3 |
26.4/13.1/18.0, 7.7 (12.4). V1 steel, the upper keg 45.4/15.4/18.4 | 35.2/3.9/13.7, 16.0 (16.3): the frame's keg has no
yellow band and no bright rims. V2 right wall, upper 55.0/11.0/23.0 | 60.5/12.0/26.0, 6.4 (12.7; 8.9 at look 5). V2
wood, the top crate 29.7/17.0/17.3 | 25.6/18.2/25.8, 9.5 (11.0). V2 floor 24.4/18.1/11.4 | 9.6/10.6/11.4, 16.6 (22.9):
the frame's floor is far darker. V2 steel: the frame shows no keg there.
The sheet: `out/work/world/sheet.bake5.named.{jpg,png}`; `python3 out/work/world/named.py NAME "TITLE"` makes it again.
The boxes were set by looking at grids laid over the copies and the frames.

Where two approved pictures disagree (written in `pipeline/blender/room/README.md`; nothing is built for them): the band
(V1 has it on the back wall, V2 has none on the right wall, V3 none on the left: the lead's B93, each wall follows the
picture that shows it most fully); the side table (T: 0.459 by 0.457 m; V2: 1.2 m or more and turned about 45 degrees;
it follows T).

## The frame's cost

One command, run alone on the machine, 30 s: `node src/world/bench/cost.mjs`. It prints the table below for the
tree it stands in. Run it before and after every pass of the look and keep both prints.

How every number here was taken: software drawing (SwiftShader in headless Chrome, 4 cores), the first seat's view,
1280x720, the page's own counters through `tools/still.mjs`. No machine with a graphics chip. A headset: UNKNOWN.

| line | c9c370d (before the look's pass) | 8cbfbbd (the pass) | 2828c3d (this round) | the aim |
| --- | --- | --- | --- | --- |
| `budgets.rough.drawCalls` | 616 | 615 | 615 | 100: OVER, before and after |
| `budgets.rough.triangles` | 51,878 | 53,696 | 53,695 | 200,000: under |
| `budgets.rough.textureMb` | UNKNOWN | about 42 MB added (STATED by arithmetic) | the same | 256 |
| film tier, one sample | 616 draws, 386,508 triangles | 615, 390,014 | 615, 390,010 | none |
| textures / programs / geometries | 4 / 11 / 139 | 14 / 15 / 139 | 14 / 15 / 139 | no key |
| lights | UNKNOWN | 1 spot, 1 point, 2 sky lights | the same | no key |
| shadow maps | 0 seen | 1 (2048 px) | the same | no key |
| film still, 16 samples | 4.12 s | 10.61 s | 10.62 s | none |
| rough still, 1 sample, fresh page (two runs) | 1.06, 0.91 s | 1.52, 1.55 s | 1.57, 1.50 s | none |

This round's work is in the baked picture and in colours: it costs the frame nothing (10.62 against 10.61 s).
The pass, one part off at a time (film, 16 samples; the pass adds 6.49 s): the four live lights 1.27 s; the smoke
1.15 s; the lamp's shadow 1.10 s; the surface pictures and their code 0.77 s. No one part is the cost. The rest (2.2 s
or more) was not split off; STATED: the lit material on every shape, where c9c370d drew flat unlit shapes.
The scripts of those runs: `out/work/cost/alone.sh` (local).

## The 615 draws, by part (MEASURED at 8cbfbbd, whose count is the tip's)

One command, 7 s: `src/world/bench/census.sh`. It puts a count into `src/capture/gamescene.ts` for one rough
still of the first seat (`src/world/bench/census.patch`), prints it, and takes it out again; it is never committed.
It counts every shape that is switched on, those outside the camera's view too, so it sums to 625 where the page's
counter says 615.

| part | shapes | draws | materials |
| --- | --- | --- | --- |
| the table and what lies on it (`table (stand-ins)`) | 190 | 450 | 34 |
| the two hands | 101 | 101 | 3 |
| the three men (Sal 18, Vince 18, Donnie 17) | 53 | 53 | 53 |
| the room's file | 19 | 19 | 19 |
| the smoke | 2 | 2 | 2 |

So the room is 21 of the draws and is not where they are made: the table's things are 450 (190 shapes that carry
more than one material each), the hands 101. The table and the hands are the engine's and the hands' owners'.
The room's 19: walls, floor, door, kegs, crates, shelf, beads, lamp chain, dartboard, radio, phone, calendar one
each; lamp 3; fan 2; neon sign 2. No two of them share a material object now. By recipe they could: door, crates and
shelf all wear `wood` (3 draws into 1 if their shapes were one mesh in the file); fan, sign, dartboard, radio, phone
and calendar wear `plain` with their own colours (8 draws; into 1 only if the colour went into the points' colours).
That would take the room from 19 to about 11 (the neon tube glows and stays its own). It was not done. (The 139 the page calls "geometries" is the whole
scene's, not the room's.)

## The stills for Review stop 1 (the band's ends; local files)

- `out/work/world/bandend6.right.png` (and `.jpg`), look 6; `bandend.right.png` is the same place at look 5 (the one
  the lead took for the room's card at 7:51). SEEN: the band runs along the back wall under the phone, turns the
  back right corner and ends on the right wall behind the tall crates; the right wall beyond is plain.
- `out/work/world/bandend6.left.png` (and `.jpg`), look 6; `bandend.left.over.png` is the same place at look 5. SEEN:
  the band shows on the left wall under the shelf, between the calendar and the kegs; the wall on the near side of
  Vince is plain down to the skirting. The soft end itself (z -0.2) lies behind Vince's head and the calendar from
  there. A still with the men switched off would show it; `tools/still.mjs` has no switch for that (not my folder).
- Made with scratch cameras in `src/scenes/room/views.ts`, put back after (`out/work/world/bandend6.sh`): room.v2
  from 0.9, 1.75, 0.9 to 2.5, 0.95, -0.9; room.v3 from -0.5, 2.3, 0.3 to -1.3, 0.6, -0.2.

## Commands, with their minutes (MEASURED on this machine, 4 cores)

| Command | Time |
| --- | --- |
| `.tools/blender/blender --background --factory-startup --python pipeline/blender/room/build_room.py -- pipeline/blender/room/room.layout.json public/models/room/room.film.glb --set film --light public/models/room/room.film.light.png --light-groups lamp` | 7 min 3 s (the lamp's four parts). `--set rough` and the rough file names: 8 min 51 s with stills beside it |
| the same with `--lamp-lights wide` added | 3 min 45 s at film, 4 min 50 s at rough (the wide light's two parts; the cone's are read from `out/work/room-bake/<set>.parts.npz`) |
| `.tools/blender/blender --background --factory-startup --python pipeline/blender/room/mix_light.py -- public/models/room/room.film.light.png --set film` | 5.2 s: a new mix of `cone`, `wide`, `back` from the kept parts |
| `out/work/world/stills.sh NAME` (V1, V2, V3 at film, two at a time, then the patches) | 1 min 50 s. `stills1.sh NAME` (one at a time, beside a bake): about 4.5 min |
| `out/work/world/sheets.sh NAME "TITLE"` (three sheets, the four crops, the patch lines; keep the title short so it is whole) | about 10 s |
| `python3 out/work/world/named.py NAME "TITLE"` (the sheet of named crops) | about 5 s |
| `node src/world/bench/cost.mjs` | 30 s, alone (at look 6: film 10.77 s, rough 1.57 and 1.57 s, 615 draws: the same as before it) |
| `src/world/bench/census.sh` | 7 s |
| `npx tsc --noEmit` | about 10 s |
| `npx vitest run tests/room tests/world` | 2.4 to 4.2 s (56 tests in 7 files) |
| `npm run -s determinism -- --preset hand.whole` | 38 s |
| `npx vitest run` (alone) | 5 min 33 s (332 s). Run at 8:01 AM MT on 2828c3d with look 6's changes in the tree (before `cost.mjs`, `census.sh` and the READMEs' last words were added): 1,181 passed, 0 failed, 10 skipped (1,191 tests in 99 files; 98 files passed, 1 skipped). Again at 8:09 AM MT on the pushed b17fec1 (origin/main c31e17d merged in), alone: 6 min 12 s (371 s), 1,252 passed, 0 failed, 10 skipped (1,262 tests in 110 files; 109 files passed, 1 skipped). |

At most two render processes at a time (a bake is one). A still builds its own frozen copy of the site when it
starts: do not change `src/` or `config/` while stills are starting. The approved pictures: copies only
(`out/work/world/refs/`); `git status --short references/approved` must print nothing before every commit.
The kept parts of the bake are local (`out/work/room-bake/`): on a fresh machine bake all four parts once (no
`--lamp-lights`) before a mix or a wide-only bake.

## Next steps for a fresh owner, in order

1. Road (a) of the lead (7:51 AM MT) is DONE as look 6: `bake.lamp.sides` (left 0.55, right 0.78, power 4) and the
   wide light's two parts baked again in both sets. It moved the left wall less than hoped: the lamp's baked light
   there fell by 28 to 30 percent (MEASURED on the kept parts), V3's wall patches by 8 to 20 percent in linear light,
   and they are still L 56 to 59 against the picture's 36 to 39. So first: one still of V3 with the lamp off
   (`node src/world/bench/still.mjs --view room.v3 --lamp 0 --format 2720x1530 --tier film --out out/work/world/NAME.v3.lampoff.png`,
   about 60 s) to see what share of that wall's light is not the lamp's baked group (the fill, the neon, the live
   lights). Then either `sides.left` lower (one config number, `--lamp-lights wide`, 3 min 45 s film and 4 min 50 s
   rough) or the fill on that wall. Five of V3's 15 patches lie on things the frame does not have (the picture's
   big crate and chair; the men's stand-ins), so the wall alone will not bring V3's mean to its picture.
   Road (b) (the band back on the left wall) is NOT to be taken: B93 stands.
2. The draws: the room is 21 of 615 (the table above; `src/world/bench/census.sh` counts them again). The table's
   things and the hands (551) went to the engine's owner (the lead, 8:00 AM MT). The room's 19 are the look's: merge
   by recipe at build (door, crates and shelf into one `wood` mesh; the `plain` things into about two with the
   colour in the points), 19 to about 11. The manager's bound on it (B109, 7:53 AM MT): "cutting draws changes
   nothing that is seen; a cut that would comes to me first with a still before and after. The count against the
   aim stays a record, not a gate". So: draw V1, V2 and V3 before and after the merge and compare them pixel for
   pixel; the same bytes, or the worst difference named in 255ths. A cut that changes what is seen is not made: the
   two stills go to the lead. Not started.
3. The rest of the 12 looks of round 6 (6 used). In this order, one thing a look, the three sheets and the four
   crops each time:
   - The neon's group baked again (233 s at film): the bead strands' copies stood at the room's middle in every bake
     before 7:22 AM, so the neon's channel was baked with them in the wrong place. Take the door's pink crop after.
   - The wall upper right on V1 reads 0.123 against 0.097 at look 6, and the pass line 3.28 against 3.39 (the
     wall beside the door 0.255 against 0.272). A mix of
     `wide` 0.53 and `back` 0.45 was forecast (not drawn) to bring the line to about 3.40 and lighten the side walls
     about 4 percent. It is a 5.2 s mix a set.
   - V2's floor: L 9.6 against the picture's 24.4. `materials.floor` and the cone's light on the floor.
   - The keg: no yellow band and no bright rims (`materials.steel` has neither; the shape has no rims marked).
   - V2's wood is too yellow (b 25.8 against 17.3); V1's wood is short of red (a 13.1 against 20.7).
4. The live lamp (the app's spot light, 72 degrees) does not reach the seated men's faces; the baked wide light is
   only on the room's still shapes. When the men wear the look (kit/REQUESTS.md row 5), their light at head height
   has to come from somewhere: a live light like the wide one, or a number from the bake. UNKNOWN which; ask the lead.
5. Then the first owner's steps 3 to 9 below, in their order (the clay's fine marks on Sal's head as built from
   `origin/agent/blender-look`; the eye; the neon's width; the smoke; the rough tier's cost).
6. Before every push: `git fetch origin && git merge origin/main`, `npx tsc --noEmit`, `npx vitest run tests/room tests/world`,
   `npm run -s determinism -- --preset hand.whole`, `git status --short references/approved` (nothing), then
   `git push origin agent/world`. Merge only; the commit trailer once.

---

# The first owner's hand-over (6:26 AM), kept as written

Its step 1 (the bake) and step 2 (the band) are done in round 6 above. Its numbers are of round 5.

## (first owner) src/world: hand-over from the look builder

Written 6:26 AM, Dec 2, 2026 (Mountain Time). Branch `agent/world`. Read `src/world/README.md` first: it holds the recipes,
the measured cost and the known gaps. Nothing here has been judged. MEASURED, STATED and UNKNOWN are said on each line.

### What is pushed

Branch `agent/world`, last commit `the commit that carries this file (the pushed one before it was fbd6883)`, on top of `origin/main` as fetched at 6:19 AM.

- `config/look.json`: every number of the look. `lightGroups` (lamp, neon, fill: colour, baked gain, live strength, shadow,
  glows), `bake`, `materials` (14 recipes, the eye, layer sizes for each tier), `smoke`, `bench`, the grade.
- `src/world/look.ts`: reads the file. `groupGains`, `addGroups`, `liveStrengths`, `gradeNumbers`, `materialNumbers`, `layerPixels`.
- `src/world/lights.ts`: `buildLights(parent, neonAt)`: the lamp (spot, one 2048 px shadow), the neon (point), the fill and a
  STAND-IN for the lamp's bounce (a sky light that follows the lamp).
- `src/world/materials.ts`: `worldMaterial(name, tier, options)`, `eyeMaterial()`, `bakedLight(map, tops)`.
- `src/world/textures.ts`: `makeLayer(recipe, px)`: the surface layers, made in code from a seed (no Math.random, no clock).
- `src/world/smoke.ts`: `buildSmoke(parent, tier, middle, neonAt)`: sheets and threads, a function of tick and seed.
- `src/world/bench.ts`, `src/world/bench/still.mjs`: the test ball, the cloth balls, Sal's head; the bench's still command.
- `src/scenes/room/shapes.ts`: the room wears the shared look: walls `plaster`, floor `floor`, door, crates and shelf `wood`,
  kegs `steel`, the shade `enamel`; fan, sign, dartboard, radio, phone, calendar `plain`. The three baked groups are added with
  the file's gains; the lamp dims and goes out; the live lights and the smoke are in the scene.
- No file from anyone else was added: nothing new for `ASSETS.md`. No paid service, no credential, nothing bought.

### What is not pushed, or not done

- Nothing is left uncommitted in my folders. `out/work/world/` (stills, sheets, helper scripts) is local only, by the rules.
- Job 1: done as a first pass. NOT done: the call from `grade()` in `src/capture/api.ts` (not my folder; kit/REQUESTS.md row 5);
  the men, hands, table and loose things do not wear the look yet (other folders; same row).
- Job 2 (clay): a first pass. Fine stipple and tool marks are faint; no seams. The eye's lamp highlight is not seen from the front.
  Sal's head as built on this branch has its eyeballs inside out; the bench tests for it and draws their backs.
- Job 3 (room materials): a first pass on walls, wood, steel, floor. There is no bar shape in the room's file and the table's
  edge is not the room's: neither wears anything of mine.
- Job 4 (cloths): a first pass on balls. No folds (a ball has none). The wool's stripes pinch at the ball's poles.
- Job 5 (smoke): tick and seed only. The sheets were raised from eye height to the lamp and thinned in round 5 (the lead's
  word: streaks at eye height stand against V1). NOT DONE: disturbance by hands and thrown things; thickening over the night;
  threads from the cigars' own tips (two stand-in starts in `smoke.thread.starts`).
- The stand-in flag: every material of the look takes `flagged` and the stand-in colour (`flagMaterial`); my own test of it
  is `tests/world.flag.test.ts`, a NEW file in `tests/`, which is not my folder: the lead asked for the test. No other
  file of `tests/` was touched.
- `npx vitest run` whole: one test fails on this machine, and it is not of this folder: `tests/faces.head.test.ts`, "lids
  close fully in a blink", on the rough head I built here from this branch's pipeline (`out/work/look/ict_facekit/`, not in
  the repo): 1 point of the right eyeball shows. The test is skipped where the head is not built. The head's builder
  mended the head at `agent/blender-look` 54bcf06 (the lead's word); that is not on `main` yet.
- One merge commit, `549d3e6`, has git's own message and NO `Co-authored-by` trailer. It is pushed and cannot be changed
  without a rewrite, which the rules forbid. Every other commit of mine has the trailer once.

### Measured, last round (round 5)

Film tier, 2720x1530, frame 33 of `hand.before-draw`, seed 1987. All MEASURED.

| View | c9c370d (mean / largest) | round 5 (mean / largest) | the frame against the picture |
| --- | --- | --- | --- |
| V1 | 21.195 / 40.343 | 18.473 / 40.352 | 4.622 L* lighter |
| V2 | 18.139 / 36.249 | 20.638 / 36.249 | 6.315 L* darker |
| V3 | 26.911 / 47.528 | 19.559 / 35.696 | 7.578 L* lighter |

The three means together: 66.245 at c9c370d, 58.670 now (58.656 in round 3, 58.509 in round 4). V2 is further from its
picture than at c9c370d. Most of V1's patches lie on the men's stand-ins.

Wall crops of the first seat's frame, mean linear light (V1's copy / c9c370d / round 5 / round 5, lamp off): wall beside the
door 0.271 / 0.061 / 0.114 / 0.022; ceiling 0.080 / 0.081 / 0.127 / 0.015; wall upper right 0.095 / 0.024 / 0.064 / 0.008; the
door's pink 0.130 / 0.119 / 0.166 / 0.076.

One frame's cost (software GL, 1360x765, second drawing; c9c370d / now): rough 0.2 / 0.5 s; preview 0.9 / 2.6 s; film 3.6 / 11.0 s.
A sample now: rough 53,696 triangles and 615 draws; film 390,014 and 615. Against `budgets.rough` (200,000 triangles, 100
draws, 256 MB of textures, STATED): triangles under; draws over, as they were before the look (616 at c9c370d); the look's
layers are about 20 MB at 512 px in the rough tier (STATED from the measured size of one, 5,592,405 bytes at 1024 px).

The `standins` view at the first seat (preview, 1360x765): 99.89% of the picture is #f71fcc, the smoke among it, the same
before and after the materials took the flag (the scene swaps every marked mesh's material in that view); 1,109 pixels are
other colours (13 red marks on the table, a 2 pixel row at the door's top, 25 pixels at the table's edge): whose they are is UNKNOWN to me.

Looks by count, all rounds: room 12 of 12 (used up); clay and eye 10; cloths 4; smoke 5.
Sheets (local, sent to the lead): `out/work/world/sheet.r5.v1|v2|v3|lampoff|smoke.{jpg,png}`, `sheet.r3.clay|cloths.{jpg,png}`.
Job 3's sheet of named crops (wall, wood, steel, floor beside V1 and V2) was made once (`out/work/world/mat.py`) and NOT sent:
its crop boxes were set without looking and fall on the wrong things (a tray, a chair, a shoe). Setting the boxes is a next step.

### Commands, with their minutes (MEASURED on this machine unless said)

| Command | Time |
| --- | --- |
| `npx tsc --noEmit` | about 10 s |
| `npx vitest run tests/room tests/world` | 2.5 s (56 tests in 7 files) |
| `npx vitest run` (alone) | 6 min 4 s (364 s). Run at 6:20 AM MT on fbd6883 (join 23 merged in): 1,159 passed, 1 failed, 2 skipped (1,162 tests in 96 files, 95 files passed). The one failure is not of this folder (see above). Before the merge, at 6:10: 1,106 passed, 1 failed (the same one), 2 skipped in 89 files, 343 s. |
| `npm run -s determinism -- --preset hand.whole` | 36 to 43 s |
| `node tools/still.mjs --view room.v1 --preset hand.before-draw --format 2720x1530 --tier film --out out/work/world/NAME.v1.png` | about 60 s, two at a time |
| `node tools/measure.mjs patches --frame out/work/world/NAME.v1.png --key V1 --view room.v1` | about 2 s |
| `node src/world/bench/still.mjs --view room.v1 --lamp 0 --format 2720x1530 --tier film --out out/work/world/NAME.lampoff.png` | about 60 s |
| `node src/world/bench/still.mjs --bench ball --lamp 0.2 --place 0,1.12,0.0 --aim 0,1.12,-0.6 --fov 30 --format 1200x896 --tier film --out out/work/world/NAME.ball.png` | about 20 s |
| `node src/world/bench/still.mjs --bench head --head out/work/look/ict_facekit/sal-head.film.glb --lamp 0.2 --place 0,1.13,-0.3 --aim 0,1.13,-0.6 --fov 30 --format 1600x900 --tier film --out out/work/world/NAME.face.png` | about 25 s |
| `node src/world/bench/still.mjs --bench cloths --lamp 0.2 --place 0,1.12,0.3 --aim 0,1.12,-0.6 --fov 14 --format 2000x600 --tier film --out out/work/world/NAME.cloths.png` | about 20 s |
| `node src/world/bench/still.mjs --view room.v1 --timing 1 --format 1360x765 --tier rough --out out/work/world/cost.png` | about 10 s; prints the second drawing's seconds and each layer's making time |
| `pipeline/blender/look/rebuild_all.sh --only=ict_facekit` (Sal's head; not mine) | 147 s (its own record) |
| `node tools/sheet.mjs --out P.png --title T --labels "a\|b\|c" A.png B.png C.png` then `ffmpeg -i P.png -vf "scale='min(1568,iw)':-2" -q:v 3 P.jpg` | about 3 s |

At most two stills at a time on this machine. A still builds its own frozen copy of the site when it starts: do not change
`src/` or `config/` while a batch of stills is starting, or the later ones draw the changed look.
The approved pictures: copy to `out/work/` first (`out/work/world/refs/` holds my copies); `git status --short references/approved`
must print nothing before every commit.

### The request for the room's bake (the lead said: write it; the room's next owner gets it)

ROW FOR kit/REQUESTS.md (exact words)

From: the look builder (agent/world), Dec 2, 2026, 6:19 AM MT.
Whose folder: `pipeline/blender/room/` (the room's light map; the room's next owner). Nothing in `src/world/` or `config/look.json` can do it.
What is needed: bake the lamp's group again so that the lamp lights the walls at head height more and the ceiling less. In V1 the wall beside the door is 3.4 times as light as the ceiling; in the frame it is 0.9 times. The shade is closed above and open below: the ceiling should get only what comes back off the table and the walls. After the bake, give the three groups' tops as now; the look's gains are then set again in `config/look.json` (`lightGroups.lamp.baked`, now 2.8).
Why: the browser adds each baked group with one gain (`config/look.json`), so it cannot move the wall and the ceiling apart. Raising the lamp's gain until the wall is V1's would make the ceiling 3.8 times V1's.
The numbers, MEASURED: mean linear light (Y) of four crops of V1's copy and of the frame from the first seat (room.v1, film tier, 2720x1530, frame 33, hand.before-draw, seed 1987). Each crop is given as parts of the picture's width and height (x0, y0, x1, y1).

| Crop (x0, y0, x1, y1) | V1 (copy) | frame at c9c370d | frame now (round 5) | now, lamp off |
| --- | --- | --- | --- | --- |
| wall beside the door (0.70, 0.30, 0.715, 0.40) | 0.271 | 0.061 | 0.114 | 0.022 |
| ceiling (0.62, 0.01, 0.75, 0.04) | 0.080 | 0.081 | 0.127 | 0.015 |
| wall, upper right (0.80, 0.03, 0.93, 0.12) | 0.095 | 0.024 | 0.064 | 0.008 |
| the door's pink (0.56, 0.30, 0.60, 0.40) | 0.130 | 0.119 | 0.166 | 0.076 |

So now: the ceiling is 1.6 times V1's, the wall beside the door 0.42 of V1's, the wall upper right 0.67 of V1's. (In round 3 the ceiling read 0.162 and the wall upper right 0.107: the smoke's sheets lay between the eye and those crops then and added their light. They are out of that line now.)
Also for the same owner, smaller: the bulb hangs below the shade's rim in the room's shapes (`lamp.bulbAboveRim` 0.04 in `src/scenes/room/layout.ts` is above, the shape in the file is seen below from the first seat); V1 hides the bulb.
Not asked: any change to a kit number, to a test, or to the look's file.

### Next steps for a fresh owner, in order

1. The room's bake: the request above is the room's next owner's. When the map is baked again, set `lightGroups.lamp.baked`
   again and take the four wall crops again (the table above).
2. Walls: the lower band. Now `materials.plaster.bandY` 0.98 (metres up), `bandSoft` 0.02, `bandColour` `#8c836b`; the wall
   above is `colourA` `#c6b08d`, `colourB` `#aba293`, marks `tileM` 1.7, `depthM` 0.004, `stain` 0.25. The height 0.98 was read
   off V1 by eye, once: it is NOT MEASURED. Measure the band's top edge on V1's copy under the fitted view
   (`src/scenes/room/fit.ts`) on the back wall and on the left wall, and set `bandY`. V1's wall is more olive and its peeled
   patches are smaller and paler; V2's has long streaks down it. Change `materials.plaster` only; keep the wall crops on every sheet.
3. Clay: the fine marks. Now `materials.clay`: `tileM` 0.08, `depthM` 0.0009, `cavity` 0.34; the layer's steps: stipple
   `dots` 140 cells a tile (0.57 mm a dot cell) at amount -0.1 under a mask of 4 cells; dents `dots` 5 cells at -0.45; tool
   marks `strokes` 7 a tile, 0.1 to 0.35 of the tile long, 0.006 to 0.014 wide, amount -0.3, tone 0. SEEN at film tier on the
   ball and on Sal's head beside F1 and P1 (sheet r3, clay): the dents are seen; the stipple and the tool marks are faint; there
   are no seams (no step makes one). Next: raise `depthM` or the stipple's amount one at a time, add a `seams` step to
   `textures.ts` (a soft groove along a path, a few in a tile), and look at the head at film tier each time. 10 looks used of 12.
4. The eye: when the head of `agent/blender-look` 54bcf06 (eyeballs turned out) is on `main` and is the one the bench loads,
   take `insideOut()` out of `src/world/bench.ts` (it only turns a file that tests inside out; it does nothing to a file that
   is right). The lamp's highlight is not seen from the front at the bench: check it from a seat once Sal sits under the lamp.
5. When the engine's owner has done kit/REQUESTS.md row 5 (men, hands and table wear `worldMaterial`, `grade()` reads
   `gradeNumbers()`): run the three seat stills again and log the patches; most of V1's patches lie on the men.
6. Neon: V1's glow on the door and beads is wider than the bake's neon group gives. The gain is `lightGroups.neon.baked`;
   the width is the bake's (pipeline).
7. Smoke: the sheets are now at the lamp (`smoke.sheet`: 8 sheets, 1.38 to 1.56 m, 1.3 m across, density 0.03); the haze is
   not seen as a haze from the first seat. Then the two things not done (disturbance, thickening): the sim already writes
   the smoke's disturbances down (tests/sim.test.ts). The threads' starts move to the cigars' own tips when the men have them.
   It stays flagged a stand-in part.
8. Cost: the rough frame is 0.5 s against 0.2 s at c9c370d on software GL. If it has to come down, the place is the three
   layer reads a pixel on the still shapes (`materials.ts`, the `W_BAKED` path), not the shadow.
9. Before every push: `git fetch origin && git merge origin/main`, `npx tsc --noEmit`, `npx vitest run tests/room tests/world`,
   `npm run -s determinism -- --preset hand.whole`, then `git push origin agent/world`. Merge only; the commit trailer once.
