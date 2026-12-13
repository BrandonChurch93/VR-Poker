# B7695 Plan Paper — Kept-Stills Sheet, Rough Sheen Bearing, Film-Inclusive Forecasts, & Two-Part Way Pre-Launch

- **Time (MEASURED)**: `2026-12-13 09:10 AM MST`
- **Branch (MEASURED)**: `agent/world-light-b7675-scratch` (off `07307998cb2eca1b0b812caa47e09c7a6c1c002a`)
- **Kept-stills sheet (Item 7(i), MEASURED)**: `scratch/world_light_b7675/b7695_kept_sheet.jpg` (`1568x2114`, visually inspected; 7 kept cells populated, `OVER | FILM | CHANGED` left empty and labeled `EMPTY — NO KEPT STILL (B7687 stopped at 600 s bound during over_film_chg)`).

## 1. Item 3 — Confirmation of Lead's Reckoned As-Is Rows (MEASURED)

All three out-of-band as-is `07307998` rows confirmed:
- `rough.donnie_L_hand` as-is `[202.8, 125.4, 95.1]` vs V1 `[185.0, 115.1, 91.9]`: **`+17.8` over in red** (OUT).
- `film.donnie_R_hand` as-is `[140.8, 94.5, 68.3]` vs V1 `[152.0, 97.4, 78.1]`: **`-11.2` under in red** (OUT).
- `film.donnie_L_hand` as-is `[191.2, 111.7, 79.0]` vs V1 `[185.0, 115.1, 91.9]`: **`-12.9` under in blue** (OUT).
- (`rough.donnie_R_hand` as-is `[145.6, 100.5, 75.3]` vs `[152.0, 97.4, 78.1]` = `[-6.4, +3.1, -2.8]`, IN.)

## 2. Item 5 — Does `donnie_painted` White Sheen (`rough_pack.json:24-37`) Bear on the Rough Rows? (MEASURED / RECKONED)

- **Code read (MEASURED)**: `pipeline/blender/donnie/rough_pack.json:24-37` sets `donnie_painted` `KHR_materials_sheen` (`sheenColorFactor: [1, 1, 1]`, `sheenRoughnessFactor: 0.28`). `src/world/lights.ts:1677` clamps base `roughnessFactor` (`>= 0.94`), NOT `sheenRoughness`, and `menBodySkinV3`/`menHandLight` scale `directDiffuse` + `indirectDiffuse`, NOT `sheen`.
- **Visual confirmation on `b7695_kept_sheet.jpg` (MEASURED)**: In `OVER | ROUGH | AS-IS`, the pale ridge on Donnie's left hand is prominent; in `OVER | FILM | AS-IS` (which has no `KHR_materials_sheen`), there is no pale ridge.
- **Bearing on rough rows (RECKONED)**: **Yes.** The ungraded white grazing sheen lifts rough G and B relative to film (contributing to `rough.donnie_R_hand` sitting at `G=105.0, B=78.9` vs film `G=98.5, B=71.5`). Both rough rows (`maxAbs 7.6` and `7.5`) currently pass `+-10` with the sheen present; if sheen is later removed or damped on `donnie_skin`, rough G/B will drop slightly (improving `rough.donnie_R_hand` green headroom while needing a fresh check on `rough.donnie_L_hand` blue).

## 3. Item 6 — Film-Inclusive Cost Forecasts for Both Named Starts (Paper Only, Not Granted)

Using B7687 measured costs (`rough 1280x720 = 1,363 MB / 25.4 s`; `film 1280x720 = 2,620 MB / 86.7-99.6 s`, `startMem ≈ 6,130 MB`):
- **Vince `capStart`/`capKnee` + `shadowHi` (rough + film `room.v1`, 2 stills)**:
  - **Seconds (FORECAST)**: `25.4 + 95.0 + ~25 s` overhead = **`~145 s`** (bound `240 s`, `95 s` headroom).
  - **Lowest `MemAvailable` (FORECAST)**: `6,130 - 2,620 = ` **`~3,510 MB`** (`510 MB` above `3,000 MB` film floor).
- **Night 4-pose headroom sweep (rough + film `1280x720`, 8 stills)**:
  - **Seconds (FORECAST)**: `4 * 26 + 4 * 95 + ~35 s` = **`~519 s`** (bound `660 s`, `141 s` headroom).
  - **Lowest `MemAvailable` (FORECAST)**: `6,130 - 2,620 = ` **`~3,510 MB`** (`510 MB` above `3,000 MB` film floor).

## 4. Item 7(ii) — The Two-Part Way by File and Line + Arithmetic Forecast for All Four Triples

### Exact Unified Diff (`src/world/lights.ts:1638-1653`, neck fill kept)
```diff
--- a/src/world/lights.ts
+++ b/src/world/lights.ts
@@ -1638,16 +1638,14 @@ export function buildLights(root: THREE.Object3D, bulbStart: readonly [number, n
             const donnieCompExpr = isDonniePainted
               ? `vec3 bsGrade = vec3(${gr.toFixed(4)}, ${gg.toFixed(4)}, ${gb.toFixed(4)}) * mix(vec3(1.16, 1.02, 1.02), vec3(${spec.roughComp[0].toFixed(4)}, ${spec.roughComp[1].toFixed(4)}, ${spec.roughComp[2].toFixed(4)}), smoothstep(0.94, 1.02, vBodySkinWorldPos.y));`
-              : `vec3 bsGrade = vec3(${gr.toFixed(4)}, ${gg.toFixed(4)}, ${gb.toFixed(4)});`;
-            const upExpr =
-              entry.man === "donnie"
-                ? "float bsUp = smoothstep(0.24, 0.04, vBodySkinWorldPos.z) * bsNearFelt;"
-                : "float bsUp = smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt;";
-            const bounceSide = entry.man === "donnie" ? " * (1.0 - bsUp)" : "";
+              : entry.man === "donnie"
+                ? `vec3 bsGrade = vec3(${gr.toFixed(4)}, ${gg.toFixed(4)}, ${gb.toFixed(4)}) * mix(vec3(1.16, 1.10, 1.42), vec3(1.0), smoothstep(0.94, 1.02, vBodySkinWorldPos.y));`
+                : `vec3 bsGrade = vec3(${gr.toFixed(4)}, ${gg.toFixed(4)}, ${gb.toFixed(4)});`;
+            const upExpr = "float bsUp = smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt;";
+            const bounceSide = "";
             const donnieHandLift =
               entry.man === "donnie"
-                ? `\n    float bsDonnieL = (1.0 - bsUp) * bsNearFelt * bsSkinMask;\n    vec3 bsDonnieLScale = mix(vec3(1.0), vec3(2.08, 1.26, 1.58), bsDonnieL);\n    reflectedLight.directDiffuse *= bsDonnieLScale;\n    reflectedLight.indirectDiffuse *= bsDonnieLScale;\n    float bsDonnieNeck = smoothstep(1.02, 1.10, vBodySkinWorldPos.y) * bsShadow * bsSkinMask;\n    reflectedLight.indirectDiffuse += diffuseColor.rgb * (uBodySkinLamp * ${DONNIE_NECK_FILL_STRENGTH.toFixed(3)}) * bsDonnieNeck;`
+                ? `\n    float bsDonnieNeck = smoothstep(1.02, 1.10, vBodySkinWorldPos.y) * bsShadow * bsSkinMask;\n    reflectedLight.indirectDiffuse += diffuseColor.rgb * (uBodySkinLamp * ${DONNIE_NECK_FILL_STRENGTH.toFixed(3)}) * bsDonnieNeck;`
                 : "";
```

- **Why `l.1638-1640` instead of `l.875-876` (`MEN_HAND_SPECS`)**: `MEN_HAND_SPECS["donnie.built.clay"]` has `mask: null` (no `y` gate), so changing it would also move `donnie_neck` (`y > 1.02`). Gating on `smoothstep(0.94, 1.02, vBodySkinWorldPos.y)` at `l.1638-1640` applies `vec3(1.16, 1.10, 1.42)` ONLY to film Donnie hands (`y < 0.94`), keeping `donnie_neck` (`y > 1.02`), rough Donnie (`isDonniePainted`), Sal, and Vince at **exact `0.0 / 255`**.

### Arithmetic Forecast for All Four Triples (sRGB <-> Linear, `f = (1.16, 1.10, 1.42)`)
Starting from B7687 measured `l.1641-1653` film triples (`R = [147.0, 98.5, 71.5]`, `L = [174.1, 105.5, 72.5]`):
- `F1 rough.donnie_R_hand` (px-for-px unchanged from B7687): **`[152.1, 105.0, 78.9]`**, delta vs V1 `[+0.1, +7.6, +0.8]`, `maxAbs = 7.6` (**IN**, `2.4` headroom).
- `F2 rough.donnie_L_hand` (px-for-px unchanged from B7687): **`[183.6, 115.9, 84.4]`**, delta vs V1 `[-1.4, +0.8, -7.5]`, `maxAbs = 7.5` (**IN**, `2.5` headroom).
- `F3 film.donnie_R_hand`:
  - Linear (`f^1.00`): `l2s(s2l([147.0, 98.5, 71.5]) * [1.16, 1.10, 1.42]) = [157.3, 103.1, 85.0]`, delta `[+5.3, +5.7, +6.9]`, `maxAbs = 6.9` (**IN**).
  - ACES-damped (`f^0.90`): **`[156.2, 102.6, 83.5]`**, delta `[+4.2, +5.2, +5.4]`, `maxAbs = 5.4` (**IN**, `4.6` headroom).
- `F4 film.donnie_L_hand`:
  - Linear (`f^1.00`): `l2s(s2l([174.1, 105.5, 72.5]) * [1.16, 1.10, 1.42]) = [186.1, 110.3, 86.1]`, delta `[+1.1, -4.8, -5.8]`, `maxAbs = 5.8` (**IN**).
  - ACES-damped (`f^0.90`): **`[184.9, 109.8, 84.7]`**, delta `[-0.1, -5.3, -7.2]`, `maxAbs = 7.2` (**IN**, `2.8` headroom).
- `F5` (5 other boxes: `vince_R/L`, `sal_R/L`, `donnie_neck`): **`0.0 / 255`** on both rough and film.

## 5. Item 7(iii) — Runner Spec (`scratch/world_light_b7675/run_b7695.mjs`)

- **Stills drawn (4 only)**: `v1_rough_chg` (`25.36 s`), `over_rough_chg` (`28.80 s`), `v1_film_chg` (`86.74 s`), `over_film_chg` (`206.03 s`). All 4 as-is stills (`v1_base`, `over_base`, `v1_film_base`, `over_film_base`) reuse kept copies.
- **Reckoned total time**: `346.93 s + ~25 s` overhead = **`~372 s`**.
- **Named bound**: **`600 s`** (`<= 720 s` max; reckoned end is **`228 s` under bound**, `>= 90 s` required).
- **Lowest memory forecast**: `~3,510-3,555 MB` (`>= 510 MB` above `3,000 MB` film floor at `l.105`; pre-launch `~6,130 MB >= 5,600 MB` Gate (i)).
- **Gates**: 15-picture `MANIFEST.sha256` gate; Gate (i) `MemAvailable >= 5,600 MB`; Gate (ii) BOTH changed rough stills (`v1_rough_chg`, `over_rough_chg`) equal px-for-px (`diff_px = 0`) to kept `/dev/shm/b7675_out/{v1_rough_chg,over_rough_chg}.png`; floor check at `3,000 MB` before `ctx.close()`. `src/world/lights.ts` restored to `07307998` in `finally`. `F6` excluded (separate runner).
- **Outcomes by letter**:
  - **A**: All gates + `F1-F5` pass within `<= 600 s` (`exit 0`).
  - **B**: Any of `F1-F4` leaves `V1 +- 10.0 / 255` (`exit 11`, `FOUND NOT MENDED`).
  - **C**: Any of the 5 other boxes (`F5`) `> 0.0 / 255` (`exit 12`, `FOUND NOT MENDED`).
  - **D**: Gate (ii) rough px mismatch, floor breach, time bound, or runtime error (`exit 2`, `FOUND NOT MENDED`).
- **B7695 Item 8 check**: All 4 forecast triples inside `+-10.0`, reckoned end `228 s` under `600 s` bound (`>= 90 s`), lowest memory `~3,510 MB >= 3,000 MB` -> **conditions hold, proceeding to ONE start after push.**
