# B5915 (2) — Sal Cigar Jaw-Only Form (`extraJawYM: -0.0050`, `seatOffsetM: 0`) Bars & Tally Rule

- **Parent**: `768131a5f68886e6427e9ad87a3af66c9ebfec28` (`agent/whole-game-upper-unread-2` at `42fc04de`).
- **Candidate (scratch alone, named to no one)**: jaw-only form over `768131a5f` (`extraJawYM: -0.0050` in `OWN_POSE.Sal`, `seatOffsetM` absent / `[0, 0, 0]`).
- **Pre-sheet code & pixel bars (all must be MET before sending sheet; stop and mail on any new red)**:
  - **Bar B5915-G1 (Rest identity)**: `0 px` differ (`>=1 / >=8 / >=24`) between parent `768131a5f` and jaw-only on all four rest rows (`{film, rough} x {close, seat70}`), since Sal's neutral preset (`pipeline/blender/sal/sal.json`) has `jawOpen = 0`.
  - **Bar B5915-G2 (No new red)**: `npx tsc --noEmit` exits 0; all cigar/faces unit tests (`tests/faces.sal-cigar-b5539-ease.test.ts`, `tests/faces.sal-cigar-mouth-hold.test.ts`, `tests/scene.sal.head-seat.test.ts`, and `tests/faces*.test.ts` unit suite) and `tests/faces.sal-laugh-cigar-lip-gap.browser.test.ts` have **0 new failures** relative to parent `768131a5f`.
- **Blind-sheet layout & tally rule (exact B5874 (3) rule unchanged)**:
  - 14 rows (`Copy | A | B`, native `640 x 640` px per cell): 12 unique comparison rows (`{film, rough} x {rest, smile, laugh} x {close, seat70}`) + 1 same-picture-twice control row + 1 sides-changed repeat of an earlier row, assigned to A/B by lot (`random.Random(5915)`).
  - Left column (`Copy`): approved face crop from `VR Poker - R4 F1 - 2400x1792.png` (`CROP_REST = [152, 0, 1048, 896]` for `rest` and `smile`, `CROP_LAUGH = [1352, 0, 2248, 896]` for `laugh`, resized `896 x 896 -> 640 x 640` with Pillow `LANCZOS`).
  - **Bar B5874-C1 (Controls)**: Both blind readers must find BOTH controls (`same_twice` row and `swapped_pair` row).
  - **Bar B5874-C2 (Road or level >= 18/24)**: Across the 12 unique comparison rows (`24` reader-rows across 2 readers), the jaw-only road is called nearer the approved copy or level on at least `18 / 24` reader-rows (`>= 3/4`).
  - **Bar B5874-C3 (Parent nearer < road nearer)**: Across those same `24` reader-rows, the parent is called nearer on strictly fewer reader-rows than the road (`parent_nearer < road_nearer`).
  - **Verdict**: Carried ONLY if B5874-C1, B5874-C2, and B5874-C3 are ALL MET; else **NOT MET** by name. Stays on scratch, not placed, until two readers answer and `/root` rules.
