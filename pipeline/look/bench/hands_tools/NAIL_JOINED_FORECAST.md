# The ONE joined nails build: its four parts and a forecast for each bar, written before the build (00:55 MT, hands_unit_twentyfive)

Under B5712 (2): once, on scratch, in the hands' files alone, four parts and no fifth, the bars as they stand, none
moved. Every number in the forecast column is a FORECAST, not measured. If any bar reads NOT MET the build stays on
scratch and no second build is made without the lead's word.

## The four parts (build_hands.py; carried by swap_sheets.py and swap_cloth.py)

1. The plate's colour: the nail's three colours through the skin's grade as the page states it (a mix of 0.18 toward
   grey, then times 0.62, 0.63, 0.68) and then times 0.77.
2. The line's light: the cuticle's hue at 0.26 of the light of the plate's own colour before any grade (the line
   trial had 0.13), width 0.12 of the plate's width, soft edge 0.03.
3. The side lines end sooner: they fade between 0.45 and 0.65 of the plate's length (the line trial: 0.60 to 0.80).
4. The thumb's plate: each new point lies on the old plate's own column, a straight run between two of its old
   points, and the cut is found against the clay of the hand files that stand (the intake's clay), over the column
   and half the way to each neighbour, less 0.008 of the length.

## The forecast, bar by bar (frame 400, both thumbs, rough and film, unless said)

| bar | as it stands | forecast | forecast word |
|---|---|---|---|
| (N2) nail's light over the skin's below | 1.17 to 1.41 | 1.24, between 1.15 and 1.28 | MET, the low end may fall under 1.17 |
| (N3) nail's colour less than the skin's | 0.00 to 0.09 less | 0.08 less, between 0.06 and 0.10 | at the edge |
| (N4) hue | within 5 degrees | 2 to 4 degrees | MET |
| (N5), (P5) only the nail's picture changes | as written | the nails' points and normals change too | NOT MET as written; MET beside (S4) as the two together |
| (N6) no px beyond 20 px of a thumb's nail | 0 | about 10 px rough, 2 film, at the index fingers' plates | NOT MET as written |
| (P1) rays kept | at least 20 | 23 to 45 | MET |
| (P2) share of kept rays with a line | 0.40 to 0.65 | 0.70 to 0.95 on the thumbs (their kept rays lie on the root's side alone) | NOT MET |
| (P3) the darkest fourth over the plate | 0.40 to 0.70 | 0.44 to 0.76; rough right the lowest, the left thumbs the highest | one or two of four over 0.70 |
| (P4) width | 0.07 to 0.20 | 0.10 to 0.12 | MET |
| (P6), (S5) elsewhere, other than on a nail's plate | 0 | film 0; rough up to 7 px at the three places named before | MET with the places named |
| (P7) nail's light at (N2)'s places moved | 0.03 at most | moved by about 0.76 | NOT MET as written, by (N2)'s own asking |
| (S1) the thumb's plate under the clay | 0.00 to 0.03 | 0.00 to 0.02 on all four files | MET |
| (S2) new points from the old plate's top | 0.10 mm at most, no growth | 0.000 mm on film; rough at most 0.01 mm (float32) | MET |
| (S3) the fingers' plates | 0 moved | 0 | MET |
| (S4) only nails' points and normals | as written | the nail's picture changes too | NOT MET as written; MET beside (N5) as the two together |
| tsc | 0 lines | 0 | MET |
| the hands' group | no new red | 1 failed, 506 passed, 1 expected fail, as the last baseline | MET |
| world.hand.skin.test.ts | green | UNKNOWN whether it reads the nail | UNKNOWN |

Said beside them, frame 1500 (two fingers of the fan's hand and the left thumb): share 0.55 to 0.80 on the fingers,
the darkest fourth 0.50 to 0.80, width 0.15 to 0.19; the nail's light over the skin's 1.15 to 1.40.

## What is UNKNOWN before the build

- Whether the plate's lower light makes the line harder to tell from the plate (the tool's line is a drop under the
  plate's own light; the line at 0.26 of the first colour's light is about 0.55 of the new plate's).
- Whether the cut against the standing clay leaves a gap on show between plate and clay on rough.
