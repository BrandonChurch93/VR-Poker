# B5874 (3) — Sal Cigar Road 1 (`cacabca40`) Blind-Sheet Tally Rule

- **Candidate**: `cacabca403719f51eb153315ce491608cccd1c74` (Road 1: `seatOffsetM: [-0.0025, 0, -0.0050]`, `extraJawYM: -0.0050`) on `scratch/faces-b5683-cigar-seat` (stays on scratch, not placed, until read and ruled).
- **Parent**: `768131a5f68886e6427e9ad87a3af66c9ebfec28` (landed on `agent/whole-game-upper-unread-2` at `42fc04de`).
- **Sheet layout**: 14 rows, 3 columns (`Copy | A | B`), native `640 x 640` px per cell.
  - Left column (`Copy`): approved face crop from `VR Poker - R4 F1 - 2400x1792.png` (`CROP_REST = [152, 0, 1048, 896]` for `rest` and `smile`, `CROP_LAUGH = [1352, 0, 2248, 896]` for `laugh`, resized `896 x 896 -> 640 x 640` with Pillow `LANCZOS`), matching `pipeline/faces/compose_b5539_sal_cigar_sheet.py`.
  - Middle (`A`) and right (`B`) columns: parent vs Road 1 assigned by lot (`random.Random(5874)`).
  - 12 unique comparison rows: `{film, rough} x {rest, smile, laugh} x {close, seat70}`.
  - 1 same-picture-twice control row (`A` and `B` identical cell).
  - 1 sides-changed control row (repeat of an earlier comparison row with `A` and `B` swapped).
- **Questions**:
  - `Q1: For each row, which side (A, B, or same) matches F1's cigar angle and lip-to-cigar hold better?`
  - `Q2: Note any cigar-lip gap, clipping, or unnatural cigar tilt on A or B at rest, smile, or laugh.`
- **Tally rule (exact bars from B5874 (3))**:
  - **Bar B5874-C1 (Controls)**: Both blind readers must find BOTH controls (call the same-picture-twice row `same` / no difference, and remain consistent when `A` and `B` are swapped on the sides-changed pair).
  - **Bar B5874-C2 (Nearer or level >= 3/4)**: Across the 12 unique comparison rows (`24` reader-rows across 2 readers; also reported across all `26` parent-vs-road reader-rows including the swapped repeat), Road 1 (`cacabca40`) must be called nearer the approved copy or level (`same`) on at least 3 of every 4 reader-rows (`>= 18 / 24`, i.e., `>= 75%`).
  - **Bar B5874-C3 (Parent called nearer fewer times than road)**: Across those same reader-rows, the parent (`768131a5f`) must be called nearer the approved copy on strictly fewer reader-rows than Road 1 (`parent_nearer < road_nearer`).
  - **Verdict**: Road 1 is carried ONLY if B5874-C1, B5874-C2, and B5874-C3 are ALL MET; otherwise **NOT MET** by name.
