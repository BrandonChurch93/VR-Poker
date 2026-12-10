# B5661 Sal Brow-Band Strength Trial Bars

Base: `b581e6db7d37679ff6d6a1959c96f95dabb93501` (`origin/agent/whole-game-upper-unread-2`).
`SAL_BROW_BAND_STRENGTH` (`0.36` in `src/world/lights.ts`) is already a Sal-only constant (`VINCE_BROW_BAND_STRENGTH = 0.105`, `DONNIE_BROW_BAND_STRENGTH = 0.12`; `salBrowSnippet` is gated on `manKey === "sal"`), so no split by man is needed.

## Trial Values Under 0.36 (Sal Alone)
- `0.12`
- `0.06`
- `0.00`

## Bars (All Recorded Before Any Build)
1. **Socket-over-cheek median Lum** (Rec.709 Lum, boxes `sockL=[148,226,262,308]`, `sockR=[378,219,490,306]`, `cheekL=[150,330,250,390]`, `cheekR=[395,330,490,390]` on `640x640` close): inside `F1`'s four-head range **`0.610..0.956`** on both `rough` and `film` close (base `0.36` stands at `1.249 / 1.217` rough, `1.211 / 1.185` film).
2. **Sal's eye rows** (`tests/world.sal.eyewhite.test.ts`, `tests/world.eyes.catchlight.test.ts`, `tests/world.eye.knee.test.ts`, `tests/world.eye.knee-guard.test.ts`, `tests/world.eyespoint.test.ts`): read BEFORE (on base `b581e6db7`) and AFTER (on the trial commit); **none green before and red after**.
3. **Zero collateral on Vince and Donnie**: `0 px` differing on Vince and Donnie on both `rough` and `film` (`1280x720` seat view).
4. **Square read**: print mean RGB of `x 751..775, y 476..498` on `film` `tick 0` (`1280x720` `hand.before-draw` seat view) on base `0.36` and on each trial value (`0.12`, `0.06`, `0.00`).
5. **Blind sheet**: one sheet (`b5661_sal_brow_strength.png`) to `/root/sheet_clerk` on `sheets/world_light_m193` with `F1` at left, base beside each value (`0.12`, `0.06`, `0.00`), plus rough close, a flipped-sides repeat, a null row, and a lamp-out row; key to `/root` alone and saved to `/tmp/world_light_sheet_keys.txt`.
