# B6913 — Step (3): Smoke in `budget`'s Rough Sample & Cost of `preview` and `film` Alone (On Paper, By File)

- Standing top: `0743e0b4e` (all files cited below match `0743e0b4e`).
- Headset: UNKNOWN. The 5 s limit stays NOT MET on software drawing and UNKNOWN on a headset.

---

## 1. What the smoke draws in a rough sample of `npm run budget` (`1,963 ms` of `2.83 s` draw)

`tools/budget.mjs:18` runs `preset = "phase0.throw"` — the **Phase 0 heavy test scene** (`src/scenes/phase0/scene.ts`), **not** the live game room (`src/world/smoke.ts`).

### Geometry & draw calls (STATED by file: `src/scenes/phase0/scene.ts:373-400`, `config/look.json:122-123`)
- `look.smoke.layers = 24`: builds **24 vertical quads** (`PlaneGeometry(6, 3.2, 1, 1)` = `6 m × 3.2 m`, `y = 1.5 m`), spaced from `z = -0.35 m` to `z = -3.05 m` between the seat and the far wall, merged into **1 mesh / 1 draw call (48 triangles)** (`transparent: true`, `depthWrite: false`, `side: THREE.DoubleSide`, custom premultiplied-alpha blending, `renderOrder = 10`).
- Because all 24 quads span the full viewport, every pixel is shaded up to **24× per sample** — across 4 samples at `1280×720` in `rough`, up to `24 × 921,600 × 4 ≈ 88.5 million` fragment evaluations per frame.

### Fragment shader work per fragment (STATED by file: `src/scenes/phase0/scene.ts:21,59-106`)
- Loops over `maxDisturbances = 8` (`pushAt[8]`, `pushBy[8]`), evaluating `exp(-dot(...))` for each active disturbance.
- Evaluates **3 octaves of 3D value noise** (`noise(q)`, `noise(q * 2.1 + 4.0)`, `noise(q * 4.3 + 9.0)`), where each `noise()` calls `hash(vec3)` **8 times** = **24 3D `hash()` evaluations** + trilinear `mix()` per fragment.
- Evaluates `exp(...)` for the lamp cone, neon inverse-distance falloff, `smoothstep` height envelope, and premultiplied alpha output.
- On SwiftShader (CPU software rasterizer), fragment throughput is strictly CPU-bound, so this 24-layer procedural 3D-noise overdraw accounts for **`1,963 ms`** (`1.96 s`) of the `2.83 s` draw time (`~69%` of draw; `2.86 s` total frame time) in `rough@1280x720` (MEASURED on `0743e0b4e`, `out/work/budget/budget.json`), and similarly `6.02 s` of `9.66 s` draw (`~62%`) in `preview@1280x720` (MEASURED on `e705dfa18`, same file).

### Contrast with live game smoke (STATED by file: `src/world/smoke.ts:167-250`, `config/look.json:124-165`)
- The live game room does **not** use `src/scenes/phase0/scene.ts`'s 24-layer 3D-noise walls.
- `src/world/smoke.ts` draws **2 draw calls**:
  1. `world.smoke.sheets`: **8 instanced horizontal discs** (`1.35 m` diameter, `40`-segment circle, `y = 1.35–1.56 m` under the lamp — small screen footprint) sampling **2 2D texture lookups** (`uShapes`) per fragment (no 3D `noise()`, no disturbance loop).
  2. `world.smoke.threads`: **2 instanced thin ribbons** rising from cigar/ashtray tips, also 2 2D texture lookups per fragment.

### Does the `1,963 ms` / `2.83 s` share say anything of a headset, or stay UNKNOWN?
- **UNKNOWN** on a headset, for two independent reasons:
  1. **Different scene and shader**: `1,963 ms` measures the Phase 0 test scene's 24 full-screen procedural 3D-noise layers (`src/scenes/phase0/scene.ts`), which are not drawn in live play (`src/world/smoke.ts`).
  2. **Different hardware**: SwiftShader CPU rasterization has different fragment/ALU/overdraw scaling than a standalone headset's tiled GPU (hardware texture units, stereo rendering, MSAA/foveation, fill-rate vs draw-call balance). Software draw shares do not transfer to a headset.

---

## 2. What one read of `budget`'s `preview` and `film` alone would take (STATED by file + prior `e705dfa18` per-frame numbers in `out/work/budget/budget.json`)

`tools/budget.mjs:23-27,54-93` supports `--only preview` and `--only film` separately and caches finished cases in `out/work/budget/budget.json` (`rough@1280x720` is already cached for `0743e0b4e`).

### `npm run budget -- --only preview` (14 full-size frames at `1280×720`, `4` samples, `film` assets, `parts: 2`)
- Browser/server launch + page load: `~3–5 s` + `1.08 s`
- Tiny warm frame (`64×36`): `~3.43 s`
- 4 timed frames (`1280×720`): `~38.6 s` (`9.77 + 9.67 + 9.49 + 9.71 s`)
- `parts: 2` ablation loop (`tools/budget.mjs:80-93`, 3 parts × [1 uncounted warm + 2 timed] + 1 restore frame = 10 full-size frames):
  - `heads` off (`3 × ~8.07 s`): `~24.2 s`
  - `smoke` off (`3 × ~3.56 s`): `~10.7 s`
  - `shadows` off (`3 × ~8.02 s`): `~24.1 s`
  - Restore frame (`line 92`, `1 × ~9.69 s`): `~9.7 s`
- **Total for `preview` alone**: **`~115–120 s` (~2 min)** (OVER `75 s` — stays on paper until lead's word).

### `npm run budget -- --only film` (3 full-size frames, `16` samples, `film` assets, `parts: 0`)
- Browser/server launch + page load: `~3–5 s` + `1.07 s`
- Tiny warm frame (`64×36`): `~10.03 s`
- `film@1280x720` (`2` frames): `~76.7 s` (`37.68 + 39.05 s`)
- `film@2720x1530` (`1` frame): `~132.8 s`
- **Total for `film` alone**: **`~224–228 s` (~3 min 45 s)** (OVER `75 s` — stays on paper until lead's word).

### Combined `preview` + `film` (resuming from cached `rough@1280x720` on `0743e0b4e`)
- **`~340–350 s` (~5 min 45 s)** total across both tiers (neither tier fits under `75 s`).
- Note: on `e705dfa18`, the lead's words apply wherever `e705dfa18` is named: on this renderer the wait is moved before the offer, about 5.3 to 5.6 s of it, not removed.
