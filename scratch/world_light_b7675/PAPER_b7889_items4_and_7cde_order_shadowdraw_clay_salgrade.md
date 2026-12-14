# B7889 Items 4, 7(c), 7(d), and 7(e) Paper: Shader Order, `shadowDraw` Split on Donnie's `651` Wrist Verts, Film World Clay Colour, and Sal Grade on Hand vs Neck

Date: 2026-12-14 (~2:41 PM MST)
Order: B7889 Items 4, 7(c), 7(d), 7(e) (by file, nothing typed, no start)
Files read: `/tmp/work_draw/src/world/lights.ts` (`lines 1654–1706`), `/tmp/work_draw/public/assets/men/donnie-body.rough.glb`, `/tmp/work_draw/src/scenes/{sal,vince,donnie}/built/wear.ts`, `/tmp/work_draw/config/look.json`.

---

## 1. B7889 Item 4 — Exact Order in `lights.ts` (`MEASURED`, lines `1660–1706`)
- **YES**: (1) `#include <color_fragment>` multiplies stored colour by grade (`diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * bsGrade, bsMask)`); (2) Three.js lighting computes `directDiffuse` and `indirectDiffuse`; (3) `#include <lights_fragment_end>` applies Donnie's `bsDonnieL` lift (`2.08, 1.26, 1.58`) and `bsDonnieNeck` (`0.4`), then `shadowBounce`, then the luminance cap (`capStart / capKnee`) last.

## 2. B7889 Item 7(c) — `shadowDraw` Split of Donnie's `651` Left-Hand/Wrist Skin Vertices (`MEASURED`, **MISS CORRECTION** to `2098f101d6`)
- `donnie-body.rough.glb` node `donnie_body` carries `shadowDraw: {start: 20892, count: 4194}` (`25,086` total indices = `8,362` tris; `4,454` unique drawn verts, `733` unique shadow verts, `0` overlap).
- **NO**, our earlier `651` (`39` at `world_z >= +0.24 m`) count did NOT stop at `shadowDraw`'s start `20892`:
  - **DRAWN (`indices [0..20891]`)**: **`481` left-hand/wrist skin vertices**, of which **`28` lie at `world_z >= +0.24 m`** and **`453` lie under `+0.24 m`** (cuff subset `local_z < 0.35`: **`66` drawn**, **`17`** at `>= +0.24 m`, `49` under `+0.24 m`).
  - **SHADOW'S COPY (`indices [20892..25085]`)**: **`170` vertices**, of which **`11` lie at `world_z >= +0.24 m`** and **`159` lie under `+0.24 m`** (cuff subset: **`25` shadow**, **`6`** at `>= +0.24 m`, `19` under `+0.24 m`).

## 3. B7889 Item 7(d) — Does Film Wear the World's Clay Over the File's Material, and of What Colour? (`MEASURED`)
- **YES for Vince and Donnie; NO for Sal**:
  - `src/scenes/vince/built/wear.ts:16` (`vince_clay_skin: "clay"`) and `src/scenes/donnie/built/wear.ts:13` (`donnie_clay_skin: "clay"`) replace Vince's and Donnie's film hand/neck material with `worldMaterial("clay")` (`vince.built.clay` / `donnie.built.clay`), whose `config/look.json` colour is **`colourA #d9a08e` / `colourB #a8604c`** (sRGB `217/160/142` to `168/96/76`, linear `0.694/0.352/0.270` to `0.392/0.117/0.072`, sheen `#ffd8c0`).
  - `src/scenes/sal/built/wear.ts:22` keeps `sal_clay_skin` in `KEPT` (uses the GLB's own vertex-colour skin, NOT `worldMaterial("clay")`).

## 4. B7889 Item 7(e) — Does Sal's Grade Act on His Hand and Neck Alike? (`MEASURED`, `lights.ts:1654–1662, 1688–1691`)
- **YES on film**: `entry.painted = false` and `isSalRough = false` give `bsMask = 1.0` and `bsGrade = [1.58, 2.26, 2.50]` with NO `vBodySkinWorldPos.y` gate, acting on Sal's hand and neck alike.
- **On rough**: `bsGrade = [1.5800, 2.1696, 2.3750]` also has NO `y` gate and acts wherever `isSalRough`'s vertex-colour `bsMask` (`r > 0.22, r-g > 0.16, r-b > 0.18, g < 0.22`) is nonzero.
