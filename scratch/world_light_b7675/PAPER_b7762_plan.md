# B7762 Plan Paper — Item 3(i)–(ii) (Pushed Before Start, Scratch Only)

- **Timestamp (MT)**: `2026-12-13 11:52 AM MST` (`MEASURED`)
- **Branch**: `agent/world-light-b7675-scratch` off `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`STATED`)
- **Runner**: `scratch/world_light_b7675/run_b7762.mjs` (`STATED`)
- **Reads named first (`MEASURED`)**: `src/world/lights.ts` (`l.125, 879, 1638–1654`), `/dev/shm/b7751_out/over_film_chg_b7751.png`, `/dev/shm/b7730_out/over_rough_chg_b7739.png`, `/dev/shm/b7675_out/over_film_base.png`, `/dev/shm/b7730_out/over_rough_base_w028.png`.

---

## 3(i) — Pale Band Box by Pixel & Forecasts for Item 3's One Line (`bsUp` `0.32 -> 0.05`) (`MEASURED` & `RECKONED`)

- **Stills where our look finds the band plainest**: `over_film_chg_b7751.png` (film, `2720x1530`) and `over_rough_chg_b7739.png` (rough `w028`, `2720x1530`).
- **Band box by px on BOTH stills**: **`(1020, 560, 1420, 680)`** (across the curved knuckle ridge / mid-back of Donnie's near R hand, where luma `Y` jumps by `+50.3` on film and `+61.4` on rough over base `07307998`):
  - `over_film_base`: `[149.4, 85.3, 55.2]` (`Y = 96.8`) -> `over_film_chg_b7751` (`0.32`): `[210.4, 131.8, 112.2]` (`Y = 147.1`).
  - `over_rough_base_w028`: `[145.2, 77.6, 50.5]` (`Y = 90.0`) -> `over_rough_chg_b7739` (`0.32`): `[214.6, 136.9, 109.4]` (`Y = 151.4`).
- **Hand boxes by px**: `R = (1080, 300, 1380, 560)`, `L = (2360, 330, 2600, 450)`.

### Forecasts for ONE Start (`run_b7762.mjs`, 2 stills, `bsUp` `0.32 -> 0.05` over B7751 scratch change)

| Still | Box | Previous (`0.32`) (`MEASURED`) | Forecast (`0.05`) (`RECKONED`) | Tolerance for `STOOD` |
|---|---|---|---|---|
| 1. `over_film_chg_b7762` (film) | `band (1020, 560, 1420, 680)` | `[210.4, 131.8, 112.2]` (`Y = 147.1`) | **`[186.0, 112.0, 93.0]`** (`Y ~ 126.4`, strictly darker) | `+-15.0 / 255` & `Y < 147.1` |
| 1. `over_film_chg_b7762` (film) | `R (1080, 300, 1380, 560)` | `[161.3, 93.4, 75.3]` | **`[159.5, 92.0, 74.0]`** | `+-4.0 / 255` |
| 1. `over_film_chg_b7762` (film) | `L (2360, 330, 2600, 450)` | `[180.0, 103.3, 86.1]` | **`[174.0, 99.5, 83.0]`** | `+-8.0 / 255` |
| 2. `over_rough_chg_b7762` (rough `w028`) | `band (1020, 560, 1420, 680)` | `[214.6, 136.9, 109.4]` (`Y = 151.4`) | **`[186.0, 113.0, 88.0]`** (`Y ~ 126.8`, strictly darker) | `+-15.0 / 255` & `Y < 151.4` |
| 2. `over_rough_chg_b7762` (rough `w028`) | `R (1080, 300, 1380, 560)` | `[151.1, 83.0, 62.1]` | **`[149.0, 81.5, 60.8]`** | `+-4.0 / 255` |
| 2. `over_rough_chg_b7762` (rough `w028`) | `L (2360, 330, 2600, 450)` | `[178.4, 106.8, 84.6]` | **`[171.0, 101.5, 80.0]`** | `+-8.0 / 255` |

---

## 3(ii) — Item 1's 11 Lines vs B7751's Scratch Change, and Which Sheen Rough Grade Leans On (`MEASURED`)

- **Diff between Item 1's 11 lines and B7751's scratch change**: B7751's scratch change as drawn had **12 lines**: Item 1's 11 hand lines (`src/world/lights.ts`: `l.879`, `l.1638–1640`, `l.1641–1653`) **PLUS 1 line** at `l.125` (`DONNIE_NECK_FILL_STRENGTH = 0.4 -> 0.16`). Item 1's 11 lines omit `l.125` because `donnie_painted` does not draw the bare neck (leaving `l.125` untouched also keeps `tests/world.donnie.neckstep.test.ts` untouched).
- **Which sheen the rough grade's numbers (`1.526, 1.511, 2.149`) lean on**: **`w028`** (`sheenColorFactor [0.28, 0.28, 0.28]`, `sheenRoughnessFactor 0.28`) — **NOT** the body file as it stands on disk (`sheenColorFactor [1, 1, 1]`, `sheenRoughnessFactor 0.28`).
- **Item 5 confirmation**: the lead's notes of our earlier mail are right — `tools/record-film-lab.mjs` draws 3 full stills (plus GPU cuff mask) and its seconds plus the test files' seconds are `UNKNOWN`.
