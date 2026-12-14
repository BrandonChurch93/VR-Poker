# B7840 Follow-Up Paper 21 (FOUND, NOT MENDED): Full-Frame Post-Knees Burnt-Pixel Scan (`v1_rough_knees.png`, `38ed4dcb91`)

Date: 2026-12-14 (~1:16 PM MST)
Order: B7840 Item 6 + B7834 (batched into 1:25 PM MT roll-up)
Branch: `agent/world-light-b7768-neck` (read-only analysis of `v1_rough_base.png`, `v1_rough_knees.png`, and `v1_film_base.png`)

---

## 1. Pre-Read Forecast and Outcome

- **Forecast 21-1**: Scanning the entire `v1_rough_knees.png` (`38ed4dcb91`) frame across all character head and hand regions shows `0` burnt skin pixels on Sal's hands and Donnie's head, leaving only non-skin white cloth (collar/cuff) and card/specular highlights.
  - Outcome: **STOOD** (`MEASURED`: `sal_hands` `411 -> 0` skin burnt px; `donnie_head_above_collar` `503 -> 0` skin burnt px; `vince_head`, `vince_hands`, `sal_head` all `0`; `player_hands_L/R` `<= 0.01%`; remaining `376` px at `y = 312..329` are Donnie's white shirt collar with `0` skin px, and `43` px cuff is white cloth ruled NOT OURS in B7835 Item 5).

---

## 2. Full-Frame Character Region Scan (`MEASURED`, burnt = `max(R,G,B) == 255`, skin255 = `R==255, G<215, B<190, R-G>=40`)

| Region | Rough Base `07307998cb` (`any255` / `skin255`) | Rough Knees `38ed4dcb91` (`any255` / `skin255`) | Film Base `07307998cb` (`any255` / `skin255`) | Notes |
| --- | --- | --- | --- | --- |
| `sal_head [570, 140, 710, 300]` | `0` (`0.0%`) / `0` (`0.0%`) | **`0` (`0.0%`) / `0` (`0.0%`)** | `0` (`0.0%`) / `0` (`0.0%`) | Clean |
| `sal_hands [520, 340, 780, 430]` | `411` / `411` | **`0` (`0.0%`) / `0` (`0.0%`)** | `395` (`1.69%`) / `395` (`1.69%`) | Fully cleared on rough by `sal` cap |
| `donnie_head_above_collar [1010, 140, 1270, 312]` | `505` / `503` | **`1` (`0.00%`) / `0` (`0.00%`)** | `391` (`0.87%`) / `342` (`0.76%`) | Fully cleared on rough by `DONNIE_MIDFACE_KNEE` |
| `donnie_collar_y312_329 [1044, 312, 1225, 330]` | `376` (`11.54%`) / `0` (`0.00%`) | `376` (`11.54%`) / `0` (`0.00%`) | `7` (`0.21%`) / `0` (`0.00%`) | White shirt collar (cloth, not skin; rough-only) |
| `vince_head [15, 110, 260, 330]` | `0` (`0.0%`) / `0` (`0.0%`) | **`0` (`0.0%`) / `0` (`0.0%`)** | `0` (`0.0%`) / `0` (`0.0%`) | Clean |
| `vince_hands [260, 380, 490, 570]` | `0` (`0.0%`) / `0` (`0.0%`) | **`0` (`0.0%`) / `0` (`0.0%`)** | `0` (`0.0%`) / `0` (`0.0%`) | Clean |
| `player_hands_L [150, 560, 500, 720]` | `3` (`0.01%`) / `3` (`0.01%`) | `3` (`0.01%`) / `3` (`0.01%`) | `1` (`0.00%`) / `1` (`0.00%`) | Unburnt (`<< 5.0%`) |
| `player_hands_R [820, 560, 1120, 720]` | `2` (`0.00%`) / `0` (`0.00%`) | `2` (`0.00%`) / `0` (`0.00%`) | `1` (`0.00%`) / `0` (`0.00%`) | Unburnt (`0.00%` skin) |
