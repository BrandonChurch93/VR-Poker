LINES TO READ: tests/world.body.skin.test.ts:1-43; src/world/lights.ts:214-224,1638-1685; src/world/look.ts:1-120; config/look.json:25-75,110-125,180-195 (all on 07307998).

# B7612 — World Light Builder Paper (Zero Starts, File-Only)

- **Base commit**: `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`origin/agent/whole-game-upper`)
- **Pre-read commit**: `f7bbb4d` (line ranges named and pushed before reading).
- **Scope**: Paper only; zero starts; nothing under `src`, `config`, or `tests`; no build; no film; nothing named, offered, or laid; no bar MET.
- **Guard check** (MEASURED): All hashes, counts, and names in B7612 match `PAPER_b7607_world_light.md` (`dee6f4d743b9249b7df6319822844f5a613b0403`, 52 lines, on `110678211e`, off `07307998`).

## 6(i) V1 target L/R ratio vs the men's builder's measured (2.88, 4.00, 5.88) (MEASURED / RECKONED)

1. **V1 target L/R ratio in the units of `tests/world.body.skin.test.ts` (8-bit sRGB `0..255`) (MEASURED)**:
   - `V1_BOXES` (`tests/world.body.skin.test.ts:18-19`): `donnie_L_hand = [185.0, 115.1, 91.9]`, `donnie_R_hand = [152.0, 97.4, 78.1]`.
   - **8-bit sRGB L/R ratio**: **`(1.217, 1.182, 1.177)`** — i.e. **`(1.22, 1.18, 1.18)`** (`R > G ≈ B`, nearly achromatic / slightly warmer on L).
   - Equivalent sRGB-decoded linear L/R ratio (`s2l(L) / s2l(R)`): **`(1.545, 1.425, 1.398)`** — i.e. **`(1.55, 1.42, 1.40)`**.

2. **What linear `(2.88, 4.00, 5.88)` would be in those 8-bit sRGB units (RECKONED)**:
   - Because the sRGB transfer curve is piecewise (linear toe below `0.0031308`, power `1/2.4` with `-0.055` offset above) and clamps at `255`, a linear ratio alone has **no single exact sRGB ratio** without the right hand's base RGB triple (UNKNOWN here).
   - Across midtones (above the toe, unclamped):
     - Power-law bounds `k^(1/2.4)` to `k^(1/2.2)`: **`(1.55, 1.78, 2.09)` to `(1.62, 1.88, 2.24)`**.
     - Anchored at V1's `donnie_R_hand = [152.0, 97.4, 78.1]`: L would be `[244.0, 184.5, 178.7]` -> sRGB ratio **`(1.60, 1.89, 2.29)`**.
     - Anchored at a darker right hand (e.g. `[70, 45, 35]`): sRGB ratio rises to **`(1.66, 2.03, 2.53)`**; in the linear toe it approaches `(2.88, 4.00, 5.88)`.

3. **Why the two cannot be set directly side by side (MEASURED)**:
   - **Different stills, views, and ticks**: `V1_BOXES` is `room.v1` (`hand.before-draw`, seed 1987, tick 33, eyes view), whereas the men's builder's ratio is from one overhead rough still of Donnie at a different tick/pose (and where his colour boxes lie in room `z` is NOT READ).
   - **Missing base level**: without the right hand's absolute RGB, linear `(2.88, 4.00, 5.88)` maps to a range of sRGB ratios depending on exposure and `255` clamping.
   - **Opposite channel ordering**: V1's target ratio is slightly **red-dominant** (`R > G ≈ B`: `1.22, 1.18, 1.18` sRGB / `1.55, 1.42, 1.40` linear), whereas the men's builder's measured ratio is strongly **blue-dominant** (`B > G > R`: `2.88, 4.00, 5.88` linear / `>= 1.55, 1.78, 2.09` sRGB).

## 6(ii) By file, with the split as it stands, which terms could make a ratio that large (MEASURED / RECKONED)

Two distinct features must be accounted for: the **3x–6x magnitude** and the **`B > G > R` channel tilt** (`5.88 / 2.88 = 2.04x` more blue ratio than red):

1. **Direct light & shadow-map incidence** (`world.light.lamp`, `world.light.man-top-donnie`, `world.light.man-fill-donnie`, plus `lamp` and `man-top-donnie` shadow maps; `src/world/lights.ts:906-961, 1051-1075`): if Donnie's right hand is shadowed or turned away from the overhead lamp/spots while his left hand is directly lit, direct incidence alone can easily produce a `3x–6x+` overall ratio.
2. **Soft-knee highlight cap (`capSnippet`, `src/world/lights.ts:1646-1648`, `capStart = 0.04, capKnee = 0.068` at `l.220-221`)**: if the right hand sits toward `z <= 0.04` (`bsUp -> 1`) with high diffuse `bsY >> 0.04`, the soft knee compresses it toward asymptote `0.108` while a `+z` hand is uncapped or partially capped (`bsUp = 0.59` at `z = 0.128`), adding a large **achromatic** factor (`2x+`). Because `bsCapScale` multiplies R, G, and B equally, it cannot create `B > G > R` by itself.
3. **`donnieHandLift` (`(2.08, 1.26, 1.58)` at `src/world/lights.ts:1650-1652`) and shadow bounce (`[0.45, 0.30, 0.36]` at `l.217, 1645, 1683`)**: contribute up to `(2.08, 1.26, 1.58)` at `z >= 0.24` (`(1.44, 1.11, 1.24)` at `z = 0.128`) plus warm lamp-coloured shadow bounce. Both are **red-heavy (`R > B > G`)**, so neither can produce `B > G > R` (`2.88 < 4.00 < 5.88`).
4. **Tone-curve shoulder compression on warm skin + `grade.gain = [1.13, 0.93, 0.93]` (`config/look.json:182-186`)**: on warm skin (`R >> G > B`), when one hand is much brighter than the other, a per-channel filmic shoulder compresses the brightest channel (`R`, further boosted `1.13x` by `grade.gain`) most and the dimmest channel (`B`) least, turning even an achromatic `~5–6x` pre-tonemap brightness ratio into a post-tonemap linear ratio with **`R < G < B`** (`2.88 < 4.00 < 5.88`).
5. **Specular (`directSpecular` / `indirectSpecular`) and `donnie_painted` vertex colours**: specular is untouched by `capSnippet` and `donnieHandLift` (though muted by `roughMin = 0.94` at `l.216`); any vertex-colour or box-edge difference on `donnie_painted` (`l.1634`) is outside `lights.ts`.

**Verdict**: the exact share each term contributes to `(2.88, 4.00, 5.88)` is **UNKNOWN** from files alone without reading the two colour boxes' room `(x, y, z)`, normals, shadow-map occlusion, and pre-tonemap vs post-tonemap RGB values.
