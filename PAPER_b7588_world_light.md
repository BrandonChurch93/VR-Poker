# B7588 — World Light's Paper (on paper alone; zero starts; nothing under src/config/tests; nothing named, offered, or laid)

Date: Dec 13, 2026 (MT)
Base commit read: `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`origin/agent/whole-game-upper`).

## 5(a). Smallest single-term measuring switch for each of the 12 terms (MEASURED by file)

None of the 12 terms has a standing single-term switch in the tree that disables that term on Donnie alone while leaving the other 11 (and other men) untouched:

- **A1 `world.light.fill`**: `config/look.json:117` (`"live": 0`) or `src/world/lights.ts:1091` (`fill.intensity = 0;`) — **must be typed**.
- **A2 `world.light.lamp-bounce`**: `config/look.json:28` (`"strength": 0`) or `src/world/lights.ts:1092` (`bounce.intensity = 0;`) — **must be typed**.
- **A3 `world.light.lamp`**: `src/world/lights.ts:1051` (`lamp.intensity = 0;`, keeps `castShadow` untouched) or `config/look.json:16` (`"liveScale": 0`, also sets `castShadow = false` at `1052`) — **must be typed**.
- **A4 `world.light.neon`**: `src/world/lights.ts:1082` (`neon.intensity = 0;`) — **must be typed** (already 0 at Donnie when `lamp = 1` via `reachWhenLitM = 1.65`).
- **A5 `world.light.flare`**: `src/world/lights.ts:1085` (`flare.intensity = 0;`) — **must be typed** (already 0 whenever `now.flare.level <= 0`).
- **A6 Other men's spots (`men.sal.*`, `men.vince.*`)**: `config/look.json:40-41` (`"sal": 0, "vince": 0`) — **must be typed**.
- **B1 Head felt bounce (`headSkinLight`)**: `src/world/lights.ts:160` (`feltStrength: 0` in `MEN_SKIN_GRADE.donnie`) — **must be typed** (zeroes Donnie's felt bounce alone without touching `uHeadFeltLamp` for brow-band or other men).
- **B2 Donnie brow-band fill (`donnieBrowSnippet`)**: `src/world/lights.ts:86` (`DONNIE_BROW_BAND_STRENGTH = 0`) — **must be typed**.
- **B3 Eye cornea specular (`eyesPoint` / `uEyeBulbColor`)**: `config/look.json:85` (`"strength": 0`) or `src/world/lights.ts:1104` (`eyePoint.uEyeBulbColor.value.set(0, 0, 0);`) — **must be typed** (leaves `uEyeLamp` at `1105` on so B4 stays untouched).
- **B4 Eye sclera target pull (`DONNIE_EYE_SCLERA_TARGET` / `donnieShade`)**: `src/world/lights.ts:605` (return `null` instead of `DONNIE_EYE_SCLERA_TARGET`) — **must be typed**.
- **B5 Donnie albedo skin grade (`headSkinGrade`)**: `src/world/lights.ts:158` (`grade: [1, 1, 1]`) — **must be typed** for Donnie alone. (Note: `?mengrade=0` at `src/world/lights.ts:854` **stands in the tree now**, but it turns off `headSkinGrade` and `menBodySkinV3` for all three men together, not Donnie's head alone.)
- **B6 Global post-render colour grade (`grade.gain`)**: `config/look.json:182-186` (`"gain": [1, 1, 1]`) — **must be typed**.

*(Side note: `?donniewrap=0` at `src/world/lights.ts:857` and `?donniehair=0` at `859-866` stand in the tree now, though both are post-seat terms outside the 12.)*

## 5(b). Which of the 12 cannot reach the skin px of B7588 item 3 by their gates as written (MEASURED by file)

- **Strictly cannot reach `donnie_clay_face` skin px of item 3**:
  1. **B3 (`eyesPoint` / `uEyeBulbColor`)**: tagged only onto built eyeball meshes (`donnie_clay_eye`, `1098`); 0 reach on `donnie_clay_face`.
  2. **B4 (`DONNIE_EYE_SCLERA_TARGET` / `donnieShade`)**: tagged only onto `donnie_clay_eye` sclera (`415, 605`); 0 reach on `donnie_clay_face`.
  3. **A4 (`world.light.neon`)**: at `now.lamp = 1`, `neon.distance = reachWhenLitM = 1.65 m` (`config/look.json:107-108`, `src/world/lights.ts:1078-1081`); Donnie sits at `>= 2.15 m`, so Three.js distance attenuation is `0` at Donnie's head.
  4. **A5 (`world.light.flare`)**: `intensity = 0` and removed from `group` whenever `now.flare.level <= 0` (`1083-1090`); 0 reach unless a lighter flare is active at `night.later` seed 3 count 190 (whether a flare is active at count 190 is **UNKNOWN** without running).
- **Can reach or UNKNOWN by file alone**:
  - **A1 (`world.light.fill`)**, **A2 (`world.light.lamp-bounce`)**, **B6 (`grade.gain`)**: no place gate; reach every visible pixel of Donnie's face.
  - **B5 (`headSkinGrade`)**: gated by `sgL` (`0.14..0.26`), `r - b` (`0.03..0.09`), and outside `mouthBox` (`1453-1464`); whether the patch's base texture albedo passes `sgL` and `r - b` is **UNKNOWN** by file alone.
  - **B1 (`headSkinLight` felt bounce)**: gated by `hfMouthOut`, `hfShadow`, `hfFelt` (`dot(N, toFelt) > 0.20`), `hfDownCap`, `hfPitchCap` (`1504`); reach on the patch px is **UNKNOWN** by file alone.
  - **B2 (`donnieBrowSnippet`)**: gated to `vHeadRestPos` `y in [0.008, 0.048]`, `z > -0.005`, `|x| < 0.102` (`1410`); cannot reach px outside that brow box, and whether any of the 2,011 patch px lie in it is **UNKNOWN** by file alone.
  - **A3 (`world.light.lamp`)** and **A6 (other men's spots)**: cone-gated; reach on the patch px at count 190 is **UNKNOWN** by file alone.

## 5(c). Whether Donnie's head builder's four served texts (B7591) do what he says by our reading of those lines (MEASURED by file)

1. **Wrap `0.05` to `0.5` (`src/world/lights.ts:890`)** — **YES, with a front-facing attenuation caveat**:
   - Line `890` sets `HEAD_WRAP_BY_MAT.donnie_clay_face = 0.05`, compiled at `1346` and `1506-1514` into `dotNLWrap = clamp((dot(N, L) + hw) / ((1 + hw) * (1 + hw)), 0, 1)`. Raising `hw` from `0.05` to `0.5` wraps direct lights further past the terminator (down to `dot(N, L) = -0.5`), while also lowering peak `dot(N, L) = 1` from `1/1.05 = 0.952` to `1/1.5 = 0.667` (energy-conserving wrap).
2. **Men's spots' cone at `60` degrees (`src/world/lights.ts:989`)** — **YES, with a multi-seat / shadow-camera caveat**:
   - Line `989` is `spot.angle = THREE.MathUtils.degToRad(spec.angleDegrees);` inside `placeMenSpot`. Hard-coding `60` widens **all 6** men's spots (`sal`, `vince`, `donnie` `top` and `fill`, from `16`/`14` deg to `60` deg half-angle) — not Donnie's alone — and on `film` also widens the 512×512 top-map shadow camera FOV.
3. **Bounce times `2` (`src/world/lights.ts:1092`)** — **YES**:
   - Line `1092` is `bounce.intensity = live.bounce;`. Multiplying by `2` doubles `world.light.lamp-bounce` (`1.176 -> 2.352`) while leaving `world.light.fill`, `world.light.lamp`, `men.*`, and all shader uniforms untouched.
4. **Bounce's sky grey at four times (`src/world/lights.ts:969`)** — **YES, if constructed as HDR `THREE.Color(r, g, b)` (not clamped CSS hex)**:
   - Line `969` is `const bounce = new THREE.HemisphereLight(new THREE.Color(g.lamp.bounce.sky), new THREE.Color(g.lamp.bounce.ground), 0);`. Passing `new THREE.Color(v, v, v)` with `v > 1` (or `.multiplyScalar(4)`) sets an HDR neutral grey sky on `world.light.lamp-bounce` alone without touching any other light. (If written as a CSS hex string, Three.js clamps channels to `[0, 1]`; exact served text at `969` is not in our tree, so which constructor he used is **UNKNOWN** here.)
