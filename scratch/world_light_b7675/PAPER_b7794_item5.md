# B7794 Item 5 Paper — Solve-Placed Swell, Hand Material Keying, and Exact Hook/Cap Order

- **Timestamp (MT)**: `2026-12-14 10:22 MST` (`MEASURED`)
- **Branch**: `agent/world-light-b7768-neck` (read from `src/world/lights.ts`, `src/scenes/donnie/built/wear.ts`, `src/scenes/donnie/built/head.json`, `src/scenes/men/reach.ts`, `src/scenes/men/pushsteps.ts`; paper only, no code edit) (`MEASURED`)

---

## (i) Right-Hand Bet Swell — Solve Placement (`reach.ts`) vs `+0.05 m` Whole-Hand Shift

From `src/scenes/men/reach.ts:9–15, 76` and `src/scenes/donnie/built/head.json:118–136` (`MEASURED` by file):
- At the **touch**, the reach places one finger pad over Pile 0 `(0.343, 0.007)` and the other over Pile 1 `(0.388, 0.070)` (midpoint `(0.3655, 0.0385)`), turning the hand about `+Y` (`yawMostDeg = 25°`) to lay both pads on the piles' line while the wrist stays back toward Donnie's seat (`home = (0.595, 0.812, -0.148)`, `z <= 0.04`).
- At the **let go**, the hand is at the clip's own push pose; on the **step before let go**, it stands `51 mm` (`REACH.shoveM = 0.051`) short of that push pose on the line from the pot `(0, 0)`.

Evaluating `bsDonnieL = (1.0 - smoothstep(0.24, 0.04, z)) * bsNearFelt` (`lights.ts:1650, 1659`) at each point on the rough right-hand skin baseline `[136.2, 94.4, 69.7]` (uncapped linear approximation; `RECKONED`):

| Point on hand | World `z` (m) | `bsDonnieL` (lift weight) | `bsUp` (cap weight) | Swell with old `vec3(2.08, 1.26, 1.58)` | Swell with new `vec3(1.46)` |
|---|---:|---:|---:|---|---|
| Wrist (home / reach, `z <= 0.04`) | `<= 0.040` | `0.000` | `1.000` | `[0.0, 0.0, 0.0]` | `[0.0, 0.0, 0.0]` |
| Pad 0 over Pile 0 `(0.343, 0.007)` | `0.007` | `0.000` | `1.000` | `[0.0, 0.0, 0.0]` | `[0.0, 0.0, 0.0]` |
| Midpoint of piles `(0.3655, 0.0385)` | `0.0385` | `0.000` | `1.000` | `[0.0, 0.0, 0.0]` | `[0.0, 0.0, 0.0]` |
| Pad 1 over Pile 1 `(0.388, 0.070)` | `0.070` | `0.061` | `0.939` | `[+4.0, +0.7, +1.1]` | `[+1.7, +1.2, +0.9]` |
| Outer finger nearer player (`bsDonnieL = 0.16..0.22`) | `0.091..0.101` | `0.160..0.220` | `0.840..0.780` | `[+10.3..+13.9, +1.8..+2.4, +2.9..+3.9]` | `[+4.5..+6.1, +3.1..+4.2, +2.3..+3.1]` |
| Earlier `+0.05 m` whole-hand shift (low end `z = 0.12`) | `0.120` | `0.352` | `0.648` | `[+21.5, +3.8, +6.1]` | `[+9.6, +6.7, +4.9]` |
| Earlier `+0.05 m` whole-hand shift (high end `z = 0.21`) | `0.210` | `0.939` | `0.061` | `[+51.1, +9.9, +15.2]` | `[+24.1, +16.7, +12.4]` |

**Where the two reckonings part (`RECKONED`)**:
1. **Whole-hand shift vs anchored wrist**: Our earlier `+0.05 m` whole-hand `+z` model slid the entire hand (wrist, palm, fingers) into `z = 0.12..0.21` (`bsDonnieL = 0.35..0.94`), predicting a whole-box swell of `[+18..+35, +3..+7, +5..+10]` (old lift) or `[+8..+16, +6..+11, +4..+8]` (even `1.46`). Under `reach.ts`, the wrist and Pad 0 stay at `z <= 0.04` (`bsDonnieL = 0.000`, `0.0` swell) and Pad 1 sits at `z = 0.070` (`bsDonnieL = 0.061`, `+1.7..+4.0` R). Only the single finger nearer the player (`bsDonnieL = 0.16..0.22`) sees a noticeable localized swell (`+10..+14` R old; `+4.5..+6.1` R even `1.46`).
2. **Whole-box mean**: Averaged over the full right hand at the touch, the solve-placed mean `bsDonnieL` is `~0.03..0.07` (mean swell `[+2..+5, +0.4..+0.9, +0.6..+1.3]` old; `[+0.8..+2.0, +0.6..+1.4, +0.4..+1.0]` even `1.46`) — roughly **5x–8x smaller** than our `+0.05 m` whole-hand estimate.
3. **Cap damping**: Because `bsUp = 1 - bsDonnieL` remains `0.78..1.00` across the entire solve-placed hand (vs `0.06..0.65` in the `+0.05 m` model), `capSnippet` (`capStart = 0.04, capKnee = 0.068`, running AFTER lift) compresses bright highlights even further, cutting the actual visible sRGB swell on Pad 1 and the outer finger by another `~25–40%`.
4. **Let go and step before let go**: At let go (clip push pose near pot) and `51 mm` short of it on the line from the pot, the hand moves along the seat-to-pot radial line rather than uniformly in `+z`, keeping the wrist/pads near or below `z = 0.04..0.08` — so no step of the bet reaches the `+0.05 m` whole-hand swell.

**Forecast for a future rough/film capture of Donnie's bet touch (`RECKONED`)**:
- Under `vec3(1.46)`: wrist and Pad 0 `0.0` counts; Pad 1 `[+1..+2, +0.5..+1.5, +0.5..+1]`; outer finger nearer player `[+2.5..+5.5, +1.5..+3.5, +1..+2.5]`; whole right-hand box mean `[+0.5..+2.5, +0.3..+1.5, +0.2..+1.2]`.

---

## (ii) Film vs Rough Hands & Whether Grade, Lift, and Cap Are Keyed the Same Way (`MEASURED` by file)

1. **Is the men's builder right about how film's and rough's hands are taken? YES.**
   - **Film**: `src/scenes/donnie/built/wear.ts:13, 83` replaces `donnie_clay_skin` with `worldMaterial("clay", tier, { name: "donnie.built.clay" })`. `lights.ts:231–232` (`MEN_BODY_SKIN_MATS`) maps both `donnie_clay_skin` and `"donnie.built.clay"` to `{ man: "donnie", painted: false }`, and `lights.ts:875–876` (`MEN_HAND_SPECS`) maps both to `{ scale: "vec3(0.760, 0.645, 0.525)", mask: null }`.
   - **Rough**: `wear.ts:34–37` keeps `donnie_painted` (one packed mesh with `COLOR_0` vertex colors). `lights.ts:233` maps `donnie_painted` to `{ man: "donnie", painted: true }`, and `lights.ts:877–880` maps it to `{ scale: "vec3(0.760, 0.675, 0.605)", mask: "smoothstep(0.18, 0.28, diffuseColor.r - diffuseColor.b) * smoothstep(0.16, 0.22, diffuseColor.b)" }`.

2. **Are grade, lift, and cap keyed the same way? NO — shared material/mask gate, different spatial & secondary gates:**
   - **Shared outer gate (`lights.ts:226–234, 1610–1611, 1640–1644, 1673–1674`)**: All three live inside `menBodySkinV3` (`MEN_BODY_SKIN_MATS`) and are gated by `bsSkinMask` (`1.0` on film `donnie.built.clay`; vertex-color skin mask `smoothstep(0.54, 0.60, r) * smoothstep(0.20, 0.25, r-g) * smoothstep(0.30, 0.36, r-b)` on rough `donnie_painted`, computed from raw `COLOR_0` at `#include <color_fragment>` BEFORE grading).
   - **Grade (`lights.ts:1615–1619, 1645–1647, 1667–1678`)**: Keyed by `bsSkinMask` only on film (`vec3(0.65, 0.72, 0.76)`), and by `bsSkinMask` + world `y` (`smoothstep(0.94, 1.02, y)`) on rough `donnie_painted` (hands `* vec3(1.16, 1.02, 1.02)`, neck `* roughComp [0.88, 0.86, 0.82]`). **No `z` gate.**
   - **Lift (`lights.ts:1650, 1657–1660, 1690`)**: Keyed by **`bsDonnieL = (1.0 - bsUp) * bsNearFelt * bsSkinMask`** (`bsNearFelt = smoothstep(1.02, 0.94, y)`, `bsUp = smoothstep(0.24, 0.04, z) * bsNearFelt`). Active on `+z` (left hand), `0` for `z <= 0.04` or `y >= 1.02`.
   - **Cap (`lights.ts:1653–1656, 1690`)**: Keyed by **`bsUp * bsSkinMask`** AND luminance `bsY > 0.04` (`capKnee = 0.068`). **Complementary to lift in `z`**: active on `z <= 0.04` (right hand), `0` for `z >= 0.24`, both non-zero in `0.04 < z < 0.24`.
   - **Separate `menHandLight` hook (`lights.ts:868–881, 1738–1770`)**: Keyed by `MEN_HAND_SPECS[mat.name]` (`uMenHandsTint`), with `mask: null` on film and a **different** vertex-color mask (`l.879`) on `donnie_painted` that reads `diffuseColor` at `#include <lights_fragment_end>` **after** `bsGrade` has already scaled `diffuseColor.rgb`.

---

## (iii) Exact Order of the Hook and the Cap as Drawn, by Line (`MEASURED` by file)

The reason the order is easy to miss is **`injectBlockOnce` (`src/world/lights.ts:356–360`)**:
```ts
return src.replace(anchor, `${anchor}\n${tag}\n${body}`);
```
Because `injectBlockOnce` inserts immediately after `#include <lights_fragment_end>`, a **later** `onBeforeCompile` wrapper that calls `prevCompile?.(shader, renderer)` first and then calls `injectBlockOnce` on `#include <lights_fragment_end>` **prepends** its GLSL block **ABOVE** the earlier wrapper's block!

In `src/world/lights.ts`:
- `menBodySkinLight` wraps `mat.onBeforeCompile` **first** (`l.1601–1697`, injecting at `l.1686–1691`).
- `menHandLight` wraps `mat.onBeforeCompile` **second** (`l.1738–1770`, calling `prevCompile` at `l.1755`, then injecting at `l.1759–1764`).

Therefore, the **exact execution order as drawn in the compiled fragment shader** is:
1. **`#include <color_fragment>` — `world.lights:menBodySkinColor` (`lights.ts:1667–1678`)**: computes `bsSkinMask` (`l.1640–1644, 1673–1674`) from ungraded `diffuseColor.rgb`, then multiplies `diffuseColor.rgb` by `bsGrade` (`l.1645–1647, 1675–1676`).
2. **`#include <roughnessmap_fragment>` — `world.lights:menBodySkinRough` (`lights.ts:1680–1685`)**: raises `roughnessFactor` to at least `0.94` (`bsSkinMask`).
3. **`#include <lights_fragment_end>`**: Three.js standard direct + indirect lighting completes.
4. **FIRST at `lights_fragment_end`: `world.lights:menHandLight` (`lights.ts:1759–1764`, prepended above `menBodySkinLight` by `injectBlockOnce` `l.359`)**: multiplies `reflectedLight.directDiffuse` and `indirectDiffuse` by `MEN_HAND_SPECS[mat.name].scale` (`vec3(0.760, 0.645, 0.525)` on film; `vec3(0.760, 0.675, 0.605)` masked on `donnie_painted`). **Runs BEFORE `menBodySkinLight`, BEFORE lift, and BEFORE cap.**
5. **SECOND at `lights_fragment_end`: `world.lights:menBodySkinLight` (`lights.ts:1686–1691`)**, in exact line order inside one block (`l.1690`):
   - `5a.` `bsDirectY` (reads `directDiffuse` already scaled by `menHandLight`), `bsShadow`, `bsNearFelt`, `bsUp` (`l.1649–1650, 1690`).
   - `5b.` **`donnieHandLift` (`l.1657–1660`)**: multiplies `directDiffuse` and `indirectDiffuse` by `mix(vec3(1.0), vec3(1.46), bsDonnieL)`, then adds `bsDonnieNeck` indirect fill.
   - `5c.` **`shadowBounce` (`l.1690`)**: adds `diffuseColor.rgb * (uBodySkinLamp * shadowBounce) * (bsShadow * bsNearFelt * bsSkinMask * (1.0 - bsUp))` to `indirectDiffuse`.
   - `5d.` **`capSnippet` (`l.1653–1656`, appended at end of `l.1690`)**: **LAST OF ALL** — evaluates `bsTot = directDiffuse + indirectDiffuse` (post-`menHandLight`, post-`donnieHandLift`, post-`shadowBounce`) and scales both down whenever `bsUp > 0.001` and `bsY > 0.04` (`capKnee = 0.068`).
