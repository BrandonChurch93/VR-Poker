LINES TO READ: src/world/lights.ts:214-224,854,1638-1685; src/main.ts; src/core/headsetgrade.ts:39-80; src/core/sampler.ts:251-300; config/look.json:181-193 (all on 07307998).

# B7613 — World Light Builder Paper (Zero Starts, File-Only)

- **Base commit**: `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`origin/agent/whole-game-upper`)
- **Pre-read commit**: `6dc6c7e` (line ranges named and pushed before reading).
- **Scope**: Paper only; zero starts; nothing under `src`, `config`, or `tests`; no build; no film; nothing named, offered, or laid; no bar MET.
- **Guard check** (MEASURED): All hashes, counts, and names in B7613 match `PAPER_b7612_world_light.md` (`0eab734389ecf375648169cfbbad5b9b60bc5e4b` on `f7bbb4db69`; note `PAPER_b7612_world_light.md` is 39 lines total — 1 line in `f7bbb4d` + 38 lines added in `0eab734`).

## 6(i) Box-by-box check of the men's builder's mask reading in B7613 item 4 (MEASURED by file)

Evaluating `bsUp = smoothstep(0.24, 0.04, z) * bsNearFelt` (`src/world/lights.ts:1643`, where `bsNearFelt = smoothstep(1.02, 0.94, y)` at `l.1683`):

1. **Right colour box (`z = -0.149` to `0.020`)**:
   - `smoothstep(0.24, 0.04, z) = 1.000000` across the entire box (`z <= 0.04` everywhere).
   - **His reading** (*"1.00 over the right box; takes no lift, no bounce and the whole knee"*): **RIGHT**, subject to two unstated gates: `y <= 0.94` (`bsNearFelt = 1`; the right box's `y` is UNKNOWN here — if any pixel has `y > 0.94`, `bsUp < 1`, softening the knee and leaking `(1 - bsUp)` into lift/bounce), `bsSkinMask = 1` (`l.1634`), and `bsY > 0.04` for the knee to engage (`l.1648`).

2. **Left colour box (`z = 0.140` to `0.233`)**:
   - `smoothstep(0.24, 0.04, 0.140) = 0.500000`; `smoothstep(0.24, 0.04, 0.233) = 0.003589` (strictly `0.004` to `0.500`, so `1 - bsUp = 0.500` to `0.996` when `bsNearFelt = 1`).
   - **His reading** (*"0.00 to 0.50 over the left; half to all of the lift and bounce; lift alone does not make the still's ratio"*): **RIGHT on the lift/bounce `z`-weights (50.0% to 99.6%) and RIGHT on his sum**, with **three omissions/caveats by file**:
     - **Omitted the soft knee on the left box**: because `bsUp = 0.004..0.500` (`> 0.001` over the entire left box), the left box ALSO receives **`0.4%` to `50.0%`** of the soft-knee compression (`mix(1.0, bsNew / bsY, bsUp * bsSkinMask)` at `l.1648`) whenever lifted+bounced `bsY > 0.04`.
     - **Shadow-bounce gate**: the left box's bounce is further multiplied by `bsShadow = smoothstep(0.28, 0.01, bsDirectY)` (`l.218-219, 1683`), so where `bsDirectY >= 0.28` bounce is `0` despite `(1 - bsUp) > 0`.
     - **Height & skin-mask gates**: requires `y <= 0.94` (`bsNearFelt = 1`; left hand's middle `y = 0.817` clears this) and `bsSkinMask = 1` (`l.1634`).

## 6(ii) Forecast (not a start) of the ONE start to print each term's share before and after tone curve & grade (RECKONED)

**Cheaper place**: **The men's builder's overhead rough-still print is the cheaper place**, because he already has the exact overhead camera, tick (`38,936`), and two colour boxes wired up (avoiding duplicating his camera/tick/box setup on our side).

**What the ONE start is (zero files edited on disk; nothing granted here)**:
- One rough-tier headless Chromium run (one `vite` dev server + one Chromium instance) using `page.route` in memory to toggle each term on fresh page loads (B5314), printing mean linear `(R, G, B)` and L/R ratios for both colour boxes **before** and **after** tone curve + grade across 5–6 configurations:
  1. **Baseline** (full pipeline, post-tonemap + grade).
  2. **Pre-tonemap & pre-grade linear** (isolates ACES tone curve + `grade.gain = [1.13, 0.93, 0.93]`).
  3. **Lift off alone** (pre + post).
  4. **Knee off alone** (pre + post).
  5. **Bounce off alone** (pre + post).
  6. **All three off** (lift + knee + bounce off, pre + post -> isolates pure lamps + shadows + albedo/specular).

**Exact lines the men's print would need intercepted (via `page.route`, zero tree edits)**:
- `src/world/lights.ts:1652`: replace `vec3(2.08, 1.26, 1.58)` with `vec3(1.0, 1.0, 1.0)` (lift off).
- `src/world/lights.ts:221`: `capKnee: 0` (soft-knee cap off).
- `src/world/lights.ts:217`: `shadowBounce: [0, 0, 0]` (shadow bounce off).
- `config/look.json:182-186`: `"gain": [1, 1, 1]` (post-render grade gain off).
- `src/core/headsetgrade.ts:68,79` (or `renderer.toneMapping = THREE.NoToneMapping`, as in `src/core/sampler.ts:252`): disables ACESFilmic tone curve for pre-tonemap linear read.

**Resource forecast & stop rule (RECKONED)**:
- **Duration**: **`45` to `110` seconds** (1 `vite` start ~5 s + 5–6 rough-tier single-frame captures at ~8–15 s each).
- **Memory floor**: **`>= 1,800 MB`** available RAM (rough tier, no film).
- **Stop rule**: abort immediately if available RAM drops below **`1,600 MB`**, `/` free disk drops below **`1,000 MB`** (B5159), or wall-clock exceeds **`180 s`**.
