# B7884 Item 2 Result: Widened Front-Face Gate `(-0.016, -0.002, 0.074, 0.086)` One Rough Start on Scratch

Date: 2026-12-14 (~2:23 PM MST)
Order: B7884 Item 2 (ONE rough start on scratch, cut at `120 s`, nothing removed, no film start, no second start)
Forecast commit: `21d6a27a88` (`FORECAST_b7884_item2_widened_gate_rough_start.md`)
Scratch `src/world/lights.ts` sha256: `ce5ba68e10302d4d` (`zLo: -0.016, zHi: -0.002, xHiFull: 0.074, xHi: 0.086` on top of `38ed4dcb91`; base `/tmp/lights_base_07307998.ts` sha256 `c88f4c34d0bfc055`).
Comparison sheet: `scratch/world_light_b7675/b7884_rough_widegate_vs_b7840_sheet.jpg` (also at `/dev/shm/b7880_rough_out/b7884_rough_widegate_vs_b7840_sheet.jpg`).

---

## 1. Run Health (`MEASURED`)
- Exit code: **`0`**, elapsed **`41.02 s`** (under `120 s` bound; `v1_rough_widegate`: `19.55 s`, `v1_rough_base`: `16.65 s`, both tick `4416`).
- Floor watcher: `cut=None`, **`memLeast = 5,319 MB`** (above `3,000 MB` floor), **`rootLeast = 1,383 MB`**, **`shmLeast = 3,708 MB`**.
- Base determinism vs B7840 `/dev/shm/b7840_rough_out/v1_rough_base.png`: **`0` diff pixels (`max_px_diff = 0`)**.

---

## 2. Forecast Scoreboard (`7/9 STOOD`, `2/9 FELL`)

| ID | Forecast (`21d6a27a88`) | Measured Result | Verdict |
|---|---|---|---|
| **F1** | Exit `0` in `~35–60 s`, `memLeast >= 4,000 MB`, above all floors | Exit `0`, `41.02 s`, `memLeast = 5,319 MB`, `rootLeast = 1,383 MB`, `shmLeast = 3,708 MB` | **STOOD** |
| **F2** | `v1_rough_base.png` matches B7840 base with `0` diff px | `0` diff px, `max_px_diff = 0` | **STOOD** |
| **F3** | `brow_bridge [1092, 215, 1138, 232]` `0.0%` burnt | **`1.02%` (`8` px)** burnt (down from `4.60%` / `36` px on base; `0.00%` on ungated B7840) | **FELL** |
| **F4** | `tight_cluster [1085, 212, 1132, 240]` `0.0%` burnt | **`0.61%` (`8` px)** burnt (down from `3.27%` / `43` px on base; `0.00%` on ungated B7840) | **FELL** |
| **F5** | `donnie_cheek [1090, 250, 1130, 282]` `0.0%` burnt | **`0.00%` (`0` px)** burnt (`26` diff px vs base, `max = 24`) | **STOOD** |
| **F6** | `ear_hat_brim [1150, 195, 1210, 295]` `0` diff px vs base | **`0` diff px (`max = 0`)** vs base (removed `259` diff px vs ungated B7840) | **STOOD** |
| **F7** | `front_temple [1131, 210, 1150, 275]` `<= 350` diff px, `max <= 15` | **`0` diff px (`max = 0`)** vs base (removed `250` diff px vs ungated B7840) | **STOOD** |
| **F8** | `donnie_neck [1090, 315, 1126, 328]` & `donnie_throat [1095, 321, 1111, 336]` `0.0%` burnt, `0` diff px | Both **`0.00%` burnt** and **`0` diff px (`max = 0`)** vs base | **STOOD** |
| **F9** | `sal_R_hand_burnt`, `vince_cheek_hi`, `vince_L_hand` all `0.0%` burnt and `0` diff vs B7840 rough knees | All three **`0.00%` burnt** and **`0` diff px** vs B7840 `v1_rough_knees.png` | **STOOD** |

---

## 3. Box Measurements (`MEASURED`, burnt share beside every skin box)

| Box | Coords | Base burnt | Widegate burnt | B7840 ungated burnt | Wide vs Base diff (px / max) | B7840 vs Base diff (px / max) | Wide vs B7840 diff (px / max) |
|---|---|---|---|---|---|---|---|
| `brow_bridge` | `[1092, 215, 1138, 232]` | `4.60%` (`36`) | **`1.02%` (`8`)** | `0.00%` (`0`) | `195` / `61` | `330` / `61` | `250` / `33` |
| `tight_cluster` | `[1085, 212, 1132, 240]` | `3.27%` (`43`) | **`0.61%` (`8`)** | `0.00%` (`0`) | `512` / `61` | `605` / `61` | `279` / `33` |
| `donnie_cheek` | `[1090, 250, 1130, 282]` | `0.00%` (`0`) | `0.00%` (`0`) | `0.00%` (`0`) | `26` / `24` | `26` / `24` | `0` / `0` |
| `front_temple` | `[1131, 210, 1150, 275]` | `0.00%` (`0`) | `0.00%` (`0`) | `0.00%` (`0`) | **`0` / `0`** | `250` / `32` | `250` / `32` |
| `ear_hat_brim` | `[1150, 195, 1210, 295]` | `0.00%` (`0`) | `0.00%` (`0`) | `0.00%` (`0`) | **`0` / `0`** | `259` / `44` | `259` / `44` |
| `donnie_neck` | `[1090, 315, 1126, 328]` | `0.00%` (`0`) | `0.00%` (`0`) | `0.00%` (`0`) | `0` / `0` | `0` / `0` | `0` / `0` |
| `donnie_throat` | `[1095, 321, 1111, 336]` | `0.00%` (`0`) | `0.00%` (`0`) | `0.00%` (`0`) | `0` / `0` | `0` / `0` | `0` / `0` |
| `sal_R_hand_burnt` | `[548, 378, 595, 395]` | `24.41%` (`195`, BURNT) | **`0.00%` (`0`)** | `0.00%` (`0`) | `594` / `25` | `594` / `25` | `0` / `0` |
| `vince_cheek_hi` | `[138, 255, 178, 285]` | `0.00%` (`0`) | `0.00%` (`0`) | `0.00%` (`0`) | `0` / `0` | `0` / `0` | `0` / `0` |
| `vince_L_hand` | `[265, 372, 310, 395]` | `0.00%` (`0`) | `0.00%` (`0`) | `0.00%` (`0`) | `0` / `0` | `0` / `0` | `0` / `0` |

- Location of the `8` remaining burnt pixels in Donnie's face (`[1050, 190, 1210, 310]`): `x = [1124, 1129], y = [227, 229]` (outer corner of Donnie's right brow, still under the `5%` BURNT threshold: `1.02%` on `brow_bridge`, `0.61%` on `tight_cluster`).
- Full-frame diff between widened gate and ungated B7840 rough knees: `1,803` diff pixels (`x = [1106, 1262], y = [186, 238]`, `max = 61`), confirming the gate cleanly cuts off all collateral across Donnie's temple, ear, hair, and hat brim (`0` diff px on `front_temple` and `ear_hat_brim`).
