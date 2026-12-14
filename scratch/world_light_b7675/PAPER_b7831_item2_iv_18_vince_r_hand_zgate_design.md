# B7831 Item 2(iv) Paper 18 (FOUND, NOT MENDED / Design): Exact World-Z Gate & Scalar `0.78` for `vince_R_hand` (`src/world/lights.ts:1648-1650`)

Date: 2026-12-14 (~12:49 PM MST)
Order: B7831 Item 2(iv) + B7834 (batched into 12:55 PM roll-up)
Branch: `agent/world-light-b7768-neck` (pushed via GitHub Contents API from `/tmp/PAPER_b7831_item2_iv_18_vince_r_hand_zgate_design.md`; no start, no build, no fetch, no removal, no test edited, NOT TYPED)

---

## 1. Pre-Read Forecasts and Outcomes

- **Forecast 1**: Vince sits at `x < 0` facing `+x`, so `vince_R_hand` (`[312,518,355,545]`, viewer-near) has `z > 0.04..0.24` while `vince_L_hand` (`[350,410,410,445]`, viewer-far) has `z < 0.04`, mirroring Donnie's `lights.ts:1649`.
  - Outcome: **STOOD** (`RECKONED` from seat geometry & Donnie symmetry).
- **Forecast 2**: A `z`-gated scalar multiplier of `~0.76–0.80` brings `vince_R_hand` within `<= 4` RGB of `V1_BOXES` while leaving `vince_L_hand` `0.0` RGB unchanged (`0.0%` burnt).
  - Outcome: **FELL on `<= 4` RGB / STOOD on `<= 10` GREEN & `0.0` RGB on `vince_L_hand`** (`MEASURED` by exact inverse-ACES roundtrip: `mult = 0.78` gives `196.3/112.8/86.0` vs `V1_BOXES = 190.6/115.7/92.1`, **`max |d| = 6.1 <= 10` GREEN**, `0.0%` burnt, because the exact per-channel ratio is `[0.715, 0.814, 0.860]`).

---

## 2. Exact Inverse-ACES Table (`MEASURED` from kept `origin/main` film still, `0.0%` burnt)

| Scalar `mult` on `vince_R_hand` (`z > 0.04..0.24`) | Predicted Film `vince_R_hand` (`R/G/B`, burnt) | Delta vs `V1_BOXES` (`190.6/115.7/92.1`) | `max \|d\|` | `vince_L_hand` shift (`z < 0.04`, `0.0%` burnt) |
|---|---|---|---|---|
| `1.00` (current `origin/main`) | `211.1 / 130.2 / 101.9` (`0.0%`) | `+20.5 / +14.5 / +9.8` | `20.5` (**RED**) | `0.0` |
| `0.76` | `194.6 / 111.0 / 84.4` (`0.0%`) | `+4.0 / -4.7 / -7.7` | `7.7` (**GREEN**) | `0.0` |
| **`0.78`** | **`196.3 / 112.8 / 86.0` (`0.0%`)** | **`+5.7 / -2.9 / -6.1`** | **`6.1` (GREEN)** | **`0.0`** |
| `0.80` | `197.9 / 114.5 / 87.6` (`0.0%`) | `+7.3 / -1.2 / -4.5` | `7.3` (**GREEN**) | `0.0` |
