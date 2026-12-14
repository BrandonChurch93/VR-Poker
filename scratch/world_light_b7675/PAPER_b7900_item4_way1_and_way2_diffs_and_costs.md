# B7900 Item 4 Paper: Exact Paper Diffs, Resulting Linear/sRGB Tables Beside `L`, and Start Costs for Way 1 and Way 2

Date: 2026-12-14 (~2:53 PM MST)
Order: B7900 Item 4 (by file, nothing typed, no start, nothing chosen)
Basis: Linear-light RGB reflectance in `[0, 1]` before lighting (with sRGB `0–255` equivalent), beside approved `L` linear means from `PAPER.B7894.163.md` at `2b165bc3` (boxes placed by eye; a picture's px rule nothing):
- **`L` Vince**: `[0.630, 0.353, 0.271]` (`205.9/157.5/139.6`)
- **`L` Sal**: `[0.565, 0.297, 0.222]` (`195.9/144.8/126.2`)
- **`L` Donnie**: `[0.639, 0.363, 0.283]` (`207.6/159.6/142.3`)
- Target unified room-calibrated family: `~[0.54–0.58, 0.22–0.24, 0.17–0.19]` linear (`~195–201 / 128–133 / 115–121` sRGB), matching Sal's existing stored neck (`[0.561, 0.231, 0.180]`), Sal's existing graded hand (`[0.581, 0.217, 0.190]`), and `worldMaterial("clay")` midpoint (`[0.543, 0.234, 0.171]`).

---

## 1. Way 1 — Unify Stored Source Space (Men's Builder + Light's Builder)

### 1a. What Light's Builder Would Need From Men's Builder (Lead Carries; We Mail Him Nothing)
- **Files (Men's builder)**:
  1. `pipeline/blender/sal/build_body.py` (and `sal-body.{film,rough}.glb`): raise Sal's hand/finger vertex-colour paint from `[0.368, 0.096, 0.076]` (film) / `[0.396, 0.106, 0.082]` (rough) to match his own neck **`[0.561, 0.231, 0.180]`** linear (`143/59/46` stored byte equivalent), keeping `sal_clay_skin` in `KEPT`.
  2. `pipeline/blender/rough_pack.mjs` (and `vince-body.rough.glb`, `donnie-body.rough.glb`): set `vince_painted` and `donnie_painted` drawn skin paint from `[0.669, 0.352, 0.257]` / `[0.640, 0.307, 0.211]` to **`[0.543, 0.234, 0.171]`** linear (matching their film `worldMaterial("clay")` midpoint, so film and rough share one base; note `bsMask` threshold `r > 0.54` in `lights.ts:1656` must drop to `0.48..0.52` so `[0.543, 0.234, 0.171]` clears `bsMask = 1.0` cleanly).

### 1b. Paper Diff — Light's Builder (`src/world/lights.ts`, nothing typed)
```diff
--- a/src/world/lights.ts
+++ b/src/world/lights.ts
@@ -211,30 +211,30 @@ export const MEN_BODY_SKIN_GRADE: Readonly<Record<"sal" | "vince" | "donnie", Me
   sal: {
-    grade: [1.58, 2.26, 2.50],
+    grade: [1.00, 1.00, 1.00],
     roughMin: 0.94,
     shadowBounce: [0.52, 0.72, 1.15],
     shadowLo: 0.01,
     shadowHi: 0.16,
     capStart: 0.30,
     capKnee: 0.20,
     roughComp: [1.0, 0.96, 0.95],
   },
   vince: {
-    grade: [0.71, 0.79, 1.05],
+    grade: [1.00, 1.00, 1.00],
     roughMin: 0.94,
     shadowBounce: [0.92, 0.78, 0.88],
     shadowLo: 0.02,
     shadowHi: 0.36,
-    capStart: 0.120,
-    capKnee: 0.055,
-    roughComp: [1.04, 0.96, 0.90],
+    capStart: 0.160,
+    capKnee: 0.080,
+    roughComp: [1.00, 1.00, 1.00],
   },
   donnie: {
-    grade: [0.65, 0.72, 0.76],
+    grade: [1.00, 1.00, 1.00],
     roughMin: 0.94,
     shadowBounce: [0.45, 0.30, 0.36],
     shadowLo: 0.01,
     shadowHi: 0.28,
-    capStart: 0.04,
-    capKnee: 0.068,
-    roughComp: [0.88, 0.86, 0.82],
+    capStart: 0.12,
+    capKnee: 0.080,
+    roughComp: [1.00, 1.00, 1.00],
   },
@@ -1655,10 +1655,8 @@
             const maskExpr = entry.painted
-              ? "float bsMask = smoothstep(0.54, 0.60, diffuseColor.r) * smoothstep(0.20, 0.25, diffuseColor.r - diffuseColor.g) * smoothstep(0.30, 0.36, diffuseColor.r - diffuseColor.b);"
+              ? "float bsMask = smoothstep(0.46, 0.51, diffuseColor.r) * smoothstep(0.20, 0.25, diffuseColor.r - diffuseColor.g) * smoothstep(0.28, 0.34, diffuseColor.r - diffuseColor.b);"
               : isSalRough
-                ? "float bsMask = smoothstep(0.22, 0.28, diffuseColor.r) * smoothstep(0.16, 0.21, diffuseColor.r - diffuseColor.g) * smoothstep(0.18, 0.23, diffuseColor.r - diffuseColor.b) * (1.0 - smoothstep(0.16, 0.22, diffuseColor.g));"
+                ? "float bsMask = smoothstep(0.46, 0.51, diffuseColor.r) * smoothstep(0.20, 0.25, diffuseColor.r - diffuseColor.g) * smoothstep(0.28, 0.34, diffuseColor.r - diffuseColor.b);"
                 : "float bsMask = 1.0;";
-            const donnieCompExpr = isDonniePainted
-              ? `vec3 bsGrade = vec3(${gr.toFixed(4)}, ${gg.toFixed(4)}, ${gb.toFixed(4)}) * mix(vec3(1.16, 1.02, 1.02), vec3(${spec.roughComp[0].toFixed(4)}, ${spec.roughComp[1].toFixed(4)}, ${spec.roughComp[2].toFixed(4)}), smoothstep(0.94, 1.02, vBodySkinWorldPos.y));`
-              : `vec3 bsGrade = vec3(${gr.toFixed(4)}, ${gg.toFixed(4)}, ${gb.toFixed(4)});`;
+            const donnieCompExpr = `vec3 bsGrade = vec3(${gr.toFixed(4)}, ${gg.toFixed(4)}, ${gb.toFixed(4)});`;
@@ -1664,12 +1662,9 @@
             const upExpr =
-              entry.man === "donnie"
-                ? "float bsUp = smoothstep(0.24, 0.04, vBodySkinWorldPos.z) * bsNearFelt;"
-                : "float bsUp = smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt;";
-            const bounceSide = entry.man === "donnie" ? " * (1.0 - bsUp)" : "";
+              "float bsUp = smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt;";
+            const bounceSide = "";
@@ -1673,6 +1668,3 @@
             const donnieHandLift =
               entry.man === "donnie"
-                ? `\n    float bsDonnieL = (1.0 - bsUp) * bsNearFelt * bsSkinMask;\n    vec3 bsDonnieLScale = mix(vec3(1.0), vec3(2.08, 1.26, 1.58), bsDonnieL);\n    reflectedLight.directDiffuse *= bsDonnieLScale;\n    reflectedLight.indirectDiffuse *= bsDonnieLScale;\n    float bsDonnieNeck = smoothstep(1.02, 1.10, vBodySkinWorldPos.y) * bsShadow * bsSkinMask;\n    reflectedLight.indirectDiffuse += diffuseColor.rgb * (uBodySkinLamp * ${DONNIE_NECK_FILL_STRENGTH.toFixed(3)}) * bsDonnieNeck;`
+                ? `\n    float bsDonnieNeck = smoothstep(1.02, 1.10, vBodySkinWorldPos.y) * bsShadow * bsSkinMask;\n    reflectedLight.indirectDiffuse += diffuseColor.rgb * (uBodySkinLamp * ${DONNIE_NECK_FILL_STRENGTH.toFixed(3)}) * bsDonnieNeck;`
                 : "";
```
Plus light's builder rebuilds `pipeline/look/film-lab-record.json` (`node tools/record-film-lab.mjs`) and runs `tests/world.hand.skin.seat.test.ts` and `tests/world.sal.bodymask.test.ts` (B3478).

### 1c. Resulting Numbers Under Way 1 (Linear Basis, Beside `L`)

| Man / Surface / Tier | Stored Linear | Effective Linear (post grade) | sRGB 0–255 equiv | Ratio to `L` own man (linear R/G/B) |
|---|---|---|---|---|
| **Sal** film hand & neck | `[0.561, 0.231, 0.180]` | **`[0.561, 0.231, 0.180]`** | `197.4 / 132.1 / 117.6` | `0.99 / 0.78 / 0.81` |
| **Sal** rough hand & neck | `[0.561, 0.231, 0.180]` | **`[0.561, 0.222, 0.171]`** | `197.4 / 129.6 / 114.9` | `0.99 / 0.75 / 0.77` |
| **Vince** film & rough hand & neck | `[0.543, 0.234, 0.171]` | **`[0.543, 0.234, 0.171]`** | `194.6 / 132.9 / 114.9` | `0.86 / 0.66 / 0.63` |
| **Donnie** film & rough hand R/L & neck | `[0.543, 0.234, 0.171]` | **`[0.543, 0.234, 0.171]`** | `194.6 / 132.9 / 114.9` | `0.85 / 0.64 / 0.60` |

### 1d. Starts That Would Show Way 1 & Their Cost (`RECKONED`)
1. **1 rough pair (`V1` `hand.before-draw`, base vs Way 1)** after men's builder's GLBs land: `~41 s` (bound `120 s`), `memLeast ~5,300 MB`, `~3.2 MB` under `/dev/shm` + `~10 MB` cache under `/tmp` (or `~0 MB` reusing cache).
2. **1 film pair (`V1` `hand.before-draw`, base vs Way 1)**: `~180 s` (bound `240 s`), `memLeast ~4,100 MB`, `~4.0 MB` under `/dev/shm` + `~10 MB` cache under `/tmp`.
3. **2 unit/record tests** (`node tools/record-film-lab.mjs`, `world.hand.skin.seat.test.ts`, `world.sal.bodymask.test.ts`): `~15 s`, `memLeast > 6,000 MB`, `0 MB` extra disk.

---

## 2. Way 2 — Shader-Side Harmonization in `lights.ts` Alone (Men's Builder: `0` Files)

### 2a. Paper Diff — Light's Builder (`src/world/lights.ts` ONLY, nothing typed)
```diff
--- a/src/world/lights.ts
+++ b/src/world/lights.ts
@@ -220,21 +220,21 @@ export const MEN_BODY_SKIN_GRADE: Readonly<Record<"sal" | "vince" | "donnie", Me
   vince: {
-    grade: [0.71, 0.79, 1.05],
+    grade: [1.00, 1.00, 1.05],
     roughMin: 0.94,
     shadowBounce: [0.92, 0.78, 0.88],
     shadowLo: 0.02,
     shadowHi: 0.36,
-    capStart: 0.120,
-    capKnee: 0.055,
-    roughComp: [1.04, 0.96, 0.90],
+    capStart: 0.160,
+    capKnee: 0.080,
+    roughComp: [0.81, 0.66, 0.67],
   },
   donnie: {
-    grade: [0.65, 0.72, 0.76],
+    grade: [1.00, 1.00, 1.05],
     roughMin: 0.94,
     shadowBounce: [0.45, 0.30, 0.36],
     shadowLo: 0.01,
     shadowHi: 0.28,
-    capStart: 0.04,
-    capKnee: 0.068,
-    roughComp: [0.88, 0.86, 0.82],
+    capStart: 0.12,
+    capKnee: 0.080,
+    roughComp: [0.85, 0.76, 0.81],
   },
@@ -1660,18 +1660,13 @@
             const donnieCompExpr = isDonniePainted
-              ? `vec3 bsGrade = vec3(${gr.toFixed(4)}, ${gg.toFixed(4)}, ${gb.toFixed(4)}) * mix(vec3(1.16, 1.02, 1.02), vec3(${spec.roughComp[0].toFixed(4)}, ${spec.roughComp[1].toFixed(4)}, ${spec.roughComp[2].toFixed(4)}), smoothstep(0.94, 1.02, vBodySkinWorldPos.y));`
+              ? `vec3 bsGrade = vec3(${(spec.grade[0] * spec.roughComp[0]).toFixed(4)}, ${(spec.grade[1] * spec.roughComp[1]).toFixed(4)}, ${(spec.grade[2] * spec.roughComp[2]).toFixed(4)});`
+              : entry.man === "sal"
+                ? `vec3 bsGrade = mix(vec3(1.0), vec3(${gr.toFixed(4)}, ${gg.toFixed(4)}, ${gb.toFixed(4)}), smoothstep(1.02, 0.94, vBodySkinWorldPos.y));`
               : `vec3 bsGrade = vec3(${gr.toFixed(4)}, ${gg.toFixed(4)}, ${gb.toFixed(4)});`;
             const upExpr =
-              entry.man === "donnie"
-                ? "float bsUp = smoothstep(0.24, 0.04, vBodySkinWorldPos.z) * bsNearFelt;"
-                : "float bsUp = smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt;";
-            const bounceSide = entry.man === "donnie" ? " * (1.0 - bsUp)" : "";
+              "float bsUp = smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt;";
+            const bounceSide = "";
@@ -1673,6 +1668,3 @@
             const donnieHandLift =
               entry.man === "donnie"
-                ? `\n    float bsDonnieL = (1.0 - bsUp) * bsNearFelt * bsSkinMask;\n    vec3 bsDonnieLScale = mix(vec3(1.0), vec3(2.08, 1.26, 1.58), bsDonnieL);\n    reflectedLight.directDiffuse *= bsDonnieLScale;\n    reflectedLight.indirectDiffuse *= bsDonnieLScale;\n    float bsDonnieNeck = smoothstep(1.02, 1.10, vBodySkinWorldPos.y) * bsShadow * bsSkinMask;\n    reflectedLight.indirectDiffuse += diffuseColor.rgb * (uBodySkinLamp * ${DONNIE_NECK_FILL_STRENGTH.toFixed(3)}) * bsDonnieNeck;`
+                ? `\n    float bsDonnieNeck = smoothstep(1.02, 1.10, vBodySkinWorldPos.y) * bsShadow * bsSkinMask;\n    reflectedLight.indirectDiffuse += diffuseColor.rgb * (uBodySkinLamp * ${DONNIE_NECK_FILL_STRENGTH.toFixed(3)}) * bsDonnieNeck;`
                 : "";
```
Plus light's builder rebuilds `pipeline/look/film-lab-record.json` (`node tools/record-film-lab.mjs`) and runs `tests/world.hand.skin.seat.test.ts` and `tests/world.sal.bodymask.test.ts` (B3478).

### 2b. Resulting Numbers Under Way 2 (Linear Basis, Beside `L`)

| Man / Surface / Tier | Stored Linear | Effective Linear (post grade) | sRGB 0–255 equiv | Ratio to `L` own man (linear R/G/B) |
|---|---|---|---|---|
| **Sal** film hand (`bsNearFelt=1`) | `[0.368, 0.096, 0.076]` | **`[0.581, 0.217, 0.190]`** | `200.6 / 128.3 / 120.6` | `1.03 / 0.73 / 0.86` |
| **Sal** film neck (`bsNearFelt=0`) | `[0.561, 0.231, 0.180]` | **`[0.561, 0.231, 0.180]`** | `197.4 / 132.1 / 117.6` | `0.99 / 0.78 / 0.81` |
| **Sal** rough hand (`bsNearFelt=1`) | `[0.396, 0.106, 0.082]` | **`[0.626, 0.230, 0.195]`** | `207.3 / 131.8 / 122.0` | `1.11 / 0.77 / 0.88` |
| **Sal** rough neck (`bsNearFelt=0`) | `[0.561, 0.231, 0.180]` | **`[0.561, 0.231, 0.180]`** | `197.4 / 132.1 / 117.6` | `0.99 / 0.78 / 0.81` |
| **Vince** film hand & neck (`world clay`) | `[0.543, 0.234, 0.171]` | **`[0.543, 0.234, 0.180]`** | `194.6 / 132.9 / 117.5` | `0.86 / 0.66 / 0.66` |
| **Vince** rough hand & neck (`vince_painted`) | `[0.669, 0.352, 0.257]` | **`[0.542, 0.232, 0.180]`** | `194.4 / 132.4 / 117.6` | `0.86 / 0.66 / 0.66` |
| **Donnie** film hand R/L & neck (`world clay`) | `[0.543, 0.234, 0.171]` | **`[0.543, 0.234, 0.180]`** | `194.6 / 132.9 / 117.5` | `0.85 / 0.64 / 0.64` |
| **Donnie** rough hand R/L & neck (`donnie_painted`) | `[0.640, 0.307, 0.211]` | **`[0.544, 0.233, 0.179]`** | `194.7 / 132.7 / 117.4` | `0.85 / 0.64 / 0.63` |

### 2c. Starts That Would Show Way 2 & Their Cost (`RECKONED`)
1. **1 rough pair (`V1` `hand.before-draw`, base vs Way 2)**: `~41 s` (bound `120 s`), `memLeast ~5,300 MB`, `~3.2 MB` under `/dev/shm` + `~0 MB` reusing `/tmp/b7880_vite_rough`.
2. **1 film pair (`V1` `hand.before-draw`, base vs Way 2)**: `~180 s` (bound `240 s`), `memLeast ~4,100 MB`, `~4.0 MB` under `/dev/shm` + `~10 MB` cache under `/tmp`.
3. **2 unit/record tests** (`node tools/record-film-lab.mjs`, `world.hand.skin.seat.test.ts`, `world.sal.bodymask.test.ts`): `~15 s`, `memLeast > 6,000 MB`, `0 MB` extra disk.
- Note on Sal raised hand under Way 2: gating Sal's `[1.58, 2.26, 2.50]` by `smoothstep(1.02, 0.94, y)` would also drop Sal's raised hand (`y > 1.02 m` during `sip`) back toward his dark stored `[0.368, 0.096, 0.076]` unless the gate keys on `vBodySkinWorldPos.y` + `z` or uses `Way 1` (where Sal's stored hand paint is raised in the GLB itself). That is the single cleanest architectural difference between Way 1 and Way 2.
