# B7828 Item 3(iv): Same 13 Clean Boxes on Kept Rough Stills with Burnt Shares

Date: 2026-12-14 (~12:07 PM MST)
Order: B7828 Item 3(iv) — "the same boxes on the rough tier from your kept rough stills; if you hold none, say so; no start."
Branch: `agent/world-light-b7768-neck` (pushed via GitHub Contents API from `/tmp/PAPER_b7828_item3_iv.md`; no start, no removal, no home repo file changed)
Kept rough stills read (`MEASURED`):
- Base (`origin/main` rough V1 `hand.before-draw`): `/dev/shm/b7783_out/v1_rough_base.png` (`1,639,395` bytes)
- Neck-only intermediate (3-line neck only): `/dev/shm/b7783_out/v1_rough_neck.png` (`1,639,393` bytes) — byte-exact match (`max diff = 0.0`) to `/dev/shm/b7794_out/v1_rough_lift_before.png` (`1,639,393` bytes)
- Scratch (3-line neck + `vec3(1.46)` Donnie left hand): `/dev/shm/b7794_out/v1_rough_lift_after.png` (`1,639,195` bytes)
- Also kept on `/dev/shm`: `/dev/shm/b7805_out/{v1_rough_bet_tree.png, v1_rough_bet_scratch.png}` (`bet-touch` pose, not `hand.before-draw`; not used for the `hand.before-draw` box table).

---

## 1. Pre-Read Forecasts and Outcomes

- **Forecast 1**: We hold kept rough V1 `hand.before-draw` stills in `/dev/shm/b7783_out/` and `/dev/shm/b7794_out/` covering base -> scratch (`3-line neck + vec3(1.46)`).
  - Outcome: **STOOD** (`MEASURED`: `v1_rough_base.png` -> `v1_rough_lift_after.png`, with `v1_rough_neck.png == v1_rough_lift_before.png` at `0.0` max diff).
- **Forecast 2**: On the 13 clean boxes from Item 3(iii), `donnie_neck` and `donnie_throat` drop `-25..-55` at `0.0%` burnt; `donnie_L_hand` drops `-10..-20` R, `+2..+4` G, `-1..-4` B at `0.0%` burnt; `sal_R_hand` is `BURNT` (`> 5.0%`) with `0.0` diff; `vince_R_hand`, `vince_L_hand`, `sal_L_hand`, `donnie_chin`, `donnie_jaw` have `0.0` diff; `donnie_R_hand` has a nonzero diff on rough.
  - Outcome: **FELL** on `donnie_R_hand` (`0.0` diff, `0` px changed) and missed that `donnie_band_wrist` (`7.0%`) and `donnie_R_outer_wrist` (`6.7%`) are `BURNT` on rough (`R = 255` cuff/sleeve highlight). All other parts of Forecast 2 **STOOD**.

---

## 2. Full-Frame Diff and 13 Clean Boxes on Kept Rough Stills (`MEASURED`)

Full-frame diff (`v1_rough_base.png` -> `v1_rough_lift_after.png`):
- Changed pixels (`max |delta| > 0.5`): `6,640` px (compare film: `6,803` px)
- Max channel delta: `68.0` (compare film: `69.0`)
- Changed bbox: `[904, 308, 1206, 542]` (compare film: `[904, 310, 1143, 542]`; rough extends `+63` px right to `x = 1206` on Donnie's lower neck/collar area)

Burnt-pixel rule (B7828 Item 2): a pixel is burnt when `max(R, G, B) == 255`; a box over `5%` burnt is `BURNT` and its RGB read holds nothing.

| Row | Name | Clean Box `[x0,y0,x1,y1]` | Rough Base Mean RGB | Burnt (Base) | Rough Scratch Mean RGB | Burnt (Scratch) | Status | Delta (Scratch - Base) | Changed px |
|---:|---|---|---|---|---|---|---|---|---:|
| 1 | donnie_neck | `[1090, 315, 1126, 328]` | `177.7, 114.9, 84.8` | `0/468 (0.0%)` | `146.2, 74.9, 44.1` | `0/468 (0.0%)` | OK | `-31.5, -40.1, -40.7` | `464` |
| 2 | donnie_throat | `[1095, 321, 1111, 336]` | `217.1, 152.3, 118.2` | `0/240 (0.0%)` | `184.3, 99.1, 58.6` | `0/240 (0.0%)` | OK | `-32.8, -53.2, -59.6` | `239` |
| 3 | donnie_chin | `[1060, 290, 1085, 308]` | `232.1, 169.2, 134.1` | `0/450 (0.0%)` | `232.1, 169.2, 134.1` | `0/450 (0.0%)` | OK | `0.0, 0.0, 0.0` | `0` |
| 4 | donnie_jaw | `[1115, 285, 1155, 305]` | `172.2, 108.7, 77.7` | `0/800 (0.0%)` | `172.2, 108.7, 77.7` | `0/800 (0.0%)` | OK | `0.0, 0.0, 0.0` | `0` |
| 5 | donnie_band_wrist | `[920, 425, 955, 445]` | `158.0, 128.3, 110.1` | `49/700 (7.0%)` | `158.0, 128.3, 110.1` | `49/700 (7.0%)` | **BURNT** | `0.0, 0.0, 0.0` | `0` |
| 6 | donnie_band_arm | `[935, 395, 980, 430]` | `205.1, 171.2, 140.4` | `24/1575 (1.5%)` | `205.1, 171.2, 140.4` | `24/1575 (1.5%)` | OK | `0.0, 0.0, 0.0` | `0` |
| 7 | donnie_R_hand | `[905, 435, 955, 465]` | `160.2, 113.7, 91.2` | `70/1500 (4.7%)` | `160.2, 113.7, 91.2` | `70/1500 (4.7%)` | OK (near 5%) | `0.0, 0.0, 0.0` | `0` |
| 8 | donnie_R_outer_wrist | `[935, 440, 960, 462]` | `155.6, 123.9, 103.5` | `37/550 (6.7%)` | `155.6, 123.9, 103.5` | `37/550 (6.7%)` | **BURNT** | `0.0, 0.0, 0.0` | `0` |
| 9 | donnie_L_hand | `[940, 480, 1015, 530]` | `227.2, 129.1, 99.5` | `0/3750 (0.0%)` | `212.8, 132.5, 96.3` | `0/3750 (0.0%)` | OK | `-14.4, +3.4, -3.2` | `3,509` |
| 10 | vince_R_hand | `[312, 518, 355, 545]` | `210.2, 138.3, 111.5` | `0/1161 (0.0%)` | `210.2, 138.3, 111.5` | `0/1161 (0.0%)` | OK | `0.0, 0.0, 0.0` | `0` |
| 11 | vince_L_hand | `[350, 410, 410, 445]` | `213.3, 138.3, 113.1` | `0/2100 (0.0%)` | `213.3, 138.3, 113.1` | `0/2100 (0.0%)` | OK | `0.0, 0.0, 0.0` | `0` |
| 12 | sal_R_hand | `[548, 378, 595, 395]` | `241.2, 158.2, 123.3` | `195/799 (24.4%)` | `241.2, 158.2, 123.3` | `195/799 (24.4%)` | **BURNT** | `0.0, 0.0, 0.0` | `0` |
| 13 | sal_L_hand | `[695, 355, 740, 375]` | `198.6, 115.6, 105.4` | `0/900 (0.0%)` | `198.6, 115.6, 105.4` | `0/900 (0.0%)` | OK | `0.0, 0.0, 0.0` | `0` |

Burnt-pixel diagnostics (`MEASURED`):
- Rows 5 (`donnie_band_wrist`, `7.0%` `BURNT`), 7 (`donnie_R_hand`, `4.7%`), and 8 (`donnie_R_outer_wrist`, `6.7%` `BURNT`) clip only on `R = 255` with high `G, B` (mean burnt RGB `[255.0, 234.5..235.4, 228.4..229.8]` — rough cuff/sleeve highlight inside the box). Unburnt-only means: Row 5 `[150.7, 120.3, 101.2]`, Row 7 `[155.5, 107.7, 84.4]`, Row 8 `[148.5, 115.8, 94.4]`. On film, Rows 5, 7, 8 were `0.3%`, `0.0%`, `0.0%` burnt.
- Row 12 (`sal_R_hand`, `24.4%` `BURNT`, `195/799` px): all `195` burnt pixels are warm skin (`mean [255.0, 181.3, 151.4]`), matching film (`24.0%` `BURNT`, `192/799` px). Unburnt-only mean: `[236.8, 150.8, 114.3]`. Both rough and film `sal_R_hand` reads hold nothing under B7828 Item 2.

Clean gaps on rough (`MEASURED`, all `0.0%` burnt):
- `donnie_L_hand - donnie_neck`: base `[+49.5, +14.2, +14.7]` -> scratch `[+66.7, +57.7, +52.2]` (compare film: base `[+38.5, +2.6, +2.3]` -> scratch `[+54.6, +45.6, +40.8]`).
- `donnie_L_hand - donnie_throat`: base `[+10.1, -23.2, -18.7]` -> scratch `[+28.5, +33.4, +37.7]` (compare film: base `[-7.5, -40.9, -37.0]` -> scratch `[+10.2, +16.8, +23.2]`).

---

## 3. Rough vs Film Comparison on the 13 Clean Boxes (`MEASURED`)

- `donnie_L_hand` delta is nearly identical between rough (`[-14.4, +3.4, -3.2]`, `3,509` px) and film (`[-14.4, +3.4, -2.5]`, `3,535` px), though rough `donnie_L_hand` sits `~+13.3 R, +11.6 G, +11.0 B` brighter than film on both base and scratch.
- `donnie_neck` and `donnie_throat` deltas are also within `1–3` RGB between rough (`[-31.5, -40.1, -40.7]` and `[-32.8, -53.2, -59.6]`) and film (`[-30.5, -39.6, -41.0]` and `[-32.0, -54.4, -62.6]`).
- Three boxes are `BURNT` (`> 5%`) on rough (`donnie_band_wrist` `7.0%`, `donnie_R_outer_wrist` `6.7%`, `sal_R_hand` `24.4%`) versus one on film (`sal_R_hand` `24.0%`).
