# B5248 (2) — Donnie Eye Whites Bars (Copy Side-Drop Kept)

Status: BARS PUSHED AS WORDS (no build yet). ONE trial to follow on `/root`'s word.
Base: `b8802e5d0a104063ec30605b29b1f86af05ce748` (`agent/whole-game-upper-unread-2`).

## Base Read Today (`tests/world.donnie.eyewhite.test.ts`, MEASURED)

- Rough 13.3 deg: `L_white = 158.7 < L_lid = 170.1` (FAIL), `R_white = 151.7 >= R_lid = 110.8`, `L_upper = 144.9`, `L_mid = 186.1` (`drop = 41.3`), `R_upper = 121.3`, `R_mid = 183.2` (`drop = 61.8`), `sideDrop (L_mid - R_mid) = 2.9 < 10` (FAIL).
- Rough 26.3 deg: `L_white = 173.0 >= L_lid = 160.4`, `R_white = 150.6 >= R_lid = 119.0`.
- Film 13.3 deg: `L_white = 157.9 >= L_lid = 153.4`, `R_white = 151.8 >= R_lid = 137.4`, `L_upper = 150.2`, `L_mid = 183.1` (`drop = 32.9`), `R_upper = 123.6`, `R_mid = 184.2` (`drop = 60.6`), `sideDrop (L_mid - R_mid) = -1.1 < 10` (FAIL).
- Film 26.3 deg: `L_white = 172.7 >= L_lid = 149.1`, `R_white = 153.0 >= R_lid = 140.2`.

## Rough Left-Lid Breakdown (`170.11` vs Film `153.4`, `+16.7` Lum, MEASURED)

- `world.light.man-top-donnie` off: `111.75` (`-58.36` Lum; `castShadow: false` on rough vs `true` on film, and `head.castShadow: false` on rough vs `true` on film).
- `world.light.lamp-bounce` off: `146.69` (`-23.41` Lum).
- `world.light.fill` off: `166.73` (`-3.38` Lum).
- `donnieWrap` off (`?donniewrap=0`): `167.44` (`-2.67` Lum).
- `MEN_SKIN_GRADE` off (`?mengrade=0`): `120.55` (`-49.56` Lum; identical `[1.92, 2.48, 2.28]` on both tiers).
- `lamp`, `lamp-wide`, `man-fill-donnie`, `neon`, `?headfelt=0`: `0.00` Lum each.
- Cause: all light intensities and skin-grade constants match across tiers; rough `L_lid` sits `+16.7` over film because `world.light.man-top-donnie` (`+58.36` Lum) hits Donnie's rough head unshadowed (`castShadow: false` on rough vs `true` on film).

## Bars for ONE Trial

- **(a) Copy's side drop**: `L_mid - R_mid >= 10` at 13.3 deg on both tiers (matching F3's 201.4 vs 181.0 and `tests/world.donnie.eyewhite.test.ts` line 227; test untouched).
- **(b) Whites >= lower lids**: `L_white >= L_lid` and `R_white >= R_lid` at 13.3 deg and 26.3 deg on both `rough` and `film` (`tests/world.donnie.eyewhite.test.ts` 2/2 GREEN).
- **(c) Ceiling clear of lower-lid rim**: neither white exceeds `201` median Lum on the close view.
- **(d) Warmth held**: each white's `R/B` stays within `0.03` of the base (`L 1.316`, `R 1.328`).
- **(e) Locality**: `0 px` changed outside Donnie's eye boxes.
- **(f) Lamp-out**: `0 px` changed at `?lamp=0`.
- **(g) Blind sheet**: ONE sheet by lot through `/root/sheet_clerk` under B5209's rule, with a lamp-out row and one row twice; carried only on both readers.
