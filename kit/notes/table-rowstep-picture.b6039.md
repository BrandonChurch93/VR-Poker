# The player's row from card to card: the words for a read of the approved table picture (B6039 (2))

Dec 10, 2026, table_builder_twenty. Paper and one read of a copy. No build, no draw, no test run.
Headset: UNKNOWN.

## Where the 24 mm stands

By the lead's B6039 (2) the 24 mm from card to card is not a bar of the table: it has sums behind it
(seeds 2, 3, 5 and 8: the widest row with 0 cards under a resting hand and 0 card-ticks through one) and
no picture and no ruling. tests/table.rowstep.test.ts on this branch is a print with no bar, not called
MET and not counted red. The trial 4f040de2 stays closed on scratch; nothing more is built.

## The read, in words

The approved table picture is `references/approved/VR Poker - R4 T - 2720x1530.png`. It is never opened
where it lies: it is copied to /tmp and the copy is read. The tool is
`tools/table-scratch/rowstep/read_row_spacing.py` (reads only, writes nothing).

1. Along one line of pixels across the player's five card shapes (y = 1020) each card is a light shape
   with a dark line about it and felt on both sides.
2. The middle of each dark line is the weighted middle of its pixels darker than the felt by more than
   25 of 255. A card's width is from the middle of its left line to the middle of its right line. A
   card's middle is half way between. The spacing is from middle to middle.
3. The same down one card (x = 707) gives its height.
4. Millimetres come from the card's own size in the same picture (60.5 by 87 mm as the table builds it),
   so no camera and no scale of the room comes into it. Both roads are printed: by width and by height.

## What the copy read (MEASURED on the copy, Dec 10, 2026)

```
picture 2720 x 1530, felt level 110 of 255 at (727, 1020)
card middles, px: 707.00, 748.50, 790.00, 831.50, 873.00
middle to middle, px: 41.50, 41.50, 41.50, 41.50; mean 41.500
card widths, line middle to line middle, px: 35.50, 35.06, 35.50, 35.06, 35.50; mean 35.325
between neighbours, line middle to line middle, px: 6.22, 6.22, 6.22, 6.22
nearest pixel to the felt's level between neighbours, of 255: 0, 0, 0, 0
one card's height at x 707, px: 49.78; height over width 1.409 (as built 1.438)
spacing in card widths: 1.1748
spacing by the card's width of 60.5 mm: 71.1 mm (1.7127 mm a pixel)
spacing by the card's height of 87.0 mm: 72.5 mm (1.7477 mm a pixel)
24 mm from card to card would be 0.3967 card widths, 14.0 px, neighbours overlapping 21.3 px
```

- The five middles are the same as the read that stands in src/scenes/table/layout.ts (the place
  `cards.You`, its `read` words: x 707, 749, 790, 832, 873). That read was not mine; this one agrees
  with it to half a pixel.
- In the picture the five cards do not overlap: between each two neighbours there is felt at the felt's
  own level, 6.22 px from line to line.
- The spacing is 1.175 card widths: 71.1 mm by the card's width, 72.5 mm by its height. A second road by
  the light inside of the card alone (a level of 160 of 255, 32.63 px wide) gives 76.9 mm. The row as
  built is 74 mm (CARD_STEP), which lies between those roads.
- The picture's card is 1.409 as high as wide; the table's is 1.438. Which of the two sizes the picture
  holds to is UNKNOWN; it moves the millimetres by 1.4 mm and not the count of card widths.
- 24 mm would be 0.397 card widths, each card 21.3 px over its neighbour. The picture does not show that.

## What a bar from the picture would say (words only; no bar is set here)

"The player's five cards lie from 1.17 to 1.18 card widths apart from middle to middle, in one line, not
turned, and felt is seen between each two neighbours." By the picture the row as built (74 mm, 1.223
card widths of 60.5 mm) is wider than the picture's by 2.9 mm a step by the width's road and 1.5 mm by
the height's; the 24 mm row is narrower by 47.1 mm a step. Neither number is ruled on here.

## NOT READ

- Whether the picture is a true plan at the row (no lean of the view): the five widths differ by 0.44 px
  between odd and even cards and the four spacings not at all; no further read.
- The cards under a resting hand and through a hand on the 74 mm row (bar D8) stay as they were said:
  nothing here cures them.
