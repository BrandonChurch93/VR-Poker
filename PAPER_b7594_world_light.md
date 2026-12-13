LINES READ: src/world/lights.ts:889-994,1067-1090,1345-1371,1506-1532; config/look.json:25-45,107-108; node_modules/three ShaderChunk.lights_physical_pars_fragment & ShaderChunk.lights_fragment_begin (all on 07307998).

# B7594 — World Light Builder Paper (Zero Starts, File-Only)

- **Base commit**: `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`origin/agent/whole-game-upper`)
- **Scope**: Paper only; zero starts; nothing under `src`, `config`, or `tests`; nothing named, offered, or laid; no bar MET.
- **Guard check** (MEASURED): All hashes, counts, and names in B7594 match `PAPER_b7588_world_light.md` (`5943afdfab023cf5c104ef41270399b47a55e22c`).

## 7(i) One change in a served text to hold the peak at 0.952 and move reach alone (MEASURED)

In `src/world/lights.ts:1511`, the injected wrap line is:
```glsl
float hw = HEAD_WRAP_W * uHeadWrapScale;
float dotNLWrap = clamp( ( dot( geometryNormal, directLight.direction ) + hw ) / ( ( 1.0 + hw ) * ( 1.0 + hw ) ), 0.0, 1.0 );
```
For `dot = dot(geometryNormal, directLight.direction)`:
- Terminator (zero crossing): `dot = -hw`.
- Front-facing peak (`dot = 1.0`): `(1 + hw) / (1 + hw)^2 = 1 / (1 + hw)`. At `hw = 0.05` (`l.890`), the peak is `1 / 1.05 = 0.95238` (`0.952`); at `hw = 0.5`, the peak drops to `1 / 1.5 = 0.66667` (`0.667`).

**Answer**:
- **Changing `l.890` alone (`HEAD_WRAP_BY_MAT.donnie_clay_face`)**: **NONE** — `l.890` feeds a single scalar `hw` into both `+ hw` (reach) and `1 / ((1 + hw) * (1 + hw))` (peak = `1 / (1 + hw)`), so no edit to `l.890` alone can move reach without also moving the peak.
- **Changing `src/world/lights.ts:1511` alone (ONE single-line change in the served text, leaving `l.890` at `0.05`)**: **YES**. Replacing the `hw` factor and denominator on line `1511` so `hw` is the desired wrap reach (e.g. `float hw = 0.5 * uHeadWrapScale;`) and the denominator is `( 1.0 + hw ) * 1.05` instead of `( 1.0 + hw ) * ( 1.0 + hw )` gives:
  - `dotNLWrap = clamp( ( dot( geometryNormal, directLight.direction ) + hw ) / ( ( 1.0 + hw ) * 1.05 ), 0.0, 1.0 );`
  - At `dot = 1.0`, `(1.0 + hw) / ((1.0 + hw) * 1.05) = 1.0 / 1.05 = 0.95238` (`0.952`) for any `hw > 0`.
  - At `dot = -hw`, `dotNLWrap = 0.0` (reach moves to `-0.5` when `hw = 0.5`).
  - At `uHeadWrapScale = 0` (`lamp = 0`), `hw = 0.0` and the branch `hw > 0.0 ? ... : irradiance` still falls back unchanged to `irradiance`.
  - Note: this holds the peak at `0.952` and moves the zero-crossing to `-hw`, and because the linear ramp from `(-hw, 0)` to `(1, 0.95238)` sits strictly above the ramp from `(-0.05, 0)` to `(1, 0.95238)` at every `-hw < dot < 1`, it also increases diffuse response across the terminator-to-front slope (it removes the `1 / (1 + hw)` energy-conservation drop).

## 7(ii) Which lights take the wrap of l.890 on Donnie's head, and which have a cone widened by l.989 (MEASURED)

**Mechanism by file**:
- `src/world/lights.ts:1506-1514` patches `RE_Direct_Physical` inside `THREE.ShaderChunk.lights_physical_pars_fragment` on Donnie's head material (`manKey === "donnie"`, `l.1346`).
- In `node_modules/three` `THREE.ShaderChunk.lights_fragment_begin`, `RE_Direct` (`RE_Direct_Physical`) is called for every **PointLight**, **SpotLight**, and **DirectionalLight** in the scene, and is **not** called for **HemisphereLight** (which goes through `RE_IndirectDiffuse` / `getHemisphereLightIrradiance`).
- `src/world/lights.ts:989` sits inside `placeMenSpot`, which is called only at `src/world/lights.ts:1073,1075` in the loop `for (const seat of SEAT_NAMES)` (`["sal", "vince", "donnie"]`) for `men[seat].top` and `men[seat].fill` — those 6 `SpotLight`s and nothing else.

| Light | Class (`lights.ts` line) | Takes wrap of `l.890` on Donnie's head? | Cone widened by `l.989`? |
|---|---|---|---|
| Donnie's own top (`world.light.man-top-donnie`) | `SpotLight` (`925, 958`) | **YES** (`SpotLight` -> `RE_Direct_Physical`) | **YES** (`placeMenSpot` at `1073`) |
| Donnie's own fill (`world.light.man-fill-donnie`) | `SpotLight` (`925, 959`) | **YES** (`SpotLight` -> `RE_Direct_Physical`) | **YES** (`placeMenSpot` at `1075`) |
| A1 `world.light.fill` | `HemisphereLight` (`967`) | **NO** (`RE_IndirectDiffuse`, never `RE_Direct_Physical`) | **NO** (not a `SpotLight`; not passed to `placeMenSpot`) |
| A2 `world.light.lamp-bounce` | `HemisphereLight` (`969`) | **NO** (`RE_IndirectDiffuse`, never `RE_Direct_Physical`) | **NO** (not a `SpotLight`; not passed to `placeMenSpot`) |
| A3 `world.light.lamp` | `SpotLight` (`906`) | **YES** (`SpotLight` -> `RE_Direct_Physical`) | **NO** (cone set at `906` from `liveLampCone(g.lamp)`; not passed to `placeMenSpot`) |
| A4 `world.light.neon` | `PointLight` (`962`) | **YES in shader (`PointLight` -> `RE_Direct_Physical`), 0 at Donnie at `lamp = 1`** (`reachWhenLitM = 1.65 m` at `config/look.json:108`, `lights.ts:1078-1081` vs Donnie `>= 2.15 m`) | **NO** (`PointLight`; not passed to `placeMenSpot`) |
| A5 `world.light.flare` | `PointLight` (`965`) | **YES in shader if active (`now.flare.level > 0`), 0 when `<= 0`** (removed from `group` at `1088`; whether active at `night.later` seed 3 count 190 is **UNKNOWN** without a run) | **NO** (`PointLight`; not passed to `placeMenSpot`) |
| A6 Other men's spots (`man-top-sal`, `man-fill-sal`, `man-top-vince`, `man-fill-vince`) | 4 `SpotLight`s (`925, 950-955`) | **YES** (all four `SpotLight`s -> `RE_Direct_Physical`) | **YES** (all four placed by `placeMenSpot` at `1073, 1075`) |

- `world.light.lamp-wide` (`916, 972`) has `strength = 0` (`config/look.json:32`) and is not added to `group`. No other light exists in the production table scene (`src/world/lights.ts` is the sole light source for the table scene).
