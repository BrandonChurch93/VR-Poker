# B7850 Item 4 Film Retry Result & Three Guards of B7835 1(e) (`v1_film_knees.png` vs `v1_film_base.png`)

Date: 2026-12-14 (~1:44 PM MST)
Order: B7850 Item 4 / B7840 Item 4 ("the same two stills, boxes, bound and floors, forecast first... If the retry comes home: the film pair is added to the sheet (film above, rough below) and the three guards of 1 (e) are summed.")
Pre-start forecast commit: `3b369fbbc2` (`PAPER_b7850_item4_film_forecast.md`, pushed before start)
Base commit: `07307998cb` (`src/world/lights.ts` sha256 `c88f4c34d0bfc055`)
Knees commit: `38ed4dcb91` (`src/world/lights.ts` sha256 `50fe7a5e8a72b07b`)
Combined sheet: `scratch/world_light_b7675/b7850_film_and_rough_knees_sheet.jpg` (554,245 bytes, sha256 `49edf310f544bd12`, "a reading, not a change")

---

## 1. Run Telemetry & Bit-Check (`MEASURED`)

- **Outcome**: CAME HOME (`exit 0`, `cut_reason: null`, ONE try, no retry).
- **Wall time**: **`182.33 s`** against `240 s` bound (`v1_film_knees`: `91.75 s`, `tick=4416`, `1,607,968` bytes, sha256 `ecdb6114383da2fe`; `v1_film_base`: `84.75 s`, `tick=4416`, `1,609,618` bytes, sha256 `79a04c1c56305f06`).
- **Memory & Disk**: `memBefore = 6,912 MB`, **`memLeast = 4,142 MB`** (`+1,142 MB` above `3,000 MB` floor, peak draw `2,770 MB`), `memAfter = 6,923 MB`; `rootBefore = 1,431 MB`, **`rootLeast = 1,409 MB`** (`+409 MB` above `1,000 MB` floor), `rootAfter = 1,415 MB`; `shmLeast = 3,713 MB`.
- **Base bit-check vs B7811**: `v1_film_base.png` vs `/dev/shm/b7811_film_out/v1_film_base.png` -> **`0` diff px, `max_abs = 0`** (bit-for-bit identical).
- **Full-frame diff (`v1_film_knees` vs `v1_film_base`)**: **`4,864` changed px (`0.528%`, `99.472%` unchanged)**, `max_abs = 53`, `bbox = [541, 185, 1262, 403]`:
  - Vince (`x < 500`): `0` px
  - Sal (`500..800`): `1,312` px, `max_abs = 27`, `bbox = [541, 363, 687, 403]`
  - Donnie (`x >= 800`): `3,552` px, `max_abs = 53`, `bbox = [1042, 185, 1262, 266]` (includes `1,542` px on Donnie's temple/hair/hat-brim band `x = 1131..1262, y = 185..235`, matching rough's `1,483` px in the same band).

---

## 2. Film Box Readings (`MEASURED`, Burnt = `max(R,G,B) == 255`, `> 5.0%` = `BURNT`)

| Box | Coords | Burnt (base -> knees) | r>=240 (base -> knees) | Mean burnt-in (base -> knees) | Delta burnt-in | Delta burnt-out | Touched px |
|---|---|---|---|---|---|---|---|
| `sal_R_hand_burnt` | `[548, 378, 595, 395]` | `24.0% BURNT -> 0.0%` | `68.2% -> 64.8%` | `[235.3, 153.5, 122.0] -> [231.6, 145.3, 113.1]` | `[-3.7, -8.2, -8.9]` | `[+2.6, +1.3, +1.4]` | `631` |
| `sal_R_hand` | `[556, 368, 594, 384]` | `1.5% -> 0.0%` | `37.0% -> 30.4%` | `[195.7, 122.3, 99.8] -> [194.1, 119.5, 96.9]` | `[-1.6, -2.8, -2.9]` | `[-0.7, -1.9, -2.1]` | `367` |
| `sal_L_hand_2i` | `[695, 355, 740, 375]` | `0.0% -> 0.0%` | `0.0% -> 0.0%` | `[199.2, 118.1, 107.5] -> [199.2, 118.1, 107.5]` | `[0.0, 0.0, 0.0]` | `[0.0, 0.0, 0.0]` | `0` |
| `sal_L_hand` | `[734, 392, 760, 408]` | `0.0% -> 0.0%` | `0.0% -> 0.0%` | `[102.2, 32.6, 43.1] -> [102.2, 32.6, 43.1]` | `[0.0, 0.0, 0.0]` | `[0.0, 0.0, 0.0]` | `0` |
| `sal_face_broad` | `[590, 175, 690, 290]` | `0.0% -> 0.0%` | `3.9% -> 3.9%` | `[187.0, 120.3, 89.1] -> [187.0, 120.3, 89.1]` | `[0.0, 0.0, 0.0]` | `[0.0, 0.0, 0.0]` | `0` |
| `brow_bridge` | `[1040, 220, 1130, 238]` | `5.3% BURNT -> 0.0%` | `28.0% -> 14.2%` | `[210.5, 144.3, 113.3] -> [207.2, 138.3, 106.3]` | `[-3.3, -6.0, -7.0]` | `[-0.9, -2.7, -3.4]` | `875` |
| `cheek_nose` | `[1040, 238, 1130, 265]` | `7.6% BURNT -> 0.0%` | `15.9% -> 11.4%` | `[204.5, 123.2, 95.7] -> [202.4, 119.0, 90.7]` | `[-2.1, -4.3, -5.0]` | `[+2.1, +2.3, +1.8]` | `886` |
| `tight_cluster` | `[1044, 221, 1129, 251]` | `10.6% BURNT -> 0.0%` | `30.5% -> 19.4%` | `[219.8, 146.2, 116.0] -> [216.0, 138.9, 107.3]` | `[-3.7, -7.3, -8.7]` | `[+0.4, -0.6, -1.2]` | `1,493` |
| `left_subpatch` | `[1044, 221, 1085, 265]` | `13.2% BURNT -> 0.0%` | `30.5% -> 20.9%` | `[205.1, 137.1, 109.3] -> [201.4, 129.5, 100.2]` | `[-3.7, -7.6, -9.1]` | `[+3.9, +2.5, +1.6]` | `940` |
| `donnie_fh_upper` | `[1058, 224, 1104, 240]` | `4.8% -> 0.0%` | `27.9% -> 13.3%` | `[226.2, 152.2, 119.2] -> [222.7, 146.0, 112.0]` | `[-3.5, -6.2, -7.2]` | `[-2.1, -3.7, -4.3]` | `511` |
| `forehead_upper` | `[1040, 195, 1130, 220]` | `0.0% -> 0.0%` | `0.8% -> 0.0%` | `[166.5, 103.7, 77.4] -> [166.4, 103.5, 77.2]` | `[-0.2, -0.2, -0.2]` | `[-0.2, -0.2, -0.2]` | `212` |
| `donnie_chin` | `[1060, 290, 1085, 308]` | `0.0% -> 0.0%` | `0.0% -> 0.0%` | `[231.5, 168.3, 133.1] -> [231.5, 168.3, 133.1]` | `[0.0, 0.0, 0.0]` | `[0.0, 0.0, 0.0]` | `0` |
| `donnie_jaw` | `[1115, 285, 1155, 305]` | `0.0% -> 0.0%` | `0.0% -> 0.0%` | `[172.8, 109.4, 78.2] -> [172.8, 109.4, 78.2]` | `[0.0, 0.0, 0.0]` | `[0.0, 0.0, 0.0]` | `0` |
| `donnie_neck` | `[1090, 315, 1126, 328]` | `0.0% -> 0.0%` | `0.0% -> 0.0%` | `[175.3, 114.9, 85.5] -> [175.3, 114.9, 85.5]` | `[0.0, 0.0, 0.0]` | `[0.0, 0.0, 0.0]` | `0` |
| `donnie_throat` | `[1095, 321, 1111, 336]` | `0.0% -> 0.0%` | `0.0% -> 0.0%` | `[221.3, 158.4, 124.8] -> [221.3, 158.4, 124.8]` | `[0.0, 0.0, 0.0]` | `[0.0, 0.0, 0.0]` | `0` |
| `donnie_R_hand` | `[820, 430, 895, 480]` | `0.7% -> 0.7%` | `1.1% -> 1.1%` | `[118.1, 78.6, 57.2] -> [118.1, 78.6, 57.2]` | `[0.0, 0.0, 0.0]` | `[0.0, 0.0, 0.0]` | `0` |
| `donnie_L_hand` | `[895, 465, 970, 520]` | `0.0% -> 0.0%` | `2.0% -> 2.0%` | `[177.9, 104.1, 73.2] -> [177.9, 104.1, 73.2]` | `[0.0, 0.0, 0.0]` | `[0.0, 0.0, 0.0]` | `0` |
| `vince_R_hand` | `[312, 518, 375, 545]` | `0.0% -> 0.0%` | `0.0% -> 0.0%` | `[193.3, 132.6, 100.4] -> [193.3, 132.6, 100.4]` | `[0.0, 0.0, 0.0]` | `[0.0, 0.0, 0.0]` | `0` |
| `vince_L_hand` | `[415, 420, 445, 444]` | `0.0% -> 0.0%` | `0.0% -> 0.0%` | `[105.5, 62.7, 43.0] -> [105.5, 62.7, 43.0]` | `[0.0, 0.0, 0.0]` | `[0.0, 0.0, 0.0]` | `0` |

---

## 3. Forecast Scorecard (`FF1`–`FF11`)

- **ALL 11 FORECASTS STOOD (`11/11`)**:
  - `FF1` (`sal_R_hand_burnt` `24.0% -> 0.0%`, `d=[-3.7, -8.2, -8.9]`): **STOOD**.
  - `FF2` (`sal_R_hand` `1.5% -> 0.0%`, `d=[-1.6, -2.8, -2.9]`): **STOOD**.
  - `FF3` (`sal_L_hand_2i`, `sal_L_hand`, `sal_face_broad` `0` px touched): **STOOD**.
  - `FF4` (`brow_bridge` `5.3% -> 0.0%`): **STOOD**.
  - `FF5` (`cheek_nose` `7.6% -> 0.0%`): **STOOD**.
  - `FF6` (`tight_cluster` `10.6% -> 0.0%`): **STOOD**.
  - `FF7` (`left_subpatch` `13.2% -> 0.0%`): **STOOD**.
  - `FF8` (`donnie_fh_upper` `4.8% -> 0.0%`): **STOOD**.
  - `FF9` (`forehead_upper` `d=[-0.2,-0.2,-0.2]`, `donnie_chin`/`donnie_jaw`/`donnie_neck`/`donnie_throat` `0` px): **STOOD**.
  - `FF10` (`donnie_R_hand`, `donnie_L_hand`, `vince_R_hand`, `vince_L_hand` `0` px): **STOOD**.
  - `FF11` (telemetry `182.33 s <= 240 s`, `memLeast = 4,142 MB >= 3,700 MB`, `rootLeast = 1,409 MB >= 1,380 MB`): **STOOD**.

---

## 4. Three Guards of B7835 1(e) Summed Across Film and Rough (`MEASURED`)

1. **Guard 1 — Eye whites**:
   - `sal_eyes_box [615, 210, 670, 232]`: `0` px touched on both film and rough.
   - `vince_eyes_box [210, 220, 285, 245]`: `0` px touched on both film (`54` sclera px) and rough (`47` sclera px).
   - `donnie_L_eye_box [1052, 232, 1074, 244]` and `donnie_R_eye_box [1096, 234, 1118, 246]`: neutral sclera px (`R - B < 45` and `G > 100`) = `0` touched on both film and rough; surrounding brow/lid skin px (`donnie_painted`) inside the rectangular eye boxes are damped as part of the mid-face band (`L_eye_box` `249/264` film, `248/264` rough; `R_eye_box` `177/264` film, `168/264` rough).
2. **Guard 2 — Forehead `r >= 240` ratio (film & rough)**:
   - `forehead_upper [1040, 195, 1130, 220]`: film `0.8% -> 0.0%` (`0.0%` burnt), rough `0.3% -> 0.1%` (`0.0%` burnt).
   - `donnie_fh_upper [1058, 224, 1104, 240]`: film `27.9% -> 13.3%` (`4.8% -> 0.0%` burnt), rough `53.9% -> 24.2%` (`5.6% -> 0.0%` burnt).
   - `brow_bridge [1040, 220, 1130, 238]`: film `28.0% -> 14.2%` (`5.3% -> 0.0%` burnt), rough `38.7% -> 19.5%` (`6.0% -> 0.0%` burnt).
   - `tight_cluster [1044, 221, 1129, 251]`: film `30.5% -> 19.4%` (`10.6% -> 0.0%` burnt), rough `40.1% -> 24.0%` (`12.0% -> 0.0%` burnt).
   - `sal_R_hand_burnt [548, 378, 595, 395]`: film `68.2% -> 64.8%` (`24.0% -> 0.0%` burnt), rough `77.8% -> 76.7%` (`24.4% -> 0.0%` burnt).
3. **Guard 3 — Untouched boxes & full-frame unchanged share**:
   - Full frame unchanged: film **`99.472%`** (`4,864` changed px), rough **`99.508%`** (`4,530` changed px).
   - `0` px touched on both film and rough for `sal_L_hand_2i`, `sal_L_hand`, `sal_face_broad`, `donnie_chin`, `donnie_jaw`, `donnie_neck`, `donnie_throat`, `donnie_R_hand`, `donnie_L_hand`, `vince_R_hand`, `vince_L_hand`, and all of Vince (`x < 500`).

---

## 5. Standing Verification (`MEASURED`)

- Nothing named, offered, laid, or joined; no bar MET by a reading; no test of record changed; headset UNKNOWN (an emulator is not a headset).
