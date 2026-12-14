# B7840 Item 6(ii) Paper (FOUND, NOT MENDED): Paper 19's Three Numbers (`vec3(0.92, 1.41, 1.56)`) — Rows of Record & Donnie Neck/Face Readings

Date: 2026-12-14 (~1:16 PM MST)
Order: B7840 Item 6(ii) ("for paper 19's three numbers: which rows of record would move, and what Donnie's neck and face boxes would read with them, by sum if your kept stills give it.")
Branch: `agent/world-light-b7768-neck` (read-only analysis; NOT TYPED)

---

## 1. Pre-Read Forecast and Outcome

- **Forecast 6ii-1**: Paper 19's `bsDonnieLScale = vec3(0.92, 1.41, 1.56)` (`src/world/lights.ts:1670`) compiles ONLY on Donnie's `MEN_BODY_SKIN_MATS` gated by `bsNearFelt` (`y < 0.94..1.00`) and `1.0 - bsUp` (`z > 0.04..0.24`), so: (a) ONLY `sha256["src/world/lights.ts"]` in `pipeline/look/film-lab-record.json` moves (0 numeric Lab rows move, 0 tests grep for `bsDonnieLScale`); (b) Donnie's face, chin, jaw, neck, and throat boxes have exact `0.0` RGB change (`0` px touched).
  - Outcome: **STOOD** (`MEASURED`: verified directly against `src/world/lights.ts:1659–1671`, `pipeline/look/film-lab-record.json`, `rg` across `tests/`, and B7794's rough before/after lift stills `v1_rough_lift_before.png` vs `v1_rough_lift_after.png`).

---

## 2. Which Rows of Record Would Move (`MEASURED`)

- **`pipeline/look/film-lab-record.json`**:
  - **Moves**: **`sha256["src/world/lights.ts"]`** (rebuilt via `node tools/record-film-lab.mjs` under B3478).
  - **Does NOT move (`0.0` change)**:
    - `salBodymask.filmLab` (`tie`, `shirt`, `vest`, `handL`, `handR`) and `salBodymask.roughHands` (`handL`, `handR`) — Sal only (`entry.man === "sal"`); `donnieHandLift` compiles only for `entry.man === "donnie"`.
    - `handSkinSeat.film` (`left_hand`, `right_hand`, `cuffs`) — player first-person hands (`src/hands/*`), not Donnie.
- **`tests/`**: `0` test files reference `bsDonnieLScale` or `donnieHandLift`.

---

## 3. Donnie Neck and Face Readings with `vec3(0.92, 1.41, 1.56)` (`MEASURED` by Kept Stills + Shader Gate)

- **Why exact `0.0` delta (`0` px touched)**:
  - Face (`clay_head`, `MAN_HEAD_MATS`): never compiles `MEN_BODY_SKIN_MATS` / `bsDonnieLScale`.
  - Neck & throat (`vBodySkinWorldPos.y > 1.02`): `bsNearFelt = 1.0 - smoothstep(0.92, 1.00, y)` evaluates to exact `0.0`, so `bsDonnieL = 0.0` and `bsDonnieLScale = vec3(1.0)`.
  - Confirmed empirically by B7794 (`v1_rough_lift_before.png` `vec3(2.08, 1.26, 1.58)` vs `v1_rough_lift_after.png` `vec3(1.46)`): `diff_px_total = 5,616`, strictly inside `x = 904..1022, y = 476..541` (Donnie's left hand/wrist only; `0` px touched on neck, throat, chin, jaw, or face).
- **Exact readings on kept stills (unchanged, `delta = 0.0`, burnt share beside every box)**:
  - `donnie_neck [1090, 315, 1126, 328]`: film `[175.3, 114.9, 85.5]` (`0.0%` burnt) / rough `[177.7, 114.9, 84.8]` (`0.0%` burnt) -> **`0.0` delta**.
  - `donnie_throat [1095, 321, 1111, 336]`: film `[221.3, 158.4, 124.8]` (`0.0%` burnt) / rough `[217.1, 152.3, 118.2]` (`0.0%` burnt) -> **`0.0` delta**.
  - `donnie_chin [1060, 290, 1085, 308]`: film `[231.5, 168.3, 133.1]` (`0.0%` burnt) / rough `[232.1, 169.2, 134.1]` (`0.0%` burnt) -> **`0.0` delta**.
  - `donnie_jaw [1115, 285, 1155, 305]`: film `[172.8, 109.4, 78.2]` (`0.0%` burnt) / rough `[172.2, 108.7, 77.7]` (`0.0%` burnt) -> **`0.0` delta**.
  - `tight_cluster [1044, 221, 1129, 251]`: film `10.6%` BURNT on `07307998cb` / rough `[221.6, 149.7, 119.9]` (`12.0%` BURNT on `07307998cb`) or `[217.2, 140.9, 109.4]` (`0.0%` burnt on `38ed4dcb91`) -> **`0.0` delta** from `bsDonnieLScale`.
  - `donnie_fh_upper [1058, 224, 1104, 240]`: film `4.8%` burnt on `07307998cb` / rough `[232.0, 161.1, 128.7]` (`5.6%` BURNT on `07307998cb`) or `[226.8, 151.7, 117.7]` (`0.0%` burnt on `38ed4dcb91`) -> **`0.0` delta** from `bsDonnieLScale`.
