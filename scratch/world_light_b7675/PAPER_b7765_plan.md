# B7765 Plan Paper — Item 5(i)–(iii) (Scratch Only, No Start, Nothing Typed)

- **Timestamp (MT)**: `2026-12-13 12:04 PM MST` (`MEASURED`)
- **Branch**: `agent/world-light-b7675-scratch` off `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`STATED`)
- **Status**: Paper only; zero starts, zero edits under `src/`, `config/`, `tests/`, or `pipeline/`; nothing named, offered, or laid; no bar MET (`STATED`).
- **Reads named first (`MEASURED`)**: `src/world/lights.ts` (`l.889–892, 1346, 1371, 1379, 1388, 1434, 1445–1488, 1506–1532, 1638–1654`), `public/assets/men/donnie-head.film.glb`, `/home/user/workspace/VR-Poker/pipeline/mouth/paint_tone.py:39–46`.

---

## 5(i) — Donnie's Head's Builder's Three Changes Read Against `src/world/lights.ts` by Line (`MEASURED` & `STATED`)

1. **Change (i) — Cheek blotch (`3a85f23c3`: 13 lines by pattern in `lights.ts` vs repaint)**:
   - **What we would type**: **NOT TYPED in `src/world/lights.ts`**. The blotch (`R/G = 1.068` of other skin) is in the head's painted texture; fixing a painted texture blemish with a 13-line spatial shader pattern in `lights.ts` is the wrong layer. Let the head builder's repaint fix the texture.
   - **Where it meets our 12 lines**: **No overlap** (`world.lights:headSkinGrade` `l.1449–1481` runs on `donnie_clay_face`; our 12 lines run on `donnie_painted` / `donnie_clay_skin` at `l.879, 1638–1653`).

2. **Change (ii) — Face washed out at rest / dimmer at laugh (`9fa1d1d07`: `l.890`, 1 line `HEAD_WRAP_BY_MAT.donnie_clay_face: 0.05`)**:
   - **What `l.890` does**: `HEAD_WRAP_BY_MAT.donnie_clay_face` (`l.889–891`) sets `wrapBase` at `l.1346` for `donnie_clay_face`, driving `/* world.lights:headSkinWrap */` (`l.1506–1511`, `dotNLWrap`) scaled by `uHeadWrapScale` (`l.1528`).
   - **What we would type**: **WOULD TYPE conditionally** (`l.890` is a 1-line lighting knob in our file), subject to verifying `tests/world.donnie.forehead-r240.browser.test.ts` and `tests/world.donnie.laugh-lip-r255.browser.test.ts` stay green and after/alongside the cheek repaint (since he notes it leaves the blotch plainer).
   - **Where it meets our 12 lines**: **No overlap** (`l.890` affects `donnie_clay_face` only via `l.1346, 1506–1511`; our 12 lines affect body skin `donnie_painted` and `donnie_clay_skin` at `l.879, 1638–1653`).

3. **Change (iii) — Bare neck under chin (`abcf3bd70`: 4 lines parted by rest position inside `world.lights:headSkinGrade`, `l.1465`)**:
   - **What we would type**: **WOULD TYPE** (this is our Item 2 mend, updated to rest-position parting on `vHeadRestPos` so `0` chin points are caught at rest or laugh).
   - **Where it meets our 12 lines**: **No overlap** (`l.1465` runs inside `world.lights:headSkinGrade` on `donnie_clay_face`; our 12 lines run in `MEN_HAND_SPECS` `l.879` and `menBodySkin` `l.1638–1653`).

---

## 5(ii) — Item 2's Four Neck Lines With Rest-Position Parting & Forecasts (`MEASURED` bounds & `RECKONED` forecasts)

- **Attribute**: `position` -> varying `vHeadRestPos` (pre-morph rest position, already declared at `src/world/lights.ts:1379` and set `vHeadRestPos = position;` at `l.1388`).
- **Bound**: `paint_tone.py:44–45` places Donnie's chin skin at `y in (-0.140, -0.118)` and forward `z > z_max - 0.012`; `donnie-head.film.glb` (`jawOpen` target index `17`) places `jawOpen == 0` neck vertices at `y in [-0.2200, -0.0901]`, `z in [-0.1869, -0.0300]`. Parting on `vHeadRestPos.y <= -0.145` AND `vHeadRestPos.z <= -0.025` holds `0` chin points at rest and at laugh (since `vHeadRestPos` is pre-morph rest `position`):

```ts
...(manKey === "donnie"
  ? [
      "  float dnNeckY = 1.0 - smoothstep(-0.165, -0.145, vHeadRestPos.y);",
      "  float dnNeckZ = 1.0 - smoothstep(-0.045, -0.025, vHeadRestPos.z);",
      "  float dnNeckMask = dnNeckY * dnNeckZ * sgMask;",
      "  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.554, 0.410, 0.299), dnNeckMask);",
    ]
  : []),
```

- **Forecast for the bare neck box `[1090, 315, 1126, 328]` (`RECKONED`)**: moves from `[176.7, 113.9, 83.5]` (`+41.6, +39.7, +38.5` OUT) to **`[135.1, 74.2, 45.0]`** (`+-6.0 / 255`, **IN** against V1 target `[135.1, 74.2, 45.0]`).
- **Forecast for both hands' boxes with it (`RECKONED`)**: **`0.0` change** (`donnie_clay_face` does not draw either hand; film seat stays `R [148.4, 99.2, 75.0]` `3.6` IN and `L [179.9, 108.6, 90.2]` `6.5` IN; rough `w028` seat stays `R [150.3, 102.0, 76.9]` `4.6` IN and `L [181.4, 111.4, 87.4]` `4.5` IN).

---

## 5(iii) — Forecast for Band Box & Both Hands on Film With `l.890` Laid Over Our 12 (`RECKONED`)

- `l.890` (`HEAD_WRAP_BY_MAT.donnie_clay_face`) is read only at `src/world/lights.ts:1346` for `donnie_clay_face` and never executes on `donnie_clay_skin` or `donnie_painted`.
- **Forecast on film (`0.0` change from B7762 / B7751, `RECKONED`)**:
  - `over_film` band `(1020, 560, 1420, 680)`: **`[189.8, 112.7, 94.1]`** (`Y = 127.7`).
  - `over_film` `R (1080, 300, 1380, 560)`: **`[159.9, 92.4, 74.4]`**.
  - `over_film` `L (2360, 330, 2600, 450)`: **`[170.8, 95.7, 78.9]`**.
  - `seat_film` `R`: **`[148.4, 99.2, 75.0]`** (`3.6` IN); `seat_film` `L`: **`[179.9, 108.6, 90.2]`** (`6.5` IN).
