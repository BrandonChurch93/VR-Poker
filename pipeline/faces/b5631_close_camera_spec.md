# B5631 (2) Close-Camera Spec for Copy-Compared Sheet Cells (Words Only — No Draw)

Status: words-only specification per B5631 (2) and B5642 (3). No sheet is drawn and no drawer code is changed by this commit.
Every claim below is labeled `MEASURED`, `STATED`, or `UNKNOWN`.

## 1. Why 0.44 m / 42 deg Distorts a Level Mouth Line

- In `pipeline/faces/render_b5533_vince_rest_sheet.mjs` (`1fdfc8767`, MEASURED), the close front cell placed the camera at `D = 0.44 m` along the head's forward axis (`hz`), aimed `1 cm` below the eyeball midpoint (`tgt = mid - 0.01 * hy`), with vertical `FOV = 42 deg`. That distance was chosen solely to sit in front of the table lamp / barber pole while preserving full head + crown + collar framing (`H = 2 * 0.44 * tan(21 deg) = 0.3378 m`, MEASURED).
- On Vince's placed film head (`scratch/vince_head_second-tools @ a72bc0167`, `line_points.print.txt`, MEASURED by `/root/vince_head_second`), the resting lip line is level in 3D (`y = -107.9 mm` at `-x`, `-107.8 mm` middle, `-107.6 mm` at `+x`; orthographic corner height above middle = `-0.0010` / `+0.0022` of width).
- Because the mouth line lies `dy = 95.8 mm` below the camera aim and its corners sit `dz = 31.1–33.5 mm` behind its middle, a perspective camera at `D = 0.44 m` projects the farther corners closer to the optical axis than the nearer middle, raising them by `+0.0898` (`-x`) and `+0.0995` (`+x`) of drawn mouth width (MEASURED). A genuinely level mouth reads as smiling corners.

## 2. Specified Distance, Angle, and Aim for Close Cells Read Against Approved Copies

For any close front cell whose facial proportions or horizontal-line curvature are read side-by-side against an approved copy:

- **Camera distance**: `D = 2.00 m` along the head's forward axis (`hz`) from `tgt` (or `D = 2.50 m` where room/clip allows).
  - At `D = 2.00 m` aimed `1 cm` below eyes (`line_points.print.txt`, MEASURED), perspective rise on Vince's level film mouth drops from `+0.0898 / +0.0995` down to `+0.0168 / +0.0214` of drawn width (~4.7x reduction).
- **Vertical FOV (angle)**: match the `0.3378 m` full-head + crown + collar vertical framing height at `D`:
  - `FOV = 2 * atan(0.3378 / (2 * D))`:
    - At `D = 2.00 m`: **`FOV = 9.65 deg`** (round to **`9.7 deg`**).
    - At `D = 2.50 m`: **`FOV = 7.73 deg`** (round to **`7.7 deg`**).
    - At `D = 4.00 m`: **`FOV = 4.84 deg`** (round to **`4.8 deg`**; corner rise `+0.0077 / +0.0117`, MEASURED).
- **Vertical aim point (`tgt`)**: aim at the **mid-face** (`tgt = mid - 0.05 * hy`, ~5 cm below the eye midpoint, halfway between eyes and mouth) rather than `1 cm` below the eyes.
  - Cutting `dy` from `95.8 mm` to `~48 mm` halves the remaining perspective bend on the mouth line again (to `~ +0.008 / +0.010` of width at `D = 2.00 m`, i.e., within ~2 px on a 220 px mouth — visually level) while keeping brow-line bend equally small (`~ -0.008` in the opposite direction).
- **Clearing foreground table props without moving the camera closer**:
  - Do **not** pull `D` inside `2.00 m` to dodge the table lamp or barber pole. Instead, set the close-cell camera's near clipping plane to `near = D - 0.35` (e.g., `near = 1.65 m` when `D = 2.00 m`), which clips foreground props between the camera and the head without moving the head, lights, or seat camera (STATED; to be verified when a drawer is authorized).
- **Seat-view cells**: remain at the player's actual `seatEye = [0, 1.25, 0.898]` (`D ~ 1.5–1.8 m`) with `FOV = 24–25 deg` (full bust) or `13.3 deg` (close seat crop, as in `render_b5539_sal_cigar_sheet.mjs`, MEASURED). Seat views are already far enough that perspective distortion matches what the player sees in-game.

## 3. How to Reckon an Approved Copy's UNKNOWN Camera Distance from the Copy

The camera distance `D_copy` of an approved concept/portrait copy is **UNKNOWN** unless recorded by its artist. Before comparing curved or depth-separated shapes against a copy, estimate `D_copy` from the copy itself using two complementary methods:

1. **3D-to-2D landmark fit (PnP / focal sweep against the placed film mesh)**:
   - Pick 6+ rigid landmarks with strong depth separation (`dz` along `hz`): nose tip, philtrum/lip centre, mouth corners (`dz ~ 32 mm` behind lip centre), outer eye corners, brow ridge, chin, and ear tragus (`dz ~ 90–110 mm` behind nose tip).
   - Project the placed film head's 3D points across candidate distances `D` in `[0.4, 0.6, 1.0, 1.5, 2.0, 3.0, 5.0, Inf]` m (solving pose `yaw, pitch, roll` and scale for each `D`) and pick the `D` that minimizes normalized landmark reprojection error.
   - Because `z_front / z_back` magnification scales as `(D + z_back) / (D + z_front)`, the simultaneous fit of front-plane widths (nose width, philtrum, lip centre) vs deep-plane widths (ear span, outer jaw, outer eye corners) constrains `D_copy` directly.
2. **Direct 2D geometric sanity checks from the copy**:
   - **Ear-span / eye-span (`Ear/E`) and mouth-width / eye-span (`M/E`) ratios**: compared against orthographic mesh ratios. Wide-angle (`D <= 0.6 m`) enlarges foreground features (nose, central lips) and shrinks ears/outer jaw/outer mouth corners; studio-portrait / turnaround copies (`D >= 2.0 m`) show fuller ears and closer-to-orthographic `M/E` and `Ear/E`.
   - **Curvature of known-level horizontal features**: if a level resting mouth or collar curves upward at its ends by `h_frac` of its width while sitting `dy` below the eye line with corner pullback `dz`, then approximately `D_copy ~ sqrt(dy * dz / (h_frac * width))` (valid when `D_copy >> dz`, STATED). A flat mouth line (`h_frac < 0.02`) on a front-on portrait implies `D_copy >= 2.0 m` (or an eye-level/mid-face camera axis).
   - **Confidence rule**: if the fitted `D_copy` is `>= 2.0 m` (typical for approved front turnarounds/portraits) or cannot be narrowed tighter than `[1.5 m, Inf]`, use the default close-cell spec (`D = 2.00 m, FOV = 9.7 deg, mid-face aim`). Only match a closer `D` if the copy's PnP fit proves a wide-angle perspective (`D_copy < 1.2 m`).

## 4. Standing Finds from Earlier Sheets Measured Against a Copy at 0.44 m

### Sheets confirmed drawn at `D = 0.44 m, FOV = 42 deg` (MEASURED from `render_b5533_vince_rest_sheet.mjs` @ `1fdfc8767`):
1. **`m482` (`sheets/b5533_vince_rest_sheet.png`, commit `64cdfbabb`)** — Vince rest close cells (rows 2, 4, 5, 6).
2. **`m491` (`sheets/b5569_vince_mouth_sheet.png`, commit `7dcfa5137`)** — Vince mouth trial close cells (used the same `render_b5533_vince_rest_sheet.mjs` `0.44 m / 42 deg` close camera).

### Standing finds from those `0.44 m / 42 deg` sheets that are shapes measured against an approved copy:
- **Vince resting mouth corners higher than the line's middle** (B5619 (1), confirmed as a `0.44 m / 42 deg` perspective artifact by `/root/vince_head_second` and B5631 (1); MEASURED `+0.0898 / +0.0995` at `0.44 m` vs `-0.0010 / +0.0022` orthographic). Stays open as the close camera's find until redrawn at `D >= 2.00 m`.
- **`M/E` (mouth-width to eye-span ratio) and other front-vs-recessed width ratios** read on `0.44 m / 42 deg` close cells against a copy: because the mouth corners lie `~32 mm` behind the lip centre and the outer eye corners/temples sit at different depths than the eyeballs/nose, a `0.44 m` camera biases `M/E`, nose-to-face width, and cheek/jaw/ear width relative to a studio-portrait/orthographic copy (STATED; exact delta on Vince's `M/E` at `0.44 m` vs `2.00 m` is UNKNOWN until measured).
- **Vince toothpick apparent slope and length in close cells** (`39.1 / 39.0 deg` vs `32.0 deg` copy, B5619 (1)): because the stick projects forward from the mouth toward the camera, `0.44 m / 42 deg` foreshortening exaggerates its projected length and pitch angle relative to `D >= 2.00 m` (STATED; whether it still exceeds `32.0 deg` at `D = 2.00 m` is UNKNOWN until redrawn).
- **Not a `0.44 m` perspective artifact**: Vince's **brow colour** (black with red tint vs grey, B5619 (1)) and **mouth shut vs open / tooth visibility** (resolved on `66f0d0185`, B5619 (1)) are colour/occlusion reads, not `0.44 m` shape distortions.

### Earlier sheets NOT drawn at `0.44 m / 42 deg` (for clarity):
- **`m480` / Sal cigar sheets** (`render_b5361_sal_cigar_sheet.mjs`, `render_b5539_sal_cigar_sheet.mjs`, MEASURED): drawn from `seatEye = [0, 1.25, 0.898]` (`D ~ 1.5–1.8 m`) at `FOV = 13.3 deg` (close) and `24–26 deg` (seat). Not affected by `0.44 m / 42 deg`.
- **`f103_eye_check_b5427.png`** (`b12fb4b16`, MEASURED): drawn at `FOV = 34 deg` from seat. Not `0.44 m / 42 deg`.
- **Earlier standing-find sheets (`vince_standing_find_b5157`, `donnie_standing_find_b5157`, `sal_standing_find_b5239`)**: drawer scripts are not on `865287750`; their exact close-cell camera distance is **UNKNOWN** from this tree (any `M/E` or corner-height find from those sheets should be re-verified under the `D = 2.00 m / FOV = 9.7 deg` spec if its drawer used `D < 1.2 m`).
