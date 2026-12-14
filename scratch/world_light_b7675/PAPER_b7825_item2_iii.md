# B7825 Item 2(iii) Paper — What a Join of the Scratch Change Would Carry (NOT TYPED; Nothing Offered)

- **Timestamp (MT)**: `2026-12-14 11:59 MST` (`MEASURED` by file read)
- **Status**: **On paper only; NOT TYPED; nothing offered.** Pushed via GitHub Contents API per B7825 Item 2.

---

## Pre-Read Forecast (cast before grepping `tools/record-film-lab.mjs` and `tests/`)

1. Files & lines: `src/world/lights.ts` (`l.1466–1472` Donnie neck cut, `l.1659` `vec3(1.46)` lift and the 1-line least-change place for Donnie's right hand on film) + `pipeline/look/film-lab-record.json` (B3478 rebuild because `record-film-lab.mjs` hashes `src/world/lights.ts`).
2. Tests of record: B3478 pair (`tests/world.hand.skin.seat.test.ts`, `tests/world.sal.bodymask.test.ts`) plus unit/shader tests on `menBodySkin` / `headSkinGrade` / `donnie` neck & hands, plus Donnie/hand browser tests.
3. `NOT READ`: XR headset, hardware graphics card / GPU, and public address.

---

## 1. Files & Lines a Join Would Have to Carry (`MEASURED`, NOT TYPED)

1. **`src/world/lights.ts` `l.1466–1472`** (`7` lines, Donnie neck cut inside `world.lights:headSkinGrade`):
   - `dnNeckY = 1.0 - smoothstep(-0.170, -0.158, vHeadRestPos.y);`
   - `dnNeckMask = dnNeckY * sgMask;`
   - `diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.554, 0.410, 0.299), dnNeckMask);`
2. **`src/world/lights.ts` `l.1659`** (`l.1652` on `07307998`, inside `donnieHandLift` of `world.lights:menBodySkinLight`):
   - Current scratch change: `vec3(1.46)` replacing `vec3(2.08, 1.26, 1.58)` in `bsDonnieLScale`.
   - **One place of the least change for Donnie's right hand on film (NOT TYPED)**: on the same line **`src/world/lights.ts:1659`** (`l.1652` on `07307998`), `float bsDonnieL = (1.0 - bsUp) * bsNearFelt * bsSkinMask;` -> `float bsDonnieL = bsNearFelt * bsSkinMask;` (leaves `bsUp` at `l.1650`, `bounceSide` at `l.1651`, and the right-hand `capStart/capKnee` cap at `l.1653–1656` untouched).
3. **`pipeline/look/film-lab-record.json`** (standing rule **B3478**):
   - `tools/record-film-lab.mjs:15, 26` hashes `src/world/lights.ts` into `pipeline/look/film-lab-record.json`, so any commit touching `src/world/lights.ts` must rebuild `node tools/record-film-lab.mjs` in the same commit.

---

## 2. Tests of Record Reading Those Lines (`MEASURED` by file)

- **B3478 mandatory pair (read `film-lab-record.json` + `lights.ts`)**:
  - `tests/world.hand.skin.seat.test.ts`
  - `tests/world.sal.bodymask.test.ts` (via `tests/world.sal.bodymask.helpers.ts`)
  - `tests/world.sal.bodymask.whole.test.ts`
- **Direct unit / shader tests on `menBodySkin` / `headSkinGrade` / `donnie` neck & hands**:
  - `tests/world.body.skin.test.ts`
  - `tests/world.donnie.neckstep.test.ts`
  - `tests/world.hand.skin.test.ts`
  - `tests/scene.donnie.body.test.ts`
- **Browser tests of record on Donnie's head, mouth, eyes, and hands (`BROWSER_TESTS` in `vite.config.ts`)**:
  - `tests/world.donnie.eyewhite.test.ts`
  - `tests/world.donnie.forehead-r240.browser.test.ts`
  - `tests/world.donnie.laugh-lip-r255.browser.test.ts`
  - `tests/world.donnie.mouthbox.test.ts`
  - `tests/world.donnie.sockets.test.ts`
  - `tests/world.hand.fan-skin.browser.test.ts`
  - `tests/world.hand.sleeve.near.test.ts`
  - `tests/world.hand.sleeve.sat.test.ts`

---

## 3. What Stays `NOT READ`
- **A headset**: no WebXR stereo HMD / standalone XR headset run.
- **A graphics card**: no hardware GPU (Tesla T4 or consumer GPU); sandbox Chromium runs SwiftShader software WebGL only.
- **The public address**: no read against the deployed public URL / CDN / live user browser.

---

## Forecast Verdicts (`MEASURED`)
1. Files & lines (`lights.ts:1466–1472`, `lights.ts:1659` including least-change place, `pipeline/look/film-lab-record.json`): **STOOD**.
2. Tests of record (`world.hand.skin.seat`, `world.sal.bodymask`, `world.body.skin`, `world.donnie.neckstep`, Donnie/hand browser tests): **STOOD**.
3. `NOT READ` list (headset, graphics card, public address): **STOOD**.
