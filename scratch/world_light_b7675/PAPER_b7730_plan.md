# B7730 Plan Paper — Item 6(i)–(iv) (Scratch Only)

- **Timestamp (MT)**: `2026-12-13 10:30 AM MST` (`MEASURED`)
- **Branch**: `agent/world-light-b7675-scratch` off `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`STATED`)
- **Dry-match proof**: `node scratch/world_light_b7675/dry_check_b7713.mjs` -> `DRY_MATCH file=src/world/lights.ts oldGrade=1 (line 1638) oldBlock=1 (line 1641)` (`MEASURED`)
- **Status**: Reading & scratch runner only; nothing named, offered, or laid; no bar MET (`STATED`).

---

## Item 6(i) — By Sum with `MEN_HAND_SPECS` (`l.877–880`) In It (`MEASURED` & `RECKONED`)

- **Why left hand reads `+13.4` over in red as-is (`07307998`, `w028`) where right is in (`-9.8`)**:
  - `src/world/lights.ts:1650–1652` multiplies Donnie's left hand (`z > 0.24`, `bsUp = 0`) by `bsDonnieLScale = vec3(2.08, 1.26, 1.58)` (2.08x red -> `seat_rough_L` R `198.4`, `+13.4` over V1 `185.0`), while leaving his right hand (`z < 0.04`, `bsUp = 1`) at `1.0x` under `bsCapScale` (`142.2`, `-9.8`, IN) (`MEASURED` by file read).
  - Under the way's Part 2 (`bsUp` unified, `bsDonnieLScale` removed, `bounceSide = ""`), `w028` at `1.02` puts `seat_rough_R` at `[150.1, 101.9, 75.1]` (`maxAbs 4.5`, IN) and `seat_rough_L` at `[179.9, 109.6, 77.1]` (`R -5.1, G -5.5`, ONLY `B -14.8` OUT) (`MEASURED`).
- **Why B7727's `1.30` alone failed**: raising `bsGrade.b` (`l.1639`) from `1.02` to `1.30` lifted `diffuseColor.b` on `donnie_painted` from `0.1636` to `0.2085`, crossing `MEN_HAND_SPECS.donnie_painted`'s mask (`l.879`: `smoothstep(0.16, 0.22, diffuseColor.b)`, dormant at `0.011` on `1.02`, waking to `0.90` on `1.30`) and turning on `vec3(0.760, 0.675, 0.605)` (`MEASURED` by file read).
- **Fewest numbers to bring BOTH rough hands within `10.0` at `w028` (film left at `vec3(1.16, 1.10, 1.75)`)**:
  1. `lights.ts:1639`: rough blue **`1.02 -> 1.30`** (`vec3(1.16, 1.02, 1.30)`).
  2. `lights.ts:879`: `donnie_painted` mask **`smoothstep(0.16, 0.22, diffuseColor.b)` -> `smoothstep(0.24, 0.30, diffuseColor.b)`** (keeps `MEN_HAND_SPECS.donnie_painted` dormant at `0.000` on `donnie_skin` where `b = 0.2085`, and affects zero other `donnie_painted` parts since jeans/jacket have `r - b < 0`, chain/zipper have `b <= 0.012`, and tee/shoes have `r - b <= 0.07 < 0.18`).

### Forecasts with Bands (`w028` + `l.1639` blue `1.30` + `l.879` mask `0.24, 0.30`, `RECKONED`)

| Target Row | Forecast RGB | Forecast Band | Forecast `delta_v1` | Expected Status |
|---|---|---|---|---|
| `seat_rough_R` | **`[150.1, 101.9, 82.8]`** | `+-2.5 / +-2.5 / +-3.0` | `[-1.9, +4.5, +4.7]` | **IN** (`RECKONED`) |
| `seat_rough_L` | **`[179.9, 109.6, 84.5]`** | `+-2.5 / +-2.5 / +-3.0` | `[-5.1, -5.5, -7.4]` | **IN** (`RECKONED`) |
| `over_rough_L` `[2360,330,2600,450]` | **`[177.5, 105.7, 80.5]`** | `+-3.0 / +-3.0 / +-3.5` | — | (`RECKONED`) |

---

## Item 6(ii) — By Sum: `DONNIE_NECK_FILL_STRENGTH` (`lights.ts:125`, `l.1652`) (`MEASURED` & `RECKONED`)

- **Current value**: `DONNIE_NECK_FILL_STRENGTH = 0.4` (`lights.ts:125`).
- **Who else `l.1652` lights**: **Nobody else** — gated on `entry.man === "donnie"`, `vBodySkinWorldPos.y > 1.02`, and `bsSkinMask > 0`, so it lights **only Donnie's neck** (`donnie_clay_skin` on film, `donnie_painted` skin on rough); never his hands (`y < 0.94`), never Sal or Vince, never clothing, never his head (`donnie_clay_face`) (`MEASURED` by file read).
- **Tests of record that read it**:
  1. `tests/world.donnie.neckstep.test.ts:48–49`: asserts `DONNIE_NECK_FILL_STRENGTH > 0.15` and `< 0.75`, and checks `bsDonnieNeck` + `uBodySkinLamp` injection and `lamp = 0` zeroing (`MEASURED` by file read).
  2. `tests/world.body.skin.test.ts:20`: pins `V1_BOXES.donnie_neck = [135.1, 74.2, 45.0]` (`+-10.0`), against hardcoded Dec 6 constants (`MEASURED` by file read).
- **By sum — can `l.1652` alone bring bare neck within `10.0` on both tiers?**:
  - Bare neck currently reads `[176.7, 113.9, 83.5]` (rough) / `[175.3, 114.9, 85.5]` (film) -> linear `[0.438, 0.168, 0.088]` vs V1 `[135.1, 74.2, 45.0]` -> linear `[0.242, 0.069, 0.026]` (excess linear `[+0.196, +0.099, +0.062]`).
  - Even at `bsShadow = 1.0`, `l.1652` at `0.40` adds at most `diffuseColor * uBodySkinLamp * 0.4 <= [0.146, 0.065, 0.034]` linear — **less than the `[0.196, 0.099, 0.062]` excess**, so **no positive value of `DONNIE_NECK_FILL_STRENGTH` alone brings bare neck within `10.0` on both tiers** (even `0.0` cannot remove all `+41`, and `neckstep.test.ts:48` requires `> 0.15`) (`RECKONED`).
  - In Item 7 we test the lowest value passing `neckstep.test.ts:48` (**`DONNIE_NECK_FILL_STRENGTH = 0.16`**) to measure the actual neck sensitivity (`bsShadow` weight on front neck):
  - **Forecast for bare neck `[1090, 315, 1126, 328]` at `0.16`**: **`[168.0, 106.0, 77.0]`** (`+-10.0 / +-10.0 / +-10.0`, still **OUT**, proving direct overhead lamp + base grade dominate bare neck) (`RECKONED`).

---

## Item 6(iii) — By File: Whether `l.158` or `l.890` Reaches Any Box We Read (`MEASURED` by file read)

- `l.158` (`HEAD_SKIN_GRADE.donnie.grade`) and `l.890` (`HEAD_WRAP_BY_MAT.donnie_clay_face = 0.05`) are injected exclusively in the `headFeltSeen` pass (`lights.ts:1346–1371`) on Donnie's head material (`donnie_clay_face` in `donnie-head.*.glb`).
- **Neither `l.158` nor `l.890` reaches any box we read** (`donnie_R_hand`, `donnie_L_hand`, `over` R/L, `donnie_neck`, `R_cuff`, `L_cuff/lapel`, Vince/Sal hands); raising `l.890` to `5.0` moves every box we read by **`0.0`** (`MEASURED` by file read).

---

## Item 6(iv) — On Paper (No Test Written): What a Neck Row That Draws Would Need (`STATED`)

1. A browser test registered in `BROWSER_TESTS` (`vite.config.ts`) capturing `?mode=capture&tier=<rough|film>&w=1280&h=720&preset=hand.before-draw&seed=1987` at `tick 33`, `room.v1`, drawn before hiding any light (B5314) and checking `MemAvailable >= 3,000 MB` before `ctx.close()` (B5339).
2. A verified bare-neck box on the current rig (e.g. `[1090, 315, 1126, 328]`, or skin-masked inside the neck polygon) clear of Donnie's white tee (unlike stale Dec 6 `[1078, 327, 1114, 335]`).
3. An approved V1 neck reference RGB read from a `/tmp` copy of `VR Poker - R4 V1 - 2720x1530.png`, asserting `<= 10.0 / 255` per channel on both `rough` and `film`.

Runner (`scratch/world_light_b7675/run_b7730.mjs`): 4 rough stills (`v1_rough_base_w028`, `over_rough_base_w028`, `v1_rough_chg_b7730`, `over_rough_chg_b7730`), bound `240 s`, Gate (i) `>= 5,600 MB`, floor `3,000 MB`, restores `lights.ts` to `07307998` and removes `/tmp/donnie-body.rough.w028.glb` in `finally` (`STATED`).
