# B6812 Printout: (1) Raw-Still Reads (a)–(g), (2) Donnie `f = 1216` 4-Still Judge, (3) Held Sheets, and (4) Checks of Record

- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`
- Line for every commit: `tests/faces.shapes-left-out`
- Branch: `scratch/faces-b6720-pitchlid-trial-a` (nothing offered, placed, or laid; sealed key held outside repo at `/tmp/b6812_sheet_key.md`; frozen rule untouched at `644c10d0e`, `pipeline/faces/b6636_frozen_rule.py` sha256 `2e94fadb0ade37bde50da701eb3d0d0fac9f02b9b78945d8427eb4e4d7276fc5`).
- Nothing is called MET.

## 1. B6812 (1): Raw-Still Numeric Reads for (a)–(g) (No Draw, MEASURED from Raw Stills)

- **(a)** `donnie_rough_nf0.png` (`0743e0b4`) viewer-right eye outer white (`x=322..348, y=176..196`): **`minLum = 0.0`** (pure black pixels present) vs `donnie_rough_nf0_guard.png` (`1345832c`): **`minLum = 19.5`** (0 pure-black pixels).
  - Stands in the **raw still** (only on `0743e0b4`; gone under the guard).
  - Carry line (faces + Donnie rough head): On `0743e0b4`, Donnie's rough `nf0` still has `minLum = 0.0` pure-black lid-edge pixels at the viewer-right outer sclera under the standing `eyeBlink = 0.1655` lid (`minLum = 19.5` once the lid lifts to `0`).
- **(b)** `donnie_rough_nf0_guard.png` vs `donnie_film_nf0_guard.png` iris box (`y=175..195/171..191, x=152..170`): rough `meanRGB = [70.9, 43.5, 37.9]`, `p90Lum = 185.4` (binary dark-disc/sclera step) vs film `meanRGB = [40.5, 19.6, 15.3]`, `p90Lum = 57.7` (smooth brown iris gradient).
  - Stands in the **raw still** (`0743e0b4` and guard both).
  - Carry line (Donnie head builder / rough tier): In raw `donnie-head.rough.glb` stills, Donnie's iris renders as a dark stepped disc without the brown ring/pupil separation visible on `film`.
- **(c)** `sal_rough_rest_before.png` (`27bc81012969`, identical bytes before/guard) vs `sal_film_rest_before.png` R-eye upper lid (`y=138..146, x=92..122`): rough **`max|dx| = 156.4`**, `16` dark pixels (`<20`) vs film **`max|dx| = 101.7`**, `10` dark pixels.
  - Stands in the **raw still** (`0743e0b4` and guard identical bytes).
  - Carry line (Sal head builder / rough tier): In raw `sal-head.rough.glb` stills, Sal's rough upper lid line and lower iris edge show harsher 1-pixel stair-steps (`max|dx| 156.4` vs `101.7` on `film`).
- **(d)** Horizontal mean luminance profile across the nose bridge in raw `vince_film_rest.png` (`y=150..185, x=195..240`): **`min = 116.4, max = 174.5` (`58.1` lum jump, sharp `max|dx| = 11.9/px`)**; raw `sal_film_rest_before.png` (`y=140..175, x=175..220`): `min = 154.0, max = 163.8` (`9.8` lum jump, `max|dx| = 1.2/px`).
  - Stands in the **raw still** (`0743e0b4` and guard both).
  - Carry line (Vince/Sal head builders / room lighting): Raw Vince and Sal stills carry a pale vertical band down the nose bridge (`58.1` lum jump, `11.9/px` edge on Vince; `9.8` lum jump on Sal).
- **(e)** Raw Vince eye-band mean gradient magnitude: rest **`film = 7.30` vs `rough = 9.30`** (`-21.5%`); cards **`film = 6.23` vs `rough = 8.14`** (`-23.5%`).
  - Stands in the **raw still** (`0743e0b4` and guard both).
  - Carry line (engine/renderer `film` 16-pass render + Vince prop): Raw Vince `film` stills are measurably softer than `rough` across the eye band and foreground stick (`mean gradient 7.30 vs 9.30` rest, `6.23 vs 8.14` cards).
- **(f)** Raw `donnie_film_nf0.png` (`0743e0b4`) & `donnie_film_nf0_guard.png` lower lids (`y=193..206/192..205`): viewer-left `minLum = 105.8` (`before`) / `109.4` (`guard`); viewer-right `minLum = 106.5` (`before`) / `101.1` (`guard`).
  - Stands in the **raw still** (`0743e0b4` and guard both).
  - Carry line (Donnie head builder / `film` render): Raw Donnie `film` stills have localized dark spots (`minLum ~101–109`) on both lower lids on both `0743e0b4` and guard.
- **(g)** Raw Vince iris box (`y=156..172, x=123..139`): **`p25Lum = 0.3`** on both tiers (`rough medianRGB = [2.0, 0.0, 0.0]`, `film medianRGB = [40.0, 23.5, 12.5]` with `p25Lum = 0.3`).
  - Stands in the **raw still** (`0743e0b4` and guard both).
  - Carry line (Vince head builder): Raw Vince stills on both `rough` and `film` render the iris/pupil as a near-black flat shape (`p25Lum = 0.3`, rough median `[2, 0, 0]`) with little visible iris colour.

## 2. B6812 (2): Donnie at `frameNum = 1216` (`hand.whole`, seed `1987`) — Both Judges (MEASURED)

Tree commit: `1345832c3ceb9849b6adf5700fd51812d202ff01`.
Drawn once per tier without `--disable-dev-shm-usage` under `timeout 240`:
- `rough`: pre-draw `/` `2,460 MB`, `/dev/shm` `1,802 MB`, RAM `4,331 MB` -> **`43.9 s`, `errors=0`, `RC=0`**.
- `film`: pre-draw `/` `2,459 MB`, `/dev/shm` `1,802 MB`, RAM `4,320 MB` -> **`143.1 s`, `errors=0`, `RC=0`**; post-draw `/` `2,459 MB`, `/dev/shm` `1,802 MB`, RAM `4,351 MB`.

| Still (sha256 12) | Weights (`eyeBlink`, `eyeLookUp`) | Eye `(cx, cy)` | Exact judge (rows) | Diff vs before | Frozen rule (rows, branch) |
|---|---|---|---:|---:|---|
| `donnie_film_f1216_before.png` (`194fc05265ab`) | `0.3500`, `0.9000` | R `(153,169)` / L `(305,166)` | `17 (171..187)` / `16 (171..186)` | — | `7 (171..177, iris-at-lid)` / `8 (170..177, iris-at-lid)` |
| `donnie_film_f1216_guard.png` (`78cdc2e77568`) | `0.0000`, `0.9000` | R `(153,169)` / L `(305,166)` | `26 (165..190)` / `24 (165..188)` | **`+9 / +8 px`** | `14 (164..177, iris-at-lid)` / `14 (164..177, iris-at-lid)` |
| `donnie_rough_f1216_before.png` (`eade1cbe2439`) | `0.3500`, `0.9000` | R `(151,168)` / L `(306,166)` | `17 (170..186)` / `16 (171..186)` | — | `12 (167..178, iris-at-lid)` / `10 (168..177, iris-at-lid)` |
| `donnie_rough_f1216_guard.png` (`2ba9929f4bee`) | `0.0000`, `0.9000` | R `(151,168)` / L `(306,166)` | `25 (165..189)` / `24 (165..188)` | **`+8 / +8 px`** | `16 (163..178, iris-at-lid)` / `12 (166..177, iris-at-lid)` |

- Exact judge call on both tiers: **`TOLD APART`** (`+9/+8 px` film, `+8/+8 px` rough). Every measured value landed inside the pushed `87ca0fdda` forecast (`before` `14..18` / `13..17`, `guard` `24..28` / `23..27`, lift `+8..+12`).

## 3. B6812 (3): Held Blind Comparison Sheets (Built & Pushed, Not Sent; Key Held Outside Repo)

- Copy of Donnie's approved face made by `cp` alone into `/tmp/b6812_copy/F3_copy.png` (sha256 `0fdc9fa0c9c6d4aad9e889a42443198e76d12acf70dc91f5cbd54c634758d4ff`; `references/approved` untouched).
- `pipeline/faces/b6812_sheet_1x.png` (`1560x1969`, sha256 `6807ca9f4539`, 5 rows: Donnie rest film/rough, Donnie f1216 film/rough, 1 null, sides & row order by lot seed `6812`, `Copy | A | B`).
- `pipeline/faces/b6812_sheet_4x.png` (`3012x1304`, sha256 `2a76bcbeb33c`, `Image.NEAREST` 4x eye band, `Copy | A | B`).
- Sealed key held privately outside repo at `/tmp/b6812_sheet_key.md`.

## 4. B6812 (4): Checks of Record Reading a Lid Weight or Eye Opening of Vince or Donnie (By File, No Run)

| Test file | What it reads on Vince / Donnie | Forecast on guard (`1345832c`) |
|---|---|---|
| `tests/faces.lid-rule.test.ts` | Lid-rule bounds (`eyeBlink`, `eyeLookDown`, `REST_LID_FLOOR`, `applyLidRule`) on all 3 men | **PASS** (already ran green on `1345832c`: 25 passed in B6749) |
| `tests/faces.vince-donnie-card-look.test.ts` | Drawn eye opening (`openPx`) & visible ball for Vince & Donnie at cards on both tiers | **PASS** (already ran green on `1345832c`: 4 passed in B6749; Vince `+1 px` moves away from floor, Donnie `0 px` diff) |
| `tests/faces.vince-between-lines-rest.test.ts` | Vince rest `eyeBlink` / `eyeLookDown` between spoken lines | **PASS** (already ran green on `1345832c`: 2 passed in B6749) |
| `tests/faces.nod-lids.test.ts` | `eyeBlink` / lid weights during nod/head-pitch transitions across men | **PASS** (already ran green on `1345832c`: 3 passed in B6749) |
| `tests/faces.blink-tail-squeeze.test.ts` | `eyeBlink` & `eyeSquint` during blink tail across men | **PASS** (already ran green on `1345832c`: 3 passed in B6749) |
| `tests/faces.laugh.test.ts` | Lid/squint/blink weights during laugh across men | **PASS** (already ran green on `1345832c`: 7 passed in B6749) |
| `tests/faces.laugh-squeeze.test.ts` | Laugh eye-opening / squeeze bounds across men | **PASS** (already ran green on `1345832c`: 2 passed, 1 expected fail in B6749) |
| `tests/faces.smile-scowl.test.ts` | Smile/scowl lid & face weights across men | **PASS** (already ran green on `1345832c`: 6 passed in B6749) |
| `tests/faces.eased-step.test.ts` | Eased step weights (including `eyeBlink` / `eyeLookDown`) across men | **PASS** (already ran green on `1345832c`: 4 passed in B6749) |
| `tests/faces.live.test.ts` | Live blink / look-pitch weights across men | **PASS** (already ran green on `1345832c`: 10 passed in B6749) |
| `tests/faces.eye-disc-drawn.test.ts` | Drawn eye-disc / opening visibility across men | **PASS** (already ran green on `1345832c`: 10 passed, 4 expected fail in B6749) |
| `tests/faces.seat-head-turn.test.ts` | Seat head-turn cap & shut-lid (`eyeBlink = 1`) visibility check on Donnie/Vince/Sal | **PASS** (STATED by file: guard only removes non-blink `pitchLid` for Vince/Donnie; `eyeBlink = 1` override and head-yaw cap untouched; not in the 14-file B6749 run) |
| `tests/faces.head.vince.test.ts` | Vince GLB static mesh & `extras.blinkShutAt` (`{left: 1, right: 1}`) | **PASS** (STATED by file: reads static GLB only, no `src/faces/` runtime; not in the 14-file B6749 run) |
