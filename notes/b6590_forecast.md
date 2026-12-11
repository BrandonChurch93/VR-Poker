# B6590 (3)–(4) Pre-Run Words and Forecast (Read-Only, No Make)

- Pushed BEFORE running the `640x480 @ 13.3 deg` (`[0, 1.25, 0.898]`, F1.03 f124) read-only probe on `film` and `rough`.
- No head file, shape, weight, or test is changed; nothing is placed, offered, or laid.

## 1. Exact Reader Words
All built readings use the exact `tests/faces.sal-laugh-eye-arch.test.ts` camera (`640x480`, `13.3 deg`, `SEAT_EYE = [0, 1.25, 0.898]`, `preset=night.first`, `line=F1.03`, `seed=1988`, `frame 124`) on both `film` and `rough`:
- **Base (`0743e0b4`)**: `eyeSquintL/R = 0.00/0.00`, `cheekSquintL/R = 0.60/0.60` (all other F1.03 f124 shapes unchanged).
- **Trial (`7cbc5c26c`)**: `eyeSquintL/R = 0.15/0.55`, `cheekSquintL/R = 0.90/0.65` (all other F1.03 f124 shapes unchanged).
- **Rest baseline (same camera, same frame 124 head pose)**: all morph target influences set to `0` so rest and laugh share identical IOD and head pose.
- **Three laugh/rest opening ratio methods** (measured vertically at each eye's pupil column):
  1. `M1` (brown-iris-included `WHITE+IRIS+PUPIL`, matching `ce83c1c1f` on F1: `VL 0.391`, `VR 0.545`): contiguous vertical span from first non-lash eyeball pixel (white, warm light-brown iris, or black pupil) to last eyeball pixel before lower-lid skin.
  2. `M2` (`aee0c29cb` `WHITE+IRIS` strict `L < 0.65 * skin_L` cutoff, F1: `VL 0.409`, `VR 0.650`).
  3. `M3` (`lid-to-lid`, first row under upper-lid skin to last row of white/iris, F1: `VL 0.500`, `VR 0.625`).
- **Two arch/sag methods** (`archShare = arch / (arch + sag)` and `sag/w = sag / width` across `x12..x88`):
  1. `measureBox` (exact `tests/faces.sal-laugh-eye-arch.test.ts` boxes `eyeR: [190..285, 155..210]`, `eyeL: [355..455, 155..210]`, thresholds `br>0.5 & lum>165`, `br>0.62 & lum>105`, `lum<85`; any hit on box edge `xMin==0`, `xMax==bw-1`, `yMin==0`, `yMax==bh-1` is flagged on the line). F1: `VL 0.307 / 0.127` (box-edge hit), `VR 0.699 / 0.092`.
  2. `contour` (pure eyeball `WHITE+IRIS+PUPIL` connected component, excluding skin/lash/crease, same `x12..x88` chord formula). F1: `VL 0.289 / 0.155`, `VR 0.514 / 0.099`.

## 2. Forecast — Whether Trial (`7cbc5c26c`) Stands Nearer F1 Than Base (`0743e0b4`) On Every Line

| Tier | Eye | Metric | F1 target | Forecast: Trial nearer F1 than Base? | Reason |
| --- | --- | --- | ---: | --- | --- |
| film | eyeR (VL) | ratio M1 (`ce83c1c1f`) | 0.391 | **YES** | `eyeSquintRight 0 -> 0.55` narrows VL laugh opening from ~0.64 toward ~0.50 |
| film | eyeR (VL) | ratio M2 (`aee0c29cb`) | 0.409 | **YES** | Same downward move toward `0.409` |
| film | eyeR (VL) | ratio M3 (`lid-to-lid`) | 0.500 | **YES** | Same downward move toward `0.500` |
| film | eyeL (VR) | ratio M1 (`ce83c1c1f`) | 0.545 | **YES** | `eyeSquintLeft 0.15 + cheekSquintLeft 0.90` lowers VR ratio from ~0.65 toward ~0.55 |
| film | eyeL (VR) | ratio M2 (`aee0c29cb`) | 0.650 | **NO** | Base (~0.64) is already right on `0.650`; trial (~0.55) moves below it |
| film | eyeL (VR) | ratio M3 (`lid-to-lid`) | 0.625 | **NO** | Base (~0.65) is within `0.03` of `0.625`; trial (~0.55) moves further away |
| rough | eyeR (VL) | ratio M1 (`ce83c1c1f`) | 0.391 | **YES** | Trial lowers VL opening closer to `0.391` |
| rough | eyeR (VL) | ratio M2 (`aee0c29cb`) | 0.409 | **YES** | Trial lowers VL opening closer to `0.409` |
| rough | eyeR (VL) | ratio M3 (`lid-to-lid`) | 0.500 | **YES** | Trial lowers VL opening closer to `0.500` |
| rough | eyeL (VR) | ratio M1 (`ce83c1c1f`) | 0.545 | **YES** | Trial lowers VR opening toward `0.545` |
| rough | eyeL (VR) | ratio M2 (`aee0c29cb`) | 0.650 | **NO** | Trial moves below `0.650` |
| rough | eyeL (VR) | ratio M3 (`lid-to-lid`) | 0.625 | **NO** | Trial moves below `0.625` |
| film | eyeR (VL) | `measureBox` archShare | 0.307 | **NO** | Both base and trial stay high (~0.80–0.86); trial slightly higher |
| film | eyeR (VL) | `measureBox` sag/w | 0.127 | **NO** | Both stay low (~0.01–0.03); trial slightly lower |
| film | eyeL (VR) | `measureBox` archShare | 0.699 | **YES** | Trial (`~0.667`) sits closer to `0.699` than base (`~0.80`) |
| film | eyeL (VR) | `measureBox` sag/w | 0.092 | **YES** | Trial (`~0.039`) sits closer to `0.092` than base (`~0.025`) |
| rough | eyeR (VL) | `measureBox` archShare | 0.307 | **TIE** | Base (`0.828`) and trial (`0.828`) read identically |
| rough | eyeR (VL) | `measureBox` sag/w | 0.127 | **YES** | Trial (`0.026`) is `+0.003` closer to `0.127` than base (`0.023`) |
| rough | eyeL (VR) | `measureBox` archShare | 0.699 | **YES** | Trial (`0.626`, diff `+0.073`) is nearer `0.699` than base (`0.797`, diff `-0.098`) |
| rough | eyeL (VR) | `measureBox` sag/w | 0.092 | **YES** | Trial (`0.078`, diff `+0.014`) is nearer `0.092` than base (`0.032`, diff `+0.060`) |
| film | eyeR (VL) | `contour` archShare | 0.289 | **NO** | Higher squint keeps upper arch dominant (~0.75–0.85) |
| film | eyeR (VL) | `contour` sag/w | 0.155 | **NO** | Lower-lid lift flattens bottom chord (~0.02–0.04) |
| film | eyeL (VR) | `contour` archShare | 0.514 | **YES** | Trial lowers `eyeL` archShare closer to `0.514` |
| film | eyeL (VR) | `contour` sag/w | 0.099 | **YES** | Trial raises `eyeL` sag/w closer to `0.099` |
| rough | eyeR (VL) | `contour` archShare | 0.289 | **NO** | Both stay high (~0.75–0.85) |
| rough | eyeR (VL) | `contour` sag/w | 0.155 | **YES** | Trial slightly raises sag/w toward `0.155` |
| rough | eyeL (VR) | `contour` archShare | 0.514 | **YES** | Trial lowers `eyeL` archShare toward `0.514` |
| rough | eyeL (VR) | `contour` sag/w | 0.099 | **YES** | Trial raises `eyeL` sag/w toward `0.099` |

## 3. Forecast — Film Tier Five-Cell Weight Isolation (B6590 (4))
- Base `0743e0b4` (`eL=0.00, cL=0.60`): `film eyeL archShare ~0.78–0.85, sag/w ~0.02–0.03`.
- `eyeSquintLeft` alone (`eL=0.15, cL=0.60`): stays `>= 0.75, sag/w <= 0.03`.
- `cheekSquintLeft` alone (`eL=0.00, cL=0.90`): stays `>= 0.75, sag/w <= 0.03`.
- Right-side weights alone (`eR=0.55, cR=0.65`): unchanged from base on `eyeL` (`~0.78–0.85`).
- Combined `eL=0.15 + cL=0.90` (`7cbc5c26c`): drops `film eyeL` to `archShare = 0.667, sag/w = 0.039` (same interaction direction as rough, just stopping `0.017` above `0.65` instead of `0.024` below it).
