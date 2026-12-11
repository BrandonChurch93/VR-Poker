# B6524 (4) — Sal Laugh Eye Reader (F1 Copy vs `0743e0b4` Film & Rough) and Shapes-by-Sum

- Date: Dec 11, 2026 (~3:00 PM MT)
- Forecast pushed first: `8f6516974` (`notes/b6524_sal_f1_laugh_eye_reader_forecast.md`)
- Scope: Read-only paper on existing `0743e0b4` stills and a temporary copy of `references/approved/VR Poker - R4 F1 - 2400x1792.png` under `/dev/shm/brandon_sal/b6524/` (deleted after reading; `references/approved/` untouched). No draw, no make, no weight or file changed, nothing placed/offered/laid.

## Disk (before and after)

- Before (2:45 PM MT):
  `/dev/root          25189 23202      1717  94% /`
  `tmpfs               3979  1851      2128  47% /dev/shm`
- After (3:00 PM MT):
  `/dev/root          25189 23202      1717  94% /`
  `tmpfs               3979  1851      2128  47% /dev/shm`
- Root delta: `0 MB` (above standing floors `1,240 / 1,500 MB` on `/` and `600 MB` on `/dev/shm`).

## Misses vs Forecast `8f6516974` (first)

1. **F1 laughing pupil-column slit height is NOT `3.0–5.5 px@94`:** Forecast `8f6516974` expected `F1_laugh` to read `~3.0–5.5 px@94` at the pupil (`~4–6 px` narrower than `0743e0b4` `F1.03`). Measured on the top-right laughing panel of `VR Poker - R4 F1 - 2400x1792.png` with the shared reader: **`9.5 px` (VL / char R) and `8.4 px` (VR / char L)** (`-0.9 / -1.8 px` below `F1_rest` `10.4 / 10.2 px`). Against the 3D ray aperture of `0743e0b4` `F1.03` (`8.82 / 8.25 px` film, `7.39 / 8.24 px` rough), the build's pupil-column slit height already sits within `0.1–1.1 px` of `F1_laugh`. What separates `F1_laugh` from the build stills is instead: (a) **narrower seen eye width** (`32.2 / 30.5 px` vs `37.0 / 34.0 px`, i.e., `3.5–4.8 px` narrower), (b) **narrower `1/4` and `3/4` corners** (`9.0/7.6` VL and `7.3/7.4` VR vs film `9.8/9.0` VL and `7.7/9.5` VR; rough VR `q3 = 10.0`), and (c) **a fuller sculpted infraorbital cheek roll** pushing straight across the bottom of the iris with a deep crease `15.2–16.8 px` below the lower lid.
2. **Shared pixel reader iris-vs-shaded-lid blending on `320x240` build stills:** On `close13_film_F103_base.png` and `close13_rough_F103_base.png` (`IOD = 84.0 / 84.1 px`), Sal's lit upper brown iris ring (`RGB ≈ (171, 102, 73)`, `L/L_skin = 0.68`) matches the shaded upper-lid skin (`L/L_skin = 0.65–0.68`). The shared eyeball mask (`S < 0.72 * S_skin & L > 0.40 * L_skin` for sclera, `L < 0.56 * L_skin` for pupil/iris) therefore reads only the dark pupil + lower iris at `x = 0` on those two `320x240` stills (`6.4 / 7.2 px` film, `7.1 / 6.9 px` rough, ~`1–2.4 px` below the 3D ray aperture `8.82 / 8.25 px` film and `7.39 / 8.24 px` rough), and on `rough_F103` VR `q1` the low-res inner-corner iris boundary drops to `1.8 px` (3D ray `7.10 px`). Both the single pixel reader and the 3D ray numbers are given below.
3. **Zero horizontal width sensitivity on laugh shapes:** Forecast `8f6516974` expected `eyeSquint` / `cheekSquint` to narrow seen eye width toward `F1_laugh`. By sum on `0743e0b4`, **`dw = 0.00 px/unit`** for `eyeSquintLeft/Right`, `cheekSquintLeft/Right`, and `mouthSmileLeft/Right` on both tiers; `eyeBlinkLeft/Right` gives only `-1.14 px/unit` (film) / `-2.27 px/unit` (rough) while closing the slit by `-12.5 to -14.8 px/unit`. No morph-target weight combination can close the `3.5–4.8 px` horizontal width gap.

## Shared Pixel Reader Results (all 6 cells, `px@94`)

Inputs (all existing, no draw):
- `F1_laugh`: `VR Poker - R4 F1 - 2400x1792.png` top-right panel `[1200:2400, 0:896]` (temporary copy under `/dev/shm/brandon_sal/b6524/`, deleted)
- `film_F103`: `/dev/shm/brandon_sal/b6485/stills/close13_film_F103_base.png` (`320x240`, `0743e0b4`)
- `rough_F103`: `/dev/shm/brandon_sal/b6485/stills/close13_rough_F103_base.png` (`320x240`, `0743e0b4`)
- Controls: `F1_rest` (`[0:1200, 0:896]` of F1), `film_rest` (`/dev/shm/brandon_sal/b6269/stills/film_before.png`, `640x640`), `rough_rest` (`/dev/shm/brandon_sal/b6269/stills/rough_before.png`, `640x640`).

Algorithm (one shared reader on all 6 images): locate both pupil centers -> scale to `94 px` IOD -> sample `±24 x ±22 px@94` around each pupil -> compute cheek skin median luma `L_skin` and HSV saturation `S_skin` -> eyeball mask = `(S < 0.72 * S_skin & L > 0.40 * L_skin)` OR `(|x| <= 9.5 & y in [-6.5, +6.5] & L < 0.56 * L_skin)` with `5x3` closing -> measure seen width `w`, vertical slit height at `1/4` (`q1`), pupil (`p`), and `3/4` (`q3`), lower-lid rim `y_lid` (+ = below pupil), cheek-roll bright crest `y_crest` (distance below lower lid = `y_crest - y_lid`), and infraorbital crease dark trough depth below lower lid (`y_trough - y_lid`).

Note on sides: `VL` = viewer-left (character right `R`, `eyeR`); `VR` = viewer-right (character left `L`, `eyeL`).

| Cell | IOD (px) | Side | Width `w` | `q1` (1/4) | `p` (pupil) | `q3` (3/4) | Lower lid `y` | Cheek crest `y` (below lid) | Crease trough (below lid) |
|---|---:|---|---:|---:|---:|---:|---:|---:|---:|
| **F1_laugh** | 186.0 | VL (R) | 32.2 | 9.0 | 9.5 | 7.6 | +6.2 | +9.0 (2.8) | 16.8 |
| **F1_laugh** | 186.0 | VR (L) | 30.5 | 7.3 | 8.4 | 7.4 | +4.5 | +7.5 (3.0) | 15.2 |
| **film_F103** | 84.0 | VL (R) | 37.0 | 9.8 | 6.4* | 9.0 | +2.8 | +6.2 (3.5) | 17.5 |
| **film_F103** | 84.0 | VR (L) | 34.0 | 7.7 | 7.2* | 9.5 | +3.5 | +5.8 (2.2) | 16.5 |
| **rough_F103** | 84.1 | VL (R) | 37.0 | 8.7 | 7.1* | 7.4 | +2.8 | +5.5 (2.8) | 14.5 |
| **rough_F103** | 84.1 | VR (L) | 34.0 | 1.8* | 6.9* | 10.0 | +3.4 | +6.5 (3.1) | 16.1 |
| **F1_rest (ctrl)** | 188.6 | VL (R) | 36.0 | 11.2 | 10.4 | 10.2 | +6.5 | +9.5 (3.0) | 18.2 |
| **F1_rest (ctrl)** | 188.6 | VR (L) | 31.8 | 10.9 | 10.2 | 9.1 | +6.5 | +10.0 (3.5) | 15.2 |
| **film_rest (ctrl)** | 228.0 | VL (R) | 37.0 | 11.2 | 10.2 | 11.0 | +6.5 | +10.0 (3.5) | 19.5 |
| **film_rest (ctrl)** | 228.0 | VR (L) | 34.2 | 10.8 | 11.0 | 11.8 | +7.0 | +9.5 (2.5) | 18.5 |
| **rough_rest (ctrl)** | 228.0 | VL (R) | 37.0 | 11.0 | 11.7 | 9.6 | +8.0 | +9.5 (1.5) | 17.5 |
| **rough_rest (ctrl)** | 228.0 | VR (L) | 33.8 | 10.1 | 11.4 | 11.5 | +8.0 | +9.5 (1.5) | 16.8 |

`*` On `320x240` `film_F103` / `rough_F103`, the shared pixel reader's `p` column misses the lit upper brown iris ring (`L/L_skin = 0.68`); 3D orthographic ray heights at `x = 0` on `0743e0b4` are `8.82 / 8.25 px` (film VL/VR) and `7.39 / 8.24 px` (rough VL/VR), and rough VR `q1` is `7.10 px`.

### Control Check (Rest)

- On rest, the shared reader agrees across all three (`F1_rest`, `film_rest`, `rough_rest`) within `~1.0–1.5 px` on pupil height (`10.4/10.2` vs `10.2/11.0` vs `11.7/11.4`) and within `~1–2.4 px` on width (`36.0/31.8` vs `37.0/34.2` vs `37.0/33.8`).
- Notice that `film_rest` and `rough_rest` ALREADY start `+1.0 to +2.4 px` wider horizontally than `F1_rest`, and during the laugh `F1` narrows horizontally by `-3.8 / -1.3 px` (`36.0/31.8 -> 32.2/30.5`) whereas `film` and `rough` stay flat at `37.0 / 34.0 px` (`0.0 px` horizontal squeeze).

### Laugh Delta (`F1_laugh` minus `0743e0b4` `F1.03`)

- **Seen width `w`**: `F1_laugh` is **`-4.8 px` (VL) / `-3.5 px` (VR)** narrower than both film and rough (`32.2/30.5` vs `37.0/34.0`).
- **Slit height at `1/4` (`q1`) and `3/4` (`q3`)**: `F1_laugh` is narrower at the corners than `film_F103` by **`-0.8 / -1.4 px` (VL)** and **`-0.4 / -2.1 px` (VR)**, and narrower than `rough_F103` VR outer corner `q3` by **`-2.6 px`** (`7.4` vs `10.0`).
- **Slit height at pupil (`p`)**: Using 3D ray for `0743e0b4` (`8.82/8.25` film, `7.39/8.24` rough), `F1_laugh` (`9.5/8.4`) is within **`+0.68 / +0.15 px` (film)** and **`+2.11 / +0.16 px` (rough)** — i.e., the build is NOT wider at the pupil center than `F1_laugh` itself (and is already narrower on rough VL).
- **Cheek roll under the lower lid**: In `F1_laugh`, the lower-lid rim (`+6.2/+4.5`) sits right above a prominent, bright rounded cheek roll crest (`2.8–3.0 px` below the lid) bounded below by a deep shadowed infraorbital crease (`15.2–16.8 px` below the lid). In `film_F103`, the lower lid rises higher toward the pupil (`+2.8/+3.5`, `+5.58/+5.31 px` 3D cheek lift from rest), but the infraorbital region is smooth/flat rather than rolled; in `rough_F103`, the cheek lifts `+5.88/+4.88 px` into a narrower shelf (`14.5 px` to trough on VL).

## By-Sum Morph-Target Sensitivities on `0743e0b4` (no make)

Current `F1.03` peak (`tick = 224`) active eye/cheek/smile weights:
`cheekSquintLeft = 0.60`, `cheekSquintRight = 0.60`, `mouthSmileLeft = 0.78`, `mouthSmileRight = 0.78`, `eyeSquintLeft = 0.00`, `eyeSquintRight = 0.00`, `eyeBlinkLeft = 0.00`, `eyeBlinkRight = 0.00`.

Per `+1.0` weight local derivative (`+0.25 x 4`, orthographic front ray on `0743e0b4` GLBs, `px@94`, `IOD = 82.637 mm` film / `82.697 mm` rough):

| Tier | Side | Shape (cur `F1.03`) | `dw` | `dq1` | `dp` | `dq3` | `dUpper` | `dLower` | `dCheekY` (lift) |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| film | VL (R) | `eyeSquintRight` (0.00) | 0.00 | -4.55 | -2.28 | -2.28 | +1.14 | +3.41 | +3.77 |
| film | VL (R) | `cheekSquintRight` (0.60) | 0.00 | -7.96 | -1.14 | -1.14 | +1.14 | +2.28 | +3.50 |
| film | VL (R) | `eyeBlinkRight` (0.00) | -1.14 | -21.61 | -12.51 | -10.24 | -13.65 | -1.14 | +1.35 |
| film | VL (R) | `mouthSmileRight` (0.78) | 0.00 | -3.41 | -5.69 | -2.28 | +2.28 | +7.96 | +4.35 |
| film | VR (L) | `eyeSquintLeft` (0.00) | 0.00 | -2.28 | -3.41 | -5.69 | +1.14 | +4.55 | +3.91 |
| film | VR (L) | `cheekSquintLeft` (0.60) | 0.00 | -1.14 | -1.14 | -12.51 | 0.00 | +1.14 | +3.15 |
| film | VR (L) | `eyeBlinkLeft` (0.00) | -1.14 | -11.38 | -14.79 | -28.44 | -14.79 | 0.00 | +0.92 |
| film | VR (L) | `mouthSmileLeft` (0.78) | 0.00 | -3.41 | -7.96 | -11.38 | 0.00 | +7.96 | +4.25 |
| rough | VL (R) | `eyeSquintRight` (0.00) | 0.00 | -3.41 | -1.14 | -1.14 | +1.14 | +2.27 | +2.78 |
| rough | VL (R) | `cheekSquintRight` (0.60) | 0.00 | -9.09 | 0.00 | -2.27 | +1.14 | +1.14 | +3.26 |
| rough | VL (R) | `eyeBlinkRight` (0.00) | -2.27 | -17.05 | -13.64 | -10.23 | -12.50 | +1.14 | +1.27 |
| rough | VL (R) | `mouthSmileRight` (0.78) | 0.00 | -4.55 | -7.96 | -3.41 | 0.00 | +7.96 | +4.93 |
| rough | VR (L) | `eyeSquintLeft` (0.00) | 0.00 | -1.14 | -1.14 | -4.55 | +1.14 | +2.27 | +2.78 |
| rough | VR (L) | `cheekSquintLeft` (0.60) | 0.00 | -2.27 | -1.14 | +1.14 | 0.00 | +1.14 | +2.78 |
| rough | VR (L) | `eyeBlinkLeft` (0.00) | -2.27 | -11.37 | -14.78 | — | -13.64 | +1.14 | +0.97 |
| rough | VR (L) | `mouthSmileLeft` (0.78) | 0.00 | -4.55 | -6.82 | 0.00 | 0.00 | +6.82 | +3.98 |

### Which Shapes at What Weight Carry Each Number to `F1_laugh` (by sum)

1. **Seen eye width (`w`, gap `-4.8 px` VL / `-3.5 px` VR)**: **None.** `dw = 0.00` for `eyeSquint`, `cheekSquint`, and `mouthSmile` on both tiers. Only a mesh/target sculpt change (narrowing canthus width on `eyeSquint` or rest) can close this gap.
2. **Quarter-width corners (`q1`, `q3`, gap `-0.8/-1.4 px` film VL, `-0.4/-2.1 px` film VR, `-2.6 px` rough VR `q3`)**:
   - **`eyeSquintLeft/Right` `0.00 -> 0.35–0.45`** (currently unused in `F1.03`): closes film VL `q1/q3` by `-1.6..-2.0 / -0.8..-1.0 px`, film VR `q1/q3` by `-0.8..-1.0 / -2.0..-2.6 px`, and rough VR `q3` by `-1.6..-2.0 px`, while also lifting the infraorbital cheek by `+1.3..+1.8 px` (film) / `+1.0..+1.3 px` (rough) and narrowing `p` by only `-0.8..-1.5 px` (film) / `-0.4..-0.5 px` (rough).
   - **`cheekSquintLeft/Right` `0.60 -> 0.80–0.90`** (`+0.20..+0.30`): closes the outer corner (`q1` on VL by `-1.6..-2.4 px`, `q3` on VR by `-2.5..-3.8 px` on film) and adds `+0.7..+1.0 px` cheek lift with almost zero pupil-slit drop (`-0.2..-0.3 px`).
3. **Pupil-column slit height (`p`)**:
   - Already within `0.1–1.1 px` of `F1_laugh` (`9.5/8.4 px`) on `0743e0b4` (`8.82/8.25` film ray, `7.39/8.24` rough ray).
   - If the target were instead the tighter `5..7 px` band of `tests/faces.sal-laugh-iris.test.ts` (B2735 (3)), `eyeSquintLeft/Right = 0.40–0.50` + `cheekSquintLeft/Right = 0.85–0.95` brings film `p` from `8.82/8.25` down to `~7.2–7.6 / 6.3–6.6 px` and rough `p` from `7.39/8.24` down to `~6.8 / 7.3 px`. Reaching `< 6.0 px` on both tiers would additionally require `eyeBlinkLeft/Right ≈ 0.10–0.15` (`dp = -1.3..-2.2 px` from the upper lid), which drops the upper lid rather than raising the lower lid.
4. **Cheek roll under the lower lid**:
   - Combining `eyeSquint 0.40` + `cheekSquint 0.85` (`+0.25`) adds `+2.3 to +2.4 px` of vertical cheek lift on film (`+1.8 to +1.9 px` on rough) on top of `F1.03`'s existing `+5.3..+5.9 px`. However, it raises the existing smooth cheek surface rather than sculpting F1's sharp infraorbital roll + deep crease (`15.2–16.8 px` below the lid).

## Standing Test Rows That Would Turn (by sum)

Adding `eyeSquintLeft/Right ≈ 0.35–0.45` and/or raising `cheekSquintLeft/Right` from `0.60 -> 0.85–0.95` on `F1.03` (and optionally adding `eyeBlink ≈ 0.10–0.15`) would interact with the following standing rows:

1. **`tests/faces.laugh-squeeze.test.ts` (lines 103, 397–399, 426)** — Sal `F1.03` peak:
   - `e.ratio` in `[0.536, 0.736]` on both eyes, both tiers. Current `0743e0b4` `F1.03` sits at `~0.56–0.61` (near the `0.536` floor). Adding `eyeSquint 0.40` (`dp ≈ -0.9..-1.4 px` on film, `-0.5 px` on rough) + `cheekSquint +0.25` (`-0.3 px`) pushes `e.ratio` down by `~0.08–0.12` to **`~0.44–0.52`**, **TURNING RED** below `0.536` on both tiers!
   - `e.upperDropFrac <= 0.15` (line 426): stays green under `eyeSquint` / `cheekSquint` (both lift the upper lid slightly, `dup >= 0`), but **TURNS RED** if `eyeBlink >= 0.15` is added (`dup ≈ -2.0..-2.2 px`, `upperDropFrac ≈ 0.15–0.16 > 0.15`).
2. **`tests/faces.laugh-shapes.test.ts` (lines 179–182)** — Sal laugh peak:
   - Same `e.ratio` in `[0.536, 0.736]` bar on both eyes, both tiers — **TURNS RED** below `0.536` once `eyeSquint >= 0.35` + `cheekSquint >= 0.80` (or `eyeBlink >= 0.10`) is added.
   - `e.upperDropFrac <= 0.15` (line 182) — **TURNS RED** if `eyeBlink >= 0.15`.
3. **`tests/scene.sal.b2617-laugh-eye-opening.browser.test.ts` (lines 5–8)** — Sal `F1.03` f124 close:
   - Bar 2: `mid_h / eyeW` in `[16.0%, 26.0%]`. Because `eyeW` stays fixed at `34–37 px` (`dw = 0`), squeezing `mid_h` below `5.9 px` (VL) or `5.4 px` (VR) **TURNS RED** below `16.0%`. Under `eyeSquint 0.40 + cheekSquint 0.85` alone (`p ≈ 6.3–7.6 px`), `mid_h / eyeW ≈ 18.5–20.5%` stays inside `[16%, 26%]`, whereas adding `eyeBlink >= 0.15` risks crossing below `16.0%`.
4. **`tests/scene.sal.b2712-laugh-pupil-hidden.browser.test.ts` (lines 16–17, 143–145)** — Sal `F1.03` f124 close:
   - `hiddenPct <= 20.0%` per eye and `asym <= 15.0 pts`. Raising the lower lid by `+1.8..+2.4 px` (`eyeSquint 0.40 + cheekSquint +0.25`, `dlo = +1.4..+2.1 px`) pushes the lower lid into the bottom of the pupil (especially on VR where `dlo = +4.55 px/unit` on `eyeSquintLeft`), risking **TURNING RED** above `20.0%` hidden (and `eyeBlink >= 0.10` drops the upper lid straight into the top of the pupil, turning red immediately).
5. **`tests/faces.sal-laugh-eye-arch.test.ts` (lines 330–339)** — Sal `F1.03` close:
   - `archShare >= 0.65`, `sagOverWidth <= 0.05`, `brightCorePx >= minCore`. Increasing `cheekSquint` / `eyeSquint` lifts the lower lid center faster than corners on film (`dlo = +3.4..+4.6 px/unit`), which preserves or improves `archShare`, but narrowing the slit with `eyeBlink` risks dropping `brightCorePx` below `minCore`.
6. **`tests/faces.sal-laugh-iris.test.ts` (lines 60–84, currently `it.fails`)** — Sal `F1.03` & `D2.10` `5..7 px` band:
   - Currently `it.fails` because `F1.03` is too open (`~8.3–9.5 px`) and `D2.10` (`cheekSquint 1.0 + eyeSquint 0.39`) squeezes shut. Bringing `F1.03` down to `5..7 px` moves `F1.03` into that band (though `D2.10` stays out of band unless `D2.10` weights are also adjusted), and **directly conflicts** with `tests/faces.laugh-squeeze.test.ts` / `tests/faces.laugh-shapes.test.ts`'s `e.ratio >= 0.536` floor (`0.536 * 14.5 px = 7.77 px` on film!).
7. **`tests/head.sal-b2814-l75-lid-split.test.ts` (lines 120–125, 157–213)**:
   - Uses hardcoded weight objects (`F103_W`, `D210_W`), so changing runtime `F1.03` weights alone does NOT turn it, unless the head mesh/targets themselves are altered.
