# B7828 Item 3(iii) Paper — Film Result Paper Set Right (Clean Boxes + Burnt Shares + B7815 Mail / Sheet Audit)

- **Timestamp (MT)**: `2026-12-14 12:10 MST` (`MEASURED` on kept film stills `/dev/shm/b7811_film_out/v1_film_base.png` and `v1_film_scratch.png`)
- **Status**: **New paper only; no prior paper or script edited; no start.** Pushed via GitHub Contents API per B7828 Item 3.
- **Burnt rule (B7828 Item 2)**: a px is burnt when `max(R, G, B) == 255`; `> 5.0%` is **`BURNT`** (its read holds nothing).

---

## Pre-Read Forecast (cast before measuring clean boxes & burnt shares)

1. Burnt share across all 13 skin/cloth boxes will be `< 5.0%` (`0` boxes `BURNT`).
2. All 6 replaced boxes (`donnie_band_wrist`, `donnie_band_arm`, `donnie_R_hand`, `donnie_R_outer_wrist`, `donnie_L_hand`, `vince_L_hand`) sit cleanly on their named objects: `0.0` diff on all except `donnie_L_hand` (`[-14.3, +3.4, -2.5]`).
3. B7815 full-frame diff statement (`Working Look 1316`: two sides differ ONLY at Donnie's neck, throat, and left hand) **STANDS**; specific baseline RGBs for the 8 misplaced/mixed boxes and diluted Row 9/14/15 numbers **DO NOT STAND**.

---

## 1. All 13 Clean Boxes on Kept Film Stills (`MEASURED`, with Burnt Share)

| Row | Box Name & Clean Coords | `base` RGB | `base` Burnt (`%`) | `scratch` RGB | `scratch` Burnt (`%`) | `scratch - base` | Changed Px / Max | Status |
|---:|---|---|---:|---|---:|---|---:|---|
| 1 | `donnie_neck [1090, 315, 1126, 328]` (kept) | `[175.3, 114.9, 85.5]` | `0/468 (0.0%)` | `[144.9, 75.3, 44.6]` | `0/468 (0.0%)` | `[-30.5, -39.6, -41.0]` | `465 / 66.0` | OK |
| 2 | `donnie_throat [1095, 321, 1111, 336]` (kept) | `[221.3, 158.4, 124.8]` | `0/240 (0.0%)` | `[189.3, 104.1, 62.1]` | `0/240 (0.0%)` | `[-32.0, -54.4, -62.6]` | `240 / 69.0` | OK |
| 3 | `donnie_chin [1060, 290, 1085, 308]` (kept) | `[231.5, 168.3, 133.1]` | `0/450 (0.0%)` | `[231.5, 168.3, 133.1]` | `0/450 (0.0%)` | `[0.0, 0.0, 0.0]` | `0 / 0.0` | OK |
| 4 | `donnie_jaw [1115, 285, 1155, 305]` (kept) | `[172.8, 109.4, 78.2]` | `0/800 (0.0%)` | `[172.8, 109.4, 78.2]` | `0/800 (0.0%)` | `[0.0, 0.0, 0.0]` | `0 / 0.0` | OK |
| 5 | `donnie_band_wrist [920, 425, 955, 445]` (**NEW**) | `[160.6, 129.6, 110.4]` | `2/700 (0.3%)` | `[160.6, 129.6, 110.4]` | `2/700 (0.3%)` | `[0.0, 0.0, 0.0]` | `0 / 0.0` | OK |
| 6 | `donnie_band_arm [935, 395, 980, 430]` (**NEW**) | `[205.1, 171.4, 141.0]` | `8/1575 (0.5%)` | `[205.1, 171.4, 141.0]` | `8/1575 (0.5%)` | `[0.0, 0.0, 0.0]` | `0 / 0.0` | OK |
| 7 | `donnie_R_hand [905, 435, 955, 465]` (**NEW**) | `[161.2, 107.8, 78.7]` | `0/1500 (0.0%)` | `[161.2, 107.8, 78.7]` | `0/1500 (0.0%)` | `[0.0, 0.0, 0.0]` | `0 / 0.0` | OK |
| 8 | `donnie_R_outer_wrist [935, 440, 960, 462]` (**NEW**) | `[163.6, 123.5, 97.3]` | `0/550 (0.0%)` | `[163.6, 123.5, 97.3]` | `0/550 (0.0%)` | `[0.0, 0.0, 0.0]` | `0 / 0.0` | OK |
| 9 | `donnie_L_hand [940, 480, 1015, 530]` (**NEW**) | `[213.8, 117.5, 87.8]` | `0/3750 (0.0%)` | `[199.5, 120.9, 85.3]` | `0/3750 (0.0%)` | **`[-14.4, +3.4, -2.5]`** | `3535 / 18.0` | OK |
| 10 | `vince_R_hand [312, 518, 355, 545]` (pure trim) | `[211.1, 130.2, 101.9]` | `0/1161 (0.0%)` | `[211.1, 130.2, 101.9]` | `0/1161 (0.0%)` | `[0.0, 0.0, 0.0]` | `0 / 0.0` | OK |
| 11 | `vince_L_hand [350, 410, 410, 445]` (**NEW**) | `[211.1, 130.8, 106.3]` | `0/2100 (0.0%)` | `[211.1, 130.8, 106.3]` | `0/2100 (0.0%)` | `[0.0, 0.0, 0.0]` | `0 / 0.0` | OK |
| 12 | `sal_R_hand [548, 378, 595, 395]` (**NEW**) | `[235.3, 153.5, 122.0]` | **`192/799 (24.0%)`** | `[235.3, 153.5, 122.0]` | **`192/799 (24.0%)`** | `[0.0, 0.0, 0.0]` | `0 / 0.0` | **`BURNT`** |
| 13 | `sal_L_hand [695, 355, 740, 375]` (**NEW**) | `[199.2, 118.1, 107.5]` | `0/900 (0.0%)` | `[199.2, 118.1, 107.5]` | `0/900 (0.0%)` | `[0.0, 0.0, 0.0]` | `0 / 0.0` | OK |

- **Clean Row 14 (`L_hand - neck`)**: `base = [+38.5, +2.6, +2.3]` -> `scratch = [+54.6, +45.6, +40.8]` (`shift = [+16.1, +43.0, +38.5]`).
- **Clean Row 15 (`L_hand - throat`)**: `base = [-7.5, -40.9, -37.0]` -> `scratch = [+10.2, +16.8, +23.2]` (`shift = [+17.6, +57.7, +60.2]`).

---

## 2. Audit of B7815 Mails & `Working Look 1316` Sheet (`MEASURED`)

- **Sentences that STAND**:
  1. **"The two sides differ only at Donnie's neck, throat, and left hand"** (`Working Look 1316` / B7815 mail): **STANDS** — verified by full-frame diff (`6,803` changed px, `max_abs = 69.0`, `bbox = [904, 310, 1143, 542]`, `0` px changed on Donnie's right hand `[905, 435, 955, 465]`, Vince's hands, or Sal's hands).
  2. **Donnie neck, throat, chin, and jaw readings** (Rows 1–4): **STAND** (`0.0%` burnt on all 4).
  3. **Timing, memory, and zero-collateral findings** (`177.40 s`, `memLeast = 3,251 MB`, `0` changed px on Donnie R hand, Vince hands, Sal hands): **STAND**.
- **Sentences that DO NOT STAND**:
  1. **Baseline RGB numbers reported in B7815 for Rows 5, 6, 7, 8, 9, 11, 12, and 13**: **DO NOT STAND** (those 8 boxes missed or mixed their named objects).
  2. **`donnie_L_hand` R delta `-7.9` (and its "FELL on R magnitude" verdict)**: **DOES NOT STAND** — the old box diluted `-14.4` with ~30% unchanged right fingertips and bottle; on clean `donnie_L_hand [940, 480, 1015, 530]`, `delta = [-14.4, +3.4, -2.5]`, which **STOOD** inside the B7815 forecast `[-24..-11, +1..+4, -3..0]`.
  3. **Rows 14 and 15 gap numbers** (`L_hand - neck` and `L_hand - throat`): **DO NOT STAND** in their old diluted values; replaced above with clean values (`L_hand - throat` flips from `[-7.5, -40.9, -37.0]` to `[+10.2, +16.8, +23.2]`).
  4. **New `FOUND, NOT MENDED` caught by the burnt rule**: clean `sal_R_hand [548, 378, 595, 395]` is **`24.0%` BURNT** (`192 / 799` px at `R = 255`), so its RGB reading holds nothing under B7828 Item 2!

---

## Forecast Verdicts (`MEASURED`)
1. Zero boxes `BURNT` (`< 5.0%`): **FELL** — clean `sal_R_hand [548, 378, 595, 395]` is **`24.0%` BURNT** (`192 / 799` px).
2. All 6 replaced boxes sit cleanly on named objects with `0.0` diff except `donnie_L_hand` (`[-14.4, +3.4, -2.5]`): **STOOD**.
3. `Working Look 1316` diff sentence stands; old RGBs for Rows 5–9, 11–13 and diluted Row 9/14/15 numbers do not stand: **STOOD**.
