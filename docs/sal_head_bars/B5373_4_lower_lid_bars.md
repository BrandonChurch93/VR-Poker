# B5373 (4): Sal Rest Lower-Lid Bars (Words Only — No Build)

Base commit: `ae31794f14dc9ca3af690bf6de77c69cc63070b9` (placed `sal-head.film.glb` `5,451,236 B`, `sal-head.rough.glb` `3,397,200 B`).
Reference copy (read from `/tmp/sal_r4_f1_copy.png`, copy of `references/approved/VR Poker - R4 F1 - 2400x1792.png`, TL Neutral, near cut `760 x 570 px` at `dx=220, dy=80` resized Pillow Lanczos to `480 x 360 px`; TR Laugh same cut):
- Copy rest `lower rim under chord / E` (from `m2_m459.txt` Row 1/3/9): `0.144` (viewer-left eye) and `0.134` (viewer-right eye).
- Copy rest `iris under lower lid`: `0.000` (lower rim touches or sits just below the iris bottom without cutting into the iris).
- Copy rest opening `H/W` (B5291 widths, `480 x 360`, `dart=0`): `0.28–0.29`.
- Base `ae31794f` rest `lower rim under chord / E`: film `0.245` (viewer-left) / `0.224` (viewer-right); rough `0.240` / `0.240` (`0.090–0.106 E` deeper than the copy).
- Base `ae31794f` rest `H/W` (B5291 widths, `dart=0`): film `R 0.345 / L 0.373`; rough `R 0.373 / L 0.396`.
- Base `ae31794f` rest 3D lower-lid peak `y - eyeball_center_y`: film `L -5.97 mm / R -6.00 mm`; rough `L -5.93 mm / R -5.92 mm` (while upper-lid clearance `gapL = +3.07 mm, gapR = +3.07 mm` on film).

## Bars for ONE Future Lower-Lid Trial (Awaits Lead's Word)

1. **Rest lower-rim sag under corner-to-corner chord (`lower rim under chord / E`, `480 x 360`, `F1.03` tick 0, `dart=0`)**:
   - Bring both eyes on both tiers (`film` and `rough`) into `[0.125, 0.165]` (copy `0.144` viewer-left, `0.134` viewer-right; base `0.224–0.245`), lifting the rest lower-lid margin by `~1.6–2.2 mm` in 3D head space with smooth feathering into the lower-lid roll (`y` in `[-18, -11] mm`) and `0.000 mm` move at inner/outer canthi.
2. **Rest eye opening `H/W` (`480 x 360`, `F1.03` tick 0, `dart=0`, B5291 widths)**:
   - Narrow rest `H/W` on both eyes and both tiers toward the copy's `0.28–0.29` (target `[0.275, 0.300]`, `|L - R| <= 0.025`), achieved strictly by raising the lower lid while holding the upper lid untouched (`0.000000 mm` displacement above each eye's corner-to-corner midline).
3. **Rest iris clearance at lower rim (`F1.03` tick 0, `dart=0`)**:
   - `iris under lower lid <= 0.05` (copy `0.000`): the lifted lower rim must sit at the foot of the iris without cutting a flat horizontal shelf across the iris at rest.
4. **Laugh lower-lid compensation (`F1.03` tick 70, `dart=0`)**:
   - Compensate `cheekSquintLeft/Right` and `eyeSquintLeft/Right` lower-lid lift deltas by `-delta_rest_lower` on the lifted vertices so laugh (`tick 70`) does not push the lower lid higher over the iris than `ae31794f` (`iris under lower lid` stays `<= base`, `lower rim under chord / E` stays within `+-0.02` of base, `faces.sal-laugh-iris` passes).
5. **Upper-lid & clearance preservation (zero regression)**:
   - `0.000000 mm` change to upper-lid vertices, `eyeBlinkLeft/Right` upper-lid targets, and `eyeball_L/R`.
   - `B1830` film clearance holds `gapL >= 3.00 mm` (`3.07 mm`) and `|gapL - gapR| <= 0.15 mm` (`0.00 mm`).
   - `head.sal-b2936-roll-and-blots.test.ts` (all 8 rows, including 84 rest-position pins), `head.sal-b2965-rough-roll-and-lid.test.ts` (all 3 rows, including 9 rest-position pins), `b2960` (under-eye roll), `b2953`, `b2814`, `faces.lid-rule`, `whole-blink` (`0/240` front eyeball verts at `blink=1`), `blink-tail-squeeze`, `b2960c`, `b2889a`, `lip-seam-parity`, and `laugh-look` all pass 100% with zero test edits and zero pins moved.
6. **Under-eye roll & shelf guard (`b2936` Row 1 & `b2965` Row 1)**:
   - Smooth normals on the lifted lower lid and upper roll (`rough jumpP90 <= 0.45`, `jumpMax <= 1.00`), no new sharp shelf step under the eye (`b2936` roll `nyDrop >= 0.18`, `topLum >= 130`, `shadeDrop in [8, 26]`), and no eyeball poke-through on rest, blink, look-down, or laugh.
7. **Scope, textures, protected geometry, and budgets**:
   - Head files alone (`sal-head.film.glb`, `sal-head.rough.glb`); `_PART 1..5` displacement `= 0.000000 mm`; protected rough vertices `{3778, 3779, 3799, 3806, 3760, 3891, 3734}` displacement `= 0.000000 mm`; `0` texels changed; `0` draws added; `sal-head.film.glb <= 9,500,000 B`, `sal-head.rough.glb <= 3,397,200 B`.
   - Off-region rendered pixel diff (`480 x 360`, `> 8` in R, G, or B): `0 px` outside the lower-eye / under-eye band and `0 px` off-head across all 8 shots.
8. **Blind sheet gate**:
   - One balanced 4-A/4-B + null blind sheet (`480 x 360` native, Pillow Lanczos copy cuts) to `/root/sheet_clerk` (key to `/root` alone), requiring two readers' answers and the lead's explicit word before anything is carried or placed.
