# B6357 (4): Paper, Bars, and Forecast — B2735 (3) Trial 2 (`sal_laughUpperLip`-Only Form)

Base commit: `0743e0b4e`
Prior trial: Trial 1 (`83de29e2c`, `/dev/shm/brandon_sal/b6309/sal-head.{film,rough}.glb`)

## 1. Which Line of Trial 1 Carried Movement Into the Scowl and Into the Smile
The movement came from editing morph targets shared across faces (not a lid rule and not a mask leak):
- **Into the scowl** (`temper = 4`, `config.faces.live.temperMix` -> `cheekSquintLeft/Right = 0.00`, `eyeSquintLeft/Right = 0.32`): `scripts/mend_sal_b2735_laugh_iris.py:159-168` (`EYESQUINT_LOWER_SCALE`, damping lower-lid lift on `eyeSquintLeft/Right`).
- **Into the smile** (`body.smile = 1`, `SMILE_MIX_BY_MAN.Sal` -> `cheekSquintLeft/Right = 0.65`, `eyeSquintLeft/Right = 0.10`): both `scripts/mend_sal_b2735_laugh_iris.py:138-156` (`CHEEK_BLENDS`, blending upper-lid `eyeBlink` into `cheekSquintLeft/Right`) and lines `159-168` (`EYESQUINT_LOWER_SCALE`).

## 2. Bars Reading Iris / Eye Opening in Scowl and Smile
- **Scowl**: `tests/head.sal-b2953-scowl-upper-lid.test.ts` requires `upperDropFrac >= 0.08` and total opening `lidOpenPct` in `[75%, 92%]` of rest opening on both eyes and both tiers.
  - Base `0743e0b4e`: `film L 76.9% (up 0.115)`, `film R 80.8% (up 0.115)`, `rough L 79.2% (up 0.167)`, `rough R 83.3% (up 0.083)` (all PASS).
  - Trial 1: all 4 still PASS, but `eyeSquint` lower-lid damping raised visible iris height by `+0.55` to `+1.71 px`, pushing `film R` right against the `92%` ceiling.
- **Smile**: No bar on our list reads visible iris height in the smile; no smile bar gains by changing the smile.

## 3. Narrowest Second Form (Trial 2)
Edit **only one morph target**, **`sal_laughUpperLip`**, on `_PART == 0` central upper-lid vertices (`y > -0.004`, `y <= 0.012`, tapered to `0` at eye corners and brow, `0` mouth/lip vertices touched, `0` `_PART 1..5` vertices touched, `0` protected rough vertices `{3778, 3779, 3799, 3806, 3760, 3891, 3734}` touched), blending central upper-lid `eyeBlinkLeft/Right` into `sal_laughUpperLip`. Leave `cheekSquintLeft/Right`, `eyeSquintLeft/Right`, and all other 50 morph targets byte-for-byte identical to base `0743e0b4e`.

Why this isolates the laugh completely:
- `sal_laughUpperLip` weight is **`1.000`** in `F1.03` (sound laugh) and **`0.650`** in `D2.10` (performance laugh).
- `sal_laughUpperLip` weight is **`0.000`** in **scowl**, **smile**, **half blink**, **look at his cards**, **rest**, and every non-laugh spoken line.

## 4. Bars in Words (Pushed Before Build; Stop at First Bar NOT MET)
1. **Laugh (`tests/faces.sal-laugh-iris.test.ts`, B2735 (3))**: all `8 of 8` rows (`{film, rough} x {F1.03, D2.10} x {L, R}`) inside `[5.0, 7.0] px`.
2. **Non-laugh faces (scowl, smile, half blink, look at his cards)**: **`0` px differing** (`max = 0`, `0.00 px` visible iris height change) on BOTH `film` and `rough` — byte-for-byte equal to base `0743e0b4e`.
3. **Out-of-mask readback**: **`0` texels changed** across all `7` embedded images per tier (`bytes_identical = True`), **`0` rest attributes changed**, **`0` other 51 morph targets changed**, and **`0` vertices changed outside the intended upper-lid mask** (`0` `_PART 1..5`, `0` protected rough vertices, `0` mouth/lip vertices of `sal_laughUpperLip` altered).
4. **Guardrail suite**: all `16 of 16` passing `tests/head.sal-*.test.ts` files pass (including `head.sal-b2889a-laugh-upper-lip`, `head.sal-b2814-l75-lid-split`, `head.sal-b2953-scowl-upper-lid`, `head.sal-b2611`, `head.sal-b2844`).
5. **Size & geometry limits**: `film <= 9,500,000 B`, `rough <= 3,397,200 B`, `rough tris <= 14,000`, `rough headVertices <= 8,000`, `0` new points/tris, `0` lines of `src/faces` or `tests/` touched.

## 5. Forecast in px (Trial 2)
- `film F1.03`: `L 7.96 -> 6.82 px`, `R 9.10 -> 6.82 px`
- `film D2.10`: `L 5.69 -> 5.12..5.69 px`, `R 7.39 -> 5.69..6.26 px`
- `rough F1.03`: `L 7.74 -> 6.63 px`, `R 7.19 -> 6.63 px`
- `rough D2.10`: `L 5.53 -> 5.00..5.53 px`, `R 6.08 -> 5.53..6.08 px`
- `scowl`, `smile`, `blink_half`, `cards`: `0` px differing, `0.00 px` iris height change on both `film` and `rough`.
