# B7783 Item 5 — File Read on Head/Hand Grade, Hand Lift, World z (Rest & Bet), and Even-Lift Forecast (On Paper, No Start)

- **Timestamp (MT)**: `2026-12-14 09:44 AM MST` (`MEASURED`)
- **Files read (`MEASURED`)**:
  - `src/world/lights.ts` (`07307998` blob `100e9233`; branch `agent/world-light-b7768-neck` blob `ef08cc05`, which adds only the 3 neck lines at `l.1468–1470`, shifting later lines by `+5`).
  - `public/assets/men/donnie-body.rough.glb`, `public/assets/men/donnie-body.film.glb`, `public/assets/men/donnie-head.rough.glb`, `public/assets/men/donnie-head.film.glb`.
  - `src/scenes/donnie/built/man.ts` (`seatDonnie` `l.726–731`, `reachDonnie` `l.738–742`, `pose` `l.191–207`), `src/scenes/sal/puppet/pose.ts` (`frameOf("Donnie", config)`), `src/scenes/table/layout.ts` (`moneySpots("Donnie")`).

---

## 1. Check of the Men's Builder's Four Claims by Our File (`MEASURED`)

1. **Head grade `1.92, 2.48, 2.28` (`his l.1465`)** — **STANDS (with mask note)**.
   - `MEN_SKIN_GRADE.donnie.grade = [1.92, 2.48, 2.28]` (`l.158`), applied in `world.lights:headSkinGrade` at `l.1465` (same line in `100e9233` and `ef08cc05`) weighted by `sgMask = smoothstep(0.14, 0.26, sgL) * smoothstep(0.03, 0.09, r - b) * (1.0 - sgMouthKeep)` (`l.1463–1465`). On face and neck skin where `sgMask ≈ 1.0`, it multiplies linear `diffuseColor.rgb` by `[1.92, 2.48, 2.28]`.

2. **Hands colour `× 0.754, 0.734, 0.775` on rough and `× 0.65, 0.72, 0.76` on film** — **STANDS FOR `bsGrade` ALONE; INCOMPLETE ON TOTAL LIGHT-STAGE MULTIPLIERS**.
   - In `world.lights:menBodySkinColor` (`l.215, 222`, `l.1615–1619, 1645–1647, 1676` on `ef08cc05`; `-5` lines on `100e9233`):
     - **Film** (`donnie_clay_skin`, `painted: false`): `bsGrade = [0.65, 0.72, 0.76]`.
     - **Rough** (`donnie_painted`, `painted: true`): `bsGrade = [0.65, 0.72, 0.76] * mix([1.16, 1.02, 1.02], [0.88, 0.86, 0.82], smoothstep(0.94, 1.02, vBodySkinWorldPos.y))`. Because Donnie's hands lie at `y ∈ [0.754, 0.875] < 0.94`, `smoothstep = 0.0`, giving `bsGrade = [0.7540, 0.7344, 0.7752]`.
   - **Omitted by his read (`MEN_HAND_SPECS`, `l.875–880`, `l.1738–1764` on `ef08cc05` / `l.1733–1759` on `100e9233`)**: `world.lights:menHandLight` ALSO multiplies `reflectedLight.directDiffuse` and `indirectDiffuse` when `lamp = 1`:
     - **Film** (`donnie_clay_skin`, unmasked): `× [0.760, 0.645, 0.525]` -> combined effective multiplier `[0.494, 0.464, 0.399]`.
     - **Rough** (`donnie_painted`, masked by `smoothstep(0.18, 0.28, r - b) * smoothstep(0.16, 0.22, b)`): `× [0.760, 0.675, 0.605]` with partial mask weight on graded hand vertices (`[0.483, 0.225, 0.164]` sits right at the `b = 0.16..0.22` ramp).

3. **Hand lift near felt up to `2.08, 1.26, 1.58` by world `z 0.04` to `0.24` (`his l.1652`)** — **STANDS (line number is `l.1654` in `100e9233`, `l.1659` in `ef08cc05`)**.
   - `bsNearFelt = smoothstep(1.02, 0.94, vBodySkinWorldPos.y)` (`= 1.0` on both hands).
   - `bsUp = smoothstep(0.24, 0.04, vBodySkinWorldPos.z) * bsNearFelt` (`l.1650` / `100e9233:l.1645`).
   - `bsDonnieL = (1.0 - bsUp) * bsNearFelt * bsSkinMask`, multiplying both `directDiffuse` and `indirectDiffuse` by `mix(vec3(1.0), vec3(2.08, 1.26, 1.58), bsDonnieL)` (`l.1659` / `100e9233:l.1654`).
   - Direction: `0.0` lift (`[1, 1, 1]`) for `z ≤ 0.04` (where `bsUp = 1.0` and the `capStart = 0.04, capKnee = 0.068` soft-knee highlight cap runs instead); ramps smoothly from `z = 0.04` to `0.24`, reaching full `[2.08, 1.26, 1.58]` at `z ≥ 0.24`.

4. **His sum laying the hand-to-neck gap on the grade and lift, not on colour or roughness** — **STANDS ON ROUGHNESS; PARTIALLY STANDS ON COLOUR/GRADE/LIFT (INCOMPLETE)**.
   - **Roughness**: **STANDS** — both head (`roughMin = 0.91`, `l.159, 1493`) and body (`roughMin = 0.94`, `l.216, 1684`) are clamped to nearly identical matte roughness.
   - **Grade & lift vs colour**: **PARTIALLY STANDS** — the `[1.92, 2.48, 2.28]` head grade (green/blue-heavy on the neck) vs `[0.754, 0.734, 0.775]` / `[0.65, 0.72, 0.76]` hand grade and the `[2.08, 1.26, 1.58]` red/magenta lift on `hand_L` are indeed the largest shader drivers, **but** his sum omits (a) `MEN_HAND_SPECS` (`[0.760, 0.645, 0.525]` film / `[0.760, 0.675, 0.605]` masked rough), which pulls hand blue/green down further, (b) the `capStart/capKnee` highlight cap on `hand_R` (`bsUp = 1.0`), and (c) differing raw base albedo (`donnie_clay_skin` `[0.680, 0.395, 0.275]` film, `donnie_painted` `[0.640, 0.307, 0.211]` rough vs textured `donnie_clay_face` neck) and local lighting geometry.

---

## 2. Donnie's Hands' World `z` at Rest and at a Bet (`MEASURED` from GLB + `seatDonnie`)

`frameOf("Donnie", config)` places `man.root` at `[0.8555, 0, -0.0018]` facing `[-1.0000, 0, +0.0021]`.

| Pose / Action | `hand_R` bone `[x, y, z]` | `hand_R` skin verts `z` `[min, mean, max]` | `hand_L` bone `[x, y, z]` | `hand_L` skin verts `z` `[min, mean, max]` | `bsDonnieL` (`z: 0.04..0.24`) |
|---|---|---|---|---|---|
| **At rest** (`idle-at-the-table.1` step 0) | `[0.5952, 0.8120, -0.1482]` | **`[-0.1942, -0.0711, +0.0047]`** (`y: 0.759..0.847`) | `[0.5569, 0.8350, +0.1938]` | **`[+0.0494, +0.1249, +0.2414]`** (`y: 0.782..0.869`) | `hand_R`: **`0.00`** everywhere; `hand_L`: **`0.01..1.00`** (mean `0.39`, wrist `0.87`) |
| **At a bet** (`push-a-bet.1/.2/.3`, `call.1` peak reach) | `[0.4214, 0.8324, -0.0379]` | **`[-0.0858, +0.0202, +0.0919]`** (`y: 0.754..0.870`) | `[0.5669, 0.8330, +0.1958]` | **`[+0.0527, +0.1280, +0.2435]`** (`y: 0.780..0.867`) | `hand_R`: crosses `0.04` -> **`0.00..0.17`** on fingers; `hand_L`: **`0.01..1.00`** |
| **At a bet** (`raise.1` peak reach) | `[0.4178, 0.8372, -0.0385]` | **`[-0.0862, +0.0163, +0.0870]`** (`y: 0.755..0.875`) | `[0.5709, 0.8310, +0.1938]` | **`[+0.0503, +0.1257, +0.2414]`** (`y: 0.778..0.865`) | `hand_R`: crosses `0.04` -> **`0.00..0.14`** on fingers; `hand_L`: **`0.01..1.00`** |

- **Live-game `reachDonnie` note**: `moneySpots("Donnie")` places Donnie's two chip piles at `[x, z] = [0.343, +0.007]` and `[0.388, +0.070]`, so when `reachDonnie` guides his right hand to the `+0.070` pile during a bet, his right-hand fingers/pads extend further into `z > 0.04` (`bsDonnieL > 0`), turning on the `[2.08, 1.26, 1.58]` lift mid-bet on a hand that receives `0.0` lift at rest.

---

## 3. Forecast for Hands Minus Neck with the Lift's Tint Made Even (`RECKONED`, NOT TYPED)

Assuming the lift `vec3(2.08, 1.26, 1.58)` at `l.1659` (`100e9233:l.1654`) is replaced with its luminance-matched neutral scalar **`vec3(1.46)`** (`0.2126*2.08 + 0.7152*1.26 + 0.0722*1.58 = 1.4575`), NOT TYPED into code, on `room.v1` rough at rest:

- **`donnie_R_hand` `[820, 430, 895, 480]`**:
  - Delta: **`[0.0, 0.0, 0.0]`** (all `hand_R` vertices have `z ≤ 0.0047 < 0.04`, so `bsDonnieL = 0.0`).
  - `donnie_R_hand - donnie_neck [1090, 315, 1126, 328]` and `donnie_R_hand - donnie_throat [1095, 321, 1111, 336]`: **UNCHANGED (`[0.0, 0.0, 0.0]`)** at rest.
- **`donnie_L_hand` `[895, 465, 970, 520]`**:
  - At visible hand-L `bsDonnieL ≈ 0.39..0.87` (effective box average `~0.45`), the linear light ratio from `[1.486, 1.117, 1.261]` to `[1.207, 1.207, 1.207]` is `[0.812, 1.081, 0.957]`, giving sRGB delta **`R: -12..-26`, `G: +2..+10`, `B: -6..0`** (expected center: raw `~[-17, +5, -2]`, skin-cut `~[-19, +6, -2]`).
  - **Forecast `donnie_L_hand - donnie_neck [1090, 315, 1126, 328]`**:
    - On `07307998` base (`neck [177.7, 114.9, 84.8]`): `L_raw - neck` moves from `[+12.1, +2.6, +3.6]` to **`[-14..0, +5..+13, -2..+4]`** (center `[-5, +7, +1]`); `L_skin - neck` moves from `[+25.1, +10.5, +10.3]` to **`[-1..+13, +13..+21, +4..+10]`** (center `[+6, +16, +8]`).
    - On 3-line neck reading (`neck [146.2, 74.9, 44.1]`): `L_raw - neck` moves from `[+43.6, +42.6, +44.3]` to **`[+18..+32, +45..+53, +38..+44]`** (center `[+27, +47, +42]`); `L_skin - neck` moves from `[+56.6, +50.5, +51.0]` to **`[+31..+45, +53..+61, +45..+51]`** (center `[+38, +56, +49]`).
  - **Forecast `donnie_L_hand - donnie_throat [1095, 321, 1111, 336]`**:
    - On `07307998` base (`throat [217.1, 152.3, 118.2]`): `L_raw - throat` moves from `[-27.3, -34.8, -29.8]` to **`[-53..-39, -33..-25, -36..-30]`** (center `[-44, -30, -32]`); `L_skin - throat` moves from `[-14.3, -26.9, -23.1]` to **`[-40..-26, -25..-17, -29..-23]`** (center `[-33, -21, -25]`).
    - On 3-line neck reading (`throat [184.3, 99.1, 58.7]`): `L_raw - throat` moves from `[+5.5, +18.4, +29.7]` to **`[-20..-6, +20..+28, +24..+30]`** (center `[-11, +23, +28]`); `L_skin - throat` moves from `[+18.5, +26.3, +36.4]` to **`[-7..+7, +28..+36, +30..+36]`** (center `[0, +32, +34]`).
- **Takeaway (`RECKONED`)**: Evening the lift tint removes the red/pink cast on `hand_L` (`R - G` narrows by `~20..25` sRGB) and reduces `L_hand - neck` red excess, while leaving `hand_R` unchanged (`0.0`) at rest and leaving the overall luminance gap between `hand_L` and `hand_R` (and between `hand_L` and the darkened neck) intact.
