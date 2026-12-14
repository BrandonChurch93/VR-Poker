# B7835 Item 2 (NOT TYPED, on paper): Vince's Right Hand — Place Gate, Rows of Record, `V1_BOXES` Comparison, and `211.1` Verification

Date: 2026-12-14 (~12:53 PM MST)
Order: B7835 Item 2 ("NOT TYPED, on paper: Vince's right hand. By your paper 12 a trim for both hands is the wrong tool. Write the least change in words: a gate by place, like Donnie's; which rows of record would move; V1's boxes for both hands beside today's. And read again the red 211.1 of paper 12: your mail gives it for both of Vince's hands. Say which hand, which box, which still.")
Branch: `agent/world-light-b7768-neck` (pushed via GitHub Contents API; NOT TYPED)

---

## 1. Pre-Read Forecast and Outcome

- **Forecast 1**: On `/dev/shm/b7811_film_out/v1_film_base.png` (`07307998cb`), both `vince_R_hand` `[312,518,355,545]` and `vince_L_hand` `[350,410,410,445]` genuinely round to `211.1` R (`0.0%` burnt), while on rough `v1_rough_base.png` they differ (`210.2` vs `213.3`).
  - Outcome: **STOOD** (`MEASURED` to 3 decimals: film `vince_R_hand` = `211.091`, film `vince_L_hand` = `211.057`, a `0.034` R coincidence; rough `vince_R_hand` = `210.202`, rough `vince_L_hand` = `213.333`).

---

## 2. Exact `211.1` Verification & `V1_BOXES` Beside Today (`MEASURED`, base `07307998cb`)

| Hand & Box (`[x0,y0,x1,y1]`) | `V1_BOXES` (`tests/world.body.skin.test.ts:14-15`) | Film `v1_film_base.png` (`07307998cb`, burnt) | Rough `v1_rough_base.png` (`07307998cb`, burnt) | Film vs `V1_BOXES` (`dR/dG/dB`) |
|---|---|---|---|---|
| **`vince_R_hand`** `[312, 518, 355, 545]` | `190.6 / 115.7 / 92.1` | **`211.091` (`211.1`) / `130.198` / `101.870`** (`0.0%`) | `210.202 / 138.254 / 111.550` (`0.0%`) | **`+20.5 / +14.5 / +9.8`** (**RED** `> 10`) |
| **`vince_L_hand`** `[350, 410, 410, 445]` | `217.2 / 139.0 / 107.4` | **`211.057` (`211.1`) / `130.821` / `106.274`** (`0.0%`) | `213.333 / 138.331 / 113.145` (`0.0%`) | `-6.1 / -8.2 / -1.1` (GREEN `<= 10`) |

---

## 3. Least Change in Words (A Gate by Place, Like Donnie's — NOT TYPED)

- In `src/world/lights.ts` inside `world.lights:menBodySkinLight` (`lines 1648–1690`), for `entry.man === "vince"` only, add a world-Z place gate mirroring Donnie's `vBodySkinWorldPos.z` gate (`line 1649`):
  - Define `bsVinceR = smoothstep(0.04, 0.24, vBodySkinWorldPos.z) * bsNearFelt * bsSkinMask` (selects Vince's viewer-near right hand at `z > 0.04..0.24` while evaluating to `0.0` on his viewer-far left hand at `z < 0.04` and on his head/neck above `y = 1.02`).
  - Multiply both `reflectedLight.directDiffuse` and `reflectedLight.indirectDiffuse` by `mix(1.0, 0.78, bsVinceR)`.
  - By exact inverse-ACES sum (`PAPER_b7831_item2_iv_18`, `8ebc581d08`), this moves film `vince_R_hand` from `211.1/130.2/101.9` to **`196.3/112.8/86.0`** (`max |d| = 6.1 <= 10` vs `V1_BOXES`, `0.0%` burnt) while shifting `vince_L_hand` by **`0.0` RGB** (`0.0%` burnt).

---

## 4. Which Rows of Record Would Move (`MEASURED` by code read)

- **B3478 `film-lab-record.json` hash guard** (`tests/world.sal.bodymask.test.ts:82` and `tests/world.hand.skin.seat.test.ts:261`): RED unless `node tools/record-film-lab.mjs` is rebuilt in the same commit; once rebuilt, **0** pixel shift on Sal's hands or player's hands, so both stay **GREEN**.
- **`tests/world.body.skin.test.ts`**: unit/static-RGB only -> stays **GREEN** (does not read live pixels).
- **Proposed live companion `tests/world.body.skin.browser.test.ts` (B7831 Item 2(iii) `ea64553862`)**: `vince_R_hand` row moves from **RED** (`20.5 > 10`) to **GREEN** (`6.1 <= 10`) on film; `vince_L_hand` stays **GREEN** (`8.2 <= 10`).
- **All other `tests/world.*.test.ts` rows** (`world.vince.eyewhite.test.ts`, `world.hand.fan-skin.browser.test.ts`, `world.sal.bodymask.test.ts` `LAB_ROW`/`GRADE_ROW`): **0 px touched** (Vince's head/eyes and player hands are outside `MEN_BODY_SKIN_MATS` / `entry.man === "vince"`).
