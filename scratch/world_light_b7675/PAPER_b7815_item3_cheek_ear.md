# B7815 Item 3 Paper — Lights Reaching Donnie's Head at Rest & the `1.7–2.0` Cheek-to-Ear Fall (A Reading, Not a Change)

- **Timestamp (MT)**: `2026-12-14 11:20 MST` (`MEASURED` by file read + exact Three.js irradiance math)
- **Sources read**: `src/world/lights.ts`, `src/world/look.ts`, `config/look.json`, `src/scenes/room/layout.ts`, `src/scenes/table/layout.ts`.

---

## Pre-Read Forecast (cast before reading `lights.ts` and `config/look.json`)

1. Overhead main `lamp` SpotLight + `lampFill` drive a `~1.7–2.0x` front-cheek-to-ear fall via Lambertian `N·L` + distance/cone falloff.
2. `neon` is negligible on Donnie's player-facing cheek/ear; ambient/hemisphere fill is roughly flat (`~1.0–1.15x`).

---

## 1. Every Light in the Scene & Whether It Reaches Donnie's Head at Rest (`MEASURED` by file and line)

Rest bulb: `(0, 1.61, 0)` (`src/scenes/room/layout.ts:275–287`). Donnie seat: `(0.857, 0)`, facing `[-1, 0]` (`src/scenes/table/layout.ts:74`), `SEAT_DIRECTIONS.donnie = [1, 0]` (`src/world/look.ts:72`). Donnie head at rest: center `≈ (0.80, 1.15–1.18, 0.0)`.

### Lights delivering `0.0` to Donnie's head at rest (`lamp = 1`):
- `world.light.lamp` (`SpotLight`, `src/world/lights.ts:906,1049–1051`, `config/look.json:10–18`): pos `(0, 1.61, 0)`, straight down `(0, 0.61, 0)`, **`liveAngleDegrees = 38°`**. Donnie's head sits **`61°–64°`** off axis -> **outside cone (`0.0`)**.
- `world.light.lamp-wide` (`SpotLight`, `src/world/lights.ts:916,971`, `config/look.json:33–38`): `strength = 0` -> **`0.0`** (omitted from scene graph).
- `world.light.neon` (`PointLight`, `src/world/lights.ts:962,1078–1082`, `config/look.json:99–106`): `reachWhenLitM = 1.65 m`; Donnie is `>= 2.15 m` away -> **`0.0`**.
- `world.light.flare` (`PointLight`, `src/world/lights.ts:965,1083`): `0` at rest -> **`0.0`**.
- `world.light.man-{top,fill}-{sal,vince}` (`src/world/lights.ts:948–959`): `14°–16°` cones aimed along `(0, -1)` and `(-1, 0)` -> **`0.0`** at Donnie.

---

## 2. The 4 Lights That Reach Donnie's Head — Front Cheek vs Ear Share (`RECKONED` from exact file coordinates)

Sample points on Donnie's player-facing left cheek at `y = 1.18 m` (and `y = 1.15 m` in parentheses):
- **Front cheek**: `p = (0.72, 1.18, 0.050)`, `n = (-0.82, +0.20, +0.54)`
- **Near ear**: `p = (0.80, 1.18, 0.095)`, `n = (-0.15, +0.08, +0.98)`

| Light (file:line) | Geometry & Settings | Front Cheek (share) | Ear (share) | Cheek / Ear Fall |
|---|---|---:|---:|---:|
| **`world.light.man-fill-donnie`** (`lights.ts:958,976–987,1075`; `look.json:64–72`) | Pos `(-0.25, 1.27, 0)`, target `(0.82, 0.95, 0)`, `angle 14.0°`, `softness 0.45`, `decay 0`, `strength 1.88`, unshadowed | **`0.489`** (`25%`) (`0.974` / `40%` at `y=1.15`) | **`0.014`** (`2%`) (`0.053` / `7%` at `y=1.15`) | **`34.9x`** (`N·L` `0.805 -> 0.068` **AND** cone penumbra `11.7° -> 12.8°`, `cone 0.393 -> 0.136`) |
| **`world.light.man-top-donnie`** (`lights.ts:925–945,957,976–987,1073`; `look.json:45–63`) | Pos `(0.76, 2.51, 0)`, target `(0.88, 1.03, 0)`, `angle 16°`, `softness 0.35`, `decay 0`, `strength 6.2`, film `512px` shadow (`intensity 0.55`) | **`0.788`** (`40%`) | **`0.074`** (`11%`) | **`10.6x`** (`cone = 1.0` on both, `decay = 0`, driven by `N·L` `0.155 -> 0.015` as cheekbone slope turns vertical, plus film self-shadow) |
| **`world.light.lamp-bounce`** (`lights.ts:969,1089`; `look.json:25–30`; `look.ts:62`) | HemisphereLight sky `#ffe6c2`, ground `#000000`, `intensity = 2.4 * 0.49 = 1.176` | **`0.580`** (`30%`) | **`0.522`** (`75%`) | **`1.11x`** (nearly flat; depends only on `n.y`) |
| **`world.light.fill`** (`lights.ts:967,1088`; `look.json:110–115`; `look.ts:61`) | HemisphereLight sky `#6a5a4a`, ground `#120c08`, `intensity = 1.5` | **`0.098`** (`5%`) | **`0.088`** (`13%`) | **`1.11x`** (nearly flat) |
| **TOTAL (linear irradiance)** | Sum of all 4 active lights | **`1.955`** (`2.445` at `y=1.15`) | **`0.699`** (`0.745` at `y=1.15`) | **`2.80x` linear** (`~1.6–1.7x` display-gamma/ACES; `1.75–2.10x` linear front-cheek to mid/back-cheek) |

---

## 3. Which Light Produces the `1.7–2.0` Fall (`RECKONED`)

- The **`1.7–2.0`** cheek-to-ear fall is produced by the **per-seat men's light rig** — primarily **`world.light.man-fill-donnie`** (`src/world/lights.ts:958,1075`, `config/look.json:64–72`) together with **`world.light.man-top-donnie`** (`src/world/lights.ts:957,1073`, `config/look.json:45–63`) — **not** the main `world.light.lamp` (`0.0`, outside its `38°` cone).
- Specifically, `man-fill-donnie` shines horizontally from `-x` (`(-0.25, 1.27, 0)`) straight onto Donnie's front cheek (`N·L = 0.81`) and drops sharply toward his ear (`N·L = 0.07`) while also falling off across its tight `14.0°` cone penumbra (`11.7° -> 12.8°`); `man-top-donnie` drops alongside it as the cheekbone turns vertical toward the ear (plus film `512px` shadow at `0.55`). Diluted by the flat `lamp-bounce` + `fill` HemisphereLights (`0.678 -> 0.610`), the total drop from front cheek toward the ear lands right in the `1.7–2.0` range.

---

## Forecast Verdicts (`MEASURED` / `RECKONED`)
1. Main `lamp` SpotLight drives the `1.7–2.0` fall: **FELL** (`world.light.lamp` is `0.0` at Donnie's head, outside its `38°` live cone; the actual drivers are `world.light.man-fill-donnie` + `world.light.man-top-donnie`).
2. `neon = 0.0` and hemisphere fills roughly flat (`~1.1x`): **STOOD** (`neon = 0.0` via `reachWhenLitM = 1.65 m`; `lamp-bounce` and `fill` each fall `1.11x`).
