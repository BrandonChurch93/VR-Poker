# B5588 Sal Sockets Read, By-Parts Sum, and Scratch Trial Bars

Base: `b581e6db7d37679ff6d6a1959c96f95dabb93501` (`origin/agent/whole-game-upper-unread-2`).
All bars in `tests/world.sal.sockets.test.ts` stay unchanged (`lift` in `3.0..9.0`, `sd(L) >= 12.0`, `|dh| <= 2.0 deg`, `SAL_BROW_BAND_STRENGTH = 0.36`).

## By-Parts Decomposition (MEASURED on Sal close-up 640x640, `still("eyes")`)

Layers measured on both `rough` and `film`:
- **Head's own paint** (`evenPaint`: unlit white ambient, `mengrade=0`, `uSalBrowBandStrength=0.00`).
- **Lamp + room fills** (`gradeOff, s00` minus `evenPaint`: warm overhead lamp + felt bounce + rough rim, `mengrade=0`, `browBand=0`).
- **Skin grade** (`gradeOn, s36` minus `gradeOff, s36`: `MEN_SKIN_GRADE.sal.grade = [1.56, 1.82, 1.72]`).
- **Brow-band fill** (`gradeOn, s36` minus `gradeOn, s00` for hue; `s36 - s24` for lift: untinted `salBrowSnippet` `uHeadFeltLamp * uSalBrowBandStrength * sbMask`).

### Row 1: Film left socket lift (`+2.60` measured on base, `+2.62` in test label vs bar `3.0..9.0`)
- **Head's own paint**: `film sockL` albedo is `L=32.57`, RGB `(118.6, 59.6, 63.0)` (vs `film sockR L=38.30`, `-5.73 L*` darker, and `rough sockL L=33.30`); linear `sbL ~ 0.072`.
- **Lamp + room fills**: puts `film sockL` deeper in shadow at `s00` (`L=16.58` vs `sockR L=22.63`).
- **Skin grade**: adds `+0.01 L*` to the `0.24 -> 0.36` lift (`gradeOff` `+2.59` vs `gradeOn` `+2.60`).
- **Brow-band fill**: supplies essentially the entire `+2.60 L*` lift (`s24=23.18 -> s36=25.78`), but `sbWarm = smoothstep(0.03, 0.09, r - b) * smoothstep(0.06, 0.14, sbL)` chokes `film sockL`'s darker `sbL ~ 0.072` paint more than `film sockR` (`+3.48`) or `rough sockL` (`+3.16`).
- **Single-cause knob**: lower `sbWarm`'s luma gate in `salBrowSnippet` (`smoothstep(0.06, 0.14, sbL)` -> `smoothstep(0.02, 0.08, sbL)`), keeping `SAL_BROW_BAND_STRENGTH = 0.36`.
- **What else it moves**: ONLY pixels inside Sal's brow-to-lid band (`sbMask > 0`, `y in [183, 317]` on 640x640, `43,688 px` rough / `43,904 px` film total where `sbL < 0.14`). Moves `0 px` on Sal's cheek (`[160, 340, 250, 405]`), `0 px` on Vince, `0 px` on Donnie. In rows: raises `rough`/`film` socket lifts (keeping all 4 well inside `3.0..9.0`) and `sd(L)` (`>= 12.0`); does not move `world.sal.browband.test.ts` or `world.skin.grade.test.ts`.

### Rows 2–5: Socket hue vs cheek (`<= 2.0 deg`)
Measured on base (`gradeOn, s36` vs cheek `43.68 deg` rough / `43.81 deg` film; historical `0ae59098` labels in parentheses):
- **Rough left (`6.51 deg`; label `6.18 deg`)**: paint `+8.10 deg` (`25.67` vs `33.77`), lamp+fills `-2.46 deg` (to `5.64`), skin grade `+3.14 deg` (cheek `+3.99`, sockL `+0.85`), untinted brow fill `-2.29 deg` (final `6.51 deg`).
- **Rough right (`5.07 deg`; label `4.87 deg`)**: paint `+6.93 deg` (`26.84` vs `33.77`), lamp+fills `-2.73 deg` (to `4.20`), skin grade `+2.94 deg` (cheek `+3.99`, sockR `+1.05`), untinted brow fill `-2.14 deg` (final `5.07 deg`).
- **Film left (`7.64 deg`; label `6.99 deg`)**: paint `+13.22 deg` (`20.30` vs `33.52`, `B > G` in texture!), lamp+fills `-5.95 deg` (to `7.27`), skin grade `+2.51 deg` (cheek `+3.94`, sockL `+1.43`), untinted brow fill `-2.04 deg` (final `7.64 deg`).
- **Film right (`3.85 deg`; label `4.51 deg`)**: paint `+9.83 deg` (`23.69` vs `33.52`), lamp+fills `-5.19 deg` (to `4.64`), skin grade `+1.28 deg` (cheek `+3.94`, sockR `+2.66`), untinted brow fill `-2.28 deg` (final `3.85 deg`).
- **One knob that would move all 4 under `2.0 deg`**: adding an RGB tint `SAL_BROW_BAND_TINT` (e.g. `[1.55, 0.95, 0.35]`, matching Vince/Donnie's brow-band tint pattern) to `salBrowSnippet`.
- **What else it moves**: all `43,688 px` (rough) / `43,904 px` (film) in Sal's brow-to-lid band (`0 px` on cheek, Vince, Donnie), and raises all 4 socket lifts by `+0.5..+0.7 L*`; however, because the 4 hue rows have multi-part causes (rosy-blue painted socket albedo + skin-grade cheek bias + `3.55 deg` L/R spread on film), pushing all 4 under `2.0 deg` with one uniform tint pushes `film sockR` above cheek hue (`~45.5` vs `43.8 deg`), so hue rows stay `it.fails` and are NOT changed in this single-cause trial.

## Single-Cause Scratch Trial Bar
- Active bar flipped from `it.fails` to `it` (bar unchanged `3.0..9.0`) in `tests/world.sal.sockets.test.ts` for `film` left socket lift.
- Seen RED first on base (`b581e6db7`), then tested on scratch with the single `sbWarm` luma-gate knob.
- Trial 1 (`d54ff32bb`, `(0.02, 0.08)`): `film` lift `(+4.15, +4.50)`, `sd(L)` `(15.26, 17.82)`; `rough` lift `(+4.35, +4.55)`, `sd(L)` `(12.02, 11.99)` — MISS by name on `rough sockR sd(L)` (`11.989 < 12.0`).

## B5607 Middle-Gate Trial Bars (`(0.04, 0.11)`, `SAL_BROW_BAND_STRENGTH = 0.36`)
- Forecast: `film sockL` lift ~ `+3.35`, `rough sockR sd(L)` ~ `13.4`.
- Bars (all must pass; if any misses, stop with no third gate):
  1. All four lifts inside `3.0..9.0` (`rough L/R`, `film L/R`).
  2. All four `sd(L) >= 12.0` (`rough L/R`, `film L/R`).
  3. No row of `tests/world.sal.sockets.test.ts` that passes on `be325f7e` goes red.
  4. The four hue rows stay `it.fails` and untouched.
  5. `0 px` differ outside Sal's brow-to-lid band on his cheek, on Vince, and on Donnie, both tiers.
  6. `npx tsc --noEmit` exits 0.
