# The stitch thread's hue and lightness: the read, and bars as words for ONE trial (rulings B5144, B5320 (7))

Read with thread_hue.py (in this folder): in a box that holds the twin stitch rows and cloth alone, the thread is the
3 in 100 px with the highest red less blue, the cloth the box's median. Ours: seed 1987, frame 400 (the left cuff 115 px
wide there, bar (L1)), 2720 x 1530, both tiers, the chain's tip 93ed14fd, 0 changed. thread_hue_print.txt holds the
rows whole. The copy H5's left cuff is not read: its one stitch row lies 10 to 15 px from the skin.

| | hue, deg | saturation | red over green | green over blue | thread's luma over the cloth's | thread's luma | cloth's luma |
|---|---|---|---|---|---|---|---|
| copy H3 | 21 | 0.44 | 1.40 | 1.27 | 1.45 | 126 | 87 |
| copy H4 | 21 | 0.39 | 1.34 | 1.22 | 1.61 | 135 | 84 |
| copy H5, right cuff | 0 | 0.27 | 1.36 | 1.00 | 1.37 | 103 | 75 |
| ours rough left | 5 | 0.29 | 1.36 | 1.03 | 1.73 | 81 | 46 |
| ours rough right | 4 | 0.29 | 1.37 | 1.03 | 1.71 | 84 | 49 |
| ours film left | 2 | 0.29 | 1.38 | 1.01 | 1.90 | 92 | 48 |
| ours film right | 2 | 0.28 | 1.38 | 1.01 | 1.76 | 94 | 53 |

The same with the thread taken as 5 in 100 and as 1.5 in 100 of the box: the copies' thread over cloth 1.23 to 1.47 and
1.50 to 1.70, ours 1.66 to 1.84 and 1.75 to 1.95; hue, saturation and green over blue of ours inside the copies' at
each.

What it says: the hue (2 to 5 degrees against the copies' 0 to 21), the saturation, red over green and green over
blue of ours lie inside the three copies', at H5's end of them (H3 and H4 are more orange: green over blue 1.22 and
1.27, which the bar of tests/hands.cuff-stitch.test.ts, 0.9 to 1.15 on the sheet, does not allow). The thread stands
paler against its own cloth than in any copy: 1.71 to 1.90 against 1.37 to 1.61. In luma alone ours is darker than
the copies' (81 to 94 against 103 to 135), with its cloth (46 to 53 against 75 to 87): the cloth's luma is the light
builder's row, so the bar is said against the cloth.

By a sum, not read: the rough thread before the trial 93ed14fd (#7f656b, luma 107 on the sheet, against #97716f's
120) would have stood near 1.54 over its cloth. That trial brought green over blue from 0.94 to 1.02 and made the
thread lighter.

Bars of the ONE trial (the thread's sheet colour alone, the same hue, darker):

- (T1) the thread's luma over its cloth's at frame 400, both cuffs, both tiers: inside 1.37 to 1.61.
- (T2) holding: hue inside 0 to 21 degrees, saturation 0.27 to 0.44, red over green 1.34 to 1.40, green over blue 1.00
  to 1.27.
- (T3) tests/hands.cuff-stitch.test.ts green, untouched (red over green 1.2 to 1.5, green over blue 0.9 to 1.15).
- (T4) only the thread's texels change: on the colour sheet no texel outside the cuff rows' place; the bend and
  roughness sheets 0 texels; no point of a mesh; the room past the far row as it stands.
- (T5) the null byte for byte; tsc 0; the hands' group with nothing red beyond the rows red by name; the four alone.
- (T6) then its sheet by lot through the clerk, the key to the lead alone.

The pick, by a sum before any build (the thread's px taken as going with the sheet's own value): rough #97716f times
1.49 / 1.72 = #836260; film #ad7b79 times 1.49 / 1.83 = #8d6462. 1.49 is the middle of the bar.
