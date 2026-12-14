# B7840 Item 3 Rough Result Paper (`1280x720` `room.v1`, `tier=rough`, `hand.before-draw`, `seed 1987`, `tick 4416`)

Date: 2026-12-14 (~1:10 PM MST)
Order: B7840 Item 3 (rough pair: base `07307998cb` vs knees `38ed4dcb91`, forecast pushed first at `ba4373c661`)
Branch: `agent/world-light-b7768-neck`

---

## 1. Start Telemetry (`MEASURED`)

- **Command**: ONE start (`node /tmp/run_b7840_draw.mjs rough`), bound `240 s`, 1-sec floor watcher (`MemAvailable >= 3,000 MB`, `/` `>= 1,000 MB`), Vite `cacheDir` in `/tmp/b7840_vite_rough`.
- **Outcome**: **`EXIT = 0`**, **`elapsed = 40.06 s`** (`v1_rough_knees` `18.77 s`, `v1_rough_base` `17.27 s`), **`CUT = None`**.
- **Memory & Disk**: `memBefore = 5,897 MB`, **`memLeast = 4,062 MB`** (`>= 3,000 MB` floor, **`memUsed = 1,835 MB`**), `rootLeast = 1,815 MB` (`>= 1,000 MB`), `shmLeast = 2,711 MB`, `pgrep = 0`.
- **Base bit-check**: `v1_rough_base.png` vs B7783's `v1_rough_base.png` `max_abs_diff = 0` (exact match).
- **Full-frame diff (`MEASURED`)**: `4,530` changed px, `max_abs = 61`, `bbox = [546, 186, 1262, 403]` — strictly two islands:
  - Sal's right hand (`x < 800`): `1,116` px, `max_abs = 26`, `bbox = [546, 370, 610, 403]`.
  - Donnie's mid-face / brow / temple / ear (`x >= 800`): `3,414` px, `max_abs = 61`, `bbox = [1042, 186, 1262, 265]`.

---

## 2. Box Measurements (`MEASURED`, burnt = `max(R,G,B) == 255`, `> 5.0%` = `BURNT`)

| Box | Base all / nob (burnt %) | Knees all / nob (burnt %) | Delta all (`maxPx`) | Forecast Verdict |
| --- | --- | --- | --- | --- |
| `sal_R_hand_burnt [548, 378, 595, 395]` | `[241.2, 158.2, 123.3]` / `[236.8, 150.8, 114.3]` (`24.4%` BURNT) | `[238.2, 151.0, 115.5]` / `[238.2, 151.0, 115.5]` (**`0.0%`**) | `[-3.0, -7.2, -7.8]` (`25`) | **F1 STOOD** |
| `sal_R_hand [556, 368, 594, 384]` | `[190.2, 117.5, 96.0]` / `[189.7, 117.0, 95.6]` (`0.8%`) | `[189.2, 115.7, 94.2]` / `[189.2, 115.7, 94.2]` (**`0.0%`**) | `[-1.0, -1.7, -1.8]` (`18`) | **F2 FELL** on R magnitude (`-1.0` vs `-2..-12`); burnt `0.0%` **STOOD** |
| `sal_L_hand_2i [695, 355, 740, 375]` | `[198.6, 115.7, 105.4]` (`0.0%`) | identical (`0.0%`) | `[0.0, 0.0, 0.0]` (`0`) | **F3 STOOD** |
| `sal_L_hand [734, 392, 760, 408]` | `[99.1, 33.6, 42.0]` (`0.0%`) | identical (`0.0%`) | `[0.0, 0.0, 0.0]` (`0`) | **F3 STOOD** |
| `sal_face_broad [590, 175, 690, 290]` | `[185.7, 119.8, 88.7]` (`0.0%`) | identical (`0.0%`) | `[0.0, 0.0, 0.0]` (`0`) | **F4 STOOD** |
| `brow_bridge [1040, 220, 1130, 238]` | `[212.8, 148.4, 117.8]` / `[210.1, 144.9, 114.0]` (`6.0%` BURNT) | `[208.7, 140.9, 109.0]` (**`0.0%`**) | `[-4.1, -7.5, -8.8]` (`61`) | **F5 STOOD** |
| `cheek_nose [1040, 238, 1130, 265]` | `[205.5, 125.6, 98.4]` / `[200.3, 117.3, 89.8]` (`9.5%` BURNT) | `[203.0, 120.1, 92.0]` (**`0.0%`**) | `[-2.5, -5.5, -6.5]` (`56`) | **F6 STOOD** |
| `tight_cluster [1044, 221, 1129, 251]` | `[221.6, 149.7, 119.9]` / `[217.0, 142.2, 111.7]` (`12.0%` BURNT) | `[217.2, 140.9, 109.4]` (**`0.0%`**) | `[-4.3, -8.8, -10.4]` (`61`) | **F7 STOOD** |
| `left_subpatch [1044, 221, 1085, 265]` | `[207.5, 142.0, 114.7]` / `[199.1, 130.9, 103.0]` (`15.1%` BURNT) | `[203.0, 132.3, 103.2]` (**`0.0%`**) | `[-4.5, -9.7, -11.5]` (`56`) | **F8 STOOD** |
| `donnie_fh_upper [1058, 224, 1104, 240]` | `[232.0, 161.1, 128.7]` / `[230.7, 158.7, 125.9]` (`5.6%` BURNT) | `[226.8, 151.7, 117.7]` (**`0.0%`**) | `[-5.2, -9.4, -11.0]` (`39`) | **F9 STOOD** |
| `forehead_upper [1040, 195, 1130, 220]` | `[168.1, 104.3, 77.7]` (`0.0%`) | `[168.0, 104.1, 77.5]` (`0.0%`) | `[-0.1, -0.1, -0.2]` (`31`) | **F10 STOOD** |
| `donnie_chin [1060, 290, 1085, 308]` | `[232.1, 169.2, 134.1]` (`0.0%`) | identical (`0.0%`) | `[0.0, 0.0, 0.0]` (`0`) | **F10 STOOD** |
| `donnie_jaw [1115, 285, 1155, 305]` | `[172.2, 108.7, 77.7]` (`0.0%`) | identical (`0.0%`) | `[0.0, 0.0, 0.0]` (`0`) | **F10 STOOD** |
| `donnie_neck [1090, 315, 1126, 328]` | `[177.7, 114.9, 84.8]` (`0.0%`) | identical (`0.0%`) | `[0.0, 0.0, 0.0]` (`0`) | **F10 STOOD** |
| `donnie_throat [1095, 321, 1111, 336]` | `[217.1, 152.3, 118.2]` (`0.0%`) | identical (`0.0%`) | `[0.0, 0.0, 0.0]` (`0`) | **F10 STOOD** |
| `donnie_R_hand [820, 430, 895, 480]` | `[120.3, 81.8, 61.1]` / `[119.6, 81.1, 60.2]` (`0.5%`) | identical (`0.5%`) | `[0.0, 0.0, 0.0]` (`0`) | **F11 STOOD** |
| `donnie_L_hand [895, 465, 970, 520]` | `[189.8, 117.5, 88.4]` (`0.0%`) | identical (`0.0%`) | `[0.0, 0.0, 0.0]` (`0`) | **F11 STOOD** |
| `vince_R_hand [312, 518, 375, 545]` | `[192.0, 138.8, 108.0]` (`0.0%`) | identical (`0.0%`) | `[0.0, 0.0, 0.0]` (`0`) | **F11 STOOD** |
| `vince_L_hand [415, 420, 445, 444]` | `[99.6, 60.0, 42.6]` (`0.0%`) | identical (`0.0%`) | `[0.0, 0.0, 0.0]` (`0`) | **F11 STOOD** |

- **Summary**: **`11 / 12` forecasts STOOD**, **`1 / 12` FELL** (`F2`: `sal_R_hand [556,368,594,384]` R dropped `-1.0` instead of `-2..-12`, though its burnt share dropped to `0.0%` as forecast). **Every burnt skin box on Sal's right hand and Donnie's face (including Donnie's hairline strip `donnie_fh_upper`) dropped to `0.0%` burnt.**

---

## 3. Rough-Alone Sheet (`MEASURED`)

- Path: `scratch/world_light_b7675/b7840_rough_knees_sheet.jpg`
- Size: **`1320x740`** px (`255,906` bytes)
- SHA-256: `66ae18ce871affef5bcc3e6ba92f1818d2568f4b39653332fcc2b364d6d5b881`
- Labels on image: `"rough alone; film not drawn, memory"` and `"a reading, not a change"`.
