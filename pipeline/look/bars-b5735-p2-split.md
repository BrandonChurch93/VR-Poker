# B5735 (2) Bars — Sal Brow-Band Horizontal Split Trial (on top of curve scratch 340610a68)

Base commit: `340610a68` (curve scratch `0.048..0.100`; tip `b581e6db7` stays `0.36`).
Scope: ONE scratch trial in `src/world/lights.ts` alone (Sal's `salBrowSnippet` alone), splitting horizontally into a central nasion bridge fill (`|vHeadRestPos.x| < 0.016`, `smoothstep` out by `0.024`, held at `0.330`) and eye-socket wings (`mix(0.048, 0.100, sbPitch)` with top-weighted vertical ramp `mix(0.35, 1.0, smoothstep(-0.006, 0.024, vHeadRestPos.y))`). Stays on scratch, not placed, not offered.

## Bars (B5735 (2))

- (i) `film rest_close` at `x = 320` (`y = 246..266`): max 6-px Lum step `<= +19.1` (base `+16.1` + `3.0`) AND max 1-px Lum step `<= +7.0`.
- (ii) The curve's 8 band pairs (`rest_close`, `seat_rest`, `laugh_peak_close`, `cards_close` on `film` and `rough`, exact y2 brow-to-lid band over cheek, bar `0.610..0.956` on both eyes): each stays MET, or name which one the fill moves and by how much.
- (iii) `film rest_close` lamp-out row: `0 px` differ from base `b581e6db7`.
- (iv) `film cards_close` at `x = 320` (`y = 246..266`): nose root stays flat, max 6-px Lum step `<= +4.8` (`+1.8` + `3.0`).
- (v) `rough rest_close` at `x = 320` (`y = 246..266`): max 6-px Lum step `<= +24.3` (curve's `+24.3`).
- Vertical gradient and right under-brow ring stay NOT MET by name; no bar is moved for them.
