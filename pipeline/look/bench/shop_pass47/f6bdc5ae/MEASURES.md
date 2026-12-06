# Measures at f6bdc5aea203e002508cc32ca489295e52044078

Every picture here was drawn from that commit with nothing changed (each has a `.record.json` beside it).
Every number below is MEASURED unless it says STATED or UNKNOWN. Nothing here says how a picture looks.

## The letters on the two bottles' labels (the lead's B831, 2)

Pictures: `rough/` and `film/`, the whiskey bottle and the beer bottle at 3 times the seat's view, 1280 x 720,
frame 560 of the takes shop.whiskey_bottle and shop.beer, the camera of the earlier pictures (`--aim-from`; the
`target` in these records is that earlier record's, copied, not this commit's box). PNG: pixels are read from them.

The pairs: each against the picture of the model as it was made, before it was made as wide as its kind's box
(`shop_pass42/6b25ed20/<thing>_3x_rough.png`, `shop_pass42/b20c754e/film/<thing>_3x_film.png`); the middle
column is the model made narrower with its letters as they were (`shop_pass43/e3560ba8/rough|film/`).

Read by `pipeline/look/bench/shop_tools/letters.py <picture> --window <x0,y0,x1,y1>` (whiskey 600,455,735,560;
beer 600,440,700,515); its lines for the twelve pictures are in `letters.jsonl`. Width x height of each line of
letters in pixels, and width over height. Line 1 is OLD SAL / HOUSE, line 2 is BOURBON / LAGER.

| picture | line | as made | narrower, letters as they were (over as made) | at this commit | at this commit over as made |
|---|---|---|---|---|---|
| whiskey_bottle_3x_rough.png | line 1 | 73.82 x 23.62 = 3.1253 | 57.16 x 23.58 = 2.4240 (0.7756) | 72.85 x 23.58 = 3.0900 | 0.9887 |
| whiskey_bottle_3x_rough.png | line 2 | 58.86 x 18.32 = 3.2119 | 45.87 x 18.19 = 2.5219 (0.7852) | 58.23 x 18.19 = 3.2016 | 0.9968 |
| whiskey_bottle_3x_film.png | line 1 | 73.84 x 23.55 = 3.1357 | 57.32 x 23.41 = 2.4486 (0.7809) | 72.9 x 23.45 = 3.1086 | 0.9914 |
| whiskey_bottle_3x_film.png | line 2 | 58.81 x 18.33 = 3.2079 | 46.01 x 18.18 = 2.5316 (0.7892) | 58.22 x 18.17 = 3.2045 | 0.9989 |
| beer_3x_rough.png | line 1 | 38.78 x 14.88 = 2.6069 | 33.26 x 14.82 = 2.2444 (0.8609) | 38.51 x 14.86 = 2.5912 | 0.9940 |
| beer_3x_rough.png | line 2 | 29.73 x 11.72 = 2.5354 | 25.45 x 11.64 = 2.1870 (0.8626) | 29.55 x 11.64 = 2.5381 | 1.0011 |
| beer_3x_film.png | line 1 | 38.9 x 14.96 = 2.5999 | 33.27 x 14.86 = 2.2395 (0.8614) | 38.37 x 14.96 = 2.5655 | 0.9868 |
| beer_3x_film.png | line 2 | 29.77 x 11.78 = 2.5267 | 25.61 x 11.8 = 2.1709 (0.8592) | 29.65 x 11.7 = 2.5329 | 1.0025 |

The eight readings at this commit are between 0.9868 and 1.0025 of the model as made: all within 5 in 100.
The heights read are 11.6 to 23.6 pixels; how exact the reading is to a part of a pixel is UNKNOWN (between the
narrower picture and this commit's, where the face is in the same place, the heights differ by 0.00 to 0.10 pixel).
The narrower model's face stands farther from the camera than the face as made; by how much was not measured.

On the models (tests/shop.labels.test.ts, no picture): the whiskey's face is 0.7820 as wide as made and its
letters are drawn 1.2788 times as wide; the beer's 0.8513 and 1.1747; the product is 1.000000 for both. The widest
line is 171.9 (whiskey) and 112.8 (beer) of the label picture's 256 texels (the border's inside is 216), with the
test's stand-in letter widths; with the browser's own font it is UNKNOWN in texels and is held inside 216 by the code.

The bottle's box: the test holds each thing's sides at its kind's (92 x 280 x 92 mm, 60 x 230 x 60 mm as the
table's list has them) with and without the label's picture. In the pictures, the label's ground counted by
letters.py is the same number of pixels as before the letters were widened: whiskey 9,725 (rough) and 9,693
(film), beer 4,347 and 4,326.

What "the label's own picture" is read as here: the label on the model as made. Against the canvas the label is
drawn on (256 x 160 texels) the letters were never as wide: the whiskey's face is 36 x 44 mm, so a texel is 0.511
as wide as it is high on the model as made; the beer's is 33.3 x 34 mm on its round, 0.612. That is as it was
before this commit and is not changed.

Not changed: the extinguisher's label (its tank was made narrower by hand with its label; not in the bar).

## The cap, the head turning to the right (the lead's B851, 3)

`r/`: `capstrip.mjs --tier rough --yaw -170 --jpeg --name r`. JPEG, quality 90: no pixel is counted in them.
Eight things stand (lighter, glass, whiskey bottle, peanuts, hair spray, beer, ball, quarters: five on the felt,
three orders by the floor). The camera is bought on tick 2,610 and waits. The head begins to turn to the right on
tick 3,029, 8 degrees a tick. The first tick a thing is away is 3,045: two orders went on it, the lighter
(bought.1, on the felt at 0.23, 0.775, 0.12) and the peanuts (bought.4, by the floor at 0.34, 0.025, 0.72). The
camera goes by the floor, where three orders lay, so one order by the floor had to go as well as the oldest
unseen one. On the last drawn frame they stand (tick 3,044) the head is turned 128 degrees and the lighter's
place is 104.6 degrees from straight ahead. Seven stand at the end; the most on any tick is 8.

| file | tick | what |
|---|---|---|
| r_1.jpg | 3,028 | the player's eyes, before the head turns |
| r_2.jpg | 3,044 | the player's eyes, the last drawn frame on which the two orders stand |
| r_3.jpg | 3,046 | the player's eyes, the first drawn frame on which they are gone |
| r_4.jpg | 3,774 | the player's eyes, after the head has turned back |
| r_1p … r_4p.jpg | the same four frames | a free camera at the seat's eye place aimed at the lighter's place |

A dish on a small table by the wall is in r_2 and in r_3 alike: it is in the picture after the two orders are gone.
