# B7889 Item 5 Result: ONE Rough Still of Sal's Raised Hand at `puff_reach`

Date: 2026-12-14 (~2:38 PM MST)
Order: B7889 Item 5 (ONE rough still of Sal's raised hand at `puff_reach`, bound `90 s`, removes nothing, no retry)
Forecast commit: `30b22d0f8a` (`FORECAST_b7889_item5_sal_puff_reach_rough.md`)
Sheet pushed: `scratch/world_light_b7675/b7889_sal_puff_reach_sheet.jpg` (also at `/dev/shm/b7889_sal_puff_out/b7889_sal_puff_reach_sheet.jpg`).
Surface: `bench.html?tier=rough&grade=aces` on `/tmp/work_draw` (`src/world/lights.ts` sha256 `ce5ba68e10302d4d`), `view("body", 40)`, `performance("sal.action.idle-at-the-table.2", 6)` (`puff_reach`).
Caveat (`STATED`): `bench.html?tier=rough&grade=aces` draws Sal alone under `buildLights(scene, neonAt)` (`lamp=1, neon=1`, `gradeNumbers().exposure`, Three.js ACESFilmicToneMapping) without the room/table or `sampler.ts` post-grade.

---

## 1. Run Health (`MEASURED`)
- Exit code: **`0`**, elapsed **`11.06 s`** (under `90 s` bound; shot `5.75 s`, `1` PNG `421,484` bytes).
- Floor watcher: `cut=None`, **`memLeast = 6,060 MB`**, **`rootLeast = 1,376 MB`**, **`shmLeast = 3,705 MB`**, `pgrep = 0` at begin and end.
- `cigarTipM = [0.156, 1.142 m, -0.556]`, `cigarTipPx = [748.1, 213.2]`.

---

## 2. Forecast Scoreboard (`3/4 STOOD`, `1/4 FELL`)

| ID | Forecast (`30b22d0f8a`) | Measured Result | Verdict |
|---|---|---|---|
| **F1** | Exit `0` in `~10–30 s`, `memLeast >= 5,000 MB` | Exit `0`, `11.06 s`, `memLeast = 6,060 MB`, `rootLeast = 1,376 MB`, `shmLeast = 3,705 MB` | **STOOD** |
| **F2** | `cigarTipM[1] > 1.02 m` | `cigarTipM[1] = 1.142 m` (`0.122 m` above `1.02 m` cap release) | **STOOD** |
| **F3** | Sal's raised right hand `> 5.0%` BURNT | **`0.00%` (`0/15,481` px)** burnt on `sal_R_raised_hand [648, 152, 785, 265]` (`maxRGB = [243, 226, 202]`, `fgMeanRGB = [144.5, 80.2, 60.0]`) | **FELL** |
| **F4** | Sal's resting left hand `0.0%` burnt | **`0.00%` (`0/17,360` px)** burnt on `sal_L_resting_hand [750, 368, 905, 480]` (`maxRGB = [230, 156, 130]`) | **STOOD** |

---

## 3. Box Measurements (`MEASURED`, burnt share beside every skin box)
- Whole frame (`1280x720`): **`0`** burnt pixels (`max(R,G,B) == 255`).
- `sal_R_raised_hand [648, 152, 785, 265]`: **`0.00%` (`0/15,481`)** burnt, `maxRGB = [243, 226, 202]`, `fgMeanRGB = [144.5, 80.2, 60.0]`.
- `sal_R_wrist_lit [650, 200, 745, 260]`: **`0.00%` (`0/5,700`)** burnt, `maxRGB = [243, 226, 202]`.
- `sal_L_resting_hand [750, 368, 905, 480]`: **`0.00%` (`0/17,360`)** burnt, `maxRGB = [230, 156, 130]`, `fgMeanRGB = [153.4, 94.6, 83.7]`.
- `sal_neck [565, 250, 715, 295]`: **`0.00%` (`0/6,750`)** burnt, `maxRGB = [242, 226, 198]`, `fgMeanRGB = [164.7, 112.2, 83.7]`.
- `sal_crown [560, 2, 715, 90]`: **`0.00%` (`0/13,640`)** burnt, `maxRGB = [233, 195, 163]`.
- Note: On `bench.html?tier=rough&grade=aces`, Sal's raised right hand at `puff_reach` is angled away from the overhead lamp / partially shadowed by his face and fingers and does NOT burn (`0.00%`, max channel `243`). Whether the full room `sampler.ts` post-grade pushes any pixel from `243` to `255` remains `UNKNOWN` without a room draw.
