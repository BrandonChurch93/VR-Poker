# B7733 Stop & Item 7 Paper (Scratch Only)

- **Timestamp (MT)**: `2026-12-13 10:46 AM MST` (`MEASURED`)
- **Branch**: `agent/world-light-b7675-scratch` off `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`STATED`)
- **Runner fix commit**: `1ecc1eac2a` (only the two `/men/` path lines in `scratch/world_light_b7675/run_b7730.mjs`) (`MEASURED`)
- **Status**: Item 5 stopped before a still (no third start taken); Item 7(i)–(iii) complete from kept stills and files. Nothing named, offered, or laid; no bar MET (`STATED`).

---

## Item 5 — Stop Report (No Third Start Taken) (`MEASURED`)

- **Pre-launch checks**: `DRY_MATCH_B7730 oldGrade=1 oldBlock=1 oldMask=1 oldNeck=1`; all 5 named paths confirmed (`PATH_OK`); `GATE_I_MEM_MB=5973` (`>= 5,600 MB`); `WROTE_MOD_GLB /tmp/donnie-body.rough.w028.glb bytes=1644272` (`MEASURED`).
- **Stop cause**: `page.waitForFunction(() => Boolean(window.__VR_POKER_CAPTURE__))` timed out at `30,000 ms` (`run_b7730.mjs:98`) — wrong global name (`run_b7727.mjs:119` uses `window.vrPoker && window.vrPoker.ready`) (`MEASURED`).
- **Cleanup & state**: `finally` restored `src/world/lights.ts` to `07307998` and removed `/tmp/donnie-body.rough.w028.glb`; `0` stills drawn; `git diff -- src/ config/ tests/ public/ pipeline/` = `0` bytes; `PGREP_CHROMIUM=0`; no third start taken per B7733 Item 5 (`MEASURED`).
- **Item 6 (new stills / sheet / forecasts)**: None drawn (`0` stills from this stop) (`STATED`).

---

## Item 7(i) — Kept Stills: NO Sheen (`b7711`/`b7713`) and FILM's Sheen (`b7717`) (`MEASURED`)

V1 targets (`+-10.0 / 255`): `donnie_R_hand [152.0, 97.4, 78.1]`, `donnie_L_hand [185.0, 115.1, 91.9]`.

| Sheen Condition | Code State | Hand | Measured RGB | `delta_v1` | `maxAbs` | IN / OUT | Source Paper & Lines |
|---|---|---|---|---|---|---|---|
| **NO sheen** (`donnie_painted` sheen=0) | As-is (`07307998`) | `seat_rough_R` | `[139.3, 93.0, 67.5]` | `[-12.7, -4.4, -10.6]` | `12.7` | **OUT** (R `-12.7`, B `-10.6`) | `PAPER_b7711_result.md` L28 |
| **NO sheen** (`donnie_painted` sheen=0) | As-is (`07307998`) | `seat_rough_L` | `[193.6, 112.0, 81.5]` | `[+8.6, -3.1, -10.4]` | `10.4` | **OUT** (B `-10.4`) | `PAPER_b7711_result.md` L29 |
| **NO sheen** (`donnie_painted` sheen=0) | Scratch chg (`blue 1.75` + way Part 2) | `seat_rough_R` | `[148.4, 99.3, 72.4]` | `[-3.6, +1.9, -5.7]` | `5.7` | **IN** | `PAPER_b7713_result.md` L28 |
| **NO sheen** (`donnie_painted` sheen=0) | Scratch chg (`blue 1.75` + way Part 2) | `seat_rough_L` | `[176.1, 104.3, 71.7]` | `[-8.9, -10.8, -20.2]` | `20.2` | **OUT** (G `-10.8`, B `-20.2`) | `PAPER_b7713_result.md` L29 |
| **FILM sheen** (`[0.25,0.1717,0.1318], 0.50`) | As-is (`07307998`) | `seat_rough_R` | `[142.7, 95.9, 69.7]` | `[-9.3, -1.5, -8.4]` | `9.3` | **IN** | `PAPER_b7717_result.md` L18 |
| **FILM sheen** (`[0.25,0.1717,0.1318], 0.50`) | As-is (`07307998`) | `seat_rough_L` | `[199.0, 118.0, 86.0]` | `[+14.0, +2.9, -5.9]` | `14.0` | **OUT** (R `+14.0`) | `PAPER_b7717_result.md` L19 |
| **FILM sheen** (`[0.25,0.1717,0.1318], 0.50`) | Scratch chg (`blue 1.75` + way Part 2) | `seat_rough_R` | `[150.4, 101.4, 74.1]` | `[-1.6, +4.0, -4.0]` | `4.0` | **IN** | `PAPER_b7717_result.md` L20 |
| **FILM sheen** (`[0.25,0.1717,0.1318], 0.50`) | Scratch chg (`blue 1.75` + way Part 2) | `seat_rough_L` | `[181.2, 109.8, 76.2]` | `[-3.8, -5.3, -15.7]` | `15.7` | **OUT** (B `-15.7`) | `PAPER_b7717_result.md` L21 |

- **Result (`MEASURED`)**: **Neither NO sheen nor FILM's sheen holds both hands IN** as-is or under the scratch change alone — `seat_rough_L` stays OUT in blue (`-20.2` no sheen; `-15.7` film sheen; compare `-14.8` on `w028` in `PAPER_b7722_result.md`).

---

## Item 7(ii) — By Sum on `donnie_painted`: Does `l.879`'s Mask Separate Skin from Cloth? (`MEASURED`)

- **File structure**: `public/assets/men/donnie-body.rough.glb` has **no colour texture** (`TEXTURES: None`, `IMAGES: None`); `donnie_painted` carries **`5,187` linear `COLOR_0` vertices**:
  - **Skin (`1,338` verts, `25.80%`)**: `962` hand vertices `[0.640, 0.307, 0.211]` (`y = 0.71..0.81`) + `376` neck/wrist vertices `[0.680, 0.395, 0.275]` (`y = 0.71..1.22`).
  - **Cloth & non-skin (`3,849` verts, `74.20%`)**: `179` cream satin trim/collar/cuff `[0.835, 0.705, 0.495]` (`3.45%`) + `3,670` jacket/jeans/tee/shoes/leather/brass vertices (`70.75%`).
- **Shader order**: `world.lights:menBodySkinColor` (`l.1662`, `#include <color_fragment>`) multiplies `diffuseColor.rgb` by `bsGrade` using `bsMask` (`l.1634`, which cleanly separates `skin = 1.0000`, `cloth = 0.0000` including `cream = 0.0000`). Then `l.879` (`MEN_HAND_SPECS.donnie_painted`, `l.1754`, `#include <lights_fragment_end>`) evaluates `smoothstep(0.18, 0.28, r - b) * smoothstep(lo, hi, b)` on that post-grade `diffuseColor.rgb`.

| Grade (`l.1639`) | `l.879` Blue Range | Skin Caught (`> 0.01`) | Skin Mean (`hands` / `neck+wrist`) | Cloth Caught (`> 0.01`) | Cloth Mean (`cream` / `other cloth`) |
|---|---|---|---|---|---|
| `rough_base` (`b = 1.02`) | `(0.16, 0.22)` | **`100.00%`** (`1,338/1,338`) | `0.2538` (`0.0102` / `0.8772`) | **`4.65%`** (`179/3,849`) | `0.0465` (`1.0000` / `0.0000`) |
| `rough_base` (`b = 1.02`) | `(0.24, 0.30)` | **`0.00%`** (`0/1,338`) | `0.0000` (`0.0000` / `0.0000`) | **`4.65%`** (`179/3,849`) | `0.0465` (`1.0000` / `0.0000`) |
| `rough_b7730` (`b = 1.30`) | `(0.16, 0.22)` | **`100.00%`** (`1,338/1,338`) | `0.8126` (`0.8943` / `0.6037`) | **`4.65%`** (`179/3,849`) | `0.0465` (`1.0000` / `0.0000`) |
| `rough_b7730` (`b = 1.30`) | `(0.24, 0.30)` | **`25.49%`** (`341/1,338`) | `0.0916` (`0.0000` / `0.3260`) | **`4.65%`** (`179/3,849`) | `0.0465` (`1.0000` / `0.0000`) |

- **Result (`MEASURED`)**: **No — `l.879` does NOT cleanly tell skin from cloth.** At **both** `(0.16, 0.22)` and `(0.24, 0.30)`, it catches **`100.00%` of `donnie_painted`'s cream satin cloth (`179` verts, `4.65%` of all cloth, `[0.835, 0.705, 0.495]`, `r - b = 0.340, b = 0.495`)** at weight `1.0000`. Meanwhile, at `(0.24, 0.30)` + `b = 1.30`, it zeroes hands (`0.0000`) while still catching `32.6%` of the wrist/neck skin cluster (`[0.680, 0.395, 0.275]`).

---

## Item 7(iii) — By Sum, Term by Term: Bare Neck Excess Once `DONNIE_NECK_FILL_STRENGTH = 0.0` (`MEASURED` & `RECKONED`)

- **Observed bare neck `[1090, 315, 1126, 328]` vs V1 `[135.1, 74.2, 45.0]`** (linear `[0.2427, 0.0689, 0.0262]`):
  - Rough (`w028`): `[176.7, 113.9, 83.5]` -> linear `[0.4380, 0.1680, 0.0876]` (`+0.1953 R, +0.0991 G, +0.0613 B`; ratios `1.81x R, 2.44x G, 3.34x B`).
  - Film (`07307998`): `[175.3, 114.9, 85.5]` -> linear `[0.4303, 0.1711, 0.0919]` (`+0.1877 R, +0.1023 G, +0.0657 B`; ratios `1.77x R, 2.49x G, 3.50x B`).
- **Term-by-term breakdown once `DONNIE_NECK_FILL_STRENGTH = 0.0`**:
  1. **`l.1652` neck fill removed (`0.40 -> 0.0`)**: removes `dc_neck * uBodySkinLamp * 0.40 * bsShadow` — bounded above by **`[0.1556, 0.0763, 0.0336]`** linear even if `bsShadow = 1.0` (and smaller wherever front-neck `bsDirectY > 0.01`), leaving at least **`[+0.0397, +0.0228, +0.0277]`** linear excess (`1.16x R, 1.33x G, 2.06x B` over V1, still OUT).
  2. **Un-capped direct overhead lamp & key lights (`reflectedLight.directDiffuse`)**: At `y > 1.02`, `bsNearFelt = smoothstep(1.02, 0.94, y) = 0.0` (`l.1683`), so `bsUp = 0.0` (`l.1643`) and **`bsCapScale` (`l.1648`) is `1.0` (OFF)** — direct light is never highlight-compressed on the neck.
  3. **High neck albedo x grade (`diffuseColor.rgb`)**: Rough neck vertices (`[0.680, 0.395, 0.275]`, brighter/bluer than hand vertices `[0.640, 0.307, 0.211]`) x `grade * roughComp` (`[0.572, 0.619, 0.623]`) yield linear albedo **`[0.3890, 0.2446, 0.1714]`** (blue `0.1714`, driving the `3.34x–3.50x` blue ratio over V1); film `donnie_clay_skin * [0.65, 0.72, 0.76]` lands within `~1.5 / 255`.
  4. **Room indirect diffuse (`reflectedLight.indirectDiffuse`, excl. `l.1652` & `shadowBounce`)**: `shadowBounce` is `0.0` on the neck (`bsNearFelt = 0`), leaving cool/neutral hemisphere + ambient + envMap indirect bounce lifting G and especially B on the shaded neck curve.
  5. **`MEN_HAND_SPECS` (`l.879`) rough vs film split**: On film (`mask: null`), `vec3(0.760, 0.645, 0.525)` applies at `1.0`; on rough (`y > 1.02`, `dc = [0.389, 0.245, 0.171]`), `l.879` evaluates to `0.029` (nearly off), roughly offset by `roughComp` `[0.88, 0.86, 0.82]`.
  6. **Sheen grazing lift (rough only)**: Reduced from white sheen (`1.0, 0.28`) to `w028` (`0.28, 0.28`), leaving rough neck (`[176.7, 113.9, 83.5]`) matched to film (`[175.3, 114.9, 85.5]`).
