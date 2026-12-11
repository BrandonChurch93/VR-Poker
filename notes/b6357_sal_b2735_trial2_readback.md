# B6357 (4) / B2735 (3): Trial 2 Readback (`sal_laughUpperLip`-Only Form)

Base commit: `0743e0b4e`
Paper, bars, and forecast commit (pushed before build): `9644e9c7c` (`notes/b6357_sal_b2735_trial2_paper.md`)
Tool committed beside this readback: `scripts/mend_sal_b2735_trial2.py`
Trial 2 scratch GLBs (under `/dev/shm/brandon_sal/b6357/` only, NOT committed, NOT offered):
- `sal-head.film.glb`: `5,456,612 B` (base `5,451,236 B`, limit `<= 9,500,000 B`), `sha256 = 4a3ed52ea5fa2a70077016df05e1cc09cc4dc6f2be38b6edcef636679f0281ce`
- `sal-head.rough.glb`: `3,359,828 B` (base `3,397,200 B`, limit `<= 3,397,200 B`), `sha256 = 0ea0df3a38d470f09b6de57077bcd0bf3d621c2f504951d88017ac4ea1bd7b9c`

## Bar-by-Bar Results (All 5 Bars MET)

### Bar 1 — Laugh (`tests/faces.sal-laugh-iris.test.ts`, B2735 (3), `[5.0, 7.0] px`): 8 / 8 MET
(`tests/faces.sal-laugh-iris.test.ts` exits with `Error: Expect test to fail` on its standing `it.fails(...)` wrapper.)

| Tier | Pose | Eye | Base (`0743e0b4e`) | Trial 2 | `irisCov` | Status |
|---|---|---|---:|---:|---:|---|
| film | F1.03 | L | `7.96 px` | `6.82 px` (`6.00 mm`) | `51.8%` | Inside `[5.0, 7.0]` |
| film | F1.03 | R | `9.10 px` | `6.82 px` (`6.00 mm`) | `48.9%` | Inside `[5.0, 7.0]` |
| film | D2.10 | L | `5.69 px` | `5.12 px` (`4.50 mm`) | `66.9%` | Inside `[5.0, 7.0]` |
| film | D2.10 | R | `7.39 px` | `6.26 px` (`5.50 mm`) | `59.8%` | Inside `[5.0, 7.0]` |
| rough | F1.03 | L | `7.74 px` | `6.63 px` (`6.00 mm`) | `47.6%` | Inside `[5.0, 7.0]` |
| rough | F1.03 | R | `7.19 px` | `6.63 px` (`6.00 mm`) | `49.4%` | Inside `[5.0, 7.0]` |
| rough | D2.10 | L | `5.53 px` | `5.53 px` (`5.00 mm`) | `55.3%` | Inside `[5.0, 7.0]` |
| rough | D2.10 | R | `6.08 px` | `6.08 px` (`5.50 mm`) | `59.0%` | Inside `[5.0, 7.0]` |

### Bar 2 — Non-Laugh Faces (`320x240` close `13.3 deg` stills vs base `0743e0b4e`): 8 / 8 MET (`0` px)
- `film  smile     `: `diff > 0 = 0`, `max = 0`, `0.00 px` iris change
- `film  scowl     `: `diff > 0 = 0`, `max = 0`, `0.00 px` iris change
- `film  blink_half`: `diff > 0 = 0`, `max = 0`, `0.00 px` iris change
- `film  cards     `: `diff > 0 = 0`, `max = 0`, `0.00 px` iris change
- `rough smile     `: `diff > 0 = 0`, `max = 0`, `0.00 px` iris change
- `rough scowl     `: `diff > 0 = 0`, `max = 0`, `0.00 px` iris change
- `rough blink_half`: `diff > 0 = 0`, `max = 0`, `0.00 px` iris change
- `rough cards     `: `diff > 0 = 0`, `max = 0`, `0.00 px` iris change

### Bar 3 — Out-of-Mask Texel and Vertex Readback: MET (`0` out-of-mask)
- `film`: `7` embedded images (`5,734,400` texels), `0` byte-diff images, `0` changed texels (`max_diff = 0`); `rest_chg = 0`, `other_51_targets_chg = 0`; `sal_laughUpperLip`: `387` in-mask upper-lid vertices changed (`max_delta = 2.111 mm`), `0` out-of-mask, `0` mouth/lip vertices changed, `0` `_PART 1..5`.
- `rough`: `7` embedded images (`2,490,368` texels), `0` byte-diff images, `0` changed texels (`max_diff = 0`); `rest_chg = 0`, `other_51_targets_chg = 0`; `sal_laughUpperLip`: `390` in-mask upper-lid vertices changed (`max_delta = 1.457 mm`), `0` out-of-mask, `0` mouth/lip vertices changed, `0` `_PART 1..5`, `0` protected rough vertices `{3778, 3779, 3799, 3806, 3760, 3891, 3734}`.

### Bar 4 — Guardrail Suite (`tests/head.sal-*.test.ts`): 16 / 16 MET
- All 16 passing `tests/head.sal-*.test.ts` files pass (including `head.sal-b2889a-laugh-upper-lip`, `head.sal-b2814-l75-lid-split`, `head.sal-b2953-scowl-upper-lid`, `head.sal-b2611`, `head.sal-b2844`).
- Only `tests/head.sal-b4038` fails on its expected base sha256 pin and standing rough height-share (`0.207` / `0.226` vs `0.25`, unchanged).

### Bar 5 — Size & Geometry Limits: MET
- `film`: `5,456,612 B <= 9,500,000 B`; `rough`: `3,359,828 B <= 3,397,200 B`, `tris = 13,309 <= 14,000`, `headVertices = 6,525 <= 8,000`, `0` new points/tris, `0` lines of `src/faces` or `tests/` touched.
