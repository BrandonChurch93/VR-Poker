# B6824 Printout: (1) `f = 1216` vs Approved Bounds, (2) Whole-Night `eyeBlink` Tally, (3) One-Page Guard Paper (Not Offered), and (4) Carry-Line Ownership `(b)`–`(g)`

- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`
- Line for every commit: `tests/faces.shapes-left-out`
- Branch: `scratch/faces-b6720-pitchlid-trial-a` (forecast pushed first at `a04117c77`).
- Nothing is offered; nothing is called MET; frozen rule untouched at `644c10d0eed315e436bcd2dd4211ba45f2889e3e` (`pipeline/faces/b6636_frozen_rule.py` sha256 `2e94fadb0ade37bde50da701eb3d0d0fac9f02b9b78945d8427eb4e4d7276fc5`). No head's builder mailed.

## 0. Preamble Check: `(d)`, `(e)`, and `(g)` on the Guard's Raw Stills (MEASURED)

All three `(d)`, `(e)`, and `(g)` are **MEASURED** directly on the guard's raw stills (`pipeline/faces/b6749_stills/`):
- **(d)** `vince_film_guard.png` nose bridge (`y=150..185, x=195..240`): `min = 113.0, max = 171.9` (`jump = 59.0, max|dx| = 11.8/px`); `sal_film_rest_guard.png` (`y=140..175, x=175..220`): `min = 147.2, max = 157.4` (`jump = 10.2, max|dx| = 1.3/px`).
- **(e)** Guard Vince eye-band mean gradient magnitude (`y=125..205, x=80..360`): rest `film = 6.92` vs `rough = 8.61` (`-19.6%`); cards `film = 5.91` vs `rough = 7.63` (`-22.5%`).
- **(g)** Guard Vince iris box (`y=156..172, x=123..139`): `p25Lum = 0.2` on both tiers (`vince_rough_guard.png` `medianRGB = [2.0, 0.0, 0.0]`; `vince_film_guard.png` `medianRGB = [37.0, 23.5, 11.5]`).

---

## 1. B6824 (1): Donnie `frameNum = 1216` vs Approved Copy's Bounds (MEASURED)

Tree commit: `1345832c3ceb9849b6adf5700fd51812d202ff01`.
Approved copy (`F3 rest`, `IPD_copy = 154.00 px`, `pipeline/faces/b6646_built_calls_print.md`):
- **R (VL, F3 rest VL)**: blind `[22..23]` -> B6655 (b) by-man bound (`±3 px`): **`[19..26]`**; blind `±2 px` band: **`[20..25]`**.
- **L (VR, F3 rest VR)**: blind `[22..25]` -> B6655 (b) by-man bound (`±3 px`): **`[19..28]`**; blind `±2 px` band: **`[20..27]`**.
- Scale (`IPD_copy / IPD_still`): `film` `IPD = 152.03 px`, `scale = 1.0130`; `rough` `IPD = 155.01 px`, `scale = 0.9935`.

| Still (sha256 12) | Eye | Exact -> Scaled | B6655 (b) `±3` Call | Blind `±2` Call | Frozen -> Scaled (aside) | Frozen `±3` / `±2` Call |
|---|---|---|---:|---:|---|---|
| `donnie_film_f1216_before.png` (`194fc05265ab`) | R (VL) | `17 -> 17.22` | **OUTSIDE** (`-1.78`, LESS OPEN) | **OUTSIDE** (`-2.78`) | `7 -> 7.09` | **OUTSIDE** (`-11.91` / `-12.91`) |
| `donnie_film_f1216_before.png` (`194fc05265ab`) | L (VR) | `16 -> 16.21` | **OUTSIDE** (`-2.79`, LESS OPEN) | **OUTSIDE** (`-3.79`) | `8 -> 8.10` | **OUTSIDE** (`-10.90` / `-11.90`) |
| `donnie_film_f1216_guard.png` (`78cdc2e77568`) | R (VL) | `26 -> 26.34` | **OUTSIDE** (`+0.34`, MORE OPEN) | **OUTSIDE** (`+1.34`) | `14 -> 14.18` | **OUTSIDE** (`-4.82` / `-5.82`) |
| `donnie_film_f1216_guard.png` (`78cdc2e77568`) | L (VR) | `24 -> 24.31` | **INSIDE** | **INSIDE** | `14 -> 14.18` | **OUTSIDE** (`-4.82` / `-5.82`) |
| `donnie_rough_f1216_before.png` (`eade1cbe2439`) | R (VL) | `17 -> 16.89` | **OUTSIDE** (`-2.11`, LESS OPEN) | **OUTSIDE** (`-3.11`) | `12 -> 11.92` | **OUTSIDE** (`-7.08` / `-8.08`) |
| `donnie_rough_f1216_before.png` (`eade1cbe2439`) | L (VR) | `16 -> 15.90` | **OUTSIDE** (`-3.10`, LESS OPEN) | **OUTSIDE** (`-4.10`) | `10 -> 9.93` | **OUTSIDE** (`-9.07` / `-10.07`) |
| `donnie_rough_f1216_guard.png` (`2ba9929f4bee`) | R (VL) | `25 -> 24.84` | **INSIDE** | **INSIDE** | `16 -> 15.90` | **OUTSIDE** (`-3.10` / `-4.10`) |
| `donnie_rough_f1216_guard.png` (`2ba9929f4bee`) | L (VR) | `24 -> 23.84` | **INSIDE** | **INSIDE** | `12 -> 11.92` | **OUTSIDE** (`-7.08` / `-8.08`) |

Summary: Before the guard, **0 of 4** exact-judge eyes are inside (all 4 `LESS OPEN`); with the guard, **3 of 4** exact-judge eyes are **INSIDE** and **1 of 4** (`film R = 26.34`) sits `+0.34 px` above the `26` upper bound (`MORE OPEN`). All 8 frozen-rule readings stay `OUTSIDE (LESS OPEN)` because `eyeLookUp = 0.90` places the dark iris against the upper lid.

---

## 2. B6824 (2): Whole Played Night `eyeBlink` Diff (`night.first`, seed `2`, `67,059` Ticks, No Draw, MEASURED)

Script: `pipeline/faces/b6824_night_tally.ts` (tree commit `a04117c77`). Whole night ran to `game.over = true` (`67,059` ticks at 60 Hz = `18 min 37.65 s`).

| Man | Ticks changed (`%` of `67,059`) | `< 0.05` | `0.05..0.2` | `> 0.2` (max) | Longest run (start tick) | Inside blink fall / rise? |
|---|---:|---:|---:|---:|---:|---|
| **Sal** | **`0`** (`0.0%`) | `0` | `0` | `0` (`0.00`) | `0` | **NO** (`0`) |
| **Vince** | **`40,013`** (`59.7%`) | `28,017` | `9,183` | `2,813` (`0.35`) | **`278`** (`t = 23,406`) | **YES** (`24` ticks: `9` fall, `15` rise) |
| **Donnie** | **`41,401`** (`61.7%`) | `15,599` | `14,565` | `11,237` (`0.35`) | **`273`** (`t = 54,308`) | **YES** (`71` ticks: `14` fall, `57` rise) |

Forecast (`a04117c77`) hits & misses:
- **Misses**: (1) `night.first` seed 2 lasted `67,059` ticks (not `35,000–40,000`), so raw changed-tick counts (`40,013` / `41,401`) exceeded `10,000–28,000`; (2) `< 0.05` was the largest band (`28,017` / `15,599`), not `0.05..0.2`; (3) blink-edge ticks (`24` / `71`) were far fewer than `500–4,000` because blink ramps cross `0..0.35` in 1–2 ticks.
- **Hits**: Sal `0` everywhere; fraction of night (`59.7%` / `61.7%` inside `30%–70%`); longest run (`278` / `273` inside `150–450`); blink fall/rise touched (`YES` on Vince and Donnie).

---

## 3. B6824 (3): One-Page Paper — What an Offer of the Guard Would Be (NOT OFFERED)

- **Files & lines changed (`0743e0b4..1345832c`, 2 files, +7/-2 lines, no test/head/weight file edited)**:
  - `src/faces/live.ts` (`+3` lines at 982–984): export `LOOK_PITCH_LID_BY_MAN: Record<ManName, boolean> = { Sal: true, Vince: false, Donnie: false }`.
  - `src/faces/face.ts` (`+4/-2` lines at 8, 265–268): import `LOOK_PITCH_LID_BY_MAN`; compute `dynamicPitch = LOOK_PITCH_LID_BY_MAN[man] ? pitch : Math.max(0, pitch - look.head.pitch)` and feed `dynamicPitch` into `lidPitch` so Sal keeps steady `look.head.pitch` in `pitchLid` while Vince and Donnie take `pitchLid` from dynamic downward head dips only (nods and laugh head-shake).
- **Checks of record that read a lid weight or eye opening of Vince/Donnie & forecast on guard**:
  - 11 files already ran green on `1345832c` in B6749 (`PASS` MEASURED): `tests/faces.lid-rule.test.ts` (25 pass), `tests/faces.vince-donnie-card-look.test.ts` (4 pass), `tests/faces.vince-between-lines-rest.test.ts` (2 pass), `tests/faces.nod-lids.test.ts` (3 pass), `tests/faces.blink-tail-squeeze.test.ts` (3 pass), `tests/faces.laugh.test.ts` (7 pass), `tests/faces.laugh-squeeze.test.ts` (2 pass, 1 expected fail), `tests/faces.smile-scowl.test.ts` (6 pass), `tests/faces.eased-step.test.ts` (4 pass), `tests/faces.live.test.ts` (10 pass), `tests/faces.eye-disc-drawn.test.ts` (10 pass, 4 expected fail).
  - 2 additional files forecast `PASS` (STATED by file): `tests/faces.seat-head-turn.test.ts` (reads `eyeBlink = 1` override & yaw cap, untouched) and `tests/faces.head.vince.test.ts` (reads static GLB `extras.blinkShutAt` only).
- **Pictures changed by exact-judge px (`guard 1345832c` vs `standing 0743e0b4`, MEASURED)**:
  - **Sal**: **`0 px`** everywhere (rest & cards, `film` & `rough`: byte-identical PNGs; `0` ticks changed over `67,059`-tick night).
  - **Vince**: rest `film +0/+1 px`, `rough +0/+0 px`; cards `film +1/+1 px`, `rough +1/+1 px` (blind reader at 4x read all 4 Vince pairs as `SAME`).
  - **Donnie at rest (`nf0`)**: `film +5/+4 px` (`19 -> 24` R, `19 -> 23` L), `rough +5/+4 px` (`18 -> 23` R, `18 -> 22` L) — clears Donnie rough rest `minLum = 0.0` pure-black lid-edge pixels (`-> 19.5`) and brings all 4 Donnie rest eyes inside B6655 (b) bounds (`NOT TOLD APART` from copy).
  - **Donnie at `frameNum = 1216` (`hand.whole`, `eyeLookUp = 0.90`)**: `film +9/+8 px` (`17 -> 26` R, `16 -> 24` L), `rough +8/+8 px` (`17 -> 25` R, `16 -> 24` L) — moves 3 of 4 eyes from `LESS OPEN` into approved rest bounds (`film R = 26.34` sits `+0.34 px` above `26`).
- **What stays NOT READ**:
  - Blind reader scores on `b6812_sheet_{1x,4x}.png` (Donnie rest & `f = 1216` vs approved copy `F3`).
  - Vince at a deep downward head-pitch + `eyeLookUp` moment (analogous to Donnie `f = 1216`, `> 0.2` band covers `2,813` ticks of Vince's night).
  - Full-repo test suite run outside the 14 face-lid test files run in B6749.
  - Motion-video / multi-frame playback review of the `24` (Vince) and `71` (Donnie) blink-shoulder ticks and transitions into/out of downward card looks.

---

## 4. B6824 (4): Carry Lines `(b)`–`(g)` — Ownership by File (STATED by File, No Owner Mailed)

- **(b)** Donnie rough iris dark stepped disc -> **Head file**: `public/assets/men/donnie-head.rough.glb` (rough-tier eye mesh/texture; `donnie-head.film.glb` shows the brown iris ring on the same page/lights).
- **(c)** Sal rough upper lid & lower iris 1-px stair-steps -> **Head file**: `public/assets/men/sal-head.rough.glb` (rough-tier lid/iris mesh edge; `sal-head.film.glb` is smoother on the same page/lights).
- **(d)** Vince & Sal pale vertical band down nose bridge -> **Light + head files**: `src/world/lights.ts` (key-light specular/diffuse angle) on the nose-bridge normals/roughness of `public/assets/men/vince-head.{film,rough}.glb` and `public/assets/men/sal-head.{film,rough}.glb`.
- **(e)** Vince `film` stills softer than `rough` across eye band and foreground stick -> **Page's drawing code**: `src/capture/api.ts` (`config.tiers.film.samples` multi-sample jitter/accumulation pass vs single-sample MSAA on `rough`).
- **(f)** Donnie `film` lower-lid dark spots -> **Head file**: `public/assets/men/donnie-head.film.glb` (lower-lid mesh/texture/AO; absent on `donnie-head.rough.glb`).
- **(g)** Vince near-black flat iris on both tiers -> **Head files**: `public/assets/men/vince-head.film.glb` and `public/assets/men/vince-head.rough.glb` (iris material/texture on both tiers).
