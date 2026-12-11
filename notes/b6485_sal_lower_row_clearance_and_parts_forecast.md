# B6485 (3) — Pre-Run Forecast: Lower-Row Rise, Upper-Row Clearance & Non-Teeth Part Motion (`0743e0b4`)

Pushed before reading the GLBs for B6485 (3). By file alone, no head file changed, no draw.
Standing found-not-mended list updated per B6485 (1): film `mouthSmileRight` `+1.196 mm` right upper-lid rim lift (`f89b5ffd8a`, script `NOT READ`, `c1d356cb1` uncarried).

## Forecast (Film `sal_laughLowerRow = 1.00`, Rough `sal_laughLowerRow = 0.694`)

1. **Lower row top rise vs today (`w = 0.50`) at `x = -18.0, -13.0, +0.5 mm`**:
   - Film (`w: 0.50 -> 1.00`, `+0.50`): forecast **`+1.0 to +2.0 mm`** at the three places on both `F1.03` peak and `D2.10` hold (consistent with B6472 room gains of `+1.265` to `+1.850 mm` at `F1.03` peak).
   - Rough (`w_eff: 0.50 -> 0.694`, `+0.194`): forecast **`+0.6 to +1.2 mm`** at the three places on both `F1.03` peak and `D2.10` hold.
2. **Least room between lower row top and upper row lower edge (`teeth_upper` bottom minus `teeth_lower` top) at the 3 places (and full-row crossing check)**:
   - Forecast **no crossing (`> 0.0 mm`)** on either tier at `F1.03` peak (forecast min room **`+3.0 to +14.0 mm`**) or `D2.10` hold (forecast min room **`+0.5 to +10.0 mm`**).
   - If any place or any lower-tooth vertex crosses `teeth_upper` (`< 0.0 mm`), stop per B6485 (4) and do not build or draw.
3. **Other parts moved by `> 0.1 mm` by `sal_laughLowerRow` (at `w = 1.00` film, `w_eff = 0.694` rough)**:
   - Forecast: `teeth_lower` is the primary target; lower gums / inner mouth / possibly lower-lip inner rim or tongue may also move `> 0.1 mm`; `0` vertices on upper teeth, eyes, lids, or brows. Every mesh/material/part with `max |delta| > 0.1 mm` will be tabulated with vertex count and max delta in mm.
