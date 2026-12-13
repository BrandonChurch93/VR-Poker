# B7762 Item 6 Paper — Least Tree to Offer, Test Forecasts, Rough Sheen Dependence, and Reckoned Tool Bound (Scratch Only, Nothing Offered or Laid)

- **Timestamp (MT)**: `2026-12-13 11:57 AM MST` (`MEASURED`)
- **Branch**: `agent/world-light-b7675-scratch` off `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`STATED`)
- **Status**: Paper only; zero starts, zero edits under `src/`, `config/`, `tests/`, or `pipeline/`; nothing named, offered, or laid; no bar MET (`STATED`).
- **Reads named first (`MEASURED`)**: `src/world/lights.ts` (`l.125, 879, 1638–1654`), `tools/record-film-lab.mjs` (`l.15–35, 117–210`), `tests/world.hand.skin.seat.test.ts`, `tests/world.sal.bodymask.test.ts`, `tests/world.donnie.neckstep.test.ts`, `tests/world.body.skin.test.ts`, `tests/world.lights.test.ts`.

---

## 1. Least Tree to Offer (On Paper Only, Not Typed) (`STATED`)

Two files touched (`11` lines from Item 1 + `1` line from Item 3 = **12 lines** in `src/world/lights.ts`, plus **1 hash line** in `pipeline/look/film-lab-record.json`; `l.125` `DONNIE_NECK_FILL_STRENGTH = 0.4` left untouched; Item 2's 4 neck lines NOT TYPED):

1. **`src/world/lights.ts:879`** (`1` line — Item 1):
   - `mask: "bsSkinMask",` (replaces post-grade `smoothstep(0.18, 0.28, ...) * smoothstep(0.16, 0.22, ...)` on `donnie_painted`).
2. **`src/world/lights.ts:1638–1640`** (`3` lines -> `5` lines — Item 1):
   - `isDonniePainted` hand grade: `vec3(1.526, 1.511, 2.149)` (replaces `vec3(1.16, 1.02, 1.02)`).
   - `entry.man === "donnie"` (film `donnie_clay_skin`) hand grade: `vec3(1.26, 1.19, 1.95)` ramping to `vec3(1.0)` over `smoothstep(0.94, 1.02, vBodySkinWorldPos.y)`.
3. **`src/world/lights.ts:1641–1653`** (`7` lines — Item 1 + Item 3's 1 line at `l.1644`):
   - `const upExpr = "float bsUp = smoothstep(0.05, 0.72, vBodySkinWorldNY) * bsNearFelt;";` (unifies Donnie with normal-Y `bsUp` and widens lower edge `0.32 -> 0.05` to eliminate the pale knuckle-ridge band).
   - `const bounceSide = "";` (enables shadow bounce on Donnie R hand).
   - Remove `bsDonnieL` and `bsDonnieLScale = vec3(2.08, 1.26, 1.58)` from `donnieHandLift`, leaving `bsDonnieNeck` intact.
4. **`pipeline/look/film-lab-record.json`** (`1` hash line — B3478):
   - Rebuilt via `node tools/record-film-lab.mjs` in the same commit (`sha256["src/world/lights.ts"]` updated; Sal and player hand pixels unchanged at `0.0` diff).

---

## 2. Forecast by Test File (`RECKONED`)

| Test File | Forecast With Rebuild | Forecast Without Rebuild | Reason |
|---|---|---|---|
| `tests/world.hand.skin.seat.test.ts` | **GREEN** | **RED** (B3478 hash mismatch) | Checks `sha256["src/world/lights.ts"]` + player hands/cuffs (untouched) |
| `tests/world.sal.bodymask.test.ts` | **GREEN** | **RED** (B3478 hash mismatch) | Checks `sha256["src/world/lights.ts"]` + Sal Lab/rough hands (untouched) |
| `tests/world.donnie.neckstep.test.ts` | **GREEN** | **GREEN** | `DONNIE_NECK_FILL_STRENGTH` (`l.125`), `hfDownCap`, `bsDonnieNeck` untouched |
| `tests/world.body.skin.test.ts` | **GREEN** | **GREEN** | `MEN_BODY_SKIN_GRADE` and `MEN_BODY_SKIN_MATS` untouched |
| `tests/world.lights.test.ts` | **GREEN** | **GREEN** | Lamp/rig constants and geometry untouched |

---

## 3. Which Rows Lean on Rough's Sheen (`MEASURED` & `STATED`)

- **Leans on rough's `w028` sheen (`sheenColorFactor [0.28, 0.28, 0.28]` at `0.28` roughness)**: **ONLY** the `isDonniePainted` rough hand grade `vec3(1.526, 1.511, 2.149)` (`src/world/lights.ts:1639`). If rough keeps the on-disk `[1, 1, 1]` sheen, rough hands will read brighter/paler than our `4.6 / 4.5` IN `w028` measurements; if the men's builder's per-corner `0.28` hand sheen lands, `[1.526, 1.511, 2.149]` aligns directly.
- **Does NOT lean on rough's sheen**: `l.879` (`mask: "bsSkinMask"`), `l.1640` Donnie film hand grade (`vec3(1.26, 1.19, 1.95)`), `l.1641–1653` way Part 2 + `bsUp` `0.05` (`smoothstep(0.05, 0.72, vBodySkinWorldNY)`), and `pipeline/look/film-lab-record.json`.

---

## 4. Bound Reckoned for `tools/record-film-lab.mjs` From Measured Seconds per Still (`MEASURED` inputs & `RECKONED` bound)

- **Measured per-still timings on this host (`1280x720`)**:
  - `1280x720` film still (`v1_film_chg_b7751`, B7751): **`84.73 s`** (`MEASURED`).
  - `1280x720` rough still (`v1_rough_chg_b7751`, B7759): **`18.00 s`** (`MEASURED`).
- **`tools/record-film-lab.mjs` workload (`l.117–210`)**: 2 `1280x720` film stills (`hand.ante` seed 42 `step(2)` + `hand.before-draw` seed 1987 `step(30)` + GPU cuff-mask pass) + 1 `1280x720` rough still (`hand.ante` seed 42 `step(2)`) + Vite/Chromium startup & `skin_measure.py`.
- **Reckoned runtime**: `2 * 85 s + 1 * 18 s + ~25 s = ~213 s` (`RECKONED`).
- **Bound we would ask for**: **`360 s`** for `node tools/record-film-lab.mjs` alone (`~1.7x` headroom), or **`420 s`** for `node tools/record-film-lab.mjs` plus all 5 Vitest files in one start.
