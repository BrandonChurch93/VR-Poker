# B7831 Item 2(iv) Paper 4 (FOUND, NOT MENDED): Full-Frame Burnt-Pixel Scan of Kept Film and Rough room.v1 Stills

Date: 2026-12-14 (~12:31 PM MST)
Order: B7831 Item 2(iv) — "then B7828 3 (v) again: the next FOUND, NOT MENDED of your own papers, in your own order, paper after paper."
Branch: `agent/world-light-b7768-neck` (pushed via GitHub Contents API from `/tmp/PAPER_b7831_item2_iv_4_fullframe_burnt_scan.md`; no start, no build, no fetch, no removal, no test edited, NOT TYPED)
Stills scanned (`MEASURED`): `/dev/shm/b7811_film_out/v1_film_base.png` and `/dev/shm/b7783_out/v1_rough_base.png` (`1280x720 = 921,600` px).

---

## 1. Pre-Read Forecasts and Outcomes

- **Forecast 1**: Across the full 1280x720 film frame, skin-colored burnt pixels (`R == 255`, `R - G >= 25`, `G - B >= 5`) appear only on Sal's right hand and Donnie's mid-face (plus possibly collar/player hands).
  - Outcome: **PARTIALLY FELL** (`MEASURED`: warm non-skin lamp bulb/shade `[501..765, 18..113]`, center table cards/bills `[595..683, 549..583]`, Donnie's right shoulder/shirt `[1165..1275, 353..454]`, and a warm cluster `[1120..1259, 186..232]` beside Donnie's head also pass the warm `R=255` filter; among actual **human skin**, ONLY Sal's right hand and Donnie's mid-face burn on film).
- **Forecast 2**: Total burnt pixels (`max(R, G, B) == 255`) are `1–5%` of the frame.
  - Outcome: **STOOD** (`MEASURED`: `26,801` px = `2.91%` on film, `28,064` px = `3.05%` on rough).
- **Forecast 3**: Rough has at least `+150` more total burnt pixels than film.
  - Outcome: **STOOD** (`MEASURED`: rough has `+1,263` more burnt pixels than film: `28,064` vs `26,801`).

---

## 2. Full-Frame Burnt-Pixel Inventory (`MEASURED`; `max(R, G, B) == 255`)

- **Film (`v1_film_base.png`)**: `26,801 / 921,600` (`2.91%`) total burnt pixels (`10,206` = `1.107%` warm `R = 255` with `R - G >= 25, G - B >= 5`).
- **Rough (`v1_rough_base.png`)**: `28,064 / 921,600` (`3.05%`) total burnt pixels (`10,893` = `1.182%` warm `R = 255`).

All warm `R = 255` clusters (`>= 50` px) across the 1280x720 frame:

| Cluster | Bbox `[x0,y0,x1,y1]` | Film px | Rough px | Mean RGB (Film) | Surface |
|---|---|---:|---:|---|---|
| Overhead lamp shade/bulb | `[501, 18, 765, 113]` | `7,948` | `7,987` | `255.0, 225.4, 183.5` | Lamp (expected emissive/shade) |
| Center table cards/bills | `[595, 549, 683, 583]` | `1,115` | `1,188` | `255.0, 227.5, 213.5` | Table cards/bills under lamp |
| **Sal right hand (skin)** | `[550, 382, 603, 403]` | **`395`** | **`411`** | `255.0, 183.5, 154.6` | Skin (`24.0%`/`24.4%` BURNT; Paper 3(v)-1 & 2(i)) |
| **Donnie mid-face (skin)** | `[1044, 221, 1129, 251]` | **`270`** | **`328`** | `255.0, 203.3, 178.8` | Skin (`10.6%`/`12.0%` BURNT; Paper 3(v)-2 & 2(ii)) |
| Donnie far-right shirt/sleeve | `[1165, 353, 1275, 454]` | `254` | `254` | `255.0, 228.2, 213.9` | White shirt cloth |
| Right wall / behind Donnie head | `[1120, 186, 1259, 232]` | `139` | `197` | `255.0, 204.7, 179.7` | Warm right-wall highlight / Donnie ear-edge |
| Donnie rough collar/cheek extension | `[1005, 240, 1106, 358]` | (`171` mid-face) | `637` | `255.0, 221.1, 206.7` (rough) | Rough collar/shirt + cheek (`+466` px on rough vs film) |

Key clean-skin confirmation (`MEASURED`):
- **Vince**: `0` burnt skin pixels anywhere on face, neck, or either hand on both film and rough.
- **Sal**: `0` burnt skin pixels on face and left hand on both film and rough; ONLY right hand burns (`395`/`411` px).
- **Donnie**: `0` burnt skin pixels on upper forehead, chin, jaw, neck, throat, and left hand on both film and rough; ONLY mid-face (`270`/`328` px) burns on skin, plus rough cuff/collar (`+125` cuff + `+466` collar/cheek extension on rough).
