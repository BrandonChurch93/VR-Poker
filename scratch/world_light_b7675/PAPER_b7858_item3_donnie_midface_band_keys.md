# B7858 Item 3: What `DONNIE_MIDFACE_KNEE` Keys On and Least Change in Words to Hold It to the Front of Donnie's Face

Date: 2026-12-14 (~1:52 PM MST)
Order: B7858 Item 3 ("On paper, by file, no start: say what the band keys on (height in the world alone, or more), and the least change in words that would hold it to the front of the face; nothing typed.")
File read: `/tmp/work_draw/src/world/lights.ts` (`38ed4dcb91`, lines `125–132`, `1435–1443`, `1460`)

---

## 1. What the Band Currently Keys On (`MEASURED`, by file)

- `DONNIE_MIDFACE_KNEE` (`src/world/lights.ts:125-132, 1439-1443`) keys on **rest-pose head-local height `vHeadRestPos.y` ALONE** (not world height, and with **no `x` gate and no `z` gate**):
  - `float dmfM = smoothstep(-0.074, -0.064, vHeadRestPos.y) * (1.0 - smoothstep(0.022, 0.038, vHeadRestPos.y));`
  - Inside `lights_fragment_end` on Donnie's head shader (`manKey === "donnie"`), any fragment with `dmfPeak > 0.600` (`max` of `directDiffuse + indirectDiffuse + directSpecular`) and `vHeadRestPos.y` inside `[-0.074, 0.038]` is compressed by `slope = 2.0`.
- **Why it wraps around Donnie's right temple, ear, and hat-brim band (`x = 1131..1262, y = 185..235`; `1,542` px on film, `1,483` px on rough)**:
  - Because `dmfM` checks only `vHeadRestPos.y` with no `z` (front/back) or `x` (left/right) bound, it forms a full 360-degree horizontal ring around Donnie's head at eye/brow/cheek height, hitting the lit right side of his temple/ear/hat-brim wherever peak diffuse+specular exceeds `0.600`.

---

## 2. Least Change in Words to Hold It to the Front of the Face (Nothing Typed)

- Multiply `dmfM` in `donnieMidfaceKneeSnippet` (`src/world/lights.ts:1442`) by a front-of-face **`vHeadRestPos.z` smoothstep gate** (the exact same varying already used three lines above in `donnieLipKneeSnippet` on line `1437`: `smoothstep(zLo, zHi, vHeadRestPos.z)`, e.g. gating forward of the ear/temple plane `vHeadRestPos.z > 0.0`, with exact `zLo, zHi` chosen from the head mesh coordinates before any edit), and optionally an `abs(vHeadRestPos.x)` width gate if needed (`1.0 - smoothstep(xLo, xHi, abs(vHeadRestPos.x))`, also already used on line `1437`).
- Because `vHeadRestPos` is already declared and populated on Donnie's head shader (`lights.ts:1460`), this requires **zero new varyings, zero new uniforms, and only 1 to 2 lines** inside `donnieMidfaceKneeSnippet` (plus storing the `zLo, zHi` constants in `DONNIE_MIDFACE_KNEE`). Nothing typed; awaits ruling.
