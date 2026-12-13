# B7703 Plan Paper — Item 3(i)–(iii), Item 4, and Item 6 (Scratch Only)

- **Timestamp (MT)**: `2026-12-13 09:20 AM MST` (`MEASURED`)
- **Branch**: `agent/world-light-b7675-scratch` off `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`STATED`)
- **Status**: Two-part way stays **SCRATCH ONLY**; nothing named, offered, or laid outside scratch (`STATED`).

---

## Item 3(i) — B7695 Forecast vs Measured (`MEASURED` & `RECKONED`)

V1 targets (`+-10.0 / 255`): `donnie_R_hand = [152.0, 97.4, 78.1]`, `donnie_L_hand = [185.0, 115.1, 91.9]` (`STATED`).

| Triple | B7695 Plan Forecast (`09adcb36`) | B7695 Measured (`783c3109`) | Miss (`measured - forecast`) | `delta_v1` (Measured) | Result |
|---|---|---|---|---|---|
| F1 `rough.donnie_R_hand` | `[152.1, 105.0, 78.9]` (exact px-for-px) | `[152.1, 105.0, 78.9]` (`MEASURED`) | `[0.0, 0.0, 0.0]` (`MEASURED`) | `[+0.1, +7.6, +0.8]` (`maxAbs 7.6`) | IN (`MEASURED`) |
| F2 `rough.donnie_L_hand` | `[183.6, 115.9, 84.4]` (exact px-for-px) | `[183.6, 115.9, 84.4]` (`MEASURED`) | `[0.0, 0.0, 0.0]` (`MEASURED`) | `[-1.4, +0.8, -7.5]` (`maxAbs 7.5`) | IN (`MEASURED`) |
| F3 `film.donnie_R_hand` | ACES `[156.2, 102.6, 83.5]` / lin `[157.3, 103.1, 85.0]` | `[147.9, 98.8, 73.1]` (`MEASURED`) | ACES `[-8.3, -3.8, -10.4]` / lin `[-9.4, -4.3, -11.9]` (`MEASURED`) | `[-4.1, +1.4, -5.0]` (`maxAbs 5.0`) | IN (`MEASURED`) |
| F4 `film.donnie_L_hand` | ACES `[184.9, 109.8, 84.7]` / lin `[186.1, 110.3, 86.1]` | `[178.3, 107.1, 81.0]` (`MEASURED`) | ACES `[-6.6, -2.7, -3.7]` / lin `[-7.8, -3.2, -5.1]` (`MEASURED`) | `[-6.7, -8.0, -10.9]` (`maxAbs 10.9`) | **FELL** (`0.9` OUT in B) (`MEASURED`) |

- **Which fell**: `F4 film.donnie_L_hand` Blue (`81.0` vs target `91.9`, `-10.9 / 255`, `0.9 / 255` outside `+-10.0`) (`MEASURED`).
- **Why B7695's film forecast overshot**: B7695 assumed the full `vec3(1.16, 1.10, 1.42)` multiplier scaled total outgoing linear radiance. In fact, `bsGrade` multiplies only `diffuseColor.rgb` (not non-diffuse specular/sheen terms) and is partially attenuated by `smoothstep(0.94, 1.02, vBodySkinWorldPos.y)` on hand pixels with `y > 0.94` (`RECKONED`).

---

## Item 3(ii) — ONE Number Changed in Part 1 (`src/world/lights.ts:1639`)

- **File and line**: `src/world/lights.ts`, line `1639` (within Part 1 scratch block `l.1638-1640`, gated to `entry.man === "donnie" && !isDonniePainted`, film tier only) (`STATED`).
- **Old value -> New value (ONE number changed)**: Blue component of `vec3(1.16, 1.10, 1.42)` changed from **`1.42`** to **`1.75`** (`vec3(1.16, 1.10, 1.75)`) (`STATED`).
- **Named room held on every channel**: **`2.0 / 255`** (every forecast channel has `|delta_v1| <= 8.0`, i.e., `>= 2.0 / 255` room to `10.0`) (`STATED`).

### Empirical Arithmetic from Two Measured Film Points (`MEASURED` -> `RECKONED`)
Using our two measured film points on the exact same Part 2 shader (`l.1641-1653`):
- Point 0 (`B7687`, `gB = 1.00`):
  - `film.donnie_R_hand` B = `71.9` (`lin = 0.064623`) (`MEASURED`)
  - `film.donnie_L_hand` B = `72.5` (`lin = 0.065711`) (`MEASURED`)
- Point 1 (`B7695`, `gB = 1.42`):
  - `film.donnie_R_hand` B = `73.1` (`lin = 0.066810`) (`MEASURED`)
  - `film.donnie_L_hand` B = `81.0` (`lin = 0.082283`) (`MEASURED`)
- Empirical linear slopes per unit `gB`:
  - `slopeR_B = (0.066810 - 0.064623) / 0.42 = 0.005208` (`RECKONED`)
  - `slopeL_B = (0.082283 - 0.065711) / 0.42 = 0.039457` (`RECKONED`)
- Extrapolating to `gB = 1.75` (`dgB = +0.75` from `1.00`, `+0.33` from `1.42`):
  - `film.donnie_R_hand` B: `0.064623 + 0.005208 * 0.75 = 0.068529` -> sRGB **`74.0`** (`delta_v1 = -4.1`, room `5.9`). Band: `+-0.5` (`73.5..74.5`, worst-case room `5.4`) (`RECKONED`).
  - `film.donnie_L_hand` B: `0.065711 + 0.039457 * 0.75 = 0.095304` -> sRGB **`87.0`** (`delta_v1 = -4.9`, room `5.1`); with mild `0.95x` ACES shoulder roll-off above `gB = 1.42`: `0.082283 + 0.95 * 0.039457 * 0.33 = 0.094652` -> sRGB `86.7` (`delta_v1 = -5.2`, room `4.8`). Band: `+-1.2` (`85.8..88.2`, worst-case `delta_v1 = -6.1..-3.7`, worst-case room `3.9`) (`RECKONED`).
  - `film.donnie_R_hand` R, G and `film.donnie_L_hand` R, G: R and G multipliers (`1.16, 1.10`) are unchanged; ACES cross-channel coupling from `dgB = +0.33` shifts R/G by `<= +0.3 / 255` (favorable on `film_L` G, moving `-8.0` toward `-7.7`). Holding the measured B7695 R, G values as point forecasts (`RECKONED`):
    - `film.donnie_R_hand`: `[147.9, 98.8, 74.0]` (`delta_v1 = [-4.1, +1.4, -4.1]`), bands `+-0.3, +-0.3, +-0.5` (`RECKONED`).
    - `film.donnie_L_hand`: `[178.3, 107.1, 87.0]` (`delta_v1 = [-6.7, -8.0, -4.9]`), bands `+-0.3, +-0.3, +-1.2` (`RECKONED`).

### Forecast Table (All 4 Triples + 5 Other Boxes)

| Check | Box | Forecast RGB | Forecast Band | Forecast `delta_v1` | Min Room to `10.0` (Point) | Gate / Basis |
|---|---|---|---|---|---|---|
| F1 | `rough.donnie_R_hand` | `[152.1, 105.0, 78.9]` | `+-0.0` (exact) | `[+0.1, +7.6, +0.8]` | `2.4` (`>= 2.0`) | Film-only Part 1; Gate (ii) px-for-px (`RECKONED`) |
| F2 | `rough.donnie_L_hand` | `[183.6, 115.9, 84.4]` | `+-0.0` (exact) | `[-1.4, +0.8, -7.5]` | `2.5` (`>= 2.0`) | Film-only Part 1; Gate (ii) px-for-px (`RECKONED`) |
| F3 | `film.donnie_R_hand` | `[147.9, 98.8, 74.0]` | `+-0.3 / +-0.3 / +-0.5` | `[-4.1, +1.4, -4.1]` | `5.9` (`>= 2.0`) | Two-point measured slope (`RECKONED`) |
| F4 | `film.donnie_L_hand` | `[178.3, 107.1, 87.0]` | `+-0.3 / +-0.3 / +-1.2` | `[-6.7, -8.0, -4.9]` | `2.0` (`>= 2.0`) | Two-point measured slope (`RECKONED`) |
| F5 | 5 other boxes (`vince_R/L`, `sal_R/L`, `donnie_neck`) | `0.0` diff rough & film | `+-0.0` (exact) | `0.0` | `10.0` (`>= 2.0`) | Scoped to `entry.man === "donnie"` & `y <= 1.02` (`RECKONED`) |

All 4 triples are in band and every forecast channel holds `>= 2.0 / 255` room to `10.0` (`RECKONED`).

---

## Item 3(iii) — Runner, Gates, Floors, and Timing (`run_b7703.mjs`)

- **Runner**: `scratch/world_light_b7675/run_b7703.mjs` (same 4-still runner as `run_b7695.mjs`, writing to `/dev/shm/b7703_out`, with `1.42 -> 1.75` at `src/world/lights.ts:1639`, restoring `src/world/lights.ts` to `07307998` in `finally`) (`STATED`).
- **Gates & Floors**: 15-file gate (`MANIFEST 15 OK`); Gate (i) pre-start `MemAvailable >= 5,600 MB`; Gate (ii) px-for-px equality of `v1_rough_chg.png` and `over_rough_chg.png` against kept `/dev/shm/b7675_out/{v1_rough_chg,over_rough_chg}.png`; `3,000 MB` film floor sampled before `ctx.close()`; `1,000 MB` `/` free floor; F6 remains separate (`STATED`).
- **Bound & Reckoned End**: Bound `600 s`; reckoned end `~340 s` from B7695's measured `339.35 s` (`~260 s` under the `600 s` bound, exceeding the `90 s` margin by `~170 s`); lowest memory reckoned `~3,480 MB` from B7695's measured `3,483 MB` (`~480 MB` above the `3,000 MB` film floor) (`RECKONED`).
- **Item 5 Launch Gate**: Every condition holds (no forecast triple out of band, every forecast channel `>= 2.0 / 255` from `10.0`, `~260 s` margin under `600 s`, `~480 MB` above `3,000 MB` floor) (`RECKONED`).

---

## Item 4 — Kept-Stills Sheet (`b7703_kept_sheet.jpg`)

- File: `scratch/world_light_b7675/b7703_kept_sheet.jpg` (`1562x2056`), built from the 4 kept `07307998` stills and the 4 kept B7695 two-part scratch stills (`SEAT` and `OVER`, `ROUGH` and `FILM`, 1x drawn + 3x on Donnie's two hands, each cell named in the picture with the two-part way named as `SCRATCH`) (`MEASURED`).
- For the lead's eye and Brandon only; goes to no reader (`STATED`). Key logged in `/tmp/world_light_sheet_keys.txt` and not pushed (`STATED`).

---

## Item 6 — Paper-Only Sheen Measurement Still (No Start Granted)

- **Source file (untouched, men's builder's)**: `pipeline/blender/donnie/rough_pack.json`, lines `24–38` (`material.name = "donnie_painted"`, `extensions.KHR_materials_sheen.sheenColorFactor = [1, 1, 1]`, `sheenRoughnessFactor = 0.28`) (`MEASURED` by file read).
- **Single scratch still that would measure it (in a copy, never editing `rough_pack.json` or any committed asset)**:
  - **Value changed**: on a scratch copy of Donnie's rough GLB (or in-memory material override on `donnie_painted` in a scratch runner), set `KHR_materials_sheen.sheenColorFactor` from `[1, 1, 1]` to `[0, 0, 0]` (`sheen = 0`), leaving all other lights and materials at `07307998` (or at the scratch rough state) (`STATED`).
  - **Still drawn**: ONE `over_rough` still (`2720x1530`, tick `38936`), measured against kept `/dev/shm/b7623_out/over_base.png` on Donnie's `R` `[1080, 300, 1380, 560]` and `L` `[2360, 330, 2600, 450]` boxes (`RGB` delta and `L/R` linear ratio) to isolate the pale ridge's sheen contribution (`STATED`).
  - **Reckoned seconds and memory**: `~28 s` draw (`~35 s` total including Vite boot, from B7695's measured `27.65 s` for `over_rough_chg`); lowest `MemAvailable ~4,620 MB` (`+1,620 MB` above the `3,000 MB` floor, from B7695's measured `4,621 MB`); `/` free `~1,867 MB`, `/dev/shm` `~5.3 MB` for one PNG (`RECKONED`).
- **No start granted or run**; nothing sent to the men's builder (`STATED`).
