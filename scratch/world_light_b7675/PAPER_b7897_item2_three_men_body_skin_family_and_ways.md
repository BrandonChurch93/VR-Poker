# B7897 Item 2 Paper: Three Men's Body Skin (Hand & Neck, Stored vs Graded/Lifted) on One Linear Basis Beside Approved `L` & `V1`, and Three Ways Forward

Date: 2026-12-14 (~2:49 PM MST)
Order: B7897 Items 2, 3, and 4 (by file, nothing typed, no start, nothing chosen)
Sources read: `/tmp/work_draw/src/world/lights.ts`, `/tmp/work_draw/src/scenes/{sal,vince,donnie}/built/wear.ts`, `/tmp/work_draw/config/look.json`, men's builder's `PAPER.B7894.163.md` at `2b165bc3` (B7896 Item 4 paper for H5/P1/P2/P3 was NOT yet pushed when this paper was written; using `.163` alone per B7897 Item 4).

---

## 1. Unified Basis & Shader Order (`MEASURED`)
- **Basis**: Linear-light RGB albedo reflectance in `[0, 1]` as Three.js reads it before lighting, with standard IEC 61966-2-1 sRGB (`0–255`) equivalent shown beside it.
- **Order in `lights.ts` (`1660–1706`)**: `(a) stored linear colour` -> `* bsGrade` at `#include <color_fragment>` -> Three.js lighting -> `* bsDonnieL` lift (`[2.08, 1.26, 1.58]`, Donnie near felt where `1 - bsUp > 0`) + `bsDonnieNeck` (`0.4`, Donnie neck `y >= 1.02`) -> `+ shadowBounce` -> luminance cap (`capStart / capKnee`) last.
- **World clay (`config/look.json`, `materials.clay`, worn on Vince & Donnie FILM hands/neck via `wear.ts`)**: `colourA #d9a08e` (`[0.694, 0.352, 0.270]` linear / `217/160/142` sRGB) to `colourB #a8604c` (`[0.392, 0.117, 0.072]` linear / `168/96/76` sRGB); midpoint **`[0.543, 0.234, 0.171]`** linear (`194.5/132.9/115.0` sRGB). Sal keeps `sal_clay_skin` (`KEPT` in `sal/built/wear.ts:22`).

---

## 2. Three Men's Body Skin Table: Hand & Neck, Film & Rough (`MEASURED`)

| Man / Surface / Tier | (a) Stored Linear RGB | `bsGrade` | Lift (`bsDonnieL`) | (b) Effective Linear RGB (post grade + lift) | (b) sRGB 0–255 equiv |
|---|---|---|---|---|---|
| **Sal** film hand (`sal_clay_skin` KEPT) | `[0.368, 0.096, 0.076]` | `[1.5800, 2.2600, 2.5000]` | `1.0` | **`[0.581, 0.217, 0.190]`** | `200.6 / 128.3 / 120.6` |
| **Sal** film neck (`sal_clay_skin` KEPT) | `[0.561, 0.231, 0.180]` | `[1.5800, 2.2600, 2.5000]` | `1.0` | **`[0.886, 0.522, 0.450]`** | `241.8 / 191.2 / 178.9` |
| **Sal** rough hand (`sal_clay_skin` KEPT) | `[0.396, 0.106, 0.082]` | `[1.5800, 2.1696, 2.3750]` | `1.0` | **`[0.626, 0.230, 0.195]`** | `207.3 / 131.8 / 122.0` |
| **Sal** rough neck (`sal_clay_skin` KEPT) | `[0.561, 0.231, 0.180]` | `[1.5800, 2.1696, 2.3750]` | `1.0` | **`[0.886, 0.501, 0.427]`** | `241.8 / 187.7 / 174.8` |
| **Vince** film hand (`world clay` mid) | `[0.543, 0.234, 0.171]` | `[0.7100, 0.7900, 1.0500]` | `1.0` | **`[0.385, 0.185, 0.180]`** | `166.8 / 119.2 / 117.6` |
| **Vince** film neck (`world clay` mid) | `[0.543, 0.234, 0.171]` | `[0.7100, 0.7900, 1.0500]` | `1.0` | **`[0.385, 0.185, 0.180]`** | `166.8 / 119.2 / 117.6` |
| *(Vince film GLB unused baseColor)* | `[0.640, 0.340, 0.230]` | `[0.7100, 0.7900, 1.0500]` | `1.0` | `[0.454, 0.269, 0.242]` | `179.6 / 141.5 / 134.8` |
| **Vince** rough hand (`vince_painted` drawn) | `[0.669, 0.352, 0.257]` | `[0.7384, 0.7584, 0.9450]` | `1.0` | **`[0.494, 0.267, 0.243]`** | `186.5 / 141.1 / 135.1` |
| **Vince** rough neck (`vince_painted` drawn) | `[0.669, 0.352, 0.257]` | `[0.7384, 0.7584, 0.9450]` | `1.0` | **`[0.494, 0.267, 0.243]`** | `186.5 / 141.1 / 135.1` |
| **Donnie** film hand R (`world clay` mid) | `[0.543, 0.234, 0.171]` | `[0.6500, 0.7200, 0.7600]` | `1.0` | **`[0.353, 0.169, 0.130]`** | `160.3 / 114.1 / 101.0` |
| **Donnie** film hand L (`world clay` + lift) | `[0.543, 0.234, 0.171]` | `[0.6500, 0.7200, 0.7600]` | `[2.08, 1.26, 1.58]` | **`[0.734, 0.213, 0.206]`** | `222.4 / 127.1 / 125.2` |
| **Donnie** film neck (`world clay` mid) | `[0.543, 0.234, 0.171]` | `[0.6500, 0.7200, 0.7600]` | `1.0` *(+neck fill 0.4)* | **`[0.353, 0.169, 0.130]`** | `160.3 / 114.1 / 101.0` |
| *(Donnie film GLB unused baseColor)* | `[0.680, 0.395, 0.275]` | `[0.6500, 0.7200, 0.7600]` | `1.0` | `[0.442, 0.284, 0.209]` | `177.4 / 145.3 / 126.1` |
| **Donnie** rough hand R (`donnie_painted`) | `[0.640, 0.307, 0.211]` | `[0.7540, 0.7344, 0.7752]` | `1.0` | **`[0.483, 0.225, 0.164]`** | `184.6 / 130.6 / 112.5` |
| **Donnie** rough hand L (`donnie_painted` + lift) | `[0.640, 0.307, 0.211]` | `[0.7540, 0.7344, 0.7752]` | `[2.08, 1.26, 1.58]` | **`[1.004, 0.284, 0.258]`** | `255.0 / 145.2 / 139.1` |
| **Donnie** rough neck (`donnie_painted`) | `[0.640, 0.307, 0.211]` | `[0.5720, 0.6192, 0.6232]` | `1.0` *(+neck fill 0.4)* | **`[0.366, 0.190, 0.131]`** | `163.0 / 120.7 / 101.5` |

### Approved Pictures Reference (`PAPER.B7894.163.md` at `2b165bc3`, boxes placed by eye; lit & graded px rule nothing)
- **`L` (studio light, both hands)**: Vince `[0.630, 0.353, 0.271]` linear (`205.9/157.5/139.6` sRGB, R/G `1.31`), Sal `[0.565, 0.297, 0.222]` (`195.9/144.8/126.2`, R/G `1.35`), Donnie `[0.639, 0.363, 0.283]` (`207.6/159.6/142.3`, R/G `1.30`). Ratios to Sal in linear light: Vince `1.12 / 1.19 / 1.22`, Donnie `1.13 / 1.22 / 1.27`.
- **`V1` (table under lamp, rail + cards)**: Vince `190.3/108.9/81.2` (R/G `1.75`), Sal `212.8/121.1/87.3` (R/G `1.76`, brightest because nearest lamp), Donnie `187.9/108.8/78.4` (R/G `1.73`). Linear ratios to Sal: Vince `0.80 / 0.79 / 0.84`, Donnie `0.77 / 0.76 / 0.75`.

### Key Readings From the Table
1. **Sal's neck vs hand**: Applying Sal's `[1.58, 2.26, 2.50]` hand-rescue grade to his already-pale neck (`[0.561, 0.231, 0.180]`) pushes his neck to **`[0.886, 0.522, 0.450]`** (`1.52x` red, `2.41x` green, `2.37x` blue of his own hand).
2. **Donnie's rough left wrist burn**: `donnie_painted` `[0.640, 0.307, 0.211]` * rough hand grade `[0.7540, 0.7344, 0.7752]` * `bsDonnieL` `[2.08, 1.26, 1.58]` reaches **`[1.004, 0.284, 0.258]`** linear — red exceeds `1.00` before lighting on the `28` drawn left-wrist vertices at `world_z >= +0.24 m` where `bsUp = 0.0` turns the cap off.
3. **Film vs rough split on Vince & Donnie**: Film wears `worldMaterial("clay")` (`midpoint [0.543, 0.234, 0.171]`), while rough keeps `vince_painted` (`[0.669, 0.352, 0.257]`) and `donnie_painted` (`[0.640, 0.307, 0.211]`), creating a `~1.2–1.4x` brighter rough base before `roughComp`.

---

## 3. Three Ways to Bring the Three Men's Hands to One Family (NOTHING CHOSEN)

### Way 1 — Unify Asset/Material Source Space, Then Simplify `lights.ts` Grades
- **What changes**: Put all three men's body skin on one stored linear albedo family (raise Sal's built hand paint in `sal-body.{film,rough}.glb` toward his neck / `L` family; decide whether Vince & Donnie film keep their GLB skin or share `worldMaterial("clay")` with rough baked to match), then pull `MEN_BODY_SKIN_GRADE` grades near `[1.0, 1.0, 1.0]` and remove or soften `bsDonnieL` (`2.08/1.26/1.58`) + `1.16` rough multiplier.
- **Side effects**:
  - *Neck*: Eliminates Sal's `0.886/0.522/0.450` over-bright neck automatically because Sal no longer needs a `1.58/2.26/2.50` multiplier; Vince/Donnie film and rough necks match each other.
  - *Face (head skin)*: `0` direct shader change to heads; visual hand-to-face match must be re-checked on film and rough stills.
  - *Rough tier*: Eliminates the film-vs-rough `worldMaterial("clay")` vs `*_painted` jump and removes Donnie's `> 1.00` red left-wrist burn.
  - *Caps*: All three `capStart / capKnee` values (`sal 0.30/0.20`, `vince 0.120/0.055`, `donnie 0.04/0.068`) and `bsUp` (`0.04..0.24`) must be re-seated because input reflectance changes for all three men.
- **What needs typing, where, by whom**:
  - *Men's builder*: `build_body.py` / `body.json` / `rough_pack.mjs` for Sal (and Vince/Donnie if GLB skin is aligned) + rebuild `public/assets/men/{sal,vince,donnie}-body.{film,rough}.glb` + `src/scenes/{vince,donnie}/built/wear.ts` (if `WORN` `"clay"` changes).
  - *Light's builder*: `src/world/lights.ts` (`MEN_BODY_SKIN_GRADE`, `bsDonnieL`, `capStart/capKnee`) + rebuild `pipeline/look/film-lab-record.json` (`node tools/record-film-lab.mjs`) + run `tests/world.hand.skin.seat.test.ts` and `tests/world.sal.bodymask.test.ts`.

### Way 2 — Shader-Side Harmonization in `lights.ts` Alone (GLBs & `wear.ts` Untouched)
- **What changes**: Keep all GLBs and `wear.ts` untouched; in `src/world/lights.ts`, gate Sal's `[1.58, 2.26, 2.50]` grade with `bsNearFelt` (`y` split) so Sal's neck stays near `[1.0, 1.0, 1.0]` while his hands keep the lift; align Vince's and Donnie's film/rough `bsGrade` + `roughComp` so film (`worldMaterial("clay")`) and rough (`*_painted`) land on one effective linear family (`~[0.48–0.58, 0.22–0.26, 0.19–0.22]`); replace or cap Donnie's `bsDonnieL` (`2.08/1.26/1.58`) / extend `bsUp` past `+0.24 m` so his left wrist stays `< 1.0` linear and capped.
- **Side effects**:
  - *Neck*: Sal's neck drops from `0.886/0.522/0.450` back near `0.561/0.231/0.180` (matching his graded hands); Vince/Donnie necks align between film and rough (`donnie_neck` and `donnie_throat` must be re-read).
  - *Face (head skin)*: `0` direct shader change to heads; hand-to-face match improves on Donnie rough left wrist and Sal neck.
  - *Rough tier*: Closes the film-vs-rough gap via `roughComp` without repacking GLBs; keeps `sal_clay_skin`'s `48` mixed seam triangles untouched.
  - *Caps*: Donnie's `bsUp` (`0.04..0.24`) and `capStart/capKnee` need a minor re-check once `bsDonnieL` is reduced; Sal/Vince caps stay close to current values.
- **What needs typing, where, by whom**:
  - *Men's builder*: Nothing (`0` files).
  - *Light's builder*: `src/world/lights.ts` (`MEN_BODY_SKIN_GRADE`, `donnieCompExpr`, `bsDonnieL`, Sal neck `y`-gate, `bsUp`) + rebuild `pipeline/look/film-lab-record.json` (`node tools/record-film-lab.mjs`) + run `tests/world.hand.skin.seat.test.ts` and `tests/world.sal.bodymask.test.ts`.

### Way 3 — Leave As-Is
- **What changes**: Nothing typed in any file; current `lights.ts`, `wear.ts`, and GLBs remain unchanged.
- **Side effects**:
  - *Neck*: Sal's neck remains at `[0.886, 0.522, 0.450]` (`1.52x–2.41x` his own hand); Vince/Donnie film necks stay dimmer than rough necks (`0.385/0.353` vs `0.494/0.366`).
  - *Face (head skin)*: Unchanged.
  - *Rough tier*: Film-vs-rough discrepancy (`worldMaterial("clay")` vs `*_painted`) remains, and Donnie's `28` drawn left-wrist vertices at `world_z >= +0.24 m` remain uncapped at `[1.004, 0.284, 0.258]` linear (`2` burnt skin px in B7858 cuff box).
  - *Caps*: Unchanged.
- **What needs typing, where, by whom**: Nothing by either builder.

---

## 4. B7897 Item 3 — Forecast (NOT GRANTED): ONE Rough Still of the Room at Sal's `puff_reach` Pose
- **Caveat (`STATED`)**: `mode=capture` in the room (`tier=rough`) does not expose `bench.performance("sal.action.idle-at-the-table.2", 6)` directly; reaching `puff_reach` in the room requires either stepping `window.vrPoker.step(...)` until Sal enters `sal.action.idle-at-the-table.2` step `6` (or `preset=shop.whiskey` for his `sip` raise) or a 1-line scratch pose hook if granted.
- **Cost (`RECKONED`, not granted)**:
  - **Wall seconds**: **`~22–30 s`** (`19.55 s` single rough room shot in B7884 + `~5–8 s` stepping/pose),
  - **Bound**: **`90 s`**,
  - **Lowest memory**: **`~5,300 MB`** (`memLeast = 5,319 MB` in B7884 rough room start, `+2,300 MB` above `3,000 MB` floor),
  - **Lowest `/` free**: **`~1,365 MB`** (`1,379 MB` free now minus `~10–14 MB` Vite cache under `/tmp`, or `~1,377 MB` reusing `/tmp/b7880_vite_rough`), plus `~1.6 MB` (`1` PNG) under `/dev/shm`.
