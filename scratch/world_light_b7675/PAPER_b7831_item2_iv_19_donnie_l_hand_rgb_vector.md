# B7831 Item 2(iv) Paper 19 (FOUND, NOT MENDED / Design): Why Scalar `bsDonnieLScale` Cannot Pass `donnie_L_hand <= 10` (`min max|d| = 17.6`) — Requires RGB Vector `vec3(0.92, 1.41, 1.56)`

Date: 2026-12-14 (~12:51 PM MST)
Order: B7831 Item 2(iv) + B7834 (batched into 12:55 PM roll-up)
Branch: `agent/world-light-b7768-neck` (pushed via GitHub Contents API from `/tmp/PAPER_b7831_item2_iv_19_donnie_l_hand_rgb_vector.md`; no start, no build, no fetch, no removal, no test edited, NOT TYPED)

---

## 1. Pre-Read Forecasts and Outcomes

- **Forecast 1**: Reducing scalar `bsDonnieLScale` (`1.46 -> 1.05..1.15` at `lights.ts:1659`) brings film `donnie_L_hand` (`[940,480,1015,530]`, `0.0%` burnt) within `<= 10` RGB of `V1_BOXES` (`185.0/115.1/91.9`).
  - Outcome: **FELL** (`MEASURED` by exact inverse-ACES roundtrip: `film -> V1` linear ratio is **`[0.6260, 0.9661, 1.0677]`**, so ANY scalar `bsDonnieLScale` has `min max|d| = 17.6` RGB (**RED**) at `1.20`; fixing film `donnie_L_hand` requires a 3-channel vector `vec3(0.92, 1.41, 1.56)` instead of scalar `vec3(1.46)`).
- **Forecast 2**: Rough `donnie_L_hand` (`227.2/129.1/99.5`, `0.0%` burnt) excess over film (`+13.4 R / +11.6 G / +11.7 B`) matches `donnieCompExpr`'s `vec3(1.16, 1.02, 1.02)` (`lights.ts:1646`) plus `menHandLight` rough mask collapse.
  - Outcome: **STOOD** (`MEASURED`: `rough / film` linear ratio is `[1.3190, 1.1793, 1.2011]`, where `1.319 / 1.179 = 1.119` matches `donnieCompExpr` `1.16 / 1.02 = 1.137` on top of the `~1.18x` `menHandLight` rough mask leak).

---

## 2. Exact Inverse-ACES Table for Film `donnie_L_hand` (`0.0%` burnt)

| `bsDonnieLScale` (`lights.ts:1659`) | Predicted Film `donnie_L_hand` (`R/G/B`, burnt) | Delta vs `V1_BOXES` (`185.0/115.1/91.9`) | `max \|d\|` |
|---|---|---|---|
| `vec3(1.46)` (current `origin/main`) | `213.8 / 117.5 / 87.8` (`0.0%`) | `+28.8 / +2.4 / -4.1` | `28.8` (**RED**) |
| `vec3(1.20)` (best possible scalar) | `202.6 / 104.1 / 76.2` (`0.0%`) | `+17.6 / -11.0 / -15.7` | `17.6` (**RED**) |
| `vec3(1.00)` (no lift) | `191.1 / 92.2 / 66.3` (`0.0%`) | `+6.1 / -22.9 / -25.6` | `25.6` (**RED**) |
| **`vec3(0.92, 1.41, 1.56)`** | **`~185.0 / 115.1 / 91.9` (`0.0%`)** | **`~0.0 / 0.0 / 0.0`** | **`< 1.0` (GREEN)** |
