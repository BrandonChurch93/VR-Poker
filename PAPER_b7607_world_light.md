COMMAND: git -C /home/user/workspace/VR-Poker log -S "smoothstep(0.24, 0.04, vBodySkinWorldPos.z)" --format="fuller" -- src/world/lights.ts
LINES READ: src/world/lights.ts:172-234,1511,1610-1690; tests/world.body.skin.test.ts:1-115; tests/world.hand.skin.seat.test.ts:24,160; tests/world.sal.bodymask.test.ts:28; tools/record-film-lab.mjs:26 (all on 07307998).

# B7607 — World Light Builder Paper (Zero Starts, File-Only + 1 History Read)

- **Base commit**: `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`origin/agent/whole-game-upper`)
- **Pre-read commit**: `1106782` (command and line ranges pushed before running `git log -S`).
- **Scope**: Paper only; zero starts; nothing under `src`, `config`, or `tests`; no build; no film; nothing named, offered, or laid; no bar MET.
- **Guard check** (MEASURED): All hashes, counts, and names in B7607 match `PAPER_b7605_world_light.md` (`6e726f822487858ced497d6136864da19ec98d5c`, 48 lines, parent `07307998`).

## 6(i) History read (`git log -S` on `smoothstep(0.24, 0.04, vBodySkinWorldPos.z)`) (MEASURED)

Command run (after pushing `1106782`):
```sh
git -C /home/user/workspace/VR-Poker log -S "smoothstep(0.24, 0.04, vBodySkinWorldPos.z)" --format="fuller" -- src/world/lights.ts
```

Commits returned:
1. `dee41950fea31c3cf4aa07476cc043458b254d55` — AuthorDate/CommitDate `Tue Dec 8 05:23:14 2026 +0000` (`Mon Dec 7 10:23:14 PM MST 2026`), message: `vite: list tests/world.hand.fan-skin.browser.test.ts in BROWSER_TESTS (rule 7)`.
2. `f19a2691cd955318cc713201ec18082bf03c0d18` — AuthorDate/CommitDate `Tue Dec 8 06:00:26 2026 +0000` (`Mon Dec 7 11:00:26 PM MST 2026`), message: `Join: the page's 80e236cb (B3131: the idle wire; src/core/packs.ts and src/main.ts with the lead's word for B794 in B3182 and B3238 (b); the new tests/page.b3131-idlewire, listed in the browser list by the page's f96193d6 two lays up)`.

**What the split was typed for**: **UNKNOWN** from this single granted history read — neither returned commit message mentions Donnie's hand split or gives a ruling for it (both are unrelated/join commits in `/home/user/workspace/VR-Poker`'s local history). By file alone, `tests/world.body.skin.test.ts:1-43` (B1332 (3)) shows V1 targets on `room.v1` (`hand.before-draw, seed 1987, tick 33`) of `donnie_R_hand = [152.0, 97.4, 78.1]` vs `donnie_L_hand = [185.0, 115.1, 91.9]`, consistent with treating his two hands separately, though the original commit that authored the `z`-split is not shown by this read.

## 6(ii) Middle of a hand at z = 0.061..0.221, smallest one-treatment change, and what it moves

### Term-by-term at `z = 0.128` (assuming near-felt `y <= 0.94`, `bsNearFelt = 1`, `bsSkinMask = 1`; MEASURED by file)
- `t = clamp((0.128 - 0.24) / (0.04 - 0.24), 0, 1) = 0.56`
- `bsUp = t * t * (3 - 2 * t) = 0.3136 * 1.88 = 0.589568` (`0.590`) (`src/world/lights.ts:1643`)
- `1 - bsUp = 0.410432` (`0.410`)
- **Lift (`bsDonnieLScale`, `l.1651-1652`)**: `mix((1, 1, 1), (2.08, 1.26, 1.58), 0.410432) = (1.4433, 1.1067, 1.2381)` — `(1.44, 1.11, 1.24)`, multiplying both `directDiffuse` and pre-existing `indirectDiffuse`.
- **Shadow bounce (`l.1645, 1683`)**: `41.0%` (`0.410432`) of `diffuseColor.rgb * (uBodySkinLamp * vec3(0.45, 0.30, 0.36)) * bsShadow`, added **after** the lift (where `bsShadow = smoothstep(0.28, 0.01, bsDirectY)`).
- **Soft-knee highlight cap (`l.1646-1648`, `capStart = 0.04`, `capKnee = 0.068` at `l.220-221`)**: runs after lift + bounce whenever `bsY > 0.04`, applying `59.0%` (`0.589568`) blend of the soft-knee multiplier: `bsCapScale = 0.410432 + 0.589568 * (bsNew / bsY)` on both `directDiffuse` and `indirectDiffuse` (inactive at `bsY <= 0.04`; approaches `0.4104` as `bsY -> infinity`, never hard-clamping at `0.108`).
- **Neck fill (`bsDonnieNeck`, `l.1652`)**: `0` for `y <= 1.02`. (If `y > 0.94`, `bsNearFelt = smoothstep(1.02, 0.94, y) < 1` scales `bsUp`, lift, and shadow bounce down; `y` at `38,936` is UNKNOWN here.)

### Smallest change in words alone to give Donnie's two hands one treatment (nothing typed)
- Remove Donnie's `z`-split special case at `src/world/lights.ts:1641-1653` so Donnie uses the **normal split (`worldNY`, `0.32..0.72`) and soft-knee cap** just like Vince (keeping Donnie's neck fill `bsDonnieNeck`), removing the `z`-gated `(2.08, 1.26, 1.58)` lift (`donnieHandLift`) and the `(1.0 - bsUp)` `z`-mask on `bounceSide`.
- **Which of the three it keeps**: keeps **the normal's split (as Sal and Vince have) and the soft-knee knee** on upward-facing near-felt skin, and drops the `z`-gated lift.

### What else it would move (MEASURED by file / RECKONED)
- **Stills**: every still showing Donnie's hands on both rough and film tiers — notably `room.v1` (`hand.before-draw, seed 1987, tick 33`), where `donnie_L_hand` (`+z` side, losing the `(2.08, 1.26, 1.58)` lift) would render dimmer and less red/magenta while `donnie_R_hand` (`-z` side) would lose the cap on side/downward normals and gain shadow bounce there; plus any still showing Donnie's hands at the table (`hand.whole`, `night.later`, etc.).
- **Tests of record**:
  - `tests/world.hand.skin.seat.test.ts` (`l.24`) and `tests/world.sal.bodymask.test.ts` (`l.28`) hash `src/world/lights.ts` against `pipeline/look/film-lab-record.json` (`tools/record-film-lab.mjs:26`; B3478 requires rebuilding the record in the same commit; Sal's and the player's pixels are untouched).
  - `tests/world.body.skin.test.ts` (B1332 (3)): shader-injection assertions (`bsSkinMask`, `menBodySkinV3`, vertex-color mask) stay passing, while its V1 reference bar (`donnie_L_hand = [185.0, 115.1, 91.9]`, `donnie_R_hand = [152.0, 97.4, 78.1]`, within `10/255` per channel on `room.v1`) would likely miss on `donnie_L_hand` when re-measured unless Donnie's body grade/cap are re-tuned (exact delta UNKNOWN without a run).
- **His hand at his cards**: on both tiers, Donnie's card-holding hand near the felt (`y <= 0.94`) would stop shifting brightness/hue as it crosses `z = 0.04..0.24`, and any `+z` card-holding pose would render dimmer and less red/magenta (exact delta UNKNOWN without a run).

## 6(iii) Our one line with reach 0.20 written whole as it would be served (MEASURED)

Replacement for `src/world/lights.ts:1511` (leaving `l.890` at `0.05` and every other line untouched):

```ts
                  "/* world.lights:headSkinWrap */\n\tfloat hw = 0.20 * uHeadWrapScale;\n\tfloat dotNLWrap = clamp( ( dot( geometryNormal, directLight.direction ) + hw ) / ( ( 1.0 + hw ) * 1.05 ), 0.0, 1.0 );\n\treflectedLight.directDiffuse += ( hw > 0.0 ? ( dotNLWrap * directLight.color ) : irradiance ) * BRDF_Lambert( material.diffuseContribution );",
```
