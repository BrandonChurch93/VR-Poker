# B6291 (4): Film Socket Albedo Trial 2 Result

Date: Fri Dec 11 2026 (MT)
Branch: `scratch/sal-sockets-b1900-paper`
Plain before/after picture: `notes/b6291_sal_sockets_trial2_before_after.png` (`297,710 B`, `968x784`, drawn size 1:1 + 4x nearest)
Trial 2 GLB (kept in `/dev/shm` ONLY, NOT committed): `/dev/shm/brandon_sal/b6291/sal-head.film.glb` (`5,650,732 B <= 9,500,000 B`, lossless `image/png`, `fh_max_rgb_diff = 0`, sha256 `8fee6bc39bc76e9cd12e3248dfbcaa76ad6ec1390d53bfb38708040147791e5a`). `rough` untouched (base `0743e0b4e` already reads `dh = 0.49 / 1.15 deg` on `skin_L35`). `/dev/shm/brandon_sal/b6269/` untouched.

## 1. Measured Numbers (`film` Base `0743e0b4e` vs Trial 2 `8fee6bc3`)

| Run | Mode | Kept px `(L, R)` | `base L` `(L, R)` | `lifted L` `(L, R)` | `d` `(L, R)` | `sd` `(L, R)` | `dh` `(L, R)` deg |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Base `0743e0b4e` | `whole` | `(2380, 2380)` | `(23.18, 32.10)` | `(25.78, 35.58)` | `(+2.60, +3.48)` | `(18.62, 21.18)` | `(7.64, 3.85)` |
| Base `0743e0b4e` | **`skin_L35`** | `(474, 945)` | `(54.33, 54.63)` | `(59.65, 60.06)` | `(+5.32, +5.44)` | `(7.11, 6.50)` | `(3.08, 3.34)` |
| Base `0743e0b4e` | `bot_half` | `(1190, 1190)` | `(31.29, 43.49)` | `(34.81, 47.99)` | `(+3.52, +4.51)` | `(21.69, 20.30)` | `(3.74, 0.60)` |
| Trial 2 `8fee6bc3` | `whole` | `(2380, 2380)` | `(23.11, 32.04)` | `(25.70, 35.50)` | `(+2.59, +3.47)` | `(18.65, 21.21)` | `(8.87, 5.30)` |
| Trial 2 `8fee6bc3` | **`skin_L35`** | `(474, 945)` | `(54.29, 54.59)` | `(59.61, 60.02)` | **`(+5.32, +5.43)`** | `(7.14, 6.52)` | **`(1.42, 1.46)`** |
| Trial 2 `8fee6bc3` | `bot_half` | `(1190, 1190)` | `(31.23, 43.43)` | `(34.74, 47.93)` | `(+3.51, +4.50)` | `(21.73, 20.32)` | `(5.12, 1.10)` |

Cheek reference (`whole`, `5,850 px`): `L = 50.76`, `hue = 43.80 deg`.

## 2. What the Picture Shows
- In `notes/b6291_sal_sockets_trial2_before_after.png`, there is no yellow-ochre patch; both at drawn size 1:1 and at 4x nearest, the lower brow-to-lid skin band shows a subtle shift toward the warmer/rosier hue of Sal's cheek with virtually unchanged luminance (`<= 0.04 L*`).
- On `skin_L35`, `sd(L)` is `(7.14, 6.52)` (vs `>= 12.0` on the whole-box row) because removing the dark brow hair removes the hair-to-skin luminance contrast that drove `sd(L)` above `12.0`.
