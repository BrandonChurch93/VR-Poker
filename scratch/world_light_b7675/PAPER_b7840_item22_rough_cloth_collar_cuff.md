# B7840 Follow-Up Paper 22 (FOUND, NOT MENDED): Donnie Rough-Only Collar (`11.54%`) & Cuff (`4.67%`) Burns Are White Cloth (`bsMask = 0.0`), Not Skin

Date: 2026-12-14 (~1:17 PM MST)
Order: B7840 Item 6 + B7834 (batched into 1:25 PM MT roll-up)
Branch: `agent/world-light-b7768-neck` (read-only analysis of `v1_rough_knees.png` and `v1_film_base.png`)

---

## 1. Pre-Read Forecast and Outcome

- **Forecast 22-1**: The `376` burnt rough pixels in `donnie_collar [1044, 312, 1225, 330]` (`11.54%` rough vs `0.21%` film) and `70` burnt rough pixels in `donnie_R_cuff_47 [905, 435, 955, 465]` (`4.67%` rough vs `0.00%` film) sit on white cloth where `bsMask` (`r-g >= 0.20`, `r-b >= 0.30`) is `0.0`, placing them in the same rough-only cloth paint family as the `43` px cuff ruled NOT OURS in B7835 Item 5.
  - Outcome: **STOOD** (`MEASURED`: all three clusters have `avg(R-G) <= 24.3` and `avg(R-B) <= 33.6` in sRGB `0..255` — near-white cloth/card highlights, `0` skin pixels).

---

## 2. Exact Measurements (`MEASURED`, burnt = `max(R,G,B) == 255`)

| Box | Rough Knees `38ed4dcb91` (`burnt / total`, `%`) | Film Base `07307998cb` (`burnt / total`, `%`) | Rough Mean Burnt RGB (`avg R-G`, `avg R-B`) | Surface |
| --- | --- | --- | --- | --- |
| `donnie_collar [1044, 312, 1225, 330]` | `376 / 3258` (**`11.54%` BURNT**) | `7 / 3258` (`0.21%`) | `[255.0, 230.7, 221.4]` (`24.3`, `33.6`) | White shirt collar (cloth, NOT skin; rough-only) |
| `donnie_R_cuff_47 [905, 435, 955, 465]` | `70 / 1500` (`4.67%`) | `0 / 1500` (`0.00%`) | `[255.0, 234.5, 228.7]` (`20.5`, `26.3`) | White jacket cuff (cloth, NOT skin; rough-only; men's builder per B7835 Item 5) |
| `donnie_R_hand_box [820, 430, 895, 480]` | `18 / 3750` (`0.48%`) | `28 / 3750` (`0.75%`) | `[255.0, 242.1, 239.4]` (`12.9`, `15.6`) | White card/specular edge inside hand box (NOT skin) |
