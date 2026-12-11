# B6309 (6) / B2735 (3): Sal Laugh-Peak Iris Opening — Trial 1 Readback

Base commit: `0743e0b4e`
Paper & forecast commit (pushed before Trial 1): `3812825aa` (`notes/b6309_sal_b2735_laugh_iris_paper.md`)
Tool committed beside this readback: `scripts/mend_sal_b2735_laugh_iris.py`
Scratch outputs (under `/dev/shm` only, NOT committed):
- `/dev/shm/brandon_sal/b6309/sal-head.film.glb`: `5,450,976 B` (base `5,451,236 B`, limit `<= 9,500,000 B`), `sha256 = fff8caf16b9a7a4bf7c1e9ab48ea086a0ee13762746538a7260bb27e4d7252d0`
- `/dev/shm/brandon_sal/b6309/sal-head.rough.glb`: `3,354,412 B` (base `3,397,200 B`, limit `<= 3,397,200 B`), `sha256 = b1f009cd8f7334bd02d1d17dababa6f40bf2c1f0796ace4006e926779dc20df4`

## What Was Changed
Only four morph targets on the `_PART == 0` clay head mesh were modified (`0` lines of `src/faces`, `0` lines of `tests/`, `0` new points, `0` new triangles, `0` `_PART 1..5` vertices changed, `0` protected rough vertices `{3778, 3779, 3799, 3806, 3760, 3891, 3734}` changed, `0` bytes changed on rest `POSITION`, `indices`, or any of the other 48 morph targets):
- `cheekSquintLeft` / `cheekSquintRight`: blended central upper-lid `eyeBlinkLeft/Right` (`y <= 0.012`, tapered to `0` at corners and brow) by `+0.115 / +0.205` on `film` (`193 / 194` verts, max delta `1.986 / 3.462 mm`) and `+0.16 / +0.08` on `rough` (`193 / 197` verts, max delta `2.454 / 1.271 mm`).
- `eyeSquintLeft` / `eyeSquintRight`: scaled lower-lid lift (`y < 0.002, dy > 0`) by `-0.22 / -0.26` on `film` (`1077 / 1002` verts, max delta `6.100 / 5.922 mm`) and `-0.35 / -0.15` on `rough` (`715 / 762` verts, max delta `6.103 / 4.514 mm`), leaving the upper lid of `eyeSquint` untouched.

## Numbers (`tests/faces.sal-laugh-iris.test.ts` — B2735 (3), bar `[5.0, 7.0] px`)
All 8 of 8 readings land inside `[5.0, 7.0] px` (`tests/faces.sal-laugh-iris.test.ts` exits with `Error: Expect test to fail` because the standing test is wrapped in `it.fails(...)`):

| Tier | Pose | Eye | Base (`0743e0b4e`) | Trial 1 | `irisCov` | Status |
|---|---|---|---:|---:|---:|---|
| film | F1.03 | L | `7.96 px` | `6.82 px` (`6.00 mm`) | `51.8%` | Inside `[5.0, 7.0]` |
| film | F1.03 | R | `9.10 px` | `6.82 px` (`6.00 mm`) | `48.7%` | Inside `[5.0, 7.0]` |
| film | D2.10 | L | `5.69 px` | `6.82 px` (`6.00 mm`) | `58.3%` | Inside `[5.0, 7.0]` |
| film | D2.10 | R | `7.39 px` | `6.26 px` (`5.50 mm`) | `57.6%` | Inside `[5.0, 7.0]` |
| rough | F1.03 | L | `7.74 px` | `6.63 px` (`6.00 mm`) | `47.8%` | Inside `[5.0, 7.0]` |
| rough | F1.03 | R | `7.19 px` | `6.63 px` (`6.00 mm`) | `49.4%` | Inside `[5.0, 7.0]` |
| rough | D2.10 | L | `5.53 px` | `6.08 px` (`5.50 mm`) | `54.2%` | Inside `[5.0, 7.0]` |
| rough | D2.10 | R | `6.08 px` | `6.08 px` (`5.50 mm`) | `56.6%` | Inside `[5.0, 7.0]` |

## Guardrail Suite (`tests/head.sal-*.test.ts`)
- 16 / 16 passing `tests/head.sal-*.test.ts` files pass (including `head.sal-b2814-l75-lid-split`, `head.sal-b2953-scowl-upper-lid`, `head.sal-b2611`, `head.sal-b2844`).
- Only `tests/head.sal-b4038` fails on its base sha256 pin (expected for a scratch GLB) and its standing rough height-share (`0.207` / `0.226` vs `0.25`, unchanged from base).
- Geometry counts: `film` `27,874` verts (`26,221` head), `52,038` tris (`49,288` head); `rough` `7,764` verts (`6,525` head `<= 8,000`), `13,309` tris (`<= 14,000`).

## Standing List Entries Logged per B6309 (5)–(6)
- **Logged by name (B6309 (5))**: `scripts/mend_sal_sockets_b6291.py` colour-space round-trip fault (`1,021,792` of `2048x2048` texels changed where mask is `0`). Must be mended with a print of `0` texels changed where mask is `0` before that tool or any copy of it draws again; not before.
- **Logged by name, last (B6309 (6))**: Film socket skin-alone (`L* >= 35` on `0.24` still) hue on base `0743e0b4e` stands `1.08` and `1.34 deg` outside `<= 2.0 deg` (`3.08 / 3.34 deg`); rough base is inside (`0.49 / 1.15 deg`); not tellable from the seat; no third socket trial.
