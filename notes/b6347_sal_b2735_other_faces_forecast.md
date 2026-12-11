# B6347 (3): Words and Forecast — Other Faces Under B2735 (3) Trial 1

Base commit: `0743e0b4e`
Trial 1 scratch GLBs (under `/dev/shm/brandon_sal/b6309/` only):
- `sal-head.film.glb` (`sha256 = fff8caf16b9a7a4bf7c1e9ab48ea086a0ee13762746538a7260bb27e4d7252d0`)
- `sal-head.rough.glb` (`sha256 = b1f009cd8f7334bd02d1d17dababa6f40bf2c1f0796ace4006e926779dc20df4`)

## Edited Targets
Trial 1 edits only four morph targets on `_PART == 0`: `cheekSquintLeft`, `cheekSquintRight`, `eyeSquintLeft`, `eyeSquintRight`. All other 48 morph targets (`eyeBlink*`, `eyeLook*`, `brow*`, `mouth*`, `jaw*`, etc.) and rest `POSITION` are byte-identical to `0743e0b4e`.

## Active Weights in `faceAt` (`src/faces/face.ts`, `src/core/config.ts`) and Forecast
Camera: close `320x240`, `13.3 deg` fov from `SEAT_EYE = [0, 1.32, 0.85]` aimed at `[0, 1.24, -0.82]`, both `film` and `rough` (16 cells total: `4 faces x 2 tiers x {base, trial1}`).

1. **Smile** (`body.smile = 1`, `tick = 1260`):
   - Active edited weights: `cheekSquintLeft = 0.65`, `cheekSquintRight = 0.65`, `eyeSquintLeft = 0.10`, `eyeSquintRight = 0.10`.
   - Forecast: **MOVES** on both `film` and `rough`. Upper lid lowers from the `cheekSquint` central blink blend; lower lid shifts slightly downward from `eyeSquint = 0.10` damping.
   - Forecast numbers: `300 to 2,500` px differ (`diff > 0`), greatest step `40 to 220`, visible iris height changes by `-1.8 to +0.5 px` (`-1.5 to +0.5 mm`) relative to base.

2. **Scowl** (`temper = 4`, `tick = 1260`):
   - Active edited weights: `cheekSquintLeft = 0`, `cheekSquintRight = 0`, `eyeSquintLeft = 0.32`, `eyeSquintRight = 0.32`.
   - Forecast: **MOVES** on both `film` and `rough`. Upper lid is unchanged; lower lid (`y < 0.002`) shifts downward because `eyeSquint` lower-lid lift is damped.
   - Forecast numbers: `600 to 4,500` px differ (`diff > 0`), greatest step `80 to 250`, visible iris height increases by `+0.0 to +2.0 px` (`+0.0 to +1.8 mm`) relative to base (staying inside `tests/head.sal-b2953-scowl-upper-lid.test.ts` `[75%, 92%]` of rest opening).

3. **Blink's half** (`eyeBlinkLeft = 0.5`, `eyeBlinkRight = 0.5`, rest):
   - Active edited weights: `cheekSquintLeft = 0`, `cheekSquintRight = 0`, `eyeSquintLeft = 0`, `eyeSquintRight = 0`.
   - Forecast: **DOES NOT MOVE** on either `film` or `rough` (`0` px differ, greatest step `0`, `0.00 mm / 0.00 px` iris height change). Any movement on blink's half is an unforecast red.

4. **Look at his cards** (`lookPoint = [0, 0.80, -0.45]`, `tick = 1260`):
   - Active edited weights: `cheekSquintLeft = 0`, `cheekSquintRight = 0`, `eyeSquintLeft = 0`, `eyeSquintRight = 0`.
   - Forecast: **DOES NOT MOVE** on either `film` or `rough` (`0` px differ, greatest step `0`, `0.00 mm / 0.00 px` iris height change). Any movement on look at his cards is an unforecast red.
