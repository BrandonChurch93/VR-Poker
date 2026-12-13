LINES READ: src/world/lights.ts:236-246,857,889-892,1329-1371,1434,1500-1534; src/scenes/donnie/built/wear.ts:17-34; public/assets/men/donnie-head.film.glb (blob 402b8286) & public/assets/men/donnie-head.rough.glb (blob f233a81f) GLB JSON node/mesh/material tables (all on 07307998).

# B7600 — World Light Builder Paper (Zero Starts, File-Only)

- **Base commit**: `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`origin/agent/whole-game-upper`)
- **Scope**: Paper only; zero starts; nothing under `src`, `config`, or `tests`; no build; no film; nothing named, offered, or laid; no bar MET.
- **Guard check** (MEASURED): All hashes, counts, and names in B7600 match `PAPER_b7594_world_light.md` (`3286838ba418517835f56037219d2a5241104c11`, sha256 `bbbf9e64c44300c1a52626eca90927c0b28350a9ae8bc663a8f7bd61e6618466`).

## 5(i) Materials served by l.1506-1514, current hw, uHeadWrapScale, and other heads affected (MEASURED)

1. **Materials served by `src/world/lights.ts:1506-1514`**:
   - The traversal at `l.1333-1334` skips every object except meshes with `o.name === "head"`.
   - `l.1336` resolves `manKey = manKeyOfHead(m)` (`l.236-246`: `"sal"`, `"vince"`, `"donnie"`, or `null`).
   - `l.1346` sets `const wrapBase = !DONNIE_WRAP_OFF && manKey === "donnie" ? (HEAD_WRAP_BY_MAT.donnie_clay_face ?? 0) : 0;`.
   - `l.1506` runs the `l.1506-1514` patch **only** when `wrapBase > 0`. Therefore `sal` and `vince` (`wrapBase = 0`) never receive the patch.
   - In both `public/assets/men/donnie-head.film.glb` (blob `402b8286`) and `public/assets/men/donnie-head.rough.glb` (blob `f233a81f`), the sole mesh named `"head"` carries one material: **`donnie_clay_face`** (`hair`, `eyeball_L`/`R`, `teeth_upper`/`lower` are separate meshes with other names and are skipped at `l.1334`).
   - **Result**: `l.1506-1514` serves **one material alone: `donnie_clay_face`** (on Donnie's `"head"` mesh, film and rough).

2. **`hw` each material has today**:
   - `donnie_clay_face`: `HEAD_WRAP_W = 0.05` (`l.890, 1434`), `hw = HEAD_WRAP_W * uHeadWrapScale` (`l.1511`) = **`0.05`** when `now.lamp >= 1` and `!DONNIE_WRAP_OFF`, or **`0`** when `now.lamp <= 0` or `?donniewrap=0`.
   - Every other material in the scene (Sal's `"head"`, Vince's `"head"`, Donnie's `donnie_clay_hair`, `donnie_clay_eye`, `donnie_clay_teeth`, `donnie_clay_skin`, and all body/prop materials): **not served by `l.1506-1514`; no `hw`**.

3. **Where `uHeadWrapScale` is set and for whom**:
   - Declared at `src/world/lights.ts:892` (`const uHeadWrapScale = { value: 0 };`).
   - Bound to `shader.uniforms.uHeadWrapScale` only when `wrapBase > 0` (`l.1371`) and declared in GLSL only when `wrapBase > 0` (`l.1434`) — **for `donnie_clay_face` alone**.
   - Updated in `lights.set()` at `l.1525-1534`: when `now.lamp > 0`, `fs = Math.min(1, now.lamp)` and `uHeadWrapScale.value = !DONNIE_WRAP_OFF ? fs : 0` (`l.1528`); when `now.lamp <= 0`, `uHeadWrapScale.value = 0` (`l.1532`).

4. **Heads besides Donnie's moved by `hw = 0.5 * uHeadWrapScale` at `l.1511`**:
   - **NONE.** `l.1506` (`if (wrapBase > 0 && ...)`) compiles `l.1511` exclusively onto `donnie_clay_face` on Donnie's `"head"` mesh.

## 5(ii) The ONE served line for l.1511, written out whole (MEASURED)

Leaving `l.890` at `0.05` and every other line untouched, the single replacement line for `src/world/lights.ts:1511` is:

```ts
                  "/* world.lights:headSkinWrap */\n\tfloat hw = 0.5 * uHeadWrapScale;\n\tfloat dotNLWrap = clamp( ( dot( geometryNormal, directLight.direction ) + hw ) / ( ( 1.0 + hw ) * 1.05 ), 0.0, 1.0 );\n\treflectedLight.directDiffuse += ( hw > 0.0 ? ( dotNLWrap * directLight.color ) : irradiance ) * BRDF_Lambert( material.diffuseContribution );",
```

- Moves reach on `donnie_clay_face` alone from `dot = -0.05` to `dot = -0.5` at `lamp = 1`.
- Holds front-facing peak (`dot = 1.0`) at `(1.0 + 0.5) / (1.5 * 1.05) = 1.0 / 1.05 = 0.95238` (`0.952`).
- Leaves `lamp = 0` and `?donniewrap=0` (`uHeadWrapScale = 0 -> hw = 0.0`) falling back to `irradiance` unchanged.
- Leaves every other material in the scene drawing identically to today (never enters `l.1506`).

## 5(iii) Forecast for that line at Donnie's patch and cheek against B7594 numbers (RECKONED)

Reference numbers carried in B7594 item 5 (his paper `2aedc31cb`, not checked by the lead):
- **As it stands** (`hw = 0.05`, peak `0.952`): patch `0.1353`, H `3.6954`, `2.06x` P3's, `0` clipped; cheek `0.5597`, H `1.9404`, `1.07x` P3's, `466` clipped.
- **His wrap** (`hw = 0.5`, peak `0.667`): patch `0.2753`, H `2.5932`, `1.45x` P3's, `0` clipped; cheek `0.6225`, H `1.8537`, `1.02x` P3's, `719` clipped.

Compared with his wrap (`denom = 1.5 * 1.5 = 2.25`), the served line (`denom = 1.5 * 1.05 = 1.575`) multiplies `dotNLWrap` (all `directDiffuse` on `donnie_clay_face`) by **`2.25 / 1.575 = 10/7 ≈ 1.4286x`** at every pixel while leaving indirect diffuse (`fill`, `lamp-bounce`, `donnieBrowSnippet`) and specular (`BRDF_GGX`) unscaled (except `hfShadow` in `headSkinLight` at `l.1504` dipping slightly as `hfDirectY` rises):

1. **Donnie's patch (RECKONED)**:
   - **Direction**: level **UP** above both baseline (`0.1353`) and his wrap (`0.2753`); H and `times P3's` **DOWN** (closer to `1.0x` P3's).
   - **Range**: level **`0.31` to `0.36`** (baseline ~76% bounce `~0.103` + `~1.43x` of the wrap's direct diffuse, slightly offset by `hfShadow`); `times P3's` **`1.15` to `1.35`**; clipped px **`0`** (or near `0`). Exact H is **UNKNOWN** without the per-pixel distribution, though below `2.5932`.

2. **Donnie's cheek (RECKONED)**:
   - **Direction**: level **UP** sharply above both baseline (`0.5597`) and his wrap (`0.6225`); clipped px **UP** sharply above `719`; H and `times P3's` **DOWN** below `1.02x` (overshooting P3 to `< 1.0x` P3's).
   - **Range**: level **`0.78` to `0.89`** (bounded above by `1.4286 * 0.6225 = 0.889` if pure direct diffuse); `times P3's` **`0.80` to `0.92`**; clipped px **well above `719`** (likely **`900` to `1,200+`**, exact count **UNKNOWN** without the cheek pixel histogram).

3. **What would make this forecast fall (RECKONED)**:
   - **On the cheek**: holding peak at `0.952` while moving reach to `0.5` is itself expected to over-brighten and over-clip the cheek (`> 719` clipped px, `< 1.0x` P3's). The level/clip range above would fall lower if a large share of the cheek's `0.6225` is already tone-mapped/clamped or comes from specular (`BRDF_GGX`, untouched by `l.1511`) rather than `directDiffuse`.
   - **On the patch**: the forecast would fall lower than `0.31–0.36` if `hfShadow` (`l.1504`) cuts `headSkinLight` indirect felt fill more steeply as `hfDirectY` rises, if a large fraction of the 2,011 patch px is shadow-map-occluded (`directLight.color = 0`, unliftable by wrap), or if the non-direct share of the patch differs from the ~76% bounce figure carried in B7588.
