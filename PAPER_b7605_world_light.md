LINES READ: src/world/lights.ts:172-234,1511,1610-1690 (all on 07307998).

# B7605 — World Light Builder Paper (Zero Starts, File-Only)

- **Base commit**: `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`origin/agent/whole-game-upper`)
- **Scope**: Paper only; zero starts; nothing under `src`, `config`, or `tests`; no build; no film; nothing named, offered, or laid; no bar MET.
- **Guard check** (MEASURED): All hashes, counts, and names in B7605 match `PAPER_b7600_world_light.md` (`83e3841f4434eab077eff55eac6f08c5f9077089`, 62 lines, parent `07307998`).

## 7(i) The z-split at src/world/lights.ts:1641-1652 (MEASURED by file)

### What the split is for
- On `sal` and `vince` (`l.1644`), `bsUp = smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt` separates upward-facing near-felt hand skin (`worldNY >= 0.72`) from side/downward-facing skin; `bounceSide = ""` (`l.1645`) and `donnieHandLift = ""` (`l.1653`).
- On **`donnie` alone** (`l.1642-1643, 1645, 1650-1652`), `bsUp` replaces `worldNY` with a **room-`z` split**:
  `float bsUp = smoothstep(0.24, 0.04, vBodySkinWorldPos.z) * bsNearFelt;`
  where `bsNearFelt = smoothstep(1.02, 0.94, vBodySkinWorldPos.y)` (`l.1683`: `1` at `y <= 0.94` near the felt, `0` at `y >= 1.02` at the neck).
- Its effect is to treat Donnie's two near-felt hands differently by room `z`: the `-z` side (`z <= 0.04`, `bsUp = 1`) gets the soft-knee highlight cap (`capStart = 0.04, capKnee = 0.068`, asymptote `0.108`) and no lift or shadow bounce, while the `+z` side (`z >= 0.24`, `bsUp = 0`) gets the RGB lift `(2.08, 1.26, 1.58)` and shadow bounce `[0.45, 0.30, 0.36]` and no cap. Any further historical reason why Donnie's split was written in room `z` rather than `NY` is **UNKNOWN** from `src/world/lights.ts` alone (no comment states it).

### Term-by-term check of the men's builder's reading (B7605 item 6)
1. *"one painted material and one grade for both hands"*: **RIGHT on rough tier** — `donnie_painted` (`l.233`) is one material with one near-felt `bsGrade` (`spec.grade * vec3(1.16, 1.02, 1.02)` at `y <= 0.94`, `l.1639`; `smoothstep(0.94, 1.02, y)` blends toward `roughComp = [0.88, 0.86, 0.82]` only above `y = 0.94` toward the neck). (On film tier, `donnie_clay_skin` uses `spec.grade = [0.65, 0.72, 0.76]`, `l.215, 1640`.)
2. *"a split by room z at l.1641 to 1644, skin at z of 0.04 or less on one side, at 0.24 or more on the other"*: **RIGHT, with the `y` gate** — `bsUp = smoothstep(0.24, 0.04, vBodySkinWorldPos.z) * bsNearFelt` (`l.1643`), where `bsNearFelt = smoothstep(1.02, 0.94, vBodySkinWorldPos.y)` (`l.1683`). For near-felt skin (`y <= 0.94`, `bsNearFelt = 1`): `z <= 0.04` gives `bsUp = 1`, and `z >= 0.24` gives `bsUp = 0`. Above `y >= 1.02` (`bsNearFelt = 0`), `bsUp = 0` and `bsDonnieL = 0`, so neither lift, cap, nor felt bounce applies.
3. *"on the +z side alone the lift (2.08, 1.26, 1.58) at l.1650 to 1652 and the bounce whole"*: **RIGHT on the lift (`l.1650-1652`) and RIGHT on the `(1.0 - bsUp) = 1` factor (`l.1645`), with two exactness notes**:
   - The shadow bounce at `l.1683` is also gated by `bsShadow = smoothstep(0.28, 0.01, bsDirectY)` (`l.218-219, 1683`), so it is "whole" only where `bsDirectY <= 0.01` and drops to `0` where `bsDirectY >= 0.28`.
   - At `l.1683`, `donnieHandLift` executes **before** the shadow bounce is added, so `(2.08, 1.26, 1.58)` multiplies `directDiffuse` and pre-existing `indirectDiffuse`, not the `shadowBounce` term added afterward.
4. *"on the other side a cap of 0.108 at l.1646 to 1648 and no bounce at l.1645"*: **RIGHT, with exact soft-knee wording** — at `z <= 0.04` (`bsUp = 1`), `(1.0 - bsUp) = 0` zeros the shadow bounce completely (`l.1645, 1683`). At `l.1646-1648`, with Donnie's `capStart = 0.04, capKnee = 0.068` (`l.220-221`), whenever `bsY = dot(directDiffuse + indirectDiffuse, rec709) > 0.04`, `bsNew = 0.04 + (bsEx * 0.068) / (0.068 + bsEx)` compresses diffuse luminance along a **hyperbolic soft knee** whose upper asymptote is `0.04 + 0.068 = 0.108` (not a hard clip at `0.108`), scaling R, G, and B equally by `bsNew / bsY` (and leaving specular untouched).
5. *"His sum: the lift alone does not make the measured; what the cap, the bounce, the lamps and the tone curve each add is UNKNOWN"*: **RIGHT** — `(2.08, 1.26, 1.58)` alone cannot produce linear `(2.88, 4.00, 5.88)` (green/blue ratios exceed the lift by `3.17x` and `3.72x`); the soft-knee cap on the `z <= 0.04` hand compresses all three channels by `bsNew / bsY`, while the exact shares of cap, bounce, lamp incidence, specular, and tone curve are **UNKNOWN** from files alone.

### What it does to a man's two hands when one lies on each side
- Applies to **Donnie alone** (`entry.man === "donnie"` at `l.1642, 1645, 1651`; Sal and Vince have neither the `z` split nor `donnieHandLift`).
- When Donnie's two near-felt hands (`y <= 0.94`) lie on opposite sides of the split:
  - The hand at `z <= 0.04` (`bsUp = 1`) receives **no lift**, **no shadow bounce**, and **full soft-knee compression** toward `0.108` luminance (`directDiffuse` and `indirectDiffuse` scaled down by `bsNew / bsY`).
  - The hand at `z >= 0.24` (`bsUp = 0`) receives **full RGB lift `(2.08, 1.26, 1.58)`** on `directDiffuse` and `indirectDiffuse`, **shadow bounce** `[0.45, 0.30, 0.36] * uBodySkinLamp * diffuseColor * bsShadow`, and **no cap** (`bsUp = 0` skips the cap).
  - Under identical lighting and albedo, the two hands are driven to different brightnesses and different hues (brighter and warmer/redder at `+z`, dimmer and compressed at `-z`).

### What happens between `z = 0.04` and `z = 0.24`
- `smoothstep(0.24, 0.04, z)` ramps cubically from `1` at `z = 0.04` to `0` at `z = 0.24` (`bsUp = smoothstep(...) * bsNearFelt`).
- Across `0.04 < z < 0.24`, **all three terms act at once and vary spatially across the hand**:
  - Lift blends via `mix(vec3(1.0), vec3(2.08, 1.26, 1.58), (1.0 - bsUp) * bsNearFelt * bsSkinMask)`.
  - Shadow bounce scales by `(1.0 - bsUp)`.
  - Cap (when lifted+bounced `bsY > 0.04`) blends its multiplier via `mix(1.0, bsNew / bsY, bsUp * bsSkinMask)`.
- A hand straddling `0.04 < z < 0.24` shows a continuous brightness/hue gradient across itself (brighter/redder toward `+z`, compressed toward `-z`), and in the overlap zone the lift at `l.1652` raises `bsY` immediately before the cap at `l.1648` partially compresses it back down.

## 7(ii) Reckoning on reach between 0.05 and 0.5 in our one line (RECKONED)

In our one line for `src/world/lights.ts:1511`, `dotNLWrap(d, w) = clamp((d + w) / ((1 + w) * 1.05), 0, 1)`:
- At `w = 0.05` (baseline), cheek clipped px is `466` (`<= 719`) and patch is `0.1353` (B7594 item 5).
- For every `w` in `(0.05, 0.5]`, `dotNLWrap(d, w)` is strictly increasing in `w` for all `-w < d < 1` (and constant `1 / 1.05 = 0.95238` at `d = 1`), so **every `w > 0.05` lifts the patch** and **cheek clipped px increases monotonically with `w`** from `466` at `w = 0.05` to `> 719` (reckoned `900–1,200+`) at `w = 0.5`.
- Therefore, by continuity there is a non-empty band `(0.05, w*]` with `w* < 0.5` that lifts the patch and keeps the cheek at or under `719` clipped — **but the exact cutoff `w*` is UNKNOWN from files alone** because the cheek's per-pixel `dot(N, L)` and pre-clip luminance histogram are not in the files. (Rough reckoning: at grazing angles `d = 0.0..0.2`, our line matches his wrap's `(d + 0.5) / 2.25` around `w ≈ 0.19..0.30`, while for `d > 0.382` our line is already above his wrap for all `w > 0.05`, so `w*` is reckoned likely in the lower half, roughly `0.15–0.25`, and could be lower if many cheek pixels sit just below clip at `d > 0.382`.)
- **The ONE read that would settle it**: one still at `night.later`, seed 3, count 190 (`lamp = 1`, `seats.donnie = 1.0`) with our `l.1511` line at a single midpoint reach **`w = 0.20`** (`float hw = 0.20 * uHeadWrapScale;` with denominator `( 1.0 + hw ) * 1.05`), measuring Donnie's patch level / `times P3's` and cheek clipped px. Because cheek clipped px is monotone in `w` between `0.05` (`466`) and `0.5` (`> 719`), that single read directly settles whether `0.20` clears `<= 719` (and how much patch lift it delivers) or whether `w*` lies below `0.20`.
