# B7758 Paper — Three FOUND, NOT MENDED Items in the Light (Scratch Only, Nothing Chosen)

- **Timestamp (MT)**: `2026-12-13 11:32 AM MST` (`MEASURED`)
- **Branch**: `agent/world-light-b7675-scratch` off `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`STATED`)
- **Status**: Reading & paper only; zero starts, zero edits under `src/`, `config/`, `tests/`, `public/`, or `pipeline/`; nothing chosen, named, offered, or laid; no bar MET (`STATED`).
- **Reads named first (`MEASURED`)**: `src/world/lights.ts` (`l.195–230, 870–885, 1455–1475, 1630–1660`), `tests/world.*.test.ts`, `tests/scene.donnie.*.test.ts`, `scratch/world_light_b7675/b7739_kept_sheet.jpg`, `scratch/world_light_b7675/b7744_kept_sheet.jpg`, `scratch/world_light_b7675/b7751_kept_sheet.jpg`.
- **Clarifications carried from B7758 Items 1–2 (`STATED`)**:
  - **Item 1 (Donnie's neck)**: two neck lines stay **NOT TYPED**; local `y` `-0.10..-0.14` catches chin points, so we wait for Donnie's head's builder's mesh parting of neck from chin.
  - **Item 2 (`w028` label)**: our `w028` leaves `sheenRoughnessFactor` at the file's `0.28` and overwrites `sheenColorFactor` from `[1, 1, 1]` to `[0.28, 0.28, 0.28]` — the two are not one knob (`MEASURED`, also stated in `432acaf6c6`).

---

## 1. Donnie's Two-Hand Colour Split on Both Tiers (Plainest From the Seat) (`MEASURED` & `RECKONED`)

- **What stands `FOUND, NOT MENDED` in `07307998`**: From the seat (`room.v1`), Donnie's right hand reads dark brown (`[140.8, 94.5, 68.3]`, `11.2` OUT on film; `[142.2, 96.4, 70.8]`, `9.8` on rough `w028`) beside an orange left hand (`[191.2, 111.7, 79.0]`, `12.9` OUT on film; `[198.4, 118.3, 87.4]`, `13.4` OUT on rough `w028`). In `src/world/lights.ts`, `bsUp` splits Donnie's hands by world `z` (`l.1643`), `bounceSide` zeroes shadow bounce on R (`l.1645`), `bsDonnieLScale` boosts only L by `vec3(2.08, 1.26, 1.58)` (`l.1652`), and `l.879` colour-masks `donnie_painted` after `bsGrade` rather than reusing `bsSkinMask`.
- **Least mend by file (lines counted)**:
  - `src/world/lights.ts`: **11 lines** (`l.879`: 1 line `mask -> "bsSkinMask"`; `l.1638–1640`: 3 lines -> 5 lines adding Donnie film and rough hand grades; `l.1641–1653`: 7 lines replacing Z-split `bsUp`, `bounceSide`, and removing `bsDonnieLScale`).
  - `pipeline/look/film-lab-record.json`: **1 hash line** (`sha256["src/world/lights.ts"]`, rebuilt via `node tools/record-film-lab.mjs` under B3478).
- **Forecast by test (`RECKONED`)**:
  - `tests/world.body.skin.test.ts`: **GREEN**.
  - `tests/world.donnie.neckstep.test.ts`: **GREEN**.
  - `tests/world.lights.test.ts`: **GREEN**.
  - `tests/world.hand.skin.seat.test.ts` and `tests/world.sal.bodymask.test.ts`: **RED** without `record-film-lab.mjs` rebuild in same commit (B3478); **GREEN** with rebuild.

---

## 2. Donnie's Bright Washed-Out Bare Neck Above the Collar (Second Plainest From the Seat) (`MEASURED` & `RECKONED`)

- **What stands `FOUND, NOT MENDED` in `07307998`**: From the seat (`room.v1`), Donnie's bare neck (`[1090, 315, 1126, 328]`) reads `[176.7, 113.9, 83.5]` vs V1 target `[135.1, 74.2, 45.0]` (`+41.6 / +39.7 / +38.5` OUT on both tiers). `src/world/lights.ts:1652` (`bsDonnieNeck`) targets body materials (`donnie_painted` / `donnie_clay_skin`), which do not draw that neck (`node head`, `donnie_clay_face` draws it).
- **Least mend by file (lines counted, contingent on Donnie's head's builder supplying the mesh parting of neck from chin)**:
  - `src/world/lights.ts`: **4 lines** inside `world.lights:headSkinColor` (`l.1465`, gated on `manKey === "donnie"` and the head builder's neck mask, multiplying `diffuseColor.rgb` by `vec3(0.554, 0.410, 0.299)`).
  - `pipeline/look/film-lab-record.json`: **1 hash line** (`sha256["src/world/lights.ts"]`, rebuilt via `node tools/record-film-lab.mjs` under B3478).
- **Forecast by test (`RECKONED`)**:
  - `tests/world.skin.grade.test.ts`, `tests/scene.donnie.mouth-tone.test.ts`, `tests/scene.donnie.mouth-neck.test.ts`, `tests/world.donnie.hairhue.test.ts`, `tests/world.donnie.neckstep.test.ts`: **GREEN** (with a mesh mask excluding chin, mouth, and face).
  - `tests/world.hand.skin.seat.test.ts` and `tests/world.sal.bodymask.test.ts`: **RED** without `record-film-lab.mjs` rebuild (B3478); **GREEN** with rebuild.

---

## 3. Pale Washed Band Across the Back of Donnie's Near (R) Hand Under Normal-Y `bsUp` (Third) (`MEASURED` & `RECKONED`)

- **What stands `FOUND, NOT MENDED` in the light**: When `bsUp` uses `smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt` (`src/world/lights.ts:1644`), `bsCapScale` (`capStart 0.04, capKnee 0.068`, `l.220–221, 1646–1648`) releases abruptly across the curved mid-back / knuckle ridge of Donnie's near hand (`NY` dropping `0.72 -> 0.32` while `y <= 0.96` carries full hand grade), producing a pale washed horizontal band across the back of the near hand (observed by eye in B7739 rough over-table, B7751 Item 3).
- **Least mend by file (lines counted)**:
  - `src/world/lights.ts`: **1 line** (`l.1644`, widening Donnie's `bsUp` lower edge from `0.32` to `0.05` — `smoothstep(0.05, 0.72, vBodySkinWorldNY) * bsNearFelt` — so `bsCapScale` eases smoothly around the curved back of the hand instead of releasing sharply at `NY = 0.32`).
  - `pipeline/look/film-lab-record.json`: **1 hash line** (`sha256["src/world/lights.ts"]`, rebuilt via `node tools/record-film-lab.mjs` under B3478).
- **Forecast by test (`RECKONED`)**:
  - `tests/world.body.skin.test.ts`, `tests/world.donnie.neckstep.test.ts`, `tests/world.lights.test.ts`: **GREEN**.
  - `tests/world.hand.skin.seat.test.ts` and `tests/world.sal.bodymask.test.ts`: **RED** without `record-film-lab.mjs` rebuild (B3478); **GREEN** with rebuild.
