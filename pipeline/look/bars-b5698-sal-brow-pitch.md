# B5698 Bars — Sal Brow-Band Forward-Pitch Scratch Trial

Base commit: `b581e6db7` (tip stays `SAL_BROW_BAND_STRENGTH = 0.36`, NOT MET by name).
Scope: ONE scratch trial in `src/world/lights.ts` alone, in Sal's brow-band lines alone. Scratch, not carried, not offered. No test file edited (`tests/world.sal.browband.test.ts:49` and `tests/world.sal.sockets.test.ts:142` stay untouched).

## Bars (all MEASURED directly on the trial itself)

1. **Socket-over-cheek ratio inside `0.610` to `0.956` on both eyes (`rL` and `rR`)** at all four poses on both tiers (`film` and `rough`), each measured directly on the trial (never by a line through two points):
   - `rest close` (`film` and `rough`)
   - `seat rest` (`film` and `rough`)
   - `laugh_peak close` (`film` and `rough`)
   - `cards close` (`film` and `rough`)
2. **Under-brow first ring against second ring no higher than the copy's own**, read by the boxes and ring definition from reader `y2`'s point 6 (f) (`brow = joined px < 0.6 * cheek_med`, `w = round(0.03 * E)`, first ring `1..w` px below brow, second ring `(w+1)..3w` px below brow, ratio = `median Lum(first ring) / median Lum(second ring)`):
   - Copy (`VR Poker - R4 F1 - 2400x1792.png`, upper left head, `E = 123.8 px`, `w = 4 px`, MEASURED via `/tmp` copy then deleted): picture's left `1.098` (EDT) / `0.911` (column-below), picture's right `0.807` (EDT) / `0.817` (column-below).
   - Trial read on both eyes at `rest close` on both tiers (`film` and `rough`) against the copy's own values.
3. **Lamp out**: `0 px` differ between the trial and `0.36` across all four poses (`rest close`, `seat rest`, `laugh_peak close`, `cards close`).
4. **Other men**: `0 px` differ on Vince's face and Donnie's face between the trial and `0.36`.
5. **Monotonic, stepless function of head forward pitch alone**:
   - Strength depends on Sal's head forward pitch alone (`fwdPitch = max(0.0, -hfHeadFwd.y)` where `hfHeadFwd = normalize(mat3(modelMatrix) * vec3(0.0, 0.0, 1.0))`).
   - Upright strength inside `0.04` to `0.09`; cards strength inside the measured cards span.
   - Monotonically non-decreasing as forward pitch grows, with no step (`smoothstep` curve).
   - Read at upright (`0%`), three intermediate pitches between upright and his cards (`25%`, `50%`, `75%`), and his cards (`100%`), naming the strength at all five pitches and the largest change between neighbours.
6. **Stop rule (B5698 (4))**: If any bar cannot be met by the pitch-driven strength alone, name which bar is NOT MET and stop the trial there without touching Sal's head files or ridge paint.
