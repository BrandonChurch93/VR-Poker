# B7744 Plan Paper — Item 4(i)–(vi) & Item 5 Timing Reckoning (Scratch Only)

- **Timestamp (MT)**: `2026-12-13 11:04 AM MST` (`MEASURED`)
- **Branch**: `agent/world-light-b7675-scratch` off `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`STATED`)
- **Status**: Reading & sums only; nothing named, offered, or laid; no bar MET (`STATED`).

---

## Item 4(i) — Tests of Record Forecast (`BY FILE`, Not by Run) (`MEASURED` by file read)

Our earlier "0 tests red" statement was **by file read only**, not by test run (`STATED`). Every test of record reading a changed line of `src/world/lights.ts` (`l.125, 879, 1638–1656`) or the hands' readings:

| Test File & Lines | What It Reads | Forecast (Lights Change Alone) | Kept Seconds |
|---|---|---|---|
| `tests/world.hand.skin.seat.test.ts:18–31` | SHA-256 of `src/world/lights.ts` (`l.24`) vs `pipeline/look/film-lab-record.json` | **RED** unless `node tools/record-film-lab.mjs` is rebuilt in the same commit (B3478); **GREEN** with rebuild | `UNKNOWN` (no kept run time in scratch) |
| `tests/world.sal.bodymask.test.ts:21–31` | SHA-256 of `src/world/lights.ts` (`l.29`) vs `pipeline/look/film-lab-record.json` | **RED** unless `node tools/record-film-lab.mjs` is rebuilt in the same commit (B3478); **GREEN** with rebuild | `UNKNOWN` |
| `tests/world.donnie.neckstep.test.ts:6, 47–65` | `DONNIE_NECK_FILL_STRENGTH` (`> 0.15` and `< 0.75`), `bsDonnieNeck`, `uBodySkinLamp` | **GREEN** (`0.16 > 0.15` and `< 0.75`) | `UNKNOWN` |
| `tests/world.body.skin.test.ts:9, 69–114` | `MEN_BODY_SKIN_GRADE`, `bsSkinMask`, `menBodySkinV3`, `smoothstep(0.54, 0.60, diffuseColor.r)`, hardcoded Dec 6 `MEASURED` | **GREEN** (all asserted strings and constants unchanged) | `UNKNOWN` |

---

## Item 4(ii) — Film: Which Film Pixels Move & Seat Forecast (`MEASURED` & `RECKONED`)

- **By file, which film pixels the change can move**:
  - `l.879` (`MEN_HAND_SPECS.donnie_painted`) and `l.1639` rough branch (`isDonniePainted`): **`0` film pixels** (rough-only material `donnie_painted`).
  - `l.1638–1639` film branch (`vec3(1.16, 1.10, 1.75)`) + `l.1641–1656` (way Part 2): **Donnie's film hands (`donnie_clay_skin` / `donnie.built.clay`, `y < 0.94`)** ONLY.
  - `l.125` (`DONNIE_NECK_FILL_STRENGTH = 0.4 -> 0.16`): **Donnie's film body neck (`y > 1.02` on `donnie_clay_skin`)**, if any `donnie_clay_skin` pixels sit visible above `y = 1.02` (not the head's bare neck `[1090, 315, 1126, 328]`).
- **Forecast for Donnie's film hands from the seat (`room.v1`, `1280x720`, `hand.before-draw`, `seed 1987`, `tick 33`)** (using kept B7703 & B7711 film measurements):
  - `seat_film_R_base` (`07307998`): **`[140.8, 94.5, 68.3]`** (`+-0.5`, `delta_v1 [-11.2, -2.9, -9.8]`, **OUT** in R).
  - `seat_film_L_base` (`07307998`): **`[191.2, 111.7, 79.0]`** (`+-0.5`, `delta_v1 [+6.2, -3.4, -12.9]`, **OUT** in B).
  - `seat_film_R_chg`: **`[147.9, 98.8, 74.5]`** (`+-1.0`, `delta_v1 [-4.1, +1.4, -3.6]`, `maxAbs 4.1`, **IN**).
  - `seat_film_L_chg`: **`[178.0, 106.9, 87.8]`** (`+-1.0`, `delta_v1 [-7.0, -8.2, -4.1]`, `maxAbs 8.2`, **IN**).

---

## Item 4(iii) — Vince and Sal: File Audit & Rough Hand Forecast (`MEASURED` & `RECKONED`)

- **By file**: Does `l.879` (`donnie_painted`), `l.1639` (`isDonniePainted`), `l.1641–1656` (`entry.man === "donnie"`), or `l.125` (`entry.man === "donnie"`) reach Vince's or Sal's hands or cloth on either tier? **NO — `0` pixels on both tiers** (`MEASURED` by file read).
- **Forecast for Vince's and Sal's rough hands (`room.v1`, `w028`, `base` and `chg`, `delta = 0.0` exact, `+-0.5`)**:
  - `vince_R_hand` (`b1332` `[312,518,375,545]`): **`[192.0, 138.8, 108.0]`** base & chg (`delta 0.0`).
  - `vince_L_hand` (`b1332` `[415,420,445,444]`): **`[99.6, 60.0, 42.6]`** base & chg (`delta 0.0`).
  - `sal_R_hand` (`b1332` `[556,368,594,384]`): **`[190.2, 117.5, 96.0]`** base & chg (`delta 0.0`).
  - `sal_L_hand` (`b1332` `[734,392,760,408]`): **`[99.1, 33.6, 42.0]`** base & chg (`delta 0.0`).

---

## Item 4(iv) — Right Hand From Over the Table With the Change (`MEASURED`)

Already measured in `b7739_measure.json` (`PAPER_b7739_result.md`, `100832a6c1`):
- `over_rough_R_base_w028` (`[1080, 300, 1380, 560]`): mean **`[149.0, 81.4, 53.7]`**, `p99 [151.0, 84.0, 56.0]`.
- `over_rough_R_chg_b7739` (`[1080, 300, 1380, 560]`): mean **`[151.1, 83.0, 62.1]`**, `p99 [179.0, 103.0, 79.0]`.

---

## Item 4(v) — The Whole Change as One Diff & Plain-Word Explanation (`STATED`)

Files touched: **`src/world/lights.ts`** only (plus `pipeline/look/film-lab-record.json` via `node tools/record-film-lab.mjs` if ever committed under B3478):

```diff
--- a/src/world/lights.ts
+++ b/src/world/lights.ts
@@ -122,7 +122,7 @@
 export const DONNIE_HAIR_HUE_SCALE: readonly [number, number, number] = [0.695, 1.5, 2.08];
 
 /** B1570 (5) / B1615 (5): lamp-scaled warm indirect fill on Donnie's shadowed upper neck (donnie_clay_skin). */
-export const DONNIE_NECK_FILL_STRENGTH = 0.4;
+export const DONNIE_NECK_FILL_STRENGTH = 0.16;
 
@@ -876,7 +876,7 @@
     donnie_clay_skin: { scale: "vec3(0.760, 0.645, 0.525)", mask: null },
     donnie_painted: {
       scale: "vec3(0.760, 0.675, 0.605)",
-      mask: "smoothstep(0.18, 0.28, diffuseColor.r - diffuseColor.b) * smoothstep(0.16, 0.22, diffuseColor.b)",
+      mask: "bsSkinMask",
     },
   };
@@ -1635,23 +1635,17 @@
                 ? "float bsMask = smoothstep(0.22, 0.28, diffuseColor.r) * smoothstep(0.16, 0.21, diffuseColor.r - diffuseColor.g) * smoothstep(0.18, 0.23, diffuseColor.r - diffuseColor.b) * (1.0 - smoothstep(0.16, 0.22, diffuseColor.g));"
                 : "float bsMask = 1.0;";
             const donnieCompExpr = isDonniePainted
-              ? `vec3 bsGrade = vec3(${gr.toFixed(4)}, ${gg.toFixed(4)}, ${gb.toFixed(4)}) * mix(vec3(1.16, 1.02, 1.02), vec3(${spec.roughComp[0].toFixed(4)}, ${spec.roughComp[1].toFixed(4)}, ${spec.roughComp[2].toFixed(4)}), smoothstep(0.94, 1.02, vBodySkinWorldPos.y));`
-              : `vec3 bsGrade = vec3(${gr.toFixed(4)}, ${gg.toFixed(4)}, ${gb.toFixed(4)});`;
-            const upExpr =
-              entry.man === "donnie"
-                ? "float bsUp = smoothstep(0.24, 0.04, vBodySkinWorldPos.z) * bsNearFelt;"
-                : "float bsUp = smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt;";
-            const bounceSide = entry.man === "donnie" ? " * (1.0 - bsUp)" : "";
+              ? `vec3 bsGrade = vec3(${gr.toFixed(4)}, ${gg.toFixed(4)}, ${gb.toFixed(4)}) * mix(vec3(1.526, 1.511, 2.149), vec3(${spec.roughComp[0].toFixed(4)}, ${spec.roughComp[1].toFixed(4)}, ${spec.roughComp[2].toFixed(4)}), smoothstep(0.94, 1.02, vBodySkinWorldPos.y));`
+              : entry.man === "donnie"
+                ? `vec3 bsGrade = vec3(${gr.toFixed(4)}, ${gg.toFixed(4)}, ${gb.toFixed(4)}) * mix(vec3(1.16, 1.10, 1.75), vec3(1.0), smoothstep(0.94, 1.02, vBodySkinWorldPos.y));`
+                : `vec3 bsGrade = vec3(${gr.toFixed(4)}, ${gg.toFixed(4)}, ${gb.toFixed(4)});`;
+            const upExpr = "float bsUp = smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt;";
+            const bounceSide = "";
             ...
             const donnieHandLift =
               entry.man === "donnie"
-                ? `\n    float bsDonnieL = (1.0 - bsUp) * bsNearFelt * bsSkinMask;\n    vec3 bsDonnieLScale = mix(vec3(1.0), vec3(2.08, 1.26, 1.58), bsDonnieL);\n    reflectedLight.directDiffuse *= bsDonnieLScale;\n    reflectedLight.indirectDiffuse *= bsDonnieLScale;\n    float bsDonnieNeck = smoothstep(1.02, 1.10, vBodySkinWorldPos.y) * bsShadow * bsSkinMask;\n    reflectedLight.indirectDiffuse += diffuseColor.rgb * (uBodySkinLamp * ${DONNIE_NECK_FILL_STRENGTH.toFixed(3)}) * bsDonnieNeck;`
+                ? `\n    float bsDonnieNeck = smoothstep(1.02, 1.10, vBodySkinWorldPos.y) * bsShadow * bsSkinMask;\n    reflectedLight.indirectDiffuse += diffuseColor.rgb * (uBodySkinLamp * ${DONNIE_NECK_FILL_STRENGTH.toFixed(3)}) * bsDonnieNeck;`
                 : "";
```

- **Plain words**:
  - `l.125` (`DONNIE_NECK_FILL_STRENGTH`): warm lamp-scaled fill light added only to Donnie's shadowed upper body neck (`y > 1.02` on `donnie_clay_skin` / `donnie_painted`), lowered from `0.40` to `0.16`.
  - **Way Part 2** (`l.1641–1656`): stops treating Donnie's left and right hands differently by z-position — gives both hands the same upward-normal highlight cap (`bsUp`), removes the `2.08x` left-hand-only red multiplier (`bsDonnieLScale`), and lets shadow bounce reach both hands (`bounceSide = ""`).
  - **Does `0.28` in `build_body.py` still stand under it?**: **YES** — with `donnie_painted` at `sheenColorFactor [0.28, 0.28, 0.28]` and `sheenRoughnessFactor 0.28`, both rough hands sit IN (`R 4.6`, `L 4.5`) and cuffs/lapel move `0.0` (`MEASURED`).

---

## Item 4(vi) — Bare Neck (`[1090, 315, 1126, 328]` on `donnie_clay_face`) (`MEASURED` & `RECKONED`, Not Typed)

- **Which `lights.ts` numbers reach `donnie_clay_face` at the bare neck**: `MEN_SKIN_GRADE.donnie` (`l.157–169`: `grade [1.92, 2.48, 2.28]`, `feltStrength 0.14`, `downCap 0.55`) and `HEAD_WRAP_BY_MAT.donnie_clay_face = 0.05` (`l.890`).
- **Least change by sum to bring bare neck (`[176.7, 113.9, 83.5]`, linear `[0.4380, 0.1680, 0.0876]`) within `+-10` of V1 (`[135.1, 74.2, 45.0]`, linear `[0.2427, 0.0689, 0.0262]`)**:
  - Lowering whole-head `MEN_SKIN_GRADE.donnie.grade` (`l.158`) by `[0.554, 0.410, 0.299]` (to `[1.06, 1.02, 0.68]`) would darken Donnie's face/cheeks by `45–70%` and turn `tests/world.skin.grade.test.ts` and `tests/scene.donnie.mouth-tone.test.ts` **RED**.
  - Instead, the least change that brings bare neck IN without touching face/cheeks/mouth is a **local sub-chin neck multiplier** on `donnie_clay_face` in `headFeltSeen` (`lights.ts:1346–1371`), gated below the jaw (`smoothstep(-0.10, -0.14, vHeadLocalPos.y)`) with **`vec3(0.55, 0.41, 0.30)`** — bringing bare neck to `~[135, 74, 45]` (`<= 5 / 255` from V1, IN) while forecasting **GREEN** on `tests/world.skin.grade.test.ts`, `tests/scene.donnie.mouth-tone.test.ts`, `tests/world.donnie.hairhue.test.ts`, and `tests/world.donnie.neckstep.test.ts` (`RECKONED`, not typed).

---

## Item 5 Timing Reckoning (`RECKONED`, Bound `300 s`)

- `v1_film_base` (`room.v1`, `1280x720`, film): `~82 s` (per B7703 `v1_film_chg = 81.83 s`).
- `v1_film_chg` (`room.v1`, `1280x720`, film): `~82 s`.
- `v1_rough_base_w028` (`room.v1`, `1280x720`, rough — contains BOTH Vince's hands AND Sal's hands in the same frame): `~20 s` (per B7739 `19.55 s`).
- `v1_rough_chg_b7739` (`room.v1`, `1280x720`, rough — contains BOTH Vince's hands AND Sal's hands): `~18 s` (per B7739 `17.55 s`).
- **Total reckoned**: **`~202 s` (+ ~10 s Vite/measure = `~212 s`)**, **`~88 s` under the `300 s` bound** — all 3 men's pairs (Donnie film, Vince rough, Sal rough) fit comfortably in 4 stills without dropping Sal's pair (`RECKONED`).
