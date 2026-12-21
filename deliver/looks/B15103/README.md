# B15103 — left return and one different exchange, seat view

Technical stills from clean J, commit 838a3ca04d0202fe9c2c33f2beed99a8b69bc0de, tree 03f06b9683a903a83240a68d7078e1c93dba0838. Neither a headset capture nor a grade. No game, actor, camera, framing or configuration changes. No retakes.

Both pictures use the stock table.player view. This is the ordinary view from the player's seat toward the row and line, not a view of the floor behind the chair. The right-side table camera would be looking away from the left-hand slip.

| Full frame | Take starts | World tick shown | What to look for |
| --- | ---: | ---: | --- |
| landing.jpg | 2352 | 2354 | Returned red back at the near left rim, left fingers open, four faces still in the right hand. The sleeve overlaps one corner. You:draw. |
| exchange.jpg | 2713 | 2715 | Three faces remain in the right hand: the four of hearts has left it. Sal is still dealing, with the caption “One for the new guy.” Vince:draw. |

The stills alone do not prove the identities or show two unobscured backs. At tick 2715 the left wrist covers the slot 0 area and the replacement back is not clearly visible at its final row position. The actual world records a settled card.33, but its deal stamp still names Sal's “deal the draw” action from 2656 to 2736. The table can substitute a move pose for a simulated position (src/scenes/table/draw.ts:2175–2187). Do not claim the dealer's visual motion has finished based on simulation settlement.

## State and provenance

One separate visual-only controller route, counted as the last left-side attempt. No acceptance test replay. Live night.later, seed 1987, recorded voice lengths, autoplay off. Right fan, left pinch of slot 0, face-down turn and left-down glance, lateral move then rear release at [−0.315, 0.847, 1.171] m. After the return, take slot 1 left and deliberately put that one over the line. Stop at the new card's table arrival rather than play out the betting round. The two marks in visual.log are the starts of four-state excerpts, not the displayed ticks.

For each excerpt the local sampler copied all TAKE_SLICES and sound counts of four consecutive live worlds without altering the simulation. The stock capture API loaded each WorldTake and drew frame 1, at +2 ticks (30 fps, 60 ticks/s). The extra states preserve prior wrists and the following state. This is not the canned preset's input stream. As with the other looks, takes stay out of Git. Original PNG records include the exact take and PNG hashes.

Read at the displayed ticks: 52 distinct IDs and 52 rank/suit pairs each, pot 40, player 190. Card.22, seven of hearts, remains face down in slot 0 at [−0.148, 0.74015, 0.418] m. Card.10, four of hearts, goes from the right fan to discards. Only slot 1 crossed; card.33, ten of diamonds, moved from deck to slot 1 at [−0.074, 0.74015, 0.418] m. See B15100 for the separate continuous accounting test on its own parent.

Focused strict 10813 passed. One visual sampler 69825. One two-still batch 71129; 8.48 s load, 196.08 and 175.10 s draw. Film tier 16 samples, native seatStill 2720×1530. Checked each record, take and PNG hash, no listed stand-ins. JPEGs are ungraded full-frame reductions to 1280×720 with ImageMagick, 4:4:4, quality 95. Their SHA-256:

- landing.jpg: 29d2377d13c4b50ec5b7bf3bfcb9065dc3c91e9edc66d88e73115dbb13f75408
- exchange.jpg: 1ca8292745811d8e75e46154263ed870f2d40b5adb0ef61c63c08cfdb26ae66f
