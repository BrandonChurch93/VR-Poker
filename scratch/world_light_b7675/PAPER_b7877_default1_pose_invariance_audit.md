# Default Paper 1 (B7877 Item 6): Pose & Multi-Moment Invariance Audit of `DONNIE_MIDFACE_KNEE` and Sal's Hand Cap (`by file`, nothing typed)

Date: 2026-12-14 (~2:16 PM MST)
Order: B7877 Item 6 ("When your list ends, begin the first item of your own default at once if it is a read by file or a paper (in place, forecast pushed first, no start, no removal, no mail to another builder) and say so in the same mail.")
File read: `/tmp/work_draw/src/world/lights.ts` (`lines 125–136, 210–220, 1405, 1443–1447, 1647, 1662, 1666, 1701`)

---

## 1. `DONNIE_MIDFACE_KNEE` Across Poses, Blendshapes, and Moments (`MEASURED` by file)

- **Mask input (`lights.ts:1405`)**: `vHeadRestPos = position;` — the **unmorphed, unskinned, rest-pose vertex attribute `position`** (not `transformed` and not `modelMatrix * transformed`).
- **Invariance (`MEASURED`)**: Because `dmfM` depends solely on `vHeadRestPos.y` (and in `fc769dae7628263f`, `vHeadRestPos.z` and `abs(vHeadRestPos.x)`), the spatial mask is **100% invariant** to:
  - head yaw, pitch, and roll (`seatDonnie` / `drawAt`),
  - shoulder turn and torso lean,
  - facial blendshapes (talking, blinking, laughing, sipping, frowning).
- **Activation across lighting angles**: `if (dmfPeak > 0.600 && dmfM > 0.0001)` activates only on highlights exceeding `0.600` linear (`directDiffuse + indirectDiffuse + directSpecular`). When Donnie turns away from the overhead lamp (`dmfPeak <= 0.600`), `dmfS = 1.0` (`0` change).

---

## 2. Sal's Hand Cap (`MEN_BODY_SKIN_GRADE.sal`) Across Poses and Moments (`MEASURED` by file)

- **Inputs (`lights.ts:1647, 1662, 1666, 1701`)**:
  - `vBodySkinWorldPos = (modelMatrix * bsWp).xyz` (post-skinning world position).
  - `vBodySkinWorldNY = normalize(mat3(modelMatrix) * objectNormal).y` (post-skinning world normal Y).
  - `bsNearFelt = smoothstep(1.02, 0.94, vBodySkinWorldPos.y)` (`1.0` for `world_y <= 0.94 m`, `0.0` for `world_y >= 1.02 m`).
  - `bsUp = smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt`.
  - `capStart = 0.30, capKnee = 0.20` (asymptotic ceiling `0.30 + 0.20 = 0.50` linear luminance when `bsUp * bsSkinMask = 1.0`).
- **Behavior across poses (`MEASURED` by file, `RECKONED` for unrendered poses)**:
  - Hands on/near the felt (`world_y <= 0.94 m`: idle, dealing, pushing chips): upward-facing skin (`worldNY >= 0.72`) gets full cap (`bsUp = 1.0`), smoothly tapering to `0.0` on side/underside normals (`worldNY <= 0.32`).
  - Raised hands (e.g., lifting cigar above `world_y = 1.02 m`): `bsNearFelt` drops to `0.0`, smoothly releasing the cap (`bsCapScale = 1.0`). **Potential multi-moment edge case (`RECKONED`, NOT READ on stills)**: a hand raised closer to the overhead bulb above `world_y = 1.02 m` is uncapped by `bsNearFelt` and could still burn if its irradiance exceeds the film/rough clip threshold.
