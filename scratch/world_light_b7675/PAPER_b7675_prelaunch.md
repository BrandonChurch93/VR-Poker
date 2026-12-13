# B7675 Pre-Launch Paper — Scratch Pass on `src/world/lights.ts` l.1641-1653

- **Base commit (MEASURED)**: `07307998cb2eca1b0b812caa47e09c7a6c1c002a`
- **Scratch branch (MEASURED)**: `agent/world-light-b7675-scratch`
- **Runner (MEASURED)**: `scratch/world_light_b7675/run_b7675.mjs`
- **Process discipline (STATED)**: One runner, one process at a time, one Chromium at a time, no retry.
- **Time bound (STATED)**: `600 s` (`timeout 600s node scratch/world_light_b7675/run_b7675.mjs`).
- **Floors (STATED)**: `MemAvailable >= 3,000 MB` for film draws (B5339 (2)), `>= 1,600 MB` for rough draws, `/` free `>= 1,000 MB` (B5159 (1)).
- **Pre-launch pgrep (MEASURED)**: `0` (`chromium|chrome|vite|vitest`).

## Exact Unified Diff (`src/world/lights.ts` l.1641-1653, neck fill kept)

```diff
--- a/src/world/lights.ts
+++ b/src/world/lights.ts
@@ -1638,16 +1638,12 @@ export function buildLights(root: THREE.Object3D, bulbStart: readonly [number, n
             // Donnie's near/far split uses world Z (closer to camera vs nearer the table);
             // Sal and Vince use world normal Y (top of hand vs side/underneath).
-            const upExpr =
-              entry.man === "donnie"
-                ? "float bsUp = smoothstep(0.24, 0.04, vBodySkinWorldPos.z) * bsNearFelt;"
-                : "float bsUp = smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt;";
-            const bounceSide = entry.man === "donnie" ? " * (1.0 - bsUp)" : "";
+            const upExpr = "float bsUp = smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt;";
+            const bounceSide = "";
             // Donnie's shadow-side hand (further from the lamp) and neck need a lift to match
             // V1's warm bounce. Keep the neck lift gated above felt (y > 1.02) and in shadow.
             const donnieHandLift =
               entry.man === "donnie"
-                ? `\n    float bsDonnieL = (1.0 - bsUp) * bsNearFelt * bsSkinMask;\n    vec3 bsDonnieLScale = mix(vec3(1.0), vec3(2.08, 1.26, 1.58), bsDonnieL);\n    reflectedLight.directDiffuse *= bsDonnieLScale;\n    reflectedLight.indirectDiffuse *= bsDonnieLScale;\n    float bsDonnieNeck = smoothstep(1.02, 1.10, vBodySkinWorldPos.y) * bsShadow * bsSkinMask;\n    reflectedLight.indirectDiffuse += diffuseColor.rgb * (uBodySkinLamp * ${DONNIE_NECK_FILL_STRENGTH.toFixed(3)}) * bsDonnieNeck;`
+                ? `\n    float bsDonnieNeck = smoothstep(1.02, 1.10, vBodySkinWorldPos.y) * bsShadow * bsSkinMask;\n    reflectedLight.indirectDiffuse += diffuseColor.rgb * (uBodySkinLamp * ${DONNIE_NECK_FILL_STRENGTH.toFixed(3)}) * bsDonnieNeck;`
                 : "";
```

## Target Lines for the Four Written Triples (and No Other)

- `tests/world.body.skin.test.ts`: `l.30` (`rough.donnie_R_hand`), `l.31` (`rough.donnie_L_hand`), `l.39` (`film.donnie_R_hand`), `l.40` (`film.donnie_L_hand`).
- `pipeline/look/bench/b1332_men_hands_necks/b1332_men_hands_necks_film_pair.record.json`: `boxesMeasured.donnie_R_hand` (`rough`, `film`, `roughDelta`, `filmDelta`, `maxAbs`, `l.199-219`) and `boxesMeasured.donnie_L_hand` (`l.239-259`).
- `pipeline/look/film-lab-record.json`: rebuilt by `node tools/record-film-lab.mjs` in the same commit (B3478).

## F Lines

- `F1`: `rough.donnie_R_hand` (YOUR box, `skin_mask_stats` inside `[820, 430, 895, 480]`) within `V1 [152.0, 97.4, 78.1] +- 10.0 / 255`, i.e. `[142.0..162.0, 87.4..107.4, 68.1..88.1]`.
- `F2`: `rough.donnie_L_hand` (YOUR box, `skin_mask_stats` inside `[895, 465, 970, 520]`) within `V1 [185.0, 115.1, 91.9] +- 10.0 / 255`, i.e. `[175.0..195.0, 105.1..125.1, 81.9..101.9]`.
- `F3`: `film.donnie_R_hand` (YOUR box, `skin_mask_stats` inside `[820, 430, 895, 480]`) within `V1 [152.0, 97.4, 78.1] +- 10.0 / 255`, i.e. `[142.0..162.0, 87.4..107.4, 68.1..88.1]`.
- `F4`: `film.donnie_L_hand` (YOUR box, `skin_mask_stats` inside `[895, 465, 970, 520]`) within `V1 [185.0, 115.1, 91.9] +- 10.0 / 255`, i.e. `[175.0..195.0, 105.1..125.1, 81.9..101.9]`.
- `F5`: Five other `b1332` boxes (`vince_R_hand`, `vince_L_hand`, `sal_R_hand`, `sal_L_hand`, `donnie_neck`) have `0.0 / 255` max pixel delta on both rough and film.
- `F6`: Exit code `0` for `node tools/record-film-lab.mjs` and all three test files run one at a time (`tests/world.body.skin.test.ts`, `tests/world.sal.bodymask.test.ts`, `tests/world.hand.skin.seat.test.ts`).
- `F7`: Total elapsed seconds `<= 600 s`.

## Outcomes by Letter

- **A**: `F1-F7` all pass -> 4 triples written, `film-lab-record.json` rebuilt, all 3 tests green, Item 6 sheet built & visually inspected, committed & pushed to `agent/world-light-b7675-scratch`.
- **B**: Any of `F1-F4` leaves its `+- 10.0 / 255` band -> STOP (`exit 11`), `FOUND NOT MENDED`, no test/record edit, mail at once.
- **C**: `F5` (`> 0.0 / 255` on any of the 5 other boxes) or `F6` (non-zero exit from `record-film-lab.mjs` or any of the 3 tests) -> STOP (`exit 12` / `exit 13`), `FOUND NOT MENDED`, mail at once.
- **D**: Floor breach (`MemAvailable < 3,000 MB` film / `< 1,600 MB` rough / `/` `< 1,000 MB`), time bound (`>= 600 s`), or runtime error -> STOP (`exit 2`), `FOUND NOT MENDED`, mail at once.
