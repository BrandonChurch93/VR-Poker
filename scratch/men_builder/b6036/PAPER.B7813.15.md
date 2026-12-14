PAPER.B7813.15 (men_builder, 11:17 AM MT, Dec 14): the eyes and the cards through the look of Vince and Donnie. The line of PAPER.B7813.9 that read "how far apart NOT READ" is now READ BY FILE on de06a74e, with SUMS on the print of PAPER.B7813.4. On paper, NOT TYPED, no start. Part of the look's cards: FOUND, NOT MENDED; whose it is NOT RULED. A read by file calls nothing MET.

GUARD: nothing in B7813 differs from my papers.

## Misses first
- V1 FELL in half: the fan's point is not a number of the man's own table; it is the table helper's holdPointOf(seat). Its other half STOOD: a fixed point, read neither from the table's things nor from his drawn hand.
- FORECAST.B7813.13 named the wrong words (holdUpM) and a second widening, .14, had to follow: two widenings for one read.
- src/scenes/sal/puppet/pose.ts 96-150 was read on the rg's pointing before .13 named it (said in .13).
- The felt's height is taken from the print (a lying card at y 0.740), not from the file: seat.tableHeightM NOT READ. The eyes' own place NOT READ, so no angle is given.

## By file
- src/scenes/sal/puppet/system.ts 174: the look point for "cards" is pointOf("fan") when s.cards is "held", else pointOf("cards").
- src/scenes/sal/puppet/pose.ts 121-124: fan = the table's holdPointOf(seat) with FAN.pivotM taken off its height. 113, 146-147: cards = ROWS[seat].at at the felt plus 0.01.
- src/scenes/table/cards.ts 540: pivotM 0.075. 546-549: holdPointOf = SEATS[seat].at moved MAN_HOLD.fromSeatM along its facing, at the felt plus MAN_HOLD.aboveFeltM.
- src/scenes/table/layout.ts 73-74: SEATS Vince at [-0.859, 0] facing [1, 0]; Donnie at [0.857, 0] facing [-1, 0]. 399: MAN_HOLD fromSeatM 0.36, aboveFeltM 0.2. 384-385: ROWS Vince at [-0.26, -0.11]; Donnie at [0.255, -0.095].

## Sums (python3 on numbers typed from the lines above and from the print)
| | Vince | Donnie |
|---|---|---|
| the fan's point the eyes aim at while "held" | -0.499, 0.865, 0.000 | 0.497, 0.865, 0.000 |
| his row's middle on the felt | -0.260, 0.740, -0.110 | 0.255, 0.740, -0.095 |
| the eyes' point from the row's middle | 291.3 mm | 288.5 mm |
| the eyes' point from his left node, look's counts 16, 32, 48 | 95.7, 97.4, 94.0 mm | 99.7, 104.6, 106.0 mm |
| the helper's hold point (the fan's middle) from that node | 54.2, 51.6, 46.5 mm | 96.3, 75.0, 75.9 mm |

- V2 STOOD: through the look the eyes aim 0.29 m from the cards the table has (in the row, the print's 12 lines).
- V3 STOOD: the eyes' point is within 0.15 m of his left node on counts 16 to 48 (94 to 106 mm). Were the row up in his hand (WAY T or WAY M of PAPER.B7813.7) the eyes and the fan would be within about 0.1 m; as it is they are 0.29 m apart.
- V5, V6 STOOD: pivotM 0.075; aboveFeltM 0.2; fromSeatM 0.36; 291 and 289 mm against "0.15 to 0.30 m".
- The node is not the hold (B7473): the nearest pad point and the pads' middle were NOT PRINTED.

## What it adds to the lead's ruling on the look's cards
- The men's step already treats the cards as held from the look on: the state says "held" (STATED by the typed line of six tests, tick 4482) and the eyes go to the fan. Only the table's row stays down until turn_started (src/scenes/table/index.ts 144-146).
- So of the two least changes WAY T moves the one part that lags; WAY M does the same from the men's file. Nothing is chosen here.
- From which count of the look s.cards reads "held": still NOT PRINTED. Only a start can say; not granted, not asked.
