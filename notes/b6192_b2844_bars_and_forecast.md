# B6192 (3)–(4) Bars & Forecast: `NOT MET (B2844)` Film Lower-Lid Mend

Date: Fri Dec 11 2026 (MT)
Branch: `scratch/sal-film-b2844-lower-lid` (base `0743e0b4e`, paper `04030d309`)
Target file: `public/assets/men/sal-head.film.glb` (`5,451,236 B`)
Build script (committed beside the GLB): `scripts/mend_sal_film_b2844_lower_lid.py`

## What Else the Three Morph Shapes Move (B6192 (4))
The mend patches `Y` deltas in-place on three sparse morph targets (`mouthSmileRight` acc `61`, `mouthSmileLeft` acc `60`, and `cheekSquintLeft` acc `16`):
- `mouthSmileRight` (`3,179` nonzero verts): mouth/jaw `y < -50 mm` (`1,839` verts, up to `20.99 mm`), cheek/midface `-50 <= y < -15 mm` (`728` verts, up to `13.60 mm`), eye/lid `y >= -15 mm` (`612` verts, up to `7.17 mm`), `_PART != 0` (`243` verts, up to `17.73 mm`).
- `mouthSmileLeft` (`3,118` nonzero verts): mouth/jaw `y < -50 mm` (`1,850` verts, up to `22.51 mm`), cheek/midface `-50 <= y < -15 mm` (`791` verts, up to `13.77 mm`), eye/lid `y >= -15 mm` (`477` verts, up to `7.08 mm`), `_PART != 0` (`246` verts, up to `20.68 mm`).
- `cheekSquintLeft`: left cheek, lower-lid, and lateral eye skin (needed on `L` so `D2.10` `openGapPx` stays `>= 9.5 px` while `F1.03` corners and arch stay within bar; `mouthSmileLeft` alone cannot satisfy all four `L` bars simultaneously because `D2.10` adds `+0.40 * cheekSquintLeft` on top of `F1.03`).

## Bars
1. **Strict Scope Bar (zero unintended movement)**:
   - Patch ONLY the `Y` component of `118` `_PART = 0` lower-lid vertices per eye (`36` rim `low16` + `r1` + `r2` strictly with `pos.y < ec.y - 0.5 mm` and already present in each target's sparse index table): `118` verts in `mouthSmileRight`, `118` verts in `mouthSmileLeft`, and `118` verts in `cheekSquintLeft`.
   - Every vertex outside those lower-lid rings — including **all mouth/lip/jaw vertices, all cheek/midface vertices (`y < -15 mm`), all upper-lid vertices, all nose/brow vertices, all `_PART 1..5` vertices, and all rest `POSITION` bytes** — changes by **`0.000000 mm`**.
   - Every patched value stays strictly inside the existing accessor `min`/`max` (`0` out-of-bounds).
2. **Budget & Format Bar**: `public/assets/men/sal-head.film.glb` stays **`5,451,236 B`** (`+0 B`, `0` new points, `0` new triangles, JSON chunk byte-identical).
3. **Target Bar (`NOT MET (B2844)`)**: at `F1.03` frame 124 (`mouthSmile=0.78, cheekSquint=0.60`), `spreadPx <= 0.60 px` on both `film R` and `film L`.
4. **Existing `B2814 (1)` Bars (`tests/head.sal-b2814-l75-lid-split.test.ts`)**:
   - `F1.03` `archPx` in `[-1.0, +0.5] px` on both `R` and `L`.
   - `F1.03` `cornerDropPx >= -1.0 px` on both `R` and `L`.
   - `D2.10` f35 squeeze `openGapPx >= 9.5 px` on both `R` and `L`.
5. **Smile & Rest Cross-Check Bar (B6192 (4))**:
   - `rest`: `0.000 mm` change everywhere (rest `POSITION` byte-identical).
   - `smile` (`mouthSmile=0.72, cheekSquint=0.45`): lower-lid `spreadPx` decreases on both eyes (no new wave or step), `openGapPx` stays `>= 17.0 px` on both eyes, and mouth/cheek vertices change by `0.000 mm`.
6. **Adjacent Unit Tests Bar**: zero new unforecast failures across all Sal-head unit test files (including `b3384` under-eye ridges, `lid-edge-and-glint`, `b2611`, `b2763`, `jaw-open-parity`, `rough-shape-parity`, `b2889a`, `b2889b`, `b3303`, `b4149`, `b4186`). `tests/head.sal-b2814-l75-lid-split.test.ts` stays untouched.

## Forecast
- `F1.03` laugh peak:
  - `film R`: `spreadPx = 0.241 px` (was `3.035 px`), `archPx = -0.485 px`, `cornerDropPx = +0.140 px`.
  - `film L`: `spreadPx = 0.265 px` (was `2.437 px`), `archPx = -0.747 px`, `cornerDropPx = -0.626 px`.
- `D2.10` squeeze: `film R openGapPx = 10.161 px` (`>= 9.5`), `film L openGapPx = 9.766 px` (`>= 9.5`).
- `smile` (`mouthSmile=0.72, cheekSquint=0.45`):
  - `film R`: `spreadPx = 1.196 px` (was `3.611 px`), `archPx = -1.545 px` (was `-1.864 px`), `openGapPx = 19.515 px` (was `20.847 px`).
  - `film L`: `spreadPx = 0.953 px` (was `2.862 px`), `archPx = -1.265 px` (was `-1.486 px`), `openGapPx = 17.607 px` (was `18.157 px`).
- `rest`: `0.000 mm` max delta everywhere.
- Unit test suite forecast (18 Sal-head unit files run in one process, `sal-head.rough.glb` untouched):
  - `tests/head.sal-b2814-l75-lid-split.test.ts`: 4 active rows PASS; 5th row (`it.fails` `NOT MET (B2844)`) reports **FAIL (unexpected pass)** because `spreadPx <= 0.60` now passes while `it.fails` is untouched.
  - `tests/head.sal-b4038-laugh-lower-row.test.ts`: **1 forecast sha256 pin FAIL** on `sal-head.film.glb` (plus 2 pre-existing rough mouth-inside fails).
  - `tests/scene.sal.lip-rim.test.ts`: **1 pre-existing `_PART = 4` FAIL** on `sal-head.film.glb` (`3.195 mm`, untouched).
  - `tests/scene.sal.rough-lid-dots-and-crease.test.ts`: **2 pre-existing rough-head fails** (branch cut from `0743e0b4e`, rough head untouched).
  - All other 14 adjacent Sal-head unit files: **100% PASS** (`0` unforecast reds).
- Disk forecast: current `/` `1,239 MB`; forecast low after committing `sal-head.film.glb` + script and running unit tests: **`1,234 MB`** (`>= 1,225 MB` run-low floor).
