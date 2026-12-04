# Phase 6 Shop Pass 3 — Working Sheet under Join 37 `main` Light Rig & G3 Grade

Rendered from `config/showcase.json` (all 18 items, categories, prices) and `config/look.json` (Join 37 `main` light rig + ACES + G3 grade `[1.13, 0.93, 0.93]`).

## Artifacts
- Working sheet (G3 graded, 2400x1792): `pipeline/look/bench/shop_pass3/shop_working_sheet_pass3.jpg` (also exported to `out/shop/VR Poker - The Buy Menu And Its Things 01 - 2400x1792.jpg`)
- G0 vs G3 comparison strip: `pipeline/look/bench/shop_pass3/g0_vs_g3_compare.jpg`
- Raw ungraded panels: `pipeline/look/bench/shop_pass3/raw/raw_front_card.png`, `raw_big_affordable.png`, `raw_big_unaffordable.png`, `raw_props_grid.png`, `raw_sheet_ungraded.png`
- Measurements JSON: `pipeline/look/bench/shop_pass3/metrics.json`

## Measurements (CIE Lab & Clipping under Join 37 G3)

| Patch | Raw L* | G0 Rig L* | G3 Main L* | G3 a* | G3 b* | G3 >=250 (%) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `felt_bg` | 16.35 | 5.72 | 5.49 | -5.51 | 5.35 | 0.000% |
| `card_cream_front` | 89.89 | 84.65 | 83.93 | 7.64 | 17.64 | 0.000% |
| `active_buy_btn` | 34.80 | 34.99 | 36.74 | 54.01 | 41.13 | 0.000% |
| `struck_buy_btn` | 73.92 | 74.46 | 74.08 | 12.70 | 23.36 | 0.000% |
| `back_btn_aff` | 82.96 | 80.55 | 79.94 | 7.57 | 20.22 | 0.000% |
| `prop_tonic_tile` | 81.28 | 75.97 | 75.20 | 1.51 | 20.09 | 0.000% |
| `prop_extinguisher_tile` | 78.76 | 73.62 | 73.23 | 12.54 | 20.21 | 0.000% |
| `prop_boombox_tile` | 64.85 | 58.91 | 58.32 | 3.01 | 14.75 | 0.000% |
| `full_sheet` | 62.29 | 56.28 | 55.76 | 3.64 | 16.04 | 0.042% |

## Verification Gates
- Blown whites (`>= 250` across full 2400x1792 G3 sheet): 0.042% (PASS: True)
- Card stock vs felt luminance contrast: 12.33:1
- Active BUY button vs card stock contrast: 4.49:1
- Struck-through BUY vs active BUY L* separation: +37.34 L* (muted warm-grey fill + red strikethrough bar)
- All 18 props, 3 category tabs, pen-corrected typewriter prices, coffee ring, and both affordability states (active BUY and struck-through `buy.short` BUY) verified under Join 37 `main` lighting and G3 grade.
