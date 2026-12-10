# B5963 Bars — Sal Cigar Seat (`scratch/sal-head-cigar-seat`, off `ae31794f1`)

Ruled by `/root` in B5963 (1:20 PM MT, Dec 10). Written and pushed before any move, remake, or draw.

## Chosen `+Z` Node Moves (one number per tier, cigar length & width untouched)
- **film**: `+17.0 mm` along head `+Z` (within ruled `[15.1, 18.4] mm`; places `z_near` at `-0.75 D` behind lips' front plane, inside `[-0.97, -0.67] D`, beside copy `-0.82 D`).
- **rough**: `+17.8 mm` along head `+Z` (within ruled `[15.9, 19.5] mm`; places `z_near` at `-0.75 D` behind lips' front plane, inside `[-0.97, -0.67] D`, beside copy `-0.82 D`).

## Expected Reds on Base `ae31794f1` (before move & clench remake)
- Bar 1 (front shut share): film `1.019`, rough `1.048` (bar `[0.73, 0.83]`).
- Bar 1 (side near-end): film `-1.40 D`, rough `-1.45 D` (bar `[-0.97 D, -0.67 D]`).
- Bar 2 (lip over/under shaft at rest): film `0 / 0 mm`, rough `0 / 0 mm` (bar `>= 5.0 mm` thick, `>= 10.0 mm` along shaft).
- Bar 3 (seen skin triangles piercing exterior shaft at game rest `F1.03 f0`): film `194` seat / `191` front, rough `46` seat / `49` front (bar `0`).
- Pre-existing base reds (not counted against build per Bar 5, named explicitly): `tests/scene.sal.lip-rim.test.ts` film `3.19 mm > 3.0 mm` (`over3mm = 2`); `tests/scene.sal.lower-lip-step.browser.test.ts` (`drop8 = 12..13 px > 7.6..7.9 px`); `tests/head.sal-b4038-laugh-lower-row.test.ts`.

## Ruled Bars
1. **Bar 1 (Place)**:
   - Front share of mouth width (both tiers): shut (`F1.03 f0`) in `[0.73, 0.83]` (copy `0.778`); open laugh (`F1.03 f124`) in `[0.68, 0.78]` (copy `0.731`).
   - Side near-end vs lips' front plane (both tiers): `[-0.97 D, -0.67 D]` behind lips' front plane (copy `-0.82 D`). Far end vs copy `+2.54 D` printed as number, no bar.
2. **Bar 2 (Lips at game rest `F1.03 f0`, both tiers)**:
   - Upper lip over shaft: `>= 5.0 mm` thick vertically and `>= 10.0 mm` along shaft (copy `9.5–10.3 mm` over `~19.8 mm`).
   - Lower lip under shaft: `>= 5.0 mm` thick vertically and `>= 10.0 mm` along shaft (copy `9.5–11.9 mm` over `~17.8 mm`).
3. **Bar 3 (Clearance as seen, both tiers, from player's eye at seat and straight-on front eye)**:
   - Game rest (`F1.03 f0`): `0` seen skin triangles piercing exterior of shaft, both eyes, both tiers.
   - Smile (`D2.10 f9`), laugh (`F1.03 f124`), widest speech (`viseme_aa = 1`), and `jawOpen = 1` (all with `sal_cigarClench = 1`): `<= ae31794f1` base count (aim `0`, bar is base: film seat `109 / 116 / 34 / 117`, front `112 / 121 / 34 / 117`; rough seat `11 / 20 / 29 / 9`, front `10 / 15 / 28 / 10`).
   - `tests/scene.sal.laugh-flap.browser.test.ts`: `flapPx = 0` on both tiers.
4. **Bar 4 (Nothing else moves, both tiers)**:
   - Raw rest (`sal_cigarClench = 0`): head `hpos0` byte-for-byte identical to `ae31794f1`; `0 px` diff with cigar hidden; with cigar shown, `0 px` outside union of old and new cigar silhouettes.
   - Game rest (`F1.03 f0`): `0 px` diff outside union of mouth/cigar box (`close: x=[240,330], y=[235,330]`; `seat: x=[240,300], y=[200,260]`) and old/new cigar silhouettes.
   - `0` new points, `0` new tris; `sal-head.film.glb <= 9,500,000 B`, `sal-head.rough.glb <= 3,397,200 B`; 7 protected rough vertices and `_PART 1..5` untouched; every morph target other than `sal_cigarClench` byte-for-byte identical to `ae31794f1`; max neighbour travel step in lower-lip/cigar zone `<= ae31794f1`.
5. **Bar 5 (No lip regressions)**:
   - No lip row green on `ae31794f1` turns red; pre-existing base reds stay named.

## B5969 (4) — Hand-Grab Aim Vector (`cigarRootOwn` in `src/scenes/sal/built/headsteps.json`, sum only — file untouched)
- `sal_head_mount` sits under bone `head` with identity rotation and uniform scale `1.55` on both tiers (`sal-body.{rough,film}.glb`).
- Moving the cigar node by `+dZ` in head-local coordinates shifts `cigarRootOwn` (head-bone axes, metres) by `[0, 0, +1.55 * dZ]`:
  - **film** (`dZ = +0.0170 m`): delta = **`[0, 0, +0.02635] m`** (`+26.35 mm` in `+Z`), moving `cigarRootOwn` from `[0.0154, 0.1414, 0.2228]` to **`[0.0154, 0.1414, 0.2492]`**.
  - **rough** (`dZ = +0.0178 m`): delta = **`[0, 0, +0.02759] m`** (`+27.59 mm` in `+Z`), moving `cigarRootOwn` from `[0.0154, 0.1414, 0.2228]` to **`[0.0154, 0.1414, 0.2504]`**.
- Expected `tests/scene.sal.mouth-drawn.test.ts` (B3051, bar `<= 10.0 mm`) value with `headsteps.json` updated to the film vector `[0.0154, 0.1414, 0.2492]` (as a sum, not a run):
  - **film**: returns to the `ae31794f1` base value (**`<= 1.0 mm`** at rest and turned to Vince/Donnie, `< 10.0 mm`).
  - **rough**: residual tier delta is `1.55 * (0.0178 - 0.0170) = +0.00124 m` (`+1.24 mm` in `+Z`), so `base + 1.24 mm` (**`<= ~2.2 mm`**, `< 10.0 mm`).

## B5971 (6) — Draft Bars for a Second Scratch Build (DRAFT ONLY until `/root` rules; no build)
1. **Laugh-flap row (`tests/scene.sal.laugh-flap.browser.test.ts`, `SAL_LAUGH` pose, `sal_cigarClench = 0`)**: `flapPx = 0` on both tiers (`rough` and `film`).
2. **Laugh frame (`F1.03 f124`, `sal_cigarClench = 1.0`)**: `flapPx = 0` on both tiers (`rough` and `film`).
3. **Crest row (`tests/head.sal-b4149-lower-lip-crest-fall.test.ts`)**: expected red written by number before any build, and no worse than `657d3674f` on either tier (`film: fall <= 13.15 mm, dip <= 13.42 mm`; `rough: fall <= 7.23 mm, dip <= 10.17 mm`; note approved copy `R4 F1` top-right reads `0.26 D ± 0.06 D = 7.13 ± 1.64 mm` film / `7.12 ± 1.64 mm` rough).
4. **All bars met by `657d3674f` met again without easing**:
   - Bar 1 (side `nearBehind in [0.67, 0.97] D`; front shut `in [0.73, 0.83]`, open `in [0.68, 0.78]`; cigar length & width untouched).
   - Bar 2 (upper & lower lip over/under shaft at rest `>= 5.0 mm` thick x `>= 10.0 mm` along shaft, both tiers).
   - Bar 3 (`0` seen skin triangles piercing exterior shaft at rest on both eyes & tiers; smile/laugh/viseme_aa/jawOpen `<= ae31794f1` base counts).
   - Bar 4 (byte-for-byte `hpos0`, `0` new points/tris, file size limits `<= 9,500,000 B` film / `<= 3,397,200 B` rough, 7 protected rough verts & `_PART 1..5` untouched, `0` non-cigar rest diff pixels outside mouth box, neighbour step `<= ae31794f1`).
5. **No further green row turns red**: every row green on `ae31794f1` (other than the explicitly named expected reds `B4149` and `B3051 mouth-drawn` awaiting `headsteps.json`) remains green.

