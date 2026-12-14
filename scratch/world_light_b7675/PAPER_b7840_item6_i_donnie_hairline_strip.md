# B7840 Item 6(i) Paper (FOUND, NOT MENDED): Donnie's Hairline Strip (`donnie_fh_upper [1058, 224, 1104, 240]`, `5.6%` BURNT on Rough Base)

Date: 2026-12-14 (~1:14 PM MST)
Order: B7840 Item 6(i) ("Donnie's hairline strip, 5.6 in 100 burnt on rough: where it lies, what lights it, the least change in words")
Branch: `agent/world-light-b7768-neck` (read-only analysis of `v1_rough_base.png`, `v1_rough_knees.png`, and `v1_film_base.png`)

---

## 1. Pre-Read Forecast and Outcome

- **Forecast 6i-1**: All `41` burnt rough pixels and `35` burnt film pixels inside `donnie_fh_upper [1058, 224, 1104, 240]` sit on Donnie's brow-ridge skin (not hair or background), and all `41` rough pixels sit inside `DONNIE_MIDFACE_KNEE`'s active band so `38ed4dcb91` already clears them to `0.0%` burnt with zero extra lines.
  - Outcome: **STOOD** (`MEASURED`: all `41/736` rough and `35/736` film pixels are red-only skin clipping at `y = 227..239`, and `v1_rough_knees.png` brings all `41` pixels to `maxR = 243`, **`0/736 = 0.0%` burnt**).

---

## 2. Where It Lies (`MEASURED`)

- Box: `donnie_fh_upper [1058, 224, 1104, 240]` (`736` px total).
- **Rough base (`07307998cb`, `v1_rough_base.png`)**: `41 / 736` = **`5.57%` (`5.6%` BURNT)**; `R=255` on `41` px, `G=255` on `0` px, `B=255` on `0` px; mean burnt RGB = `[255.0, 201.9, 175.9]`.
  - Exact pixel coordinates: `x = 1058..1062, y = 227..239` (left brow-ridge / upper bridge edge, `35`+ px) plus a small cluster at `x = 1087..1088, y = 231..232` (right brow ridge).
- **Film base (`07307998cb`, `v1_film_base.png`)**: `35 / 736` = **`4.76%` (`4.8%`)**; `R=255` on `35` px, `G=255` on `0` px, `B=255` on `0` px; bbox `x = [1058..1062], y = [227..239]`, mean burnt RGB = `[255.0, 201.7, 176.3]`.
- Despite the box name `donnie_fh_upper`, zero burnt pixels lie on the hair or upper hairline (`y < 224` is `0.0%` burnt in `forehead_upper [1040, 195, 1130, 220]`). The burnt pixels sit on Donnie's **brow-ridge skin**, overlapping `brow_bridge [1040, 220, 1130, 238]` and `tight_cluster [1044, 221, 1129, 251]`.

---

## 3. What Lights It (`MEASURED` from `src/world/lights.ts`)

- Donnie's head skin material (`clay_head`, `MAN_HEAD_MATS`) at the upward-tilted brow ridge (`vHeadRestPos.y` inside the `-0.074..+0.038` mid-face band) receives stacked irradiance from **`man-top-donnie`** (overhead spot) + **`man-fill-donnie`** (front fill) + room **`chandelier`** overhead light, pushing linear red past `~1.0` so ACES sRGB R clips at `255` while G (`~202`) and B (`~176`) remain unclipped.

---

## 4. The Least Change in Words (NOT TYPED)

- **Zero lines beyond `38ed4dcb91` (`DONNIE_MIDFACE_KNEE`, `knee = 0.60, slope = 2.00`)**: on our B7840 Item 3 rough knees still (`v1_rough_knees.png`), those exact `41` burnt pixels dropped from `[255.0, 201.9, 175.9]` (`5.6%` BURNT) to **`[242.4, 174.3, 141.5]` (`maxR = 243`, `0 / 736 = 0.0%` burnt)**, and box mean moved from `[232.0, 161.1, 128.7]` to `[226.8, 151.7, 117.7]` (`0.0%` burnt). No separate hairline gate or trim is required; film confirmation awaits a future film draw.
