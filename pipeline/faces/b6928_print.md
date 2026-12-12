# B6928 (1), (2), (3) — Twelve-Night Tally Print, Upward-Look Paper, and Donnie-Alone Offer-Requirements Paper

- Branch: `scratch/faces-b6915-laugh-cap-96` (trial commit `3434cd40ed3e0fc52db17e022369c0a2ce4f39c1`, tally script `59f3556d38422be3d1d2b43dbe218a8b9204956e`, forecast `f031c3482a32d3b3287d537e65e0ef3fb6da95f7`).
- Status: **scratch trial only** — not offered, not laid, nothing called M-E-T by it. No test file edited.
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.

## Part (1): Twelve-Night Tally Before (`2424ed2ae`) vs After (`3434cd40e`)

### Tree Commits & File SHA-256s Before Numbers (B6523 (1))

- Script (`59f3556d3`): `pipeline/faces/b6915_twelve_night_tally.ts`, sha256 `e79f497369a9fad4f5f7fa88374631e887fc855b916b9dc94ce48dafd53cd884`.
- Untouched `before` tree (`2424ed2ae`, identical `src/` to `0743e0b4`):
  - `src/faces/live.ts`: sha256 `b6e2ac608cd8b3ca38437eecb8d9ac595a12b3db0241e7a975ba43e830bdf0b5`.
  - `src/faces/face.ts`: sha256 `962349ee503ae47e081c2fe84336a44434099808b4bdb531ceb76c0c125c79b2`.
- Trial `after` tree (`3434cd40e`, `LAUGH_PITCH_CAP_EASE_OUT_TICKS = 96`):
  - `src/faces/live.ts`: sha256 `44f14a1e120ef6971393494bde55b0d7ece1c8a7a9cd4dcedf5fb04815d6c85c`.
  - `src/faces/face.ts`: sha256 `9f2588efcedeb0cd6015d876840db4d5ef5d721d7382f0ec35e012aa19e13d66`.
- Disk before every start: `/` free `2,429 MB`, `/dev/shm` free `1,808 MB`.

### Six 4-Night Starts (MEASURED, One Start at a Time, Zero Timeouts)

| Start | Tree | Nights | Bound | Elapsed | Steps | `allGt2` | `laughEndOrCutGt2` (`cut` / `uncut`) | `nonLaughGt2` | `laughs` / `<112` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `before_p1` | `2424ed2ae` | `first:2,3,5,7` | `120 s` | `66.79 s` | `81,105` | `7,933` | `52` (`28` / `24`) | `7,881` | `9` / `9` |
| `before_p2` | `2424ed2ae` | `first:9,1987`, `later:2,3` | `100 s` | `80.82 s` | `97,674` | `9,722` | `40` (`30` / `10`) | `9,682` | `11` / `11` |
| `before_p3` | `2424ed2ae` | `later:5,7,9,1987` | `100 s` | `82.17 s` | `96,914` | `9,770` | `42` (`31` / `11`) | `9,728` | `10` / `10` |
| **`BEFORE` total** | `2424ed2ae` | **12 nights** | — | **`229.78 s`** | **`275,693`** | **`27,425`** | **`134` (`89` / `45`)** | **`27,291`** | **`30` / `30`** |
| `after_p1` | `3434cd40e` | `first:2,3,5,7` | `100 s` | `65.29 s` | `81,105` | `7,921` | `37` (`12` / `25`) | `7,884` | `9` / `9` |
| `after_p2` | `3434cd40e` | `first:9,1987`, `later:2,3` | `100 s` | `79.40 s` | `97,674` | `9,712` | `28` (`21` / `7`) | `9,684` | `11` / `11` |
| `after_p3` | `3434cd40e` | `later:5,7,9,1987` | `100 s` | `82.49 s` | `96,914` | `9,748` | `18` (`9` / `9`) | `9,730` | `10` / `10` |
| **`AFTER` total** | `3434cd40e` | **12 nights** | — | **`227.18 s`** | **`275,693`** | **`27,381`** | **`83` (`42` / `41`)** | **`27,298`** | **`30` / `30`** |
| **Delta (`after - before`)** | — | **12 nights** | — | `-2.60 s` | `0` | **`-44`** | **`-51` (`-47` / `-4`)** | **`+7`** | `0` / `0` |

### Key Findings on the Twelve Nights (MEASURED)

- **Steps `> 2.0 deg`**: total Sal 4-tick drawn steps `> 2.0 deg` fell from **`27,425`** to **`27,381`** (`-44` net). Within the laugh-end / cut-tail windows, steps `> 2.0 deg` fell from **`134`** to **`83`** (`-51`: cut-laugh tail `89 -> 42`, `-47`; uncut-laugh end `45 -> 41`, `-4`), while `nonLaughGt2` shifted `27,291 -> 27,298` (`+7`).
- **Peak steps**: `maxAllDeg` stayed `11.0000 deg` (`maxUncutEndDeg = 11.0000 deg` in both, because `inUncutEnd` overlaps the `16`-tick way-in on laughs shorter than `100` ticks); `maxCutTailDeg` read `5.5724 deg` before vs `6.5787 deg` after (from underlying look motion inside the `100`-tick cut-tail window).
- **Sal's laughs under `112` ticks**: **`30` of `30` Sal laughs (`100%`) across all 12 nights are shorter than `112` ticks** (`minLaughTicks = 28`, `maxUnder112Ticks = 60`, i.e., `0.47 s` to `1.00 s`). Consequently, `laughEnvelope(..., 16, 96)` never reaches a `1.0` plateau on any uncut Sal laugh in these 12 nights.

---

## Part (2): Paper — Sal's Five `+88` Steps (`-3.58` to `-3.64 deg`) and a Change Kept to That Kind of Look Alone

- Sources read (no start):
  - `99190aab:kit/notes/sal2/PAPER.b6042.reach-carry-home.md` (section 67.2, prints `kit/notes/sal2/prints/b6897/`).
  - `src/faces/live.ts` (sha256 `b6e2ac608cd8b3ca38437eecb8d9ac595a12b3db0241e7a975ba43e830bdf0b5`, lines `477-515`).
  - `src/scenes/sal/puppet/system.ts` (lines `349-384`, `900`).
  - `tests/faces.own-line-look.test.ts` (lines `45-60`).

### The Five Steps by Night and Moment (MEASURED in `99190aab` section 67.2)

- **Night 21**, Sal's `keys` part age `+88`: `-3.581491 deg` (followed past `+88` by `-5.07`, `-5.28`, `-4.26 deg`).
- **Night 29**, Sal's `keys` part age `+88`: `-3.636038 deg` (followed past `+88` by `-5.21`, `-5.52`, `-4.50 deg`).
- **Night 12**, Sal's `keys` part age `+88`: `-3.581491 deg` (followed past `+88` by `-5.07`, `-5.28`, `-4.26 deg`).
- **Night 7**, Sal's `keys` part age `+88`: `-3.581491 deg` (followed past `+88` by `-5.07 deg` at `+92`).
- **Night 3**, Sal's `keys` part age `+88`: `-3.581491 deg` (followed past `+88` by `-5.07 deg` at `+92`).

### What Kind of Look Each Is (STATED by file)

- All five are **upward pitch-recovery looks from down on the table/keys back up to eye level** at the end of Sal's `keys` action (`from[1] < eyes[1]` lifting to `to[1] > from[1]`).
- Because `-3.58` to `-3.64 deg` at `+88` is immediately followed by `-5.07` to `-5.52 deg` at `+92/+96`, the full vertical pitch swing is `~26–28 deg` (`-5.52 / 0.1994 = 27.7 deg`), with `+88` on the rising shoulder of the `0.5 s` (`30`-tick) cubic smoothstep and `+92/+96` at its midpoint.
- Four of five (`nights 21, 12, 7, 3`) share the exact same `-3.581491 deg` at `+88` and `-5.07 deg` at `+92` (same start/end target geometry); night 29 is `~0.055 deg` steeper at `+88` (`-3.636038 deg`). Exact `lookAt` label (`"You"` vs another seat) on each moment is **UNKNOWN** without a run (no start per B6928 (2)).

### What a Change Kept to Upward Pitch-Recovery Looks Alone Would Take and Cost (STATED by file)

- **What it takes (`src/faces/live.ts:493-503` `headSecondsForLook`, ~5 lines, 0 config keys, 0 new state)**:
  - Leave `HEAD_TURN_EASE_REF_DEG = 49.5` untouched for all horizontal/yaw and downward looks.
  - Add an upward-pitch-only reference `HEAD_UP_PITCH_EASE_REF_DEG = 10.0` applied only when lifting from a downward gaze (`pitchFrom > 0`, `upPitchDeg = Math.max(0, (pitchFrom - pitchTo) / RAD)`):
    `L.headSeconds * Math.max(1, turnRad / (49.5 * RAD), upPitchDeg / 10.0)`.
- **What it costs**:
  - Horizontal across-table looks (`60 deg` / `83 deg` yaw at eye level): **`0.00 s` cost** (untouched: `0.61 s` / `0.84 s`; eyes -> head -> shoulders order preserved).
  - Downward looks (eye level -> cards/keys): **`0.00 s` cost** (untouched: `0.50 s`).
  - Deep down-to-up recovery looks (`~27.7 deg` upward pitch, like the `+88..+100` keys recovery): head ease lengthens from `0.50 s` (`30` ticks, finish at `36` ticks) to `1.39 s` (`83` ticks, finish at `89` ticks) — **`+0.89 s` (`+53` ticks) slower** to finish lifting from a deep bow (keeping both `+88` and `+92/+96/+100` `<= 2.0 deg`).
- **Checks of record it touches**:
  - **`tests/faces.own-line-look.test.ts` (STILL EXPECTED RED)**: Sal's own-line lift from cards/table up to `"You"` is itself an upward pitch-recovery look. Line `55` hardcodes `headTurnTicks = 36` (`headDelaySeconds + headSeconds`) and `src/scenes/sal/puppet/system.ts:900` leads own lines by `ownLineLead = 36` ticks; lengthening upward pitch recovery to `~89` ticks leaves Sal bowed `> 12 deg` past `36` ticks on his own lines unless `ownLineLead` (`src/scenes/sal/puppet/system.ts`, not our file) or the test's settled window is also changed.
  - **`tests/faces.look-ease-turn.test.ts`, `tests/faces.look.night.test.ts`, `tests/faces.config.test.ts`, `tests/faces.head-share-you.test.ts`**: **EXPECTED GREEN** (horizontal yaw turns untouched; slower upward pitch only lowers per-tick head turn).

---

## Part (3): Paper — What Offering the Donnie-Alone Guard Would Take (No Offer Until Lead's Word)

- Sources read (no start):
  - `scratch/faces-b6720-pitchlid-trial-a`: `a39da813b:src/faces/live.ts`, `a39da813b:pipeline/faces/b6915_scored_print.md`, `aa73135bb:pipeline/faces/b6880_whole_night_steps.json` (sha256 `b21817704af6`).

### 1. Its Commit

- **No clean commit exists yet for `donnie-alone`.**
- `scratch/faces-b6720-pitchlid-trial-a` (`1345832c`..`a39da813b`) holds `LOOK_PITCH_LID_BY_MAN = { Sal: true, Vince: false, Donnie: false }` (Vince and Donnie both `false`). The `donnie-alone` configuration (`{ Sal: true, Vince: true, Donnie: false }`) was drawn and tallied via scratch harness overrides for `b6880` and `b6890` (`61d39cd0`).
- Offering it would require a new clean 2-file commit off `0743e0b4e5e8990add0835022de9bcdd1b7c9ec5` (`src/faces/live.ts`: `LOOK_PITCH_LID_BY_MAN = { Sal: true, Vince: true, Donnie: false }`; `src/faces/face.ts`: gate pitch-lid on `LOOK_PITCH_LID_BY_MAN[man]`), with no offer and no commit made until the lead's word.

### 2. Checks of Record on `donnie-alone` (Green / Red / NOT READ)

- **Every check of record is `NOT READ` on `donnie-alone`** (`0` green, `0` red, `70/70` `tests/faces.*.test.ts` plus all `tests/scene.*` / `tests/world.*` / `tests/men.*` `NOT READ`), because no clean `donnie-alone` commit has been built or tested yet.
- Priority `tests/faces.*.test.ts` files touching Donnie's lids/eyes/blinks (all `NOT READ` on `donnie-alone`): `tests/faces.lid-rule.test.ts`, `tests/faces.live.test.ts`, `tests/faces.blink-tail-squeeze.test.ts`, `tests/faces.eased-step.test.ts`, `tests/faces.nod-lids.test.ts`, `tests/faces.eye-disc-drawn.test.ts`, `tests/faces.card-eye-convergence.test.ts`, `tests/faces.vince-donnie-card-look.test.ts`, `tests/faces.shapes-left-out.test.ts`, plus the other `61` `tests/faces.*.test.ts` files (`NOT READ`).

### 3. Largest Change in One Step With `donnie-alone` vs Without (`standing 0743e0b4`) on the Same Nights

- **MEASURED on 1 night** (`night.first`, seed `2`, `67,059` ticks / `134,116` eye-steps, `b6880_whole_night_steps.json` at `aa73135bb`, sha256 `b21817704af6`):
  - **Donnie**: `0.801967` without (`standing 0743e0b4`) vs **`1.000000`** with `donnie-alone` (`+0.198033` — ordinary `1 -> 0` blink end once the `0.1980` steady pitch-lid floor is removed; steps `> 0.3333`: `175` without vs `176` with; steps `> 0.3167`: `2,871` without vs `3,620` with; `0` cliff crossings in both).
  - **Vince**: `0.961141` without vs `0.961141` with (identical; `501` steps `> 0.3333` in both).
  - **Sal**: untouched (identical in both).
- **Other 11 nights** (`night.first` seeds `3, 5, 7, 9, 1987`; `night.later` seeds `2, 3, 5, 7, 9, 1987`): **`NOT READ`**.

### 4. Each Fault Reader `tz4` Named in Both Kinds (`61d39cd0`), With Whose Part It Is by File (STATED by file)

- **R1 (Donnie rest rough)** — flat near-black iris disc with no pupil; stair-stepped iris and lid edges: **heads / quality team** (`public/assets/men/donnie-head.rough.glb` mesh & texture; not `src/faces/`).
- **R2 & R11 (Donnie rest film & t46284 film)** — dark dash under left lower lid (`~x70-100 y183-203`); small dark hook on lower lid edge near `x200 y155`: **heads / quality team** (`public/assets/men/donnie-head.film.glb` mesh/texture/material & lighting; not `src/faces/`).
- **R3 & R9 (Sal rest rough & film, untouched)** — stepped dark marks at left eye inner end and upper lid edges; brown marks at band top (rough); small dark marks at both eyes' inner ends (film): **heads / quality team** (`public/assets/men/sal-head.{rough,film}.glb`; not `src/faces/`).
- **R4 (Donnie f1216 rough) & R5 / R11 (Donnie t46284 rough & film)**:
  - Irises turned up under upper lid / upper lid cuts iris flat or cuts iris top: **faces' owner** (`src/faces/live.ts` `eyeShapes`/`lookAtTick` eye-gaze pitch vs `src/faces/face.ts` / `src/faces/lids.ts` `applyLidRule`).
  - No pupil in sight & two single near-black rough px by left eye outer end (`x68-75 y108-131`): **heads / quality team** (`public/assets/men/donnie-head.rough.glb`).
- **R6 & R7 (Vince rest rough & film, untouched)** — red-and-white striped pole across left eye: **table / scene props & camera framing** (drink straw prop in front of Vince's seat, `src/scenes/table/`; not `src/faces/`).
