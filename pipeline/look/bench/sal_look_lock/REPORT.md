# Sal Look-Lock Sheet Report (Phase 3)

Status: **STATED** — Assembled for manager review under M116, M117, M118, M120, M121, M122 pt 4, M123, M124, and M126 pt 4. Nothing on this sheet is ruled, landed, or joined until the manager reviews it.

## Provenance & Verified Inputs

- **Room & Light (`L3` men's light)**: `STATED` — `origin/main` @ `7b3a54df` (Join 36 `L3`: spot `48 deg`, penumbra `0.12`, `shadowFocus = 0.95`, `wide.castShadow = false`, `lightGroupChildren = 7`).
- **Sal Head (`I2 + P1 + E1`)**: `MEASURED` — built from `origin/agent/blender-look` @ `b18678231bfaa5bcf6261827825775a08be36384`.
  - `sal-head.film.glb`: SHA-256 `dfe29544adfbb12b1a01eb3475ae1e66f89c689460210a1e1e6a55b056d3bfa3` (exact match; `33,780` tris in game scene).
  - `sal-head.rough.glb`: SHA-256 `69c0a892b2a21daa4c7d3084bdcbfcbdf7de04732ec9a114c90c0956e24b84d3` (exact match; `14,793` tris in game scene).
- **Sal Body (`D3` held body)**: `MEASURED` — built from `origin/agent/blender-sal` @ `479fa27c`.
  - `sal-body.film.glb`: SHA-256 `961c70aed8cd936cc55731fcce5f18268166698e5faa67223efb2f19e186ed40` (`36,044` tris in game scene).
  - `sal-body.rough.glb`: SHA-256 `d5982e5a8843040e04d5aa4ee7ab99631983241d41395d845eeca251e995b9fa` (`15,276` tris in game scene).
- **Lamp-Swung Angles**: `MEASURED` — pulled from `origin/agent/world-light` @ `9b9b1fd4` (`pipeline/look/bench/call211_swing/run_swing.mjs`): `PRESS.knock` peak `0.153983 rad` (`8.8226 deg`), `timing.lamp.maxSwing = 0.600 rad` (`34.3775 deg`).
- **References**: `STATED` — `references/approved/` untouched (verified `git status --short references/approved` empty); read-only copies placed in `out/work/look_lock_refs/`.

## Generated Sheets

1. `pipeline/look/bench/sal_look_lock/01_seated_vs_V1.jpg` — Seated full-figure beside V1 (`film` & `rough`), figure crops, top-down collar/sleeve-cap split, and measured boxes.
2. `pipeline/look/bench/sal_look_lock/02_four_faces_seat.jpg` — All 4 faces (`rest`, `smile`, `chuckle`, `scowl`) on `film` & `rough` from player's seat sightline, catchlights, seat 1:1 crops, and r51 rough residual zooms.
3. `pipeline/look/bench/sal_look_lock/03_ember_lamp_off.jpg` — Overhead lamp switched off (`lamp = 0`) on `film` & `rough`, verifying `clay_ember` emission.
4. `pipeline/look/bench/sal_look_lock/04_lamp_swung_built.jpg` — Swung lamp on built Sal (`rest`, `knock` far point `-8.82 deg` on `film` & `rough`, `maxSwing` `+0.6 rad` on Donnie) with jaw/chest and Donnie-dome zooms.
5. `pipeline/look/bench/sal_look_lock/05_head_vs_F1_5items.jpg` — Close head-vs-F1 comparison strip (`rest`/`neutral`, `chuckle`/`laugh`, `scowl`) with 5-item inspection.

---

## 1. Seated Full-Figure Beside V1 (M116, M117, M118, M120, M121, M122 pt 4)

### Measured L* / C* / h / sRGB Boxes (`2720x1530` seat render vs approved `V1.png`) — `MEASURED`

| Surface Box | V1 `L* / C* / h` (med sRGB) | Built `film` `L* / C* / h` (med sRGB) | Built `rough` `L* / C* / h` (med sRGB) | Delta `L*` (`film - V1`) |
| --- | --- | --- | --- | --- |
| `dome` | `82.2 / 30.2 / 59.5` `[250, 193, 154]` | `82.4 / 23.8 / 67.8` `[237, 198, 165]` | `82.4 / 23.8 / 67.8` `[237, 198, 165]` | `+0.2` |
| `forehead` | `72.1 / 40.0 / 54.6` `[235, 161, 119]` | `82.3 / 23.9 / 67.8` `[236, 198, 164]` | `82.3 / 23.8 / 67.8` `[236, 198, 164]` | `+10.2` |
| `nose` | `72.2 / 44.6 / 49.5` `[248, 155, 117]` | `77.6 / 31.4 / 59.6` `[237, 179, 141]` | `77.6 / 31.4 / 59.6` `[237, 179, 142]` | `+5.4` |
| `cheek_L` | `65.2 / 49.1 / 44.5` `[240, 136, 101]` | `68.4 / 42.0 / 50.9` `[229, 147, 108]` | `68.5 / 42.0 / 51.0` `[229, 147, 108]` | `+3.2` |
| `cheek_R` | `60.7 / 50.6 / 44.3` `[227, 119, 84]` | `68.5 / 42.4 / 50.5` `[231, 147, 108]` | `68.7 / 42.3 / 50.6` `[232, 148, 109]` | `+7.8` |
| `chin` | `63.1 / 40.2 / 52.6` `[215, 135, 97]` | `78.2 / 26.9 / 65.3` `[231, 186, 149]` | `78.2 / 26.9 / 65.3` `[230, 185, 149]` | `+15.1` |
| `collar_leaf` | `68.5 / 29.5 / 50.5` `[212, 149, 124]` | `85.6 / 21.0 / 91.8` `[229, 214, 176]` | `85.5 / 21.0 / 91.7` `[229, 214, 176]` | `+17.1` |
| `tie_blade` | `33.4 / 33.2 / 16.5` `[104, 33, 44]` | `53.8 / 25.6 / 11.6` `[176, 105, 117]` | `53.0 / 26.0 / 11.0` `[174, 102, 114]` | `+20.4` |
| `shirt_front` | `87.6 / 21.8 / 67.3` `[253, 218, 186]` | `82.0 / 16.2 / 84.2` `[232, 219, 183]` | `81.2 / 16.2 / 83.9` `[231, 217, 180]` | `-5.6` |
| `jacket_upper` | `37.4 / 19.4 / 17.3` `[108, 63, 69]` | `35.4 / 17.4 / 29.3` `[106, 67, 64]` | `35.5 / 17.0 / 29.6` `[105, 66, 64]` | `-2.0` |
| `jacket_mid` | `24.9 / 17.5 / 13.5` `[77, 42, 48]` | `55.7 / 18.5 / 30.1` `[166, 120, 116]` | `55.1 / 18.4 / 29.7` `[166, 121, 116]` | `+30.8` |
| `jacket_lower` | `22.2 / 14.9 / 9.6` `[67, 36, 43]` | `62.0 / 17.8 / 31.6` `[178, 132, 127]` | `61.8 / 17.9 / 31.3` `[178, 132, 127]` | `+39.8` |
| `vince_trunk` | `10.1 / 8.1 / 20.1` `[30, 15, 17]` | `4.1 / 6.4 / 32.1` `[24, 10, 7]` | `4.1 / 6.3 / 32.0` `[24, 10, 7]` | `-6.0` |
| `donnie_trunk` | `15.7 / 12.1 / 25.2` `[42, 23, 25]` | `4.5 / 5.2 / 51.5` `[21, 11, 6]` | `4.4 / 5.0 / 51.5` `[20, 11, 5]` | `-11.2` |

### Required 1-Line Findings (M120, M121, M122 pt 4)

- **M120 — rough inner collar rim stepping**: `MEASURED` — On `collar_down` split (`01_seated_vs_V1.jpg` bottom-right), `rough` shows minor polygonal faceting along the inner collar rim curve compared to `film`, while at the player's seat distance (`v1_rest.rough.png`) the inner collar rim is hidden behind Sal's chin/jaw and reads visually indistinguishable from `film`.
- **M120 — collar leaf shade**: `MEASURED` — Built `collar_leaf` measures `L* 85.6` (`[229, 214, 176]`, `h 91.8 deg`) on `film` and `85.5` on `rough`, `+17.1 L*` brighter and cooler/yellower cream than V1's warm shadowed collar leaf (`L* 68.5`, `[212, 149, 124]`, `h 50.5 deg`).
- **M120 — downward sleeve-cap**: `MEASURED` — From the seat and top-down `collar_down` split (`01_seated_vs_V1.jpg`), both `film` and `rough` sleeve-caps slope cleanly downward from the padded shoulder seam without pinching or pinstripe break, staying above the `L3` spot cone (`jacket_upper L* 35.4` vs V1 `37.4`).
- **M120 — tie read from seat under game light**: `MEASURED` — Built `tie_blade` reads cleanly with distinct knot and pale diagonal stripes from the seat, measuring `L* 53.8 / C* 25.6 / h 11.6 deg` (`[176, 105, 117]`) on `film` (`53.0` on `rough`), `+20.4 L*` lighter and `7.6 C*` less saturated than V1's maroon silk tie (`L* 33.4 / C* 33.2 / h 16.5 deg`).
- **M121 — P1 paint strength under game light**: `MEASURED` — Under `L3` + `wide`/`bounce` fill, Sal's dome matches V1 (`L* 82.4` vs `82.2`), but P1 blush and mid-face modeling read lighter and lower-chroma than V1 across forehead (`82.3 / C* 23.9` vs `72.1 / C* 40.0`), nose (`77.6 / C* 31.4` vs `72.2 / C* 44.6`), cheeks (`68.4–68.5 / C* 42.0–42.4` vs `60.7–65.2 / C* 49.1–50.6`), and chin (`78.2` vs `63.1`).
- **M122 pt 4 — where the `L3` spot cone's edge falls on the built body**: `MEASURED` — The `48 deg` `L3` spot cone rim slices horizontally across Sal's built mid-chest/lapels and floods his lower waistcoat, forearms, and hands, reversing V1's downward darkening gradient (`jacket_upper -> mid -> lower`: built `L* 35.4 -> 55.7 -> 62.0` vs V1 `37.4 -> 24.9 -> 22.2`).
- **M122 pt 4 — Vince's and Donnie's trunks**: `MEASURED` — Stand-in trunks measure `L* 4.1` (`[24, 10, 7]`) for Vince and `L* 4.5` (`[21, 11, 6]`) for Donnie (`film` & `rough` identical within `0.1 L*`), darker than V1 (`10.1` and `15.7`) with flat stand-in boxes awaiting their own body builds.
- **M122 pt 4 — clay dots**: `MEASURED` — Sal's built head (`clay_head`, preserved in `wear.ts` `KEPT` for P1 vertex colors) has `0` dark-dot pixels (`dip < -1.5 L*`, `std_L 0.65`) on both `film` and `rough`; procedural `worldMaterial("clay")` dots appear only on Vince/Donnie stand-ins (`vince_standin_dome`: `28 px` film / `116 px` rough dipping `< -1.5 L*`) and Sal's hands (`sal_clay_skin`).

---

## 2. All 4 Faces From Seat + Catchlights + r51 Rough Residuals (M123 pt 1 & pt 3)

### Eye Catchlights Across Expressions (`1024x1024` seat sightline) — `MEASURED`

| Expression | `film` Peak Luma (L / R) | `film` Pixels `> 200` (L / R) | `rough` Peak Luma (L / R) | `rough` Pixels `> 200` (L / R) |
| --- | --- | --- | --- | --- |
| `rest` | `255 / 255` | `794 / 727` | `255 / 255` | `837 / 733` |
| `smile` | `255 / 255` | `812 / 692` | `255 / 255` | `834 / 706` |
| `chuckle` (laugh) | `255 / 255` | `991 / 644` | `255 / 255` | `1019 / 688` |
| `scowl` | `255 / 255` | `640 / 518` | `255 / 255` | `671 / 580` |

- **Catchlight summary**: `MEASURED` — Crisp specular catchlights (`peak luma = 255` in both eyes) are present and visible at `rest`, `smile`, `chuckle`, and `scowl` on both `film` and `rough`, including under the lowered scowl brows (`02_four_faces_seat.jpg`).
- **r51 residual (a) — thin red sliver at eye corner (rough)**: `MEASURED` — Not visible from the player's seat or in the 3x `r51(a)` eye-corner zoom (`02_four_faces_seat.jpg` bottom-row #4); sclera-to-lid border shows zero red bleed on `rough`.
- **r51 residual (b) — crimson spot at chuckle mouth corner (rough)**: `MEASURED` — In the 3x `r51(b)` chuckle mouth-corner zoom (`02_four_faces_seat.jpg` bottom-row #5), a small (~3–4 px) dark-maroon inner-cavity notch is visible inside the left lip commissure on `rough`; at 1:1 seat scale (`Seat 1:1 — Chuckle (rough)`), it blends into the dark mouth-corner shadow and does not read as a bright crimson spot.

---

## 3. Cigar Ember With Overhead Lamp Out (M123 pt 2)

- **Ember glow (`lamp = 0`)**: `MEASURED` — With the overhead lamp switched off (`03_ember_lamp_off.jpg`), `clay_ember` emits a clear warm-orange glow from the player's seat:
  - `film` seat (`2720x1530`): peak sRGB `[193, 66, 11]`, mean ember `L* 44.4 / C* 70.7 / h 46.8 deg` (`210` ember px) against dark ambient cheek `L* 2.3` (`[22, 3, 1]`).
  - `rough` seat (`2720x1530`): peak sRGB `[198, 67, 19]`, mean ember `L* 45.0 / C* 70.5 / h 46.0 deg` (`220` ember px) against dark ambient cheek `L* 2.3` (`[22, 3, 1]`).

---

## 4. Lamp Swung on Built Body (M124 a & b)

- **M124 (a) — Max swing (`+0.600 rad` / `+34.38 deg`) on Donnie**: `MEASURED` & `STATED` — At max swing (`04_lamp_swung_built.jpg` top-right & bottom-right zoom), Donnie's dome/forehead blows out from `L* 75.8` (`[226, 178, 140]`) at rest to `L* 95.4` (`[252, 242, 231]`, `film`; `95.3` `rough`). **Why it stands (`STATED`)**: `timing.lamp.maxSwing = 0.6 rad` in `src/scenes/room/layout.ts` is the hard pendulum cap; normal player pull kicks (`~2.1 deg`) and `lamp.knock` (`8.82 deg`) never approach `0.6 rad`, and player lamp interaction was NOT changed.
- **M124 (b) — Beam edge on nearest man's jaw at knock far point (`-0.15398 rad` / `-8.82 deg`) with built Sal**: `MEASURED` — At `lamp.knock` peak toward Sal (`04_lamp_swung_built.jpg` middle panels), the sharp `L3` spot rim rises across Sal's built chin/jaw and lower face, pushing `sal_chin` from `L* 78.7` (`[231, 187, 150]`) to `L* 95.8` (`[253, 242, 231]`, `+17.1 L*` on both `film` and `rough`) and brightening `sal_chest_mid` from `L* 57.2` to `L* 63.5` (`film`) / `56.9` to `62.8` (`rough`).

---

## 5. Five Items Between Built Head (`b1867823`) and F1 (M123 pt 4)

Factual comparison from `05_head_vs_F1_5items.jpg` (nothing ruled; manager decides whether any item gets a follow-up order):

1. **Brows**: `MEASURED` — Built brows are smooth solid clay arches without F1's sculpted hair-strand ridges and sit slightly heavier/flatter at rest; **stands at seat scale if stylized clay read is accepted, or needs a brow-sculpt pass if F1's furrowed hair texture is required**.
2. **Hair at temples**: `MEASURED` — Built temple hair hugs closer and thinner with softer edge feathering than F1's thicker combed side-tufts; **stands at seat distance where silhouette reads cleanly, or needs a volume/ridge pass to match F1 close-up**.
3. **Nose**: `MEASURED` — Built nose reads rounder/softer with a less sharp alar-wing crease and lighter highlight (`L* 77.6 / C* 31.4` vs V1 `72.2 / C* 44.6`) than F1's pinched clay-sculpted nose; **candidate for P1 paint/crease darkening if closer F1 match is ordered, otherwise stands**.
4. **Folds**: `MEASURED` — Forehead, glabella, crow's-feet, and nasolabial folds read shallower than F1's crisp carved creases across `rest`, `chuckle`, and `scowl`; **stands as softer stop-motion clay under game lighting, or needs deeper sculpt/cavity darkening to match F1**.
5. **Cigar leaf/band**: `MEASURED` — Built cigar has a clean gold band and working glowing ember (`L* 44.4–45.3`), but uses a smooth cylinder wrapper without F1's rolled leaf texture, ornate band print, or dark ash crust; **stands at seat scale where cigar silhouette + ember read clearly, or needs a leaf/band/ash detail pass for close-ups**.
