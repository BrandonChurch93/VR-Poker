# B7840 Follow-Up Paper 23 (FOUND, NOT MENDED): Donnie Forehead-R240 & Mid-Face/Cheek Guard Ratios Under `38ed4dcb91` (Rough Pair)

Date: 2026-12-14 (~1:18 PM MST)
Order: B7840 Item 6 + B7834 (batched into 1:25 PM MT roll-up)
Branch: `agent/world-light-b7768-neck` (read-only analysis of `v1_rough_base.png` and `v1_rough_knees.png`)

---

## 1. Pre-Read Forecast and Outcome

- **Forecast 23-1**: On `v1_rough_knees.png` (`38ed4dcb91`), `DONNIE_MIDFACE_KNEE` (`0.60, 2.00`) keeps `fh_upper` `R>=240 <= 2.0%` (`0.0%` burnt), `mfOverFh >= 1.00` (vs `0.80` guard), and `ckOverFh >= 0.90` (vs `0.65` guard) while clearing `R==255` burn across `fh_strip`, `mid_face`, and `cheek`.
  - Outcome: **STOOD** (`MEASURED`: `fh_upper` `R>=240` = `0.1%`, `mfOverFh = 1.337` vs `fh_upper` / `0.937` vs `fh_strip`, `ckOverFh = 1.172` vs `fh_upper` / `0.822` vs `fh_strip`; all boxes `0.0%` burnt).

---

## 2. Guard Metrics (`MEASURED`, rough `room.v1` `hand.before-draw` tick `4416`)

| Box | Rough Base `07307998cb` (luma / `R>=240` / burnt) | Rough Knees `38ed4dcb91` (luma / `R>=240` / burnt) |
| --- | --- | --- |
| `fh_upper [1040, 195, 1130, 220]` | `115.9` / `0.3%` / `0.0%` | `115.8` / **`0.1%`** / **`0.0%`** |
| `fh_strip [1058, 224, 1104, 240]` | `173.8` / `53.9%` / `5.6%` BURNT | `165.2` / **`24.2%`** / **`0.0%`** |
| `mid_face [1044, 221, 1129, 251]` | `162.8` / `40.1%` / `12.0%` BURNT | `154.8` / **`24.0%`** / **`0.0%`** |
| `cheek [1040, 238, 1130, 265]` | `140.6` / `23.2%` / `9.5%` BURNT | `135.7` / **`15.9%`** / **`0.0%`** |
| `chin [1060, 290, 1085, 308]` | `180.0` / `0.0%` / `0.0%` | `180.0` / **`0.0%`** / **`0.0%`** |

- Ratios vs `fh_upper` (guard `mfOverFh >= 0.80`, `ckOverFh >= 0.65`): **`1.404 -> 1.337`** and **`1.213 -> 1.172`** (both green with wide margin).
- Ratios vs `fh_strip`: **`0.937 -> 0.937`** and **`0.809 -> 0.822`** (both green with wide margin).
