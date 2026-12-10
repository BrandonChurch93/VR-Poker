# B5782 — Words-Only Audit: `places.json` / `cigarTip` & `sal-head.rough.glb` Byte Recovery

Clock read: Thu Dec 10, 2026 (MT). Words only; no build, no draw, no change to any asset, measure, places file, or test. Analysis read against scratch build `428e15ea3d53afe8495c1b0c17631e7360b4be48` (`scratch/head_try2_depth_six-b5775-axial-taper`) and committed `src/scenes/sal/built/places.json`.

---

## Part (2): `home cigarTip` Row and `src/scenes/sal/built/places.json`

### 1. Files and tools that read or write `src/scenes/sal/built/places.json`

**Writers / generators (2 tools):**
- `src/scenes/sal/built/places.tool.ts` (`npm run sal:places`): computes `placesOf(man, from)` from the film body + head GLBs and writes `src/scenes/sal/built/places.json`.
- `src/scenes/sal/built/built.tool.ts`: calls `placesOf` to emit `places.json` alongside the other built JSON artifacts.

**Runtime / engine readers (2 files — neither reads `cigarTip`):**
- `src/scenes/sal/puppet/rest.ts`: reads `eyes` and `mouth` only (`PINNED.Sal`).
- `src/scenes/sal/puppet/api.ts`: reads `head.centre`, `head.radiusM`, and `head.halfSize` only (`headBox` / caption clearance).
- Note: runtime smoke emission (`src/scenes/sal/built/index.ts`) does NOT read `places.json`; it calls `cigarTipOf(man.head)` / `cigarTipNow(man.head, tip)` live at runtime.

**Test files reading `src/scenes/sal/built/places.json` (12 files):**

Group A — 7 test files that compare live `cigarTip` to `places.json.cigarTip` (all enforce `< 1 mm`, so all 7 fail against `428e15ea` unless `places.json` is re-made or `cigarEndsOf` is changed):
1. `tests/scene.sal.places.test.ts` (line 56): every numeric field of `places.json` equals `placesOnDisk()` within `1 mm`.
2. `tests/scene.sal.all-clips.test.ts` (lines 162, 288): `home cigarTip` and end-of-clip `cigarTip` match `salPlaces.cigarTip` within `1 mm`.
3. `tests/scene.sal.actions-props.test.ts` (lines 349, 350): `idle.2@0` and `idle.2@70` rest `cigarTip` match `salPlaces.cigarTip` within `1 mm`.
4. `tests/scene.sal.smoke-track.test.ts` (lines 165, 166, 210, 211): `sip.3@0`, `sip.3@end`, `lean-back.3@0`, `lean-back.3@43` rest `cigarTip` match `salPlaces.cigarTip` within `1 mm`.
5. `tests/scene.sal.smoke-stress.test.ts` (line 430): home rest `cigarTip` matches `salPlaces.cigarTip` within `1 mm`.
6. `tests/scene.sal.smokecaption.test.ts` (lines 61, 137, 292, 408): live built `cigarTip` at rest matches `salPlaces.cigarTip` within `1 mm` (lines 61, 408 also verify `> 0.15 m` distance from static fallback `[0.075, 1.165, -0.78]`).
7. `tests/scene.sal.wrist.test.ts` (lines 317–319): rest `cigarTip` matches `salPlaces.cigarTip` within `1 mm`.

Group B — 5 test files that read other fields of `places.json` (none reads `cigarTip`; all read `0.0000 mm` change):
8. `tests/men.rest.test.ts`: `eyes`, `mouth`.
9. `tests/scene.sal.audio-and-perf.test.ts`: `mouth`.
10. `tests/scene.sal.tier-switch.test.ts`: `mouth`.
11. `tests/scene.sal.head-slice.test.ts`: `head.centre`.
12. `tests/table.serve.promises.test.ts`: `reach`.

*(Related non-`places.json` note: `tests/scene.sal.cigar-drawn.test.ts` and `tests/scene.sal.mouth-drawn.test.ts` call `cigarRootOf` against `headsteps.json` `cigarRootOwn`; because `cigarEndsOf` uses the same AABB box-middle Y/Z for both `root` and `tip`, `cigarRootOf` shifts by the same `2.47 mm` in Y/Z.)*

---

### 2. Exact field-by-field diff if `places.json` were re-made from `428e15ea`

Measured read-only by calling `placesOnDisk()` against `428e15ea` and diffing every field against committed `src/scenes/sal/built/places.json`:

| Field | Committed `places.json` | Re-made from `428e15ea` | Delta (`dx, dy, dz` mm) | Euclidean move |
| --- | --- | --- | --- | --- |
| `from.body` | `e173dd0d...` | `e173dd0d...` | unchanged | — |
| `from.head` | `5356fb21...` | `2d9bebed...` | sha256 updated | — |
| `eyes` | `[-0.0012, 1.2689, -0.5884]` | `[-0.0012, 1.2689, -0.5884]` | `0.0, 0.0, 0.0` | `0.0000 mm` |
| `mouth` | `[-0.0065, 1.1303, -0.5329]` | `[-0.0065, 1.1303, -0.5329]` | `0.0, 0.0, 0.0` | `0.0000 mm` |
| `head.centre` | `[-0.0036, 1.2115, -0.7008]` | `[-0.0036, 1.2115, -0.7008]` | `0.0, 0.0, 0.0` | `0.0000 mm` |
| `head.radiusM` | `0.2986` | `0.2986` | `0.0` | `0.0000 mm` |
| `head.halfSize` | `[0.1643, 0.2471, 0.2041]` | `[0.1643, 0.2471, 0.2041]` | `0.0, 0.0, 0.0` | `0.0000 mm` |
| `grip.L` | `[0.2739, 0.8300, -0.5196]` | `[0.2739, 0.8300, -0.5196]` | `0.0, 0.0, 0.0` | `0.0000 mm` |
| `grip.R` | `[-0.2329, 0.8135, -0.5038]` | `[-0.2329, 0.8135, -0.5038]` | `0.0, 0.0, 0.0` | `0.0000 mm` |
| **`cigarTip`** | **`[0.1558, 1.1250, -0.5460]`** | **`[0.1558, 1.1226, -0.5464]`** | **`0.0, -2.4, -0.4`** | **`2.4331 mm`** *(unrounded `2.4705 mm`)* |
| `mount` | `[-0.0012, 1.2708, -0.5990]` | `[-0.0012, 1.2708, -0.5990]` | `0.0, 0.0, 0.0` | `0.0000 mm` |
| `forward` | `[0.0020, -0.1736, 0.9848]` | `[0.0020, -0.1736, 0.9848]` | `0.0, 0.0, 0.0` | `0.0000 mm` |
| `reach.leanDeg` | `25` | `25` | `0` | `0` |
| `reach.shoulder.L` | `[0.3313, 0.9484, -0.6092]` | `[0.3313, 0.9484, -0.6092]` | `0.0, 0.0, 0.0` | `0.0000 mm` |
| `reach.shoulder.R` | `[-0.3347, 0.9478, -0.6079]` | `[-0.3347, 0.9478, -0.6079]` | `0.0, 0.0, 0.0` | `0.0000 mm` |
| `reach.palmM` | `0.6577` | `0.6577` | `0.0` | `0.0000 mm` |
| `reach.fingertipM` | `0.7369` | `0.7369` | `0.0` | `0.0000 mm` |

**Sum beside the cigar's box:** **0 numeric fields move** (`0.0000 mm` across all 14 non-`cigarTip` numeric entries; only `from.head` sha256 and `cigarTip` change).

---

### 3. Which Sal scene rows would read differently afterwards

If `places.json` were re-made from `428e15ea`:
- All 7 Group A tests (`scene.sal.places`, `scene.sal.all-clips`, `scene.sal.actions-props`, `scene.sal.smoke-track`, `scene.sal.smoke-stress`, `scene.sal.smokecaption`, `scene.sal.wrist`) would read `0.00 mm` error (green) instead of `2.43–2.47 mm` red.
- All 5 Group B tests (`men.rest`, `scene.sal.audio-and-perf`, `scene.sal.tier-switch`, `scene.sal.head-slice`, `table.serve.promises`) would read identically (`0.0000 mm` change).
- `scene.sal.smokecaption` fallback-separation checks (`> 0.15 m` from `[0.075, 1.165, -0.78]`) shift from `0.1897 m` to `0.1899 m` (`+0.2 mm`, still `> 0.15 m`).

---

### 4. What the row guards, and what would be lost if `places.json` were re-made

- **What it guards:** The `home cigarTip` row guards the rest-pose smoke-emitter foot (`places.json.cigarTip`) against unintended drift in the cigar ember's room position (head mount shift, cigar node transform drift, or rest-pose regression) to `< 1 mm`.
- **What would be lost if `places.json` were re-made from `428e15ea` while `cigarEndsOf` still uses the AABB box middle:**
  1. `places.json.cigarTip` would be rewritten `2.4 mm` lower in Y (`1.1250 -> 1.1226 m`) and `0.4 mm` back in Z (`-0.5460 -> -0.5464 m`) even though the actual glowing ember/far-end ring of the cigar moved `0.000000 mm`.
  2. Both the pinned truth file (`places.json`) and live runtime smoke (`index.ts` -> `cigarTipOf`) would carry a `2.47 mm` downward bias below the real ember center, baking the AABB box-middle artifact into the committed pin.

---

## Part (3): Where Bytes Can Be Won Back on `sal-head.rough.glb` (Currently `3,397,200 B`, `0 B` Under Cap)

Current file structure (`3,397,200 B` total):
- GLB header: `12 B`
- JSON chunk: `39,352 B` (`8 B` header + `39,344 B` body; minified+4B-padded = `39,340 B`)
- BIN chunk: `3,357,836 B` (`8 B` header + `3,357,828 B` body), comprising:
  - 7 embedded images: `1,387,837 B`
  - Base mesh geometry (`indices` + base attributes): `445,002 B`
  - Sparse morph targets (70 targets): `209,870 B` indices (`uint16`) + `1,259,220 B` values = `1,469,090 B`
  - **Unreferenced `bufferViews` (`bv[168..171]`): `42,592 B`**
  - **Dead alignment/orphan gaps in BIN: `13,307 B`** (one `13,225 B` orphan hole at `byteOffset 881,487..894,712` + `82 B` across 40 alignment pads)

### A. 100% Lossless, Zero-Change Recovery (`0.000 mm` move on EVERY vertex — band, teeth, skin — and `0` pixel change)

| Item | Exact Bytes Won | Notes |
| --- | ---: | --- |
| Remove 4 unreferenced `bufferViews` (`bv[168]=8,664`, `bv[169]=25,992`, `bv[170]=1,984`, `bv[171]=5,952`) | `42,592 B` | Contiguous dead block (`3,277,968..3,320,560`), referenced by no accessor, sparse accessor, or image |
| Close orphan hole in BIN (`byteOffset 881,487..894,712`) | `13,225 B` | Unused bytes between valid bufferViews (keeping 4-byte alignment) |
| Drop `< 1e-6 m` (`< 0.001 mm`) near-zero sparse morph entries | `518 B` | Noise entries in sparse morph targets |
| Remove 4 dead `bufferViews` entries from JSON + trailing 4 B pad | `~244 B` | Exact JSON shrink after removing `bv[168..171]` |
| **Lossless subtotal** | **`~56,579 B` (`55.3 KB`)** | **Brings rough from `3,397,200 B` -> `~3,340,621 B` with bit-identical vertices and pixels** |

### B. Optional Color-Texture Re-Encoding (`0.000 mm` vertex move; keeps `sal_normal_rough` and `sal_mr_rough` lossless PNG)

| Texture | Current | JPEG q=92 Save | JPEG q=85 Save | Notes |
| --- | ---: | ---: | ---: | --- |
| `sal_mended_albedo_rough` (`1024x1024` RGB PNG) | `556,695 B` | `445,594 B` | `464,247 B` | Color albedo only |
| `cigar_atlas_base` (`512x256` RGBA PNG, alpha all `255`) | `206,718 B` | `155,079 B` | `162,965 B` | Alpha channel is completely unused (`255..255`) |
| `eye_rough` (`256x256` RGB PNG) | `9,636 B` | `6,201 B` | `6,855 B` | Color iris/sclera only |
| **Color-texture JPEG subtotal** | `773,049 B` | **`606,874 B`** | **`634,067 B`** | `sal_normal_rough` (`565,337 B`) stays lossless PNG |

**Combined maximum (A + B @ JPEG q=92):** `56,579 + 606,874 = 663,453 B` (`~648 KB` won back, `sal-head.rough.glb` -> `~2.73 MB`), with **`0.000 mm` move** on band, teeth, and every other vertex.
