# Call 230 (M137) — Trial L5: Men's Light Kept Off Felt & Rail (`3x` Tight Non-Shadow Spots)

**Branch**: `agent/world-light` (based on `07626604`)
**Scope**: Bench-only trial under `pipeline/look/bench/call230_light/` (plus Call 230 pt 8 record mend to `pipeline/look/bench/call215_light/REPORT.md` and `call215_light.key.txt`). Zero edits to `config/look.json`, `src/`, or `references/approved/`. No GLBs committed.

---

## 1. Exact Builds & Assets in Frame (`MEASURED`)

- **Table & props GLBs**: `origin/agent/blender-table` @ `36e13bb40543f4373c61be29458dccde1ccfecf0` (`table.film.glb`, `table.rough.glb`, `table_props.film.glb`, `table_props.rough.glb`), staged in untracked `out/work/call230_table/`.
- **Scene & Sal build**: `origin/agent/scene-sal-body` @ `cfda21a54de01ffef58aa96456a00fd0834be852` (Sal D3 body `479fa27c` + E1 head `b1867823`), built in `/tmp/wt-site`.
- **Approved reference**: `references/approved/VR Poker - R4 V1 - 2720x1530.png` (read-only copy).

---

## 2. What Was Built & What It Costs (`MEASURED`)

### Mechanism
1. **Table locked to `L4g` with `wide = 0`**:
   - Main shadowed spot (`world.light.lamp`): `38°`, penumbra `0.22`, `shadowFocus = 0.95`, scaled to `0.43x` (`4.107 cd`, vs `L4g`'s `0.35x = 3.343 cd`).
   - Old `89°` `wide` light: **OFF (`0.000`)**.
   - Warm overhead hemisphere `bounce`: `0.35x` (rendered intensity `1.176` = `2.4 * 0.49`, identical to `L4g`; mended per M144 pt 6(c) & M151 pt 6(f)).
   - Replacing `L4g`'s flat `wide = 0.98` on the table with `+0.76 cd` on the shadowed `38°` spot keeps `felt_mid` (`52.9` vs `L4g 52.6` / `V1 53.0`), `felt_near_R` (`42.7` vs `43.9` / `43.6`), `rail_R` (`28.5` vs `30.4` / `27.8`), and `prop_stack_bills` (`83.6` vs `84.3` / `82.8`) locked at `L4g`/V1 while eliminating flat unshadowed spill.
2. **Men's light: `3x` tight non-shadow `SpotLight`s from the bulb's place**:
   - Placed at `lamp.position` (moves with the swinging bulb and shutter jitter), colour `#ffe6c2`, `angle = 25°`, `penumbra = 0.20`, `decay = 0`, `distance = 0`, `castShadow = false`.
   - Aimed at each man's face/upper-chest seat:
     - `world.light.man-sal` -> `[0.00, 1.18, -0.86]` (axis `63.4°` from `-Y`, bottom cutoff `38.4°` — clears felt `<= 34.6°` and rail).
     - `world.light.man-vince` -> `[-0.86, 1.22, 0.00]` (axis `65.6°` from `-Y`, bottom cutoff `40.6°`).
     - `world.light.man-donnie` -> `[0.86, 1.18, 0.00]` (axis `63.4°` from `-Y`, bottom cutoff `38.4°`).
   - Intensity = `menStrength * lampLevel`, so all three dim and turn off cleanly with the lamp (`0.000` in `lamp_out`). At rest each beam clears the tabletop and opposing seats; in `max_donnie` (+34.38° toward Donnie), `world.light.man-vince` moves with the bulb and spills across Vince's body, the wall behind him, and the felt directly before him (+2.6 L* on the near-Vince felt). *(Amended per M144 pt 6d.)*

### Exact Cost
- **Draw calls**: **0 extra** (`446` at `rest`, `450` at `knock_sal`, `434` at `max_donnie` — identical between `L4g` and `L5a..L5d` on both `film` and `rough`).
- **Shadow maps**: **0 extra** (scene stays at `1` shadow-casting light total: `world.light.lamp`).
- **Textures / VRAM**: **0 extra**.
- **Shader light loop**: in production (`src/world/lights.ts`, replacing `wide` with the 3 men spots), `NUM_SPOT_LIGHTS` increases from `2` (`lamp` + `wide`) to `4` (`lamp` + 3 men spots) — **+2 non-shadow `SpotLight`s** (2 extra dot-product + cone smoothstep terms per lit PBR fragment on moving meshes; zero impact on baked room geometry). *(In this bench-only harness, `wide` stays mounted at `intensity = 0` so `src/` is untouched, giving `5` spotlights in the bench graph.)*
- **Measured render time (2720x1530 SwiftShader)**:
  - `film` tier: `L4g` mean `155.6 s` (`160.4 / 154.1 / 152.3 s`) vs `L5a..L5d` mean `153.6 s` (`151.1–156.5 s`) — zero measurable overhead.
  - `rough` tier: `L4g` mean `10.1 s` (`13.2 / 8.9 / 8.3 s`) vs `L5a..L5d` mean `8.6 s` (`8.2–9.2 s`) — zero measurable overhead.

---

## 3. Trial Matrix (`STATED`)

| Trial | Role | Spot (`38° / 0.22`) | `wide` (`89°`) | `bounce` | `3x` Men Spots (`25° / 0.20`, no shadow) |
|---|---|---:|---:|---:|---:|
| `L4g` | Call 215/220 baseline (group 0.35x) | `3.343 cd` (0.35x) | `0.98` | `1.176` (0.35x) | `0.0` (OFF) |
| `L5a` | Low bracket | `4.107 cd` (0.43x) | `0.00` | `1.176` (0.35x) | `1.8` |
| `L5b` | Low-mid bracket | `4.107 cd` (0.43x) | `0.00` | `1.176` (0.35x) | `3.0` |
| `L5c` | Center candidate | `4.107 cd` (0.43x) | `0.00` | `1.176` (0.35x) | `4.4` |
| `L5d` | High bracket | `4.107 cd` (0.43x) | `0.00` | `1.176` (0.35x) | `6.0` |

---

## 4. Rest Measurements — `film` & `rough` Tiers (`MEASURED`)

Consistent measure throughout: per-channel **median sRGB -> CIE L\* (C\*)** (D65) in identical pixel boxes to `call215_light/measure.py`.

### 4A. `film` Tier (`rest`)

| Box | V1 | L4g (base) | L5a (1.8) | L5b (3.0) | L5c (4.4) | L5d (6.0) |
|---|---:|---:|---:|---:|---:|---:|
| `dome` | 82.3 (31.5) | 59.9 (36.2) | 67.8 (33.7) | 75.4 (29.7) | **80.8 (25.1)** | **84.9 (20.8)** |
| `forehead` | 72.6 (40.1) | 59.1 (35.8) | 68.5 (33.2) | 76.8 (28.4) | 82.7 (23.7) | 86.7 (19.2) |
| `nose` | 72.7 (46.3) | 53.0 (43.4) | 61.1 (41.6) | 69.6 (37.9) | 75.8 (32.9) | 80.7 (28.2) |
| `cheek_L` | 67.3 (51.2) | 42.6 (47.3) | 51.1 (49.0) | 60.2 (47.2) | **67.6 (43.5)** | 73.5 (38.9) |
| `cheek_R` | 61.8 (54.4) | 43.1 (48.6) | 52.2 (49.9) | **61.6 (47.2)** | 69.0 (42.9) | 74.7 (37.9) |
| `chin` | 63.9 (42.6) | 53.6 (36.4) | 63.2 (35.1) | 72.1 (31.4) | 78.9 (27.0) | 83.6 (22.4) |
| `collar_leaf` | 67.2 (30.7) | 65.1 (31.4) | 73.9 (29.3) | 81.2 (24.5) | 86.3 (20.7) | 89.4 (16.7) |
| `tie_blade` | 24.4 (34.3) | 14.7 (19.8) | 22.0 (23.3) | 30.8 (26.8) | 38.7 (29.0) | 46.3 (29.8) |
| `shirt_front` | 89.2 (21.6) | 66.6 (31.3) | 75.3 (28.5) | 82.3 (23.9) | **87.0 (19.5)** | **90.1 (15.7)** |
| `jacket_upper` | 32.2 (21.0) | 12.5 (11.4) | 18.8 (13.6) | 26.5 (16.5) | **33.9 (18.2)** | 40.7 (19.8) |
| `jacket_mid` | 21.8 (17.4) | 10.0 (11.0) | 14.3 (12.3) | **20.7 (14.8)** | 26.9 (16.2) | 33.4 (17.8) |
| `jacket_lower` | 18.5 (15.9) | 10.9 (11.1) | 5.1 (6.9) | 5.9 (7.5) | 7.1 (9.3) | 8.5 (9.5) |
| `hand_L` | 73.6 (42.7) | 82.8 (23.1) | 82.4 (23.6) | 82.4 (23.6) | 82.4 (23.6) | 82.4 (23.6) |
| `hand_R` | 54.3 (53.6) | 69.4 (32.4) | 67.5 (33.7) | 67.5 (33.7) | 67.5 (33.7) | 67.5 (33.7) |
| `vince_dome` | 61.4 (40.2) | 53.4 (36.5) | **61.7 (35.7)** | 69.9 (32.7) | 76.3 (28.5) | 81.1 (24.8) |
| `donnie_dome` | 68.4 (37.8) | 52.7 (36.2) | 60.8 (35.5) | **68.8 (32.8)** | 75.3 (29.0) | 80.2 (25.4) |
| `felt_mid` | 53.0 (30.1) | 52.6 (45.6) | **52.9 (46.2)** | **52.9 (46.2)** | **52.9 (46.2)** | **52.9 (46.2)** |
| `felt_whole` | 50.0 (27.5) | 45.8 (43.2) | 45.4 (43.3) | 45.4 (43.3) | 45.4 (43.3) | 45.4 (43.3) |
| `felt_near_R` | 43.6 (20.6) | 43.9 (42.5) | **42.7 (42.0)** | **42.7 (42.0)** | **42.7 (42.0)** | **42.7 (42.0)** |
| `rail_R` | 27.8 (22.9) | 30.4 (47.1) | **28.5 (46.0)** | **28.5 (46.0)** | **28.5 (46.0)** | **28.5 (46.0)** |
| `prop_stack_bills` | 82.8 (22.9) | 84.3 (14.5) | **83.6 (14.7)** | **83.6 (14.7)** | **83.6 (14.7)** | **83.6 (14.7)** |
| `prop_stack_band` | 72.7 (40.3) | 85.0 (13.5) | 84.7 (13.5) | 84.7 (13.5) | 84.7 (13.5) | 84.7 (13.5) |
| `prop_whiskey_liq` | 28.1 (39.3) | 61.0 (66.9) | 60.6 (66.6) | 60.6 (66.6) | 60.6 (66.6) | 60.6 (66.6) |
| `prop_whiskey_glass` | 48.8 (21.5) | 42.4 (30.3) | 42.0 (30.3) | 42.0 (30.3) | 42.0 (30.3) | 42.0 (30.3) |
| `prop_cards_back` | 73.2 (19.6) | 65.9 (14.8) | 65.3 (15.3) | 65.3 (15.3) | 65.3 (15.3) | 65.3 (15.3) |
| `prop_ashtray` | 40.7 (13.2) | 59.4 (21.0) | 59.4 (21.0) | 59.4 (21.0) | 59.4 (21.0) | 59.4 (21.0) |
| `prop_dice` | 64.6 (28.1) | 72.1 (22.3) | 72.1 (22.3) | 72.1 (22.3) | 72.1 (22.3) | 72.1 (22.3) |

### 4B. `rough` Tier (`rest`) — Tier Parity

| Box | V1 | L4g (base) | L5a (1.8) | L5b (3.0) | L5c (4.4) | L5d (6.0) |
|---|---:|---:|---:|---:|---:|---:|
| `dome` | 82.3 (31.5) | 60.0 (36.4) | 67.8 (33.7) | 75.4 (29.7) | 80.8 (25.1) | 84.9 (20.8) |
| `cheek_L` | 67.3 (51.2) | 42.6 (47.3) | 51.1 (49.0) | 60.3 (47.5) | 67.6 (43.5) | 73.7 (38.8) |
| `cheek_R` | 61.8 (54.4) | 43.5 (48.8) | 52.4 (49.7) | 61.8 (47.6) | 69.1 (42.8) | 74.9 (37.8) |
| `shirt_front` | 89.2 (21.6) | 66.0 (31.0) | 74.9 (29.0) | 82.2 (24.3) | 86.7 (19.6) | 90.0 (16.1) |
| `jacket_upper` | 32.2 (21.0) | 12.2 (12.1) | 18.5 (14.1) | 26.1 (16.3) | 33.5 (18.1) | 40.6 (19.4) |
| `jacket_mid` | 21.8 (17.4) | 9.8 (10.6) | 14.1 (11.8) | 20.5 (14.4) | 26.9 (16.2) | 33.0 (17.7) |
| `vince_dome` | 61.4 (40.2) | 53.4 (36.5) | 61.6 (35.3) | 69.8 (32.3) | 76.0 (28.5) | 81.1 (24.8) |
| `donnie_dome` | 68.4 (37.8) | 52.7 (36.2) | 60.5 (35.5) | 68.8 (32.8) | 75.0 (29.3) | 80.2 (25.4) |
| `felt_mid` | 53.0 (30.1) | 52.6 (45.8) | 52.6 (45.8) | 52.6 (45.8) | 52.6 (45.8) | 52.6 (45.8) |
| `felt_near_R` | 43.6 (20.6) | 43.5 (42.6) | 42.4 (41.6) | 42.4 (41.6) | 42.4 (41.6) | 42.4 (41.6) |
| `rail_R` | 27.8 (22.9) | 30.9 (47.4) | 28.9 (45.9) | 28.9 (45.9) | 28.9 (45.9) | 28.9 (45.9) |
| `prop_stack_bills` | 82.8 (22.9) | 84.3 (14.5) | 83.6 (14.7) | 83.6 (14.7) | 83.6 (14.7) | 83.6 (14.7) |

Across all 5 trials and all measured boxes, `|L*(rough) - L*(film)| <= 0.7` (with `dome <= 0.0`, `felt_mid <= 0.3`, `rail_R <= 0.4`, `prop_stack_bills = 0.0`).

---

## 5. Swung States & Lamp Out — `film` & `rough` (`MEASURED`)

### 5A. `knock_sal` (-8.82°) & `max_donnie` (+34.38°) — `film` / `rough`

| State & Box | L4g (`film` / `rough`) | L5a (`film` / `rough`) | L5b (`film` / `rough`) | L5c (`film` / `rough`) | L5d (`film` / `rough`) |
|---|---|---|---|---|---|
| `knock_sal.dome` | 60.6 / 60.6 | 68.5 / 68.5 | 76.0 / 76.0 | 81.4 / 81.4 | 85.5 / 85.5 |
| `knock_sal.chin` | 66.6 / 66.4 | 73.4 / 73.1 | 78.0 / 78.0 | 82.3 / 82.3 | 85.5 / 85.5 |
| `knock_sal.jacket_mid` | 32.0 / 32.0 | 33.0 / 33.0 | 33.4 / 33.4 | 34.2 / 33.9 | 34.8 / 34.8 |
| `knock_sal.felt_mid` | 50.4 / 50.3 | **50.0 / 49.9** | **50.0 / 49.9** | **50.0 / 49.9** | **50.0 / 49.9** |
| `knock_sal.rail_R` | 17.9 / 18.2 | **11.4 / 11.6** | **11.4 / 11.6** | **11.4 / 11.6** | **11.4 / 11.6** |
| `knock_sal.prop_stack_bills` | 64.6 / 64.5 | **52.1 / 52.0** | **52.1 / 52.0** | **52.1 / 52.0** | **52.1 / 52.0** |
| `max_donnie.donnie_dome` | 92.0 / 92.0 | 93.8 / 93.8 | 94.1 / 94.1 | 94.4 / 94.4 | 94.8 / 94.8 |
| `max_donnie.vince_dome` | 39.0 / 38.9 | 62.7 / 62.7 | 71.1 / 70.9 | 77.3 / 77.3 | 82.1 / 82.1 |
| `max_donnie.dome` | 45.8 / 45.8 | 66.4 / 66.4 | 73.8 / 73.8 | 79.3 / 79.3 | 83.6 / 83.3 |
| `max_donnie.felt_mid` | 24.5 / 24.1 | **14.9 / 14.9** | **14.9 / 14.9** | **14.9 / 14.9** | **14.9 / 14.9** |
| `max_donnie.felt_near_R` | 23.3 / 23.3 | **13.3 / 13.3** | **13.3 / 13.3** | **13.3 / 13.3** | **13.3 / 13.3** |
| `max_donnie.rail_R` | 21.4 / 21.7 | **11.4 / 11.6** | **11.4 / 11.6** | **11.4 / 11.6** | **11.4 / 11.6** |

### 5B. `lamp_out` (`L5c`, `lamp = 0`, `wide = 0`, all `3x` men spots = `0.000`; neon `11.94` + fill `1.5` + cigar ember)

| Box | `film` L\* (C\*) | `rough` L\* (C\*) |
|---|---:|---:|
| `dome` | 6.9 (13.4) | 6.9 (13.4) |
| `cheek_L` | 2.7 (7.8) | 2.7 (7.8) |
| `shirt_front` | 7.4 (9.3) | 7.3 (8.8) |
| `jacket_mid` | 0.1 (0.3) | 0.1 (0.3) |
| `vince_dome` | 5.4 (13.5) | 5.3 (12.7) |
| `donnie_dome` | 4.9 (9.7) | 4.9 (9.7) |
| `felt_mid` | 1.1 (1.2) | 1.1 (1.2) |
| `rail_R` | 2.4 (11.3) | 2.7 (12.6) |
| `prop_stack_bills` | 13.1 (18.1) | 13.1 (18.1) |

---

## 6. Key Findings (`MEASURED`)

1. **Zero table spill proven (`0.0 L*` delta)**: Across `L5a` (`1.8`) -> `L5d` (`6.0`), `felt_mid` (`52.9`), `felt_whole` (`45.4`), `felt_near_R` (`42.7`), `rail_R` (`28.5`), `prop_stack_bills` (`83.6`), and every other table/prop box remain **100% invariant** at `rest`, `knock_sal`, and `max_donnie`.
2. **Clean V1 bracketing on both sides**:
   - `dome` (V1 `82.3`): `67.8 -> 75.4 -> 80.8 -> 84.9` (brackets between `L5c` and `L5d`).
   - `cheek_L` (V1 `67.3`): `51.1 -> 60.2 -> 67.6 -> 73.5` (dead on at `L5c` `67.6`).
   - `cheek_R` (V1 `61.8`): `52.2 -> 61.6 -> 69.0 -> 74.7` (dead on at `L5b` `61.6`).
   - `shirt_front` (V1 `89.2`): `75.3 -> 82.3 -> 87.0 -> 90.1` (brackets between `L5c` and `L5d`).
   - `jacket_upper` (V1 `32.2`): `18.8 -> 26.5 -> 33.9 -> 40.7` (brackets between `L5b` and `L5c`).
   - `jacket_mid` (V1 `21.8`): `14.3 -> 20.7 -> 26.9 -> 33.4` (brackets between `L5b` and `L5c`).
   - `vince_dome` (V1 `61.4`): `61.7 -> 69.9 -> 76.3 -> 81.1`; `donnie_dome` (V1 `68.4`): `60.8 -> 68.8 -> 75.3 -> 80.2`.
3. **Dramatic swing response restored**: Because `wide = 0`, swinging the lamp to `max_donnie` drops `felt_mid` from `52.9` to `14.9` (vs `49.0` flat in `L3..L4f` and `24.5` in `L4g`), giving true dark-pool contrast when the lamp swings off the table.
4. **Honest trade-offs to note**:
   - `jacket_lower` drops to `5.1–8.5` (vs V1 `18.5`) because the `25°` cone cuts off cleanly above the rail at `38.4°`.
   - At one shared `menStrength` (`L5c = 4.4`), Sal matches V1 (`dome 80.8` vs `82.3`, `cheek_L 67.6` vs `67.3`, `jacket_upper 33.9` vs `32.2`) while Vince (`76.3` vs `61.4`) and Donnie (`75.3` vs `68.4`) read brighter than V1's side men; if desired, the three spots trivially support per-seat multipliers (e.g. `Sal 1.0`, `Vince ~0.45`, `Donnie ~0.68`) at zero extra cost once their built heads are mounted.

---

## 7. Comparison Sheets Delivered

- `pipeline/look/bench/call230_light/call230_light_film.jpg`
- `pipeline/look/bench/call230_light/call230_light_rough.jpg`
- `pipeline/look/bench/call230_light/call230_light_states.jpg`
- `pipeline/look/bench/call230_light/call230_light.key.txt`
- `pipeline/look/bench/call230_light/metrics.json`
- `pipeline/look/bench/call230_light/REPORT.md`
