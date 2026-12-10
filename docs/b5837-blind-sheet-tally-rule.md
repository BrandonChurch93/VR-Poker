# B5837 — Blind Sheet Words & Tally Rule (Pushed Before Sheet Draw)

## Purpose & Framing
- Two-reader blind comparison of `2beed369` (`scratch/head_try2_depth_six-b5817-lip-hold`) against the head as placed (`ae31794f1`), tested as the **tooth cut's mend** (`36` -> `0` film and `10` -> `0` rough cigar points inside the upper-tooth 3D AABB at `F1.03 f124`, plus `4` orphan bufferViews stripped from `sal-head.rough.glb`, `-56,028 B`).
- **Gap row status**: NOT MET by name on both `ae31794f1` and `2beed369` (film close `11 px` vs `10 px`, film seat `5 px` vs `5 px`; rough close `7 px` vs `14 px`, rough seat `4 px` vs `5 px`). `2beed369` does not go out as a narrowing of the gap.

## Sheet Layout (14 Rows, 3 Columns: Left Ref + Cell A + Cell B)
- **Left column**: a copy of `VR Poker - R4 F1 - 2400x1792.png` (top-right laughing/smiling face on laugh, smile, and spoken rows; top-left rest face on rest rows), labeled `Ref`.
- **Right two columns (`A` and `B`)**: `2beed369` and `ae31794f1` assigned to `A` or `B` by lot per row (key held privately under `/dev/shm`, sent to `/root` alone, never pushed and never sent to `/root/sheet_clerk`).
- **Rows** (each rendered at `480x360`, `preset=night.first`, `seed=1988`, `dart=0`, on both `film` and `rough` tiers):
  1. `laugh_close` (`F1.03` frame `124`, close `fov=14.0, yOff=-0.025` — also the tooth-cut frame) — film and rough (2 rows)
  2. `laugh_seat` (`F1.03` frame `124`, seat `fov=38.0, yOff=0.000`) — film and rough (2 rows)
  3. `smile_close` (`F1.03` frame `0`, `SMILE_SHAPES`, close `fov=14.0, yOff=-0.025`) — film and rough (2 rows)
  4. `smile_seat` (`F1.03` frame `0`, `SMILE_SHAPES`, seat `fov=38.0, yOff=0.000`) — film and rough (2 rows)
  5. `spoken_close` (`A1.10` frame `49`, close `fov=14.0, yOff=-0.025`) — film and rough (2 rows)
  6. `rest_close` (`F1.03` frame `0`, `REST_SHAPES`, close `fov=14.0, yOff=-0.025`) — film and rough (2 rows)
  7. **Doubled row (`dup_cell`)**: one row showing the exact same picture in both Cell A and Cell B (1 row)
  8. **Side-swapped row (`swapped_pair`)**: one comparison row repeated with Cell A and Cell B swapped (1 row)
- Row order is randomized by lot. Zero key, lot, hash, or tier/build identifiers appear in the sheet image, filename, path, commit message, or mail to `/root/sheet_clerk`.

## Reader Question
- For each row, each blind reader states which cell (`A` or `B`) reads **more broken at the mouth**, or **neither**.

## Tally Rule (Set Before Draw)
1. **Control-row validity**: Any reader who splits the doubled row (names `A` or `B` instead of `neither`) or does not turn with the side-swapped row (fails to reverse their `A`/`B` call on the swapped pair, or calls `neither` on one and `A`/`B` on the other) is **set aside**, and that disqualification is reported explicitly.
2. **Carry bar (valid readers)**: `2beed369` is eligible to be carried ONLY if BOTH hold:
   - **Smile rows (`smile_close`, `smile_seat`, film and rough)**: **no** valid reader names `2beed369` the more broken cell on any smile row.
   - **Laugh and spoken rows (`laugh_close`, `laugh_seat`, `spoken_close`, film and rough)**: `2beed369` is named the more broken cell **fewer times** than the head as placed (`ae31794f1`).
3. **Failure & authority**: If the rule is not met, `2beed369` closes and the head as placed (`ae31794f1`) stands. `2beed369` is neither carried nor placed before the lead's word on the tally.
