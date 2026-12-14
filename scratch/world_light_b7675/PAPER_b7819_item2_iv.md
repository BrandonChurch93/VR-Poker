# B7819 Item 2(iv) Paper — `FOUND, NOT MENDED`: Misplaced `sal_L_hand` Box (and Mixed `sal_R_hand` Box) in `PAPER_b7815_film_result.md`

- **Timestamp (MT)**: `2026-12-14 11:48 MST` (`MEASURED` from kept film stills `/dev/shm/b7811_film_out/v1_film_base.png` and `v1_film_scratch.png`)
- **Status**: **`FOUND, NOT MENDED`** — paper only; no script or prior paper edited; no start. Pushed via GitHub Contents API per B7823 Item 3.

---

## Pre-Read Forecast (cast before inspecting `v1_film_base.png` around `[734, 392, 760, 408]`)

1. The anomalous magenta/purple reading on `sal_L_hand [734, 392, 760, 408]` (`[102.2, 32.6, 43.1]`, `G < B`) reported in `PAPER_b7815_film_result.md` Row 13 is caused by non-skin pixels / pink neon spill rather than `sal_clay_skin` `bsGrade` alone.

---

## Findings (`MEASURED`)

1. **Misplaced `sal_L_hand` box (`0%` hand skin)**:
   - Visual inspection of `/dev/shm/b7811_film_out/v1_film_base.png` (`[520, 320, 800, 470]` crop) shows that `[734, 392, 760, 408]` sits **entirely on the neon-lit red/magenta curtain/wall below Sal's raised left arm** (`100.0%` of pixels `B > G`, `min = [77, 26, 39]`, `max = [125, 40, 57]`, `mean = [102.2, 32.6, 43.1]`).
   - **Sal's actual left hand** (raised holding his cards at `hand.before-draw`) lies at **`[695, 355, 740, 375]`** and reads **`[199.2, 118.1, 107.5]`** on both `v1_film_base.png` and `v1_film_scratch.png` (`max_diff = 0.0`).
2. **Mixed `sal_R_hand` box (partial jacket overlap)**:
   - `[556, 368, 594, 384]` (`[195.7, 122.3, 99.8]`) clips Sal's dark jacket above the back of his right hand in its upper-right third.
   - Pure right-hand skin at **`[548, 378, 595, 395]`** reads **`[235.3, 153.5, 122.0]`** on both `v1_film_base.png` and `v1_film_scratch.png` (`max_diff = 0.0`).
3. **Collateral impact on B7815**:
   - Because `max_diff = 0.0` on both actual Sal hand boxes (`[695, 355, 740, 375]` and `[548, 378, 595, 395]`), the zero-collateral finding on Sal's hands in B7815 still holds (`MEASURED`), while the baseline RGB numbers reported in Rows 12 and 13 of `PAPER_b7815_film_result.md` are **NOT** clean Sal-hand skin readings (`FOUND, NOT MENDED`).

---

## Forecast Verdict (`MEASURED`)
1. `sal_L_hand [734, 392, 760, 408]` `G < B` reading caused by non-skin pixels / pink neon spill rather than `sal_clay_skin` `bsGrade` alone: **STOOD** (`100%` neon-lit curtain/wall, `0%` hand skin).
