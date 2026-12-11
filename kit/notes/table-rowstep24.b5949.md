# The 24 mm row (B5949 (4)): three lines

Dec 10, 2026. The trial is 4f040de26d3f853b2f7fd180b39d4778c7e62c0d, closed NOT MET by name, on scratch.
Headset: UNKNOWN.

1. What it measures: tests/table.rowstep.test.ts (84 lines, on 4f040de2) has 5 rows. One reads the
   player's row as numbers: middle (0, 418) mm, 24 mm from card to card along x, not turned. Four read
   night.first on seeds 2, 3, 5 and 8 at the first tick the player's five dealt cards are at rest: each
   is at its row place, an overlapping card lies one card's thickness higher, none is on or through a
   standing thing, and the row is 159.5 mm wide (4 x 24 mm and one card) and all on the felt.
2. Where the 24 mm comes from: src/scenes/table/layout.ts line 385 on 4f040de2,
   `You: { at: [0, 0.418], step: [0.024, 0], yaw: 0, inT: true }`; the test's own `STEP_M = 0.024`,
   line 22. On the tip the same line is 382, `step: [CARD_STEP, 0]`, CARD_STEP = 0.074 at line 180. The
   number is by sums: the widest step that read 0 cards under a resting hand and 0 card-ticks through
   one on seeds 2, 3, 5 and 8 (form G, stills/table_builder_twenty/b5867.print.txt, commit 561ddbaf).
   It is from no picture.
3. What it reads on the tip 3d532969 (MEASURED, the file run there as a probe, 1:20 to 1:21 PM MT):
   5 of 5 red. The step reads [0.074, 0] against [0.024, 0]; on each of the four seeds the row is
   359.5 mm wide against 159.5 mm, 200 mm more.
