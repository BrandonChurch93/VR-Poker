# Call 213 + 214 (M127 LIGHT + M128 TABLE) — Bench Report

**Branch:** `agent/world-light` (merged `origin/main` `b30913ef` into `9b9b1fd4` -> `dceedaba`)  
**Status:** Bench trial only (`config/look.json`, `src/`, and `references/approved/` untouched). Nothing joins `main` before manager review.

**Rendered assets (`MEASURED`):**
- Built Sal head: `sal-head.{film,rough}.glb` (`b1867823`; film SHA-256 `dfe29544…`, rough SHA-256 `69c0a892…`, exact match to `94212922`).
- Built Sal body: `sal-body.{film,rough}.glb` (`479fa27c`; film `33,654` tris, rough `12,886` tris).
- Built Poker Table: `table.{film,rough}.glb` (`origin/agent/blender-table` `6398cf85`), mounted in place of the 4 stand-in meshes (`table.table`, `table.felt`, `table.rail`, `table.the-line`).
- Reference: `V1` (`references/approved/VR Poker - R4 V1 - 2720x1530.png`, read-only).

**Consistent Measure (M127 pt 5, `MEASURED`):**
Every reading in this report uses one measure: per-box **median sRGB** -> **CIE L\* / C\* / h (D65)** of that median colour, at identical normalized boxes across `V1`, `L3`, `L4a`, `L4b`, and `L4c`. Full raw numbers are stored in `pipeline/look/bench/call213_light/metrics.json`.

---

## One-Line Answer to M128 pt 3 (Sal Suit vs Table Felt)

`MEASURED`: **Sal's suit overshoots V1 by 33–41 L\* on `main` (`L3`) primarily because the 48° spot cone spills onto his chest (tightening the cone to 38° in `L4a` immediately drops `jacket_mid/lower` from `54.9/59.4` to `28.5/29.6`, within 7–11 L\* of V1), whereas the table felt undershoots V1 by 17–22 L\* because `table.felt.mat`'s baseColorTexture albedo is ~10x darker in linear reflectance than Sal's wool (`#051a0a`, linear Y ≈ `0.0081` vs `#5d4856`, linear Y ≈ `0.077`), so no single spot intensity reaches both at once.**

Exact proof that no single light setting reaches both (`MEASURED`, `film` tier):
- Raising the 38° spot to `2.0x` (`L4c`, `19.104 cd`) still leaves `felt_mid` at `47.8` (vs V1 `53.0`) and `felt_whole` at `41.1` (vs V1 `48.9`), while blowing out `hand_L` to `96.9` (`C* 5.4`), `hand_R` to `92.9` (`C* 11.2`), `knock_sal.jacket_mid` to `74.2`, and `max_donnie.donnie_dome` to `99.1` (`C* 1.8`).
- Lowering the 36° spot to `0.4x` (`L4b`, `3.821 cd`) recovers hand skin chroma (`hand_L` `87.7 / C* 17.6`, `hand_R` `77.0 / C* 28.5`) and eliminates `knock_sal.chin` blow-out (`78.5 -> 78.0`), but collapses `felt_mid` to `20.3` (32.7 L\* below V1) and `rail_R` to `8.5` (19.3 L\* below V1).

What would have to move in materials for a single light setting (`L4a` at `38°`, `softness 0.22`, `9.552 cd`) to hit V1 on all surfaces (`STATED` for manager ruling — NOT changed in this trial):
1. **`table.felt.mat` (`table.film.glb`)**: Raise baseColorTexture green albedo from `#051a0a` (linear Y ≈ `0.0081`) by ~2.5–3x in linear reflectance (to roughly `#143d1d`, linear Y ≈ `0.025–0.030`) so `felt_mid` lands near V1 `53.0` under `9.55 cd` instead of needing `22+ cd`.
2. **`table.rail.mat` (`table.film.glb`)**: Raise baseColorTexture burgundy/leather albedo slightly from `#180602` so `rail_R` lifts from `17.6` toward V1 `27.8` under the tighter `38°` cone.
3. **`sal.built.clay` (hands) & `sal_cloth_shirt` / `sal_cloth_tie` (`sal-body`)**: Under `L4a` (`38°`, `9.55 cd`), Sal's hands still sit inside the table pool and read `94.2 / 88.3` (vs V1 `73.6 / 54.3`), and outside the beam `collar_leaf` reads `85.9` (vs V1 `67.2`), `tie_blade` reads `35.9` (vs V1 `24.4`), and `jacket_lower` reads `29.6` (vs V1 `18.5`). Those remaining rest-state gaps are carried by material albedo/sheen (`sal.built.clay` `#d9a08e` + `sheen 0.25`, `sal_cloth_shirt` `#dbcca3`, `sal_cloth_tie` `#ccabc4`, `sal.built.wool` `#5d4856` + `sheen 0.50`) under the fixed Call 211 room fill (`wide = 2.8`, `bounce = 1.4`, `fill = 1.5`).

---

## Trial Definitions (`MEASURED`)

All four trials keep `wide = 2.8`, `bounce = 1.4`, `fill = 1.5`, and `neon` identical to `main`, so Call 211 head readings at rest are held bit-for-bit.

| Trial | Spot Angle | Softness (Penumbra) | Shadow Focus | Spot Intensity | Purpose |
|---|---|---|---|---|---|
| `L3` (`main`) | `48°` | `0.12` | `0.95` | `9.552 cd` (`1.00x`) | Current `main` baseline |
| `L4a` | `38°` | `0.22` | `0.95` | `9.552 cd` (`1.00x`) | Tight table-only cone (clears Sal torso `41.8–48.6°` & knock-chin `52°`; covers `0.60 m` rail `35°`) |
| `L4b` | `36°` | `0.30` | `0.95` | `3.821 cd` (`0.40x`) | Low-spot test for hands and swung heads |
| `L4c` | `38°` | `0.22` | `0.95` | `19.104 cd` (`2.00x`) | High-spot test for `table.film.glb` felt & rail |

---

## Film Tier Readings — Rest (`MEASURED`, median sRGB -> L\* / C\* / h)

| Box | V1 (`L* / C* / h`) | `L3` (`main`) | `L4a` (`38°, 1.0x`) | `L4b` (`36°, 0.4x`) | `L4c` (`38°, 2.0x`) |
|---|---|---|---|---|---|
| `dome` (Sal) | `82.3 / 31.5 / 60.7` | `82.4 / 23.6 / 67.2` | `82.4 / 23.6 / 67.2` | `82.4 / 23.6 / 67.2` | `82.4 / 23.6 / 67.2` |
| `forehead` (Sal) | `72.6 / 40.1 / 55.2` | `82.4 / 23.8 / 68.3` | `82.4 / 23.8 / 68.3` | `82.4 / 23.8 / 68.3` | `82.4 / 23.8 / 68.3` |
| `nose` (Sal) | `72.7 / 46.3 / 48.1` | `77.4 / 32.0 / 59.4` | `77.4 / 32.0 / 59.4` | `77.4 / 32.0 / 59.4` | `77.4 / 32.0 / 59.4` |
| `cheek_L` (Sal) | `67.3 / 51.2 / 44.7` | `68.5 / 42.9 / 51.1` | `68.5 / 42.9 / 51.1` | `68.5 / 42.9 / 51.1` | `68.5 / 42.9 / 51.1` |
| `cheek_R` (Sal) | `61.8 / 54.4 / 44.2` | `68.7 / 43.5 / 50.4` | `68.7 / 43.5 / 50.4` | `68.7 / 43.5 / 50.4` | `68.7 / 43.5 / 50.4` |
| `chin` (Sal) | `63.9 / 42.6 / 51.0` | `78.5 / 27.2 / 65.2` | `78.5 / 27.2 / 65.2` | `78.5 / 27.2 / 65.2` | `78.5 / 27.2 / 65.2` |
| `vince_dome` | `61.4 / 40.2 / 47.7` | `78.0 / 27.2 / 64.6` | `78.0 / 27.2 / 64.6` | `78.0 / 27.2 / 64.6` | `78.0 / 27.2 / 64.6` |
| `donnie_dome` | `68.4 / 37.8 / 52.4` | `77.6 / 27.7 / 65.2` | `77.6 / 27.7 / 65.2` | `77.6 / 27.7 / 65.2` | `77.6 / 27.7 / 65.2` |
| `collar_leaf` | `67.2 / 30.7 / 47.7` | `85.9 / 20.7 / 92.1` | `85.9 / 20.7 / 92.1` | `85.9 / 20.7 / 92.1` | `85.9 / 20.7 / 92.1` |
| `tie_blade` | `24.4 / 34.3 / 18.0` | `52.5 / 30.4 / 10.5` | **`35.9 / 30.3 / 10.2`** | `35.9 / 30.3 / 10.2` | `35.9 / 30.3 / 10.2` |
| `shirt_front` | `89.2 / 21.6 / 69.7` | `87.6 / 19.4 / 93.6` | `86.7 / 19.6 / 91.4` | `86.7 / 19.6 / 91.4` | `86.7 / 19.6 / 91.4` |
| `jacket_upper` | `32.2 / 21.0 / 13.2` | `32.8 / 18.7 / 28.2` | `32.4 / 18.6 / 26.3` | `32.4 / 18.6 / 26.3` | `32.4 / 18.6 / 26.3` |
| `jacket_mid` | `21.8 / 17.4 / 10.6` | `54.9 / 19.7 / 28.1` | **`28.5 / 17.1 / 26.8`** | `28.5 / 17.1 / 26.8` | `28.5 / 17.1 / 26.8` |
| `jacket_lower` | `18.5 / 15.9 / 6.4` | `59.4 / 19.5 / 29.6` | **`29.6 / 17.9 / 26.6`** | `29.6 / 17.9 / 26.6` | `29.6 / 17.9 / 26.6` |
| `hand_L` | `73.6 / 42.7 / 51.5` | `94.5 / 8.8 / 74.0` | `94.2 / 9.5 / 73.9` | `87.7 / 17.6 / 69.7` | `96.9 / 5.4 / 77.7` |
| `hand_R` | `54.3 / 53.6 / 45.8` | `91.4 / 13.4 / 73.3` | `88.3 / 17.1 / 71.7` | `77.0 / 28.5 / 65.2` | `92.9 / 11.2 / 75.2` |
| `felt_mid` (`table.film`) | `53.0 / 30.1 / 126.7` | `33.1 / 29.3 / 130.0` | `33.1 / 29.3 / 130.0` | `20.3 / 22.4 / 130.6` | `47.8 / 34.1 / 128.6` |
| `felt_whole` (`table.film`) | `48.9 / 27.1 / 127.5` | `27.8 / 23.6 / 127.5` | `27.8 / 23.6 / 127.5` | `17.4 / 19.6 / 128.8` | `41.1 / 29.7 / 127.5` |
| `felt_near_R` (`table.film`) | `43.6 / 20.6 / 126.1` | `24.7 / 23.6 / 128.9` | `24.7 / 23.6 / 128.9` | `13.9 / 17.6 / 129.0` | `36.9 / 29.3 / 128.9` |
| `rail_R` (`table.film`) | `27.8 / 22.9 / 37.6` | `20.9 / 28.3 / 37.4` | `17.6 / 26.3 / 36.0` | `8.5 / 20.7 / 25.7` | `26.3 / 30.5 / 39.1` |

---

## Film Tier Readings — Swung (`MEASURED`, rest -> swung `L*` and swung `C*`)

| Shot / Box | `L3` (`main`) | `L4a` (`38°, 1.0x`) | `L4b` (`36°, 0.4x`) | `L4c` (`38°, 2.0x`) |
|---|---|---|---|---|
| `knock_sal.chin` (`-8.82°` toward Sal) | `78.5 -> 96.0 (C* 7.1)` | **`78.5 -> 86.8 (C* 19.0)`** | `78.5 -> 78.0 (C* 27.6)` | `78.5 -> 91.1 (C* 13.7)` |
| `knock_sal.jacket_mid` | `54.9 -> 60.1 (C* 19.0)` | `28.5 -> 60.1 (C* 19.0)` | `28.5 -> 42.9 (C* 19.9)` | `28.5 -> 74.2 (C* 14.9)` |
| `knock_sal.felt_mid` | `33.1 -> 31.7 (C* 27.4)` | `33.1 -> 31.7 (C* 27.4)` | `20.3 -> 19.5 (C* 21.5)` | `47.8 -> 45.5 (C* 32.5)` |
| `knock_sal.felt_whole` | `27.8 -> 27.5 (C* 23.5)` | `27.8 -> 28.7 (C* 24.1)` | `17.4 -> 17.9 (C* 19.6)` | `41.1 -> 41.6 (C* 28.8)` |
| `max_donnie.donnie_dome` (`+0.60 rad`) | `77.6 -> 97.6 (C* 3.9)` | `77.6 -> 97.6 (C* 3.9)` | `77.6 -> 94.1 (C* 8.8)` | `77.6 -> 99.1 (C* 1.8)` |
| `max_donnie.felt_mid` | `33.1 -> 8.2 (C* 12.7)` | `33.1 -> 8.2 (C* 12.7)` | `20.3 -> 8.2 (C* 12.7)` | `47.8 -> 8.2 (C* 12.7)` |

*Rough tier parity (`MEASURED`):* Rough tracks film within `≤ 0.6 L*` on all rest and swung boxes (e.g. `L4a` rough `jacket_upper/mid/lower = 32.4 / 28.2 / 29.6`, `tie_blade = 35.5`, `hand_L/R = 94.2 / 88.9`, `felt_mid = 33.1`, `knock_sal.chin = 78.3 -> 86.8`, `max_donnie.donnie_dome = 77.6 -> 97.6`).

---

## M127 pt 6 — Hand Pushing the Lamp Shade (`MEASURED`)

Measured directly against `src/scenes/room/room.ts` (`systemAlone.step`, `hz = 60`, `knockM = 0.27`, `handPush = 0.08`, `maxSwing = 0.6 rad`):
- **A player's hand CAN reach `maxSwing = 0.600 rad` (`34.38°`).**
- `0.45 m` sweep at `1.0 m/s` (both centered and starting outside `knockM` at `-0.28 m`): `27` touch ticks, **hits `0.600 rad` at tick 38 (`0.633 s`)**.
- `0.45 m` sweep at `1.5 m/s`: `18` touch ticks, **hits `0.600 rad` at tick 31 (`0.517 s`)**.
- `0.45 m` sweep at `0.5 m/s`: `54` touch ticks, peaks at `0.4626 rad` (`26.50°`), does not hit the stop.

Because `maxSwing = 0.60 rad` is reachable by a normal `1.0 m/s` hand sweep, Row 4 of both comparison sheets shows Donnie's dome at the `+0.60 rad` stop under every trial light (`L3/L4a: 97.6`, `L4b: 94.1`, `L4c: 99.1`). Player lamp interaction was **not** modified.

---

## Deliverables on `agent/world-light`

- `pipeline/look/bench/call213_light/call213_light_film.jpg` (inspected via `read`)
- `pipeline/look/bench/call213_light/call213_light_rough.jpg` (inspected via `read`)
- `pipeline/look/bench/call213_light/call213_light.key.txt`
- `pipeline/look/bench/call213_light/metrics.json`
- `pipeline/look/bench/call213_light/REPORT.md`
- `pipeline/look/bench/call213_light/{run_trial.mjs,measure.py,make_sheets.py}`
