# Call 215 pt 4 & pt 5 + Call 220 pt 6 (M129 / M132) — Light Re-Run on Fixed `36e13bb4` Table & Prop GLBs

**Branch**: `agent/world-light` (based on `6831dfce941d27b469370932e3d32c95d9bacced`)
**Scope**: Bench-only trial under `pipeline/look/bench/call215_light/`. Zero edits to `config/look.json`, `src/`, or `references/approved/`. No GLBs committed on `agent/world-light`.

---

## 1. Exact Builds & Assets in Frame (`MEASURED`)

- **Table & props GLBs**: `origin/agent/blender-table` @ `36e13bb40543f4373c61be29458dccde1ccfecf0` (`table.film.glb`, `table.rough.glb`, `table_props.film.glb`, `table_props.rough.glb`), mounted from untracked `out/work/call215_table/` with `KHR_materials_transmission` preserved and solver instance matrices synced (`36e13bb4:render_pass2.mjs`).
- **Scene & Sal build**: `origin/agent/scene-sal-body` @ `cfda21a5` (zero diff vs `6831dfce` on `config/look.json` and `src/world/`):
  - **Sal body**: `479fa27c` (D3 body). Note: `blender` is not installed in this sandbox, so `origin/agent/blender-sal` @ `dc0cc4ae` (hands skin fix) could not be rebuilt from Blender source; Sal's hands in this frame are `479fa27c`.
  - **Sal head**: `b1867823` (E1 head). Note: `origin/agent/blender-look` @ `d8568bfe` could not be rebuilt without Blender.
- **Approved reference**: `references/approved/V1.png` (read-only copy).

---

## 2. Trial Matrix (`STATED`)

Base `config/look.json` (`L3`): `spot = 9.5520 cd` (`baked 2.4 * candelaPerBaked 3.98 = 9.552 cd`; amended M144 pt 6e from `9.5493`), `liveAngleDegrees = 48`, `liveSoftness = 0.12`, `wide = 2.8` (`89°`, `decay = 0`), `bounce = 1.4` (`live = 3.36` after `* baked 2.4`), `fill = 1.5`.

| Trial | Purpose | Spot angle | Spot penumbra | Spot intensity (cd) | Spot scale | `wide` | `bounce` (key / live) |
|---|---|---|---|---:|---:|---:|---:|
| `L3` | Current `config/look.json` baseline | 48° | 0.12 | 9.5520 | 1.00x | 2.80 | 1.40 / 3.360 |
| `L4a` | Tightened cone, current strength | 38° | 0.22 | 9.5520 | 1.00x | 2.80 | 1.40 / 3.360 |
| `L4b` | Tightened cone, 0.40x spot (amended M137 pt 8 to match `run_trial.mjs`) | 36° | 0.30 | 3.8208 | 0.40x | 2.80 | 1.40 / 3.360 |
| `L4c` | Tightened cone, 2.00x spot (amended M137 pt 8 to match `run_trial.mjs`) | 38° | 0.22 | 19.1040 | 2.00x | 2.80 | 1.40 / 3.360 |
| `L4d` | Call 220 pt 6 bracket (spot-only 0.20x) | 38° | 0.22 | 1.9104 | 0.20x | 2.80 | 1.40 / 3.360 |
| `L4e` | Call 220 pt 6 bracket (spot-only 0.10x) | 38° | 0.22 | 0.9552 | 0.10x | 2.80 | 1.40 / 3.360 |
| `L4f` | Call 220 pt 6 bracket (spot-only 0.04x) | 38° | 0.22 | 0.3821 | 0.04x | 2.80 | 1.40 / 3.360 |
| `L4g` | Call 220 pt 6 bracket (lamp-group 0.35x) | 38° | 0.22 | 3.3432 | 0.35x | 0.98 | 0.49 / 1.176 |
| `L4h` | Call 220 pt 6 bracket (lamp-group 0.25x) | 38° | 0.22 | 2.3880 | 0.25x | 0.70 | 0.35 / 0.840 |

---

## 3. Call 215 pt 4 & Call 220 pt 6 — Rest Measurements (`film` tier, `MEASURED`)

All values are **median sRGB -> CIE L\* (C\*)** (D65) in identical pixel boxes across all trials (`metrics.json`). Note: `read_felt_whole` red-channel ceiling was raised from `r < 120` to `r < 235` so the bright fixed felt is never clipped.

### 3A. Sal Head, Cloth, Hands & Other Men

| Box | V1 | L3 (48°, 1x) | L4a (38°, 1x) | L4b (36°, 0.40x) | L4c (2.00x) | L4d (0.20x) | L4e (0.10x) | L4f (0.04x) | L4g (grp 0.35x) | L4h (grp 0.25x) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `dome` | 82.3 (31.5) | 82.4 (23.6) | 82.4 (23.6) | 82.4 (23.6) | 82.4 (23.6) | 82.4 (23.6) | 82.4 (23.6) | 82.4 (23.6) | 59.9 (36.2) | 51.7 (36.8) |
| `forehead` | 72.6 (40.1) | 82.4 (23.8) | 82.4 (23.8) | 82.4 (23.8) | 82.4 (23.8) | 82.4 (23.8) | 82.4 (23.8) | 82.4 (23.8) | 59.1 (35.8) | 50.8 (36.1) |
| `nose` | 72.7 (46.3) | 77.4 (32.0) | 77.4 (32.0) | 77.4 (32.0) | 77.4 (32.0) | 77.4 (32.0) | 77.4 (32.0) | 77.4 (32.0) | 53.0 (43.4) | 44.8 (42.8) |
| `cheek_L` | 67.3 (51.2) | 68.5 (42.9) | 68.5 (42.9) | 68.5 (42.9) | 68.5 (42.9) | 68.5 (42.9) | 68.5 (42.9) | 68.5 (42.9) | 42.6 (47.3) | 34.9 (43.9) |
| `cheek_R` | 61.8 (54.4) | 68.7 (43.5) | 68.7 (43.5) | 68.7 (43.5) | 68.7 (43.5) | 68.7 (43.5) | 68.7 (43.5) | 68.7 (43.5) | 43.1 (48.6) | 35.5 (45.3) |
| `chin` | 63.9 (42.6) | 78.5 (27.2) | 78.5 (27.2) | 78.5 (27.2) | 78.5 (27.2) | 78.5 (27.2) | 78.5 (27.2) | 78.5 (27.2) | 53.6 (36.4) | 44.9 (35.4) |
| `collar_leaf` | 67.2 (30.7) | 85.9 (20.7) | 85.9 (20.7) | 85.9 (20.7) | 85.9 (20.7) | 85.9 (20.7) | 85.9 (20.7) | 85.9 (20.7) | 65.1 (31.4) | 56.7 (31.7) |
| `tie_blade` | 24.4 (34.3) | 52.5 (30.4) | 35.9 (30.3) | 35.9 (30.3) | 35.9 (30.3) | 35.9 (30.3) | 35.9 (30.3) | 35.9 (30.3) | 14.7 (19.8) | 9.8 (16.9) |
| `shirt_front` | 89.2 (21.6) | 87.6 (19.4) | 86.7 (19.6) | 86.7 (19.6) | 86.7 (19.6) | 86.7 (19.6) | 86.7 (19.6) | 86.7 (19.6) | 66.6 (31.3) | 58.2 (31.5) |
| `jacket_upper` | 32.2 (21.0) | 32.8 (18.7) | 32.4 (18.6) | 32.4 (18.6) | 32.4 (18.6) | 32.4 (18.6) | 32.4 (18.6) | 32.4 (18.6) | 12.5 (11.4) | 8.2 (10.1) |
| `jacket_mid` | 21.8 (17.4) | 54.9 (19.7) | 28.5 (17.1) | 28.5 (17.1) | 28.5 (17.1) | 28.5 (17.1) | 28.5 (17.1) | 28.5 (17.1) | 10.0 (11.0) | 6.3 (7.8) |
| `jacket_lower` | 18.5 (15.9) | 59.4 (19.5) | 29.6 (17.9) | 29.6 (17.9) | 29.6 (17.9) | 29.6 (17.9) | 29.6 (17.9) | 29.6 (17.9) | 10.9 (11.1) | 6.9 (8.7) |
| `hand_L` | 73.6 (42.7) | 94.5 (8.8) | 94.2 (9.5) | 87.7 (17.6) | 96.9 (5.4) | 87.4 (18.3) | 85.3 (20.7) | 83.7 (22.5) | 82.8 (23.1) | 76.9 (28.7) |
| `hand_R` | 54.3 (53.6) | 91.4 (13.4) | 88.3 (17.1) | 77.0 (28.5) | 92.9 (11.2) | 78.5 (27.0) | 76.0 (28.5) | 74.5 (30.0) | 69.4 (32.4) | 61.2 (35.4) |
| `vince_dome` | 61.4 (40.2) | 78.0 (27.2) | 78.0 (27.2) | 78.0 (27.2) | 78.0 (27.2) | 78.0 (27.2) | 78.0 (27.2) | 78.0 (27.2) | 53.4 (36.5) | 45.2 (36.2) |
| `donnie_dome` | 68.4 (37.8) | 77.6 (27.7) | 77.6 (27.7) | 77.6 (27.7) | 77.6 (27.7) | 77.6 (27.7) | 77.6 (27.7) | 77.6 (27.7) | 52.7 (36.2) | 44.4 (35.5) |

### 3B. Table Felt, Rail & Props (`table_props`) vs V1

| Box | V1 | L3 (48°, 1x) | L4a (38°, 1x) | L4b (36°, 0.40x) | L4c (2.00x) | L4d (0.20x) | L4e (0.10x) | L4f (0.04x) | L4g (grp 0.35x) | L4h (grp 0.25x) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `felt_mid` | 53.0 (30.1) | 78.3 (38.5) | 78.3 (38.5) | 66.8 (46.5) | 87.0 (27.9) | 60.0 (47.6) | 55.8 (47.8) | **52.8 (47.3)** | **52.6 (45.6)** | **43.6 (42.2)** |
| `felt_whole` | 50.0 (27.5) | 73.0 (42.7) | 73.0 (42.7) | 60.7 (46.7) | 82.7 (33.4) | 54.6 (47.3) | 50.5 (46.2) | **48.2 (45.9)** | **45.8 (43.2)** | **37.1 (38.6)** |
| `felt_near_R` | 43.6 (20.6) | 71.3 (44.3) | 71.3 (44.3) | 58.0 (47.3) | 81.0 (35.4) | 53.9 (46.9) | 50.5 (46.4) | 48.2 (45.5) | **43.9 (42.5)** | **35.5 (37.6)** |
| `rail_R` | 27.8 (22.9) | 58.6 (55.3) | 54.6 (56.2) | 40.5 (54.5) | 64.8 (52.9) | 41.3 (54.6) | 39.1 (54.3) | 37.7 (53.4) | **30.4 (47.1)** | **24.2 (42.4)** |
| `prop_stack_bills` | 82.8 (22.9) | 94.9 (5.9) | 94.8 (5.8) | 89.8 (9.9) | 97.0 (3.2) | 89.1 (10.5) | 87.7 (12.2) | 86.6 (12.9) | 84.3 (14.5) | 78.4 (17.9) |
| `prop_stack_band` | 72.7 (40.3) | 95.2 (5.3) | 95.2 (5.3) | 91.2 (8.8) | 97.3 (3.2) | 89.8 (10.4) | 88.0 (11.5) | 87.0 (12.7) | 85.0 (13.5) | 79.5 (16.8) |
| `prop_lighter` | 27.4 (31.4) | 12.1 (20.1) | 12.1 (20.1) | 12.1 (20.1) | 12.1 (20.1) | 12.1 (20.1) | 12.1 (20.1) | 12.1 (20.1) | 2.9 (5.2) | 1.8 (3.3) |
| `prop_whiskey_liq` | 28.1 (39.3) | 82.2 (56.5) | 82.2 (56.5) | 74.3 (60.8) | 88.2 (48.0) | 70.4 (61.2) | 67.7 (61.4) | 66.0 (61.3) | 61.0 (66.9) | 53.0 (65.5) |
| `prop_whiskey_glass` | 48.8 (21.5) | 70.3 (31.8) | 70.3 (31.8) | 60.2 (32.7) | 79.8 (27.6) | 55.1 (31.2) | 52.5 (30.8) | 50.6 (29.8) | 42.4 (30.3) | 34.1 (27.3) |
| `prop_cards_back` | 73.2 (19.6) | 86.8 (7.0) | 86.8 (7.0) | 78.8 (11.1) | 92.2 (4.3) | 74.0 (12.8) | 70.9 (13.8) | 68.6 (14.8) | 65.9 (14.8) | 57.1 (16.6) |
| `prop_ashtray` | 40.7 (13.2) | 83.4 (14.9) | 83.4 (14.9) | 74.5 (18.4) | 89.8 (10.0) | 69.4 (19.7) | 66.0 (19.9) | 63.8 (19.5) | 59.4 (21.0) | 50.5 (21.0) |
| `prop_dice` | 64.6 (28.1) | 89.9 (11.9) | 89.9 (11.9) | 84.8 (16.3) | 93.7 (7.8) | 82.1 (18.4) | 80.7 (19.5) | 79.5 (20.2) | 72.1 (22.3) | 64.0 (23.8) |

### 3C. Direct sRGB Hex & BT.709 Luma (`Y`) Bracket vs V1 (Call 220 pt 6)

| Trial | `felt_mid` hex / Y / L\* | `felt_whole` hex / Y / L\* | `felt_near_R` hex / Y / L\* | `rail_R` hex / Y / L\* |
|---|---|---|---|---|
| **V1 (target)** | `#6e8654` / Y=125.3 / L\*=53.0 | `#687e51` / Y=118.1 / L\*=50.0 | `#5d6c4b` / Y=102.4 / L\*=43.6 | `#61362d` / Y=62.5 / L\*=27.8 |
| `L3` (48°, 1.0x) | `#a1ce8d` / Y=191.7 / L\*=78.3 | `#8cc17b` / Y=176.7 / L\*=73.0 | `#85bd75` / Y=171.9 / L\*=71.3 | `#d57243` / Y=131.7 / L\*=58.6 |
| `L4a` (38°, 1.0x) | `#a1ce8d` / Y=191.7 / L\*=78.3 | `#8cc17b` / Y=176.7 / L\*=73.0 | `#85bd75` / Y=171.9 / L\*=71.3 | `#cb663a` / Y=120.3 / L\*=54.6 |
| `L4b` (spot 0.40x) | `#77b166` / Y=159.3 / L\*=66.8 | `#65a158` / Y=143.0 / L\*=60.7 | `#5c9a51` / Y=135.5 / L\*=58.0 | `#a34023` / Y=83.0 / L\*=40.5 |
| `L4d` (spot 0.20x) | `#639f54` / Y=140.8 / L\*=60.0 | `#539149` / Y=126.6 / L\*=54.6 | `#518f48` / Y=124.7 / L\*=53.9 | `#a54224` / Y=84.9 / L\*=41.3 |
| `L4e` (spot 0.10x) | `#57944a` / Y=129.7 / L\*=55.8 | `#498641` / Y=116.0 / L\*=50.5 | `#488641` / Y=115.8 / L\*=50.5 | `#9f3c21` / Y=79.1 / L\*=39.1 |
| `L4f` (spot 0.04x) | `#4f8c44` / Y=121.8 / L\*=52.8 | `#43803c` / Y=110.1 / L\*=48.2 | `#43803d` / Y=110.2 / L\*=48.2 | `#9a391f` / Y=75.7 / L\*=37.7 |
| `L4g` (group 0.35x) | `#528b45` / Y=121.8 / L\*=52.6 | `#427939` / Y=104.7 / L\*=45.8 | `#3d7436` / Y=99.8 / L\*=43.9 | `#802b19` / Y=59.8 / L\*=30.4 |
| `L4h` (group 0.25x) | `#3e7335` / Y=99.3 / L\*=43.6 | `#32622b` / Y=83.8 / L\*=37.1 | `#2f5e29` / Y=80.2 / L\*=35.5 | `#6b1f13` / Y=46.3 / L\*=24.2 |

**Key M132 Finding (`MEASURED`)**:
1. **Spot-only sweep (`L4a` -> `L4f`, with `wide=2.8` and `bounce=1.4` locked for Call 211 heads)** cleanly brackets `felt_mid` (`L4e` 55.8 / `L4f` 52.8 vs V1 53.0) and `felt_whole` (`L4e` 50.5 / `L4f` 48.2 vs V1 50.0) while keeping Sal's head locked at `82.4` and `jacket_mid` at `28.5`. **However**, `rail_R` hits an irreducible floor at `L*=37.7` (`Y=75.7`, `#9a391f`) — still `+9.9 L*` above V1 (`27.8`) — and `felt_near_R` bottoms out at `48.2` (`+4.6 L*` above V1 `43.6`) because `wide` (`2.8`, `89°`, `decay = 0`) + `bounce` (`1.4`) flood the tabletop and rail even when the main spot is near zero (confirmed by `max_donnie.felt_mid = 49.0` when the spot swings completely off the table).
2. **Lamp-group sweep (`L4g` 0.35x -> `L4h` 0.25x, scaling `spot + wide + bounce` together)** cleanly brackets **both** felt and rail on both sides of V1: `rail_R` moves `30.4 -> 24.2` (bracketing V1 `27.8`), `felt_near_R` moves `43.9 -> 35.5` (bracketing V1 `43.6`), `prop_stack_bills` moves `84.3 -> 78.4` (bracketing V1 `82.8`), and `prop_dice` moves `72.1 -> 64.0` (bracketing V1 `64.6`). The trade-off is that lowering `wide` darkens Sal's head (`dome 82.4 -> 59.9 -> 51.7`).
3. **Implication for the manager's ruling**: Because `wide` (`89°`, `decay=0`, `2.8`) currently serves both the men's heads AND adds a flat floor onto the felt/rail, you cannot drop `rail_R` to V1 `27.8` purely by turning down the main `38°` spot while leaving `wide=2.8` unchanged. Reaching V1 on both heads and rail simultaneously requires either (a) lowering `wide` / adding distance decay or narrowing its vertical/table contribution, (b) pairing a lower spot + moderate `wide` with head/face fill or material albedo tuning, or (c) accepting the `L4e`/`L4f` rail floor (`~38 L*`) under spot-only dimming.

### 3D. Swung States (`film` tier, `MEASURED`)

| State & Box | L3 | L4a | L4b | L4c |
|---|---:|---:|---:|---:|
| `knock_sal.chin` (rest -> swung) | 78.5 -> 96.0 | 78.5 -> 86.8 | 78.5 -> 78.0 | 78.5 -> 91.1 |
| `knock_sal.jacket_mid` | 54.9 -> 60.1 | 28.5 -> 60.1 | 28.5 -> 42.9 | 28.5 -> 74.2 |
| `knock_sal.felt_mid` | 78.3 -> 76.6 | 78.3 -> 76.6 | 66.8 -> 64.9 | 87.0 -> 85.4 |
| `knock_sal.prop_stack_bills` | 94.9 -> 94.2 | 94.8 -> 85.6 | 89.8 -> 85.6 | 97.0 -> 85.6 |
| `max_donnie.donnie_dome` | 77.6 -> 97.6 | 77.6 -> 97.6 | 77.6 -> 94.1 | 77.6 -> 99.1 |
| `max_donnie.felt_mid` | 78.3 -> 49.0 | 78.3 -> 49.0 | 66.8 -> 49.0 | 87.0 -> 49.0 |

### 3E. `rough` vs `film` Tier Parity (`MEASURED`)

Across all 9 trials (`L3`..`L4h`) and `lamp_out`, `|L*(rough) - L*(film)| <= 0.6` on every measured box (`dome <= 0.1`, `felt_mid <= 0.1`, `felt_whole <= 0.4`, `rail_R <= 0.6`, `prop_stack_bills <= 0.1`, `prop_whiskey_liq <= 0.2`, `prop_cards_back <= 0.4`, `hand_L <= 0.3`).

---

## 4. Call 215 pt 5 — New States (`MEASURED`)

### 4A. Lamp Out (`lamp = 0`, `wide = 0`; neon `11.94`, fill `1.5`, cigar ember ON)
- **Measurements (`film` / `rough`)**: `dome 6.9 / 6.9` (`#260f07`), `jacket_mid 0.1 / 0.1`, `hand_L 6.3 / 6.3`, `felt_mid 1.1 / 1.1` (`#050401`), `rail_R 2.4 / 2.7` (`#1d0003` / `#1f0003`), `prop_stack_bills 13.1 / 13.1` (`#381914`), `prop_whiskey_liq 5.4 / 5.4`, `prop_cards_back 3.9 / 4.1`.
- **Visual read** (`call215_light_lampout_smoke.jpg`, Row 1): Room drops into deep shadow painted warm magenta-red from the back-right neon doorway; Sal's warm orange cigar ember glows clearly against his silhouetted face; table felt reads near-black while bills and rim-lit props remain faintly readable. Note: the stand-in player hand/mat proxy geometry in the foreground stays unlit/bright placeholder material.

### 4B. Smoke Beam (`72° / 0.55`) Beside Live Pool (`L3 48°` vs `L4a 38°`)
- **Runtime check (`MEASURED`)**: `buildSmoke()` sets `uSoft = [0.35, 0.5, 0.3090, 0.1900]` (`cos(72°) = 0.3090`), confirming smoke stays on `angleDegrees = 72` / `softness = 0.55`.
- **Visual read** (`call215_light_lampout_smoke.jpg`, Rows 2–3): The smoke sheets hang in `y = 1.38..1.56 m` directly beneath the shade rim (`y = 1.61 m`). At live density (`0.03`), the haze is very subtle with zero hard seam against either `48°` (`L3`) or `38°` (`L4a`). Even at diagnostic `5x` density (`0.15`), the `72°` smoke cone reads naturally as soft shade-rim haze well above the `38°` pool cutoff on Sal's chest. No visual discontinuity.

---

## 5. Call 215 pt 5 — Complete Cone-Key Reader Audit (`MEASURED`)

Searched across `config/`, `src/`, `pipeline/`, and `tests/` with `rg` for `angleDegrees`, `softness`, `liveAngleDegrees`, `liveSoftness`, `liveShadowFocus`, `shadowFocus`, `liveLampCone`:

1. **`config/look.json`**
   - Lines 11–15: `lamp.angleDegrees` (`72`), `lamp.softness` (`0.55`), `lamp.liveAngleDegrees` (`48`), `lamp.liveSoftness` (`0.12`), `lamp.liveShadowFocus` (`0.95`).
   - Lines 32–33: `lamp.wide.angleDegrees` (`89`), `lamp.wide.softness` (`0.1`).
   - Line 38: `lamp.shadowFocus` (`0.7`).
2. **`src/world/look.ts`**
   - Lines 72–83: `liveLampCone(lamp)` reads `lamp.liveAngleDegrees ?? lamp.angleDegrees`, `lamp.liveSoftness ?? lamp.softness`, `lamp.liveShadowFocus ?? lamp.shadowFocus`.
3. **`src/world/lights.ts`**
   - Lines 31–32, 38: `buildLights()` calls `liveLampCone(g.lamp)` and applies `angleDegrees`, `softness`, `shadowFocus` to `world.light.lamp`.
   - Line 42: reads `g.lamp.wide.angleDegrees` and `g.lamp.wide.softness` for `world.light.lamp.wide`.
4. **`src/world/smoke.ts`**
   - Line 149: `buildSmoke()` reads `g.lamp.angleDegrees` and `g.lamp.softness` directly -> **CONFIRMED: smoke stays on `72° / 0.55`**.
5. **`pipeline/blender/room/bake_light.py`**
   - Lines 291–294: reads `look_lamp["angleDegrees"]` and `look_lamp["softness"]` directly -> **CONFIRMED: room light bake stays on `72° / 0.55`**.
6. **`src/scenes/phase0/scene.ts`**
   - Line 354: legacy Phase 0 scene reads `L.lamp.angleDegrees` and `L.lamp.softness`.
7. **`tests/world.lights.test.ts`**
   - Lines 27–28: asserts `wide.angleDegrees` and `wide.softness`.
   - Lines 91–129: asserts `lampCfg.angleDegrees === 72`, `lampCfg.softness === 0.55`, `liveLampCone` fallback/override, `buildLights`, and `buildSmoke` `uSoft`.
   - **Important note (lines 123–128)**: asserts that the live lamp's inner cone and shadow cone have radius `>= 0.60 m` at `y = 0.74 m` / `0.94 m`. Moving `liveAngleDegrees` from `48°` down to `38°` (or `36°`) will require checking/updating that radius assertion when a `config/look.json` change is later approved.
8. **Bench-only trial scripts (non-runtime)**:
   - `src/world/bench/men.mjs` (lines 241–244), `src/world/bench/trial.mjs` (lines 31–32), `pipeline/look/bench/{call203,call207,call211_swing,call213_light,call215_light}/*.mjs`.

---

## 6. Comparison Sheets Delivered

- `pipeline/look/bench/call215_light/call215_light_film.jpg`
- `pipeline/look/bench/call215_light/call215_light_rough.jpg`
- `pipeline/look/bench/call215_light/call215_light_lampout_smoke.jpg`
- `pipeline/look/bench/call215_light/call215_light_bracket.jpg`
- `pipeline/look/bench/call215_light/call215_light.key.txt`
- `pipeline/look/bench/call215_light/metrics.json`
- `pipeline/look/bench/call215_light/REPORT.md`
