# B7831 Item 2(iv) Paper 14 (FOUND, NOT MENDED): Exact B7783 Throat Box `[1095, 321, 1111, 336]` vs Wide Neck Box `[1045, 318, 1095, 342]` Across All 7 Kept Stills

Date: 2026-12-14 (~12:43 PM MST)
Order: B7831 Item 2(iv) + B7783 Item 2 ("Every neck reading names its box, and throat's own box `[1095, 321, 1111, 336]` is read beside ours.")
Branch: `agent/world-light-b7768-neck` (pushed via GitHub Contents API from `/tmp/PAPER_b7831_item2_iv_14_throat_b7783_box_audit.md`; no start, no build, no fetch, no removal, no test edited, NOT TYPED)
Stills measured (`MEASURED`): all 7 kept PNGs in `/dev/shm` (`b7811_film_out`, `b7783_out`, `b7794_out`, `b7805_out`).

---

## 1. Pre-Read Forecasts and Outcomes

- **Forecast 1**: Both `throat_b7783` `[1095, 321, 1111, 336]` and `donnie_neck` `[1045, 318, 1095, 342]` have `0.0%` burnt pixels across all kept stills.
  - Outcome: **FELL** (`MEASURED`: `donnie_neck` `[1045,318,1095,342]` is **68.2% BURNT** (`818/1,200`) on rough `hand.before-draw` because it straddles the bright background wall left of Donnie's throat; and on rough `bet-touch` Donnie leans forward so **both** `[1045,318,1095,342]` (`48.4%` BURNT) and `[1095,321,1111,336]` (`42.9%` BURNT) hit background wall! On `hand.before-draw`, `throat_b7783` `[1095,321,1111,336]` is **0.0% burnt** on BOTH film and rough!).
- **Forecast 2**: Scratch `DONNIE_NECK_FILL_STRENGTH` (`0.60 -> 0.40`) darkens both neck boxes by `-10 to -18` RGB and leaves `sal_L_hand` unchanged (`0.0` RGB, `0.0%` burnt).
  - Outcome: **FELL on magnitude / STOOD on `sal_L_hand`** (`MEASURED`: on pure throat skin `throat_b7783` `[1095,321,1111,336]`, the drop is **`-32.0 R / -54.3 G / -62.7 B`** on film and **`-32.8 R / -53.2 G / -59.6 B`** on rough — cleanly matched across tiers, `0.0%` burnt — while `sal_L_hand` is `0.0` RGB changed and `0.0%` burnt on all 7 stills).

---

## 2. Full 7-Still Table (`MEASURED`, burnt share beside every box)

| Still | `donnie_neck` `[1045,318,1095,342]` (`R/G/B`, burnt) | `throat_b7783` `[1095,321,1111,336]` (`R/G/B`, burnt) | `sal_L_hand` `[510,415,560,455]` (`R/G/B`, burnt) |
|---|---|---|---|
| `film_base` (`hand.before-draw`) | `224.0/192.9/176.9` (`0.0%`) | `221.3/158.4/124.8` (`0.0%`) | `193.0/146.4/109.4` (`0.0%`) |
| `film_scratch` (`hand.before-draw`) | `219.5/186.4/169.7` (`0.0%`) | `189.3/104.1/62.1` (`0.0%`) | `193.0/146.4/109.4` (`0.0%`) |
| `rough_base` (`hand.before-draw`) | `234.1/204.4/191.6` (**68.2% BURNT**) | `217.1/152.3/118.2` (`0.0%`) | `197.1/148.4/110.3` (`0.0%`) |
| `rough_neck` (`hand.before-draw`) | `229.4/197.9/184.6` (**68.2% BURNT**) | `184.3/99.1/58.6` (`0.0%`) | `197.1/148.4/110.3` (`0.0%`) |
| `rough_lift_after` (`hand.before-draw`) | `229.4/197.9/184.6` (**68.2% BURNT**) | `184.3/99.1/58.6` (`0.0%`) | `197.1/148.4/110.3` (`0.0%`) |
| `rough_bet_tree` (`bet-touch`) | `217.1/189.1/173.4` (**48.4% BURNT**) | `230.9/186.1/163.9` (**42.9% BURNT**) | `187.7/141.0/105.3` (`0.0%`) |
| `rough_bet_scratch` (`bet-touch`) | `217.1/189.1/173.4` (**48.4% BURNT**) | `230.8/186.0/163.8` (**42.9% BURNT**) | `187.7/141.0/105.3` (`0.0%`) |

Key takeaway (`MEASURED`): Under the B7828 burnt-pixel rule (`> 5.0%` = `BURNT`, holds nothing), `donnie_neck` `[1045,318,1095,342]` is **BURNT** on rough (wall bleed), whereas `throat_b7783` `[1095,321,1111,336]` is **0.0% burnt** on both film and rough `hand.before-draw` and gives clean film/rough parity (`221.3` vs `217.1` base; `189.3` vs `184.3` scratch).
