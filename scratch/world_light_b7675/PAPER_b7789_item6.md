# B7789 Item 6(v)–(vi) — Scratch Line Inventory & 3-Step Bet Right-Hand Forecast (On Paper, No Start)

- **Timestamp (MT)**: `2026-12-14 10:05 AM MST` (`MEASURED`)
- **Branch**: `agent/world-light-b7768-neck` off `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`STATED`)
- **Status**: Paper only; zero starts, zero edits under `src/`, `config/`, `tests/`, or `pipeline/`; nothing named, offered, or laid; no bar MET (`STATED`).

---

## 6(v) — Every Scratch Line Held for the Neck and the Hands (`MEASURED`)

### Neck
1. **3-line neck cut — TYPED on scratch (`agent/world-light-b7768-neck`, commit `96d3dfa8f7`, `src/world/lights.ts:1468–1470`)** (first written NOT TYPED in `a2318acf8f` `PAPER_b7780_cut_and_box.md`; supersedes the earlier 4-line cut typed in `e6bbdd63c6`):
   - `l.1468`: `float dnNeckY = 1.0 - smoothstep(-0.170, -0.158, vHeadRestPos.y);`
   - `l.1469`: `float dnNeckMask = dnNeckY * sgMask;`
   - `l.1470`: `diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.554, 0.410, 0.299), dnNeckMask);`

### Hands (ALL NOT TYPED; on paper only)
1. **12-line least-tree hands plan — NOT TYPED (commit `4d72ff3f44`, `PAPER_b7762_tree.md`, referencing `07307998` `src/world/lights.ts`)**:
   - `l.879`: `MEN_HAND_SPECS.donnie_painted` mask (`bsSkinMask`),
   - `l.1638–1639`: `donnieCompExpr` (`[1.526, 1.511, 2.149]` rough / `[1.26, 1.19, 1.95]` film below `y = 0.94`),
   - `l.1641–1653`: `bsUp` / `0.05` inside `bsNearFelt`.
2. **1-line even-tint hand lift — NOT TYPED (commit `c358e5a610`, `PAPER_b7789_plan_and_item5.md`, referencing `07307998` `src/world/lights.ts:1652`)**:
   - Replace `vec3(2.08, 1.26, 1.58)` with `vec3(1.46)` inside `bsDonnieLScale`.
3. **2-line right-hand cap easing scenario — NOT TYPED (commit `c358e5a610`, `PAPER_b7789_plan_and_item5.md`, referencing `07307998` `src/world/lights.ts:220–221`)**:
   - `capStart: 0.08, capKnee: 0.136` (moderate easing) or `capKnee: 0` (cap removal).

---

## 6(vi) — 3-Step Bet Forecast for Donnie's Right Hand (`RECKONED` by Exact Vertex/Shader Sum)

Evaluated on all `652` right-hand skin vertices of `public/assets/men/donnie-body.rough.glb` posed via `seatDonnie` + `donnie.action.push-a-bet.1`, using exact `bsUp = smoothstep(0.24, 0.04, z)`, `bsDonnieL = 1 - bsUp`, `capStart = 0.04, capKnee = 0.068` (at representative pre-cap lit luminance `bsY = 0.20`), and `bsDonnieLScale = mix(1, [2.08, 1.26, 1.58], bsDonnieL)`. Baseline rough skin-cut at step 0 is `[145.4, 100.5, 75.2]` (`[140.6, 94.6, 68.3]` film skin-cut).

| Bet Step | `hand_R` verts `z` `[min, mean, max]` | `% verts > 0.04` | Mean `bsUp` / `bsDonnieL` | Combined cap × lift linear `[R, G, B]` (ratio vs step 0) | Forecast box delta (sRGB vs step 0) | Leading fingertip delta (sRGB at `z_max`) |
|---|---:|---:|---:|---|---|---|
| **Step 0** (rest / start) | `[-0.1942, -0.0711, +0.0047]` | `0.0%` | `1.000 / 0.000` | `[0.439, 0.439, 0.439]` (`1.000x`) | `[0, 0, 0]` | `[0, 0, 0]` |
| **Step 10** (mid-reach) | `[-0.0877, +0.0126, +0.0828]` | `29.4%` | `0.988 / 0.012` | `[0.452, 0.447, 0.449]` (`[1.030, 1.019, 1.023]x`) | **`[+2, +1, +1]`** | `[+12, +4, +6]` |
| **Step 17** (clip peak push) | `[-0.0858, +0.0202, +0.0919]` | `33.9%` | `0.977 / 0.023` | `[0.464, 0.455, 0.458]` (`[1.058, 1.037, 1.045]x`) | **`[+4, +2, +2]`** | `[+18, +6, +9]` |
| **Step 17 + `reachDonnie`** (`+0.070` pile, `+0.05 m` in `z`) | `[-0.0358, +0.0702, +0.1419]` | `75.8%` | `0.860 / 0.140` | `[0.611, 0.540, 0.568]` (`[1.394, 1.231, 1.294]x`) | **`[+24, +10, +9]`** (to `~[169, 111, 84]`) | **`[+55, +24, +26]`** |

### Would the Lift Coming On Show as a Jump? (`RECKONED`)
- **Not a 1-frame snap/discontinuity**: `smoothstep(0.24, 0.04, z)` is `C^1`-continuous with zero slope at `z = 0.04`, so across the raw clip alone (step 0 -> 10 -> 17) the whole-hand shift is only `+2` to `+4` sRGB (imperceptible).
- **Yes, a visible mid-bet warm-red swell when `reachDonnie` pulls the hand onto the `+0.070` pile**: because the cap (`bsUp`) releases **at the same time** the `[2.08, 1.26, 1.58]` red/magenta lift (`1 - bsUp`) ramps on from the same `bsUp` curve, the right hand brightens and reddens by **`~[+24, +10, +9]`** across the hand (and **`~[+55, +24, +26]`** on the leading fingers at `z = +0.142`) over ~0.5 s while grabbing the `+0.070` stack, then dims/cools back as it pulls away.
