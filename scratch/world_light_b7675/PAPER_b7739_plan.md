# B7739 Plan Paper — Item 5(i)–(iv) (Scratch Only)

- **Timestamp (MT)**: `2026-12-13 10:51 AM MST` (`MEASURED`)
- **Branch**: `agent/world-light-b7675-scratch` off `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`STATED`)
- **Status**: Reading & sums only; nothing named, offered, or laid; no bar MET (`STATED`).

---

## Item 5(i) — GUARD: Why the Men's Builder Got `0.94` vs Our `0.0102` (`b = 1.02`) and `0.8943` (`b = 1.30`) (`MEASURED` by file read)

- **`src/world/lights.ts:1660–1672`** (`world.lights:menBodySkinColor`, injected at `#include <color_fragment>`): overwrites `diffuseColor.rgb` in place:
  `diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * bsGrade, bsMask);`
- **`src/world/lights.ts:1752–1757`** (`world.lights:menHandLight`, injected at `#include <lights_fragment_end>`): runs **AFTER** `#include <color_fragment>`, so `l.879` reads the **post-`bsGrade` `diffuseColor.rgb`**, NOT the raw stored `COLOR_0` (`[0.640, 0.307, 0.211]`):
  - Raw stored `COLOR_0` (`r - b = 0.429, b = 0.211`): `smoothstep(0.18, 0.28, 0.429) * smoothstep(0.16, 0.22, 0.211) = 1.000 * 0.9426 = 0.9426` (the men's builder's `0.94`).
  - Actual post-`bsGrade` `diffuseColor.rgb` at `b = 1.02` (`[0.4826, 0.2255, 0.1636]`, `r - b = 0.3190, b = 0.1636`): `1.000 * 0.0102 = 0.0102` (dormant!).
  - Actual post-`bsGrade` `diffuseColor.rgb` at `b = 1.30` (`[0.4826, 0.2255, 0.2085]`, `r - b = 0.2741, b = 0.2085`): `0.990 * 0.903 = 0.8943` (woke up, causing B7727's measured `-7.6` green drop on `seat_rough_L`).

---

## Item 5(ii) — Revised Plan by Sum on All `5,187` Vertices (`MEASURED` & `RECKONED`)

- **Does B7733 2 (`l.879` `(0.24, 0.30)` + `l.1639` `1.30`) stand?**: **NO.** In B7733 7(ii) we found `l.879` at `(0.24, 0.30)` still catches **`100.00%` of the `179` cream satin cloth vertices** (`4.65%` of all cloth) at weight `1.0000` AND catches `32.6%` of the wrist/neck cluster while leaving hands at `0.0000`.
- **Revised plan that stands (`bsSkinMask` in place of `l.879` + rough hand grade compensation + `l.125 = 0.16`)**:
  1. **`lights.ts:879`** (`MEN_HAND_SPECS.donnie_painted.mask`): replace colour-threshold mask with **`"bsSkinMask"`** (already declared at `#include <common>` `l.1658` and set from `l.1634` at `#include <color_fragment>` `l.1667` before `menHandLight` runs at `l.1754`).
  2. **`lights.ts:1639`** (rough hand grade, film left at `vec3(1.16, 1.10, 1.75)`): because `bsSkinMask = 1.0` activates `MEN_HAND_SPECS.donnie_painted` (`vec3(0.760, 0.675, 0.605)`) on hands (matching film's `donnie_clay_skin`), scale rough hand grade by `1 / [0.760, 0.675, 0.605]` from `[1.16, 1.02, 1.30]` -> **`vec3(1.526, 1.511, 2.149)`** (and keep the way's Part 2 at `l.1641–1656`).
  3. **`lights.ts:125`**: `DONNIE_NECK_FILL_STRENGTH = 0.4 -> 0.16` (lowest value passing `tests/world.donnie.neckstep.test.ts:48` `> 0.15`).
- **Share caught across all `5,187` vertices of `donnie_painted` (rough) and film (`donnie_clay_skin`, `mask: null`)**:
  - **Rough (`bsSkinMask`, `l.1634`)**: `hands` (`962`): **`100.00%` (`1.0000`)**; `neck/wrist` (`376`): **`100.00%` (`1.0000`)**; `cream cloth` (`179`): **`0.00%` (`0.0000`)**; `other cloth` (`3,670`): **`0.00%` (`0.0000`)** (`MEASURED` by sum).
  - **Film (`donnie_clay_skin`, `mask: null`)**: skin-only mesh, **`100.00%` (`1.0000`)** skin, **`0.00%`** cloth (unchanged by this plan) (`MEASURED`).
- **Forecasts with bands (`w028` + revised plan, `RECKONED`)**:
  - `seat_rough_R`: **`[150.1, 101.9, 82.8]`** (`+-3.0 / +-3.0 / +-3.5`, `delta_v1 [-1.9, +4.5, +4.7]`, **IN**).
  - `seat_rough_L`: **`[179.9, 109.6, 84.5]`** (`+-3.0 / +-3.0 / +-3.5`, `delta_v1 [-5.1, -5.5, -7.4]`, **IN**).
  - `over_rough_L [2360,330,2600,450]`: **`[177.5, 105.7, 80.5]`** (`+-4.0 / +-4.0 / +-4.5`).
  - `bare_neck [1090,315,1126,328]`: **`[148.0, 89.0, 60.0]`** (`+-10.0 / +-10.0 / +-10.0`, down `~[-29, -25, -24]` from `[176.7, 113.9, 83.5]` via `MEN_HAND_SPECS` turning on at `1.0` on rough neck + `l.125 = 0.16`, still **OUT** in G/B vs V1 `[135.1, 74.2, 45.0]`).
  - `R_cuff (n=509)`: **`[11.9, 10.6, 8.7]`** (`+-0.5`, unchanged `0.0` — black satin cloth has `bsSkinMask = 0.0`).
  - `L_cuff/lapel (n=3,434)`: **`[22.9, 20.4, 16.5]`** (`+-0.5`, unchanged `0.0` — black satin cloth has `bsSkinMask = 0.0`).
- **Tests of record turned red by this plan**: **`0` rows turned red** (`MEASURED` by file read):
  - `tests/world.body.skin.test.ts:93–102` checks `bsSkinMask`, `menBodySkinV3`, `smoothstep(0.54, 0.60, diffuseColor.r)`, and hardcoded Dec 6 `MEASURED` — stays GREEN.
  - `tests/world.donnie.neckstep.test.ts:48–49` checks `DONNIE_NECK_FILL_STRENGTH > 0.15` (`0.16 > 0.15`) and `< 0.75` — stays GREEN.
  - `tests/world.hand.skin.seat.test.ts` & `tests/world.sal.bodymask.test.ts` — untouched, stay GREEN.

---

## Item 5(iii) — Where the `179` Cream Vertices Lie & Whether Cuff/Lapel Boxes Lie on Them (`MEASURED`)

- In `public/assets/men/donnie-body.rough.glb`, mesh `2` (`donnie_body`, `donnie_painted`) contains `179` cream vertices (`[0.835, 0.705, 0.495]`) spanning `x=[-0.369, 0.369], y=[0.722, 1.111], z=[-0.038, 0.309]` — matching the exact envelope of mesh `1` (`donnie_sleeves`, `donnie_cloth_satin_cream`, `1,016` verts, `x=[-0.369, 0.369], y=[0.675, 1.111], z=[-0.039, 0.309]`):
  - `68` left arm/cuff/seam (`x > 0.20`), `69` right arm/cuff/seam (`x < -0.20`), `42` center collar/shoulder/pocket trim (`|x| <= 0.20`).
  - They are the **sleeve/cuff/collar/pocket seam-border vertices** baked into `donnie_body`, while the main cream sleeves and pockets live in the separate `donnie_sleeves` draw.
- **Do `R_cuff` (`n=509`) and `L_cuff/lapel` (`n=3,434`) lie on those `179` cream vertices?** **NO.** In `v1_rough_base_w028.png` they measure `[11.9, 10.6, 8.7]` and `[22.9, 20.4, 16.5]` (`PAPER_b7727_result.md`) — **black satin jacket/lapel/cuff trim** (`[0.006..0.008]` in `donnie_painted`), NOT bright cream `[0.835, 0.705, 0.495]`.

---

## Item 5(iv) — `run_b7730.mjs` Set WHOLE Beside `run_b7727.mjs` (`MEASURED`)

Every difference between `run_b7730.mjs` (`1ecc1eac2a`) and `run_b7727.mjs` (last runner that drew all 4 stills cleanly in `100.22 s`), marked **`MEANT`** or **`to MEND`**, with the `src/` line setting what each wait asks for:

| Area | `run_b7727.mjs` (working) | `run_b7730.mjs` (`1ecc1eac2a`) | Mark | `src/` Authority |
|---|---|---|---|---|
| Vite server & Chromium launch (`l.9–10, 88–98`) | In-process Vite `createServer(...)` + `launch()` from `tools/lib/browser.mjs` | Spawned `npx vite` + raw `chromium.launch()` | **`to MEND`** (clone `run_b7727.mjs` verbatim) | `tools/lib/browser.mjs` |
| Floors & time bound (`l.21–48, 156–164`) | `MANIFEST.sha256` check, `checkFloors()` (`3000 MB`, `1000 MB`, `235 s`), `memLeast/rootLeast/shmLeast` | Missing `dfAvailMB`, `MANIFEST` check, `BOUND_MS` | **`to MEND`** (clone `run_b7727.mjs`) | — |
| Ready wait (`l.118–120`) | `page.goto(..., { waitUntil: "load", timeout: 90000 })`, `waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 90000 })`, `evaluate(() => window.vrPoker.ready)` | `waitUntil: "domcontentloaded"`, `window.__VR_POKER_CAPTURE__` (**STOP CAUSE**) | **`to MEND`** (clone `run_b7727.mjs`) | **`src/main.ts:193`** sets `(window as unknown as { vrPoker: Api }).vrPoker = api;` (`src/capture/api.ts:356` `vrPoker.ready`) |
| Camera / stepping / still (`l.84–86, 122–137`) | `shotV1` (`hand.before-draw`, `tick 33`, `room.v1`) & `shotOver` (`night.first`, `tick 38936`, `autoplay`, `CAM_OVER`, `setCaptions(false)`, `still("eyes")`) | Wrong `cap.setCamera("room.over")` / `cap.stepTo()` / `page.screenshot()` | **`to MEND`** (clone `run_b7727.mjs`) | `src/capture/api.ts` (`setAutoplay`, `step`, `setCaptions`, `setCamera`, `still`, `state`) |
| Output dir & shot names (`l.17, 170, 177`) | `OUT = "/dev/shm/b7727_out"`, `v1_rough_chg_w028_b130` | `OUT = "/dev/shm/b7730_out"`, `v1_rough_chg_b7739` / `over_rough_chg_b7739` | **`MEANT`** | — |
| `lights.ts` patch (`l.13–14, 173–176`) | `OLD_GRADE -> NEW_GRADE_B130`, `OLD_BLOCK -> NEW_BLOCK` | `OLD_GRADE -> vec3(1.526, 1.511, 2.149)` (film untouched `1.75`), `OLD_BLOCK -> NEW_BLOCK`, `OLD_MASK -> "bsSkinMask"`, `OLD_NECK -> 0.16` | **`MEANT`** | `src/world/lights.ts:125, 879, 1638–1656` |
| Measurement block (`l.179–258`) | Python `b7727_measure.json` | Same Python measurement updated for `b7739` filenames | **`MEANT`** | — |
