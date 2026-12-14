# B7861 Item 2 / B7868 Item 2: Donnie's `+z > 0.24 m` Red Lift vs Cap Edge and Bare-Wrist World Position

Date: 2026-12-14 (~2:05 PM MST)
Order: B7868 Item 2 ("What stands of the ONE read by file asked there, after 3, nothing typed: whether the lift of up to 2.08 in red with no cap beyond 0.24 m to +z is so in your tree, and whether the bare wrist of your still lies in that place.")
Files read: `/tmp/work_draw/src/world/lights.ts` (`lines 231–240, 1656–1671`), `/tmp/work_draw/src/scenes/donnie/built/man.ts` (`lines 726–731`), `/tmp/work_draw/src/scenes/sal/puppet/pose.ts` (`lines 31–35`), `/tmp/work_draw/src/scenes/sal/puppet/picture.ts` (`lines 20–25`), `/tmp/work_draw/public/assets/men/donnie-body.rough.glb`

---

## 1. Does the `2.08x` Red Lift with No Cap Beyond `+0.24 m` in `+z` Hold in Our Tree? (`MEASURED`, YES)

- **YES**, verbatim in `/tmp/work_draw/src/world/lights.ts` (line numbers in our tree):
  - `MEN_BODY_SKIN_GRADE.donnie` (`lines 231–240`): `capStart = 0.04`, `capKnee = 0.068`.
  - `upExpr` (`line 1661`): `float bsUp = smoothstep(0.24, 0.04, vBodySkinWorldPos.z) * bsNearFelt;` -> **`bsUp` falls to `0.0000` for `vBodySkinWorldPos.z >= +0.24 m`**.
  - `capSnippet` (`line 1666`): `if (bsUp > 0.001 && bsY > 0.0400)` -> **NO CAP ACTS** when `vBodySkinWorldPos.z >= +0.24 m` (`bsUp = 0.0`).
  - `donnieHandLift` (`line 1670`):
    - `float bsDonnieL = (1.0 - bsUp) * bsNearFelt * bsSkinMask;` -> **`bsDonnieL = 1.0000`** for `vBodySkinWorldPos.z >= +0.24 m`, `vBodySkinWorldPos.y <= 0.94`, and `bsSkinMask = 1.0`.
    - `vec3 bsDonnieLScale = mix(vec3(1.0), vec3(2.08, 1.26, 1.58), bsDonnieL);` multiplies both `reflectedLight.directDiffuse` and `reflectedLight.indirectDiffuse` by **`2.08` in red** with zero cap.
  - Additionally, on rough (`isDonniePainted`), `donnieCompExpr` (`line 1657`) multiplies `bsGrade` by `vec3(1.16, 1.02, 1.02)` below `vBodySkinWorldPos.y = 0.94`, giving a combined `2.08 * 1.16 = 2.41x` uncapped red lift relative to base `bsGrade` on rough Donnie below `y = 0.94`.

---

## 2. Does Donnie's Bare Wrist Lie in That `vBodySkinWorldPos.z >= +0.24 m` Place? (`MEASURED`, YES)

- From `picture.ts:23`, `layout.ts:25–26`, `pose.ts:31–35`, and `man.ts:726–731`:
  - Donnie's seat in room space is `seatX = (1271.0 - 790.5) / (674 / 1.2) = +0.8555 m`, `seatZ = (799.5 - 800.5) / (674 / 1.2) = -0.0018 m`, facing `(-1, 0, 0)` (`rotation.y = -pi/2`), so **`world_z = -0.0018 + local_x`** (in rest pose; shoulder/arm pose shifts `z` slightly forward/outward).
- From `donnie-body.rough.glb` (`donnie_painted`, `659` left-hand/wrist skin vertices):
  - `local_x` spans **`[+0.059, +0.270]`** -> **`world_z` spans `[+0.057, +0.268]`** (`world_y` in **`[0.711, 0.805] < 0.94`**, so `bsNearFelt = 1.0`).
- **Conclusion (`MEASURED`)**: **YES** — the outer/cuff-side edge of Donnie's left wrist (`world_z` in `[+0.240, +0.268]`, `world_y < 0.94`) lies **directly inside the `vBodySkinWorldPos.z >= +0.24 m` zone** where `bsUp = 0.0` (cap off), `bsDonnieL = 1.0` (`2.08x` red lift), and on rough `donnieCompExpr` adds `1.16x` red.
- (Note: confirming the men's builder's secondary read on `179` vertices at `213/180/126`: `donnie-body.rough.glb` indeed has `179` vertices at float32 linear `[0.835, 0.705, 0.495]`, `y = 0.722..1.111`, matching `213/180/126` when multiplied by `255`. Nothing typed; B7850 5 stays NOT GRANTED.)
