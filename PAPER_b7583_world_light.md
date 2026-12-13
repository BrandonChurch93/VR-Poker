# B7583 — World Light's Paper (on paper alone; zero starts; nothing under src/config/tests; nothing named, offered, or laid)

Date: Dec 13, 2026 (MT)
Base commit read: `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`origin/agent/whole-game-upper`).

## 6. Terms that light (or grade) Donnie's head without moving with `seats.donnie` (MEASURED by file; zero starts)

### A. Scene lights that do not read `seats.donnie` (`src/world/lights.ts`)

1. **`world.light.fill` (`HemisphereLight`)** — `src/world/lights.ts:967-968, 1091` (`config/look.json` `lightGroups.fill`, `live = 1.5`).
   - Scales with neither `seats.donnie` nor `now.lamp` (constant `1.5`).
   - **Place gate**: none (whole scene; hemisphere weighted by surface normal).
2. **`world.light.lamp-bounce` (`HemisphereLight`)** — `src/world/lights.ts:969-970, 1092` (`config/look.json:24-30`, sky `#ffe6c2`, ground `#000000`, `intensity = now.lamp * 2.4 * 0.49 = 1.176`).
   - Scales with `now.lamp` alone, not `seats.donnie`.
   - **Place gate**: none (whole scene; upward-facing surfaces by world normal).
3. **`world.light.lamp` (`SpotLight`)** — `src/world/lights.ts:909-915, 1043-1058` (`config/look.json:10-23`, `liveAngleDegrees = 38`, `liveSoftness = 0.22`, `liveScale = 0.43`, `intensity = now.lamp * 2.4 * 3.98 * 0.43 = 4.107`).
   - Scales with `now.lamp` alone, not `seats.donnie`.
   - **Place gate**: `38 deg` half-angle cone pointing straight down from `now.bulb` (whether any outer edge reaches a given point on Donnie's head is **UNKNOWN** without a run).
4. **`world.light.neon` (`PointLight`)** — `src/world/lights.ts:962-964, 1078-1082` (`config/look.json` `lightGroups.neon`, `distance = lerp(reachM, reachWhenLitM, now.lamp)`).
   - Scales with `now.neon` and `now.lamp`, not `seats.donnie`.
   - **Place gate**: distance sphere around `neonAt` (whether it reaches a given patch on Donnie's head is **UNKNOWN** without a run).
5. **`world.light.flare` (`PointLight`)** — `src/world/lights.ts:965-966, 1083-1090` (`intensity = 1.6 * now.flare.level`, `distance = 6`).
   - Scales with `now.flare.level` alone (`0` at rest), not `seats.donnie`.
   - **Place gate**: `6 m` distance sphere around `now.flare.tip`.
6. **Other men's spots (`men.sal.{top,fill}`, `men.vince.{top,fill}`)** — `src/world/lights.ts:950-956, 1069-1075`.
   - Scale with `seats.sal` / `seats.vince`, not `seats.donnie`.
   - **Place gate**: their own spot cones (whether any spill reaches Donnie's head is **UNKNOWN** without a run).

### B. Shader-injected terms on Donnie's head that scale with `now.lamp` alone or are fixed constants (`src/world/lights.ts`)

1. **Head felt bounce (`headSkinLight` indirect fill)** — `src/world/lights.ts:157-169, 1504, 1525-1531`.
   - Adds `diffuseColor.rgb * (uHeadFeltLamp * 0.14) * (hfShadow * hfFelt * hfDownCap * hfPitchCap * hfMouthOut)`.
   - `uHeadFeltLamp = lampColour * min(1, now.lamp)` (`1526-1527`), independent of `seats.donnie`. Note: `hfShadow` (`shadowHi 0.24..shadowLo 0.015`) reads post-seat `directDiffuse`, so lowering `seats.donnie` does **not** dim this term — it leaves it unchanged in deep shadow (`hfShadow = 1`) and **increases** it in mid-lit regions.
   - **Place gate**: whole `donnie_clay_face` mesh outside `mouthBox` ellipsoid `[0.0, -0.084, 0.010, 0.036, 0.012, 0.018]` in `vHeadRestPos` (`168, 1504`), weighted by normal toward table centre `(0, 0.72, 0)` (`feltLo 0.20..feltHi 0.64`), `downCap 0.55`, `pitchFade 0.85`, and `hfShadow`.
2. **Donnie brow-band fill (`donnieBrowSnippet`)** — `src/world/lights.ts:86-87, 1408-1410, 1525-1531`.
   - Adds `diffuseColor.rgb * (uHeadFeltLamp * [1.08, 0.96, 0.9] * 0.12 * dbShade) * dbMask`, where `uHeadFeltLamp` scales with `now.lamp` alone (not `seats.donnie`), though `hfShadow` and `dbShade` read post-seat `reflectedLight`.
   - **Place gate**: `vHeadRestPos` box `y` in `[0.008, 0.048]`, `z > -0.005`, `|x| < 0.102`, plus warmth (`diffuseColor.r - diffuseColor.b`) and `hfShadow` (`1410`).
3. **Donnie eye cornea specular point (`eyesPoint` / `uEyeBulbColor`)** — `src/world/lights.ts:397-409, 1093-1109`.
   - `uEyeBulbColor = lampColour * now.lamp * eyeCfg.strength` (`1103-1104`), independent of `seats.donnie`.
   - **Place gate**: built eyeball meshes (`donnie_clay_eye`, tagged by `tagBuiltEyes`, `1098`), cornea specular lobe.
4. **Donnie eye sclera target pull (`DONNIE_EYE_SCLERA_TARGET` / `donnieShade`)** — `src/world/lights.ts:340-341, 411-433, 596-609, 1105`.
   - `uEyeLamp = now.lamp` (`1105`), pulling sclera toward fixed `wTarget = [0.76, 0.56, 0.40] * wLidShade * wSideShade` (`427-428`), independent of `seats.donnie` (~96% compensated against `wBase` changes).
   - **Place gate**: `donnie_clay_eye` sclera (`smoothstep(0.22, 0.34, diffuseColor.g)` at `415`, `wSpecHold` at `417`), modulated by view-space `wRelY` / `wSideZ` around `(0.857, 1.2909, 0.0)` (`418-426`).
5. **Donnie albedo skin grade (`headSkinGrade` / `MEN_SKIN_GRADE.donnie.grade`) & `roughMin`** — `src/world/lights.ts:158-159, 1445-1488`.
   - Fixed multiplier `[1.92, 2.48, 2.28]` on `diffuseColor.rgb` (`1465`) and `roughMin = 0.91` (`1486`); does not move with `seats.donnie` (scales all lighting on the face, including seat-independent lights `world.light.fill`, `world.light.lamp-bounce`, and `headSkinLight`).
   - **Place gate**: `donnie_clay_face` pixels with `sgL` in `0.14..0.26` and `diffuseColor.r - diffuseColor.b` in `0.03..0.09`, outside `mouthBox` in `vHeadRestPos` (`1453-1464`).
6. **Global post-render colour grade** — `config/look.json:181-193` -> `src/world/look.ts:185-187` -> `src/core/sampler.ts:377-381`.
   - Fixed `gain = [1.13, 0.93, 0.93]`, `lift = [0, 0, 0]`, `saturation = 1`, `toneCurve`, independent of `seats.donnie`.
   - **Place gate**: none (whole rendered frame).

### Note on the patch

Which specific term(s) above — or `donnie-head.*.glb`'s own base texture/albedo — cause the patch to stay `2.06` over P3's across `seats.donnie` `1.0..0.4` is **UNKNOWN** from our files alone without a run and without the patch's coordinates in `fb554c1cc`.
