# B6291 (3)–(4): Skin-Only Readback & Trial 2 Forecast

Date: Fri Dec 11 2026 (MT)
Branch: `scratch/sal-sockets-b1900-paper`

## 1. B6291 (3) Read-Only Print (Base `0743e0b4e` vs Trial 1)
Exact `tests/world.sal.sockets.test.ts` math (`strength = 0.24` base, `0.36` lifted), `sockL [155, 210, 240, 238]` (`2,380 px`), `sockR [390, 210, 475, 238]` (`2,380 px`), vs `cheek [160, 340, 250, 405]` (`5,850 px`).

Primary rule (`skin_L35`): pixels with `L* >= 35.0` on the `0.24` still (same pixel mask applied to `0.24` and `0.36`).
Secondary rule (`bot_half`): bottom 14 of 28 rows (`y in [224, 238)`, `1,190 px` per box).

| Tier | Run | Mode | Kept px `(L, R)` | `base L` `(L, R)` | `lifted L` `(L, R)` | `d` `(L, R)` | `sd` `(L, R)` | `dh` `(L, R)` deg |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `rough` | Base `0743e0b4e` | `whole` | `(2380, 2380)` | `(23.94, 27.36)` | `(27.10, 31.11)` | `(+3.16, +3.74)` | `(15.43, 14.77)` | `(6.51, 5.07)` |
| `rough` | Base `0743e0b4e` | **`skin_L35`** | **`(371, 429)`** | `(49.38, 50.32)` | `(54.81, 55.95)` | **`(+5.43, +5.62)`** | `(7.73, 7.90)` | **`(0.49, 1.15)`** |
| `rough` | Base `0743e0b4e` | `bot_half` | `(1190, 1190)` | `(32.43, 35.59)` | `(36.82, 40.32)` | `(+4.40, +4.74)` | `(14.57, 13.69)` | `(4.13, 2.63)` |
| `rough` | Trial 1 `318a9a61` | `whole` | `(2380, 2380)` | `(23.75, 27.14)` | `(26.91, 30.89)` | `(+3.16, +3.75)` | `(15.40, 14.79)` | `(1.68, 0.29)` |
| `rough` | Trial 1 `318a9a61` | **`skin_L35`** | `(370, 426)` | `(49.24, 50.33)` | `(54.72, 55.99)` | `(+5.48, +5.66)` | `(7.77, 7.85)` | **`(8.79, 8.87)`** |
| `rough` | Trial 1 `318a9a61` | `bot_half` | `(1190, 1190)` | `(32.13, 35.28)` | `(36.55, 40.03)` | `(+4.42, +4.75)` | `(14.64, 13.85)` | `(3.08, 4.55)` |
| `film` | Base `0743e0b4e` | `whole` | `(2380, 2380)` | `(23.18, 32.10)` | `(25.78, 35.58)` | `(+2.60, +3.48)` | `(18.62, 21.18)` | `(7.64, 3.85)` |
| `film` | Base `0743e0b4e` | **`skin_L35`** | **`(474, 945)`** | `(54.33, 54.63)` | `(59.65, 60.06)` | **`(+5.32, +5.44)`** | `(7.11, 6.50)` | **`(3.08, 3.34)`** |
| `film` | Base `0743e0b4e` | `bot_half` | `(1190, 1190)` | `(31.29, 43.49)` | `(34.81, 47.99)` | `(+3.52, +4.51)` | `(21.69, 20.30)` | `(3.74, 0.60)` |
| `film` | Trial 1 `117bcb2a` | `whole` | `(2380, 2380)` | `(27.27, 35.57)` | `(30.62, 39.58)` | `(+3.36, +4.01)` | `(18.02, 19.86)` | `(1.63, 1.55)` |
| `film` | Trial 1 `117bcb2a` | **`skin_L35`** | `(528, 980)` | `(55.95, 56.38)` | `(61.19, 61.81)` | `(+5.25, +5.43)` | `(8.55, 6.66)` | **`(10.63, 9.47)`** |
| `film` | Trial 1 `117bcb2a` | `bot_half` | `(1190, 1190)` | `(35.25, 46.24)` | `(39.29, 50.99)` | `(+4.04, +4.75)` | `(20.95, 18.98)` | `(2.95, 6.15)` |

Cheek reference (`whole`, `5,850 px`): `rough` `L = 48.61`, `hue = 43.68 deg`; `film` `L = 50.76`, `hue = 43.81 deg`.

Key finding:
- On `rough` base `0743e0b4e`, skin alone (`skin_L35`, `371 / 429 px` of `2,380 px`) ALREADY reads `dh = (0.49, 1.15) deg` (`<= 2.0 deg`) and `d = (+5.43, +5.62)` (`3.0..9.0`). Rough needs zero paint change on skin alone.
- On `film` base `0743e0b4e`, skin alone (`skin_L35`, `474 / 945 px` of `2,380 px`) reads `d = (+5.32, +5.44)` (`3.0..9.0`), and `dh = (3.08, 3.34) deg` — **above** `2.0 deg`, and in the **+yellow** direction (`sock` skin hue is ~`46.9–47.1 deg`, `~3.1–3.3 deg` higher than cheek `43.81 deg`, the opposite sign from the whole-box brow-hair bias).

## 2. B6291 (4) Trial 2 Plan & Forecast (Written Before Building Trial 2)
- **Scope**: `film` ONLY (`sal-head.film.glb` built strictly into `/dev/shm/brandon_sal/b6291/sal-head.film.glb`; `rough` untouched because `rough` base already reads `dh = 0.49 / 1.15 deg` on skin alone; `/dev/shm/brandon_sal/b6269/` untouched).
- **Edit**: rotate the masked brow-to-lid socket skin band on `sal-head.film.glb` by **`-3.5 deg`** in CIELAB `a*b*` hue (zero luminance shift `dL = 0`, same skin-gated `L* >= 30` UV mask so brow hair is untouched).
- **Numerical forecast (`film`, `skin_L35`)**:
  - `base L` and `lifted L` stay within `~0.5 L*` of base (`~54.3 / 59.7`), `d` stays `~+5.3..+5.5` (`3.0..9.0`).
  - `dh` on `skin_L35` drops from `(3.08, 3.34) deg` to **`<= 1.2 deg`** on both eyes (inside `<= 2.0 deg`).
  - `head.sal-b3004-forehead-unchanged` stays PASS (`0` px `> 4`).
- **Picture forecast (`notes/b6291_sal_sockets_trial2_before_after.png`, drawn size 1:1 + 4x nearest)**:
  - At drawn size 1:1, the socket skin on `film` shifts subtly warmer/rosier toward Sal's cheek hue with no yellow-ochre patch and no luminance seam; at 4x nearest, the lower skin strip below both brows reads slightly less yellow and closer in hue to the adjacent cheek/nose-bridge skin.
