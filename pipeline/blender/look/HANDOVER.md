# Hand-over: Sal's head (pipeline/blender/look), head_builder_sixteen

FIRST LINE: CALL 209 (`P1` RUDDY SKIN PAINT WITH TUNABLE `SAL_SKIN_RUDDY_STRENGTH = 0.0`) IS LANDED AND PUSHED ON `agent/blender-look` (`8e208cf9`, EXACT `P1` BYTE-FOR-BYTE GLBs), AND CALL 210 SAL HEAD POLISH TRIALS `E1` AND `E2` (PATCHES ONLY; `build_head.py` AND `config/look.json` KEPT CLEAN AT `I2 + P1` BASE) ARE BUILT, MEASURED ON BENCH (`film`/`rough`, `R`/`X`/`C`/`S`) AND SEAT-SCALE (`2720x1530 fov=70`, `Headset: UNKNOWN`), AND RENDERED ON FOUR BLIND SHEETS WITH ONE SHARED BLIND KEY.

Written 3 December 2026 (head_builder_sixteen). Branch `agent/blender-look` (merged `origin/main` with `--no-ff`; did NOT merge `agent/scene-sal` or `agent/world-light`).
- Part 1 commit (`8e208cf9`): landed `P1` into `pipeline/blender/look/build_head.py` with `SAL_SKIN_RUDDY_STRENGTH = 0.0` (exact `P1` sha256s: film `1a366fb8ec543dd421ec8aaffa88bd9e64e45d5c8b30ff59f5613ad77bc26d59`, rough `ef2e3eae987b0e64ec6e7711091afe5e462699a70061ea8be5c4ad2f23682f4b`); updated `tests/look.clay.test.ts` mode-share threshold (`1/5`).
- Part 2 commit (this commit): reproducible polish trial patches `pipeline/blender/look/trials/letters/E1_polish.build_head.patch` and `E2_polish.build_head.patch`; 4 blind sheets (`call210_bench_film_faces.jpg`, `call210_bench_rough_faces.jpg`, `call210_eye_cigar_crops.jpg`, `call210_seat_blink_turn.jpg`) + ONE shared blind key (`call210_polish.key.txt`) under `pipeline/blender/look/trials/sheets/`. `build_head.py` stays at clean `I2 + P1` base (`8e208cf9`), `config/look.json` untouched, `references/approved/` untouched, `out/work/sal/` absent.
- MEASURED `C_rough` vs `C_film` iris luma: `eyeball_L`/`eyeball_R` geometry & materials are identical on `film` and `rough`; the slight lower-iris darkening on `rough` (`-0.2` to `-3.0` luma in close-up) comes solely from `DECIMATE` coarsening `head`'s cheek-squint/eyelid rim shadow edge in `C`. In `E1`/`E2`, `C_film` vs `C_rough` iris ring luma matches within `0.1–0.4` luma (`E1`: `47.4` vs `47.5`; `E2`: `46.6` vs `46.2`).
- MEASURED bench `600x600` catchlight `>200` luma px (R / L):
  - `base` (`H`): film `R:5/6, X:2/2, C:5/6, S:4/4`; rough `R:5/5, X:2/2, C:5/5, S:4/4`
  - `E1` (`D`): film `R:7/7, X:5/5, C:7/7, S:7/7`; rough `R:7/7, X:5/5, C:7/7, S:7/7`
  - `E2` (`Q`): film `R:7/7, X:5/5, C:7/7, S:7/7`; rough `R:6/7, X:4/5, C:6/7, S:6/7`
- MEASURED seat scale (`2720x1530 fov=70`, `Headset: UNKNOWN`): Sal head width `153.5 px`; rest catchlight `2–3 px` `>200` (`peak 250–254`, `3×3` specular core) in both eyes on `E1`/`E2`; closes cleanly through `blink 0.35 → 0.70 → 1.00`; holds on camera-facing eye at `±9°` yaw (`peak 248–249`) and drops smoothly on the far eye at `±18°` yaw without mid-frame flicker.

---

# Hand-over: Sal's head (pipeline/blender/look), head_builder_fifteen

FIRST LINE: CALL 204 (`I2` EYE BASE + CALL 198 SHEETS) IS LANDED AND PUSHED ON `agent/blender-look` (`ed7e4bc4`), AND CALL 202 SAL-ONLY PAINTED SKIN TRIALS `P1` AND `P2` (TRIAL PATCHES ONLY; `build_head.py` AND `config/look.json` KEPT CLEAN AT `I2` UNPAINTED BASE) ARE BUILT, MEASURED IN EVEN UNGRADED LIGHT + LOOK 93 SEAT + SAL BENCH (FILM & ROUGH), AND RENDERED ON FOUR BLIND SHEETS WITH ONE SHARED BLIND KEY.

Written 3 December 2026 (08:30 UTC / 3:30 AM EST). Branch `agent/blender-look` (merged `origin/main` `bf07070a`, M114–M116 logged; did NOT merge `agent/scene-sal`). Every claim below is marked `MEASURED`, `STATED`, or `UNKNOWN`. No head is called passed or "good".

## What is pushed, and what is not

PUSHED on `agent/blender-look`:

| commit | what | moves the head? |
|---|---|---|
| `ed7e4bc4` | Call 204 (M116 pt 1–2): clean `--no-ff` merge of `origin/main` (`bf07070a`, M114–M116); applied `pipeline/blender/look/trials/letters/I2.build_head.patch` into `pipeline/blender/look/build_head.py`; added the 3 Call 198 blind sheets (`call198_bench_film_faces.jpg`, `call198_bench_rough_faces.jpg`, `call198_bench_eyes_lp.jpg`) beside `call198_bench.key.txt` in `pipeline/blender/look/trials/sheets/` | yes (lands `I2` eye base) |
| this commit | Call 202 (M114 pt 2 + M115 pt 4): reproducible Sal-only painted skin trial patches `P1_skin.build_head.patch` and `P2_skin.build_head.patch` under `pipeline/blender/look/trials/letters/`; 4 blind sheets (`call202_seat_heads.jpg`, `call202_seat_full.jpg`, `call202_bench_film_faces.jpg`, `call202_bench_rough_faces.jpg`) + ONE shared blind key (`call202_skin.key.txt`) under `pipeline/blender/look/trials/sheets/`; this `HANDOVER.md` update (incl. M116 pt 3 + `r45` queued items before Look lock) | no (trials only; `build_head.py` & `config/look.json` remain clean `I2` unpainted base) |

NOT PUSHED:
- Trial GLBs and scratch renders under `out/work/c202/` (git-ignored).
- `references/approved/` untouched (`git status --short references/approved` empty; `sha256sum -c references/approved/MANIFEST.sha256`: 15/15 OK).

## Part 1 — Call 204 `I2` landing verification (MEASURED)

- `bash pipeline/blender/look/rebuild_all.sh --only=ict_facekit` on `ed7e4bc4`:
  - `out/work/look/ict_facekit/sal-head.film.glb`: `67b3869d933d833a8646ac6d2cf92e5a79d9700546339dc5757e622c978e138c` (exact match to Call 198 `I2`)
  - `out/work/look/ict_facekit/sal-head.rough.glb`: `7eab33871b6cee1c826d885be43ae801c03b357b101989853610bb24e69c9955` (exact match to Call 198 `I2`)
- `tests/look.winding.test.ts`: 4/4 passed (`888/888` tris, `528/528` point normals out on both eyes, film & rough).
- `tests/faces.head.test.ts`: 8/8 passed (68 shapes film / 53 rough; blink `left 0, right 0` pts showing on film & rough).
- `tests/look.clay.test.ts`: 2/2 passed (mode colour `#d9a08e` on 9189/11701 film skin pts and 4452/6168 rough skin pts).

## Part 2 — Call 202 Sal-only painted skin trial (M114 pt 2 + M115 pt 4, MEASURED, trials only)

- **Design**: Painted in `pipeline/blender/look/build_head.py` (head `Col` vertex colour, right after filling skin with `main`'s `#d9a08e` and before `tints` and `hair`, so brows/lips are untouched and `rough` inherits vertex colours automatically). Soft Gaussian lobes on nose bulb/alae, nose bridge, cheek apples, outer cheek taper, and ears, with smooth Z-cutoffs keeping dome/forehead (`z > 0.042`) and chin (`z < -0.095`) 100% pale `main` `#d9a08e`.
  - `P1` (`pipeline/blender/look/trials/letters/P1_skin.build_head.patch`): F1-exact strength, target ruddy linear RGB `(0.58, 0.145, 0.115)`. Film sha256 `1a366fb8ec543dd421ec8aaffa88bd9e64e45d5c8b30ff59f5613ad77bc26d59`; rough sha256 `ef2e3eae987b0e64ec6e7711091afe5e462699a70061ea8be5c4ad2f23682f4b`.
  - `P2` (`pipeline/blender/look/trials/letters/P2_skin.build_head.patch`): richer strength, target ruddy linear RGB `(0.52, 0.105, 0.085)`. Film sha256 `e607842732d848eaa67c45a354ae141e8333992ce9872b347263bd3f5b8f98e3`; rough sha256 `a7caa73345fad24c8f3b0e2fe5429bae2e414f9a42e8750e5589d6e1a40bfbfa`.
  - Comparisons: `main` (`I2` unpainted on `#d9a08e`, `67b3869d...` / `7eab3387...`) and `S1` (`I2` unpainted with flat `#c67668` from `origin/agent/world-skin` `s1_skin.patch`, `0798b395...` / `37762751...`; `config/look.json` restored immediately after `S1` render).
- **Blind sheets & shared key (`pipeline/blender/look/trials/sheets/call202_skin.key.txt`)**:
  - `call202_seat_heads.jpg` (1992×892), `call202_seat_full.jpg` (2200×584, Look 93 `--frame 0` unobstructed), `call202_bench_film_faces.jpg` (2344×1898), `call202_bench_rough_faces.jpg` (2344×1898).
  - ONE shared blind key across all 4 sheets (stored apart, never on sheets): `D = P2`, `H = main`, `K = P1`, `W = S1`.
  - Note on `call202_seat_full.jpg`: `src/world/bench/men.mjs` mounts the supplied `--head` on all 3 stand-in seats in the Look 93 harness (same as Call 200); the `P1`/`P2` patches themselves modify only Sal's `build_head.py`.

### Measurements (`L* / C* / h`, cheek `Sat`, MEASURED)

1. **Even light WITHOUT the page's grade** (`light=even`, `grade=none`, `600×600`, rest, film; F1 target STATED from M115 pt 4: dome `79.4/17.2/54.8`, forehead `77.8/18.0/55.5`, chin `64.0/21.7/54.2`, nose `70.7/29.3/46.6` [`1.63×` C*, `-8.9°`], cheeks `54.5/28.6/43.9` and `61.7/29.1/45.9` [`~1.6×` C*, `-9.6°` to `-11.6°`]):
   - `main`: dome `68.2/24.6/43.2`, forehead `66.5/24.1/43.2`, nose `66.9/24.2/43.2` (`1.00×`, `0.0°`), cheek.L `65.4/23.9/43.3` (`0.99×`, `+0.1°`), cheek.R `65.3/23.9/43.2`, chin `62.8/23.2/43.2` | chkSat `0.344 / 0.344`
   - `S1`: dome `56.0/34.8/35.1`, forehead `54.6/34.0/35.2`, nose `54.9/34.2/35.2` (`1.01×`, `0.0°`), cheek.L `53.5/33.8/35.2` (`0.99×`, `0.0°`), cheek.R `53.5/33.8/35.2`, chin `51.3/32.8/35.3` | chkSat `0.471 / 0.471`
   - `P1`: dome `68.2/24.6/43.2`, forehead `66.5/24.1/43.2`, nose `55.9/35.7/33.8` (`1.48×`, `-9.4°`), cheek.L `53.1/37.2/33.1` (`1.54×`, `-10.1°`), cheek.R `53.0/37.2/33.1` (`1.54×`, `-10.1°`), chin `62.8/23.2/43.2` | chkSat `0.496 / 0.496`
   - `P2`: dome `68.2/24.6/43.2`, forehead `66.5/24.1/43.2`, nose `52.2/37.7/32.6` (`1.57×`, `-10.7°`), cheek.L `48.8/40.0/31.8` (`1.66×`, `-11.4°`), cheek.R `48.7/40.0/31.8` (`1.66×`, `-11.4°`), chin `62.8/23.2/43.2` | chkSat `0.536 / 0.537`

2. **Look 93 seat (`men.mjs`, `--frame 0`, `3566×2006`, `1:1` `360×360` crop) beside V1 copy**:
   - `V1`: dome `74.5/38.4/56.4`, forehead `74.7/40.7/54.2`, nose `76.8/42.5/53.2`, cheek.L `46.4/50.4/42.5`, cheek.R `55.1/54.5/41.0`, chin `52.4/39.2/49.4` | chkSat `0.692 / 0.655`
   - `main` film: dome `67.1/33.5/60.9`, forehead `71.3/31.7/62.7`, nose `78.8/26.1/67.2`, cheek.L `75.3/29.2/65.4`, cheek.R `74.7/29.5/65.0`, chin `84.3/21.6/69.9` | chkSat `0.386 / 0.392` (rough: `0.384 / 0.391`)
   - `S1` film: dome `56.6/45.2/48.5`, forehead `60.1/45.7/48.8`, nose `69.1/40.1/53.5`, cheek.L `64.8/43.3/51.3`, cheek.R `64.1/43.6/51.0`, chin `75.7/35.7/56.5` | chkSat `0.551 / 0.556` (rough: `0.550 / 0.555`)
   - `P1` film: dome `67.1/33.5/60.9`, forehead `71.3/31.7/62.7`, nose `70.2/39.7/53.0`, cheek.L `66.4/42.4/51.4`, cheek.R `65.4/43.3/50.7`, chin `84.3/21.6/69.9` | chkSat `0.535 / 0.546` (rough: `0.533 / 0.544`)
   - `P2` film: dome `67.1/33.5/60.9`, forehead `71.3/31.7/62.7`, nose `66.7/44.2/49.5`, cheek.L `62.9/46.4/48.1`, cheek.R `61.8/47.4/47.3`, chin `84.3/21.6/69.9` | chkSat `0.577 / 0.588` (rough: `0.575 / 0.587`)

3. **Sal bench (`grade=page`, player's eye, `R rest`, `600×600`, film / rough)**:
   - `main` film: dome `72.8/31.2/62.9`, forehead `82.5/23.5/68.6`, nose `91.6/12.9/73.5`, cheek.L `87.7/17.9/71.5`, cheek.R `88.0/17.6/71.6`, chin `89.6/15.6/72.6` | chkSat `0.228 / 0.223` (rough: `0.226 / 0.223`)
   - `S1` film: dome `61.3/46.4/48.7`, forehead `73.1/38.4/54.7`, nose `86.0/24.0/62.6`, cheek.L `80.1/31.6/58.9`, cheek.R `80.5/31.1/59.1`, chin `82.9/28.1/60.8` | chkSat `0.390 / 0.385` (rough: `0.389 / 0.385`)
   - `P1` film: dome `72.8/31.2/62.9`, forehead `82.5/23.5/68.6`, nose `86.5/23.3/61.6`, cheek.L `79.5/33.6/56.1`, cheek.R `79.9/33.1/56.3`, chin `89.6/15.6/72.6` | chkSat `0.409 / 0.404` (rough: `0.407 / 0.403`)
   - `P2` film: dome `72.8/31.2/62.9`, forehead `82.5/23.5/68.6`, nose `84.1/27.8/58.2`, cheek.L `75.6/40.4/51.5`, cheek.R `76.0/40.0/51.7`, chin `89.6/15.6/72.6` | chkSat `0.476 / 0.472` (rough: `0.474 / 0.471`)

## Queued items before Look lock (M116 pt 3 + `r45`)

1. **Eye highlight from the seat** (M116 pt 3): one still at rest (film & rough) plus a short run through blink and look turn, measuring highlight size in pixels and whether it holds or flickers (headset behavior `UNKNOWN`).
2. **Smile & scowl highlight partly clipped by lids (`r46`)** (M116 pt 3): re-read when the upper lid is in hand (M110 pt 5); not lost in any of the 4 faces (Call 159).
3. **`r46`'s 3 shared eye faults** (M116 pt 3):
   - Iris is a flat disc with no darker ring at its edge.
   - Sclera is evenly bright with no upper-lid shade.
   - Thin reddish-brown seam inside the upper lid on rough.
4. **Chuckle iris luminance gap (rough vs film)** (M116 pt 3): write one line explaining why the iris reads darker in chuckle on rough than on film (`38.0` vs `45.5`).
5. **`r45`'s shared teeth/gum fault**: thin reddish seam along the upper teeth in chuckle.

## Clean verification on `agent/blender-look` (MEASURED)

- `git diff pipeline/blender/look/build_head.py config/look.json`: empty (`I2` unpainted base).
- `git status --short references/approved`: empty.
- `npx tsc --noEmit`: exit 0.
- `npx vitest run` (solo, 889.70 s, while scratch `make_body.sh quick` body was in `out/work/sal/`): 182/183 test files passed (1914 passed, 2 skipped); the single failure was `tests/scene.sal.played.test.ts` checking `PLAYED.md` sha256 against the scratch quick-built body file. After moving the scratch quick body out of `out/work/sal/` into `out/work/c202/sal_body_quick/`: `npx vitest run tests/scene.sal.played.test.ts tests/look.winding.test.ts tests/look.clay.test.ts tests/look.lip.test.ts tests/faces.head.test.ts` passed 5/5 test files (24 passed, 1 skipped, 0 failed).

---

# Hand-over: Sal's head (pipeline/blender/look), head_builder_fourteen

FIRST LINE: BASE `B` (`96483569`) IS RESTORED BYTE FOR BYTE ON `agent/blender-look` (`5f02073a`), `rides`/`ridesFromZ` CODE + `tests/look.rides.test.ts` AND `tests/look.lip.test.ts` ARE KEPT PASSING, AND CALL 198 LETTERS `I1` (IRIS COLOUR ALONE ON `B`) AND `I2` (`I1` + GLOSSY WET EYE WITH OVERHEAD LAMP CATCHLIGHT) ARE BUILT AS SCRATCH TRIALS ONLY AND RENDERED IN THE GAME'S OWN DRAWING (`bench.page.ts`, PLAYER'S EYE, `grade=page`, FILM AND ROUGH) ON THREE BLIND SHEETS WITH ONE SHARED BLIND KEY.

Written 3 December 2026 (07:30 UTC / 2:30 AM EST). Branch `agent/blender-look` (merged `origin/main` `cc8da2ba`, M110 / Call 198, via `--no-ff`; did NOT merge `agent/scene-sal`). Every claim below is marked `MEASURED`, `STATED`, or `UNKNOWN`. No head is called passed or "good".

## What is pushed, and what is not

PUSHED on `agent/blender-look`:

| commit | what | moves the head? |
|---|---|---|
| `05826109` | Clean `--no-ff` merge of `origin/main` (`cc8da2ba`, M110 / Call 198) into `agent/blender-look` | no |
| `5f02073a` | M110 point 3: restored `pipeline/blender/sal/sal.json` to base `B` (`96483569`) byte for byte; saved `6f1b3722` lip mend as `pipeline/blender/look/trials/letters/lip_mend_6f1b3722.sal.patch`; updated `tests/look.lip.test.ts` to run against a 6f1b3722 tmpdir fixture when `sal.json` is at `B` (0 skipped, 0 failed); kept `rides`/`ridesFromZ` code + `tests/look.rides.test.ts` | yes (restores `B`) |
| this commit | M110 point 4: reproducible trial patches `pipeline/blender/look/trials/letters/I1.build_head.patch` and `I2.build_head.patch`, shared blind key `pipeline/blender/look/trials/sheets/call198_bench.key.txt`, and this `HANDOVER.md` update | no (trials only) |

NOT PUSHED:
- `I1` and `I2` are scratch trials only (`out/work/h14/trials/out_{I1,I2}/` + patches under `trials/letters/`); `pipeline/blender/sal/sal.json` and `pipeline/blender/look/build_head.py` on `agent/blender-look` remain base `B` (`96483569`).
- Rendered bench stills and blind sheets under `out/work/h14/send/` (attached to `/root` in final HAND-OVER).
- `references/approved/` untouched (`git status --short references/approved` empty before every commit).

## Base `B` restoration (M110 point 3, MEASURED)

- `bash pipeline/blender/look/rebuild_all.sh --only=ict_facekit` on `5f02073a`:
  - `out/work/look/ict_facekit/sal-head.film.glb`: `489d6fe37b74498ee1ecfa38a87d02a6673360720cfb9ad06ea56abb85b37f10` (exact byte-for-byte match to `B` `96483569`)
  - `out/work/look/ict_facekit/sal-head.rough.glb`: `0319deb62f874c60343065f0c8b65e59de56d0ba51d148d00bcbfaa9bab66ada` (exact byte-for-byte match to `B` `96483569`)

## Call 198 eye trials `I1` and `I2` on `B` (M110 point 4, MEASURED, trials only)

Rendered through `src/scenes/sal/built/bench.page.ts` (read from a temporary `origin/agent/scene-sal` `cf9a052f` worktree, removed before vitest; verified 0 diff on `config/look.json` and `src/world/` vs `origin/main`) with shared body `sal_7e61b511` (`film`: `8ae22842...`, `rough`: `2d872377...`), player's eye, `grade=page`, `main`'s light, film and rough:

- **Why `B` shows no lamp highlight today (MEASURED)**:
  - Overhead lamp world position `(-0.0029, 1.8842, -0.3519)`, player camera `(0, 1.2768, 0.9)`, Sal eyeball centers `(-/+0.0320, 1.2768, -0.6590)`.
  - Exact specular half-vector `H` sits at `+12.09°` above horizontal. Raycasting from the eyeball along `H` hits `mesh = "head"` (Sal's hooded upper eyelid); the lid clears the eyeball only below `+3°` to `+4°` at rest, and `+12.09°` is still occluded at laugh `C`.
  - Confirmed by testing `I2_world_eye` (matching `world.eye`: `roughness: 0.05, clearcoat: 1.0, clearcoatRoughness: 0.05` on the spherical eyeball): **0 highlight pixels** on the exposed eyeball (`bench.page.ts` rest, film & rough).
- **Letter `I1` (`I1.build_head.patch` — iris colour alone on `B`)**:
  - film sha256: `281220d31decebe099a51b1488a84f093303b22b761d88136f921f0a4c0f4f26`
  - rough sha256: `e72b3414c1c3c6e5dc9bb5eb0025b5c29b22dd19d75075dc83adc5c46ce38136`
  - Moves 0 vertices/points (`CLAY["iris"] = (0.034, 0.0345, 0.048)`).
  - Lower-half iris ring median sRGB (`1.25*r_pupil < r < 2.35*r_pupil`, `y > cy`, rest `600x600`, `fov=11`, `grade=page`, `n=466/464`):
    - `B`: film R `148/92/46`, L `148/92/46`; rough R `148/92/46`, L `148/92/46`.
    - `I1`: film R `51/44/41`, L `51/44/41`; rough R `51/44/41`, L `51/44/41` (STATED F1 target: R `48/44/43`, L `55/44/41`, midpoint `51.5/44/42`).
- **Letter `I2` (`I2.build_head.patch` — `I1` + glossy wet eye with lamp's highlight)**:
  - film sha256: `67b3869d933d833a8646ac6d2cf92e5a79d9700546339dc5757e622c978e138c`
  - rough sha256: `7eab33871b6cee1c826d885be43ae801c03b357b101989853610bb24e69c9955`
  - Uses the glTF's own `clay_eye`/`clay_iris`/`clay_pupil` materials (no material name changes; `wear.ts` intact) with `KHR_materials_clearcoat` (`clearcoat: 1.0`, `clearcoatRoughness: 0.075`, `roughness: 0.05`) + a `2.0 mm` smooth cosine-squared corneal dome over the iris (`th < ia`, denser iris rings `0.25/0.5/0.75/1.0`) so the upper corneal slope naturally catches the overhead lamp below the upper eyelid + `CLAY["iris"] = (0.044, 0.045, 0.062)` to hold F1's lower-half iris ring value.
  - Winding & blink checks (MEASURED): `tests/look.winding.test.ts` 4/4 passed (`888/888` tris, `528/528` normals out); `tests/faces.head.test.ts` 8/8 passed (blink `left 0, right 0` pts showing on film & rough).
  - Lower-half iris ring median sRGB (`n=466/464`): film R `52/46/42`, L `52/46/42`; rough R `52/46/42`, L `52/46/42`.
  - Lamp highlight on exposed eyeball (`bench.page.ts` rest `600x600`, `fov=4.5` eyes, `grade=page`):
    - film: R peak `[255, 255, 255]` at `(69, 288)` (`67 px > 200`); L peak `[255, 255, 255]` at `(529, 289)` (`65 px > 200`).
    - rough: R peak `[255, 255, 255]` at `(69, 289)` (`68 px > 200`); L peak `[255, 255, 255]` at `(530, 289)` (`67 px > 200`).
- **Blind sheets & shared key (`pipeline/blender/look/trials/sheets/call198_bench.key.txt`)**:
  - `call198_bench_film_faces.jpg` (2448×2592), `call198_bench_rough_faces.jpg` (2448×2592), `call198_bench_eyes_lp.jpg` (1840×2600).
  - ONE shared blind key across all 3 sheets (key saved apart, never on sheets): `M = I2`, `T = I1`, `V = B`.

## Clean solo whole verification on `agent/blender-look` (MEASURED)

- Removed `/tmp/wt-bench` and all `.tools` symlinks under `out/work/h14/trials/tree_*` before running vitest.
- `npx tsc --noEmit`: exit 0.
- `npx vitest run` (solo, 903.25 s): **181 passed | 1 skipped (182 test files), 1884 passed | 26 skipped (1910 tests), 0 failed**.
  - `tests/look.rides.test.ts`: 3 passed; `tests/look.lip.test.ts`: 4 passed; `tests/look.winding.test.ts`: 4 passed; `tests/look.clay.test.ts`: 2 passed; `tests/faces.head.test.ts`: 8 passed.
  - Skipped files (26 tests total): `tests/scene.sal.joined.test.ts` (13 skipped), `tests/faces.body.sal.test.ts` (8 skipped — whole file skipped), `tests/pipeline-faces.test.ts` (2 skipped), `tests/scene.sal.played.test.ts` (1 skipped), `tests/scene.sal.loading.test.ts` (1 skipped), `tests/scene.sal.places.test.ts` (1 skipped).

---

# Hand-over: Sal's head (pipeline/blender/look), head_builder_thirteen

FIRST LINE: CALL 194 CANDIDATE `C194` (LIP MEND `6f1b3722` + POUCH `N9` OF SHEET V + `rides`/`ridesFromZ` BUILDER CODE) IS COMMITTED AND PUSHED ON `agent/blender-look` (`9295e179`), WITH ITS TESTS (`tests/look.rides.test.ts`, `tests/look.lip.test.ts`), ALL M105 (a)–(e) READS AND SHEETS (`four_faces_sheet_W`, `lp_sheet_W`), AND ALL THREE M105 POINT 5 UPPER-LID TRIALS (`U1`, `U2`, `U3` — SCRATCH TRIALS ONLY; `sal.json` ON BRANCH REMAINS `C194`).
STATUS FROM LEAD (STATED, `r42` blind review): `C194` (`9295e179`) IS **HELD** (not joined). In Blender (`four_faces_sheet_W.jpg`), `C194` beat `B` (`96483569`), but in the game's own renderer (`bench.page.ts`, film and rough), `B` won decisively because under the game's overhead light `N9`'s protruding lower-lid pouch casts dark horizontal crescent shadow bars under both eyes on Rest/Scowl and jagged dark horizontal slashes on Smile/Laugh/Row LP. Next builder will plan the `N9` overhang / bench-lighting mend after manager direction.

Written 3 December 2026 (06:30 UTC / 1:30 AM EST). Branch `agent/blender-look` (merged `origin/main` `81dfbfec` via `--no-ff`). Every number below is marked `MEASURED`, `STATED`, or `UNKNOWN`. No head is called passed or "good".

## What is pushed, and what is not

PUSHED on `agent/blender-look`:

| commit | what | moves the head? |
|---|---|---|
| `merge origin/main` | Clean `--no-ff` merge of `origin/main` (`81dfbfec`) into `agent/blender-look` (`59621555`) | no |
| `9295e179` | M105 (a), (b), (d): permanent `rides`/`ridesFromZ` in `sculpt.py` & `build_head.py`; Call 194 candidate `C194` (`6f1b3722` lip mend + `N9` pouch, iris kept at `25`) in `sal.json`; `tests/look.rides.test.ts` (3 tests, incl. byte-for-byte identity with no `rides` word) and `tests/look.lip.test.ts` (4 tests guarding the lip's mend on film & rough at LP and u0.6) | yes (`C194`) |
| `547afc5f` | M105 (c), (e): `pair_sheet.py` updated to match row `S` beside F1's lower-left scowl panel `(300,956,900,1556)`; `four_faces_sheet_W.key.txt` and `four_faces_sheet_W.table.md` | no |
| `684a1404` | M105 point 5: reproducible trial patches `U1.sal.patch`, `U2.sal.patch`, `U3.sal.patch` (relative to `C194`) and `upper_lid_sheet_X.key.txt` / `upper_lid_sheet_X.table.md` | no (trials only) |
| this commit | `pipeline/blender/look/HANDOVER.md` updated with final solo whole `npx vitest run` count and `r42` hold note | no |

NOT PUSHED:
- `U1`, `U2`, `U3` are trials only (`out/work/h10/{U1,U2,U3}` + patches in `trials/letters/U{1,2,3}.sal.patch`); `pipeline/blender/sal/sal.json` on the branch remains `C194`.
- Scratch stills & sheets under `out/work/h12/st/` and `out/work/h13/send/` (attached to `/root` in Heartbeat 2 and final HAND-OVER).
- `references/approved/` untouched (`git status --short references/approved` empty before every commit).

## Candidate `C194` (M105 (a)–(e), MEASURED)

- Build (`rebuild_all.sh --only=ict_facekit`, 155 s):
  - film: `52f2aaa88b32673bdb1c86cfaabcb5d0c9d24e363b40d725353a0ab3db95414d` (17,777 pts)
  - rough: `1279bc691191bc4f6aebd0d9c40ad97a3eb5ba6bb40654babd69ab3a1db2cbd9` (7,902 pts)
- Byte-for-byte `rides` identity (MEASURED): with `rides`/`ridesFromZ` code live and no `rides` word in `sal.json`, head matches `6f1b3722` byte-for-byte (`38c70f56...` / `86cabb8e...`); also enforced by `tests/look.rides.test.ts`.
- Through table (`B` -> `C194`): 0 rows differ.
- `mouthUpperUp` alone (`B` -> `C194`): Left p99 `1.691 -> 1.680`, squeeze_min `0.078 -> 0.195`; Right p99 `1.657 -> 1.648`, squeeze_min `0.084 -> 0.094`.
- Lip back-face counts (`lip_counts.sh` & `tests/look.lip.test.ts`): `0/0 px` across all mixes on film and rough (vs `B` `445/311 px` at LP and `585/252 px` at u0.6).
- Four cigar reads (`B` -> `C194`): `cigar_hold` faceC film `0.38/0.86 -> 0.48/1.31` mm, rough `0.30/1.24 -> 0.28/1.63` mm; `cigar_inside` rough faceC `42 -> 40`; `end_seen` faceC `46.0 (0.79) -> 47.0 (0.80)`.
- Rest eye / stretch (`B` -> `C194`): pouch `4.3 -> 9.3 mm at 13 mm under`; `eyeLookDownLeft` squeeze_min `0.090 -> 0.048` (2 tris < 0.09, 0.08 mm2); smile p99 `2.697 -> 2.219`, face C p99 `2.819 -> 2.635`.

## M105 point 5 upper-lid trials on `C194` (Sheet X, MEASURED, trials only)

All three have 0 through diffs and 0 cigar-read diffs vs `C194`, and 0 px lower-lid pupil cut on laughs `C` and `LP` (player `pu_low = 1.00`, `below_px = 3–5 px`; front `below_px = 2–5 px`):

- `U1` (`U1.sal.patch`, `C194 + hood H`): film `fb05f7c22617b5ec`, rough `f22f7c15fa979969`. Hood at 2/4/6/8/10 mm: `+4.2/+6.5/+7.2/+8.0/+8.7 mm` (front, vs `C194` `+3.5/+5.4/+4.9/+5.0/+5.2`). `face C p99` `2.635 -> 2.973`, `eyeLookDownLeft squeeze_min` `0.048 -> 0.051`.
- `U2` (`U2.sal.patch`, `C194 + hood H + rolled lower lid`): film `755b1b0a7a463af9`, rough `8f936604a6c583a2`. Same hood H + pouch `11.0 mm at 10 mm under` (front) / `11.2 mm at 12 mm under` (player). `face C p99` `2.635 -> 2.973`, `eyeLookDownLeft squeeze_min` `0.048 -> 0.086`, `eyeBlinkLeft p99` `3.320 -> 3.509`.
- `U3` (`U3.sal.patch`, `C194 + lash line` starting at `[0.0247, 0.0016]` to stay out of inner corner): film `d009720844184259`, rough `72fe980d98d31a26`. Pure paint (`heightM: 0.0`), 0 geometry/stretch/through/cigar diffs vs `C194`. `eye_px.py` front R: edge `59, 135, 3 px < 90` (vs `C194` `96, 134, 0 px`), corner `108, 0 px < 90` (identical to `C194` `108, 0 px`); player R: edge `67, 139, 2 px`, corner `109, 0 px` (identical to `C194` `109, 0 px`).

## Clean solo whole verification on `684a1404` (MEASURED)

- `.tools` symlinks under `out/work/h10/trees/*` removed before running vitest.
- `npx tsc --noEmit`: exit 0.
- `npx vitest run` (solo, 911.54 s): **180 passed | 1 skipped (181 test files), 1880 passed | 26 skipped (1906 tests), 0 failed**.
  - `tests/look.rides.test.ts`: 3 passed; `tests/look.lip.test.ts`: 4 passed; `tests/look.winding.test.ts`: 4 passed; `tests/look.clay.test.ts`: 2 passed; `tests/faces.head.test.ts`: 8 passed.
  - Skipped: 26 tests requiring built `sal-body.{film,rough}.glb` / `BUILT_FILES_ON_MAIN` (not built on this machine).

---

# Hand-over: Sal's head (pipeline/blender/look), head_builder_twelve

FIRST LINE: ONE CHANGE OF THE HEAD IS COMMITTED BY THIS BUILDER: THE LIP'S MEND (`sculpt.carryFloor` in
`sal.json` and 15 lines of `build_head.py`, commit 6f1b3722). THE UPPER LIP IS NO LONGER MET FROM ITS BACK WHEN
IT LIFTS (0 px where B had 24 to 907 px). IT MOVES NO POINT AT REST. IT IS ON THE BRANCH, NOT ON MAIN: IT JOINS
ONLY WHEN THE MANAGER NAMES IT (M89). NOTHING THAT MOVES THE LID AT REST, `eyeScale` OR `eyeSetBackM` IS
COMMITTED. The rest eye of round two (sheet Q, eight letters; sheet S, the lower lid's rim; sheet T, the pouch
and the hood together) is scratch trees only: every letter's exact change is a patch under `trials/letters/` and a key under `trials/sheets/`. No head
is called passed.

Written 2 December 2026, Mountain Time. Branch `agent/blender-look`. This builder worked from 7:53 PM; this
part was written at 9:00 PM. The hand-overs of head_builder_eleven, ten, nine, eight, seven, six, five and four are kept whole
below this one. Every number is marked MEASURED (a command printed it on this machine), STATED (someone or some
page says so) or UNKNOWN. Nothing here says how a face reads: the lead gives the sheets to fresh reviewers. The
stills are Blender stills by `pose_stills.py --lamp-in-eyes=0`, not the game's frames.

## What is pushed, and what is not

PUSHED on `agent/blender-look` (it holds main 8f7245d7, join 32; main did not move while this builder worked):

| commit | what | moves the head? |
|---|---|---|
| 6f1b3722 | the lip's mend: `sculpt.carryFloor` (`sal.json`) and its 15 lines in `build_head.py` | yes: 12 shapes (mouthUpperUp left and right, ten visemes); 0 points at rest; no lid |
| 99eb6118 | trial tools, the tables and keys of sheets Q and R | no |
| 8c576e29 | each letter of sheet Q as a patch that builds again (`trials/letters/`), sheet S's table and key | no |
| 545c0939 | this hand-over; sheet T's table, key and patch (`letters/ea.sal.patch`); sheet Q's table and key point to sheet S and carry the late find | no |
| 26c0fe4c | sheet U's table and key, `trials/squeeze_where.py`, the row `LD` of `mixes.sh`, and this part's lines about them | no |
| 3f4c038b | sheet V's table and key, `letters/N9.sal.patch`, the word `ridesFromZ` in the trial code `trials/rides.patch` (NOT applied in the repo) | no |
| ec061085 | the merge of main 797a5d0d (kit texts only) | no |
| the commit after it | the whole run's count on the tip, in this file | no |
| 33ab942a | the merge of main f2ad87be (`kit/PROGRESS.md`, `tools/join_public.py`) | no |

NOT PUSHED, and why:
- Every letter of the rest eye (E, H, A, G, D, C of sheet Q; the rims of sheet S; A of sheet T). They move the lid at rest
  (all but D), so they wait for the manager's word (M82, M84). D (the lash line) moves no point but was not
  named in the order as a thing to commit, so it is a trial too.
- The trial code `trials/rides.patch` is in the repo as a patch and is NOT applied to `sculpt.py` or
  `build_head.py`. Letters E, H, A and C and the rims need it.
- The pictures. They are in `out/work/h12/send/` on this machine and went to the lead with heartbeats 2 and 3:
  `rest_eye_sheet_Q`, `four_faces_sheet_Q` (and `.eyes`), `lip_pair_sheet_R` (and `.eyes`), `rest_eye_sheet_S`,
  `rest_eye_sheet_T`, `four_faces_sheet_T` (and `.eyes`), `look_down_sheet_U` (and `.eyes`),
  `look_down_sheet_V` and `four_faces_sheet_V` (and `.eyes`), each as `.jpg`
  (1568 wide) and `.png`. Sheet T went with heartbeat 4, sheets U and V with the hand-over message.
- No test of this builder's guards the lip's mend. `tests/look.clay.test.ts` is unchanged.

The head on the tip (MEASURED, the one command, 153 s alone): film sha256
`38c70f56f375143e18b641f946504184955a5af57a5efa3d951e511ad1781cb2`, rough
`86cabb8eae29f82bde3614168260995c9ec51dafcb55a5e91747fe137f8e715b`; 17,777 and 7,902 points; the gate 3 files,
14 of 14; `npx tsc --noEmit` exit 0. Before the mend (96483569): film `489d6fe3...`, rough `0319deb6...`, the
eleventh's bytes again (MEASURED twice: the one command at the start, and `tb.sh` with
`'sculpt/carryFloor/shapes=[]'` after the mend).

## THE THIRTEENTH BUILDER'S FIRST JOBS (in this order)

1. ASK THE LEAD FOR THE MANAGER'S WORD on the rest eye and for what the fresh reviewer said of sheet Q by
   letter. Two letters are ready for it, each with its four faces beside F1's two panels: E of sheet Q (the
   pouch that goes with the skin, tag N3; `four_faces_sheet_Q`) and A of sheet T (that pouch with the crease
   and the hood, tag ea; `four_faces_sheet_T`). A of sheet T is the letter the lead's ruling on r36 asks for
   (the pouch and the hood together, without the rolled lower lid). Nothing of the rest eye is committed
   before the manager's word. If one is named: `git apply pipeline/blender/look/trials/rides.patch` (the
   code), lay `trials/letters/N3.sal.patch` or `ea.sal.patch` on `sal.json`, run the one command, the gate,
   `npx tsc --noEmit`, and commit the code and the file as ONE commit that says it moves the rest pose. With
   the lip's mend in, the bytes will not be the key's (the keys' are without the mend): state the new sha256.
2. A WORSE NUMBER OF THE POUCH FOUND LATE (8:58 PM): with the pouch (E of sheet Q, A of sheet T) the least
   squeeze of eyeLookDown alone falls from 0.090 to 0.013, and mouthUpperUp's stretch p99 alone rises (right
   1.657 to 1.696). WHERE (MEASURED, `trials/squeeze_where.py`, sheet U): two triangles side by side on the
   upper lid by its edge, at the outer third, 0.61 and 0.53 mm2, which the look carries down 8.9 and 8.2 mm.
   Triangles under 0.09: 1 (0.20 mm2) on B, 4 (1.39 mm2) with the pouch (sheet U).
   A TRIAL THAT TAKES THOSE TWO TRIANGLES AWAY (9:03 to 9:10 PM, sheet V, tag N9, `letters/N9.sal.patch`):
   one more word on the pouch's push, `"ridesFromZ": [-0.005, -0.001, 0.0]`, so that over the eye's opening
   the pouch does not ride with the skin. MEASURED on N9, worse first against B: least squeeze of eyeLookDown
   0.048 (B 0.090; it is now a triangle of 0.06 mm2 at the inner corner, B 0.151 there); the smile's folds
   over 90 degrees 14 (B 12); face C's folds over 60 degrees 112 (B 110); folds at rest 275 / 87 / 28 (B 243 /
   77 / 22, as E). Better than E: triangles under 0.09 are 2 of 0.08 mm2 (E 4 of 1.39); the blink's least 0.040
   (B 0.028); the smile's stretch p99 2.219 (E 2.268, B 2.697); face C 2.635 (E 2.691). The same as E: the
   pouch 9.3 mm, the four gaps, the pupil. My STATED cause of 9:02 PM (the 0.2 not riding) was WRONG: a ride of
   1.0 over the opening was tried (N4, N5) and is worse (0.015, six triangles of 3.52 mm2). NOT MEASURED on N9:
   the gate, the through table, mouthUpperUp alone, the cigar reads, the hood on top, the lip's mend with it.
   NOT PICKED by me: N9 is a trial like E. Sheets `look_down_sheet_V` and `four_faces_sheet_V` (A = N9, B = B)
   went with the hand-over message beside sheet U. Next: the gate and the through table on N9; then N9 with
   the hood (`ea.sal.patch` plus the word); then a sheet for a fresh reviewer, letters only.
3. THE RIM OF THE LOWER LID (sheet S) is two trials on B. NOT MEASURED: the rim on top of the pouch, the gate
   and the through table on a rim head. The ridge made the strip under the opening lighter and drew no line
   under itself (table below).
4. THE LIP: why share 0.55 put one upper-tooth point into the build's through table (mouthUpperUpLeft at 1,
   9.93 mm from the nearest soft face) is UNKNOWN; 0.5, 0.6, 0.65 and 0.8 put none. The committed share is 0.6.
   The cigar's side of the lip got a little worse in three mixes and better in two (table below): build
   nothing for it before the lead says so (the faces' owner has that place). No test guards the mend: a count
   of `lip_back.py` needs Blender, so it is not a vitest test; a test on `record.json`'s `carry_floor` would
   only say that the code ran.
5. THE IRIS: letter G of sheet Q made the iris 18 degrees (25 before). `config/look.json` holds its own
   `irisRadians 0.38` (not this folder's). UNKNOWN whether the game's look draws the head file's iris or its
   own. Ask the lead before building on G's iris.

## Worse first (all MEASURED; his left eye, file mm, unless said)

| what | where | before | after |
|---|---|---|---|
| THE LIP'S MEND (COMMITTED, 6f1b3722): stretch p99 of a shape alone | viseme_TH / viseme_E | 1.681 / 2.065 | 1.683 / 2.070 |
| the mend: least squeeze of a shape alone | viseme_aa | 0.213 | 0.212 |
| the mend: pixels where the skin stands 0.5 mm or less behind the cigar, player's eye | clench 1, jawOpen 0.2, mouthUpperUp 0.3 | 75 px | 80 px |
| the mend: the same | clench 1, mouthUpperUp 1 | 15 px | 25 px |
| the mend: the same | the laugh's biggest pulse (mouthUpperUp 0.51) | 49 px | 52 px |
| the mend: the same (BETTER) | clench 1, jawOpen 0.1, mouthUpperUp 0.5 / viseme_FF | 48 / 75 px | 32 / 68 px |
| the mend: shapes changed | | - | 12: mouthUpperUp left / right by at most 2.22 / 2.35 mm; visemes FF 1.23, SS 1.06, DD 0.88, TH, CH, E, I 0.70, aa 0.53, nn 0.42, kk 0.35 mm |
| the mend: points moved at rest | of 17,069 skin points | - | 0 |
| the mend: the lip met from its back, player's eye / front | mouthUpperUp 0.2 with the laugh's other weights | 24 / 11 px | 0 / 0 px |
| the mend: the same | 0.3 | 127 / 132 px | 0 / 0 px |
| the mend: the same | 0.51, the laugh's biggest pulse | 445 / 311 px | 0 / 0 px |
| the mend: the same | 0.6 / 0.8 / 1.0 | 585 / 252, 907 / 130, 798 / 4 px | 0 / 0 px each |
| the mend: the same | the smile (row X) | 5 / 0 px | 5 / 0 px (not changed) |
| the mend: stretch p99 / least squeeze of the shape alone | mouthUpperUpLeft | 1.691 / 0.078 | 1.665 / 0.195 |
| what follows is on trials, none committed: | | B (T1 with m3) | the trial |
| C of sheet Q (all five steps): folds over 40 / 60 / 90 degrees in the cheek's box | rest | 243 / 77 / 22 | 340 / 134 / 46 |
| C: the same | the smile / face C | 305 / 89 / 12, 358 / 110 / 31 | 357 / 123 / 28, 394 / 131 / 44 |
| H (the pouch and the bag closed all round): folds | rest / the smile | 243 / 77 / 22, 305 / 89 / 12 | 316 / 129 / 50, 340 / 125 / 28 |
| E (the pouch, tag N3; FOUND LATE): least squeeze of a shape alone | eyeLookDownLeft and Right | 0.090 | 0.013 |
| E: stretch p99 of a shape alone | mouthUpperUpRight / Left | 1.657 / 1.691 | 1.696 / 1.706 |
| E (the pouch, tag N3): folds | rest | 243 / 77 / 22 | 275 / 87 / 28 |
| E: the lids' gap, player's eye | rest / the smile | 10.9 / 6.2 | 10.8 / 6.1 |
| E: stretch p99 of a shape alone | eyeBlinkLeft / eyeLookDownLeft | 3.22 / 3.02 | 3.30 / 3.09 |
| E (BETTER): stretch p99 and folds | the smile | 2.697; 305 / 89 / 12 | 2.268; 293 / 86 / 12 |
| E (BETTER): the same | face C | 2.819; 358 / 110 / 31 | 2.691; 316 / 108 / 28 |
| E: the pouch in front of the lid's edge | rest | 4.3 mm | 9.3 mm |
| G (the inner corner and the iris): folds over 40 | rest / the smile / face C | 243 / 305 / 358 | 264 / 319 / 391 |
| G: stretch p99 of a shape alone | eyeLookUpLeft / eyeBlinkLeft | 1.37 / 3.22 | 1.68 / 3.38 |
| G: white under the iris, the pupil's column | rest, front / player's eye | 0 / 0 px | 4 / 6 px |
| G: the inner corner's box, darkest light; px under 90 (E of sheet O: 56; 20 px) | rest, front | 99; 0 px | 106; 0 px |
| A (the crease over the lid): eyeWide alone, its farthest move; least squeeze of browInnerUp | | 6.1 mm; 0.631 | 4.9 mm; 0.533 |
| A: the crease over the lid | rest, front / player's eye | 0.0 / 0.2 mm | 2.2 / 1.8 mm |
| D (the lash line): the inner corner's box, darkest light; px under 90 (the line's inner end is drawn into the corner) | rest, front | 99; 0 px | 57; 25 px |
| A of sheet T (the pouch with the crease and hood, tag ea): least squeeze of a shape alone | eyeLookDown / eyeLookUpLeft / eyeWideLeft / browInnerUp | 0.090 / 0.437 / 0.459 / 0.631 | 0.013 / 0.319 / 0.372 / 0.533 |
| A of sheet T: folds | rest | 243 / 77 / 22 | 289 / 89 / 28 |
| A of sheet T: the rough head's points | | 7,902 | 7,903 |
| A of sheet T (BETTER): stretch p99 and folds | the smile | 2.697; 305 / 89 / 12 | 2.271; 303 / 84 / 12 |
| A of sheet T (BETTER): the same | face C | 2.819; 358 / 110 / 31 | 2.691; 326 / 103 / 28 |
| A of sheet T: the pouch; the crease over the lid (front) | rest | 4.3 mm; 0.0 mm | 9.3 mm; 2.2 mm |
| A of sheet T: the lids' gap, player's eye | rest / smile / face C / scowl | 10.9 / 6.2 / 8.2 / 7.0 | 11.1 / 6.2 / 8.7 / 7.5 |
| the rims of sheet S (thin / thicker): folds | rest | 243 / 77 / 22 | 249 / 81 / 22, 259 / 83 / 20 |
| the rims: stretch p99 | the smile / face C | 2.697 / 2.819 | 2.725 / 2.848 (both) |
| the rims: the pouch | rest | 4.3 mm | 3.9, 3.7 mm |
| the rims: the rough head's points | | 7,902 | 7,900, 7,903 |
| s1 (`eyeScale` 1.45 to 1.3, not on a sheet): the lids' gap, player's eye | rest / smile / face C / scowl | 10.9 / 6.2 / 8.2 / 7.0 | 9.5 / 5.2 / 7.0 / 5.9 |
| s2 (`eyeSetBackM` 0.004 to 0.002, not on a sheet): folds | rest | 243 / 77 / 22 | 253 / 79 / 23 |

The whole tables: `trials/sheets/rest_eye_sheet_Q.table.md`, `lip_pair_sheet_R.table.md`,
`rest_eye_sheet_S.table.md`, `rest_eye_sheet_T.table.md`, `look_down_sheet_U.table.md`, `look_down_sheet_V.table.md`. The gate passed on each of sheet Q's eight heads and
on the lip's head (NOT run on the heads of sheets S and T); the blink is shut on every letter; the build's
through table counts the same points on B and on every letter of sheets Q and T.

## What was found (MEASURED unless said)

- WHY THE ELEVENTH'S POUCH (D of sheet O) COST THE SMILE: a late push of the sculpt is a part of space. A shape
  that lifts the cheek carries points up the pouch's slope (2.47 mm a mm on D, 1.49 on B). D added 5.79 mm to
  cheekSquint's built move. With `"rides"` a late push is read at the point's rest place, so it goes with the
  skin. E rides 0.8, is deeper front to back, and pushes cheekSquint and mouthSmile 4 mm back there.
- WHY THE LIP WAS MET FROM ITS BACK: between the nose and the lip the template's skin is about 10 mm tall and
  the sculpt makes it 3.4 mm tall. The template lifts those points 5.2 to 8.2 mm; carried through the squeezed
  band they came out with as little as 1.5 mm, while the lip's edge under them kept 6 to 7.5 mm.
  `sculpt.carryFloor` makes the lift in the band no less than 0.6 of the template's own. By share (player's
  eye, mouthUpperUp 0.2 / 0.3 / 0.51 / 0.6): 0.5 gives 0 / 0 / 1 / 45 px; 0.55 to 0.8 give 0.
- THE DARK INNER END of sheet O's E was a gap: the corner stood 1.49 mm off the ball. G's corner stands 0.53 mm
  off it and reads no pixel under 90.
- NEITHER `eyeScale` 1.3 NOR `eyeSetBackM` 0.002 alone gives white under the iris (0 px both).
- THE RIM OF THE LOWER LID: a "crease" of `sculpt/lateOps` with a depth under 0 is a ridge. Along the lower
  lid's edge (two strengths, sheet S) it makes the first 5 px of skin under the opening 1 to 15 steps lighter
  and draws no darker line under itself; it costs folds and 0.03 of stretch p99.
- THE POUCH AND THE HOOD TOGETHER (A of sheet T) keeps the pouch's numbers in the smile and in face C (stretch
  p99 2.271 and 2.691, under B's) and the crease's 2.2 mm; it has the worse numbers of both (the squeezes in
  the table above; folds at rest 289 / 89 / 28).

## Every command and its minutes (MEASURED here unless said; 4 cores)

| command | what for | time |
|---|---|---|
| `git clone`, `npm ci`, `bash pipeline/blender/look/fetch_templates.sh` | set-up | not timed apart: the clone began at 7:53 PM and the first one command had ended, with its sha256 read, before 7:59 PM |
| `bash pipeline/blender/look/rebuild_all.sh --only=ict_facekit` | THE ONE COMMAND: both heads, the record, the stills, the checks | 153 s alone; 263 s the first time (downloads and trial builds beside it) |
| `sha256sum out/work/look/ict_facekit/sal-head.film.glb out/work/look/ict_facekit/sal-head.rough.glb` | the two sha256 | under 1 s |
| `npx vitest run tests/faces.head.test.ts tests/look.winding.test.ts tests/look.clay.test.ts` | THE GATE: 3 files, 14 tests | 1.1 to 1.7 s |
| `npx tsc --noEmit` | types | 1.8 s |
| `STILLS=none bash pipeline/blender/look/trials/tb.sh <tag> [BASE=<json>] 'path=json' ...` | one trial head in a scratch tree | 19 to 26 s |
| `bash pipeline/blender/look/trials/letters/build.sh [OLDLIP=1] <tag> ...` | a letter of sheet Q or A of sheet T again from its patch | 20 to 24 s a letter |
| `bash pipeline/blender/look/trials/stills.sh "<rows>" <tag> ...` | stills, 860 px, both views, the lamp out of the eyes | 60 s for 4 heads of one row; 62 s for 2 heads of 2 rows; 64 s for 1 head of 4 rows |
| `bash pipeline/blender/look/trials/line.sh <tag> ...` | folds, stretch, pouch, groove, gap, pupil in one line | about 4 s a head |
| `python3 pipeline/blender/look/trials/eye_rows.py <tag,..> R,X,C,S,B` | the lids by row, both views | about 10 s for 8 heads of 5 rows |
| `python3 pipeline/blender/look/trials/rest_eye.py <tag,..>` | the rest eye as numbers | under 5 s |
| `python3 pipeline/blender/look/trials/eye_px.py out/work/h12/st <tag,..> front` | the eye of a still in pixels | under 1 s |
| `python3 pipeline/blender/look/trials/corner.py <tag,..>`, `shape_diff.py <tag> ...` | the inner corner against the ball; what a trial changes | under 1 s each |
| `python3 pipeline/blender/look/trials/squeeze_where.py <shape> <tag,..> [limit]` | where a shape's least squeeze lies | under 1 s |
| `bash pipeline/blender/look/trials/lip_counts.sh <tag> ...` | the lip met from its back, both views, 8 mixes | about 12 s a head |
| `python3 pipeline/blender/look/trials/rest_letter_sheet.py <out> <stills> <A=tag,..> R "<line>"` | a rest sheet by letter | 2 s |
| `python3 pipeline/blender/look/trials/pair_sheet.py <out> <stills> '<tag=letter,..>' '<row=label;..>' "<line>"` | two heads beside F1's two panels, and the eyes | 2 s |
| `npx vitest run` | THE WHOLE RUN, alone | 856 s (14.3 min) |

## The whole run

`npx vitest run`, once, alone on the machine (nothing else running), started 8:40:50 PM MT, exit 0 in 856 s
(vitest's own count 854.72 s). MEASURED: 177 files: 176 passed, 1 skipped, 0 failed; 1,889 tests: 1,863
passed, 26 skipped, 0 failed. The skipped file is `tests/faces.body.sal.test.ts` (8 tests). The tree was the
tip 8c576e29 (which holds main 8f7245d7, join 32, and the lip's mend) with two uncommitted edits of this
builder in `trials/sheets/rest_eye_sheet_Q.key.txt` and `.table.md` (text only). The head files under
`out/work/look/ict_facekit/` were the tip's (film 38c70f56...). The eleventh's whole run was of 466aa131,
before join 32: 157 files, 2 failed (`tests/pipeline-faces.test.ts`, `tests/sound.notebuy.test.ts`). Neither
fails here.

RUN AGAIN ON THE TIP: `npx vitest run`, once, alone (beside it only `date`, `tail` and a waiting loop), started
9:11:01 PM MT on ec061085 (the branch with main 797a5d0d merged, the tree clean): exit 0 in 890 s (vitest's own
count 888.51 s). MEASURED: 177 files: 176 passed, 1 skipped (`tests/faces.body.sal.test.ts`, 8 tests), 0
failed; 1,889 tests: 1,863 passed, 26 skipped, 0 failed. The same count as the first run. The commit after
ec061085 changes this file's text only. Log on the builder's machine: `out/work/h12/whole2.log`.
AFTER THAT RUN main moved once more (f2ad87be: `kit/PROGRESS.md` and a new `tools/join_public.py`, 2 files); it is
merged as 33ab942a. The whole run was NOT made again on that merge; after it `npx tsc --noEmit` and the gate (3
files, 14 tests) were run and passed. So the count on the very last tip is UNKNOWN by those two files.

## Traps

- `tb.sh` builds from HEAD's `sal.json`. From 6f1b3722 on a trial called B has the lip's mend in it. The B of
  sheets O to S is `STILLS=none bash pipeline/blender/look/trials/tb.sh B 'sculpt/carryFloor/shapes=[]'`
  (film 489d6fe3...). Check the sha256 before using a head as B.
- `tb.sh` copies the working tree's `.py` files: a letter that rides needs `rides.patch` applied for the build.
  `letters/build.sh` does that and takes it off again. Never commit with it applied unless the manager has
  named a letter that needs it.
- `tb.sh` writes the points' dump (`out/work/h10/<tag>.npz`) only when `STILLS` is set (`STILLS=none`).
  `line.sh`, `corner.py`, `shape_diff.py`, `rest_eye.py` and `eye_rows.py` read the dump.
- `tb.sh` leaves a link `.tools` in every scratch tree. Remove them before the whole `npx vitest run`:
  `find out/work -maxdepth 4 -name .tools -type l`, then `rm` each.
- `eye_px.py` needs the pupil in sight: it stops on a row where the lids hide it (the eyes down at full).
- `eye_px.py` reads the iris by its colour. On a head with the lash line (D, C) and once on the thicker rim it
  took in dark pixels of the lid's edge (the iris read 43 or 44 px for 38). Read its iris number with the still.
- The lower lid's line of sheet S was read off B's points by hand. If the lid at rest moves, read it again.

# Hand-over: Sal's head (pipeline/blender/look), head_builder_eleven

FIRST LINE: ONE CHANGE OF THE HEAD IS COMMITTED BY THIS BUILDER: m3 (THE CHEEK'S SQUINT CLOSES THE EYE FROM
ABOVE; `shapeOps["cheekSquint*"]` in `sal.json`, commit 77fefd0e), ON T1. IT IS ON THE BRANCH, NOT ON MAIN: IT
JOINS ONLY WHEN THE MANAGER NAMES IT (M84, M82). NOTHING THAT MOVES THE LID AT REST, `eyeScale` OR
`eyeSetBackM` IS COMMITTED. The eight trials of the rest eye (sheet O) and the blob on `mouthUpperUp*` (sheet
P) are scratch trees: their exact changes are in the keys under `trials/sheets/`. No head is called passed.

Written 2 December 2026, Mountain Time. Branch `agent/blender-look`. This builder worked from 6:22 PM to about
7:35 PM. The hand-overs of head_builder_ten, nine, eight, seven, six, five and four are kept whole below this
one. Every number is marked MEASURED (a command printed it on this machine), STATED (someone or some page says
so) or UNKNOWN. Nothing here says how a face reads: the lead gives the sheets to fresh reviewers. The stills are
Blender stills by `pose_stills.py`, not the game's frames.

## After the hand-over was sent (7:34 to 7:40 PM MT)

- MAIN MOVED: join 32 is on main as 8f7245d7 (the lead, 7:34 PM, STATED). It is merged into this branch as
  4a3e1852. MEASURED: it changes no file of `pipeline/blender/look/`, not `sal.json`, not
  `tests/look.clay.test.ts`; in `package.json` it adds other owners' script lines; in `config/showcase.json`
  it changes sound and engine keys. On 4a3e1852: `npx tsc --noEmit` exit 0; the one command exit 0, 151 s,
  film 489d6fe3..., rough 0319deb6... (the same bytes); the gate 3 files, 14 of 14. THE WHOLE `npx vitest run`
  WAS NOT MADE AGAIN ON 4a3e1852: the count under "The whole run" is of 466aa131, before join 32. What the
  whole run counts with join 32 in is UNKNOWN here.
- THE LEAD, 7:34 PM (STATED): the hand-over is received; nothing of the blob trial joins; the rest-eye
  sheet's reviewer has answered, and nothing changes on any head file before the manager has seen numbers and
  stills (M82). What the reviewer said by letter did not reach this builder: ask the lead for it first.

## THE TWELFTH BUILDER'S FIRST JOBS (in this order)

1. THE REST EYE (the manager's M82: numbers and stills beside the approved sheets BEFORE anything that moves
   the lid at rest is committed). Sheet O (`trials/sheets/rest_eye_sheet_O.*`) is with the lead; wait for
   what the fresh reviewer says by letter. r29's order stays: the lower lid's pouch and crease, then the
   hooded upper lid, then the irises' place in the opening. Every pouch letter made the folds and the stretch
   in the smile and in face C worse (table below): a pouch that does not do that is the open work.
2. THE UPPER LIP SEEN FROM ITS BACK (sheet P): the lead has sheet P and decides. If it says build on: the blob
   of the key (`lip_pair_sheet_P.key.txt`) leaves 24 px at mouthUpperUp 0.2 and 87 px at 0.3; the cause is
   written under "mouthUpperUp" below (the sculpt makes the skin between nose and lip short; the shape's lift
   shrinks there and not at the lip's edge). A mend at the cause (how a shape is carried through the sculpt
   in that band) was NOT tried.
3. THE CIGAR'S SIDE OF THE UPPER LIP (the faces' sixth owner, STATED, table below): build nothing for it
   before the lead says so. The blob of sheet P moves that place (numbers below).
4. THE GREY BLOCK IN THE EYE is settled for the stills: `pose_stills.py --lamp-in-eyes=0` (commit 93bdeaa2).
   Every sheet for a reviewer or the manager uses it, on both sides of a pair alike, and carries the line:
   "the eyes carry no point of light in these stills; the grey block of the older stills was the still's own
   lamp (1.6 m square) mirrored in the eyeball; the game draws its own point" (the lead's ruling, 6:51 PM).
   `trials/pair_sheet.py` takes that line as its fifth word. `rest_letter_sheet.py` and the older sheet tools
   do not take it yet.

## Worse first (all MEASURED; his left eye, file mm, unless said)

| what | where | before | after |
|---|---|---|---|
| m3 (COMMITTED, 77fefd0e): the look's stand-in point under the upper lid's edge | the smile, player's eye / front | +2.6 / +4.3 | +0.9 / +1.8 |
| m3: the same | face C, player's eye | +5.4 | +3.4 |
| m3: folds over 40 / 60 / 90 degrees in the cheek's box | the smile | 301 / 84 / 12 | 305 / 89 / 12 |
| m3: the same | row W | 237 / 60 / 6 | 248 / 69 / 6 |
| m3: the same | face C | 352 / 123 / 30 | 358 / 110 / 31 |
| m3: the pupil seen | row W, player's eye | 0.73 | 0.69 |
| the bake's clench at 1 (not this builder's; written into `presetsNote`, STATED by the faces' sixth owner): a patch of the cigar's side through the upper lip at 0.533 s, 2.2 to 5.7 mm from the cigar's mouth end | D1.14 | 8 px (clench 0.776), 16 px (main's file) | 82 px |
| what follows is on trials, none committed: | | T1 with m3 (letter B) | the trial |
| the four pouch letters of sheet O (D, G, A, F): folds in the smile | sheet O | 305 / 89 / 12 | 346..353 / 110..115 / 15..18 |
| the same, face C | sheet O | 358 / 110 / 31 | 383..406 / 141..147 / 33..34 |
| the same: stretch p99 in the cheek's box, the smile / face C | sheet O | 2.697 / 2.819 | 3.57..3.68 / 3.60..3.69 |
| the same: the lids' gap in the smile / face C / the scowl, player's eye | sheet O | 6.2 / 8.2 / 7.0 | 6.0 / 8.0 / 6.8 (F: 5.7 / 7.5 / 6.6) |
| the hood lower (H, F): the pupil seen, player's eye, rest / the smile / the scowl | sheet O | 0.92 / 0.73 / 0.85 | 0.89 / 0.71 / 0.82 |
| H: stretch p99, face C | sheet O | 2.819 | 3.164 |
| T4's raised lid on T1 with m3 (C): the opening goes rounder, width over gap, front / player's eye | sheet O | 2.91 / 3.07 | 2.73 / 2.82 |
| the inner corner drawn in (E): folds over 40 in face C | sheet O | 358 | 368 |
| the blob on mouthUpperUp (A of sheet P): stretch p99 of the shape alone, Left / Right | sheet P | 1.691 / 1.657 | 1.703 / 1.689 |
| the same: the least squeeze, mouthUpperUpRight | sheet P | 0.084 | 0.052 |
| the same: the count at mouthUpperUp 0.2 does not fall | sheet P | 24 px | 24 px |

## What is pushed

Branch tip when this builder began: `f16b0dc0` (the tenth's; main `7c7f3f10` is merged in; main did not move
during this builder's time), film sha256 `16c94a2b9aded27cb7c8ff1a45096a34d383e5b01c27e7ca3295fb2f2c593a30`,
rough `37c0516d8a115a9024d33bb5321a43a020f3290d94d0566aacbe6b01cbf7d696` (T1; the one command gave the same
bytes here: exit 0, 233 s with the installs).

| commit | what | film sha256 | rough sha256 | points film, rough |
|---|---|---|---|---|
| 77fefd0e (m3) | `pipeline/blender/sal/sal.json`: `shapeOps["cheekSquint*"]`: the second blob's move z +0.002 to -0.002; a third blob at [0.032, -0.013, 0.006], radius [0.02, 0.012, 0.006], move [0, 0, -0.002]; two "why" texts | 489d6fe37b74498ee1ecfa38a87d02a6673360720cfb9ad06ea56abb85b37f10 | 0319deb62f874c60343065f0c8b65e59de56d0ba51d148d00bcbfaa9bab66ada | 17,777; 7,902 |
| 98a6dbf2 | `trials/pair_sheet.py` | the same | the same | the same |
| 62c20238 | `sal.json`: the key `presetsNote` (words only; see below) | the same bytes (built twice) | the same | the same |
| 214023bd | `trials/rest_eye.py` | the same | the same | the same |
| df96b9dd | `trials/rest_letter_sheet.py`; `trials/sheets/`: `pair_sheet_N`, `rest_eye_sheet_O`, `eye_lamp` (tables and keys) | the same | the same | the same |
| 2696308d | `build_head.py`, 4 lines: mpfb2 builds again (below) | the same bytes (the one command after it) | the same | the same |
| e802d8dc | `trials/lip_back.py` | the same | the same | the same |
| 93bdeaa2 | `pose_stills.py`: the flag `--lamp-in-eyes=0`; README; `eye_lamp.table.md` | the same | the same | the same |
| 466aa131 | `trials/sheets/lip_pair_sheet_P` (table, key); `pair_sheet.py`'s line under the sheet | the same | the same | the same |
| the commit that holds this file | this file and the folder's README lines for the new tools | the same | the same | the same |

MEASURED on the branch's head (489d6fe3...): the gate 3 files, 14 of 14 tests
(`FACES_HEAD_DIR=out/work/look/ict_facekit npx vitest run tests/faces.head.test.ts tests/look.winding.test.ts tests/look.clay.test.ts`);
`npx tsc --noEmit` exit 0; `npm run faces -- check` after m3 and after `presetsNote`: no FAIL, 2 NOT RUN (no
head named for Vince or Donnie). No test's expectation moved; `tests/look.clay.test.ts` was not edited; no
npm script was added. `git status --short references/approved` printed nothing before every commit.

## Step 2: m3 (COMMITTED on the branch; sheet N, with the lead since 6:35 PM)

T1 to T1 with m3 (MEASURED). The lids' gap, player's eye / front: rest 10.9 / 11.3 on both; the smile 3.7 / 4.7
to 6.2 / 6.2; face C 6.0 / 6.9 to 8.2 / 8.8; the scowl 7.0 / 7.4 on both; the blink 0.0 on both. The pupil
seen, the smile: 0.59 / 0.48 to 0.73 / 0.89; its lower half 0.25 / 0.00 to 1.00 / 1.00; face C 0.53 / 0.40 to
1.00 / 0.99. Faces of the pupil hidden by the skin, of 72 (his left / his right): the smile, player's eye 13 /
14 to 5 / 4, front 24 / 24 to 0 / 0; face C 17 / 16 and 30 / 30 to 0; the preset "open laugh" 10 / 4 and 16 /
13 to 0. Shapes changed: cheekSquintLeft and Right only (film 1,458 points each, the largest move 7.95 mm;
rough 646 and 650); the rest pose: 0 points. A DIFFERENCE from the tenth's file: it gives 1,459 / 639 points
for m3; that was counted on the older rest. What got worse is in the table on top.
Records: `trials/sheets/pair_sheet_N.table.md` and `.key.txt`.

## Step 3: the line beside the preset "open laugh"

`sal.json` has a new key `presetsNote`, right after `presets` (the way `speechJawShareNote` stands beside its
number). It cannot stand inside `presets`: `build_head.py` and `src/faces/rest.ts` read every key there as a
face. It says: the preset keeps `sal_cigarClench` 0.7 (M89); the bake holds 1 "while the cigar is in his
mouth"; kit/14 line 40 is quoted whole beside it ("He takes it out for his biggest laughs and his longest
speeches": the kit holds, the lead's word of 6:29 PM) and line 128; the faces' CONTRACT section 6 numbers
(STATED); and what the bake's 1 costs, in the sixth owner's numbers (STATED: 82 px at 0.533 s against 8 px at
0.776 and 16 px with main's file; the cigar has no ring of points between 2 and 47 mm from its mouth end, so
the points' count cannot see it). MEASURED: the one command before and after the words: the same two sha256.

## Step 4: the grey block in the eye (numbers; then the flag)

MEASURED (record: `trials/sheets/eye_lamp.table.md`). The block is the still's one area lamp ("key", 1.6 m
square, 50 W, at (-0.9, -1.7, 0.8), about 2.1 m away) mirrored in the eyeball (roughness 0.03). Front still,
860 px: 17 x 7 px = 7.9 x 3.3 mm, 116 / 103 px (his right / his left eye), 3.8 / 4.8 mm to the picture's left
of the pupil's middle, grey level 134 mean and 162 most, 0 px at 250 or over. Player's eye: 88 / 66 px. The
lamp moved to x +0.9: the block stands on the right. The lamp out of the mirror: no block. The lamp 0.2 m or
0.05 m wide: no block (the point falls under the upper lid). Roughness 0.1: the block stays (118 / 105 px).
THE LEAD'S RULING (6:51 PM, a Builder's decision): the tool's own still does not change; one flag, off by
default, takes the lamp out of the eyeballs' mirror and adds nothing. BUILT: `--lamp-in-eyes=0`, commit
93bdeaa2. MEASURED on the rest face, 860 px: without the flag 0 pixels differ from the still made before the
flag was written (front and player's eye); with it, outside the eyes' boxes 1,639 (front) and 1,683 (player's
eye) of 728,800 pixels differ, by 1 grey level at the most; the block is 0 px. A trial with a small lamp near
the camera in the eyeballs' mirror (a point of light 17 / 18 px) was NOT kept: the ruling says no still shows
a point made to look like the game's. What the game's own frame shows at the same eye: UNKNOWN from the files
of this branch (the look's key `eyesFromBulb` is on `agent/world`).

## Step 5: the rest eye toward F1's rest panel (TRIALS ONLY; sheet O, with the lead since 6:49 PM)

Eight scratch builds on T1 with m3; the key (`trials/sheets/rest_eye_sheet_O.key.txt`) holds each change as
a `tb.sh` path and both sha256; the table (`rest_eye_sheet_O.table.md`) holds every number. Letters: B = T1
with m3; D = the pouch fuller; G = D and a deeper groove; A = D and a rolled lower lid; H = the hood lower;
F = A and H; C = T4's raised lid (restMix eyeWide 0.25); E = the inner corner drawn 4 mm toward the nose.
MEASURED, as measures only: the pouch stands 4.3 mm in front of the line from the lid's edge to the groove on
B, 9.3 on D, 9.8 on G, 10.9 on A and F. The skin 10 mm over the upper lid's edge stands +5.0 mm in front of
the edge on B, +8.5 on H, +8.7 on F; only C has a step back over the edge (1.3 mm). The iris's middle stands
2.6 mm toward the nose from the opening's middle on B and 0.9 mm on E (E's opening is 36.5 mm wide against
33.0). restMix eyeLookOut 0.1 (off the sheet) made it 2.9: the lids move, the ball does not turn in the file.
On every letter: the gate 14 of 14; the blink's gap 0.0; the rest pose moves (1,214 to 3,015 of 17,777
points). NOT RUN on the trials: faces check, the rough tier's reads, the cigar's reads. UNKNOWN: fault 18 (the
dark tick beside the nose) on G. A CAUTION: "1 to N" in my table is read on the mesh and is not r29's ruler
(pixels of a still: built 1 to 2.3, F1's rest panel 1 to 3.1 to 3.3); what F1 reads on mine is UNKNOWN.

## Step 6: mpfb2 (MENDED, commit 2696308d; the ict_facekit head's bytes did not move)

MEASURED. The cause: `viseme_sil`'s mix is empty (`speech_from_units.json` line 14), so the build moves ONE
point by 0.1 mm to keep the name in the file (the point `mouthClose` moves most). On mpfb2's film form (19,148
points) that is point 491 at z -85.6 mm, inside the groove under the lower lip with weight 1;
`even_under_the_lip` gave it the move of the skin round it, which is nothing (1 point moving before the step,
0 after), and the build stopped with "FAIL: shape viseme_sil moves nothing". On ict_facekit the point lies
outside the groove's reach and the step leaves it. Since commit 7e3f4f23 (`git bisect` over the folder in a work tree:
6 builds, 41 s; its parent f1d35fca gets past the line). The mend: a shape that the step would leave moving
nothing keeps what it had. After it: the one command exit 0 with the same two sha256; mpfb2 with
`--through --export` exit 0, 17 s (film 0ed2e9e9..., rough e87e8e78...); `rebuild_all.sh` WITHOUT `--only`
(both templates, checks, sheets): exit 0, 367 s. The seventh open point of the tenth's file (below) is closed
by this.

## mouthUpperUp: the upper lip seen from its back (the lead's order of 6:37 and 7:01 PM; sheet P)

Tool: `trials/lip_back.py` (pixels where a line from the player's eye meets a face of the skin from its BACK
first, 0.23 mm a pixel; 6 s for 12 mixes). The laugh's other weights are the faces' sixth owner's for D1.14 at
0.2 s: mouthSmile 0.847, jawOpen 0.714, cheekSquint 0.988, sal_cigarClench 1, mouthFrown 0.063,
mouthShrugLower 0.09. All MEASURED on T1 with m3 (T1 reads the same: m3 moves no point there).

| mouthUpperUp, both sides | 0 | 0.1 | 0.2 | 0.3 | 0.4 | 0.45 | 0.51 | 0.6 |
|---|---|---|---|---|---|---|---|---|
| my count, px | 0 | 6 | 24 | 127 | 291 | 368 | 445 | 585 |
| the sixth owner's count on T1, px (STATED) | | 5 | 18 | 117 | 271 | 365 | 437 | |

- A DIFFERENCE from the sixth owner's words ("the shape does it by itself past about 0.2"): mouthUpperUp ALONE
  at 0.2: 0 px; at 0.51: 4 px; at 1: 695 px. mouthSmile alone at 0.847 and at 1: 0 px. mouthSmile 0.847 with
  mouthUpperUp 0.51 and nothing else: 489 px. cheekSquint with mouthUpperUp: 14. jawOpen with it: 0. Without
  the clench: 461. It is the SUM of mouthUpperUp and mouthSmile.
- Why (the middle column of the upper lip): both shapes lift the lip's lower edge far more than the skin 3 mm
  above it. mouthUpperUp, both sides at 1: the row at z -58.3 rises 6.0 mm, the row at z -55.4 rises 1.5 mm;
  mouthSmile: 3.7 and 1.7. The rows are 2.9 mm apart at rest; at 0.51 and 0.847 they close by 4.0 mm and the
  strip between them turns upside down (a sum from those lifts).
- Where it comes from: the template's own mouthUpperUpLeft lifts every row of that column by 3.2 to 4.05 mm,
  evenly. After the sculpt the same rows lift 0.69 to 3.73 mm: the sculpt makes the skin between the nose's
  base and the lip's red 2.8 mm tall where the common frame has 8 mm, and the shape's lift shrinks with it
  there but not at the lip's edge.
- THE TRIAL (the lead's YES of 7:01 PM; letter A of sheet P; scratch tree `u1`; NOT in `sal.json`):
  `"mouthUpperUp*": [{"op": "blob", "at": [0.00306, -0.034, -0.0612], "radius": [0.0086, 0.006, 0.0047], "move": [0, 0, 0.006]}]`
  (sal.json's own frame; on the built head up to 1.98 mm a side, 9 mm to the side of the middle). The count,
  B to A: 0.2: 24 to 24; 0.3: 127 to 87; 0.51: 445 to 32; 0.6: 585 to 44; mouthUpperUp alone at 1: 695 to 0;
  both shapes at 1: 145 to 0. The rest pose: 0 points; the rest stills: 0 pixels differ. 12 of 68 shapes
  change (the two and ten speech shapes: FF 0.81 mm, SS 0.69, DD 0.58, TH, CH, E, I 0.46, aa 0.35, nn 0.28, kk
  0.23). The records of the teeth step, the cigar's collar, the groove, the through table, the mouth checks and
  the stretch of the mixes are the same on A and B. The gate with A: 14 of 14. What got worse is on top. I
  BUILT TWO, not the one the lead allowed: the second (`u2`, twice the move) counted 0 / 0 / 0 / 1 px but lifts
  the skin above the lip (9.1 mm) past the lip's own edge (8.0 mm); it is not offered.
- `lip_back.py --push=...` tries a blob in memory, in the BUILT head's frame; it told me 63 px at 0.51 for a
  blob of 129 points. The whole build gave 32 px and 1,033 points: the two frames differ (the common frame is
  about 2.1 times taller there). Trust the build, not the push.
- NOT RUN on A: faces check, the rough tier's reads, the cigar's point counts. UNKNOWN: how it reads in motion.

### The cigar's side of the upper lip (the faces' sixth owner, 6:57 PM MT, STATED; told through the lead)

MEASURED by it on T1 43088b4b, by lines cast from the player's eye: with the clench at 1, jawOpen under about
0.25 and mouthUpperUp about 0.3 or more, the upper lip's skin stands 0.5 mm or less behind the cigar's top over
the cigar's first 6 mm from its mouth end.

| row and time | skin behind the cigar's top, mm | middle | pixels |
|---|---|---|---|
| D1.r03 at 0.517 s | 0.09 to 0.47 | 0.25 | 95 |
| D1.14 at 0.533 s | 0.06 to 0.31 | 0.20 | 54 |
| before the clench bake | 0.76 to 5.27 | | 5 and 11 |

Its pick is a mend on the head: the lip there 0.5 mm further out, or the cigar's ride 0.5 mm lower, under those
three weights. NOTHING IS BUILT FOR IT. MEASURED by me: the blob of sheet P moves that place: of the 54 skin
points within 3 mm of the cigar's first 6 mm (clench on) all 54 change, mouthUpperUpLeft by up to 1.84 mm at 1
(1.05 forward, 1.14 up, 0.99 to his left), mouthUpperUpRight by up to 0.52 mm (0.51 back). Those are the
largest moves of single points at weight 1; what the place moves at 0.3 a side was not counted on its own. Also from the sixth owner (STATED, `sheet21T`, D1.14 on T1): the step in
the upper lip's edge over the teeth, px, with mouthUpperUp 0.1 / 0.2 / 0.3 / 0.4 / 0.51: 3 / 4 / 4 / 6 / 7; I
did not measure the step. Its whole table is kept as `trials/sheets/faces_sixth_sheet21T.table.md` (STATED).

## Every command and its minutes (MEASURED on this machine: 4 cores, no graphics card)

| command | time |
|---|---|
| the one command: `bash pipeline/blender/look/rebuild_all.sh --only=ict_facekit` | 233 s (the first, with the installs); 270 to 278 s with trials or stills beside; 150 s alone (the last, at 7:10 PM on the branch's head: exit 0, the same two sha256 as the table above) |
| `bash pipeline/blender/look/rebuild_all.sh` (both templates, checks, sheets) | 367 s, other jobs beside |
| a trial build: `bash pipeline/blender/look/trials/tb.sh <tag> 'path=json' ...` (head to `out/work/h10/<tag>/`) | 19 to 21 s |
| mpfb2 alone: `.tools/blender/blender --background --factory-startup --python pipeline/blender/look/build_head.py -- config/showcase.json Sal mpfb2 <out> --through --export` | 17 s |
| stills: `pose_stills.py -- <glb> <out> <tag>:<mix> --views=player,front --height=0.40 --size=860 [--lamp-in-eyes=0]` | about 15 s a still alone; 68 s for two commands of 2 stills side by side |
| `python3 pipeline/blender/look/trials/rest_eye.py <tags> [row]` (the rest eye as numbers) | under 5 s |
| `python3 pipeline/blender/look/trials/eye_rows.py <tags> <rows>`; `bash pipeline/blender/look/trials/rd.sh <tag>` | under 5 s each |
| `.tools/blender/blender --background --factory-startup --python pipeline/blender/look/trials/lip_back.py -- <glb> <tag>:<mix> ...` | 6 s for 12 mixes |
| `python3 pipeline/blender/look/trials/pair_sheet.py <out base> <stills folder> <tag=letter,...> <row=label;...> [<line under the sheet>]` | 2 s |
| `python3 pipeline/blender/look/trials/rest_letter_sheet.py` (sheet O; the command is in the file's head) | 2 s |
| the gate (3 files, 14 tests) | 1 to 2 s |
| `npx tsc --noEmit` | about 20 s |
| `git bisect` over the folder for mpfb2 (in a work tree, 6 builds) | 41 s |
| the whole `npx vitest run`, alone | 713 s |

BEFORE THE WHOLE RUN: `tb.sh` makes a link `.tools` in every scratch tree (`out/work/h10/trees/<tag>/.tools`).
Remove those links first (`find out/work -maxdepth 4 -name .tools -type l`, then `rm` each): the tenth's whole
run had 8 page tests time out with them there; mine, with the 12 links removed, had no timeout (MEASURED; one run,
so it fits the tenth's guess and is not proof).

## The whole run

`npx vitest run`, once, alone (no Blender job, no still, no build beside it; I only read its log after),
on 466aa131 (main 7c7f3f10 merged in) with one text file changed and not yet committed
(`trials/README.md`), started 7:12:57 PM, ended 7:24:50 PM, 713 s, exit 1 (MEASURED):
**157 files: 154 passed, 2 failed, 1 skipped; 1,688 tests: 1,662 passed, 2 failed, 24 skipped.**

The two that fail are the two known ones, neither in this builder's files:

- `tests/pipeline-faces.test.ts`: "row_moods.json is what the script's how and to give today, and names only
  moods of the table" (the file has C6.21 amused 0.9, the script gives 0.6 today).
- `tests/sound.notebuy.test.ts`: "the laugh's string is the script's, and the two rows are in the scene's
  order" (the laugh's string differs from the script's).

The skipped file is `tests/faces.body.sal.test.ts` (8 tests; no body named). The count is the ninth's count
(703 s there) again; the tenth's 8 timeouts did not come back. Right before it, at 7:10 PM, the one command on
the same tree: exit 0, 150 s, film 489d6fe3..., rough 0319deb6... (the table's bytes). The commit that holds
this file changes two text files only; the whole run was not made again after it.

## What I read

In full: AGENTS.md; kit/14-FACES.md; kit/04-LOOK.md; kit/addenda/README.md; kit/shared/quality-bar.md; the
tenth's part of this file; `trials/candidates.md` and `.sh`; the trials' README, `tb.sh`, `st.sh`, `rd.sh`,
`reads.sh`, `mixes.sh`, `setop.py`; `pose_stills.py`; r29's second read and its key; r33's key; the faces'
CONTRACT.md section 6 (on `agent/faces`, read only); the sixth owner's `sheet21T.head.md` and its table. In
part: addendum 009; the folder's README.md; r33's second read (the eyes); the older parts of this file;
`rebuild_all.sh`; `build_head.py` (the shapes, the speech sets, `even_under_the_lip`, the stills); `sculpt.py`
(`displace`). NOT read: RESULTS.md.

## Open points

1. Sheets N, O and P are with the lead; no reviewer's read of any of them has reached this builder.
2. m3 is on the branch and not on main. With it the stand-in point comes nearer the upper lid's edge in the
   smile (+2.6 to +0.9 mm) and the folds rise a little (top table). If the manager does not name it, the
   revert is commit 77fefd0e alone.
3. The game's own point of light in the eye: UNKNOWN here; no still of this folder shows it.
4. `tests/look.clay.test.ts` holds nothing about the flag or about mpfb2; no test was added (a test that
   builds mpfb2 would add 17 s and Blender to the test run: the lead's to rule).
5. The faces check was run after m3 and after `presetsNote`, not after the later commits (they move no byte
   of the head).
6. Disk: 14 GB free at 7:12 PM.

---

# Hand-over: Sal's head (pipeline/blender/look), head_builder_ten

FIRST LINE: ONE CHANGE OF THE HEAD IS COMMITTED: T1, THE LIDS' BLINK WEIGHT AT REST 0.2 TO 0 (the manager's M84,
5:00 PM; a commit of its own). NOTHING ELSE OF THE HEAD IS COMMITTED: not K2, not n1, m2, m3, not any road for
the bag, not T4, no laugh mix, no teeth. Each of those is a scratch-tree build with its sheet, table and key; its
exact change and both sha256 are in `pipeline/blender/look/trials/candidates.md`, and
`bash pipeline/blender/look/trials/candidates.sh <tag>` builds it again. THE NEXT WORK IS BUILT ON T1 (M84): the
bag, the thick lid under its fold and the lower lid's rim, numbers and a sheet first; T4's raised lid is weighed
again on T1. The cornea shell is not built. eyeScale and eyeSetBackM are not touched.

Written 2 December 2026, Mountain Time. Branch `agent/blender-look`. This builder worked from 3:45 PM to about
5:30 PM. The hand-overs of head_builder_nine, eight, seven, six, five and four are kept whole below this one.
Every number is marked MEASURED (a command printed it), STATED (someone or some page says so) or UNKNOWN.
Nothing here says how a face reads: the lead gives the sheets to fresh reviewers. The stills are Blender stills
by `pose_stills.py`, not the game's frames.

## Worse first (MEASURED; all on trials, none committed)

| what | where | before | after |
|---|---|---|---|
| MY OWN WRONG CLAIM (told to the lead at 5:08 PM, corrected at 5:13 PM): "T1 makes mpfb2 stop" | the second template, mpfb2 | not looked at | mpfb2 stops with "FAIL: shape viseme_sil moves nothing" (`build_head.py` line 492, 6 s) with T1, with T1 and `restMixByTemplate.mpfb2`, AND on eb597495's own `sal.json` (a copy of the tree in /tmp). T1 is not the cause; the cause is UNKNOWN. I had left `--only=ict_facekit` off the one command twice, which built mpfb2 too. A line `restMixByTemplate.mpfb2` (eyeBlink 0.2) that I had added as a mend mended nothing; the lead ruled it out at 5:13 PM and it is NOT in the commit (a first local commit with it, 3298fa93, was made again as 43088b4b before any push). mpfb2 has no built file here, before or after. `rebuild_all.sh` without `--only=ict_facekit` exits 1; the one command stays the one with `--only` |
| T1 (COMMITTED): the narrowed laugh is a slit, not shut (r27: about 3 px; the manager: no loss) | "jaw 0.75, lids narrowed" | shut | a slit |
| T1 (COMMITTED): rough file's points | | 7,900 | 7,902 |
| THE WHOLE RUN: 8 page tests timed out beside the 2 known failures (cause UNKNOWN, see "The whole run") | eb597495 | 2 failed (the ninth) | 10 failed |
| what follows is on trials, none committed: | | today (eb597495) | the trial |
| the lids narrow less in the smile (gap from the player's eye, mm; rest 9.2) | m2 (sheet I) | 2.2 | 5.3 |
| the look's stand-in point in the smile, player's eye (mm under the upper lid's edge) | m2 / m3 | seen, +1.1 | hidden, -0.1 / -0.6 |
| the lower lid's line hangs in the middle (middle less outer thirds, mm) | m2, smile | -0.5 | -1.8 |
| folds over 40 / 60 / 90 degrees in the cheek's box, the smile | m2 | 301 / 82 / 12 | 304 / 83 / 12 |
| the same | kc3 (sheet K, the only trial with a roll and a groove under the lid) | 301 / 82 / 12 | 337 / 133 / 27 |
| the same, face C | kc3 | 356 / 115 / 28 | 399 / 165 / 55 |
| the lids stop narrowing when the cheek's top is set lower (gap, player's eye, the smile) | kc1 / kc3 | 2.2 | 7.1 / 7.5 |
| folds, the smile, with the rest's bag made fuller | b2 (sheet J; REST MOVES) | 301 / 82 / 12 | 344 / 98 / 17 |
| the point hidden by the lower lid in every laugh mix with eyeSquint over 0 | sheet H's I1 to I4 | seen | hidden by 0.9 mm |

## What is pushed

Branch tip when this builder began: `eb597495` (the ninth's; main `7c7f3f10` is merged in), film sha256
`8a8b33f72827393eacb78afc350d5ee8e60432fc1a6d65c67add4f2410d6cae0`, rough
`f1c72820b8a5675d0acfadc36753a663ce135b90db3fa89d76b6538e817eb92d`, points 17,777 and 7,900.

| commit | what | film sha256 | rough sha256 | points film, rough |
|---|---|---|---|---|
| 43088b4b, PUSHED 5:15 PM (T1) | `pipeline/blender/sal/sal.json` only: `restMix` eyeBlinkLeft / Right 0.2 to 0.0 and nothing else (2 lines) | 16c94a2b9aded27cb7c8ff1a45096a34d383e5b01c27e7ca3295fb2f2c593a30 | 37c0516d8a115a9024d33bb5321a43a020f3290d94d0566aacbe6b01cbf7d696 | 17,777; 7,902 |
| the commit after 43088b4b that holds this file | `pipeline/blender/look/trials/` (the measuring tools, `candidates.md`, `candidates.sh`, the sheets' tables and keys) and this file. No head file, no preset, no test | the same | the same | the same |

MEASURED on T1's built head before the commit: the gate 3 files, 14 of 14 tests; `npm run faces -- check`: no FAIL, 2 NOT RUN (no head named for Vince or Donnie), as before, with no bake made again; `npx tsc --noEmit` exit 0. No test's expectation moved. The one command with `--only=ict_facekit` on T1: exit 0, 156 s, both sha256 as in the table (MEASURED 17:14 machine clock). The bytes were measured on both, the two numbers alone (trial tree T1) and with the mpfb2 line.

### T1 beside the reviewer and the manager

- The manager (M84, STATED): T1 is the base; today's eye was the furthest of the three from F1's rest panel; T1
  and T4 both take the lid's straight edge off the pupil; the slit in the narrowed laugh is no loss; the blink
  shuts whole on whatever is committed. IT JOINS ONLY NAMED TO HIM, with rest, the smile, the laugh and the
  scowl beside F1's two panels at full size (sheet M below).
- Reviewer r27 on sheet G (STATED; A = T1, B = T4, C = today; px of the eyes' strip, his right / his left), beside
  my numbers (MEASURED, his left eye, file mm):

| | r27: today | r27: T1 | r27: T4 | mine: today | mine: T1 | mine: T4 |
|---|---|---|---|---|---|---|
| rest, player's eye: opening's height | 23 / 23 px | 25 / 26 px | 27 / 26 px | gap 9.2 mm | 10.9 mm | UNKNOWN here (front 12.3) |
| rest, player's eye: pupil seen | 8.4 / 8.3 tenths | 9.8 / 9.9 | 9.6 / 9.9 | 0.67 | 0.92 | |
| rest, front: opening's height | 22 / 22 px | 22 / 23 px | 24 / 24 px | gap 9.4 mm | 11.3 mm | 12.3 mm |
| rest, front: pupil seen | 9.0 tenths | 10.0 / 9.9 | 9.9 / 9.9 | 0.76 | 1.00 | 1.00 |
| the upper lid cuts the pupil with a straight edge at rest and in the scowl | YES | no | no | upper edge +1.6 | +3.6 | +4.6 |
| "jaw 0.75, lids narrowed", player's eye | shut (a dark line) | a slit of 3 px | 4.5 px | | | |
| rest with eyeBlink 1 | shut | shut | shut; the closed line faint in its middle | seen ball 0.0 mm2 | 0.0 | 0.0 |
| the smile and face C: the lower lid cuts the pupil; a band; a cheek crease | in all three | in all three | in all three | lower edge +0.2 (smile) | +0.2 | +0.4 |

- FOR THE LOOK'S BUILDER (M85: the eyes' point gets one try nearer F1 after the rest eye is committed). AT REST ON
  T1 (MEASURED, `eye_rows.py`, his left eye, file mm; room mm = file mm x 1.18):

| at rest on T1 | from the player's eye | from the front |
|---|---|---|
| the lids' gap | 10.9 | 11.3 |
| the upper / lower edge over the ball's middle | -0.4 / -11.3 | +3.6 / -7.7 |
| the pupil seen / its lower half seen | 0.92 / 1.00 | 1.00 / 1.00 |
| his stand-in point (0.57 over the middle): room under the upper edge / over the lower edge | seen, +2.1 / +8.8 | seen, +3.1 / +8.3 |
| the seen ball, mm2 | 264.7 | 275.5 |

  Before T1 (today): gap 9.2 / 9.4; upper edge +1.6 from the front; pupil seen 0.67 / 0.76; the point's room
  under the upper edge +1.1 from the front. The ball (radius 22.0), its place, the nodes and the materials are
  not changed.

## What is not pushed (all in `out/work/h10/`; each sheet has `.jpg` 1568 wide, `.png`, `.table.md`, `.key.txt`)

| sheet | sent | what it shows | where it stands |
|---|---|---|---|
| F `cheek_sheet_F` | 4:15 PM | K1 (today), f1, M1's cheeks under M2's brows, g1 = K2 as proposed | r26: K2 (g1) NOT committed; f1 NOT committed (a hump, the lid's line) |
| G `rest_eye_sheet_G` (+ `_eyes`) | 4:20 PM | the lids at rest: T1 (restMix eyeBlink 0.2 to 0), T4 (T1 and eyeWide 0.25), today | r27: nearest to the rest panel T4, T1, today; none reaches it. NO COMMIT of any rest-lid row: the manager's first |
| H `laugh_sheet_H` | 4:30 PM | 12 laugh mixes on the g1 head | waits for the head under it; to be made again on the kept head |
| I `pupil_sheet_I` (+ `_eyes`) | 4:42 PM | the opening about the pupil on today's rest: m3, today, n1, m2 | not committed; replaced by sheet L |
| J `bag_sheet_J` (+ `_eyes`) | 4:42 PM | the bag: b3 (cheek's top), p1 (blob under the lid), today, b2 (rest's bag fuller), m2 | with the lead |
| K `bag_sheet_K` (+ `_eyes`) | 4:47 PM | the bag's road, a first step: kc4, m2, kc3, kc1 | no road is committed (4:50 PM) |
| L `pupil_sheet_L` (+ `_eyes`) | 5:06 PM | SHEET I AGAIN ON T1: T1 with m2, with n1, with m3, T1 alone | TAKES SHEET I'S PLACE (sheet I goes to nobody); goes to a fresh reviewer; the manager sees both the narrowing and the pupil before one is committed |
| M `join_sheet_M` | sent 5:15 PM | T1 alone: rest, the smile, face C, the scowl, from the player's eye and the front, beside F1's two panels, all 600 px | for the manager's naming of the join |

### (1) The opening about the pupil (the lead's ask of 4:31 PM). It can be had without moving a lid at rest.

MEASURED, his left eye, file mm over the ball's middle (the pupil's bottom and top are at -3.8 and +3.8), front:
- What lifts the lower edge today: rest -7.8; cheekSquint 0.9 alone -1.4; mouthSmile 1 alone -6.1; both +0.2;
  face C +0.8. cheekSquint's second blob in `sal.json` ("pushes the lower lid up", move `[0,0,+0.002]`) and its
  cheek blob both lift it.
- What lifts the upper edge: rest +1.6; cheekSquint 0.9 alone +2.9; eyeWide 0.4 alone +3.1; the brows up alone
  +2.6; face C +5.9; face C less eyeWide +4.4; less the brows +4.9; less both +3.1.
- The trials (only `shapeOps["cheekSquint*"]` changes; rest points moved 0):
  n1 = the second blob's move `[0,0,+0.002]` to `[0,0,-0.002]`;
  m2 = n1 and one more blob `{"op":"blob","at":[0.032,-0.013,0.006],"radius":[0.02,0.012,0.006],"move":[0,0,-0.001]}`;
  m3 = the same with move `[0,0,-0.002]`.

| the smile at full | today | n1 | m2 | m3 |
|---|---|---|---|---|
| upper / lower edge, front | +3.1 / +0.2 | +2.4 / -3.9 | +1.6 / -3.9 | +0.9 / -3.9 |
| gap, front / player's eye | 2.9 / 2.2 | 6.2 / 6.0 | 5.5 / 5.3 | 4.7 / 4.8 |
| pupil seen, front / player's eye | 0.45 / 0.40 | 0.88 / 0.71 | 0.77 / 0.58 | 0.66 / 0.50 |
| pupil's lower half seen, front / player's eye | 0.00 / 0.23 | 1.00 / 1.00 | 1.00 / 1.00 | 1.00 / 1.00 |
| folds over 40 / 60 / 90 | 301 / 82 / 12 | 310 / 84 / 12 | 304 / 83 / 12 | 308 / 83 / 12 |

| face C | today | n1 | m2 | m3 |
|---|---|---|---|---|
| upper / lower edge, front | +5.9 / +0.8 | +5.1 / -3.4 | +4.4 / -3.4 | +3.6 / -3.4 |
| gap, front / player's eye | 5.1 / 4.5 | 8.5 / 8.0 | 7.8 / 7.5 | 7.0 / 6.7 |
| pupil seen, front / player's eye | 0.39 / 0.52 | 0.99 / 1.00 | 0.99 / 0.96 | 0.99 / 0.89 |
| folds over 40 / 60 / 90 | 356 / 115 / 28 | 364 / 117 / 28 | 358 / 113 / 28 | 356 / 109 / 28 |

Stretch of the unit shape (p99 Left / Right): today 1.612 / 1.648; n1, m2, m3 1.419 / 1.429. Face C's upper edge
stays high by its own eyeWide 0.4 and brows: those are a face's weights, not this builder's.

THE SAME ON T1 (sheet L; `pupil_sheet_L.table.md`), the smile at full, T1 alone / with n1 / with m2 / with m3:
upper edge, front +4.9 / +4.4 / +3.4 / +2.4; lower edge +0.2 / -3.9 / -3.9 / -3.9; gap from the player's eye
3.7 / 7.8 / 7.0 / 6.2 (rest 10.9); pupil seen from the player's eye 0.59 / 0.94 / 0.85 / 0.73; its lower half
0.25 / 1.00 / 1.00 / 1.00; the look's point seen on all four (room under the upper lid +2.6 / +2.4 / +1.6 /
+0.9); folds over 40 / 60 / 90: 301 / 84 / 12, 318 / 88 / 12, 306 / 86 / 12, 305 / 89 / 12. Face C, pupil seen
from the player's eye 0.53 / 1.00 / 1.00 / 1.00. Film sha256 of the three: n1 `ddcdea67f7271fe4`, m2
`ab388d5b80d6c0f2`, m3 `489d6fe37b74498e` (the key has the commands).

### (2) The bag under the eye (the lead's asks of 4:31 and 4:35 PM). Neither road made it.

MEASURED from the player's eye, the strip under the eye's middle (`bag.py`): "top" = how far the skin stands in
front of the lower lid's edge at its highest place and how far under the lid that is; "fall" = how far it goes
back within 12 mm under the top (the dark fold in the stills); "own form" = the skin over the straight line
from the lid to the top.

| | rest: top, fall, own form | the smile: top, fall, own form | face C: top, fall | folds, the smile | folds, face C |
|---|---|---|---|---|---|
| today | 6.2 @ 17, 3.3, 1.5 @ 6 | 24.6 @ 22, 13.5, 1.0 | 27.2 @ 23, 23.4 | 301 / 82 / 12 | 356 / 115 / 28 |
| m2 | the same | 22.7 @ 19, 14.6, 1.5 | 26.1 @ 22, 23.1 | 304 / 83 / 12 | 358 / 113 / 28 |
| p1 (m2 + a blob under the lid) | the same | 23.3 @ 18, 14.1, 2.0 | | 302 / 81 / 12 | 356 / 111 / 28 |
| b3 (m2 + the cheek's top 8 mm lower) | the same | 22.5 @ 20, 14.1, 2.2 | | 326 / 100 / 14 | 364 / 131 / 30 |
| b2 (m2 + the rest's bag fuller) REST MOVES | 10.1 @ 15, 8.7 | 30.3 @ 18, 19.2 | | 344 / 98 / 17 | 396 / 140 / 32 |
| kc4 (m2 + a blob in cheekSquint and mouthSmile that takes their push away under the bag) | the same | 17.8 @ 17, 8.3, 1.5 | 20.9 @ 17, 13.5 | 333 / 99 / 25 | 371 / 147 / 51 |
| kc1 (m2 + cheekSquint's cheek blob 20 mm lower) | the same | 16.4 @ 21, 7.4, 0.4 | 21.0 @ 22, 14.3 | 309 / 108 / 20 | 339 / 152 / 46 |
| kc3 (kc1 + mouthSmile's cheek blob 10 mm lower + kc4's blob) | the same | 12.4 @ 27, 2.9, 1.5; a roll: crest 17 mm under the lid, a dip 8.1 mm deep at 22 | 12.6 @ 24, 7.0; roll: crest 24, dip 7.0 at 28 | 337 / 133 / 27 | 399 / 165 / 55 |

- Today the skin under the lid in the smile is one ramp to a shelf 22 to 27 mm in front of the lid's edge, then a
  fall of 13 to 23 mm. mouthSmile alone makes a top of 12.7 mm at 22 mm under the lid, cheekSquint 0.9 alone
  14.5 mm at 24: they push the same place and add up.
- The rest's bag exists: `sal.json` `sculpt.lateOps[2]` ("swollen pouches under the eyes") and a groove op.
- cheekSquint's cheek blob is itself what lifts both lids: set lower (kc1), the lower edge in the smile goes
  from -3.9 back to -6.8 and the upper from +1.6 to +0.1 (the upper lid then cuts the pupil: seen 0.46 from the
  player's eye). So the cheek's place and the lids' opening are tied in this shape.
- Exact numbers of each trial: the keys `bag_sheet_J.key.txt`, `bag_sheet_K.key.txt`.

### What each would cost, as a count (MEASURED unless marked)

| candidate | shapes touched in `sal.json` | does rest move | points whose shape moved, film / rough | the faces' check |
|---|---|---|---|---|
| T1 (COMMITTED) | none (restMix: 2 numbers) | YES: 2,978 film points, most 3.86 mm; 48 shapes change with it; rough 7,900 to 7,902 points | every face | no FAIL, 2 NOT RUN (MEASURED, no new bake) |
| T4 (T1 and restMix eyeWide 0.25) | none (2 numbers more) | YES: 3,018 film points, most 4.95 mm; 48 shapes; rough 7,901 points | every face | UNKNOWN, not run |
| g1 = K2 | 2 (cheekSquint Left, Right) | no | 1,149 / 463 | 8 PASS, 0 FAIL, 2 NOT RUN (run on the one command's build) |
| f1 | 2 | no | 1,117 / 450 | UNKNOWN, not run |
| n1 | 2; one number | no | 1,307 / 541 (most 7.95 mm) | UNKNOWN, not run |
| m2 | 2; one number, one blob | no | 1,427 / 615 | UNKNOWN, not run |
| m3 | 2; one number, one blob | no | 1,459 / 639 | UNKNOWN, not run |
| p1 (m2 + a blob under the lid) | 2 | no | 1,432 / 619 (most 9.50 mm) | UNKNOWN, not run |
| b3 (m2 + the cheek's top lower) | 2 | no | 4,717 / 1,811 | UNKNOWN, not run |
| b2 (m2 + the rest's bag fuller) | 2, and `sculpt.lateOps[2]` | YES: 2,388 film points; 59 shapes change with it; rough 7,900 to 7,898 points | every face | UNKNOWN, not run |
| kc4 | 4 (cheekSquint and mouthSmile, Left and Right); 7 shapes change in the file (3 more are mixed from them; names not read) | no | cheekSquint 1,795 / 789; mouthSmile 548 / 268 | UNKNOWN, not run |
| kc1 | 2 | no | 5,073 / 1,930 | UNKNOWN, not run |
| kc3 | 4; 7 shapes change in the file | no | cheekSquint 5,074 / 1,930; mouthSmile 4,138 / 1,518 | UNKNOWN, not run |
| a laugh mix (sheet H) | none: the preset "open laugh" in `sal.json` only | no | none | fails until the faces are baked again (STATED by the brief) |

Counted on today's rest (the counts on T1 were not taken again). "Points whose shape moved": points of
cheekSquintLeft (or mouthSmileLeft) that differ by over 0.01 mm from today's; the Right side is its mirror.

### The rest (measured, not committed)

- K2 = g1 (sheet F's letter D): built by the one command in 219 s; film sha256
  `dd38d7bf8bbf3e261aae39b6e6062bb234014412bc38829338bdfbdffcc3a8c2`, rough
  `6d824c063e4c0e0c1dddfe67a11ea605b811062bea77c66dbedfe2104e2753f2`; the gate 14 of 14; `npm run faces -- check`
  8 PASS, 0 FAIL, 2 NOT RUN; the reads: only cheekSquint's stretch rows moved (`K2_reads.diff.txt`). RULED by the
  lead after r26: not committed.
- The laugh (sheet H, 12 mixes on the g1 head; `laugh_sheet_H.table.md`): with eyeWide 0, cheekSquint 1 and
  eyeSquint 0.2 the lids' gap from the player's eye goes 6.5 (the preset) to 1.5 mm and the pupil seen 0.71 to
  0.24 to 0.27; with eyeSquint 0.4: 0.5 mm, 0.10. The opening shows gums most in every mix (993 to 1,465 mm2 of
  1,436 to 1,735). Nothing is in the preset. The manager's word (4:17 PM): the approved laughing panel is not the
  ceiling; the aim is a fresh reviewer's YES to "laughs" with the man still read as the panel's man; where the
  two pull apart, he sees both before one is committed.
- The teeth (step 5; on the g1 head; `teeth_open_*.txt`): t1 = 8 a jaw, height 0.0105, boxy 0.45; t2 = 10 a jaw,
  0.0095, 0.35. What the opening shows at face C (upper teeth / gums, mm2): today 516 / 785; t1 455 / 815;
  t2 478 / 806. At jaw 0.78 with the upper lip 0.6: 420 / 1,250; 366 / 1,262; 388 / 1,254. The tooth count and
  height do not cut the gums. The gums' clay colour is `CLAY["gums"]` (0.55, 0.25, 0.25) in `build_head.py`
  (about line 53): a darker colour is a proposal, not tried.
  THE MEASURE FOR STEP 5 IS THE GUMS, NOT THE TOOTH COUNT: of the opening's area from the player's eye
  (`trials/opening.py`), how many mm2 are gums and how many upper teeth. Today at face C: gums 785, upper teeth
  516 of the opening; in the preset's laugh (sheet H's B): gums 1,274 of 1,436, upper teeth 133. THE FIRST STEP
  I WOULD TAKE (not built): find which gum triangles the player's eye meets in the laugh (the map `opening.py`
  saves, code 4), and bring the upper lip's inner edge and the upper gum's front down and back together
  (the gum's sculpt, not the teeth), one change, measured by gums mm2 falling and upper teeth mm2 rising at
  face C and at the preset; the tooth count stays 14.
- The cornea shell (the brief's step 3): not built, by the lead's correction of 3:55 PM and ruling of 4:11 PM.
- From look_builder_seven (4:03 PM), a fault for the list, NOT STARTED: the pupil-pole normals lean 2.52 degrees
  (STATED by him). His asks stand: keep the nodes `eyeball_L` / `eyeball_R` and the materials `clay_eye`,
  `clay_iris`, `clay_pupil`; send him the lid-edge height and radius if a lid at rest or the ball moves. His rest
  numbers (STATED): ball radius 22.0 file mm; his stand-in point 0.57 file mm over the ball's middle, which needs
  the upper edge at least 1.4 room mm over the middle.

## Every command with its minutes (MEASURED on this machine, 4 cores)

| command | time |
|---|---|
| the one command (`bash pipeline/blender/look/rebuild_all.sh --only=ict_facekit`, film and rough into `out/work/look/ict_facekit`; WITHOUT `--only` it builds mpfb2 too and exits 1) | 219 to 234 s |
| a trial build in its own tree: `bash out/work/h10/tb.sh <tag> [BASE=<sal.json>] 'path/with/slashes=json' ...` (`/+=` appends, `=DEL` deletes; four side by side take the same) | 22 to 39 s |
| stills of a trial: `bash out/work/h10/st.sh <tag> R X C` (to `out/work/h10/st/<tag>/<row>_<view>.png`) | about 15 s a row |
| the eye's rows: `python3 out/work/h10/eye_rows.py <tags> <rows>` | about 1 s a head and row |
| the bag's rows: `python3 out/work/h10/bag.py <tags> <rows>` | about 1 s a head and row |
| folds and stretch of a trial: `bash out/work/h10/rd.sh <tag> > out/work/h10/<tag>/rd.txt` | about 15 s |
| the reads: `bash out/work/h10/reads.sh <folder> > <folder>/reads.txt`, then `python3 out/work/h10/reads_diff.py` | about 2 min |
| the mouth's opening (the ninth's `out/work/h9/opening.py`) | about 38 s a mix |
| a sheet: `python3 out/work/h10/sheet.py <out> <title> <A=tag,..> <R=label;..>`; `eyes_sheet.py` the same with the strip's bottom y; `laugh_sheet.py <out> <title> <A=tag/row,..>` | 2 to 5 s |
| the gate: `FACES_HEAD_DIR=out/work/look/ict_facekit npx vitest run tests/faces.head.test.ts tests/look.winding.test.ts tests/look.clay.test.ts` (3 files, 14 tests) | 1 to 2 s |
| `npm run faces -- check` | about 10 s |
| `npx tsc --noEmit` | about 20 s |
| the whole `npx vitest run`, alone | 763 s (12 min 43 s) |

The row names (`R`, `X`, `C`, `S`, `W`, `MS`, `W9`, the laugh's `P1` to `P8`, `Q1` to `Q5`, `G2`, `H2`, `I1` to
`I4` and more) are in `out/work/h10/mixes.sh`. TRAPS: never use `out/work/h9/trial.sh` (it writes over
`sal.json`); a path for `tb.sh` uses `/`, not `.` (with `.` the edit does nothing and the build is today's);
a job put in the background dies with its command unless started as `(set -m; cmd > log 2>&1 &)`. `out/work/`
is not in the repo: the tools, the candidates and the sheets' tables and keys are therefore also committed in
`pipeline/blender/look/trials/` (the tools there call each other by that path; the pictures are not in the repo).
The tool paths in the table above with `out/work/h10/` are the same files as `pipeline/blender/look/trials/`.

## The whole run

`npx vitest run`, once, on eb597495 with no file changed, started 4:44:51 PM (machine clock), 763 s, exit 1
(MEASURED): test files 6 failed, 148 passed, 1 skipped (157); tests 10 failed, 1,649 passed, 29 skipped (1,688).
- 2 are the known failures of main: `tests/pipeline-faces.test.ts` (the mood row) and
  `tests/sound.notebuy.test.ts` (the laugh's string).
- 8 ARE NEW HERE AND ARE ALL TIMEOUTS OF PAGE TESTS: `tests/page.seatpress.test.ts` (the page's ready, 30 s),
  `tests/page.soundlist.test.ts` (page.goto, 30 s), `tests/page.test.ts` (page.goto, 30 s),
  `tests/ui.words3d.test.ts` (5 tests over 5 s, a hook over 10 s). Run again alone right after, those 4 files:
  6 failed, the same timeouts (17:00 PM). Beside the whole run I only wrote text files and read JSON.
- Cause UNKNOWN. A guess, NOT MEASURED: `out/work/h10/trees/` holds 40 scratch trees, each with a link `.tools`
  to Blender's whole folder, and the page's server may walk them. MEASURED AFTER (5:16 PM, on T1): with the 41 links taken away (`rm out/work/h10/trees/*/.tools`) `tests/page.test.ts` alone 12 of 12 in 15 s, and the other three files 12 of 12 in 47 s: 0 timeouts where 8 and then 6 stood. That fits the guess; it is not proof (I did not put the links back to see them fail again). `tb.sh` makes such a link in every tree it builds: take the links away before any page test or whole run.
- T1's commit came after this run: the whole run was NOT made again on it. On T1: the gate, tsc and the faces'
  check as written under "What is pushed".

## The exact next steps for a fresh owner

On a new machine first: `pipeline/blender/install.sh`, `bash pipeline/blender/look/rebuild_all.sh --only=ict_facekit` (219 to 234 s;
the film sha256 must be 16c94a2b...3a30), `mkdir -p out/work/h10`, and a COPY of F1 at `out/work/look/ref/F1.png`
(the one command makes it). The trials then build with `bash pipeline/blender/look/trials/candidates.sh <tag>`.
NOTE: `candidates.sh` and `candidates.md` are written against eb597495's `sal.json`; now that T1 is committed
every candidate built from HEAD stands on T1's rest and its sha256 differs from the table's (T1 with n1, m2, m3:
see sheet L's key for theirs).

1. THE WHOLE RUN ON T1: `ls -d out/work/h10/trees/*/.tools` must print nothing (else `rm` those links: `tb.sh`
   makes one in each tree it builds, and with them 8 page tests timed out), then `npx vitest run` alone on the
   machine. Expected from today: the 2 known failures only. The whole run was NOT made on T1.
2. SHEET M (sent 5:15 PM: whole heads only; it has NO eyes' close-ups and NO RR / RL copies, which the lead
   asked for: make those next, `eyes_sheet.py` on the same stills). To make M again: `python3
   pipeline/blender/look/trials/join_sheet.py out/work/h10/join_sheet_M "<title>" T1 "R=rest;X=the smile at
   full;C=face C (the laugh's weights);S=the scowl"` on stills made with `--size=860` (the command is in the
   file's head). T1 joins only named to the manager.
3. ON T1, numbers and a sheet first, nothing committed before the lead's word (M84): THE BAG, THE THICK LID UNDER
   ITS FOLD, THE LOWER LID'S RIM. The bag's first trial: kc3's cheeks with the lids' narrowing given back by lid
   blobs of their own: `bash pipeline/blender/look/trials/candidates.sh kc3`, then one blob at a time on the
   lower lid in cheekSquint (about `[0.032,-0.012,-0.011]`, move up) with `tb.sh` until `eye_rows.py` gives the
   lower edge near -3.8 in the smile; count the folds each time (`rd.sh`): kc3 has 133 folds over 60 degrees
   in the smile against today's 82. It touches mouthSmile, a shape the smile and the laugh use: tell the lead
   what moves before any push. The rest's own bag (b2's numbers) MOVES REST: the manager's first.
4. T4's raised lid (restMix eyeWide 0.25) weighed again on T1: `bash pipeline/blender/look/trials/tb.sh T4b
   'restMix/eyeWideLeft=0.25' 'restMix/eyeWideRight=0.25'`, stills, `eye_rows.py T1,T4b R,X,C,S`, a sheet. r27:
   on T4 the blink's closed line is faint in its middle.
5. Sheet L's answer: if the lead keeps n1, m2 or m3 on T1, write its numbers into `sal.json`
   `shapeOps["cheekSquint*"]` (sheet L's key), the one command, check the film sha256 (n1 `ddcdea67f7271fe4`,
   m2 `ab388d5b80d6c0f2`, m3 `489d6fe37b74498e`), the reads, the gate, `npm run faces -- fetch` and `npm run
   faces -- check`, stills, a sheet; tell the lead before the push.
6. The laugh's sheet again on the kept head: `bash pipeline/blender/look/trials/st.sh <tag> P1 Q3 G2 I1 P3 P4 I3
   P2 H2 Q1 I4 I2`, `eye_rows.py`, `opening.py`, `laugh_sheet.py` as in `trials/sheets/laugh_sheet_H.key.txt`.
   Nothing goes into the preset before the lead has the reviewer's answer.
7. OPEN POINT, mpfb2 DOES NOT BUILD on eb597495 on this machine (MEASURED: "FAIL: shape viseme_sil moves
   nothing", `build_head.py` line 492, 6 s; with T1, with a line that kept mpfb2's eyeBlink at 0.2, and with
   eb597495's own `sal.json` in a copy of the tree). Cause UNKNOWN, not looked for (`speech_from_units.json`
   line 14 reads `"viseme_sil": {}`). No built mpfb2 file exists. `rebuild_all.sh` without `--only=ict_facekit`
   exits 1. It is the lead's to give to someone; `build_head.py` was not touched.
8. The gums in the open mouth (step 5 above), the pupil-pole normals (2.52 degrees, the look's builder's fault
   for the list), and the ninth's open list below (the smile's corners, the strokes, the speck): not started.
9. faces_owner_five (4:48 PM, STATED): on main's head at the laugh's biggest pulse the skin hides 52 of the 72
   front faces of each pupil; cheekSquint alone down to 0.5 uncovers it (3 hidden), eyeWide does not. His count
   tool: `pipeline/faces/strip_stills.py` on `agent/faces` (983ecf1f), function `eyes_and_lids`, a job json
   with "measureOnly": true. Not run by me on the trials.

---

# Hand-over: Sal's head (pipeline/blender/look), head_builder_nine

FIRST LINE: THREE TRIALS ARE PUSHED TO THIS BRANCH AND NONE IS JOINED (the brows M1 and M2, the cheeks K1).
RULED AT 3:31 PM: K1 IS NOT JOINED AS IT IS; THE FIRST JOB IS K2 (K1's lid gap with M1's pouch under the lid);
M2's BROWS STAND AND ARE JOINED WITH K2. THEN THE OPEN LAUGH (the preset is this builder's again; sheet E is
sent, nothing committed), THE TEETH, THE SMILE'S CORNERS (measured at 3:36 PM, not built), THE STROKES, THE SPECK. TWO NUMBERS GOT WORSE WITH
K1 AND STAND OPEN. No head is called passed. The game stays on main's head.

Written 2 December 2026, Mountain Time. Branch `agent/blender-look`. This builder worked from 2:19 PM to about
4:00 PM. The hand-overs of head_builder_eight, seven, six, five and four are kept whole below this one. Every
number is marked MEASURED (a command printed it), STATED (set by hand, read by eye, or taken from a message) or
UNKNOWN. Nothing here says a face is good or finished: the lead gives the sheets to fresh reviewers. The stills
named here are Blender stills by `pose_stills.py` or drawings from the file's numbers, not the game's frames.

## Worse first (MEASURED, all on the cheek trial K1, 3948d417; they stand open by the lead's word of 3:06 PM)

| what | where | before (M1) | K1 and M2 |
|---|---|---|---|
| skin folds sharpened over 90 degrees | face C (the laugh's weights) | 24 | 28 |
| skin folds sharpened over 40 degrees | face C | 349 | 366 |
| the sharpest fold | cheekSquint 0.9 + mouthSmile 1 | 172.6 degrees | 175.7 degrees |

The same trial made these better (MEASURED): the mix's box p99 4.327 to 2.877, all skin 2.873 to 2.554,
squeezed triangles 308 to 31; face C box 4.660 to 3.148, squeezed 270 to 29, its sharpest fold 179.8 to 158.0;
the lids' gap at the eye's middle with face C 6.1 to 8.0 mm (rest 11.7). The lead ruled: keep the wider gap, do
not put the lid's blob back up.

One read of the cigar moved toward the flesh on the film head with K1 (row f68, `cigar_hold`, "near: least"):
0.05 mm to 0.00 mm. It is in the table below.

## What is pushed

Branch tip `733d4ec4` (pushed 3:11 PM). Main `9012fed4` is merged in. In order:

| commit | what | film sha256 | rough sha256 | points film, rough |
|---|---|---|---|---|
| 1db0bff1 | the eighth's head (where I began) | 14d06cf9...304f | bee4e703...9a25 | 17,777; 7,899 |
| a87657c4 (M1) | brows: the hook at the inner end taken off | e9c6025eaf072b35cdbee60a55686284477d4ae1db98b275b9d82796e4f06a41 | dd791b660f4850466637892d1593c2c4f510575ef208ba615d12d2f81214d4ae | 17,777; 7,901 |
| 3948d417 (K1) | cheeks: the cheek blob of cheekSquint forward more than up, wider; template's share 0.55 | ccc2e10a57ca9a225e180345ffb04eefc9205c36e56ad9fc23f704841436d74f | 4fc51851876bece1a3c067312cbc706182a367c8e06d640a6a9a416ced472517 | 17,777; 7,901 |
| 28079a79 (M2) | brows: inner ends in, the strip lower, the middle rises most | 8a8b33f72827393eacb78afc350d5ee8e60432fc1a6d65c67add4f2410d6cae0 | f1c72820b8a5675d0acfadc36753a663ce135b90db3fa89d76b6538e817eb92d | 17,777; 7,900 |

All four are MEASURED by the one command (`bash pipeline/blender/look/rebuild_all.sh --only=ict_facekit`); the
quick build gives the same bytes. Film 68 names, rough 53 names. Only `pipeline/blender/sal/sal.json` changed
(no code, no test, no preset, no size, no place, not the neck's cut, not the eye materials).

RULED by the lead: M1 "mends the hook and is not yet the brow"; K1 and M2 are trials "not joined". The reviewer's
answer on `cheek_sheet_C` and `brow_sheet_D` came at 3:28 and 3:31 PM: it is in the section "THE ORDER OF JOBS".

### The brows, M1 then M2 (sal.json: the relief "brow" near line 759; `shapeOps` `browOuterUp*` line 1494, `browInnerUp` line 1515)

- M2's values: the strip's line [[0.0195,0.023],[0.031,0.0228],[0.046,0.021],[0.06,0.0135],[0.07,0.004]] (the
  eighth's: [[0.027,0.029],[0.033,0.0275],[0.046,0.0265],[0.072,0.019]]); browInnerUp's blob moves 0.005 (was
  0.0095); browOuterUp's blob radius x 0.024 (was 0.03).
- MEASURED on the mesh (1db0bff1 / M1 / M2; the copy R read by eye, STATED): the gap between the brows 0.384 /
  0.758 / 0.470 of the eyes' distance (copy about 0.45); the middle's lower edge over the eye's middle 26.6 /
  26.0 / 20.6 mm; inner end's lower edge against the outer's -0.152 / +0.014 / +0.062 (copy +0.09); thickness
  middle, inner 0.152, 0.255 / 0.095, 0.108 / 0.122, 0.118; with the three raises at 1 the rise inner, middle's
  lower edge, middle's top, outer: 16.5, 15.9, 20.8, 7.5 / 13.7, 8.8, 13.7, 5.1 / 8.0, 9.2, 11.4, 5.2 mm.
- Stretch rows p99 (1db0bff1 / M1 / M2): browInnerUp 1.470 / 1.456 / 1.308; browOuterUpLeft 1.605 / 1.577 /
  1.546; browOuterUpRight 1.604 / 1.550 / 1.521. No stretch row is worse than at K1 or at 1db0bff1. Points
  through the skin: 802 in 39 rows before K1 (M1), 784 in 37 rows at K1 and M2.
- Brow points a side 87 (was 61). The farthest move of browInnerUp 7.9 mm (was 12.7), of browOuterUp 13.8 (was
  14.0). The faces' owner was told before each push.

### The cheeks, K1 (sal.json `shapeOps` `cheekSquint*` line 1637, `templateShare` line 1781)

- The cheek blob's move [0, -0.007, 0.005], radius [0.03, 0.03, 0.028]; `templateShare` `cheekSquint*` 0.55.
- Two causes, read apart (MEASURED): Sal's own cheek blob made the stretched and squeezed band; the template's
  move makes the flat fold at the eye's outer corner (x about 60 mm). Rows cheekSquintLeft, Right p99 1.671,
  1.694 to 1.613, 1.648.

## What is NOT pushed, and what is not done

- THE FINER STROKES UNDER THE BROW (ruled YES at 2:58 PM): NOT BUILT. See job 3 below.
- THE SPECK: looked at and drawn, NOT mended. See job 4.
- The iris still with the lamp moved: NOT DONE. The eye materials are not changed.
- The eighth's open rows (step 6, the side hair, the ears): not touched.
- NOT MET, as before: stretch p99 jawOpen 3.375, viseme_aa 2.858, sal_cigarClench 2.129, the median 1.698.

## The reads that moved, whole (the four cigar reads of `reads.sh`; every cell that differs in any build)

THE ROUGH HEAD IS THINNED AGAIN WHENEVER A REST POINT MOVES. M1 and M2 moved rest points of the brow only, and
the rough head's points at the mouth came out in other places (11,800 skin triangles became 11,775): so its
cigar reads moved though nothing at the mouth was changed. The film head keeps its points; there only row f68
moved (a face of the faces' sheet; which shapes it mixes I did not look up). Full texts: `out/work/h9/T1/reads.txt` (1db0bff1),
`M1/`, `K1/`, `M3/` (= M2).

**The film head** (21 cells moved)

| read | column | row | pushed 1db0bff1 | M1 a87657c4 | K1 3948d417 | M2 28079a79 |
|---|---|---|---|---|---|---|
| cigar_hold | near: least; in the flesh, deepest | f68 | 0.05; 20, -6.60 | 0.04; 20, -6.60 | 0.00; 19, -6.56 | 0.00; 19, -6.56 |
| cigar_hold | rays: least; in the flesh, deepest | f68 | 0.07; 14, -21.69 | 0.07; 14, -21.68 | 0.00; 14, -21.55 | 0.00; 14, -21.55 |
| cigar_hold | ring under: middle (widest) | f68 | -9.45 (-6.37) | -9.45 (-6.36) | -9.40 (-6.31) | -9.40 (-6.31) |
| cigar_hold | ring over: middle (widest) | f68 | -6.96 (-4.57) | -6.95 (-4.58) | -6.91 (-4.58) | -6.91 (-4.58) |
| cigar_hold | ring, corner side | f68 | -3.20 | -3.21 | -3.19 | -3.19 |
| cigar_hold | ring: starts in the flesh of 360, deepest | f68 | 218, -9.88 | 218, -9.88 | 218, -9.84 | 218, -9.84 |
| cigar_hold | front: all inside seen mm2 | f68 | 164 | 164 | 163 | 163 |
| held_end | ride x, y, z mm | f68 | [-3.9, -0.5, 8.7] | [-3.9, -0.5, 8.7] | [-4.0, -0.5, 8.9] | [-4.0, -0.5, 8.9] |
| held_end | skin within 1 mm of the cigar: along from, to mm (points) | f68 | [-4.4, 6.9] (156) | [-4.4, 6.9] (156) | [-4.5, 6.9] (154) | [-4.5, 6.9] (154) |
| held_end | of those points, left on the cigar if it stopped there | f68 | 156 | 156 | 154 | 154 |
| held_end | that ride x, y, z mm | f68 | [-2.3, -1.0, 9.7] | [-2.3, -1.1, 9.7] | [-2.4, -1.1, 9.8] | [-2.4, -1.1, 9.8] |
| held_end | upper lip from the cigar: least, middle mm (with the file's ride) | f68 | [-4.45, -0.9] ([-6.25, -1.99]) | [-4.44, -0.9] ([-6.26, -1.98]) | [-4.55, -0.91] ([-6.26, -1.98]) | [-4.55, -0.91] ([-6.26, -1.98]) |
| held_end | over | f68 | 44 | 45 | 44 | 44 |
| held_end | corner side | f68 | 39 | 39 | 40 | 40 |
| cigar_inside | points inside | f68 | 139 | 140 | 140 | 140 |
| cigar_inside | deepest mm | f68 | 8.23 | 8.23 | 8.04 | 8.04 |
| cigar_inside | by angle, eight parts of 45 degrees from 0: points (deepest mm) | f68 | 17 (3.4) 23 (5.8) 43 (6.3) 7 (3.3) 2 (5.8) 16 (8.2) 18 (7.0) 13 (2.5) | 17 (3.4) 23 (5.8) 44 (6.3) 7 (3.3) 2 (5.8) 16 (8.2) 18 (7.0) 13 (2.5) | 17 (3.4) 23 (5.8) 44 (6.3) 7 (3.3) 2 (5.8) 16 (8.0) 18 (7.0) 13 (2.5) | 17 (3.4) 23 (5.8) 44 (6.3) 7 (3.3) 2 (5.8) 16 (8.0) 18 (7.0) 13 (2.5) |
| cigar_inside | along mm, least to most | f68 | -4.4 to 6.9 | -4.4 to 6.9 | -4.5 to 6.9 | -4.5 to 6.9 |
| cigar_inside | the 5 deepest: angle, along mm, depth mm | f68 | 234, -3.1, 8.23; 269, -1.1, 7.49; 299, -2.8, 7.03; 276, -3.7, 6.53; 92, -2.2, 6.25 | 234, -3.1, 8.23; 269, -1.1, 7.48; 299, -2.8, 7.02; 276, -3.7, 6.53; 92, -2.2, 6.26 | 235, -3.2, 8.04; 269, -1.2, 7.48; 299, -2.9, 7.02; 276, -3.8, 6.31; 92, -2.2, 6.26 | 235, -3.2, 8.04; 269, -1.2, 7.48; 299, -2.9, 7.02; 276, -3.8, 6.31; 92, -2.2, 6.26 |
| end_seen | held end seen mm2 | f68 | 52.8 | 52.8 | 53.2 | 53.2 |
| end_seen | of its own | f68 | 0.9 | 0.9 | 0.91 | 0.91 |

**The rough head** (37 cells moved)

| read | column | row | pushed 1db0bff1 | M1 a87657c4 | K1 3948d417 | M2 28079a79 |
|---|---|---|---|---|---|---|
| cigar_hold | near: least; in the flesh, deepest | jawOpen 0 | 0.01; 15, -5.44 | 0.01; 14, -5.44 | 0.01; 14, -5.44 | 0.01; 14, -5.44 |
| cigar_hold | rays: least; in the flesh, deepest | jawOpen 0 | 0.16; 10, -19.28 | 0.06; 9, -19.28 | 0.06; 9, -19.28 | 0.06; 9, -19.28 |
| cigar_hold | rays: least; in the flesh, deepest | jawOpen 0.75 | 0.12; 7, -25.50 | 0.12; 7, -25.52 | 0.12; 7, -25.52 | 0.12; 7, -25.50 |
| cigar_hold | near: least; in the flesh, deepest | jawOpen 1 | 0.11; 10, -5.27 | 0.10; 10, -5.18 | 0.10; 10, -5.18 | 0.10; 10, -5.18 |
| cigar_hold | rays: least; in the flesh, deepest | jawOpen 1 | 0.86; 10, -28.77 | 0.47; 9, -28.77 | 0.47; 9, -28.77 | 0.47; 9, -28.77 |
| cigar_hold | ring over: middle (widest) | jawOpen 1 | -7.27 (-3.05) | -7.04 (-3.05) | -7.04 (-3.05) | -7.04 (-3.05) |
| cigar_hold | ring: starts in the flesh of 360, deepest | jawOpen 1 | 151, -8.49 | 152, -8.49 | 152, -8.49 | 152, -8.49 |
| cigar_hold | near: least; in the flesh, deepest | viseme_sil 1 | 0.01; 15, -5.44 | 0.01; 14, -5.44 | 0.01; 14, -5.44 | 0.01; 14, -5.44 |
| cigar_hold | rays: least; in the flesh, deepest | viseme_sil 1 | 0.16; 10, -19.28 | 0.06; 9, -19.28 | 0.06; 9, -19.28 | 0.06; 9, -19.28 |
| cigar_hold | near: least; in the flesh, deepest | viseme_PP 1 | 0.02; 15, -5.50 | 0.02; 14, -5.50 | 0.02; 14, -5.50 | 0.02; 14, -5.50 |
| cigar_hold | rays: least; in the flesh, deepest | viseme_PP 1 | 0.04; 10, -19.14 | 0.04; 9, -19.14 | 0.04; 9, -19.14 | 0.04; 9, -19.14 |
| cigar_hold | near: least; in the flesh, deepest | viseme_TH 1 | 0.04; 15, -5.02 | 0.05; 15, -5.02 | 0.05; 15, -5.02 | 0.05; 15, -5.02 |
| cigar_hold | rays: least; in the flesh, deepest | viseme_TH 1 | 0.06; 10, -13.00 | 0.08; 10, -13.00 | 0.08; 10, -13.00 | 0.08; 10, -13.00 |
| cigar_hold | near: least; in the flesh, deepest | viseme_DD 1 | 0.03; 14, -5.15 | 0.02; 14, -5.15 | 0.02; 14, -5.15 | 0.02; 14, -5.15 |
| cigar_hold | rays: least; in the flesh, deepest | viseme_DD 1 | 0.05; 9, -11.87 | 0.03; 9, -11.87 | 0.03; 9, -11.87 | 0.03; 9, -11.87 |
| cigar_hold | near: least; in the flesh, deepest | viseme_kk 1 | 0.18; 15, -4.91 | 0.15; 15, -4.91 | 0.15; 15, -4.91 | 0.15; 15, -4.91 |
| cigar_hold | rays: least; in the flesh, deepest | viseme_SS 1 | 0.47; 11, -15.78 | 0.47; 11, -15.77 | 0.47; 11, -15.77 | 0.47; 11, -15.78 |
| cigar_hold | near: least; in the flesh, deepest | viseme_nn 1 | 0.25; 15, -5.20 | 0.01; 14, -5.20 | 0.01; 14, -5.20 | 0.01; 14, -5.20 |
| cigar_hold | rays: least; in the flesh, deepest | viseme_nn 1 | 0.38; 10, -11.19 | 0.02; 9, -11.19 | 0.02; 9, -11.19 | 0.02; 9, -11.19 |
| cigar_hold | ring: starts in the flesh of 360, deepest | viseme_nn 1 | 213, -6.82 | 212, -6.82 | 212, -6.82 | 212, -6.82 |
| cigar_hold | ring: starts in the flesh of 360, deepest | viseme_RR 1 | 213, -8.36 | 212, -8.36 | 212, -8.36 | 212, -8.36 |
| cigar_hold | rays: least; in the flesh, deepest | viseme_aa 1 | 0.44; 6, -25.46 | 0.44; 6, -25.47 | 0.44; 6, -25.47 | 0.44; 6, -25.46 |
| cigar_hold | ring: starts in the flesh of 360, deepest | viseme_I 1 | 194, -15.62 | 193, -15.62 | 193, -15.62 | 193, -15.62 |
| cigar_hold | front, under the cigar: tallest mm, mm2 | viseme_O 1 | 8.0, 10.2 | 8.0, 10.5 | 8.0, 10.5 | 8.0, 10.2 |
| cigar_hold | rays: least; in the flesh, deepest | f49 | 0.13; 7, -16.47 | 0.12; 7, -16.47 | 0.12; 7, -16.47 | 0.12; 7, -16.47 |
| cigar_hold | near: least; in the flesh, deepest | f68 | 0.02; 18, -6.58 | 0.03; 18, -6.59 | 0.05; 18, -6.53 | 0.05; 18, -6.53 |
| cigar_hold | rays: least; in the flesh, deepest | f68 | 0.06; 13, -21.71 | 0.07; 13, -21.69 | 0.11; 13, -21.55 | 0.11; 13, -21.55 |
| cigar_hold | ring under: middle (widest) | f68 | -9.24 (-7.60) | -9.24 (-7.60) | -9.17 (-7.54) | -9.17 (-7.54) |
| cigar_hold | ring over: middle (widest) | f68 | -7.20 (-5.45) | -7.21 (-5.42) | -7.18 (-5.33) | -7.18 (-5.33) |
| cigar_hold | ring, corner side | f68 | -6.14 | -6.14 | -6.12 | -6.12 |
| cigar_hold | ring: starts in the flesh of 360, deepest | f68 | 213, -9.42 | 213, -15.62 | 212, -15.62 | 212, -15.62 |
| cigar_hold | front: cigar seen mm2 | f68 | 1145 | 1145 | 1146 | 1146 |
| cigar_hold | near: least; in the flesh, deepest | f131 | 0.12; 12, -4.54 | 0.11; 12, -4.54 | 0.11; 12, -4.54 | 0.11; 12, -4.54 |
| cigar_hold | rays: least; in the flesh, deepest | f131 | 0.19; 8, -15.27 | 0.19; 7, -15.27 | 0.19; 7, -15.27 | 0.19; 7, -15.27 |
| cigar_hold | ring, corner side | f131 | -5.12 | -3.57 | -3.57 | -3.57 |
| cigar_hold | ring: starts in the flesh of 360, deepest | f131 | 176, -15.62 | 176, -8.00 | 176, -8.00 | 176, -8.00 |
| end_seen | held end seen mm2 | f68 | 53.0 | 53.0 | 53.2 | 53.2 |

Lines outside the tables that moved:
- cigar_hold rough : 11800 skin triangles / 11775 skin triangles / 11775 skin triangles / 11786 skin triangles

## THE ORDER OF JOBS AS THE LEAD RULED IT AT 3:28 AND 3:31 PM (read this before the list below)

After my hand-over was sent, three fresh reviewers answered (r20 the laugh, r21 the smile, r22 the brows and
the cheeks). Their files were NOT on my machine; every reviewer's word and number here is from the lead's two
mails (STATED). The order is now: **K2, the open laugh, the teeth, the smile's corners, the strokes, the speck**
(the last four are jobs 1 to 4 of the list below, unchanged).

### FIRST: K2, the cheeks and lids again. RULED: "K1 IS NOT JOINED AS IT IS."

- Nothing is reverted; the branch stays as pushed, unjoined. M2's brows stand (r22 Part A) and are joined WITH
  K2, not before.
- r22 Part B on `cheek_sheet_C` (D = K1, E = M1, the old cheeks), STATED: on the whole M1 stands nearer F1's
  copy in all four pairs. K1 is nearer on two points only: the eye's height to width (F1 about 1 to 4.5 to 5;
  K1 1 to 5.6, 6.1, 4.5 in rows W, X, Y; M1 1 to 8.0, 9.0, 6.0) and the iris and pupil (with M1 both lids cut
  the pupil to a slit in rows W and X).
- What K1 loses, STATED: the pouch under the lid (F1: one large soft pouch right under the lid; M1: a low pouch
  and a soft line 1.5 eye heights below the lid; K1: flat skin, one fold 5 to 6 eye heights down, hard-edged,
  ending in a sharp point with a hook on the viewer's left); the lower lid's line (F1 and M1 flat to slightly
  up; K1 curved down); the outer corner (F1 2 to 3 soft folds; M1 one soft fold; K1 smooth). Cheek and the
  wing-to-mouth fold: the reviewer could not tell. In both: the iris in hard blocks; in face C two hard dark
  crease lines beside the cigar and a small dark dot at the viewer's-left mouth corner.
- K2 IS: K1's lid gap (the eye about 1 to 5, the pupil whole) WITH M1's pouch under the lid, its lower lid's
  line and its outer-corner fold, and no pointed fold end; judged by a fresh reviewer beside F1 on the same
  three rows.
- What I know for it (MEASURED): the two differ in three numbers of `sal.json` only. M1: the cheek blob of
  `cheekSquint*` as the eighth left it and no `templateShare` for `cheekSquint*` (text copy
  `out/work/h9/sal.M1c.json`); K1: the blob's move [0, -0.007, 0.005], radius [0.03, 0.03, 0.028], and
  `templateShare` `cheekSquint*` 0.55 (`out/work/h9/sal.M1k.json`). The lids' gap at the eye's middle (rest
  11.7 mm): face C 6.1 (M1), 8.0 (K1); cheekSquint 0.9 alone 5.2, 7.1. The template's own move makes the flat
  fold at the eye's outer corner (x about 60 mm); Sal's blob makes the band under it. On the branch's head
  (M2's brows on K1) face C reads 7.7 mm, not 8.0; I did not look for the cause of the 0.3 mm.
- MY READING, NOT MEASURED (UNKNOWN until built): the wider lid gap comes from the template's share (0.55 of
  the template's own cheek move in place of the whole of it), and the lost pouch from the blob's move, which
  K1 turned forward and down ([0, -0.007, 0.005]). A K2 to try first: keep `templateShare` 0.55 for the lid,
  give the blob back the move and radius of `sal.M1c.json`, and read `lid.py` (the gap), `fold.py` (the box)
  and the stretch rows before and after. One change at a time.
  `bash out/work/h9/trial.sh <tag> 'path=json' ...` builds one trial from `sal.M1c.json` in about 30 s.
  MIND: that script ends by copying `sal.M1c.json` (M1's text, without M2's brows) over `sal.json`. Put the
  branch's file back with `git checkout pipeline/blender/sal/sal.json` before any commit, and start K2 from the
  branch's `sal.json`, not from that copy.
- K1's worse numbers (the table at the top) belong to this job.

### SECOND: THE OPEN LAUGH. The preset "open laugh" of `sal.json` (line 1357) is this builder's again (the lead, 3:28 PM; kit/14 line 44; the manager's reading M72). I committed NOTHING to it.

- STATED by r20: F1's laughing mouth is about 1 high to 3 wide with the eyes thin crescents; the widest built
  mouth was 1 to 3.5 (jaw 0.639), face C's 0.55 gives 1 to 4; built eyes about half open.
- Sheet E (sent 3:32 PM: `out/work/h9/laugh_sheet_E.jpg`, `.png`, `.key.json`, `.table.md`; letters only; no
  build, the branch's film head with K1 in it). Every face: sal_cigarClench 0.7, mouthSmile 1, mouthUpperUp
  0.6, cheekSquint 0.9, the three brow raises 1. Lids as face C = eyeWide 0.4; LIDS NARROWED = eyeWide 0 and
  eyeSquintLeft/Right 0.8. MEASURED:

| letter | what | opening: width, tallest mm | height to width | lid gap mm (rest 11.7) | cigar: least clear mm; points in the flesh, deepest mm | cigar's ring: starts in the flesh of 360, deepest mm | open beside the cigar from the front: under; over mm2 | cheek box: highest stretch, p99 | cheek box: squeezed under half, sharpest fold deg, folds over 90 |
|---|---|---|---|---|---|---|---|---|---|
| C | jawOpen 0.55 (face C) | 89.5, 22.5 | 1 to 3.98 | 7.7 | 0.38; 17, -6.37 | 160, -9.94 | 2.5; 2.8 | 5.532, 3.148 | 30, 158.0, 28 |
| F | jawOpen 0.65 | 89.0, 25.5 | 1 to 3.49 | 7.7 | 0.26; 16, -6.42 | 156, -10.27 | 3.8; 4.0 | 5.532, 3.177 | 28, 157.8, 29 |
| D | jawOpen 0.75 | 89.0, 28.5 | 1 to 3.12 | 7.7 | 0.34; 16, -5.84 | 150, -10.58 | 5.5; 5.0 | 5.532, 3.188 | 27, 157.6, 29 |
| B | jawOpen 0.85 | 88.5, 31.5 | 1 to 2.81 | 7.7 | 0.10; 14, -5.60 | 145, -10.76 | 7.5; 6.5 | 5.532, 3.193 | 24, 157.4, 28 |
| E | jawOpen 0.75, lids narrowed | 89.0, 28.5 | 1 to 3.12 | 3.0 | 0.34; 16, -5.84 | 150, -10.58 | 5.5; 5.0 | 5.823, 3.629 | 452, 178.1, 53 |
| A | jawOpen 0.85, lids narrowed | 88.5, 31.5 | 1 to 2.81 | 3.0 | 0.10; 14, -5.60 | 145, -10.76 | 7.5; 6.5 | 5.823, 3.635 | 451, 178.4, 52 |

- WORSE with the narrowed lids: squeezed triangles 27 to 452, the sharpest fold 157.6 to 178.1 degrees, folds
  over 90 degrees 29 to 53. eyeSquint 0.8 on cheekSquint 0.9 crumples the skin under the eye: the crescents
  need K2's lids first, or a lower value (eyeSquint 0.6 with eyeWide 0 gives a gap of 3.8 mm, eyeWide 0 alone
  6.4 mm; their folds were not read).
- WORSE with the jaw: the cigar's least clearance 0.38 mm (0.55) to 0.10 mm (0.85); the open place beside the
  cigar from the front, under it 2.5 to 7.5 mm2, over it 2.8 to 6.5 mm2.
- The opening is read by `out/work/h9/opening.py` (rays from the player's eye that do not meet the skin's front
  first; widest span, tallest column). It agrees with r20's reading of the pictures at 0.55 and 0.65. F1's
  1 to 3 falls at a jaw of about 0.79 by a straight line between 0.75 and 0.85.
- In all six the opening shows mostly gums (785 mm2 at 0.55 to 1,380 at 0.85) and no lower teeth to speak of
  (0, 0, 3, 8 mm2): the laugh's size cannot be judged apart from the teeth job.
- MIND when the preset changes: `npm run faces -- check` fails until the faces' owner bakes again (92 rows
  differed when the eighth tried it); write to /root/faces_owner_four and the lead before the push.
- The reviewer's answer on sheet E had not reached me.

### THE BROWS: M2 stands as the branch's brow (r22 Part A: nearest F1's copy in every row and both views: M2, then M1, then main's). Where M2 is worse than M1 or than F1's copy (STATED), for the strokes job:

- no strokes on M2 in rows W and Z (M1 shows streaks);
- the inner end cut square (F1's is rounded; M1's feathered end is nearer);
- two small nubs on the top edge near the inner end of each brow in rows X and Y;
- thickness in rows Y and Z: M2 1.4 and 1.5 against F1's 1.05 and 1.1 (M1 1.15 and 1.2);
- a small dark crease at the nose root in row Z on all three heads.

### THE FAULTS BOTH REVIEWERS NAME ON EVERY PICTURE (STATED by the lead, in its order; none is mended)

- (a) THE EYE: a hard-edged grey block in each iris, and the iris cut flat by the upper lid. The look's next
  owner builds the eye's point of light first; what the eye meshes are is said below.
- (b) THE MOUTH CORNER: the speck, a hook-shaped dark mark, a black wedge between the corner and the first tooth
  when open. (Job 4 below has the speck's numbers. The wedge: the upper row ends 46.9 mm from the middle and
  the opening is 89 mm wide, so about 2 mm a side at most lies beyond the last tooth by these two numbers; I
  did not read what is met there.)
- (c) THE TEETH: one even strip, the upper row running into the cigar's side, no lower teeth. (Job 1 below.)
- (d) THE CIGAR: a step in its upper outline where the lip crosses it; with the clench at 0.7 skin through its
  top with a ragged edge (the faces' owner is measuring which change brings that). My read at clench 0.7: the
  held end has 14 to 17 points in the flesh, deepest 5.6 to 6.4 mm, in every row of sheet E's table.
- (e) crumpled sharp folds beside the nose and under the eyes at smile 1 with cheeks 0.6 and more. (MEASURED in
  the cheek box with face C: 28 folds over 90 degrees, the sharpest 158.0.)
- (f) with the cigar out of his mouth: a square step in the lower lip and a long pointed fold at the corner.
  (Not looked at by me.)

## The next steps after K2 and the open laugh, in the lead's order (written before the 3:28 and 3:31 PM rulings)

### 1. THE TEETH (reviewer r19: "one flat level white band" above, "no lower teeth though mouth is open")

What I know (MEASURED unless marked):

- The teeth are not the template's. `builder_teeth` (`build_head.py` line 519) throws the template's teeth out
  and sets the builder's own row: 14 a jaw, each a rounded box of 3 rings by 6 (20 points), 280 points a jaw.
  Its numbers are `sal.json` `teeth` (line 1456): perJaw 14, archDegrees 78, archShare 0.97, heightM 0.0078,
  thickM 0.005, boxy 0.2, lowerShare 0.7, widthShare 0.57, sideHeightShare 1.0. Every tooth of a jaw has the
  same height (sideHeightShare 1.0) and sits on one level (`c[2] = edge + h/2`, line 542): that is the level
  band. Each tooth moves as the template's nearest tooth point did (line 557).
- Parts on the film head (`_PART`): skin 0 = 11,701 points, teeth_upper 1 = 280, teeth_lower 2 = 280, tongue 3 =
  108, gums 4 = 3,362, mouth_interior 5 = 2,046. On the rough head: 6,165, 280, 280, 108, 415, 652.
- Posed places, from the lower edge of the upper front teeth: the upper row spans 46.9 mm each way across, the
  lower row 31.9 mm (lowerShare 0.7). With jawOpen 0.55 the lower row's top is 10.2 mm below the upper row's edge
  (from 8 degrees above the front).
- What the player's eye meets first in the open mouth (`out/work/h9/mouth_seen.py`, rays every 0.5 mm over a box
  of 80 by 60 mm round the mouth, from 8 degrees above the front; the film head of M2):

| mix | skin | gums | upper teeth | lower teeth | tongue | skin's BACK |
|---|---|---|---|---|---|---|
| face C (the laugh's weights) | 3,564.8 mm2 | 749.0 mm2, from 12.0 mm below to 3.5 mm above the upper teeth's edge, the whole width | 509.5 mm2, 0.5 to 9.0 mm above | 0 | 6.5 mm2 (one column of rays at the middle) | 40.5 mm2: a strip from 11.0 mm his right to 10.5 mm his left, 8.5 to 10.0 mm above the upper teeth's edge |
| jawOpen 0.55 alone | 4,213.2 | 606.2, from 16.5 to 0.5 mm below | 0 | 42.8 (his right side only, 21.5 to 31.5 mm across) | 8.0 | 0 |

  So in the laugh no ray meets a lower tooth: the opening under the upper row is filled by the GUMS (the
  template's, made for its own wider arch), which stand in front of the builder's narrower lower row. And the
  strip of the skin's back above the upper teeth is where the upper lip's inner side turns to the eye with
  mouthUpperUp 0.6: a candidate for r19's "straight-edged pink strip on the upper lip" (STATED as a candidate:
  the place fits; no page still was compared). Which mesh the reviewer's mauve slab is: UNKNOWN beyond this.
- Where to start: `sal.json` `teeth.lowerShare` and `heightM`; the gums' lower arch (part 4) against the lower
  row; `teeth_clear_of_the_lip` (line 1175) and `_by_shape` (line 1219) move teeth points out of the lip and
  will act on any new row. The one command prints its own teeth-and-tongue table: read it before and after.

### 2. THE SMILE'S CORNERS (r19: the mouth is "a level slot"; in F1 the "corners pulled up well above the middle")

- `mouthSmileLeft/Right` on Sal's sculpt (film head, MEASURED): the most moved skin point is the builder's
  corner point (his right: point 157, rest (-55.6, -79.7, 30.5) mm in the file's frame, x to his left, y up,
  z to the front; his left: point 2398, rest (55.8, -79.4, 29.8)). At 1 it moves 22.3 mm: 5.8 out, 20.1 up,
  7.7 back.
- Sal's own addition is one blob: `sal.json` `shapeOps` `mouthSmile*` (line 1717), "the cheek rides up with the
  corner": at [0.045, -0.015, -0.045], radius [0.028, 0.03, 0.025], move [0.003, -0.004, 0.007]. It is on the
  cheek, not on the lips: nothing of Sal's lifts the lips' corner over the lips' middle; the lips' line in the
  smile is the template's.
- The cigar reads its corner from this shape (`cigar.cornerFrom: "mouthSmile"`, sal.json line 1319;
  `build_head.py` lines 693 to 696): a change of the smile's most moved point moves the cigar's place unless
  `acrossFromMiddleM` (line 1340) holds it, which it does today (0.0241).
- mouthSmile is a shape the laugh and the smile use: tell /root/faces_owner_four before any push, with what moves.
- THE LIPS' MIDDLE AGAINST THE CORNER (MEASURED 3:33 to 3:36 PM on the branch's film head, K1 in it; no build).
  Worse first: in none of the mixes read does the corner come above the upper lip's edge at the middle, and
  with the jaw at 0.55 and more the opening's ends lie 5.8 to 11.6 mm UNDER it (2.9 and 5.3 mm at 0.25).
  (1) On the mesh (`python3 out/work/h9/smile_line.py <glb> name:mix ...`, under 1 s; `out/work/h9/smile_line.txt`).
  Heights are y in mm, up is +. The middle = the lowest edge of the upper lip within 6 mm of the face's middle
  (the lip = what `mouthRollUpper` moves by over 0.3 of its most). The corner = the smile's most moved skin
  point. From rest to smile 1 the middle rises 4.2 mm (-61.5 to -57.3) and the corner point 20.1 mm (-79.7 to
  -59.6): it starts 18.3 mm under the middle and ends 2.4 mm under it; with face C's lip raise and cheeks it
  ends level (-0.1, 0.1 mm); with the jaw at 0.55 it is 5.5 mm under, at 0.75 7.5 mm under.
  MIND: that point lies at 55.6 mm from the middle at rest and the opening seen from the front ends at 42.5 to
  46.5 mm, so it is NOT SHOWN that it is the lips' own corner; it may sit in the fold beside it. The second
  read does not lean on it.

| mix | upper lip, lowest edge at the middle: y mm | lower lip, highest edge at the middle: y mm | corner his right: x, y mm | corner his left: x, y mm | corner over middle mm: right, left | corners' width mm | upper lip's lowest edge by 10 mm bands from the middle outward, his left side, y less the middle's mm |
|---|---|---|---|---|---|---|---|
| rest | -61.5 | -60.7 | -55.6, -79.7 | 55.8, -79.4 | -18.3, -18.0 | 111.4 | -0.1, -1.4, -5.4, -9.8, -11.1 |
| smile 0.5 | -59.4 | -58.7 | -58.5, -69.7 | 58.7, -69.4 | -10.3, -10.0 | 117.2 | 0.0, -0.9, -2.2, -7.4, -7.6 |
| smile 1 | -57.3 | -56.6 | -61.4, -59.6 | 61.6, -59.4 | -2.4, -2.1 | 123.0 | 0.0, -1.2, -1.2, -4.0, -6.5 |
| smile 1, clench 0.7 | -57.3 | -56.6 | -61.4, -59.6 | 61.6, -59.4 | -2.4, -2.1 | 123.0 | 0.0, -0.6, -0.3, 3.0, -5.9 |
| smile 1, cheeks 0.6 | -57.1 | -56.6 | -61.6, -58.5 | 61.8, -58.2 | -1.3, -1.1 | 123.4 | 0.0, -1.2, -1.2, -3.9, -6.4 |
| face C, jaw 0 | -52.7 | -56.2 | -60.4, -52.8 | 60.6, -52.6 | -0.1, 0.1 | 121.0 | 0.1, -1.3, -1.5, 1.6, -7.5 |
| face C, jaw 0.55 | -54.0 | -75.9 | -57.2, -59.6 | 57.4, -59.3 | -5.5, -5.3 | 114.6 | 0.0, -2.3, -3.7, -3.8, -13.7 |
| face C, jaw 0.75 | -54.6 | -83.1 | -56.1, -62.0 | 56.3, -61.8 | -7.5, -7.2 | 112.3 | 0.0, -2.7, -5.8, -6.1, -15.9 |

  (2) On the opening as the player's eye meets it (`python3 out/work/h9/slot_line.py <names>` on the pictures
  `opening.py` saves; `out/work/h9/slot_line.txt`). Heights in mm from the lower edge of the upper front teeth.
  An end = the mean over the outer 3 mm of that side. With smile 1 and the clench alone the lips part only
  beside the cigar (22.0 to 42.5 mm on his left), so there is no line to read across the middle.

| mix | opening: from, to mm across | top edge at the middle | centre at the middle | his right end: centre, less the middle's centre, less the middle's top | his left end: the same three | top edge by 10 mm bands from the middle outward, less the middle's: his right / his left |
|---|---|---|---|---|---|---|
| smile 1, clench 0.7 | 22.0 to 42.5 | the opening does not cross the middle |
| smile 1, clench 0.7, mouthUpperUp 0.6 | -45.5, 43.0 | 9.5 | 8.0 | 8.5, 0.5, -1.0 | 6.7, -1.3, -2.8 | 0.9, 0.9, 0.3, -0.7, -0.9 / 0.6, 0.2, 0.7, 3.6, -1.0 |
| face C, jaw 0 | -45.5, 43.0 | 9.9 | 8.2 | 8.7, 0.5, -1.2 | 7.5, -0.7, -2.4 | 0.9, 0.2, 0.3, -0.7, -0.9 / 0.6, 0.0, 0.5, 3.6, -0.1 |
| face C, jaw 0.25 | -47.0, 43.0 | 9.8 | 3.9 | 6.9, 3.0, -2.9 | 4.5, 0.6, -5.3 | 0.7, -0.3, -0.5, -1.7, -2.2 / 0.4, -0.9, -0.9, 0.6, -3.4 |
| face C, jaw 0.55 | -46.5, 42.5 | 9.6 | -1.1 | 3.8, 4.9, -5.8 | 1.4, 2.4, -8.3 | 0.3, -1.1, -1.4, -2.9, -4.0 / 0.2, -1.6, -3.3, -3.2, -6.6 |
| face C, jaw 0.65 | -46.0, 42.5 | 9.5 | -2.8 | 2.4, 5.2, -7.1 | 0.0, 2.8, -9.5 | 0.2, -1.2, -1.5, -3.2, -4.4 / 0.0, -2.0, -4.0, -4.3, -7.8 |
| face C, jaw 0.75 | -46.0, 42.5 | 9.3 | -4.5 | 1.5, 6.0, -7.9 | -1.2, 3.3, -10.6 | 0.2, -1.4, -1.7, -3.5, -5.0 / 0.1, -2.0, -4.6, -5.4, -8.9 |
| face C, jaw 0.85 | -45.5, 42.5 | 9.0 | -6.2 | 0.2, 6.4, -8.8 | -2.6, 3.7, -11.6 | 0.2, -1.3, -1.7, -3.6, -5.1 / 0.0, -2.2, -5.2, -6.3, -10.0 |

  So: the upper lip's edge runs level within 1 mm across the mouth with the jaw shut (one rise of 3.6 mm on his
  left at 30 to 40 mm), and falls toward the ends by 4.0 (his right) and 6.6 mm (his left) at jaw 0.55, by 5.1
  and 10.0 mm at 0.85. His left end lies 2.4 to 2.8 mm lower than his right in every row with the jaw at 0.25
  and more. F1's corners "well above the middle" (STATED by r19) are not reached in any of these mixes.
  MY PROPOSAL, NOT BUILT: a `shapeOps` blob for `mouthSmile*` on the lips' ends themselves (up, and a little
  back), tried one value at a time, read with these two scripts before and after, the faces' owner told
  first. What F1's copy measures here (the corners' height over the middle, in mouth widths) was
  NOT read by me from the picture.

### 3. THE FINER STROKES AND MORE POINTS UNDER THE BROW (ruled YES by r18, about 2,000 points; NOT BUILT)

- Today (MEASURED): the film head has 17,777 points; under the brow the mesh's edges are 3.66 mm at the median,
  so a stroke cannot be finer than about 7.5 mm (about 6 strokes a brow; the copy has about 17, STATED by eye).
  A brow has 87 points a side inside the strip (M2).
- To say before and after, as the lead asked: the film count (17,777 now) and the stretch table's brow rows
  (now browInnerUp 1.308, browOuterUpLeft 1.546, browOuterUpRight 1.521).
- More points on the film head move EVERY read (the film head keeps its points only while no point is added):
  run all of `reads.sh` before and after. The rough head stays under 8,000 (it is 7,900 now).
- `strokes()` in `sculpt.py` has an option `plane: "front"` that I tried once (trial S1) and did not keep.

### 4. THE SPECK at his right mouth corner (looked at from both sides; NOT mended)

- MEASURED on the film head (M2), `out/work/h9/corner_draw.py` (sheet `out/work/h9/corner_sheet_R.jpg`, `.png`,
  `.key.json`, sent 3:16 PM): from the player's side the first thing met at the end of the lips' line is, at
  mouthSmileRight 0.5, 0.42 mm2 and at 1, 0.90 mm2 of skin triangles turned over 90 degrees from their own rest
  face; at rest 0. From behind the lips 1.37 mm2 at 1, 0 at rest. No ray passes between the lips there from
  either side.
- The turned triangles within 20 mm of the corner point: his right 15 (28 points) at 0.5 and 22 (33 points) at
  1; his left 2 (4 points) and 7 (14 points). Their rest areas are 0.017 to 0.195 mm2.
- The file carries normals for rest only (the shapes carry POSITION alone: `export_morph_normal=False`,
  `build_head.py` line 1628), and no line under `src/` makes normals again. With one lamp of mine the least light
  within 6 mm was 0.405 (rest), 0.383 (0.5), 0.348 (1) of full against a median of 0.60. How dark the page draws
  them is UNKNOWN (its lamp and shadows are not mine to read).
- The template brings the tiny triangles (184 under 0.25 mm2 a corner) and turns 10 of them itself on its own
  rest; Sal's rest makes it 22 on his right and 7 on his left.
- Did NOT work: averaging the corner's moves with the neighbours' (40 rounds within 20 mm): turned over 60
  degrees 29 to 57 on his right. The thumb marks off: no change.
- Did NOT work either, tried on the file's numbers alone (`out/work/h9/speck_mend_toy.py`, no build; I named
  it to the lead at 3:16 PM as the mend to build, before I had tried it): for mouthSmile alone, each point of
  a turned triangle takes the move of the nearest skin point that is on no turned triangle, repeated 12 times.
  His right: turned over 90 degrees at 1: 22 to 10 or 11 (it swings between them), at 0.5: 15 to 7 or 8; but
  over 60 degrees 30 to 44, and a point's move changes by up to 3.8 mm. His left: 7 to 8 at 1, 2 to 4 at 0.5
  (WORSE). So the fold is in the moves of whole rows of points, not of a few.
- Not tried (ideas only, STATED): the corner's tiny triangles joined at rest on the film head (184 under
  0.25 mm2 a corner; it changes the film head's points, so every read moves); normals written for the shapes
  (`export_morph_normal`, `build_head.py` line 1628; the file grows and the page's reader must take them: ask
  the lead); the template's own smile laid on Sal's rest by the triangles' frames instead of point by point.
- At rest r19 also saw a dark triangle there: at rest nothing is turned; in the drawing the dark place is the
  end of the lips' line (STATED by eye from panel A). A page still at rest would settle it; I had none.

### 5. K1's two worse numbers (the table at the top), then the eighth's list (step 6 rows, the side hair, the ears).

## Can the thinning hold the mouth's ring and the cigar's neighbours fixed? (by the code; NOT BUILT)

- Where: `reduce()` (`build_head.py` line 178). Skin and socket are thinned as one piece by Blender's Decimate
  modifier in collapse mode with one ratio (line 190, through `with_modifier`, line 123, which sets any
  property of the modifier it is given). Then every shape is carried over by where each new point lies on the
  old surface (lines 202 to 233), and the cigar's ring is found again by distance (lines 241 to 251).
- The modifier has `vertex_group`, `invert_vertex_group` and `vertex_group_factor` (MEASURED: the property list
  of this Blender). MEASURED on a toy sheet of 1,681 points, ratio 0.3 (`out/work/h9/decim_toy.py`, 2 s), NOT on
  the head: with a group of weight 1 on 410 points and `invert_vertex_group = True`, all 410 stayed at their
  exact places and the sheet came out at 520 points; the factor (1 or 1,000) changed nothing. Without the
  invert it is the other way round (the points of weight 0 are the ones held). So YES by the toy: a group over
  the mouth's ring and the cigar's neighbours keeps those points where they are, and a kept point lies on its
  old place, so the carry-over gives it the film head's own move for every shape. A change elsewhere then
  cannot move them. `with_modifier` builds its work object without groups: it needs a few lines to make the
  group from a mask of points and to pass the two properties. NOT MEASURED: the triangles at the group's rim
  (a held point keeps its place; its neighbours outside the group still change).
- The cost against the cap of 8,000 (MEASURED on M2's two heads; the rough head has 7,900, of them 6,165 skin):

| what is held at the film head's points | film points | rough points now | more points |
|---|---|---|---|
| skin the clench moves over 1 mm | 384 | 157 | 227 |
| skin the clench moves over 0.1 mm | 571 | 224 | 347 |
| skin within 15 mm of the cigar's place | 262 | 77 | 185 |
| skin within 25 mm of the cigar's place (the lips round it) | 748 | 237 | 511 |

  The cap has 100 points free. So the held points are paid by the rest of the skin: holding the 571 leaves
  5,594 points for the other 11,130 film skin points (0.503 of them, today 0.534); holding the 748 leaves 5,417
  for 10,953 (0.495). The whole ring of both lips was not counted (the rough head does not carry mouthPucker to
  mark it by): UNKNOWN, more than the 748.
- A cheaper way that needs no group: keep the rough head's rest points from the last build (a file of them) and
  thin again only when a point inside the mouth's region moved. Not built either.

## Where the cigar's ride on the lips at rest is set (asked by the lead at 3:10 PM; nothing of the head changes for it)

- STATED by the scene's owner (3:09 PM): on the body with the head's mount at 1.18 the cigar's tip steps 2.13 mm
  at each take and return with a still face (1.81 mm at scale 1). The check of 2 mm stands and the scene mends it.
- MEASURED in both pushed files: the node `cigar` carries `rideM` (film 47 names, rough 33). With the rest
  face's weights (`sal.json` `presets.neutral`, line 1349: sal_cigarClench 1, mouthFrownLeft 0.4,
  mouthFrownRight 0.4, mouthShrugLower 0.6) the ride is 0.4 x (1.67, -2.34, -0.42) + 0.4 x (0.15, -0.20, -0.03)
  + 0.6 x (0.29, 2.93, 2.60) = (0.90, 0.75, 1.38) mm, length 1.81 mm. The clench itself has no ride.
- Where it is written: `build_head.py` lines 1620 to 1623 (`objs["cigar"]["rideM"]`, every shape but the clench),
  from `ride_vec` (line 877), which under `cigar.lipsHold` returns the move of the collar's piece (`hold_ride`,
  set at line 821; read again for the two fitted shapes at lines 1596 to 1598). The stills place the cigar the
  same way (`pose`, line 988). The cigar's rest place is `a0` (lines 696 to 714 and 748 to 754, kept at line
  772) from `sal.json` `cigar` (line 1316: inFromCornerM 1320, behindLipM 1321, aboveLipLineM 1337,
  axisOnTheLipLine 1338, acrossFromMiddleM 1340, lipsHold 1341).

## What the eye meshes are (for the look's next owner; not changed by me)

- Two nodes, `eyeball_L` and `eyeball_R`, children of `head`, at (40.3, -0.2, -8.2) and (-40.3, -0.2, -8.2) mm
  (MEASURED in both files). Each is one ball in three pieces by material: the white (288 points), the iris (72),
  the pupil (72); materials `clay_eye`, `clay_iris`, `clay_pupil`, each with roughness 0.03 (`sal.json`
  `eyeRoughness`, line 1796; iris half angle 25 degrees, line 1419; pupil 10, line 1795).
- Built at `build_head.py` lines 932 to 959: rings from the pole on the way he looks, 24 round; faces wound
  outward. There is no cornea, no second shell and no mesh for a point of light: a point of light can come only
  from a lamp on the 0.03 surface. The eyes turn by the node's rotation (`pose`, lines 978 to 982).

## Every command, with its minutes (MEASURED on this machine, 4 cores)

| command | time |
|---|---|
| `bash pipeline/blender/look/rebuild_all.sh --only=ict_facekit` (the one command) | 231 s the first time, 149 s the last |
| `bash out/work/h9/quick.sh <tag> [presets]` (a build into `out/work/h9/<tag>/`, same bytes) | 19 to 25 s; 31 s with stills |
| `bash out/work/h8/reads.sh <folder>` (the four cigar reads) | about 1.5 min |
| `pose_stills.py` (8 stills, two views, four mixes) | about 1 min |
| the gate: `FACES_HEAD_DIR=out/work/look/ict_facekit npx vitest run tests/faces.head.test.ts tests/look.winding.test.ts tests/look.clay.test.ts` | 1 to 2 s (3 files, 14 tests) |
| `npm run faces -- check` | about 10 s |
| `npx tsc --noEmit` | about 20 s |
| `python3 out/work/h9/corner_draw.py <glb> <stem> R` | 16 s |
| `python3 out/work/h9/mouth_seen.py <glb> <mix>` | about 25 s |
| sheet E: `bash out/work/h9/sheetE_stills.sh` (12 stills) | 103 s |
| `python3 out/work/h9/opening.py <glb> name:mix ...` | about 40 s a mix |
| `python3 out/work/h9/smile_line.py <glb> name:mix ...`; `python3 out/work/h9/slot_line.py <names>` | under 1 s each |
| sheet E's reads: `bash out/work/h9/sheetE_reads.sh`, `bash out/work/h9/sheetE_open.sh`, `python3 out/work/h9/sheetE.py` | about 1.5 min, 1 min, 5 s |
| the whole `npx vitest run` | 703 s (11 min 43 s) |

The tools of this turn are in `out/work/h9/` (git-ignored; sent to the lead as a tar): `quick.sh`, `trial.sh`,
`trial2.sh`, `fold.py`, `lid.py`, `brow_ends.py`, `stage.py`, `corner.py`, `seen.py`, `corner_draw.py`,
`mouth_seen.py`, `opening.py`, `smile_line.py`, `slot_line.py`, `sheetE*.sh`, `sheetE.py`, `speck_mend_toy.py`, `decim_toy.py`, `stretch_where.py`, `why.py`, `reads_table.py`, `blind_sheet.py`, `mixes.sh`. `setop.py` is for
trials only (it breaks the file's layout): make the last edit of `sal.json` by hand.

## What failed in this turn (do not try again as it was)

- The corner's moves averaged with the neighbours' (the speck): more turned triangles, not fewer.
- The lid's blob raised 3.5 mm on K1: row 1.724, worse.
- The cheek blob alone, without the template's share: rows 1.736, 1.779, worse.
- browOuterUp's blob set lower (z 30): 1.633, worse.
- Strokes on the front plane (S1): not kept.
- One slip: at 3:07 PM I pushed K1 before merging the new main; the merge followed 21 s later (dd4bb3cb).

## The whole run

`npx vitest run`, once, on 733d4ec4 (M2 with main 9012fed4 merged), started 3:12:16 PM, 703 s (MEASURED):
**157 files: 154 passed, 2 failed, 1 skipped; 1,688 tests: 1,662 passed, 2 failed, 24 skipped.**

The two that fail are the two the lead named at 2:45 PM as failing on main and not this builder's:

- `tests/pipeline-faces.test.ts`: "row_moods.json is what the script's how and to give today, and names only
  moods of the table" (the mood row).
- `tests/sound.notebuy.test.ts`: "the laugh's string is the script's, and the two rows are in the scene's order"
  (the laugh's string).

I did not run them on main myself: that they fail there is STATED by the lead. The file skipped is
`tests/faces.body.sal.test.ts` (8 tests). NOT quite alone on the machine: beside the run went short one-core
python reads of the head files (2 to 60 s each, about ten of them) and one 2 s Blender toy; no build and no
other test. No test timed out.

---

# Hand-over: Sal's head (pipeline/blender/look), head_builder_eight

FIRST LINE: THE FRINGE AND STEP 6 FOR THREE SHAPES ARE PUSHED (1755c4ee). THE LAUGH'S NEW WEIGHTS AND THE
BROW'S TRIAL ARE BUILT AND NOT ON THIS BRANCH: each made a number worse (the faces' check; three stretch
rows). No head is called passed. The game stays on the head of 5700592e.

Written 2 December 2026, Mountain Time. Branch `agent/blender-look`. This builder worked from 12:54 PM to
about 2:40 PM. The hand-overs of head_builder_seven, six, five and four are kept whole below this one. Every
number is marked MEASURED (a command printed it), STATED (set by hand, read by eye or taken from a message)
or UNKNOWN. Nothing here says a face is good or finished: the lead gives the sheets to fresh reviewers. No
mouth shape is proven by a talking clip. The stills named here are Blender stills made by `pose_stills.py`
or by the one command, not the game's frames.

## The last hour first (1:50 to 2:39 PM): two rulings, two things built and NOT pushed

WORSE FIRST. Two changes were built in this hour and both are OFF the branch, each for a number that got
worse. They are kept as patch files (the lead has them by mail; on this machine `out/work/h8/`).

### The laugh (ruling B257, 2:03 PM): face C's weights. NOT PUSHED: the faces' check fails with it

- The change: `sal.json`, presets, "open laugh": jawOpen 0.78 to 0.55; mouthSmileLeft 0.9 to 1.0;
  mouthSmileRight 0.65 to 1.0; mouthUpperUpLeft 0.2 to 0.6; mouthUpperUpRight 0.1 to 0.6; cheekSquint 0.8 to
  0.9 (both); eyeWide 0.7 to 0.4 (both). The clench (0.7) and the brows (1, 1, 1) as they were. So face C,
  every shape and value: sal_cigarClench 0.7, jawOpen 0.55, mouthSmileLeft 1.0, mouthSmileRight 1.0,
  cheekSquintLeft 0.9, cheekSquintRight 0.9, mouthUpperUpLeft 0.6, mouthUpperUpRight 0.6, eyeWideLeft 0.4,
  eyeWideRight 0.4, browInnerUp 1.0, browOuterUpLeft 1.0, browOuterUpRight 1.0; the preset's other names
  are 0. The commit: cefd623484d63319d76106f078ce0ab6f6238bcc, pushed by the lead's word of 2:14 PM to the
  hand-off branch `scratch/laugh-c` (never joined by itself; its parent is this hand-over's first draft,
  so cherry-pick it alone). The faces' owner (faces_owner_four, `agent/faces`) takes it with its own bake.
- WORSE (MEASURED): with it `npm run faces -- check` FAILS: "the same input gives the same file: 92 row(s)
  made again differ from the file on disk: A1.06, A2.01, A2.03, A2.07, A6.04, A6.15, A6.33, A6.45, A7.12,
  A7.13 ...". `tests/pipeline-faces.test.ts` fails in 2 tests (run alone; `tests/faces.test.ts` and
  `tests/faces.live.test.ts` pass alone and timed out only beside a build). A push needs the gate AND the
  faces' check, so it is not pushed.
- Why, and where a preset of `sal.json` reaches the game (MEASURED by reading the files):
  `pipeline/faces/faces.mjs` (about line 44) reads `presets` of `pipeline/blender/sal/sal.json` for Sal.
  `pipeline/faces/moods.json` mixes each mood from a share of a preset: warm 0.35, amused 0.65, sly 0.2 and
  eager 0.3 of "open laugh". Its `neverFromAPreset` holds jawOpen, the eight eyeLook shapes and the two
  blinks: the laugh's jaw never reaches a mood. `pipeline/faces/wordless.json`, kind "laugh", names the sheet
  "open laugh" and adds its own pulse (jawOpen 0.45, cheekSquint 0.3 and 0.3). The baked rows:
  `pipeline/faces/records/rows/`, 294 of 657 name `sal.json` as their presets; `records/bake.json` holds the
  sha of the `sal.json` they were baked from (2af1f1d5cab31de2 = commit b4f87556, whose presets are the
  pushed ones). `src/faces/rest.ts` imports `presets.neutral` only (the rest face); it is not changed.
- THE REQUEST to the faces' owner (faces_owner_four; the lead has it): bake the rows again
  (`npm run faces -- --all`) in the same step in which the laugh's patch lands, then the faces' check.
- What the change does NOT move (MEASURED): the head files. A quick build with it gives the pushed sha256
  (film 14d06cf9…304f, rough bee4e703…9f25); in `record.json` 0 of 806 stretch values and 0 of 933 through
  values differ. So the scene needs no new head for it.
- The four reads on the pushed film head with two mixes, the laugh as it was (A) and face C (C), worse
  first (MEASURED, `out/work/h8/reads_laugh.sh`): skin points in the cigar's flesh, near 15 to 17 (deepest
  6.25 to 6.37 mm), by rays 10 to 12 (26.83 to 27.91 mm); the ring starts in the flesh at 154 to 163 of
  360; the held end seen 45.0 to 46.2 mm2 (rough 45.2 to 46.2). The same or less: teeth points in the cigar
  0 and 0; `cigar_inside.py` 130 points and 130, deepest 9.88 to 8.94 mm; the opening seen from the front
  376 to 288 mm2. Stretch and pass-through AT the mix: UNKNOWN (the record reads single shapes).
- It does not count as passed. Reviewer r17 (files only; answer of 2:03 PM, with the lead): YES 0, IN PART
  2 (C, D), NO 2 (A, B); C is "a grin more than a laugh".

### The brow (the lead's word of 1:53 PM): four trials. NOT PUSHED: stretch got worse

- The last trial, B5: relief `brow`, `heightM` 0.0085 to 0.002, `halfWidth` 0.0065 to 0.0068, `line`
  (0.027, 0.029), (0.033, 0.0275), (0.046, 0.0265), (0.072, 0.019). Patch: `brow_B5.patch`.
- WORSE (MEASURED, quick build B5 against the pushed head): stretch p99 browInnerUp 1.470 to 1.628,
  browOuterUpLeft 1.605 to 1.733, browOuterUpRight 1.604 to 1.704 (browInnerUp's highest 2.223 to 2.465).
  The shapes' moves are the same (0 differ); the rest surface under them changed (322 rest positions, the
  most 8.5 mm; 156 colours). The rough head's count 7,899 to 7,901 (the lead is told before a push). The
  same: film 17,777; 0 of 933 through values; jawOpen's stretch; names; node extras; `_PART`.
  B5's files: film sha256 dd38122b…072d, rough 00585862…5908 (a quick build; not the one command).
- Read by eye on ruled crops of the stills from the player's eye at rest, within about 2 px (STATED), in eye
  distances E:

| Read | K (F1's copy) | pushed head | B2 (the lead's numbers) | B5 |
| --- | --- | --- | --- | --- |
| thickness at the middle | 0.14 | 0.14 | 0.055 | 0.12 |
| thickness at the inner end | 0.14 | 0.31 | about 0.08 | 0.14 |
| inner end's lowest point against the outer end's | 0.06 higher | 0.165 lower | 0.07 lower | 0.06 higher |
| gap between the two brows | 0.53 | 0.64 | not read | 0.53 |
| off the skin (the config) | - | 8.5 mm | 2 mm | 2 mm |

- The trials: B2 = `heightM` 0.002, `halfWidth` 0.0045, line (0.023, 0.024), (0.029, 0.0265), (0.046,
  0.0265), (0.072, 0.019); B3 = the same with `halfWidth` 0.006 (middle 0.11 E, inner end 0.12 E lower); B4
  = 0.0068 with the inner end at (0.023, 0.029) (middle 0.13, inner end level, the gap 0.40); B5 above.
  My first proposal's `halfWidth` (0.0045) was wrong: the pushed brow's middle already had K's thickness.
  The config's [x, z] are places BEFORE the sculpt: a move there is not the same move on the picture.
- The sheet: `out/work/h8/sheets/brow_trial_0210.jpg` (B5; sent to the lead 2:12 PM). Its key: K 1, 2, 3 =
  the copy's panels top left, top right, bottom left; T 1 = the rest preset; T 2 = face C's weights; T 3 =
  the scowl preset. SEEN: flat dark bands with stepped edges and no strokes; from his left no block stands
  off the brow.
- For the next owner: bring the three stretch rows back to the pushed numbers first (the lift fell from
  8.5 to 2 mm under the same moves; try the brow shapes' own moves or a lift between), then strokes on the
  brow as on the fringe (`strokes` works on any relief; r17: "flat patches with no strokes").

The patch `brow_B5.patch`, whole (on `pipeline/blender/sal/sal.json` as pushed):

```diff
diff --git a/pipeline/blender/sal/sal.json b/pipeline/blender/sal/sal.json
index de128068..00c836c7 100644
--- a/pipeline/blender/sal/sal.json
+++ b/pipeline/blender/sal/sal.json
@@ -761,25 +761,25 @@
         "mirror": true,
         "line": [
           [
-            0.0155,
-            0.021
+            0.027,
+            0.029
           ],
           [
-            0.029,
-            0.0265
+            0.033,
+            0.0275
           ],
           [
             0.046,
             0.0265
           ],
           [
-            0.061,
+            0.072,
             0.019
           ]
         ],
-        "halfWidth": 0.0065,
+        "halfWidth": 0.0068,
         "frontUntilY": 0.012,
-        "heightM": 0.0085,
+        "heightM": 0.002,
         "clay": "hair",
         "edgeShare": 0.8
       },
```

### The speck at his right mouth corner: one weight raises it (read 2:18 to 2:22 PM, after the hand-over's mail)

- SEEN on close stills of the pushed film head from the player's eye (`pose_stills.py`, `--height=0.2
  --size=720`, crops enlarged 2 times; read by eye, STATED): a small dark tick at the tip of his right mouth
  corner (the viewer's left) with mouthSmileRight 1 alone and with mouthSmileRight 0.5 alone; with the
  laugh as pushed, with face C's weights and with face D's weights. NOT seen: all weights 0; the clench
  alone (1 and 0.7); mouthFrown 0.4 and 0.4 alone; mouthSmileLeft 1 alone. With the rest preset and with
  mouthShrugLower 0.6 alone the lip line's end has a short kink and no dark tick. With the rest preset plus
  today's smile mix (r17's B) the place shows a small pale nick. cheekSquint 0.9 and 0.9 alone: the lip
  line's end is a little darker; not a tick I can be sure of.
- So by my reading mouthSmileRight raises it. It is NOT from this builder's pushes: the same tick is seen at
  the same place on the build in `out/work/h8/base` (made from 5700592e, the game's head; STATED from my
  notes) with the same three weight sets.
- What it is in the mesh: UNKNOWN (not looked at: which triangles, the mouth bag or the lip's inner faces).
  Next: find the points at the corner's tip that mouthSmileRight moves, and look at the faces there from
  inside. `dot.sh` is replaced by these stills; it was not run.
- Sheets (every panel labelled on the picture; in `out/work/h8/sheets/`, sent to the lead 2:24 PM):
  `speck_0221_one_weight.jpg`, `speck_0220_mixes.jpg`, `speck_0222_base_vs_pushed.jpg`, `speck_0219_rest.jpg`.
  Commands: three runs of `pose_stills.py`, 64 s (6 stills), about 35 s (3), about 40 s (5).

### The smile, for the faces' owner (B257, point 2). Not built into any file

- Face D's numbers (STATED: the weights of my still `psmile3`): sal_cigarClench 1.0, mouthSmileLeft 1.0,
  mouthSmileRight 1.0, cheekSquintLeft 0.6, cheekSquintRight 0.6, mouthUpperUpLeft 0.3, mouthUpperUpRight
  0.3, and nothing else. Today's `faces.live.smileMix` is mouthSmile 0.7 and 0.7, cheekSquint 0.4 and 0.4.
- What it fades of the rest face (`sal.json`, presets, neutral): mouthFrownLeft 0.4 to 0, mouthFrownRight
  0.4 to 0, mouthShrugLower 0.6 to 0, by the smile's own share (at a full smile they are gone). The clench
  stays at 1.
- r17 on D: "a smirk"; "the lips are a tight slit with a hair line of teeth and the brows sit low"; from
  the front "the left fifth of the mouth is a dark slit with no teeth behind it". What I would try, on
  stills first (guesses, not built): for the brows, browInnerUp about 0.4 and browOuterUp about 0.3 and 0.3
  (A and C carry 1, 1, 1 and B and D carry none: that is why r17 saw the brows of B and D lower); for the
  slit, mouthUpperUp 0.5 to 0.6 and mouthLowerDown 0.2 to 0.3; the dark fifth is the tooth row ending
  short of the corner at mouthSmile 1 (the head's: the teeth's width, `mouthPartsWidthShare`).

### r17's faults in all eight pictures, and whose each is by my reading (STATED; none mended)

- Brows "stepped or sawn, with a small spike at the lower inner corner; the outer tail smears into the
  skin", flat, no strokes: the head's. The paint is by point, so its edge follows the mesh. The trials above.
- Irises "a hard-edged grey rectangle and a blocky, off-centre pupil": the head's. The rectangle, in one
  line: by my reading it is the builder's lamp mirrored in the eyeball, not paint (it stands at the same
  place on both eyes, and the eyeball has no highlight mesh); not proven by a still with the lamp moved:
  UNKNOWN. The blocky pupil is the eyeball's own paint by point.
- Side hair "saw-toothed, knobbly outline; the brown fades in blotches": the head's (my fringe; paint by
  point).
- "A small dark speck or tick just outside the corner" (viewer's left): the head's. r17 saw it in all
  eight, A and B too, so no raised weight of the proposal makes it. Read since: mouthSmileRight raises it
  (the part above); what it is in the mesh is UNKNOWN.
- "Dark slit where the right ear meets the head" (front views): the head's (the ears' sculpt). Cause UNKNOWN.
- The forehead's "thin sharp crease that stops dead at each brow" (A and C): the head's (the two forehead
  wrinkles of the sculpt under browInnerUp and browOuterUp at 1; the brow's lift covers their ends).
- "Upper lip drawn to a pinched point where it meets the cigar's end" (B and D): the head's (the cigar's
  hold; step 5's ground).
- In C, in r17's order: (a) teeth "an even, square, very white block", no lower teeth seen: the head's
  (`sal.json` teeth) and the weights (mouthLowerDown is 0); (b) "the fold on the left outer cheek ends in a
  hard dark hook", "pinched short ridges on the cheek above the cigar": the head's (cheekSquint 0.9 with
  mouthSmile 1 over the sculpt's folds); (c) "the cigar lies against the end of the teeth strip rather than
  between teeth", "its whole round butt end shows": the head's (B142, the end seen); (d) "a flat mauve slab
  with a straight upright left edge", "a lone pale lump at the lower left": the head's (tongue, mouth
  interior); (e) "lower lip's inner edge has a step just left of the cigar": the head's (the hold's
  collar); (f) "the iris is cut flat top and bottom to about a third": the weights (cheekSquint 0.9 with
  eyeWide 0.4).
- NOTHING SEEN by r17: teeth through a lip, a lip through the cigar, a lid through the eye.

r17's fault list, word for word (its Part 5; left and right are the viewer's; A = the laugh as pushed, B =
the rest face with today's smile mix, C and D = the two proposals; each from the player's eye and the front):

> In all eight pictures:
> - Both brows: lower and inner edges stepped or sawn, with a small spike at the lower inner corner; the outer tail smears into the skin. They lie flat on the skin; none hangs free or stands off as a block.
> - Both irises: a hard-edged grey rectangle and a blocky, off-centre pupil.
> - Side hair: saw-toothed, knobbly outline; the brown fades in blotches into the skin.
> - Left mouth corner: a small dark speck or tick just outside the corner.
>
> Per picture, in addition:
> - A, eye: forehead between the brows, a thin sharp crease that stops dead at each brow. Inside the mouth, a lone pale lump at the lower left and a flat mauve slab with a straight upright left edge. Lower lip's inner edge has a step just left of the cigar. Cigar's round end lies whole against the corner, not held by the lips. Pinched short ridges on the cheek above the cigar.
> - A, front: the same forehead crease, lip step and cigar end; inside the mouth a straight upright edge like the wall of a box. Dark slit where the right ear meets the head.
> - B, eye: upper lip drawn to a pinched point where it meets the cigar's end. Otherwise NOTHING SEEN beyond the four common items.
> - B, front: the same pinched point; dark slit where the right ear meets the head.
> - C, eye: forehead crease as in A. Fold on the left outer cheek ends in a hard dark hook; pinched ridges above the cigar. Lower lip step left of the cigar. Mauve slab with a straight left edge under the teeth. Iris cut flat top and bottom.
> - C, front: forehead crease, hard cheek fold, lip step, cigar end whole in front of the teeth strip; dark slit at the right ear.
> - D, eye: upper lip pinched to a point at the cigar's end. Otherwise NOTHING SEEN beyond the four common items.
> - D, front: left fifth of the mouth is a dark slit with no teeth behind it; pinched point at the cigar; dark slit at the right ear.
>
> Teeth through a lip, a lip through the cigar, a lid through the eye: NOTHING SEEN in any of the eight. An eye whose two sides do not match: NOTHING SEEN that I can be sure of.

And what r17 wrote keeps C from the copy K (its Part 4 (a), word for word; the lead's list (a) to (f) for C
is the lead's own numbering of these and of the C lines above):

> (a) Nearest to furthest: C, D, A, B. D and A lie close together: A shares K's open mouth and raised brows, D shares K's lifted corner and raised cheeks; I put D first of the two because its mouth and cheeks point the same way as K's. What most keeps C from K: (1) the brows, a flat strokeless patch with a thick inner hook hanging down where K has stroked strips with open inner ends; (2) the cheeks and eye surrounds, creased pads and pinched folds where K has round mounds with soft bags and a fan of fine folds; (3) the inside of the mouth and the teeth, an even square full-width strip over a flat mauve slab where K has rounded uneven teeth, a dark inside and a sliver of lower teeth, with the cigar gripped.

r17's whole answer is the lead's file `reviewer_r17.md` (2:03 PM); it is not copied into the repo.

### Head against shoulders: RULED (B258, 2:03 PM). The head's files keep their bytes

The whole head is made larger by ONE number, 1.18, at its mount, in the body's build (node
`sal_head_mount`, read from `body.json`). "Wider and not taller" is withdrawn and not built. The three lines
asked of me:
1. Lengths of mine in metres, in the head file's own axes: every point, every shape's move, the two eyeball
   nodes' places (40.3 mm each side; the eyes' middles 80.7 mm apart), the cigar node's place, its `rideM`
   moves (47 on the film head, 33 on the rough; at jawOpen 1: -0.6, -13.9, -10.7 mm) and its size (100 mm
   long, 15.62 mm in radius by `cigar_hold.py`; `sal.json` radiusM 0.0155). All of them hang under the node `head`, so a scale on the mount carries them.
   Whoever takes one OUT of the file and uses it in the room's metres multiplies by 1.18: the head's box (x
   -0.109 to 0.110, y -0.181 to 0.105, z -0.199 to 0.068), the neck's cut, the mouth's and the crown's
   places for the body's poses, and `rideM` if the game adds it in the room and not under the node
   (`src/faces/head.ts`: UNKNOWN, not read; not this folder's). `eyeTurnDegrees` and `blinkShutAt` are not
   lengths.
2. The faces' check and my four reads read the head FILE in its own metres (the lips' opening 26.68 mm,
   the F and V distance): their numbers stay. In the room each is 1.18 times as long.
3. No gate of mine reads the head inside the body's file (MEASURED by reading the three tests: they read
   `FACES_HEAD_DIR`'s two head files, `record.json` and `sal.json`). `tests/faces.body.sal.test.ts` is the
   body's; it was the one file skipped in the whole run.

The measure behind it (sent to the lead 1:58 PM). The rule: a crop of each copy with a grid in the
picture's own pixels (`gridcrop.py`), read by eye, K and P1's head within about 3 px, P1's whole figure
within about 8 px (STATED). (1) with the ears: the two ears' outer edges; (2) without: the widest row where
the outline is not an ear (the jowl rows), the skull rows with the hair beside it; (3) the crown to the
fold under the chin's knob and to the lowest skin on the middle line; (4) the middles of the two eyes'
openings, E. The built head: the same from the pushed film file's points at rest, flat
(`out/work/h8/hs_mesh.py`, MEASURED).

| | K (F1's copy, rest) | P1 (front figure, laughing, jaw open) | built |
| --- | --- | --- | --- |
| with the ears | 512 px = 2.69 E | 247 px = 2.31 E | 219.0 mm = 2.71 E |
| without: jowl rows | 455 px = 2.39 E | 220 px = 2.06 E | 184.8 mm = 2.29 E |
| without: skull rows with the hair | 463 px = 2.44 E | 225 px = 2.10 E | 199.1 mm = 2.47 E |
| crown to the fold under the knob | 555 px = 2.92 E | 280 px = 2.62 E | 218.5 mm = 2.71 E (the config's crease, STATED) |
| crown to the lowest skin | 645 px = 3.39 E | 314 px = 2.93 E | about 252 mm = 3.12 E |
| eyes' middles apart, E | 190 px | 107 px | 80.7 mm |
| with ears over height to the fold | 0.92 | 0.88 | 1.00 |

P1's whole figure: standing 1,490 px; the jacket's shoulder corners 530 px; the widest row just under them
575 px. Head with ears over shoulders: 0.466 (corners), 0.430 (the body's row); built 0.391 (the scene,
STATED) and 0.3654 (the body, STATED): factors 1.19 and 1.18. The body's first P1 pair (295 wide, 239 tall)
reached into the smoke and stopped at the open mouth's lower lip. `jawOpen` at 1 drops the chin's knob 34.9
mm (MEASURED). I read no picture of the built man with his body.

## Where it stands, in ten lines

1. The head as pushed (the one command on 1755c4ee, MEASURED): film sha256
   14d06cf9b8890fc9fa273553fc1dffd089a9fa182ff1b978b0742b68c21d304f, 17,777 points, 68 names; rough sha256
   bee4e7039e32b69ed98950780ee7676704fd6d21add44d1c980df56d9a4f9a25, 7,899 points, 53 names. Names, their
   order, the node extras, `_PART`, the paths and the one command are unchanged. The quick build gives the
   same bytes.
2. The tip before me (7f9ce8bc) built to the two sha256 the seventh wrote (MEASURED).
3. The fringe (B169, B226): mended in shape and paint, pushed (4ceb752e, merge e6aa005a). It is a `patch`
   relief with an outline, wavy edges and strokes. The lead shows the sheets to fresh reviewers. See "The
   fringe".
4. Step 6, the teeth for a shape alone: a new step, pushed for viseme_aa, viseme_FF and mouthLeft (2ce88fd7,
   merge 1755c4ee). By ruling B245 jawOpen is OFF the list. See "Step 6".
5. NOT MET (kit/14, section 9, every shape alone): 802 points in 39 rows. mouthRollLower 208 / 12.22 mm,
   mouthRollUpper 98 / 7.06, jawOpen 56 / 6.69, mouthLeft 25 / 4.07. The teeth cannot mend the two rolls.
6. The end seen (step 4 of my order): not tried. `end_seen.py` reads as before (film 38.2 mm2 at rest to
   52.8 at frame 68).
7. Step 5 (the lips at 068 and 170): not started; the lead has the proposal's numbers and said "not now".
8. The laugh, the smile and the brows (the manager's words of 1:26 PM): measured and proposed; then, by
   rulings B257 and the lead's word of 1:53 PM, the laugh's weights and four brow trials were built. Neither
   is on this branch. See "The last hour first" and "The laugh, the smile, the brows".
9. The rough head's count went 7,902 to 7,899 with the fringe; the lead was told before the push. The cause
   is found: see "The rough head's count".
10. The scene's owner was told of both head files that changed (1:17 PM: e6aa005a; 1:44 PM: 1755c4ee).

## What is pushed (all on `agent/blender-look`)

| Commit | What |
| --- | --- |
| 4ceb752e | The fringe: `sculpt.py` (relief kind `patch`, `strokes`), `build_head.py` (the lift and the hair's paint use the strokes), `sal.json` (the `fringe` relief), `labelled_sheet.py` (new), README lines |
| e6aa005a | Merge of main 5e51829b |
| 2ce88fd7 | Step 6: `build_head.py` `teeth_clear_of_the_lip_by_shape`; `sal.json` `teethClearOfLipByShape`; a README line |
| 1755c4ee | Merge of main 5786a043 |
| ae4461a8 and the commit after it | This hand-over |
| cefd6234, on `scratch/laugh-c` ONLY (the lead's word, 2:14 PM) | The laugh's nine numbers in `sal.json`; not on `agent/blender-look` |

Before every push: the approved folder clean, fetch, merge of origin/main as a command of its own with both
`-m` lines, `npx tsc --noEmit` exit 0, the gate (3 files, 14 tests), `npm run faces -- check` with no FAIL
(all MEASURED).

## What is NOT pushed and not done

- jawOpen in step 6: built and measured, taken off by ruling B245 (numbers in "Step 6").
- The two rolls, and the 25 points left in mouthLeft: not met.
- The end seen, step 5, the slit at rest, the hook at the nose's wing: not touched.
- The brows: four trials (B2 to B5), not pushed: three stretch rows got worse. `sal.json` on this branch
  holds the brow as it was. The patch is in "The last hour first".
- The laugh: face C's weights, commit cefd6234 on the hand-off branch `scratch/laugh-c`, not on this branch:
  the faces' check fails until the faces' owner bakes 92 rows again.
- The smile: face D's numbers are for the faces' owner. Nothing of it is in any file.
- The speck at the mouth corner (r17, all eight pictures): mouthSmileRight raises it, on the game's head
  too; what it is in the mesh is UNKNOWN. See "The last hour first".

## The fringe (4ceb752e), all MEASURED unless marked

What it is now: `sal.json`, relief `fringe`, kind `patch`: an `outline` of [y, z] points (front edge, top,
bottom), `fadeM` 0.008, `edgeWaves` (3 mm tall; 21 mm long along z, 27 mm along y), the x cut 0.082 to 0.076
only at z 0.012 to 0.004, `heightM` 0.008, and `strokes` (30 degrees, 16 mm long, depth share 0.45, light
share 0.4, bend 4 mm in 70 mm) in the lift and in the hair's paint.

Against the tip before me (7f9ce8bc), the worse first:
- Stretch p99: browOuterUpRight 1.600 to 1.604, browInnerUp 1.469 to 1.470.
- The rough head: 7,902 to 7,899 points. Its `cigar_hold.py` table moved in 25 rows (rest: in the flesh 14
  to 15, rays 9 to 10; jawOpen 1 rays 9 to 10, 28.74 to 28.77 mm; frame 131 ring deepest 8.00 to 15.62 mm).
  The film table is the same text.
- 1,233 point moves differ in 39 shapes (most 0.469 mm, cheekSquintRight). Cause in part: the old band lay on
  132 hidden skin points inside the eye sockets; the eyes' clearance now moves 618 points, not 661.
- SEEN from the player's eye: the outline is stepped (the mesh at the temple is 4 to 5 mm).
- The gains: film 3,053 positions (most 7.98 mm) and 3,036 colours differ; `_PART` 0; node extras equal;
  through 881 in 41 rows, the same; stretch median 1.708 to 1.698; jawForward 1.575 to 1.511; mouthStretchLeft
  2.612 to 2.594; jawOpen 3.375, viseme_aa 2.858, sal_cigarClench 2.129 the same; the mix jawOpen with
  mouthClose 2.028 to 2.002. `held_end.py`, `cigar_inside.py`, `end_seen.py`: the same text.
- Trials (work files, gone): A the outline alone; C the wavy edges with a lift of 8 mm and the x cut at the
  ear only, no strokes; D strokes in the lift only (barely seen); E strokes in the lift and the paint (seen
  as stripes): E is pushed. If reviewers name the stripes, C is the same relief with `strokes` taken out.

## The rough head's count (the cause)

`reduce()` in `build_head.py` uses Blender's collapse at a ratio of faces; the count is capped, not fixed. A
change of the film head's shape changes which edges fall. MEASURED: distinct places 7,508 to 7,506; skin
triangles 11,727 to 11,800; four trials gave 7,900, 7,897, 7,899, 7,899. Step 6 does not change it (it runs
before `reduce` and moves no rest position): 7,899.

## Step 6: the teeth give way in a shape alone (2ce88fd7)

What it is: `teeth_clear_of_the_lip_by_shape(H, label)` in `build_head.py`, run after
`teeth_clear_of_the_lip` on the film head and, for the rough head, before `reduce`. Numbers in `sal.json`,
`teethClearOfLipByShape`: `shapes` [viseme_aa, viseme_FF, mouthLeft], `parts` [teeth_upper, teeth_lower],
`ways` [back, in], `gapM` 0.0002, `mostM` 0.003. With a named shape at 1, a tooth (one island of the teeth's
mesh) with a point in the flesh, by the pass-through table's own ray rule, is tried WHOLE, 0.1 mm at a time,
straight back or toward the middle of the mouth, until no point of it counts and the points that counted are
0.2 mm clear. The shortest way is added to that shape's own moves of that tooth. A tooth that needs more than
3 mm is left where it was. No skin and no rest position is moved. The record's
`teeth_cleared_of_the_lip_by_shape` says what was done.

As pushed, against e6aa005a (MEASURED):
- WORSE: no number of the reads, the stretch table or the pass-through table. NEW and not a gain by itself:
  8 teeth move in each of the three shapes, each by its own amount (most 2.6 mm viseme_aa, 1.9 viseme_FF,
  2.7 mouthLeft), so neighbours can step; 480 point moves differ, film and rough alike. The side look (it
  holds mouthLeft 0.3) differs in 27 pixels of 268,800 on its still; rest, laugh, scowl in 0.
- Gains: through 881 points in 41 rows to 802 in 39; viseme_aa 37 / 2.15 mm to 0; viseme_FF 15 / 1.38 to 0;
  mouthLeft 52 / 4.07 to 25 / 4.07. `held_end.py`, upper teeth points in the held end (the ride with the
  lower lip): viseme_aa 1: 4 / 2.43 mm to 2 / 0.91; frame 131: 2 / 0.69 to 0; frame 178: 2 / 1.23 to 0.
  `cigar_hold.py` (film and rough), `cigar_inside.py`, `end_seen.py`: the same text. Stretch p99: 0 of 67
  rows moved. Rest positions, colours, `_PART`, node extras, names, counts: the same.
- SEEN on the teeth sheet (player's eye, before over after): no difference found by eye in viseme_aa and
  mouthLeft; in viseme_FF the upper row is seen in both.

One shape added at a time (the first variant: each tooth moved by the most any cleared point needs, back
only; MEASURED, through sum after each): viseme_aa 846 (aa 2 / 0.02 left); viseme_FF 831; jawOpen 784
(jawOpen 9 / 6.69); mouthLeft 748 (16 / 4.07); mouthRollUpper 729 (79 / 6.71; 5 teeth moved, 78 points not
cleared); mouthRollLower 708 (187 / 12.22; 4 teeth moved, 163 not cleared). Stretch moved in no row at any
step. That variant left teeth moved 3 mm and still in the flesh, so it was dropped for the whole-tooth rule.

The whole-tooth rule with all six shapes (not pushed): through 761 in 39 rows; jawOpen 56 / 6.69 to 15 /
2.81 (9 teeth: 6 back, 3 inward, most 3.0 mm); the two rolls: no tooth moved. WORSE with jawOpen in:
`cigar_hold.py` at jawOpen 1, film and rough, the upper teeth's "least clear mm" from the cigar 3.64 to 9.08
(the nearest upper tooth stands further from the cigar; B142 has the row ending at the cigar). SEEN: from
the player's eye no upper tooth is seen at jawOpen 1 before or after. RULING B245 (1:36 PM): jawOpen off.

Why the rolls are not met (MEASURED on the builder's dump, straight back to the mouth's inner wall):
mouthRollUpper, upper teeth: median 5.8 mm, most 11.8. mouthRollLower: lower teeth median 8.5, most 15.2;
upper teeth median 12.0, most 19.1; tongue median 6.2, most 7.2. My reading (STATED): the teeth cannot mend
the rolls; the lip's own roll would have to stop at the teeth. That moves skin, so the stretch table and the
faces' check must be read after it. Not started.

The points left in jawOpen and mouthLeft are the outer points of the rearmost upper teeth (x about 44 to 47
mm) against the cheek: straight back they need 6 to 140 mm; inward within 3 mm clears some.

## The laugh, the smile, the brows (as measured and proposed by 1:48 PM; what was built after it is in "The last hour first")

The mixes today. Laugh (`sal.json`, presets, "open laugh"): sal_cigarClench 0.7, jawOpen 0.78,
mouthSmileLeft 0.9, mouthSmileRight 0.65, cheekSquint 0.8 and 0.8, eyeWide 0.7 and 0.7, browInnerUp 1.0,
browOuterUp 1.0 and 1.0, mouthUpperUpLeft 0.2, mouthUpperUpRight 0.1. Smile (`config/showcase.json`,
faces.live.smileMix, not this folder's): mouthSmile 0.7 and 0.7, cheekSquint 0.4 and 0.4, added to the face
of the moment; on the rest face that is on top of mouthFrown 0.4 and 0.4, mouthShrugLower 0.6, clench 1.

The laugh against F1's copy. Read by eye on ruled crops, within about 2 pixels (STATED); E is the distance
between the eyes' middles (188 px on the copy, 130 px on the still from the player's eye).

| Read | F1's copy | built laugh | the proposal's still |
| --- | --- | --- | --- |
| brow's inner end, lowest point, against its outer end | 0.06 E higher | 0.16 E lower | as built |
| brow's thickness at the inner end | 0.14 E | 0.31 E | as built |
| mouth's corner against the mouth's middle | 0.08 E higher | 0.02 E higher | 0.068 E higher |
| eye's opening, tall | 0.106 E | 0.115 E | 0.09 E |
| upper row seen, wide by tall | 0.73 by 0.10 E | 0.54 by 0.043 E | 0.81 by 0.09 E |
| mouth's opening at the middle, tall | 0.27 E | 0.31 E | 0.24 E |

The proposal's weights (stills only, from the pushed head's own shapes):
- Laugh: jawOpen 0.55; mouthSmile 1.0 and 1.0; mouthUpperUp 0.6 and 0.6; cheekSquint 0.9 and 0.9; eyeWide
  0.4 and 0.4; clench and brows as today. WORSE on its still, SEEN: a small dark dot at his right mouth
  corner. Tried and dropped: cheekSquint 1.0 with eyeSquint 0.3 or 0.8 (the eyes shut to a line).
- Smile: mouthSmile 1.0 and 1.0, cheekSquint 0.6, mouthUpperUp 0.3 and 0.3, with the rest face's frown and
  shrug faded out while he smiles (the face player's or the config's, not this folder's). On its still: the
  corner level with the middle, a strip of the upper row 0.02 E tall, the eye 0.07 E, the dark dot too.

The brows. MEASURED on the mesh and the config at rest: eyes' middles 80.7 mm apart. The relief `brow` is a
`line`: [x, z] (0.0155, 0.021), (0.029, 0.0265), (0.046, 0.0265), (0.061, 0.019), `halfWidth` 0.0065,
`heightM` 0.0085, clay `hair`. So: inner end 24.8 mm inside the eye's middle (0.31 E; the copy 0.21 E,
STATED), outer end 20.7 mm outside it (0.26 E; the copy 0.43 E), 13 mm thick (0.16 E; the copy 0.14 E), and
it stands 8.5 mm off the skin. browInnerUp at 1 moves the skin there 18.5 mm (15.6 up).
- A trial (not pushed, `sal.json` put back): `heightM` 0 and nothing else. SEEN on the crop from the
  player's eye at rest: with 8.5 mm the brow is a thick block whose inner end hangs as a wedge with stepped
  edges; with 0 it is a band about half as thick on the picture with no wedge; the stepped paint edge stays.
- My naming of the dark band between the brows (the manager's M51; STATED, a reading): the brow's SHAPE.
  The lift carries the dark paint down the ridge's wall, seen from above; a ridge 8.5 mm tall with inner ends
  18 mm apart is what a light from above shades between. Whether the band at the light's height of 0.5 m is
  that shade: UNKNOWN (not drawn with the game's light). The normal: UNKNOWN. The smudges at the eyes' outer
  corners: none SEEN in the builder's light at rest; cause UNKNOWN.
- Proposal (not built): `heightM` 0.0085 to about 0.002; `halfWidth` 0.0065 to about 0.0045; the line's
  inner end from x 0.0155 to about 0.023 and its outer end from x 0.061 to about 0.072. It changes rest
  positions and colours on the forehead and so the rough head's count may move by a few points (see above):
  tell the lead the count before the push.

## Head against shoulders: the roads from the head's side (the lead's question of 1:50 PM; no build)

RULED since (B258): road (a), one number, 1.18, in the body's build. See "The last hour first". The text
below is my answer of 1:52 PM, kept as it was sent; its two factors (1.205 and 1.40) were before the
one-rule read, which gives 1.18 and 1.19.

The numbers on the table (STATED by the lead and by the sixth's width read below): the scene's sheet 8,
built 0.391 against P1's 0.471 (a factor of 1.205); the body's record by `shares.py`, built 0.3654 against
P1's 0.5122 (a factor of 1.40). The two rules do not agree, so the factor is not settled.

(a) The head made larger at its mount.
- As a scale on the node `head` in the scene (the head's files untouched): the cigar and both eyeballs are
  children of `head`, the shapes' moves and `rideM` are in the file's own axes, so all of it grows together.
  Nothing of the head's tables moves: the cigar's hold, the eyes, the teeth, the hair, the faces' check (it
  reads the file in the file's own metres), both point counts and both sha256 stay. No tool of mine runs
  again. My minutes: 0. What does move is outside the file: the neck's cut grows by the same factor against
  the collar (the body's to clear, B104, B186), the head's place over the collar, and the cigar's size in
  the room (`sal.json` cigar: lengthM 0.1, radiusM 0.0155; MEASURED by reading the file).
- As a scale inside the head's own file (one number in `sal.json`, applied at the end of the build to the
  points, the shapes' moves, the cigar, the eyeballs and `rideM`): the point counts and names stay if it is
  applied after `reduce` (before it: UNKNOWN). Every number read in millimetres moves by the factor: the
  four reads' tables, the pass-through depths, the faces' check (its pass line holds the lips' opening and
  the F and V distance in mm against 2aa71f1; the F and V distance would read worse by the factor). The
  gate holds one absolute length that I found (`tests/faces.head.test.ts`: the cigar's longest ride under
  0.1 m; far off at any factor on the table); the other tests of the whole run were not read for absolute
  lengths: UNKNOWN. The stretch table is a ratio and
  should stay. To run again: the one command, the four reads, the gate, the faces' check, `same_shape.py`,
  the labelled sheets; and the lead, the scene and the body are told first (the head's box and the neck's
  cut move). My minutes: about 40, if no test holds an absolute number; more if one does (a test is never
  weakened).
- My reading: the scale in the scene. It keeps every table of the head and the same bytes.

(b) The head left as it is, the shoulders narrowed (the body's): the head's files need nothing, as long as
the neck's cut and the head's place do not move. If the body's neck or collar is narrowed with the
shoulders, the head's neck ring would stand wider than the collar: then tell this owner first.

(c) Both by halves: from the head's side it is (a) by the scene's scale with a smaller factor (for the
scene's pair about 1.10 on the head and 0.91 on the shoulders); the step at the neck's cut is half as large.

The measure I would trust: WIDTHS ONLY, read the same way on F1, P1 and the built man: the widest row of the
head's skin with the ears left out, over the widest row across the shoulder corners of the jacket, both on
one picture from straight in front with the body upright. Why: a height needs the crown and the chin, and
the sixth wrote that the rule did not find P1's chin (P1's head reads 1.2343 wide for its height, F1's head
alone 0.844 and by `measure_face.py` 0.775, the built head 0.791: P1's height read is doubtful, STATED).
Two cautions. First, the camera: the head stands nearer the player than the shoulders, so from 1.2 m the
head reads wider than in a flat front view (10 cm nearer is about 9 per cent); read the built man both flat
(orthographic) and from the player's eye and say which. Second, one rule for both teams: run `shares.py`
(the body's rule, which gave 0.5122 and 0.3654) on the scene's picture too, or the scene's rule on the
body's, before any scale is chosen.

## What failed or was dropped (do not try again as it was)

- Fringe trial D: strokes in the lift only. Barely seen.
- Step 6, each tooth moved by the most any cleared point needs: teeth moved 3 mm and still in the flesh.
- Step 6 on the two rolls within 3 mm: no tooth clears whole.
- Step 6 on jawOpen: ruled off (B245) until the laugh is mended.
- Laugh with cheekSquint 1.0 and any eyeSquint: the eyes shut.

## Every command, with its minutes (MEASURED on this machine, 4 cores, 7 GB)

| Command | Time |
| --- | --- |
| `bash pipeline/blender/look/rebuild_all.sh --only=ict_facekit` (the one command) | 3 min 53 s; 2 min 58 s on its last run (2:08:48 to 2:11:46 PM) |
| `.tools/blender/blender --background --factory-startup --python pipeline/blender/look/build_head.py -- config/showcase.json Sal ict_facekit <out> --stills=presets --through --export` (a quick build with the four stills; the same sha256) | 33 s |
| the gate: `FACES_HEAD_DIR=out/work/look/ict_facekit npx vitest run tests/faces.head.test.ts tests/look.winding.test.ts tests/look.clay.test.ts` (3 files, 14 tests) | 2 s |
| `npm run faces -- check` (needs `npm run faces -- fetch` once, free) | 10 s |
| `cigar_hold.py` (film and rough), `held_end.py`, `cigar_inside.py`, `end_seen.py` on one head with the six frame mixes | 1 min 21 s together |
| `pose_stills.py -- <glb> <out> "<tag>:<mix>" ... --views=player --height=0.16 --size=520`, six mixes | 54 s |
| `python3 pipeline/blender/look/labelled_sheet.py presets <F1 copy> <stills 1> <stills 2> <out folder> <tag>` (the two blind JPEGs and the key) | 3 s |
| `npx tsc --noEmit` | about 20 s |
| `npx vitest run` (whole, alone) | 9 min 43 s |
| `npx vitest run tests/faces.test.ts tests/faces.live.test.ts tests/pipeline-faces.test.ts` (what a preset can break; run it alone, beside a build two of them time out) | about 20 s |
| `bash out/work/h8/reads_laugh.sh` (the four reads with two mixes) | about 1 min |
| `python3 out/work/h8/hs_mesh.py <head.glb>` (the head's widths and heights from the file) | 1 s |

Start a long command so that it lives on: `(set -m; (<command> > log 2>&1) &)`, then wait until
`pgrep -f rebuild_all.sh` prints nothing before reading the files. To see the builder's own arrays, set
`LOOK_DUMP=<file.npz>` on a quick build.

The whole run (MEASURED): `npx vitest run`, 1:50:52 to 2:00:35 PM MT, 9 min 43 s, exit 0: 143 files passed,
1 skipped (`tests/faces.body.sal.test.ts`, its 8 tests); 1,553 tests passed, 8 skipped. It ran on the tree
of ae4461a8, which is 1755c4ee plus this file only; the head files in `out/work/look/ict_facekit/` were the
pushed ones. Beside it ran only small reads (picture crops, one read of the head file, a `git log` loop):
no Blender and no build. It was NOT run again after the merge of main before the last push: the gate, the
faces' check and `tsc` were.

## Exact next steps for a fresh owner

1. Read this part, then "What failed" here and in the four parts below. Build with the one command and
   check the two sha256 in line 1.
2. The brows: start from `brow_B5.patch` ("The last hour first"). First bring stretch p99 of browInnerUp,
   browOuterUpLeft and browOuterUpRight back to 1.470, 1.605 and 1.604 or under; then strokes; then the
   stepped edge. On a labelled sheet beside F1's copy, the base row in the config's clay colour (B235). Tell
   the lead the rough head's count (7,901 with B5) before a push.
3. The laugh: the weights are on `scratch/laugh-c` (cefd6234) and land with the faces' owner's bake. After
   that, r17's list for C in its order, (a) to (f), in "The last hour first". After any change of a preset
   run the three faces' tests in the commands table and `npm run faces -- check` BEFORE a commit. The smile's
   mix is the faces' owner's.
4. Step 6 for the rows still open, one shape at a time, each read after it: mouthRight 32 / 3.38, viseme_E
   29, viseme_O 26 / 4.21, viseme_U 25 / 4.32, the smiles 24 each, viseme_I 24, mouthFunnel 20, viseme_SS 16.
   Add a name to `teethClearOfLipByShape.shapes`. jawOpen only after the laugh is mended (B245).
5. The rolls: stop the lip's own roll at the teeth (skin). Read stretch first and last; if it rises, say so
   first and do not push without the lead's word.
6. The end seen: only when the teeth make room at the held end; the aim is `end_seen.py` 0 mm2 in every row.
7. Step 5 (the lips at 068 and 170): the seventh's proposal below; the lead has its numbers; a ruling first.
8. If the head's file changes, tell the scene's owner (copy the lead) with the commit and the two sha256.

## Work files (git-ignored, on this builder's machine only; a fresh clone does not have them)

`out/work/h8/`: builds `now` (7f9ce8bc), `E1` (e6aa005a), `T1` (1755c4ee), `S1` to `S7` (step 6, a shape
at a time), `B0` (brow `heightM` 0), `B2` to `B5` (the brow trials), `QL` (the laugh's quick build), `hs/`
(the ruled crops of K, P1 and the trials), `set_brow.py`, `set_laugh.py`, `brow_trial.sh`, `brow_sheet.py`,
`reads_laugh.sh`, `hs_mesh.py`, `dot.sh` (not run), `brow_B5.patch`, `laugh_C_cefd6234.patch`, `base` and `base_clay` (5700592e, untouched and in the config's clay
colour for the sheets, B235); tools `same_shape.py` (two files: positions, colours, `_PART`, every shape's
moves), `stretch_diff.py` (two records: stretch rows worse first, the through sums), `reads.sh` (the four
reads with the six frame mixes), `need.py` (how far each tooth point must go back), `six_sheet.py`,
`ab_sheet.py`, `gridcrop.py` (a ruled crop to read places by eye); sheets in `sheets/`. The lead has the
tools as files in the hand-over mail. None is needed to build the head.

# The earlier hand-over, kept whole: head_builder_seven (11:28 AM to 1:13 PM)

# Hand-over: Sal's head (pipeline/blender/look), head_builder_seven

FIRST LINE (the lead's point 4, B212): ONE CLAY IS DONE AND PUSHED. The skin's colour is read from
`config/look.json`, `materials.clay.colourA` (`#d9a08e`), in a build of its own with no change of shape.

Written 2 December 2026, Mountain Time. Branch `agent/blender-look`. This builder worked from 11:28 AM to
1:13 PM. The hand-overs of head_builder_six, five and four are kept whole below this one. Every number is
marked MEASURED (a command printed it), STATED (set by hand, read by eye or taken from a message) or
UNKNOWN. Nothing here says a face is good or finished: the lead gives the frames to fresh reviewers. No mouth
shape is proven by a talking clip. The stills named here are Blender stills made by `pose_stills.py` or by the
one command, not the game's frames.

## Where it stands, in nine lines

1. The game stays on the head of 5700592e. No head is called passed. Reviewers r10 and r11 (11:51 AM, B203)
   kept the tip as the head to work on and named what is broken on it; the list is in "What the reviewers
   named" below.
2. The head as pushed (the one command on the tip): film sha256
   6784b3a5b96c5471714168a55cddac5f3afe1d4c5092b0d29f00ed4903bd4de5, 17,777 points, 68 names; rough sha256
   155fc8b5f002b4dcc59e1482197ccfe49c594fd7d94d98390b5a4f1231fac6a0, 7,902 points, 53 names (MEASURED).
   Names, their order, the node extras and `_PART` are unchanged.
3. Step 4 (the dent under the lower lip): done and pushed (7e3f4f23). Numbers in "Step 4".
4. Step 5 (the fold at frame 68, the tip of cigar through the upper lip): tried, SWITCHED OFF by ruling B219.
   The rule is in the code and does nothing. The whole table is in "Step 5". It is not put on without a
   ruling.
5. Step 6 (the teeth for every shape alone): NOT started. It goes to the next owner.
6. Step 7 (the fringe): four trials on three sheets, nothing of it in `sal.json`. By ruling B226 it is OPEN
   and is the next head builder's first piece. See "The fringe".
7. One clay: done and pushed (0b16e701), with `tests/look.clay.test.ts`. See "One clay".
8. A new measure, `end_seen.py`: how much of the cigar's held end is seen bare from the front. By the lead's
   word (B212, point 3) it is the measure the next gate uses for the end.
9. The scene's owner was told of every head file that changed (12:01 PM: e514dbbc; 12:30 PM: e4126a14).

## What is pushed (all on `agent/blender-look`)

| Commit | What |
| --- | --- |
| 7e3f4f23 | Step 4: the rule `even_under_the_lip` (`build_head.py`) and `sculpt.evenUnderTheLip` (`sal.json`); `end_seen.py`; a README line |
| e514dbbc | Merge of main c4e55ec7 |
| 6f21a7e7 | Step 5's rule `lips_out_of_the_cigar`, switched off: `sal.json` has no `cigar.lipsHold.neverDeeper` key; the numbers tried are under `neverDeeperTried`, which the builder does not read |
| 0b16e701 | One clay: `build_head.py` reads the skin's colour from `config/look.json`; `tests/look.clay.test.ts`; README lines |
| e4126a14 | Merge of main 02c76266 |
| (this commit) | `sculpt.py`: the option `lean` on a band's fade (unused; the built head is the same bytes); this hand-over |

Before every push: the approved folder clean, fetch, merge of origin/main as a command of its own with both
`-m` lines, `npx tsc --noEmit` exit 0, the gate, `npm run faces -- check` with no FAIL (all MEASURED).

## What is NOT pushed and not done

- Step 6, the teeth for every shape alone (the five worst rows first, then viseme_FF). Not started. The five
  worst rows on this head (MEASURED, points through and deepest): mouthRollLower 208 / 12.22 mm,
  mouthRollUpper 98 / 7.06 mm, jawOpen 56 / 6.69 mm, mouthLeft 52 / 4.07 mm, viseme_aa 37 / 2.15 mm. Sum 881
  in 41 rows.
- The reviewers' item 2(a) (the cigar's inner end seen whole with no lip over it) and 2(c) (a short dark slit
  at rest at the lip line): not mended.
- Item 2(b) (the notch with a pointed tip at the upper corner of the cigar's end at frames 068 and 170): not
  mended; step 5 is off.
- The brows (flat dark blocks with stepped edges) and the dark upright band at the side of the forehead: not
  mended. Both are paint by the point on reliefs with hard masks ("brow", "fringe").
- The hook at the nose's wing: not mended. A possible mend is a top limit on the collar's fade
  (`cigar.lipsHold.fadeUpDownM`, 0.014), not tried.
- A base row for the blind sheets painted with the config's colour: not made. Since one clay the two built
  rows of a blind sheet differ in colour and in shape at once (the base keeps `#ce9e8e`). It needs one build
  of 5700592e's builder with the one colour line changed (about 3 minutes) and the lead's word, because it
  would be a recoloured copy of the base.
- The game's own frames of this head: not mine; the scene's owner makes them.

## Step 4 (the dent): the tip before me (2a7f5f47) to step 4 (6cda1ced), all MEASURED, the worse first

- WORSE: `cigar_hold.py`, the rays from the cigar's rim that end in flesh and the deepest of them: film
  jawOpen 0.25 10 rays / 13.84 mm to 11 / 18.10 mm; rough rest 8 / 12.78 to 9 / 19.28; rough jawOpen 0.25
  9 / 13.76 to 10 / 18.04. Stretch p99 mouthDimpleRight 1.466 to 1.467. The mouth check's lower lip points
  66 to 64.
- SAME: jawOpen 3.375, viseme_aa 2.858, median 1.708; through 881 in 41 rows; `held_end.py`,
  `cigar_inside.py` and `end_seen.py` row for row; gate 12 of 12; faces' check no FAIL (31/31, 25/25, 30/30;
  lowest 0.645, median 0.782); 17,777 and 7,902 points; 68 and 53 names.
- BETTER: the turn of the outline at the groove's bottom (degrees): frame 52 75.8 to 68.0; frame 174 77.5 to
  67.8; frame 167 77.6 to 72.3; jawOpen 1 83.1 to 62.5 (rest 64.5 to 65.9, a little worse). sal_cigarClench
  2.139 to 2.129. mouthRollLower's deepest point through 13.66 to 12.22 mm. 43 points changed, 26 of them
  whole.
- The one more ray (the lead's point 1 of B212, logged in B219): it leaves the rim ring (3 mm inside the
  node) at 288 degrees round the cigar and starts in the lower lip's flesh in both heads. Before step 4 it met
  no face in 30 mm and was counted free; now it meets the skin's inner face at 18.10 mm, 27 mm left of the
  middle, at the groove's left end where the rule fades out (26 to 34 mm). Its neighbours: at 270 degrees
  11.67 to 8.92 mm, at 252 degrees 7.93 to 7.54 mm. The cigar's own bedding (15 points near, 4.39 mm) is
  unchanged.

## Step 5 (the fold at frame 68): tried, SWITCHED OFF (B219)

The rule: `lips_out_of_the_cigar(H)` in `build_head.py`, called after `even_under_the_lip(H)`. For every
shape it pushes a skin point that the shape carries deeper into the cigar than the clench left it back out
to a margin. It runs only with a key `cigar.lipsHold.neverDeeper` (`marginM`, `anglesDeg`) in `sal.json`.
There is none. MEASURED: with the rule off the build is step 4's, byte for byte.

The one carried furthest: margin 1.5 mm, 90 to 130 degrees round the cigar (0 the corner, 90 up, 180 the
middle of the face, 270 down). Against step 4, all MEASURED, the worse first:

- WORSE, the open jaw's rows: the opening over the cigar seen from the front (`cigar_hold.py`, "front, over
  it"): film jawOpen 1 20.2 to 20.8 mm2 (10.5 mm tall); rough jawOpen 1 10.0 mm / 17.2 mm2 to 11.0 / 22.2;
  rough jawOpen 0.75 10.8 to 12.0 mm2; rough viseme_aa 8.5 mm / 12.0 mm2 to 9.0 / 15.0.
- WORSE: the upper lip's bedding at its thinnest: film jawOpen 1 3.46 to 0.85 mm; rough 3.05 to 0.06 mm.
- WORSE: stretch p99 viseme_aa 2.858 to 2.879 and 22 more rows, among them mouthRollLower 1.931 to 2.303,
  mouthShrugLower 2.422 to 2.612, mouthPucker 2.220 to 2.376, mouthLeft 3.044 to 3.180, viseme_U 2.495 to
  2.579; the median 1.708 to 1.738.
- WORSE: through, mouthLeft 52 to 53 (the sum 881 and the 41 rows the same). Rays in flesh: viseme_CH 10 to
  13, viseme_FF 9 to 10.
- WORSE, SEEN at frame 068: a flap of upper lip with a hard straight edge beside the cigar.
- BETTER: stretch p99 jawOpen 3.375 to 3.314. `cigar_inside.py`, lip points inside the cigar between 135 and
  225 degrees: frame 68 9 (5.9 mm deep) to 0; frame 170 3 (1.0 mm) to 1 (0.3 mm); viseme_U 15 to 0; frame 49
  2 at 1.0 mm to 2 at 0.2 mm. All round: frame 68 139 to 117, frame 170 116 to 111, frame 49 108 to 104, rest
  109 the same. `end_seen.py`, the held end seen: rest 38.2 mm2 the same, frame 49 46.5 the same, frame 170
  45.0 to 42.0, frame 68 53.2 to 44.0 mm2; the bare wall begins 3.0 mm inside the node in every row of both.
- SAME: gate 12 of 12; faces' check no FAIL.

The other variants (stretch p99 against step 4; MEASURED):

| Margin, angles | jawOpen (3.375) | viseme_aa (2.858) | SEEN at frames 068 and 170 |
| --- | --- | --- | --- |
| 0.5 mm, all round | 3.440 | not kept | dropped for the open jaw |
| 0.5 mm, 110 to 150 | same | same | the tip at 068 still there |
| 0.5 mm, 90 to 130 | 3.309 | not kept | three slivers at 068 |
| 1.5 mm, 80 to 105 | 3.440 | not kept | dropped for the open jaw |
| 1.5 mm, 92 to 115 | 3.397 | 2.876 | no tip |
| the same, only points the clench left outside | 3.407 | not kept | dropped; the option is out of the code |
| 1.0 mm, 90 to 130 | 3.309 | 2.862 | one small sliver at 068 |
| 1.5 mm, 90 to 130 | 3.314 | 2.879 | no tip or sliver; the flap at 068 |

The four rows of the picture `step5_close.jpg` (sent to the lead at 12:22 PM; close stills of frames 068 and
170, the cigar's upper inner rim), top to bottom, SEEN:
1. Step 4: a pointed tip and a notch at 068, a smaller one at 170.
2. 0.5 mm, 110 to 150 degrees: the tip at 068 still there; a thin dark line at 170.
3. 0.5 mm, 90 to 130 degrees: three slivers at 068; none at 170.
4. 1.5 mm, 90 to 130 degrees: no tip and no sliver at 068 or 170; the flap at 068.

PROPOSAL (my reading, NOT tried): what a next owner would try first for the tip through the upper lip at
068 and 170 that does not cost the open jaw. Keep the 90-to-130 window (it is the one that made jawOpen's
stretch smaller), and narrow WHAT is pushed instead of how far: only the upper lip's points on the middle
side of the cigar, and only in the shapes that bring the lip toward the cigar (viseme_U, viseme_RR,
viseme_O, mouthPucker, mouthFunnel), so that jawOpen, viseme_aa and the rows that open the mouth are not
touched at all. The measure that would show it: `cigar_inside.py` between 135 and 225 degrees reads 0 at
frames 068 and 170, while stretch p99 stays at or under jawOpen 3.375 and viseme_aa 2.858, and
`cigar_hold.py` "front, over it" at jawOpen 1 stays at or under 20.2 mm2 (film) and 17.2 mm2 (rough); and no
flap is SEEN in close stills of 068 (`--height=0.07 --size=700`).

## The held end seen (`end_seen.py`), the next gate's measure for the end

`python3 pipeline/blender/look/end_seen.py <head.glb>... [--mix=name:shape=v,...]` (no Blender, 6 s a file).
It reads how much of the cigar's wall from its end to the node at the lips is seen bare from the straight
front. The next gate (B212, point 3): "held end seen" 0 mm2 and "bare wall begins" at or past the node, in
every row. Today (MEASURED; the same on the tip, on step 4 and now):

| Row | Seen, mm2 | Share of the held end |
| --- | --- | --- |
| rest | 38.2 | 0.65 |
| frame 49 | 46.5 | 0.79 |
| frame 170 | 45.0 | 0.77 |
| frame 68 | 53.2 | 0.91 |
| frame 174 | 45.0 | 0.77 |
| jawOpen 1 | 48.5 | 0.83 |

The held end is 5 mm long (from -5 mm to the node), 2.5 mm of it across is seen, and the bare wall begins
3.0 mm inside the node. On the base (5700592e) the held end is 24 mm long: rest 94.8 mm2 / 0.27, frame 49
297.5 / 0.84, frame 170 187.5 / 0.53, frame 68 275.8 / 0.78, frame 174 261.0 / 0.73, jawOpen 1 355.5 / 1.0;
bare from 18.0 mm inside.

WHAT A LONGER `cigar.insideM` MEETS FIRST: THE TEETH. The held end is short (`insideM` 0.005) because
head_builder_six took it out of the teeth: on 5700592e, with the held end 24 mm long, 58 upper and 12 lower
teeth points lay inside the cigar at rest; now 0 and 0 (`held_end.py`; STATED from head_builder_six's
hand-over, read again by me on step 4's head at rest, jawOpen 1, viseme_aa 1 and frame 68: 0 and 0, MEASURED). A longer held end goes back into the teeth
before any lip covers it. So the end seen (item 2(a)) is not mended by `insideM` alone: first the teeth
beside the cigar must make room (step 6), or the lips must close over the end (the freed middle side,
`innerSideFreeDeg` [90, 160], is why no lip lies over it). Do not try a longer `insideM` blind. I did not
try it.

## How far the collar reaches up the face (the nose's wing)

MEASURED, the tip against the base, skin points 10 to 34 mm left of the middle: `sal_cigarClench` differs by
up to 3.36 mm at 33 to 38 mm under the eyes' line, 2.28 mm at 28 to 33, 1.01 mm at 23 to 28, 0.28 mm at 18
to 23. The highest point that differs by more than 0.2 mm lies 22.3 mm under the eyes' line. In posed frames
the difference is up to 4.11 mm (rest), 8.31 mm (frame 68), 10.17 mm (frame 49). So the collar does reach the
nose's wing. Possible mend, not tried: a top limit on the collar's fade (`fadeUpDownM`).

## One clay (B212 point 4, B219 points 2 and 3)

- `build_head.py` reads `materials.clay.colourA` of the repo's `config/look.json` and paints the skin part's
  points with it (`hex_linear`, `CLAY_FROM`; the record carries `clay_skin`). It was a number in the builder,
  linear (0.62, 0.34, 0.27) = `#ce9e8e`.
- MEASURED: skin points that carry the config's colour: film 0 of 11,701 before (7,961 carried `#ce9e8e`),
  8,017 after; rough 0 of 6,135 before (4,064), 4,120 after. Why 56 more points are plain skin is UNKNOWN.
  COLOR_0 differs on 10,155 points (film) and 5,408 (rough); `_PART` on 0.
- MEASURED: no change of shape: positions that differ 0, index lists 0, moved points 0 over 68 and 53
  shapes; node extras equal; the stretch and pass-through tables row for row.
- Paints mixed from the skin's colour, which moved with it: the lips' tint (0.5, 0.21, 0.19 at shares 0.75
  and 0.6), the nostrils' shade (times 0.38), the thumb marks' shade, the fades into the hair's clay at the
  brows and the fringe. Not moved: the hair's clay, eyes, teeth, tongue, cigar.
- `tests/look.clay.test.ts` (mine by the lead's word, beside `tests/look.winding.test.ts`): reads the built
  head's skin points against the config; it skips when no built head is on the machine and says so in its
  name. It fails on step 4's head, as it should.
- The sheet `one_clay_before_after.jpg` (sent 12:29 PM), boxes by eye, mean L*, a*, b* (MEASURED): forehead:
  F1's copy 77.8, 10.2, 14.7; before 72.2, 15.3, 14.9; after 73.8, 18.5, 17.3. Cheek: copy 52.6, 19.4, 18.0;
  before 73.9, 16.2, 15.6; after 75.7, 19.6, 18.1. Further from the copy after: forehead a* and b*, cheek L*.
  The copy's cheek box lies on the side away from its light (SEEN). The built heads stand under the builder's
  still light; whether that is F1's light is UNKNOWN.

## The fringe (step 7): OPEN, the next head builder's FIRST piece (ruling B226)

THE MEASURE (B226): F1's copy. SEEN on it: hair at each side from above the brow's height down to the ear,
with strokes in it, its front edge NOT joined to the brow. What the reviewers named on the built head, and
what is open: a dark upright band at the side of the forehead, joined to the brow's outer end.

What it is: the relief "fringe" in `sal.json` (`sculpt.reliefs`, kind band): the head's own points painted
with the hair's clay and lifted 7 mm along the normal (`heightM` 0.007). Four straight fades in the
builder's frame: front, 12 to 32 mm behind the eyes' plane; top, height 42 down to 26 mm; bottom, -60 to
-40 mm; side, |x| 82 to 76 mm. Because of the 7 mm lift every change of it is a change of shape at the
temples, not paint alone.

Nothing of the trials is in `sal.json`; the built head is e4126a14's (film 6784b3a5). Four trials, each a
quick build with one text swap in `sal.json` that was put back. All MEASURED against the head now (film
file unless said); the stretch and pass-through tables against step 4's.

| Trial | Positions that differ | Colours that differ | Point moves that differ, summed over the 68 shapes | Stretch p99 worse | Rough head's points |
| --- | --- | --- | --- | --- | --- |
| lean 1.0 over +5 mm (front fade) | 309 | 284 | 5,661 | browOuterUpRight 1.600 to 1.604 | not read |
| lean 2.0 over +12 mm (front fade) | 246 | 222 | 4,369 | browOuterUpRight 1.600 to 1.604 | not read |
| front fade 12-to-32 mm moved back to 30-to-50 mm | 799 | 774 | 16,068 | browOuterUpRight 1.600 to 1.604 | 7,901 (now 7,902) |
| top 42-to-26 mm lowered to 30-to-14 mm | 398 | 377 | 5,247 | none | 7,901 (now 7,902) |

In all four: median 1.708, jawOpen 3.375, viseme_aa 2.858, through 881 in 41 rows, the node extras: the
same. By how much the shapes' moves differ is UNKNOWN (only counted). THE ROUGH HEAD LOSES ONE POINT in the
last two (7,902 to 7,901; the limit is 8,000): a count changes, so the lead must be told before any push of
it. Why is UNKNOWN (my guess, not measured: the thinning of the mesh falls out differently).

- The lean (`sculpt.py`): a band's mask may carry `"lean": {"axis": "z", "per": 1.0, "at": 0.005}`: past the
  height `at` the fade's line moves back `per` metres a metre. No relief uses it. MEASURED: with the option
  in the code and no key the two files are the same bytes as before. SEEN from his left: the block's upper
  front corner is cut off on a slant; the lower front edge and the level bottom edge stay straight. SEEN
  from the player's eye: the upright band joined to the brow's outer end is still there; little changes.
- THE DROPPED FIRST TRY: a lean at every height (no `at`): below the eyes' line the band came forward over
  the cheek (SEEN). Dropped; not on the sheets.
- The front fade moved back to 30-to-50 mm. SEEN from his left: a strip of skin lies between the brow's end
  and the block; the block begins before the ear; its front edge is upright and straight. SEEN from the
  player's eye: the band no longer joins the brow's outer end; a narrower dark band stays at each side of
  the head beside the eye.
- The top lowered to 30-to-14 mm. SEEN from his left: the block's level top edge lies at the brow's height.
  SEEN from the player's eye: the band still joins the brow's outer end.
- Sheets (sent to the lead; on this machine in `out/work/h7/sheets/`): `fringe_trial.jpg`,
  `fringe_trial_close.jpg` (the two leans), `fringe_trial_2.jpg` (the front fade moved back, the top
  lowered), each beside F1's copy, with labels.

PROPOSAL (mine, for the next owner; the lead rules how much hair is seen):
1. FIRST the front fade moved back (12-to-32 mm to about 30-to-50 mm). It is the one trial after which the
   band is SEEN parted from the brow's end from the player's eye, which is what B226 names. Its cost
   (MEASURED): 799 points of the film head change place and 774 change colour; browOuterUpRight's stretch
   1.600 to 1.604; the rough head 7,901 points. Try 20-to-40 mm as well: fewer points, and see whether the
   band still parts from the brow.
2. The lower top second, and only together with the first: alone it costs 398 points and leaves the join
   (SEEN). It goes away from F1's copy, where the hair begins ABOVE the brow's height.
3. Not tried, for the strokes and the straight front edge: a front fade that is not a plane (the lean with
   `at`, on top of the moved fade) and a lift that is not flat. F1's copy shows strokes; the relief has none.
The measure that would show it: a labelled sheet from the player's eye and from his left beside F1's copy
(`pose_stills.py ... "rest:sal_cigarClench=1" --views=player,left --height=0.44 --size=720`, 20 s), the
count of positions that differ (`out/work/h7/same_shape.py`, a work file; or read both files' POSITION), the
stretch table with no row worse, the rough head's count told to the lead.

## What the reviewers named on this head (B203, 11:51 AM) and my reading of the cause

| Item | Cause (my reading) | Whose next |
| --- | --- | --- |
| 2(a) the cigar's inner end seen whole, no lip over it | shape: `cigar.insideM` 0.005 and the freed middle side (`innerSideFreeDeg` [90, 160]) | next owner, after step 6 |
| 2(b) a notch with a pointed tip at the upper corner of the cigar's end, frames 068 and 170 | shape: the rim goes through the upper lip | next owner; step 5 is off, see the proposal |
| 2(c) a short dark slit at rest at the lip line | shape; cause UNKNOWN | next owner |
| brows as flat dark blocks with stepped edges | paint by the point, relief "brow" with a hard mask; the mesh's size | next owner |
| a hard-edged dark upright band at the side of the forehead, joined to the brow's outer end | paint and lift, relief "fringe" with straight masks | next owner, FIRST (B226), see "The fringe" |
| a straight-edged mouth opening at 068; the mouth's inside as a block; the white tooth block | shape and the mesh's size; UNKNOWN | next owner (step 6 for the teeth) |
| dots on the cheek | UNKNOWN | next owner |
| a hook at the nose's wing | the collar's reach | next owner (`fadeUpDownM` top limit) |
| a grey ring at the neck | the scene's | the scene's owner |

SEEN on F1's copy (a copy in `out/work/look/ref/F1.png`, never the approved file): at rest no teeth are
seen, the upper lip lies on the cigar's top, the lower lip under it, the inner end is not seen (it goes in
between closed lips; a short dark shadow at the lip line). At the laugh the upper teeth's row is seen, its
last seen tooth just above the cigar's top where it goes in; no teeth under the cigar; the upper lip runs
over the cigar's top at the corner; the end is not seen; the lower lip wraps up round the underside.

## What failed (do not try again as it was)

- The even rule before the collar (my t4a): the collar undid it.
- Step 5 all round (0.5 mm), 80 to 105 degrees (1.5 mm), 92 to 115 degrees (1.5 mm), only the points the
  clench left outside: jawOpen's stretch rose (3.397 to 3.440).
- Step 5 at 1.5 mm, 90 to 130 degrees: the table above; a flap at 068.
- The fringe's lean at every height: the band came forward over the cheek. The lean with `at` and the
  lowered top alone: the band still joins the brow's end (SEEN).
- Everything in head_builder_six's and five's "What failed" below still stands.

## Every command, with its minutes (MEASURED on this machine, 4 cores)

| Command | Time |
| --- | --- |
| `bash pipeline/blender/look/rebuild_all.sh --only=ict_facekit` (the one command: both files, the record, the stills) | 2 min 42 s to 2 min 50 s |
| `.tools/blender/blender --background --factory-startup --python pipeline/blender/look/build_head.py -- config/showcase.json Sal ict_facekit <out> --through --export` (a quick build, no stills, the same sha256) | 22 s |
| `FACES_HEAD_DIR=out/work/look/ict_facekit npx vitest run tests/faces.head.test.ts tests/look.winding.test.ts tests/look.clay.test.ts` (the gate: 3 files, 14 tests) | 2 s |
| `npm run faces -- check` | 10 s |
| `python3 pipeline/blender/look/end_seen.py <glb> --mix=...` | 6 s a file |
| `cigar_hold.py` (film and rough), `held_end.py`, `cigar_inside.py`, `end_seen.py` on one head, all rows | about 1 min 30 s together |
| `pose_stills.py -- <glb> <out> "<tag>:<mix>" --views=player,three --height=0.15 --size=560` | 10 s a still |
| `npx tsc --noEmit` | about 20 s (STATED, not timed) |
| `npx vitest run` (whole, alone) | 10 min 4 s |

Start a long command so that it lives on: `(set -m; <command> > log 2>&1 &)`, then wait until
`pgrep -f rebuild_all.sh` prints nothing before reading the files.

The whole run before this hand-over (alone on the machine, 12:34 to 12:44 PM, on e4126a14 plus the unused
`lean` option; MEASURED): 143 files passed, 1 skipped (144); 1,553 tests passed, 8 skipped (1,561). The
skipped file is `tests/faces.body.sal.test.ts` (8 tests). `tests/look.clay.test.ts` ran on the built head
and passed.

## Exact next steps for a fresh owner

1. Read this part, then "What failed" in the three parts below. Build the head with the one command and
   check the two sha256 above.
2. FIRST (B226): the fringe, by the proposal in "The fringe", on a labelled sheet beside F1's copy before
   any push; tell the lead the rough head's count before a push.
3. Step 6, the teeth for every shape alone: mouthRollLower, mouthRollUpper, jawOpen, mouthLeft, viseme_aa,
   then viseme_FF. One change at a time; after each: `cigar_hold.py`, `held_end.py`, `cigar_inside.py`,
   `end_seen.py`, the stretch table, the pass-through table, the gate, the faces' check, stills from the
   player's eye, a sheet. A number that got worse comes first.
4. Then the end seen (2(a)): only after the teeth make room; the gate is `end_seen.py` 0 mm2 in every row.
5. The tip at 068 and 170 (2(b)): the proposal above, with a ruling first.
6. The brows: on a labelled sheet beside F1's copy before any push.
7. Ask the lead about a base row in the config's colour for the blind sheets.
8. If the head's file changes, tell the scene's owner (copy the lead) with the commit and the two sha256.

## Work files (git-ignored, on this builder's machine only; a fresh clone does not have them)

`out/work/h7/`: builds `base/ict_facekit` (5700592e), `now/ict_facekit` (the tip before me), `t4b` (step 4),
`t5a` to `t5h` (step 5's variants), `f7a` to `f7f` (the fringe), `f8.sh` (one text swap in `sal.json`, a quick build, stills, the tables; it puts `sal.json` back); small tools `trial.sh`, `tables.py` (the
stretch and pass-through tables of two records, the worse first), `reads.sh`, `cmp.py` (a labelled grid of
stills), `sheet2.py` (the blind pair and its key), `clay_sheet.py`, `f7_sheet.py`, `same_shape.py` (positions,
index lists, every shape's moves and the colours of two files), `ray.py`; sheets in `sheets/`. None is
needed to build the head.

# The earlier hand-over, kept whole: head_builder_six (9:47 to about 11:10 AM)

Written 2 December 2026, Mountain Time. Branch `agent/blender-look`. This builder worked from 9:47 AM to
about 11:10 AM. The hand-overs of head_builder_five and head_builder_four are kept whole below this one.
Every number is marked MEASURED (a command printed it), STATED (set by hand, read by eye or taken from a
message) or UNKNOWN. Nothing here says a face is good or finished: the lead gives the frames to fresh
reviewers. No mouth shape is proven by a talking clip. The stills named here are Blender stills made by
`pose_stills.py`, not the game's frames.

## Where it stands, in eight lines

1. The game stays on the head of 5700592e. No head is called passed. A head replaces it only after a fresh
   pair of reviewers finds fewer broken things on it (the target, B142). No reviewer has seen this head.
2. The head as pushed (one command on the tip): film 7,262,904 bytes, sha256
   2a7f5f47e8a26047007afa1bed854e9159efd3ca450e0a8a02a05c70ae9d2c07, 17,777 points, 68 names; rough
   2,566,552 bytes, sha256 a4c2103eea3e7c26a0e40e9623dd2c9f1b94d651ae3e0d00b68527d0553193ad, 7,902 points,
   53 names. Names, their order, the node extras and `_PART` are those of 5700592e (MEASURED).
3. Step 4 (the held end out of the teeth): done. Teeth points inside the cigar: 0 upper, 0 lower at rest and
   at every row read (5700592e: 58 and 12 at rest) (MEASURED, `held_end.py`).
4. Step 5 (the lips on the cigar's inner side let go): done in part. No dark opening over the cigar is SEEN
   in my ten stills; the count of inner upper lip points inside the cigar at the open rows is 9 to 20 (the
   aim was 0: NOT met).
5. Step 6: the ten D1.79 frames were made with MY tool on both heads and sent to the lead (10:21 AM). The
   game's own frames of this head: not made (the scene's owner was not started).
6. Step 7: the teeth at rest are clear (6 of 280 became 0). The dent and the fold at frame 68 are NOT mended;
   what was found is in "The dent" and "The fold at frame 68" below.
7. Step 8 (the width read): done as a read, nothing changed (B104 stands). The table is in "The width read".
8. The relief "fringe" (the dark block between temple and ear) is on this head and on 5700592e alike. By
   the lead's ruling B169 it comes after step 7 and was not changed. See "The fringe".

## What is pushed (all on `agent/blender-look`)

| Commit | What |
|---|---|
| 4259072d | Step 4: `sal.json` `cigar.insideM` 0.005 and `cigar.endTaperM` 0.002 (the held end stops short of the teeth and ends blunt) |
| dc6d13cc | `cigar_hold.py`: the ring is read from where the cigar has its full width. A read only; no test changed |
| 0f05a43a | Step 5: `sal.json` `cigar.lipsHold.innerSideFreeDeg` [90, 160] and `innerSideUnwraps` true (the collar lets go on the side of the cigar that faces the middle of the face) |
| aef1f748 | merge of origin/main 73b5d400 |
| 547a5ce3 | Step 7, teeth: `sal.json` `teethClearOfLipAtRest` and the step `teeth_clear_of_the_lip` in `build_head.py`; `through` rows gain `with_rest_points` |
| aa1544c9 | merge of origin/main c5438246 |
| d1994167 | `through_notes` in the record (ruling B171) |
| 9c594417, merge c2a34a3d | this file (the hand-over as sent at 10:57 AM), two README lines |
| (the tip) | `cigar_inside.py` (a read only), its README line, its table in this file |

Every commit and merge ends with the trailer once. The head files are not committed (B91). Nothing is under
`public/`. `git status --short references/approved` printed nothing before every commit (MEASURED). No test,
no kit number and no config number was changed. The gate's cigar test was not changed.

## What is NOT pushed and not done

- The dent under the lower lip (the `jawSwing` band): not mended. Trial s8 was not kept.
- The fold at frame 68: not mended. Trial s7 was not kept.
- viseme_FF: lower teeth through 6 points at 1.38 mm, upper 9 at 0.42 mm (5700592e: lower 20 at 2.8 mm).
- kit/14, section 9, for every shape alone: NOT met. 41 of 68 rows have points (see "The teeth").
- Inner upper lip points inside the cigar at the open rows: 9 to 20, not 0.
- The game's own ten frames of this head, and any reviewer's look at it.
- The fringe (B169).
- The rough head has never been drawn in a still at a wide jaw: what it shows there is UNKNOWN.

## The numbers (film file; all MEASURED; base = 5700592e, s4 = 4259072d, now = the tip)

A number that got worse comes first.

| What | base | s4 | now |
|---|---|---|---|
| Stretch p99, jawOpen | 3.08 | 3.616 | 3.375 |
| Stretch p99, viseme_aa | 2.537 | 3.05 | 2.858 |
| Stretch p99, mouthStretchLeft | 1.796 | 2.612 | 2.612 |
| Stretch p99, mouthFrownLeft | 1.645 | 2.342 | 2.342 |
| Stretch p99, mouthSmileLeft | 1.828 | (not read) | 2.232 |
| Stretch p99, sal_cigarClench | 1.976 | 2.139 | 2.139 |
| Stretch p99, median of the shapes | 1.695 | 1.715 | 1.708 |
| Lower lip to upper teeth at rest, mm | 2.98 | 1.41 | 1.41 |
| Rest gap of the lips, mm | -0.07 | -0.7 | -0.7 |
| viseme_PP gap, mm | -0.5 | -1.08 | -1.08 |
| Open at viseme_aa / jawOpen, mm | 27.01 / 33.33 | (not read) | 26.13 / 32.4 |
| Front at jawOpen 1, under the cigar: width mm, area mm2 | 10.5, 116.2 | 0.5, 0.2 | 13.5, 29.0 |
| Front at jawOpen 1, over the cigar: width mm, area mm2 | 17.5, 301.8 | 7.5, 8.0 | 10.5, 20.2 |
| Frames 49 / 131 / 178, under the cigar, mm2 | 13 to 24 | (not read) | 2.0 / 5.5 / 6.2 |
| Frames 49 / 131 / 178, over the cigar, mm2 | 131 to 165 | (not read) | 5.0 / 7.2 / 7.5 |
| Teeth points inside the cigar at rest, upper / lower | 58 / 12 | 0 / 0 | 0 / 0 |
| Gate (12 tests); cigar test film / rough, mm apart | 12; 0.0 / 1.6 | 12; 0.9 / 0.4 | 12; 1.6 / 1.3 |
| Highest stretch row, mouthClose | 8.76 | (not read) | 7.625 |
| Through at rest: upper teeth | 6 of 280, 1.15 mm | the same | 0 of 280 |
| Through, viseme_FF: lower teeth | 20, 2.8 mm | (not read) | 6, 1.38 mm |
| `npm run faces -- check` | (not read) | (not read) | no FAIL; 31 of 31, 25 of 25, 30 of 30; lowest 0.645, median 0.782 |

Table 5 of `cigar_hold.py` on the head now (lip points inside the cigar: over, inner upper, inner lower,
under, corner): rest 49, 11, 10, 12, 43; jawOpen 31, 9, 0, 11, 44; viseme_aa 40, 11, 0, 16, 45; frame 49:
44, 20, 0, 21, 46; frame 131: 44, 14, 0, 19, 51; frame 178: 45, 15, 0, 19, 46; viseme_U 44, 34, 10, 15, 72;
frame 68: 44, 28, 11, 16, 41.

SEEN in my stills (the ten frames, full curve mix, player's eye; not the game). 5700592e: upper teeth onto
the cigar at 49, 131, 174, 178 with a dark opening over it; a blade of lower lip at 68; the cigar narrowing
to a neck at 167 and 170. The head now: no teeth at the cigar in the ten; the lips meet the cigar above and
below; the blunt inner end shows in the open mouth at 49, 131, 174, 178; the lower lip runs under in one
line; close at jawOpen 1 a small crease in the lower lip at the cigar's lower inner edge; at 68 a small
jagged point of cigar (about 1 mm) through the upper lip at the cigar's upper inner rim, and a shallow fold
line in the lower lip. Under the lower lip on both heads a groove with a lighter band under it (the dent).

## The teeth (step 7, third part; rulings B171)

- `sal.json` `teethClearOfLipAtRest`: parts `teeth_upper`, `gapM` 0.0002, `mostM` 0.003. The step
  `teeth_clear_of_the_lip` in `build_head.py` uses the pass-through table's own ray rule. A point that
  counts at rest is moved straight back into the mouth, 0.1 mm at a time, until it no longer counts and is
  0.2 mm clear; never more than 3 mm; no skin is moved.
- MEASURED: 6 points moved, furthest 1.7 mm, mean 1.4 mm, none left uncleared; the same six on the film and
  the rough head (read back from the files). They are the roots' edge of the upper front teeth.
- Rest: upper teeth 6 of 280 at 1.15 mm became 0 of 280. kit/14, section 9, is met at rest for the teeth.
- WORSE by the table's own count (the rest's points TAKEN OFF every row): the rows' sum 742 became 881; 28
  rows read higher, none lower; rows with points 39 became 41 (new: mouthPressLeft 2 points at 0.10 mm,
  mouthPressRight 2 at 0.11 mm); mouthStretchRight deepest 0.55 became 0.56 mm.
- The cause (MEASURED): the table takes the points that count at rest off every row. Before, the six
  counted at rest and were taken off; now none count at rest, so they are counted in each row where the lip
  still comes onto them at the shape's full value.
- The same count with the rest's points LEFT IN (`with_rest_points`): 1,086 became 881. No row has more; 38
  rows have fewer; 30 are the same.
- For every shape alone kit/14, section 9, is still NOT met: 41 of 68 rows have points.
- The five worst rows (points, deepest): mouthRollLower 208, 13.66 mm; mouthRollUpper 98, 7.06 mm; jawOpen
  56, 6.69 mm (upper teeth 55 at 2.81 mm; one lower point at 6.69 mm); mouthLeft 52, 4.07 mm; viseme_aa 37,
  2.15 mm. The record's `through_notes` prints these on every build.
- SEEN: nothing changed in my stills. MEASURED: the four preset stills and six close stills (jawOpen 1 and
  frame 68; player, three-quarter, front) differ from the head before by at most 9 of 255 in any pixel.
- Stretch table, `mouth_checks`, every row of `cigar_hold.py` and `held_end.py`, the gate and the faces
  check: unchanged by this step (MEASURED).
- Untried for the rows: the same clearing done per shape (a move added to the teeth's own shape), or the
  upper lip's inner wall thinned where the roots' edge stands.

## The dent (step 7, first part): what was found, not mended

- The dent is the groove under the lower lip with a lighter band under it. It is on 5700592e and on the
  head now (SEEN in close stills at frames 52, 174, 167).
- MEASURED on the head now, the middle column of the chin, the points' backward move by height (mm): at
  jawOpen 1: -76: 26.09, -80: 27.62, -84: 29.28, then -96: 37.61, -100: 39.50. At frame 174: -84: 10.23,
  -96: 12.76. At viseme_O: -84: 13.36, -96: 18.90.
- There is NO mesh row between -84 and -96 mm in the middle column: the sculpt stretched the chin there.
  The step in the move sits across that 12 mm gap. It is in the template's move carried across a stretched
  gap, not in the `jawSwing` blend (band: height = 105 - 249.7 x share mm; 0.72 / 0.80 = -74.8 to -94.8).
- Trial s8 (`sculpt.jawSwing` `fromShare` 0.69, `toShare` 0.76), not kept. Worse: stretch jawOpen 3.452
  (3.375), viseme_aa 2.872 (2.858), viseme_O 2.462 (2.409); frame 131 under the cigar 5.5 mm, 6.2 mm2
  (5.0, 5.5). Gains: mouthStretchLeft 2.51 (2.612), mouthFrownLeft 2.257 (2.342). Gate 12 of 12, faces
  check no FAIL. SEEN: the two heads nearly alike in close stills. Moving the band does not remove the step.
- The fix for the next owner: smooth the carried move across that gap (for example the move of the points
  between -84 and -100 taken as a blend of the rows above and below), or add a mesh row there. That is more
  than one small change: do it alone, with the stretch table and close stills at frames 52, 174, 167 before
  and after.

## The fold at frame 68 (step 7, second part): what was found, not mended

- SEEN close at viseme_U and at frame 68 on the head now: a small jagged point of cigar, about 1 mm,
  through the upper lip at the cigar's upper inner rim; a shallow fold line in the lower lip.
- MEASURED: inner upper lip points inside the cigar at viseme_U 34, at frame 68: 28.
- Trial s7 (a switch that kept the freed inner lip from moving toward the cigar's middle line), not kept:
  inner upper counts 20 to 18, 14 to 10, 15 to 10, viseme_U 34 to 32, frame 68: 28 to 25; worse: rough
  front over the cigar at frames 131 and 178 6.5 to 7.0 mm, film frame 131 over 7.2 to 7.5 mm2. SEEN close
  at 68: the point became a small diamond of cigar through the upper lip.
- A read made after the hand-over message, `cigar_inside.py` (new, a read only): points of the skin and of
  the mouth's inner wall inside the cigar, by angle round it (0 = toward the mouth's corner, 90 = up, 180 =
  toward the middle of the face, 270 = down), eight parts of 45 degrees from 0, points (deepest mm).
  MEASURED on the film head now:

  | pose | inside | deepest mm | 0 | 45 | 90 | 135 | 180 | 225 | 270 | 315 |
  |---|---|---|---|---|---|---|---|---|---|---|
  | rest | 109 | 4.89 | 21 (3.4) | 20 (4.9) | 28 (4.5) | 0 | 3 (1.7) | 11 (4.8) | 14 (4.5) | 12 (2.5) |
  | jawOpen 1 | 108 | 8.55 | 33 (3.9) | 38 (8.5) | 25 (7.8) | 0 | 0 | 2 (1.7) | 8 (3.6) | 2 (1.8) |
  | viseme_U 1 | 140 | 7.48 | 16 (3.4) | 22 (5.8) | 44 (6.3) | 13 (3.5) | 2 (5.9) | 15 (7.5) | 17 (5.7) | 11 (2.5) |
  | frame 68 | 139 | 8.23 | 17 (3.4) | 23 (5.8) | 43 (6.3) | 7 (3.3) | 2 (5.8) | 16 (8.2) | 18 (7.0) | 13 (2.5) |

  What it says: at `viseme_U` the points inside grow on the side that faces up and the middle of the face
  (90 to 180 degrees: 28 at rest, 57 at `viseme_U`, 50 at frame 68; none at 135 to 180 at rest, 13 and 7
  there at `viseme_U` and frame 68) and get deeper on the lower side toward the middle (225 to 270: 4.8 mm
  at rest, 7.5 and 8.2 mm). The point SEEN at the cigar's upper inner rim is in that first part. All the
  inside points lie from 5 mm inside the mouth to 8 mm outside it along the cigar. The rough head now: 37 at
  rest, 35 at jawOpen 1, 44 at `viseme_U`, 45 at frame 68. 5700592e (its cigar goes 24 mm in): 356 at rest,
  10 at jawOpen 1, 310 at `viseme_U` (deepest 12.87 mm), 249 at frame 68. The read counts a point that the
  cigar covers; it does not say what is seen. The line for frame 68:
  `--mix=f68:eyeWideLeft=0.345,eyeWideRight=0.345,mouthSmileLeft=0.188,mouthSmileRight=0.137,mouthFrownLeft=0.318,mouthFrownRight=0.318,mouthShrugLower=0.071,mouthUpperUpLeft=0.043,mouthUpperUpRight=0.02,browInnerUp=0.612,browOuterUpLeft=0.529,browOuterUpRight=0.529,cheekSquintLeft=0.169,cheekSquintRight=0.169,viseme_U=0.996`
- Untried: for each shape, the collar's lip points pushed out of the cigar's surface plus a margin; a
  wider `innerSideFreeDeg`; the lower lip's fade toward the middle (`fadeAcrossM`); `clearance` nearer 1.

## The fringe (the dark block between temple and ear; ruling B169: after step 7, not changed)

- What it is: the relief named "fringe" in `sal.json`, `sculpt.reliefs` (kind band). It is the clay hair at
  the sides and back: the head's own points painted with the hair's point colour (COLOR_0: 0.12, 0.075,
  0.05) and lifted 7 mm along the normal. It is not a texture's patch, not a baked shade, not a separate
  part. It is the head's, not the scene's and not the light's.
- It is on 5700592e and on the head now alike: the `reliefs` list is the same in both commits (MEASURED
  with `git show 5700592e:pipeline/blender/sal/sal.json`).
- Its four straight fades (the builder's frame): front, 12 to 32 mm behind the eyes' plane; top, height 42
  down to 26 mm; bottom, -60 to -40 mm; side, |x| 82 to 76 mm (this keeps it off the ears). So it has an
  upright straight front edge at the temple and level top and bottom edges.
- It is meant as hair (F1 shows hair at the sides). Whether its shape is a fault is not for a builder to
  judge.
- Two stills for a fresh reviewer, each with F1's copy beside it (sent to the lead at the hand-over; on
  this machine `out/work/h6/sheets/fringe-player.jpg` and `fringe-left.jpg`): the built head at rest from
  the player's eye beside F1's rest face; the built head from his left side beside F1's side look. SEEN in
  the left still: a dark band with straight edges from behind the brow's end, over the ear, to the back of
  the head. Make them again with:
  `.tools/blender/blender --background --factory-startup --python pipeline/blender/look/pose_stills.py -- out/work/look/ict_facekit/sal-head.film.glb <out folder> "rest:sal_cigarClench=1" --views=player,left --height=0.44 --size=720` (20 s).
- The smallest change: a slanted or curved front fade in that one relief. Show it on a sheet beside F1's
  copy before any push.

## For the scene (Sal's scene owner, branch `agent/scene-sal`, and the head's next owner)

- The one command: `bash pipeline/blender/look/rebuild_all.sh --only=ict_facekit`, from the repository's
  root, on `agent/blender-look` at aa1544c9 or later. 2 min 35 s alone on 4 cores (MEASURED); it needs
  Blender at `.tools/blender/blender` (5.3.0 here) and the template (`fetch_templates.sh`). Exit 0 and its
  own checks print PASS.
- It writes three files into `out/work/look/ict_facekit/`: `sal-head.film.glb`, `sal-head.rough.glb`,
  `record.json` (and `stills/`). They are not committed (B91) and nothing goes under `public/`. The sha256
  of the two head files on this machine are in line 2 of "Where it stands"; whether another machine writes
  the same bytes is UNKNOWN (not tried).
- What a scene must find in each file (MEASURED, read back from the files): one scene; the node `head`
  (one mesh, one primitive, attributes POSITION, NORMAL, TEXCOORD_0, COLOR_0 and `_PART`) with three
  children: `cigar`, `eyeball_L`, `eyeball_R` (three primitives each). The film head carries 68 shape
  names (the 52, the 15 visemes and `sal_cigarClench`, the last one), the rough head 53 of them, in the
  mesh's `extras.targetNames`. The node `head` has extras `eyeTurnDegrees` (in 30, out 32, up 22, down 26),
  `blinkShutAt` (left 1, right 1) and `partNumbers` (skin 0, teeth_upper 1, teeth_lower 2, tongue 3, gums
  4, mouth_interior 5: the values of `_PART`). Points: film 17,777, rough 7,902. The head's box in the
  file's axes (metres, y up): x -0.109 to 0.110, y -0.181 to 0.105, z -0.199 to 0.068.
- The cigar's ride: the node `cigar` has extras `ridesOn` = "head" and `rideM`, one move in metres (the
  file's axes) for each shape that moves it: 47 shapes on the film head, 33 on the rough. The game adds
  each shape's value times its move to the cigar's rest place (`src/faces/head.ts`). At `jawOpen` 1 the
  move is (-0.6, -13.9, -10.7) mm on both files; by the gate's cigar test the cigar and the 24 nearest
  skin points then end 1.6 mm (film) and 1.3 mm (rough) apart (MEASURED). The cigar is held by
  `sal_cigarClench` at 1: without it the lips are not parted round it.
- The fringe: the dark band on each side of the head between the temple and the ear, with straight edges,
  is the head's own clay hair (point colour and a 7 mm lift), not a part, not a texture and not the light.
  It is on 5700592e too. See "The fringe" above; by B169 it is not changed yet.
- The body, the shirt collar and the neck rows 0.90 / 0.95 are the body builder's, not this folder's.
- No reviewer has seen this head, and no mouth shape is proven by a talking clip.

## The width read (step 8; B104 stands; nothing changed)

All MEASURED on copies (`out/work/look/ref/P1.png`, `F1.png`), with the body builder's rule from
`shares.py`. P1: head width over height 295 / 239 = 1.2343; over shoulders 0.5122; over standing height
0.1965. The build: 110 / 119 = 0.9244; 0.3654; 0.1471. The rule cannot run as written on F1's rest panel
(no standing body). P1's left half doubled: 259 px, 1.084. F1's bust: 583 / 399 = 1.461 (left half doubled
1.258; the neck's row at 0.63 of crown to chin); F1's head alone 259 / 307 = 0.844. `measure_face.py`,
widest row over height: F1 0.775, the head 0.791 (5700592e and now the same); the head is up to 0.29
narrower than F1 at 0.95 of the height. P1's chin was not found by the rule: UNKNOWN.

## What failed (do not try again as it was); see also head_builder_five's table below

| Try | What | Result (MEASURED unless marked) |
|---|---|---|
| s5 | step 5 with `innerSideFreeDeg` [120, 150], no unwrap (the setting is STATED from my notes) | not kept. jawOpen 1: under the cigar 14.0 mm, 21.2 mm2, over 11.0 mm, 24.0 mm2; frame 131 under 6.0 mm, 7.5 mm2, over 7.0 mm, 8.8 mm2; inner upper points 7 / 17 / 17 at jawOpen, frames 49 and 131; inner lower 2 / 3 / 3; gate 12 of 12 (1.6 / 1.6 mm) |
| s6a | [120, 150] with `innerSideUnwraps` (the setting is STATED from my notes) | not kept. jawOpen 1: under 13.5 mm, 20.5 mm2, over 10.5 mm, 19.8 mm2; inner upper 15 / 22 / 18; inner lower 2 / 6 / 3; gate 12 of 12 (1.5 / 1.3 mm) |
| s6b = 0f05a43a | [90, 160] with the unwrap | KEPT (the pushed step 5). jawOpen 1: under 13.5 mm, 29.0 mm2, over 10.5 mm, 20.2 mm2; inner upper 9 / 20 / 14; inner lower 0 / 0 / 0; gate 12 of 12 (1.6 / 1.3 mm) |
| s7 | the freed inner lip never moves toward the cigar's middle line | see "The fold at frame 68" |
| s8 | `jawSwing` band 0.69 / 0.76 | see "The dent" |

## Every command, with its minutes (MEASURED on this machine, 4 cores, 7 GB)

| Command | Time |
|---|---|
| `bash pipeline/blender/look/rebuild_all.sh --only=ict_facekit` (the one command; writes `out/work/look/ict_facekit/sal-head.film.glb`, `sal-head.rough.glb`, `record.json`) | 2 min 35 s alone (155 s, on the tip's tree); 2 min 47 s with short jobs beside it; 4 min 42 s with one Blender beside it. Exit 0 and its own checks PASS each time |
| A quick build: `.tools/blender/blender --background --factory-startup --python pipeline/blender/look/build_head.py -- config/showcase.json Sal ict_facekit <out folder> --stills=presets --through --export` (the same bytes as the one command, MEASURED on the heads of aef1f748 and 547a5ce3) | 34 to 50 s |
| `python3 pipeline/blender/look/cigar_hold.py <film.glb> [<rough.glb>] [--json=] [--mix=name:shape=v,...]` and `held_end.py <glb> [--json=] [--mix=...]`, both files, three frame mixes | 51 to 95 s together |
| `python3 pipeline/blender/look/cigar_inside.py <glb> [<glb> ...] [--mix=...]` | under 5 s for three files |
| `FACES_HEAD_DIR=<folder> npx vitest run tests/faces.head.test.ts tests/look.winding.test.ts` (the gate) | 15 s |
| `npm run faces -- check` (reads `out/work/look/ict_facekit/`) | 3 to 5 s |
| `npx tsc --noEmit` | 2 to 20 s |
| `pose_stills.py`, ten frames, one view, 560 pixels | 85 to 133 s |
| `pose_stills.py`, three close views of two poses (`--views=player,three,front --height=0.075 --size=640`) | 70 s |
| `python3 pipeline/blender/look/before_after_sheet.py out/work/look/ref/F1.png <middle stills> <bottom stills> <out>` | 3 s |
| `npx vitest run` (whole, alone on the machine) | 7 min 10 s (430 s). MEASURED at 10:47 to 10:54 AM on the tree of d1994167 with this file and two README lines changed, nothing else running: exit 0; test files 128 passed, 1 skipped (129); tests 1,429 passed, 8 skipped (1,437); none failed. The skipped file is `tests/faces.body.sal.test.ts` (its 8 tests), not this builder's. Run a second time at 10:58 to 11:05 AM on the tree of c2a34a3d with `cigar_inside.py` added and this file and README.md changed, alone: 418 s, exit 0, the same count (128 passed, 1 skipped of 129 files; 1,429 passed, 8 skipped of 1,437 tests; none failed) |

The ten frames' mixes are in head_builder_five's "Reads" below. Their common part is
`mouthSmileLeft=0.19,mouthSmileRight=0.14,mouthFrownLeft=0.32,mouthFrownRight=0.32,mouthShrugLower=0.07,mouthUpperUpLeft=0.04`.
`pose_stills.py` does not add the clench: add `sal_cigarClench=1`.

## Exact next steps for a fresh owner

1. Read this part and the two "What failed" tables. Fetch; merge origin/main with both `-m` lines.
2. Build the base once and keep it: `git worktree add ../wt_old 5700592e`, the one command there, copy its
   `out/work/look/ict_facekit/` away, `git worktree remove ../wt_old`. Run the one command on the tip. The
   sha256 of the two files must be those of line 2 above before anything is changed.
3. Ask the lead for the game's own ten D1.79 frames of this head beside 5700592e (the scene's owner makes
   them). Do not judge the head yourself.
4. The dent: the smoothed move across the gap at -84 to -96 mm, or an added row (see "The dent").
5. The fold at frame 68: the per-shape push of the collar's lip points out of the cigar (see "The fold").
6. The teeth for every shape alone: start with the five worst rows (see "The teeth"); then viseme_FF.
7. The fringe (B169): a slanted or curved front fade, on a sheet beside F1's copy before any push.
8. After each change: the reads, the gate, `npm run faces -- check`, stills from the player's eye, a sheet
   (F1's copy on top, 5700592e and the head now, the two built rows swapped in a second file, a key). A
   number that got worse comes first in every report.

## Work files (git-ignored, on this builder's machine only; a fresh clone does not have them)

`out/work/h6/`: builds `base` (5700592e), `s4`, `s5`, `s6a`, `s6b` (the head of aef1f748), `s7`, `s8`
(trials), `s9` (the head now), each with `ict_facekit/`, the reads, `st/` and `close/` stills; `sheets/`
(every sheet, key, numbers file and still sent to the lead); small helpers (`qb.sh` the quick build,
`reads.sh`, `after.sh`, `st.sh`, `close.sh`, `sheet.sh`, `sheet_numbers.py`, `column.py` the middle
column's move by height, `width_read.py`, `frames_d179_all.json` the ten frames' full mixes).

---

# The earlier hand-over, kept whole: head_builder_five (8:06 to 9:45 AM)

Written 2 December 2026, Mountain Time. Branch `agent/blender-look`. This builder worked from 8:06 AM to
about 9:45 AM. head_builder_four's hand-over is kept whole below this one (second half of the file).
Every number is marked MEASURED (a command printed it), STATED (set by hand, read by eye or taken from a
message) or UNKNOWN. Nothing here says a face is good or finished: the lead gives the frames to fresh
reviewers. No mouth shape is proven by a talking clip (addendum 009, section 4).

## Where it stands, in six lines

1. The game stays on the head of 5700592e. No head is called passed. Neither collar head goes to the game.
2. Two collar heads are pushed (1a5d7a5e, then c2997c4f, the tip's head). The lips keep hold of the cigar at
   every shape on both (MEASURED). Two fresh reviewers saw 1a5d7a5e beside 5700592e in the game's own ten
   frames: fewer broken things on 5700592e (6 of 10 and 10 of 10), nearer the pictures at the cigar on the
   collar head (7 of 10 and 6 of 10) (STATED by the lead, 9:09 AM).
3. What they named on the collar head: a pointed peak or blade of lower lip over the cigar's lower edge
   (tall at frames 49, 68, 131, 178), a straight upright crease, a hooked point of upper lip at 49, 131, 178,
   "lip through cigar: YES in all ten". No gap over or under the cigar.
4. THE TARGET (the lead's ruling B136 as corrected at 9:09 AM): at every shape the lips touch the cigar above
   and below where it sits in the corner of the mouth (no dark gap over or under it); the row of upper teeth
   ends at the cigar and the held end is not through any teeth; the lower lip passes smoothly under it (no
   peak, blade, notch or crease; no lip through the cigar); the upper lip has no hook.
5. The held end runs through the teeth at rest on every head so far: 58 upper and 12 lower teeth points are
   inside it (MEASURED). Nothing pushed mends that yet.
6. The road for the next builder is the section "The road" below. Read "What failed" before trying anything.

## What is pushed

| Commit | What |
|---|---|
| 1c5a01e1, merge 1a5d7a5e | The FIRST collar head: `cigar.lipsHold` in `sal.json`, the collar in `build_head.py`, `cigar_hold.py` and `pose_stills.py`. This is the head the reviewers saw |
| 6ae912fe, merge c2997c4f | The SECOND collar head: the collar fades toward the middle of the face from 2 to 14 mm (was 6 to 12). `middleFreeM`, `middleFullM` only. Not seen by any reviewer |
| fde2ae8c, merge 4bee8ffa | `held_end.py` (a read; the head files are those of c2997c4f) and its README line |
| (the tip) | this file and the new top part of RESULTS.md |

FAULT, on the record: the merge commit c2997c4f has NO trailer (a bare `git merge`). It was pushed and is
not rewritten (merge only, never force); the lead said at 9:04 AM that it stands. Every other commit and
merge of this session ends with the trailer. Use `git merge origin/main -m "<line>" -m "Co-authored-by: ..."`.

The head files are not committed (ruling B91). Nothing is under `public/`. The approved folder was clean
before every commit (`git status --short references/approved` printed nothing, MEASURED).

## What is NOT pushed and not done

- No head after c2997c4f. The trials below are edits of built files in `out/work/h5/` (git-ignored).
- The held end still runs through the teeth (row 5 above).
- The peak, the crease and the hook on the collar are not mended.
- Brief step 3 (the fold at frame 68), step 4 (the dent under the lower lip) and step 5 (the teeth:
  rest upper 6 of 280 at 1.15 mm, viseme_FF lower 20 at 2.8 mm): reads only, see "Reads" below.
- The second collar head has not been drawn the game's way and no reviewer has seen it.

## The numbers of the three heads (film file; all MEASURED; the full tables are in RESULTS.md, top part)

| | 5700592e | 1a5d7a5e (first collar) | c2997c4f (second collar) |
|---|---|---|---|
| Points, film / rough | 17,777 / 7,902 | the same | the same |
| Shape names, film / rough | 68 / 53 | the same | the same |
| Gate (`tests/faces.head.test.ts`, `tests/look.winding.test.ts`) | 12 of 12 | 12 of 12 | 12 of 12 |
| Gate's cigar line at jawOpen 1: film, rough mm apart (allowed) | 0.0 (12.4), 1.6 (about 7) | 7.4 (12.4), 5.3 (6.3) | 7.5 (12.4), 5.3 (6.3) |
| `npm run faces -- check` | no FAIL: closures 31 of 31, F and V 25 of 25, jaw 30 of 30 | the same numbers | the same numbers |
| Ring round the cigar, under it, jawOpen 1 (rest -4.92; minus = bedded) | +6.03 mm clear | -4.79 | -4.78 |
| The same, viseme_U 1 | -12.45 | -4.91 | -4.90 |
| Front, opening OVER the cigar at jawOpen 1: tallest mm, mm2 | 17.5, 302 | 10.5, 27 | 10.5, 24 |
| Front, over it at frames 49 / 131 / 178: tallest mm | 9.5 / 10.5 / 10.5 | 6.0 / 7.0 / 6.5 | 6.0 / 7.0 / 6.5 |
| WORSE: front, UNDER it at jawOpen 1: tallest mm | 10.5 | 17.5 | 17.5 |
| WORSE: front, under it at frames 49 / 131 / 178 | 3.5 / 4.5 / 4.5 | 7.5 / 9.0 / 9.0 | 7.5 / 9.0 / 9.0 |
| WORSE: stretch at jawOpen (median of all shapes) | 3.08 (1.695) | 3.645 | 3.463 (1.709) |
| WORSE: upper teeth points in the cigar at jawOpen 1, aa, f49, f131, f178 | 0, 0, 27, 17, 16 | 6, 25, 49, 37, 37 | 6, 25, 49, 37, 37 |
| Teeth points in the cigar at rest, upper / lower | 58 / 12 | 58 / 12 | 58 / 12 |

The faces' owner MEASURED on the game's ten frames, 5700592e to 1a5d7a5e: the inside of the mouth seen OVER
the cigar is smaller on 10 of 10 frames (frame 131: 10,837 to 1,350 pixels), UNDER it larger on 9 of 10
(frame 68: 117 to 338), the groove under the lower lip steeper on 7 of 10.

Note on "front, under": on the collar heads that read counts the cigar's own narrow held end standing in the
open mouth (SEEN as a bottle-neck in my stills). With the end stopped short it falls to 3.0 mm at jawOpen 1
(trial B below).

## The road for the next builder (the target of row 4)

Start from **c2997c4f** (the tip's `sal.json`). Why: the hold is the same as on 1a5d7a5e (ring bedded as at
rest in all 23 rows), the stretch is less (jawOpen 3.463, was 3.645), the gate is the same, and in my stills
the upright edge of 1a5d7a5e is a slope (SEEN; Blender stills, not the game). What is against it: no reviewer
has seen it. To go back to 1a5d7a5e set `cigar.lipsHold.middleFreeM` 0.006 and `middleFullM` 0.012.

Step 1. The held end, so that 0 teeth points are inside it.
- MEASURED by a file edit of c2997c4f (trial B): stopped at along -10.4 mm it clears the teeth at rest only
  (open poses still 4 to 9 upper teeth points inside, deepest 6.50 mm; gate 11 of 12, rough 7.3 mm apart of
  5.65 allowed). Stopped at along **-5.1 mm** (18.9 mm shorter, full radius from -3.1): 0 teeth points inside
  in all 23 rows on film and at six poses on rough, 0 cigar points inside a tooth, gate 12 of 12 (0.6 and
  0.4 mm apart).
- "Along" is mm along the cigar's own middle line from the place the lips hold it; minus is into the mouth.
  Now the end is at -24 (`cigar.insideM` 0.024; rings at -24 and -18).
- WORSE on that trial: at rest 58 mm2 of the inside of the mouth shows from the front past the cut end (1 mm2
  as built), 5.5 mm tall over the cigar. Why (STATED, `build_head.py` line 705): the clench shape parts the
  lips for a cigar 24 mm deep; its window along the cigar hangs on `insideM`.
- So: make the stop with `cigar.insideM` itself (about 0.005), not with a new key that only cuts the mesh.
  The clench shape is then made anew (the lips close behind the end). The lead confirmed this at 9:24 AM.
  After it read again, about 5 minutes in all: the one command (2 min 36 s); the gate (1 s; 12 of 12);
  `npm run faces -- check` (5 s; closures 31 of 31, F and V 25 of 25, jaw 30 of 30, no FAIL); the record's
  `mouth_checks`, stretch and pass-through tables (written by the one command); `cigar_hold.py` on both files
  (40 s each; row "jawOpen 0": ring under -4.92, over -4.57, corner -3.22; front view at rest 0 mm2 over and
  under); `held_end.py` (9 s; table 1 must read 0 and 0 in every row, table 5 as below).
- The narrow first ring (radius 0.45 of the full) is 6 mm long (`cigar_mesh`, the first two stations). With
  an end 5 mm deep that taper would lie inside the lips' hold; make it 2 mm (the trial used 2 mm).

Step 2. The peak and the crease (lower lip), the hook (upper lip). My reading, with what was measured:
- The collar holds the lips ALL the way round the cigar. MEASURED on c2997c4f (film, 206 skin points within
  4 mm of the cigar where the lips hold it, jawOpen 1): the points on the side of the cigar that faces the
  middle of the face (150 to 240 degrees round it) go down 12.6 to 16.8 mm with the cigar (its ride is 13.9
  down). On 5700592e the lower lip's points at that same place go down 35.1 mm and the upper lip's 2.9 mm.
- So next to the cigar the lower lip must drop about 21 mm (35.1 less 13.9) and the upper lip rise about
  11 mm. The cigar's inner side is 9.2 mm from the middle of the face (it crosses the lips at 24.1 mm, radius
  14.9), and the collar fades over 8 mm along the lips (`fadeAcrossM`), cut again by the middle fade (2 to
  14 mm). A 21 mm drop in under 10 mm is the crease; the held piece of lower lip that wraps up the cigar's
  inner side is the peak; the same on the upper lip is the hook (STATED: my reading; the 21, 11 and 9.2 are
  MEASURED).
- "Lip through cigar": the clench shape beds the lips into the cigar on purpose: `cigar.clearance` 0.7 puts
  the lips' face at 0.7 of the radius (ring at rest -4.92 under, -4.57 over, MEASURED). At rest it reads as
  lips shut round it; at an open mouth the held piece stands in front of the cigar.
- How to see it in numbers: `held_end.py` table 5 counts the skin points within 2 mm of the cigar's face
  (along -6 to +4) over it, under it, on the corner side and on the inner side (toward the middle of the
  face; upper lip 120 to 180 degrees round the cigar, lower lip 180 to 240). MEASURED, film:

  | Pose | 5700592e: over, inner upper, inner lower, under | c2997c4f: the same four |
  |---|---|---|
  | rest | 59, 29, 13, 14 | 59, 29, 13, 14 |
  | jawOpen 1 | 1, 0, 0, 0 | 46, 25, 6, 14 |
  | viseme_aa 1 | 0, 0, 0, 0 | 58, 36, 10, 17 |
  | f49 | 0, 0, 1, 12 | 58, 35, 11, 19 |
  | f131 | 0, 0, 0, 3 | 57, 36, 11, 19 |
  | f178 | 0, 0, 0, 3 | 57, 36, 11, 18 |
  | viseme_U 1 | 15, 0, 7, 19 | 48, 56, 19, 19 |
  | f68 | 19, 0, 6, 25 | 48, 46, 19, 20 |

  Over and under near the rest's 59 and 14 = the lips hold it (no gap over or under). The two inner counts
  are the pieces of lip still held on the cigar's inner side beside an open mouth: by my reading the hook
  (upper) and the peak (lower). The aim in numbers: at the open rows (jawOpen 1, viseme_aa 1, f49, f131,
  f178) inner upper 0 and inner lower 0, with over and under as they are now; at viseme_U and f68 the inner
  counts no higher than at rest (29, 13; now 56 and 19). And the stretch rows back to 5700592e's: jawOpen
  3.08 (now 3.463), mouthStretchLeft 1.796 (2.626), mouthFrownLeft 1.645 (2.35), viseme_aa 2.537 (2.896).
  That these counts at 0 mean no peak is SEEN is STATED, not proven: the reviewers decide on the frames.
- Try first (one change at a time, the reads after each):
  a. Let the cigar's inner side go: multiply the collar's weight `wc` by a factor round the cigar that is 1
     over, under and on the corner side and falls to 0 toward the middle of the face (from about 120 to 150
     degrees on the upper lip and 240 to 210 on the lower). The lips then leave the cigar at its top and
     bottom lines and the opening starts beside it. Reads: ring under and over stay bedded; `cigar_hold.py`
     front over and under; stills of jawOpen 1, viseme_U, frames 49, 68, 131, 178 from the player's eye.
  b. If a crease is still seen: the drop is too steep for the room there. Share it out wider: raise
     `fadeAcrossM` on the lower lip only, toward the middle. Do NOT widen the whole window (c3 failed, below).
  c. `clearance` nearer 1 (bedded 1 to 2 mm, not 4.7) for "lip through cigar". This changes the clench shape:
     read the closures, F and V and the ring again. Keep it for last.
- `lowerLipShare` 0.4 is the highest that keeps the gate on the rough file (0.5 failed: 8.2 mm of 6.3).

Step 3. What must stay after every change (all MEASURED now on c2997c4f):
- Gate 12 of 12; `npm run faces -- check` no FAIL: closures 31 of 31, F and V 25 of 25 (0.24 to 5.33 mm,
  median 0.84), the jaw's 30 lines (lowest 0.66, median 0.782).
- `mouth_checks` of the record: open gap aa 27.01 mm, jawOpen 33.33; viseme_PP -0.5; viseme_FF 0.81 mm.
- Points 17,777 / 7,902 (limits 30,000 / 8,000: 98 points of room on the rough head). The 68 names. The one
  command and its three files. The node extras and `_PART`.
- The stretch table and the pass-through table of the record: say every row that got worse first.

Step 4. The measure from outside the ride's own points (the manager's M41 word):
- `cigar_hold.py`: the ring of rays round the cigar where it crosses the lips (36 ways, along -8 to +6), the
  nearest-point read, the front view (opening over and under the cigar, what shows in it), the teeth.
  It reads the built file; it does not read the ride's 24 points. It holds no bar: the lead sets bars.
- `held_end.py` table 1: teeth points inside the cigar, per row.
- The ring read does NOT see a cut cigar (its rays start from the middle line); use the front view and
  `held_end.py` for the end.
- What decides is what is seen from the player's eye in the game's own frames (the lead, 8:55 AM): ask the
  faces' owner for the ten frames of D1.79 (49, 52, 63, 68, 87, 131, 167, 170, 174, 178) beside 5700592e.

Step 5. The gate's cigar test (`tests/faces.head.test.ts`, "the own thing rides with the lip under it"; not
this folder's file). It takes the 24 skin points nearest the cigar, of BOTH lips, and allows the ride to
stand half their move away at jawOpen 1. As written: both collar heads PASS; a collar head with the end at
-5.1 PASSES (0.6, 0.4 mm); a ride with the lower lip alone FAILS (film 23.4 mm of 6.8, rough 31.9 of 3.1).
It is not to be weakened. It still reads the same kind of points the ride is made from, so it does not
prove the hold: the reads of step 4 do.

## What failed (do not try again as it was)

| Try | What | Result (MEASURED) |
|---|---|---|
| A ride alone, any points | the stiff cigar follows some skin points, lips untouched | the lips part wider than the cigar at most speech shapes; a ride only shares the opening out between over and under (5700592e: +6.03 under, +8.88 over at jawOpen 1) |
| c1 | the collar holds the whole move of the lips | the opening at the middle of the mouth fell; the upper lip pushed back onto the teeth |
| c2 | across-only, window 12 / 6 mm, middle 6 to 12, `lowerLipShare` 0.5 | rough gate FAILED: 8.2 mm apart of 6.3 |
| c3 | c2 with a window of 32 / 22 mm | rough gate still failed (8.1); pass-through and stretch much worse |
| c4 = 1a5d7a5e | c2 with `lowerLipShare` 0.4 | gate 12 of 12; reviewers: peak, crease, hook, lip through cigar |
| c5 = c2997c4f | c4 with the middle fade 2 to 14 mm | gate 12 of 12; stretch a little less; the peak is still SEEN in my stills |
| Trial A | 5700592e, end at -10.4, ride with the lower lip alone | a gap OVER the cigar: ring 13.64 mm clear at jawOpen 1, 8.11 to 9.46 at the frames; front 29.5 mm tall, 513 mm2; gate 10 of 12. Closed by the lead at 9:09 AM |
| Trial B, end at -10.4 | c2997c4f, only the end stopped | teeth still inside at open poses; rough gate fails |
| Trial B, end at -5.1 | the same, shorter | 0 teeth points, gate 12 of 12, but 58 mm2 of the inside seen at rest (see step 1) |

## The pictures (copies only; never a file inside references/approved)

On the copies `out/work/look/ref/F1.png` and `P1.png` (crops sent as ref_mouths.jpg): at rest on F1 the lips
are shut round the cigar and no teeth are seen at the cigar. At an open mouth (F1 faces 2 and 4, P1 front and
side) upper teeth are seen and their row runs to the cigar. At 8:58 AM I read the open mouths as "the upper
lip lifted off the cigar, the lower lip under it". The two reviewers and the lead read the same crops as
"the upper lip lies on the cigar's top with no gap, the tooth row ends at the cigar, the lower lip passes
smoothly under it". Their reading stands (B136 as corrected); mine is on the record as STATED and overruled.
On every built head so far the held end runs through the teeth at rest (58 and 12 points); the pictures show
no teeth at the cigar at rest and the tooth row ENDING at the cigar at an open mouth.

## Reads (no change made)

- The hole under the cigar (brief step 2): it is not a hole in a mesh. On 5700592e it is the opening between
  the cigar and the lower lip; what shows in it is the lower teeth and the gums (`cigar_hold.py`, front view,
  MEASURED: jawOpen 1 10.5 mm tall, 116 mm2; frames 49 / 131 / 178: 3.5 / 4.5 / 4.5 mm).
- The "white tooth chip" (reviewer r1 on b102d6e/5700592e): at frames 131 and 178 17 and 16 upper teeth
  points are inside the cigar (3.7, 3.5 mm) (MEASURED); that these are the chip is my reading (STATED). The
  "dark smear on the lip": the cigar stands 1.69 and 1.73 mm clear of the lower lip there (MEASURED); that
  this is the smear is UNKNOWN.
- The mixes of the frames of D1.79 (read from `public/faces/D1.79.json`, MEASURED; all carry mouthSmileLeft
  0.19, mouthSmileRight 0.14, mouthFrownLeft and Right 0.32, mouthShrugLower 0.07, mouthUpperUpLeft 0.04,
  clench 1): 49: jawOpen 0.29, TH 0.8, aa 0.03. 52: jawOpen 0.06, aa 0.28. 63: jawOpen 0.09, kk 0.73.
  68: viseme_U 1.0. 87: jawOpen 0.03, aa 0.42. 131: jawOpen 0.05, aa 0.7, I 0.05. 167: O 0.31.
  170: jawOpen 0.04, RR 0.51. 174: jawOpen 0.11, kk 0.82. 178: jawOpen 0.06, PP 0.2, aa 0.71.
- The dent under the lower lip (frames 52, 63, 87, 167, 170, 174; brief step 4). `sculpt.jawSwing` blends two
  rules between 0.72 and 0.80 of the height: that is from 74.8 to 94.8 mm under the crown's zero (crown at
  +105 mm, height 249.7 mm). MEASURED on 5700592e, one column of skin at the middle of the face (within 4 mm):
  at frame 52 the lip (height -66) goes down 10.93 mm, the skin at -82 goes 7.86 down and 6.89 back, at -94
  7.29 down and 9.24 back, at -102 7.83 down and 10.02 back. So across the band the skin under the lip goes
  2.4 mm further back than the skin above it, and the down move has its least (7.29) at the band's lower end
  and grows again below it. Frame 174: 9.94 back at -82, 12.58 at -94, 13.68 at -102; least down move 10.13
  at -94. One column only: where the dent's sides are is UNKNOWN. SEEN in my stills of frames 52 and 174 from
  the player's eye, both heads alike: a groove under the lower lip with a flat band under it. First thing to
  try: read the same column with the band moved or widened (`jawSwing` 0.72 / 0.80) in a quick build.
- The fold at frame 68 (viseme_U 1.0, brief step 3). SEEN in my still of 5700592e: beside the cigar's inner
  side the lower lip is rolled out with a small lump and a dark notch at the cigar. On c2997c4f: a thin
  upright blade of lip against the cigar's inner side. MEASURED: ring under the cigar at viseme_U 1 is -12.45
  on 5700592e (the lip pushed 7.5 mm deeper into the cigar than at rest) and -4.90 on c2997c4f.
- The three skin things reviewer r2 named on both heads (SEEN in a 1200 pixel still of 5700592e at frame 131
  from the player's eye; crops sent as skin_1.jpg to skin_3.jpg; what each is stays my reading, STATED):
  1. "a straight-edged chin patch": a faint straight upright line on the chin at the viewer's right, running
     down from near the cigar, and a lighter band across the chin. Not measured.
  2. "a faceted right end of the lower lip": where the lower lip meets the cigar its edge runs in two straight
     pieces with a corner between them. Not measured.
  3. "a slit at the far left corner of the mouth": a short dark notch at the mouth's corner at the viewer's
     left, where the upper lip's edge ends on the lower lip. Not measured.
  Ask the faces' owner for a frame drawn the game's way to see them as the reviewers did.
- The teeth of brief step 5: not read again this session (UNKNOWN on these heads beyond the record's table).
- The lead's question on taking the cigar out: all 294 of Sal's performance files hold the clench at 1 in
  every frame (MEASURED). kit/14 section 3 STATES he takes it out for his biggest laughs and longest
  speeches; no input for "the thing is out" exists yet (`src/faces/CONTRACT.md`, request 11). Nothing built.

## Every command, with its minutes (MEASURED on this machine, 4 cores)

| Command | Time |
|---|---|
| `pipeline/blender/look/rebuild_all.sh --only=ict_facekit` (the one command) | 2 min 36 s |
| A quick build (see head_builder_four's table below for the full line) | 30 to 45 s |
| `python3 pipeline/blender/look/cigar_hold.py <film.glb> [<rough.glb>] [--json=] [--mix=name:shape=v,...]` | 40 s a file |
| `python3 pipeline/blender/look/held_end.py <glb> [--json=] [--mix=...]` | 9 s a file |
| `.tools/blender/blender --background --factory-startup --python pipeline/blender/look/pose_stills.py -- <glb> <out folder> <tag>:<shape>=<v>,... [--size=560] [--views=front,three,left,player]` | 15 s a still at 560 pixels |
| `FACES_HEAD_DIR=<folder> npx vitest run tests/faces.head.test.ts tests/look.winding.test.ts` (the gate) | 1 s |
| `npm run faces -- check` (always reads `out/work/look/ict_facekit/`) | 5 s |
| `npx tsc --noEmit` | 20 s |
| `python3 pipeline/blender/look/before_after_sheet.py out/work/look/ref/F1.png <middle stills> <bottom stills> <out>` | 3 s |
| `python3 pipeline/blender/look/measure_face.py F1=<copy of F1's first panel>,chin=0.83 base=<still> now=<still> --out= --json=` | 2 s |
| The faces' owner's frames (on agent/faces): `python3 pipeline/faces/mouth_sheet.py render --frames 49,52,63,68,87,131,167,170,174,178 --px 8 --width 760 --height 520 --drop 14 --ride on --head <label>=<film.glb> --out <dir>`, then `measure --out <dir>` | 1 min 5 s a head (STATED by the faces' owner) |
| `npx vitest run` (whole, alone on the machine) | 6 min 42 s. MEASURED at 9:20 AM on 4bee8ffa with this file and RESULTS.md changed, nothing beside it: 126 files passed of 126; 1,404 tests passed of 1,404; none failed, none skipped. A first run at 9:13 AM was NOT alone (a 1 s gate run and a few short Python reads ran beside it): 125 of 126 files, 1,403 of 1,404 tests; `tests/sound.ship.test.ts` "a row of several pieces" timed out at 5,000 ms (it took 5,141 ms). It passed in the run alone |

The frame mixes as `--mix=` lines are in "Reads" above; a pose is written `f131:jawOpen=0.05,viseme_aa=0.7,...`.
`cigar_hold.py` and `held_end.py` add the clench at 1 themselves; `pose_stills.py` does not (add
`sal_cigarClench=1`).

## Exact next steps for a fresh owner

1. Read this section, "The road" and "What failed". Fetch, merge origin/main with both `-m` lines.
2. Build the base once and keep it: `git worktree add ../wt_old 5700592e`, the one command there (2.5 min),
   copy its `out/work/look/ict_facekit/` away, `git worktree remove ../wt_old`.
3. Run the one command on the tip; run `cigar_hold.py` and `held_end.py` on both builds with the three
   frame mixes. The numbers must match the table above before anything is changed.
4. Step 1 of the road (`insideM`), one change, the reads, the gate, `npm run faces -- check`.
5. Step 2a (let the cigar's inner side go), one change, the same reads, stills from the player's eye.
6. When a head passes the gate and the faces' check and the peak is not seen in your own stills: push, send
   the commit's name to the faces' owner in one line and ask for the ten frames beside 5700592e. The lead
   gives them to two fresh reviewers. Do not judge the head yourself.
7. Then the dent (the `jawSwing` band), the fold at frame 68, the teeth, in the lead's order.
8. A measure asked by the lead at 9:24 AM for the head with hair and ears on (from the body's builder): on
   the build the head's widest row is 110 px against shoulders 301 px; P1's share gives 154 px (1.40 times as
   wide); width over height 1.2343 on P1 against 0.9244 on the build (all STATED by the lead). B104 stands
   (the head is built to F1). The open question: is P1's width hair and ears? What I can say (MEASURED with
   `measure_face.py`, whose rule is: the outline of skin and hair colour joined to the middle line, the
   viewer's left half doubled, crown to chin): on a copy of F1's rest panel the widest row is 0.775 of the
   height (at 0.45 of the height; 248 px of 320, chin set by hand at 0.83 of the panel); on the build
   (5700592e and the tip alike) 0.791 (at 0.45 of the height). That is not the body's builder's 0.9244 on the
   build, so the two rules differ (the chin's row, or what counts as outline): UNKNOWN which. Next builder:
   get the body's builder's exact rule and run it on a copy of F1's rest panel and of P1, and say the three
   numbers side by side.

## Work files (git-ignored, on this builder's machine only; a fresh clone does not have them)

`out/work/h5/`: `base/ict_facekit/` (the build of 5700592e), `c1` to `c5` (quick builds of the collar tries),
`t1` (trial A), `t2`, `t3` (trial B at -10.4 and -5.1), `trial_glb.py` (the file edit: it slides the cigar's
two inner rings and can write a ride), `s0` to `s5` (stills), `send/` (every sheet, table and still sent to the
lead), `frames_d179.json` (the frame mixes), `mix.txt`.

---

# The earlier hand-over, kept whole: head_builder_four (6:28 to 8:13 AM)

Read it for what must stay, where each thing is set in `sal.json` and `build_head.py`, the measure's limits and the older open points. Where it and the part above differ, the part above is newer.

Written 2 December 2026, Mountain Time. Branch `agent/blender-look`. This builder worked from 6:28 AM to
8:13 AM. It replaces head_builder_three's note (in git history: `git show 39da6afc:pipeline/blender/look/HANDOVER.md`).
Every number is marked MEASURED (a command printed it), STATED (set by hand, read by eye or taken from a
message) or UNKNOWN. Nothing here says a face is good or finished: the lead gives each sheet to fresh
reviewers. No mouth shape is proven by a talking clip (addendum 009, section 4).

## What is pushed

Tip of `agent/blender-look`: see `git log -1` (the commit that adds this file). The base the reviewers
compare against is ad65ac4 (the middle row of every sheet). Commits of this session, oldest first:

| Commit | What |
|---|---|
| 1317fa2 | `tests/look.winding.test.ts` (the eyeballs, teeth, tongue and cigar face out; skips where no head is built) |
| 70a52f5 | the lower face from named forms (`sculpt.forms`, `formsFrame`, `formsKeep`); the two ramps that widened the under-jaw and neck (1.19; 1.52/1.45) deleted |
| 22f27c0 | fault 18, first mend: the thumb marks stop at the lids; `LOOK_DUMP` also writes `close`, `eyes` |
| 86d4769 | merge of origin/agent/faces 4c3acf4 (the lead asked: the faces' check with its jaw line) |
| 4369213 | `sculpt.jawSwing`: below the lips the jaw's shapes are the lower teeth's stiff swing, other shapes the template's move times the teeth's scale. The faces' jaw check 29 of 30 to 30 of 30 |
| 4991aca | the F and V distance and the lips' opening: `cigar.acrossFromMiddleM`, `cigar.axisOnTheLipLine`, `speechJawShare` 1.19 |
| 7a9eba8 | fault 18, the cause: the groove under each bag began at full depth on the nose's side wall; `fadeEndsM` on a crease |
| 09054da | the hanging cheek's outward move 0.03/0.045 of the width to 0.01/0.015 |
| b102d6e | the eyes: upper lid's roll 7 to 9 mm out, the pouch 10.5 to 14 mm out; the groove's ends fade over 16 mm |
| b4f8755 | the cigar's ride from the 24 skin points nearest it (`cigar.rideFromNearestSkinPoints`) |
| 7b7dcd4 | the lower gum goes with its row of teeth (`mouthPartsShiftM.gums_lower`); README and RESULTS |
| (the tip) | this file; `cigar_skin.py`, the cigar against the skin read from outside the ride |

Merges of origin/main between them (f18dc06, 2490b8d, 1db259f, 8f46980, a66dac7 and the last one) each end with the
trailer. One old fault stays: the merge commit c2865ba (before this session) has no trailer; it was not
rewritten (merge only, never force).

The head files are not committed (the rule before the Look lock; ruling B91: the shipped heads will live at
`public/assets/men/<man>-head.film.glb` and `.rough.glb`, written only at the Look lock). Nothing is under `public/`.

## What must stay as it is

- The one command: `pipeline/blender/look/rebuild_all.sh --only=ict_facekit`.
- The three files it writes: `out/work/look/ict_facekit/sal-head.film.glb`, `sal-head.rough.glb`, `record.json`.
- The 68 shape names (the 52, the 15, `sal_cigarClench`). Film head at most 30,000 points (now 17,777), rough at most 8,000 (now 7,902).
- Read by other builders by NAME: node `head` extras `eyeTurnDegrees` (`in 30, out 32, up 22, down 26`),
  `blinkShutAt` (`left 1.0, right 1.0`), `partNumbers`; node `cigar` extras `rideM` (metres, Y up, +Z front,
  one move for each shape) and `ridesOn: "head"`; point attribute `_PART` on mesh `head` (0 skin,
  1 teeth_upper, 2 teeth_lower, 3 tongue, 4 gums, 5 mouth_interior). The face player's test counts the
  eyeball's 240 front points an eye: a highlight must be its own small mesh, and the lead is told before a
  count changes. If a name, a path, a count or the command must change, tell the lead before the push.
- `pipeline/blender/sal/sal.json` is this owner's file (decision B16). Nobody else writes it. This owner
  writes nothing outside `pipeline/blender/look/`, that file, `tests/look.<what>.test.ts` and one line of
  `package.json` for each npm script added. `pipeline/faces/` is the faces' owner's.
- `references/approved/` is never opened for writing. Work on the copies under `out/work/`.
- B70, after every change: read `jawOpen`'s stretch, `mouthClose` with `jawOpen`, the upper teeth through
  the skin at rest, `cigar_lip_line_mm`, run the gate, and run the faces' check (`npm run faces -- check`):
  its pass line is 30 of 30 jaw lines at or over 0.5; the lips' opening and the F and V distance no worse
  than 2aa71f1 (26.68 mm; median 1.66 mm). The check is not changed to fit the head.

## Every command, with its minutes (MEASURED on this machine, 4 cores)

| Command | Time | What it gives |
|---|---|---|
| `pipeline/blender/look/rebuild_all.sh --only=ict_facekit` | 2 min 29 s to 2 min 42 s once Blender (`.tools/blender`) and the template are there | both head files, `record.json`, stills, the stretch table, the teeth-and-tongue table, the winding check |
| `LOOK_DUMP=out/work/try.npz .tools/blender/blender --background --factory-startup --python pipeline/blender/look/build_head.py -- config/showcase.json Sal ict_facekit out/work/try --stills=presets --samples=16 --through --export` | 45 s (18 s without `--export --through`) | the four preset stills at 16 samples, both head files, the record, and the dump (points before and after, parts, triangles, every shape as built) |
| `FACES_HEAD_DIR=<folder with the two glb> npx vitest run tests/faces.head.test.ts tests/look.winding.test.ts` | 1 to 2 s | the gate: 12 tests (8 of the face player on the two files, 4 of the winding). It prints the cigar's ride lines |
| `npm run faces -- check` | 5 s | the faces' check. It ALWAYS reads `out/work/look/ict_facekit/` (`FACES_HEAD_DIR` moves only the head test): copy a quick build's two glb and record there first, or run the one command |
| `python3 pipeline/blender/look/measure_face.py F1=<copy of F1's rest panel>,chin=0.83 base=<still> now=<still> --out=overlay.png --json=numbers.json` | 2 s | the outline's width at each twentieth of the height and where the features sit |
| `python3 pipeline/blender/look/before_after_sheet.py out/work/look/ref/F1.png <middle row stills folder> <bottom row stills folder> <out path without ending>` | 3 s | the three-row sheet, one JPEG 1568 wide and the full PNG |
| `python3 pipeline/blender/look/check_winding.py <film.glb> <rough.glb>` | 1 s | which way the eyeballs, teeth, tongue and cigar face (the one command runs it) |
| `python3 pipeline/blender/look/cigar_skin.py <film.glb> <rough.glb>` | 5 s a file | the cigar's own mesh points against the skin at `jawOpen` 0 to 1 and three visemes, clench at 1: the least distance and the points in the flesh (step 0 below). Needs numpy and scipy |
| `npx tsc --noEmit` | under 1 min | types |
| `npx vitest run` (whole, alone on the machine) | 4 min 54 s to 6 min 10 s | run once on 7b7dcd4 at 7:48 AM, nothing heavy beside it: 100 files passed of 100; 1,199 tests passed of 1,199; none failed, none skipped (the head was built, so `tests/look.winding.test.ts` ran). Run a second time at 7:56 AM on 7e4cad5 (after the merge of origin/main f7d299f, which brought new test files): 111 files passed of 111; 1,266 tests passed of 1,266; 6 min 10 s |

The copy of F1's rest panel is the first of the four equal columns of `out/work/look/ref/F1.png`. The
middle row of every sheet is the stills of ad65ac4: `git worktree add ../wt_base ad65ac4`, the one command
there (2.5 min), keep its `stills` folder; remove the worktree after.

## The numbers of the head as pushed (full build of the tip; all MEASURED unless marked)

| What | ad65ac4 (base) | The tip |
|---|---|---|
| Film head: points, names, bytes | 17,777, 68, 7,403,016 | 17,777, 68, 7,402,392 |
| Rough head: points, names, bytes | 7,898, 53, 2,563,512 | 7,902, 53, 2,561,376 |
| Gate (8 of the face player + 4 winding) | 8 of 8 | 12 of 12 |
| Stretch `jawOpen` | 3.159 | 3.08 |
| Stretch `mouthClose` with `jawOpen` | 2.026 | 2.015 |
| Stretch `mouthClose` alone | 10.505 | 8.76 |
| Stretch `mouthRollUpper`, `mouthRight`, `mouthLeft` | 3.469, 3.251, 3.067 | 3.287, 3.182, 3.041 |
| Stretch, median of 65 shapes | 1.661 | 1.695 |
| Through at rest: upper teeth | 6 of 280 | 6 of 280, 1.15 mm (kit/14 section 9 NOT met) |
| Through at rest: lower teeth, tongue | 0, 0 | 0, 0 |
| Through `viseme_FF`: upper, lower | 9; 4 (0.67 mm) | 0; 20 (2.8 mm) |
| Through `viseme_PP`: upper | 31 (1.96 mm) | 2 (0.21 mm) |
| Through `viseme_aa`: upper | 21 (1.82 mm) | 24 (2.15 mm) |
| Shapes adding points through, sum | 792 (sum) | 40 shapes, 762 |
| Jaw line of `npm run faces -- check` | 29 of 30; lowest 0.47, median 0.702 | 30 of 30 at or over 0.5; lowest 0.66, median 0.782 |
| INFO line: jaw point | 36.97 mm under the lip | point 966, 57.82 mm (33.38 down), 37.87 mm under the lower lip; `mouthShrugLower` lifts it 8.46 mm |
| Closures; lip-to-teeth by height | - | 31 of 31; 25 of 25 |
| Lips' opening (2aa71f1: 26.68 mm) | 22.96 mm | 26.81 mm |
| F and V distance, lowest to highest (median) (2aa71f1: 1.23 to 5.44 (1.66)) | 4.11 to 8.33 (4.74) | 0.24 to 5.33 (0.84) |
| Cigar at `jawOpen` 1, film: "they end ... apart" (2490b8d: 2.3 mm) | - | 0.0 mm; ride (0.0, -20.8, -13.3) mm |
| Cigar at `jawOpen` 1, rough | - | 1.6 mm; ride (0.0, -12.2, -7.3) mm |
| Cigar node: left of the middle, under the eye line, in front | 20.7, 66.1, 46.3 mm | 24.0, 63.8, 44.2 mm; `rideM` 46 shapes |

`cigar_lip_line_mm`: -, -, -3.65, -3.38, -4.65, -4.87, -2.70, -0.69, 0.69, 1.29, 1.29, 0.97.
Record: `viseme_aa` opens 27.01 mm, `jawOpen` 33.33 mm; lip to upper teeth at rest 2.98 mm, at `viseme_FF`
0.81 mm (all with the clench at 1). The film cigar's test reads the same 24 points the ride is made from,
so its 0.0 is near 0 by construction: it no longer checks the ride from outside.

`measure_face.py`, rows above 0.75 (F1 / base / the tip): 0.80: 0.688 / 0.679 / 0.693; 0.85: 0.706 / 0.673
/ 0.626; 0.90: 0.713 / 0.685 / 0.558; 0.95: 0.713 / 0.697 / 0.423. Outline's gap to F1, all rows: base mean
0.018, largest 0.033; the tip 0.044, 0.29. Rows 0.05 to 0.85: base 0.018, 0.033; the tip 0.023, 0.080.
The base column's "-" cells were not read by this builder: UNKNOWN.

## Where each thing is set

- The man's form: `pipeline/blender/sal/sal.json`, `sculpt`: `scale`, `dome`, `ops` (ramps, blobs, creases
  in the template's common frame BEFORE the sculpt; summed), `forms` with `formsFrame` and `formsKeep`
  (the lower face's named volumes, places as shares of the head), `lateOps` (index 1 the upper lid's roll,
  2 the pouch, 3 the groove under the bag with `fadeEndsM`), `reliefs` (brow, hair band, lip tint).
- The jaw: `sculpt.carriedAsTheJaw` (which shapes keep the template's move) and `sculpt.jawSwing`
  (`fromShare` 0.72, `toShare` 0.80, `lipShapesBelowAsTheTeeth`). Code: `build_head.py`, where
  `REC["jaw_swing"]` is written. Both must be kept whatever else is taken back.
- Teeth, gums, tongue: `sculpt.mouthPartsWidthShare` (0.85); `look.json`, `templates.ict_facekit.mouthPartsShiftM`
  (`teeth_lower` and `gums_lower`, each [0, 0.003, -0.008]: Blender's frame, 3 mm back, 8 mm down); `sal.json`, `tongue`.
- Speech: `speechJawShare` (1.19) in `sal.json`; `fit_speech` in `build_head.py` (P and F, the candidate
  weights are in the loops); record `speech_fit`, `mouth_checks` (all read WITH the clench at 1).
- The cigar: `sal.json`, `cigar`: `acrossFromMiddleM`, `axisOnTheLipLine`, `rideFromNearestSkinPoints`;
  code `builder_shapes` (the clench), `cigar_mesh`, `ride_ring` in `build_head.py`; record `cigar_lip_line_mm`,
  `cigar_corner_point`, `cigar_in_from_corner_mm`, `cigar_axis_raised_to_the_lip_line_mm`, `cigar_ride_ring`.
- The stand under the head (stills only): `sal.json`, `stand`. The presets of the stills: `sal.json`, `presets`.
- Blink fit: `fit_blink`, record `lids`. The neck's edge: record `neck_edge`.
- Landmarks of the common frame, mm (x to his left, -y front, z up; record `landmarks_common_frame_mm`):
  nose tip (0, -46.5, -35.3); lip line z -69.7; lower lip front (0, -32.1, -77.6); chin front
  (0, -25, -104.9); mouth corner (24.3, -17.9, -71.0); brow (21.2, -20.9, 27.5); eye line about z 0
  (STATED: read by head_builder_three; not read again this session).
- The camera of the stills looks along +Y: the viewer's right is +X, his left, the cigar's side.

## What is not done, in the lead's order

The lead's order (7:40 and 7:51 AM): step 0, the cigar's ride measured from outside; then the hole under the
cigar, the fold at frame 68's shapes, the dent under the lower lip, the teeth, the rough head's cigar at a
wide jaw; after them the rest of the list. What two pairs of fresh reviewers named (STATED
by the lead, on stills of row D1.79, the letters' way, builds of 2490b8d and 1db259f, each reviewer alone):
a dark hole under the cigar at the right of the lower lip in 15 frames (largest at 49, 131, 178; a pale
piece in it in 9), at frame 68 a folded, rolled-out lower lip with a separate lump beside the cigar, and a
square dent under the lower lip at frames 52, 63, 87, 167, 170, 174.

The shapes worn at those frames (MEASURED by faces_owner_two from the job the stills were drawn from; frames
at 60 a second). On every one: `sal_cigarClench` 1.000, `mouthFrownLeft/Right` 0.318, and below 0.2:
`mouthSmileLeft` 0.19, `cheekSquintLeft/Right` 0.17, `mouthSmileRight` 0.14, `mouthShrugLower` 0.07,
`mouthUpperUpLeft` 0.04, `mouthUpperUpRight` 0.02.

| Frame | Named | Mouth shapes |
|---|---|---|
| 49 | hole, largest | `viseme_TH` 0.800, `jawOpen` 0.290, `viseme_aa` 0.03 |
| 131 | hole, largest | `viseme_aa` 0.702, `jawOpen` 0.05, `viseme_I` 0.05 |
| 178 | hole, largest | `viseme_aa` 0.714, `viseme_PP` 0.20, `jawOpen` 0.06 |
| 68 | folded lower lip, lump beside the cigar | `viseme_U` 0.996, `jawOpen` 0 |
| 174 | square dent under the lower lip | `viseme_kk` 0.824, `jawOpen` 0.11 |
| 52, 87 | dent | `viseme_aa` 0.28 and 0.42, `jawOpen` 0.06 and 0.03 |
| 63 | dent | `viseme_kk` 0.73, `jawOpen` 0.09 |
| 167, 170 | dent | `viseme_O` 0.31; `viseme_RR` 0.51, `jawOpen` 0.04 |

UNKNOWN (faces_owner_two's words): which makes the hole, the `viseme_` shape alone or its sum with the
clench at the cigar's side. faces_owner_two's list of stills that would say which of the two it is (its
list, not drawn by anyone yet): `viseme_aa` 0.7; `viseme_TH` 0.8 with `jawOpen` 0.29; `viseme_U` 1;
`viseme_kk` 0.82; each one twice, with and without `sal_cigarClench` 1 and `mouthFrownLeft/Right` 0.318.

The rest face and the clench (the lead's question 4a, answered as written in README): `sal_cigarClench` at 0
is the face without the clench, lips shut. The clench at 1 parts the lips 12.5 mm at the cigar's place
(1,389 points move, the most 11.8 mm) (MEASURED). The stills' preset `neutral` is not the rest shape: it
wears `sal_cigarClench` 1, `mouthFrownLeft/Right` 0.4 and `mouthShrugLower` 0.6 (`sal.json`, `presets`).

### Step 0: the cigar's ride needs a measure from outside (the manager's word, 7:45 AM)

In the manager's words (STATED by the lead, 7:51 AM): "The cigar's ride: a test that reads the same 24 points
the ride is made from no longer proves it, as its builder says. Give it a measure from outside (other skin
points, or the stills at the widest jaw before a fresh reviewer) before that head is called passed." So no
head with `rideFromNearestSkinPoints` is called passed on the ride until that measure exists.

A first measure from outside was read at 7:54 AM (MEASURED; `python3 pipeline/blender/look/cigar_skin.py <head.glb> ...`,
added with this file; its output of 7:54 AM is the work file `out/work/h4/cigar_skin.txt`). It takes the 260 points of the cigar's own mesh
from the file, moves them by the file's `rideM`, and for each finds the nearest place on the skin's
triangles (`_PART` 0) with the shapes worn. "Least" is the smallest distance of a cigar point that is not
in the flesh. "Under" is the count of cigar points in the flesh (a ray from the point straight to the front
crosses the skin an odd number of times) and how far the deepest of them is from the nearest skin (a
negative number). Every row wears `sal_cigarClench` 1. "Before" is the build of b102d6e (the ride from the
lips' ring, the same rule as 1db259f; 1db259f itself was not built for this).

| Shapes (clench 1) | Film now: least; under | Film before: least; under | Rough now: least; under | Rough before: least; under |
|---|---|---|---|---|
| `jawOpen` 0 | 0.29 mm; 11, -11.51 | 0.29; 11, -11.51 | 0.22; 12, -11.91 | 0.22; 12, -11.91 |
| `jawOpen` 0.25 | 0.42; 0 | 1.04; 3, -11.24 | 0.82; 3, -10.72 | 1.24; 4, -12.55 |
| `jawOpen` 0.5 | 1.60; 0 | 3.44; 0 | 3.28; 0 | 3.81; 1, -9.70 |
| `jawOpen` 0.75 | 2.73; 0 | 7.33; 0 | 6.91; 0 | 6.03; 0 |
| `jawOpen` 1 | 4.70; 0 | 10.06; 0 | 9.66; 0 | 8.28; 0 |
| `viseme_aa` 1 | 3.85; 0 | 7.47; 0 | 7.29; 0 | 6.32; 0 |
| `viseme_O` 1 | 4.41; 4, -8.73 | 1.27; 0 | 4.95; 0 | 3.85; 0 |
| `viseme_U` 1 | 2.39; 6, -12.44 | 1.93; 6, -6.20 | 2.17; 8, -11.23 | 1.37; 7, -14.33 |

What this says, and no more:
- The face player's line "they end 0.0 mm apart" is not the cigar's distance from the skin. By this
  measure the film cigar's surface is 4.70 mm from the nearest skin at `jawOpen` 1 (10.06 before the ride
  was changed), and 0.29 mm at `jawOpen` 0.
- On the ROUGH head the cigar is FARTHER from the skin than before at `jawOpen` 0.75 and 1 and at
  `viseme_aa` and `viseme_O` (9.66 against 8.28 mm at `jawOpen` 1). The lead's bar of 7:33 AM ("no farther
  from the skin beside it than on 2490b8d ... on the film head and on the rough one") was read with the
  test's line (1.7 to 1.6 mm); by this measure it is NOT met on the rough head.
- On the film head at `viseme_O` 1 four cigar points now stand in the flesh (none before) and the least
  distance of the others went from 1.27 to 4.41 mm; at `viseme_U` 1 the deepest point is 12.44 mm in
  (6.20 before). `viseme_U` is the shape of frame 68 (the fold and the lump).
- Limits: 260 points, not the cigar's whole surface; nearest place, not a ray along the cigar's own
  outward direction; "under" by one ray to the front; no still was drawn; 2490b8d and 1db259f were not built.

Still to do for step 0 (the lead's list): the same by rays from the cigar's surface along its outward
direction if the nearest-place reading is not taken; and four stills at `jawOpen` 1 with the clench (front,
three quarter, side from his left, from the player's eye) of 1db259f and of the tip, same framing, for two
fresh reviewers. For 1db259f: `git worktree add ../wt_1db 1db259f`, the one command there (2.5 min).

### The open steps, in the lead's order (7:40 and 7:51 AM)

1. The hole under the cigar. Two things were changed for it, both AFTER the reviewers' stills; whether the
   hole is still there on stills of the tip is UNKNOWN (no talking still was drawn by this builder).
   - The cigar's ride (b4f8755): at the frames' own shapes the film cigar now sits lower than on 1db259f by
     4.4 mm (frame 49), 5.1 mm (131), 5.2 mm (178), 4.0 mm (68), 2.5 mm (174) (MEASURED from `rideM` of the
     two files).
   - The lower gum goes with its row of teeth (7b7dcd4; `look.json`, `mouthPartsShiftM.gums_lower`).
     Before, the lower gum's front stood up to 6.0 mm ABOVE the lower teeth's top edge at the middle (at
     rest: gum z -62.8 mm, teeth -68.8 mm), because the row had been set 8 mm down without it. Now at rest
     the gum's top is 3.7 mm under the teeth's edge and 4.2 mm behind their front.
   - What a ray from the front first meets at frame 131's shapes (4 mm steps, 6 to 38 mm left of the
     middle; the place is given as its y: the front is negative, the lips' skin beside the opening stands
     at y -22 to -41 mm). Before: the gum across the whole opening, its front at y -8 to +26 mm in the
     lower three rows; the lower teeth on 3 rays. Now: the lower teeth on 9 rays (y -12 to +15, the lowest
     8 mm of the opening), the gum's front at y +6 to +11 on 4 rays just above them, and above that the gum
     mesh at y +15 to +84. Tables: `out/work/h4/gap_frame131_before_the_gum.txt`, `gap_frame131_now.txt`,
     `gap_under_the_cigar_jawOpen1.txt` (b4f8755) (work files).
   - With the gum's move: gate 12 of 12; `jawOpen` 3.08, the pair 2.015, rest upper 6, the cigar's line and
     the F and V distance did not move (MEASURED).
   - SEEN on the laugh's still after the gum's move: the pink slab inside the mouth sits lower; a small
     pale piece under the cigar's lower edge, between the cigar and the lower lip, not SEEN before
     (`out/work/h4/laugh_sheet6.jpg`). Which mesh it is: UNKNOWN (the lower teeth are the first guess).
   - Still open: over most of the opening the first surface met is the gum mesh's far wall, at y +48 to
     +84 mm (the template's gum mesh reaches back to y +84 mm; its clay is pink, `CLAY`, `gums`
     (0.55, 0.25, 0.25)), not the mouth's dark inside and not the tongue. Untried: a dark clay for the
     gum's points behind y 0, or the mouth's inside brought in front of that wall.
     `out/work/h4/gap.py <dump.npz> <shape>=<value> ...` (work file) prints the table for any shapes.
2. The fold at frame 68's shapes (clench 1 with `viseme_U` 0.996): not looked at on a still. One number
   from step 0: at `viseme_U` 1 six of the cigar's points stand in the flesh, the deepest 12.44 mm in.
3. The square dent under the lower lip (clench 1 with `viseme_kk` 0.73 to 0.82, `viseme_aa` 0.28 to 0.71, `viseme_O`,
   `viseme_RR`, each with the clench): not looked at. UNKNOWN. One thing to read first: `sculpt.jawSwing`
   blends two rules between 0.72 and 0.80 of the head's height, just under the lower lip.
4. Teeth through lips.
   - Lower teeth in the lower lip at `viseme_FF`: 20 of 280 points, deepest 2.8 mm (ad65ac4: 4, 0.67 mm).
     They are the front faces of the lower front teeth (z -72.7 to -80.5 mm, x within 7.5 mm). The F's fit
     chooses `mouthRollLower` 0.3 and the roll drives the lip back through the row. One try, taken out
     (note in `fit_speech`): with rolls 0.0 and 0.15 allowed the fit chose roll 0 and shrug 0.6; lower teeth
     through 0, upper 4 (0.27 mm), but the lip stood 3.99 to 5.45 mm from the upper teeth at the F and V
     sounds (median 4.86; the aim is 1.66 or under). Untried: the lower row further back at rest
     (`mouthPartsShiftM.teeth_lower` and `gums_lower` together, y now 0.003) and read the F again; or a
     roll between 0.15 and 0.3.
   - Upper teeth at rest: 6 of 280, deepest 1.15 mm: kit/14 section 9 is NOT met at rest. The six points
     are the top row (the roots' edge, z -55.1 mm) of the upper front teeth, x within 10.2 mm, y -36.3 to
     -37.6: they stand in the upper lip's inner wall. Untried: `mouthPartsShiftM.teeth_upper` about 1.3 mm
     back (it will add about that much to the F and V distance, now median 0.84 mm), or thinning the upper
     lip's inner wall there.
   - `out/work/h4/thru.py <dump.npz> '(rest)' viseme_FF` (work file; the same ray rule as `through_table`,
     in numpy) lists the points; it gave the build's own counts (6; 20).
5. The rough head's cigar at a wide jaw. Its ride at `jawOpen` 1 is (0.0, -12.2, -7.3) mm against the
   film's (0.0, -20.8, -13.3): its 24 nearest skin points hold both lips. By step 0's measure its surface
   is 9.66 mm from the nearest skin at `jawOpen` 1 (8.28 before the ride was changed). What it shows under
   its cigar at a wide jaw: UNKNOWN (no still of the rough head was drawn). Untried: the rough head's ride
   taken from the film head's ride, or its points chosen on the lower lip's side only (on the film head a
   ring cut to the lower lip failed the gate: film 4.1, rough 15.1 mm).
   Also the cigar on both heads: the lips do not wrap it; `sal_cigarClench` parts the lips, the hole is
   not shaped round the cigar. In the laugh a dark gap is SEEN above it at his left corner.
   The cigar's rule for finding the lip line is touchy: after any push near the mouth read
   `cigar_lip_line_mm` and run the gate.
6. The eyes. Lid roll and pouch were raised once (b102d6e); no highlight mesh (the bright mark is the
   light's own reflection). The deeper groove (6 mm, 4 mm wide) brings fault 18 back. Untried:
   `shapeOps`, `browDown*`, crease depth 0.008 and width 0.0032; the nose bulb radius [0.02, 0.019, 0.02],
   move [0, -0.011, -0.014].
7. The old lower-face pushes into forms, one at a time: `sculpt.ops` still holds the jowl blobs, the
   groove, the double chin, the chin knob, the dimple, the hollow and the fold, under the forms.
8. The laugh: a tall open mouth with the tongue as a slab, no line of lower teeth (SEEN). Untried: preset
   `open laugh` `jawOpen` 0.5, `tongue.belowEdgeM` 0.013.
9. `mouthRollLower` alone drives the lip back through the lower row (over 200 points, 15 mm).
10. `mouthClose` alone: stretch 8.76 (it is only meant with `jawOpen`; the pair is 2.015).
11. Hair: a raised band of hair-coloured clay on the skin (`reliefs`, `fringe`). No strands or cards.
12. The outline. Rows 0.05 to 0.85 of the height: gap to F1 mean 0.023, largest 0.080 (the base 0.018,
   0.033). Rows 0.90 and 0.95 are his collar on F1 and the body's to cover (the lead's ruling, 7:33 AM):
   the neck stays as it is.
13. `speechJawShare` 1.19 is this builder's own choice; the lead let it stand as a means, the faces' check
    and the reviewers' stills judge it.

## The measure's limits

- `measure_face.py` reads the built mouth's width short (the lip line turns pale toward the corner).
- Its brow line takes in the temple's hair on the builds.
- F1's chin row is set by hand (0.83 of the picture, the same number as `sal.json`, `frame.chinShare`):
  the collar hides the chin's end. F1's rows 0.90 and 0.95 are collar (STATED by eye), his neck there UNKNOWN.
- It did not find the eye and mouth lines on P1's head (a laughing face): no tool number for P1's features.
- The face player's cigar test reads the same 24 skin points the ride is now made from: near 0 by construction.

## Exact next steps for a fresh owner

1. `git checkout agent/blender-look && git pull`, `npm ci`, then the one command (2.5 min). Check that the
   numbers above come out the same. Build the base's stills once (ad65ac4 in a worktree) for the sheets.
2. The gate (2 s) and `npm run faces -- check` (5 s): 12 of 12, and the jaw line 30 of 30.
3. Step 0 first (the cigar's ride from outside: `pipeline/blender/look/cigar_skin.py`'s table above, then the eight stills
   for two fresh reviewers). Then work down "What is not done" in its order, one change at a time. After each: a quick build (45 s), the
   B70 numbers, the gate, the faces' check on a copy, the measure (2 s); one full build before each sheet.
4. A sheet at every heartbeat: top row a copy of F1, the base and the head now in the other two rows, two
   JPEGs with the built rows swapped and neutral names, a key file, the PNG of the first, and the numbers.
5. Before every push: `git status --short references/approved` prints nothing; `git fetch origin`;
   `git merge origin/main` with a message that ends with the trailer; `npx tsc --noEmit`; the gate; then push.

## Work files (git-ignored, on this builder's machine only; a fresh clone does not have them)

`out/work/h4/`: `base/` (full build of ad65ac4), `old2aa/` (build of 2aa71f1), `b3` to `b5` (the builds
of sheets 3 to 5), quick builds `q13` to `q19` with their dumps, the sheets `sheet_h4_*`, helper scripts
(`rows.py` the B70 numbers from a dump and a record, `thru.py` the teeth through the skin point by point,
`gap.py` what a ray from the front meets first in the mouth's opening, `fv.mjs` and `open.mjs` the faces'
F and V distance and lips' opening on one glb, `sheet.sh` a whole sheet with its numbers). None is needed:
every number above can be made again with the commands of the table.
