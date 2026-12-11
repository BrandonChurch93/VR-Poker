# B6347 (3): Readback — Other Faces Under B2735 (3) Trial 1

Base commit: `0743e0b4e`
Forecast commit (pushed before draw/measure): `afdb84406` (`notes/b6347_sal_b2735_other_faces_forecast.md`)
Trial 1 scratch GLBs (under `/dev/shm/brandon_sal/b6309/` only):
- `sal-head.film.glb`: `sha256 = fff8caf16b9a7a4bf7c1e9ab48ea086a0ee13762746538a7260bb27e4d7252d0`
- `sal-head.rough.glb`: `sha256 = b1f009cd8f7334bd02d1d17dababa6f40bf2c1f0796ace4006e926779dc20df4`
16-cell sheet: `notes/b6347_sal_b2735_other_faces_16cell.png` (`1440x1044`, `775,920 B`; 4 faces x 2 tiers x `{base, trial1}`, close `320x240`, `13.3 deg` fov from `SEAT_EYE = [0, 1.32, 0.85]` to `[0, 1.24, -0.82]`).

## Misses / Forecast Comparison
- **Zero unforecast faces moved**: `blink_half` (`tick = 1100`, `blinkAt = 0.6000`) and `cards` (`lookPoint = [0, 0.80, -0.45]`) both show `0` px differing, greatest step `0`, and `0.00 px` iris-height change on both `film` and `rough`.
- **Forecast count miss on `diff > 0`**: `smile` (`4,789` film / `4,694` rough vs forecast `300 to 2,500`) and `scowl` (`7,977` film / `8,714` rough vs forecast `600 to 4,500`) differed by more `>= 1`-level pixels across the lower-lid/cheek shading than forecast (`diff > 4` was `468 / 421` on smile and `1,713 / 1,526` on scowl). Greatest step (`max`) and every visible iris-height delta landed inside the forecast ranges.
- **First-pass smile trigger miss (caught on inspection before readback)**: first draw set `m.action = "lean back"; m.actionAbout = "pleased"`, which did not activate `smileMix` (`0` px diff); re-rendered the 4 smile stills with `m.action = "laugh"` and no spoken sound row (`src/faces/live.ts:1208` B582 (2) closed-mouth pleased smile, `cheekSquint = 0.65, eyeSquint = 0.10`).

## Rendered Pixel Diffs (`320x240` close stills, base vs Trial 1)

| Tier | Face | `diff > 0` | `diff > 4` | `diff > 16` | Greatest step (`max`) | Forecast `diff > 0` / `max` |
|---|---|---:|---:|---:|---:|---|
| film | smile | `4,789` | `468` | `179` | `141` | `300..2,500` / `40..220` |
| film | scowl | `7,977` | `1,713` | `344` | `90` | `600..4,500` / `80..250` |
| film | blink_half | `0` | `0` | `0` | `0` | `0` / `0` |
| film | cards | `0` | `0` | `0` | `0` | `0` / `0` |
| rough | smile | `4,694` | `421` | `155` | `151` | `300..2,500` / `40..220` |
| rough | scowl | `8,714` | `1,526` | `165` | `112` | `600..4,500` / `80..250` |
| rough | blink_half | `0` | `0` | `0` | `0` | `0` / `0` |
| rough | cards | `0` | `0` | `0` | `0` | `0` / `0` |

## Visible Iris Height (`tests/faces.sheet-reader.ts`, `@ 320x240`, `IOD = 94 px`)

| Tier | Face | Eye | Base (`0743e0b4e`) | Trial 1 | Delta |
|---|---|---|---:|---:|---:|
| film | smile | L | `7.00 mm` (`7.96 px`) | `6.50 mm` (`7.39 px`) | `-0.57 px` |
| film | smile | R | `8.00 mm` (`9.10 px`) | `7.00 mm` (`7.96 px`) | `-1.14 px` |
| film | scowl | L | `10.00 mm` (`11.37 px`) | `11.50 mm` (`13.08 px`) | `+1.71 px` |
| film | scowl | R | `10.50 mm` (`11.94 px`) | `12.00 mm` (`13.65 px`) | `+1.71 px` |
| film | blink_half | L | `5.00 mm` (`5.69 px`) | `5.00 mm` (`5.69 px`) | `+0.00 px` |
| film | blink_half | R | `5.50 mm` (`6.26 px`) | `5.50 mm` (`6.26 px`) | `+0.00 px` |
| film | cards | L | `10.00 mm` (`11.37 px`) | `10.00 mm` (`11.37 px`) | `+0.00 px` |
| film | cards | R | `11.50 mm` (`13.08 px`) | `11.50 mm` (`13.08 px`) | `+0.00 px` |
| rough | smile | L | `7.50 mm` (`8.29 px`) | `6.50 mm` (`7.19 px`) | `-1.11 px` |
| rough | smile | R | `6.50 mm` (`7.19 px`) | `6.50 mm` (`7.19 px`) | `+0.00 px` |
| rough | scowl | L | `10.00 mm` (`11.06 px`) | `10.50 mm` (`11.61 px`) | `+0.55 px` |
| rough | scowl | R | `10.00 mm` (`11.06 px`) | `11.00 mm` (`12.16 px`) | `+1.11 px` |
| rough | blink_half | L | `4.50 mm` (`4.98 px`) | `4.50 mm` (`4.98 px`) | `+0.00 px` |
| rough | blink_half | R | `4.50 mm` (`4.98 px`) | `4.50 mm` (`4.98 px`) | `+0.00 px` |
| rough | cards | L | `10.00 mm` (`11.06 px`) | `10.00 mm` (`11.06 px`) | `+0.00 px` |
| rough | cards | R | `10.50 mm` (`11.61 px`) | `10.50 mm` (`11.61 px`) | `+0.00 px` |
