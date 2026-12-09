# B5243 (2) — Donnie Eye Whites Balanced Refit Bars

Status: BARS PUSHED FIRST (no build yet). ONE trial to follow.
Base: `b8802e5d0a104063ec30605b29b1f86af05ce748` (`agent/whole-game-upper-unread-2`).

## Bars (a)–(g)

- **(a) Both whites move alike**: `|L_medLum / R_medLum - 1.0| <= 0.03` on the close view (base `405266ee`: L 191.7, R 188.9, `L/R = 1.015`).
- **(b) Ceiling clear of lower-lid rim**: neither white exceeds `201` median Lum (F3 copy top-left rest face: L 201.4, R 181.0, mean 191.2).
- **(c) Warmth held**: each white's `R/B` stays within `0.03` of the base (base: L 1.316, R 1.328).
- **(d) Locality**: `0 px` changed outside Donnie's eye boxes.
- **(e) Lamp-out**: `0 px` changed at `?lamp=0`.
- **(f) Existing test read honestly**: `tests/world.donnie.eyewhite.test.ts` is run on both tiers (`rough` and `film`) with its bars untouched and reported verbatim. If two whites alike cannot turn it green (note F3's own whites stand `201.4` vs `181.0`, and `world.donnie.eyewhite` requires `L_mid - R_mid >= 10` at 13.3 deg), stop there and send `/root` the numbers for a ruling before any sheet.
- **(g) Blind sheet (only if (a)–(f) pass)**: ONE sheet by lot through `/root/sheet_clerk` under B5209's rule, with a lamp-out row and one row twice; carried only on both readers.
