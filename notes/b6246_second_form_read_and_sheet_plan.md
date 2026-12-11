# B6246 (3)–(7): Second-Form `/dev/shm` Scratch Build Readback & Three-Cell Sheet Plan

Date: Fri Dec 11 2026 (MT)
Branch: `scratch/sal-film-b6241-lid-curve-paper` (`scratch/sal-film-b2844-lower-lid` untouched at `85817524f`)
Built file (kept in `/dev/shm` ONLY, NOT committed): `/dev/shm/brandon_sal/b6246/sal-head.film.glb`
- Byte length: `5,451,236 B` (`+0 B` vs `0743e0b4e`, `0` new points, `0` new tris, `362` floats patched in-place across `mouthSmileRight`, `mouthSmileLeft`, `cheekSquintLeft`, rest `POSITION` byte-identical)
- Base sha256 (`0743e0b4e`): `a461f884fc73ff3e70d25a894b15b998620e3c34f47cb883f8167fefc495b351`
- Second-form sha256: `293912474d4facf088120207f532c92de97d807eff7e0de5b74b33c8a1b63075`

## 1. B6246 (4) Geometry Readback (`F1.03` f124, `L72_PX_PER_MM = 166.25 / 82.64 = 2.0117 px/mm`)

| Eye | Base `0743e0b4e` max `\|perp\|` / spread | Make `aa08566ce` max `\|perp\|` / spread | Second form (`A = 0.65 px`) max `\|perp\|` / spread | `archPx` (`[-1.0, +0.5]`) | `cornerDropPx` (`>= -1.0`) | `D2.10` `openGapPx` (`>= 9.5`) |
| --- | --- | --- | --- | --- | --- | --- |
| `R` (`x 96..150`) | `2.885 mm` (`5.80 px`) / `3.035 px` | `0.180 mm` (`0.36 px`) / `0.241 px` | **`0.322 mm` (`0.65 px`) / `0.448 px`** (`v = 6642`, `x = -40.45 mm`) | `-0.676 px` | `+0.011 px` (`0.00 px` vs make) | `10.448 px` |
| `L` | `2.788 mm` (`5.61 px`) / `2.437 px` | `0.199 mm` (`0.40 px`) / `0.265 px` | **`0.322 mm` (`0.65 px`) / `0.443 px`** (`v = 6598`, `x = +40.89 mm`) | `-0.937 px` | `-0.627 px` (`0.00 px` vs make) | `9.998 px` |

- Against `f80ecf259` forecast: `spreadPx` came in at `0.448 / 0.443 px` (`<= 0.60 px`, beating the conservative `0.53 / 0.54 px` forecast because the two rim rows lay onto the smooth parabola with no residual floor); `archPx`, `cornerDropPx`, and `D2.10` `openGapPx` all met their bars. Note `L` `archPx` sits at `-0.937 px` (`0.063 px` inside the `-1.0 px` floor).

## 2. B6246 (4)–(5) Unit-Test Prints (One Process at a Time, Tree Restored After)

- `tests/head.sal-b2814-l75-lid-split.test.ts`: **5 passed (5)** (`37 ms`)
- `tests/head.sal-b2611-brow-clearance.test.ts`: **2 passed (2)** (`2,498 ms`)
- `tests/head.sal-b2889a-laugh-upper-lip.test.ts`: **2 passed (2)** (`123 ms`)
- `tests/head.sal-b2889b-lower-lip-step.test.ts`: **2 passed (2)** (`57 ms`)
- `tests/head.sal-b2936-roll-and-blots.test.ts`: **8 passed (8)** (`1,885 ms`)
- `tests/head.sal-b2953-scowl-upper-lid.test.ts`: **2 passed (2)** (`236 ms`)
- `tests/head.sal-b2960-half-blink-slivers.test.ts`: **2 passed (2)** (`231 ms`)
- `tests/head.sal-b2960c-laugh-undereye-patches.test.ts`: **2 passed (2)** (`366 ms`)
- `tests/head.sal-b3004-forehead-unchanged.test.ts`: **1 passed (1)** (`492 ms`)
- `tests/head.sal-b3303-lower-lip-dip.test.ts`: **2 passed (2)** (`217 ms`)
- `tests/head.sal-b3384-undereye-ridges.test.ts`: **1 passed (1)** (`125 ms`)
- `tests/head.sal-b4149-lower-lip-crest-fall.test.ts`: **2 passed (2)** (`258 ms`)
- `tests/head.sal-b4186-speech-corner.test.ts`: **2 passed (2)** (`18 ms`)
- `tests/head.sal-rough-upper-lip-flap.test.ts`: **4 passed (4)** (`1,033 ms`)
- `tests/head.sal-b4038-laugh-lower-row.test.ts`: **4 passed, 3 failed (7)** — **identical parity to `aa08566ce`**:
  - `film: sha256 of sal-head.film.glb` (pinned to base `a461f884...`; fails identically on `aa08566ce`)
  - `rough, level` (`0.207 < 0.25`) and `rough, seat` (`0.226 < 0.25`) — pre-existing rough rows identical on base and make.

## 3. B6246 (7) Paper Plan: Three-Cell Sheet (`base`, `make`, `second form`; Close & Drawn Size, NO Draw)

### Stills Needed
1. **Already standing in `/dev/shm/brandon_sal/b6206/stills/` (`0 s`, `0 MB` new)**:
   - `base` (`0743e0b4e`): `laugh_peak__close_before.png` (`216 KB`, `440x320`) and `laugh_peak__seat_before.png` (`2.5 MB`, drawn size).
   - `make` (`aa08566ce`): `laugh_peak__close_after.png` (`217 KB`, `440x320`) and `laugh_peak__seat_after.png` (`2.5 MB`, drawn size).
2. **New stills to draw for `second form` (`29391247...`)**:
   - `laugh_peak__close_second.png` (`440x320`, `~0.22 MB`)
   - `laugh_peak__seat_second.png` (drawn size, `~2.5 MB`)
3. **Sheet layout (with B5193/B6192 controls if sent blind to clerk)**:
   - Primary 3-cell rows at laugh peak: Row 1 `close` (3 cells: `base`, `make`, `second form` in blind random order) and Row 2 `drawn size` (3 cells: `base`, `make`, `second form` in blind random order), plus standing controls (same-twice control row + swapped-repeat control pair using the already-drawn stills, `0 s` extra draw time).

### Cost Estimate (Reusing Standing `b6206` Base & Make Stills)
- **Wall time**: `~120–180 s` (`2–3 min`) total (`~15 s` local Vite server startup + `~60–80 s` per still × `2` stills, one headless Chromium process at a time; if all `6` stills were re-drawn fresh instead of reusing `b6206`, `~6–9 min`).
- **Disk in `/dev/shm`**: `~2.7 MB` for the 2 new PNGs + `~1.5–3.0 MB` for the assembled sheet PNG = **`~5–6 MB` steady-state**; **`~65 MB` peak** during headless Chromium execution (`TMPDIR`, `XDG_CACHE_HOME`, and Chromium user-data-dir all under `/dev/shm/brandon_sal/b6246`), leaving `> 2,150 MB` free in `/dev/shm` (`floor 600 MB`).
- **Disk on `/`**: **`0 MB`** (except `< 3 MB` if a blind sheet PNG is later committed and pushed to `sheets/head_try2_depth_six` upon lead ruling).
