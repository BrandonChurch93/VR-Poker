# Pass 43: seven bought models drawn at the box of their kind (B693)

Pictures of `e3560ba8ec9e3351e34127075e2c9ee2822c6b2b` (clean; the `.record.json` beside each names it), 1280x720, the take `shop.<thing>`, frame 560, made by `pipeline/look/bench/shop_tools/seat3x.mjs`: `e3560ba8/rough/` the seat's still and the 3x picture, `e3560ba8/film/` the 3x picture. The 3x pictures are aimed at the place the rough record of `39c554f8` names (`--aim-from`), as the pictures they are set against are.

Set against the pictures of the commit before the models changed (same `src/` as `6b25ed20`): `../shop_pass42/6b25ed20/<thing>_seat_rough.png`, `../shop_pass42/6b25ed20/<thing>_3x_rough.png` (for the lighter and the bottle rocket `../shop_pass42/e7d1ee2a/aimed/`, the ones aimed at the same place), `../shop_pass42/b20c754e/film/<thing>_3x_film.png`. Counted by `../shop_pass42/pairdiff.py`; pixels of 921,600; "step" is the largest difference in one channel, of 255. All MEASURED.

| Thing | Seat, rough: differ | over 16 steps | largest step | 3x, rough: differ | over 16 | largest | 3x, film: differ | over 16 | largest |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| lighter | 776 | 590 | 216 | 4,936 | 3,815 | 217 | 5,682 | 4,102 | 216 |
| glass | 1,970 | 948 | 180 | 13,199 | 6,005 | 205 | 14,908 | 6,708 | 203 |
| whiskey_bottle | 11,735 | 8,148 | 221 | 79,732 | 58,538 | 225 | 90,620 | 59,102 | 225 |
| peanuts | 4,227 | 3,629 | 200 | 29,010 | 24,962 | 217 | 30,006 | 25,120 | 210 |
| beer | 4,640 | 2,166 | 221 | 31,537 | 14,391 | 227 | 36,941 | 15,272 | 227 |
| bottle_rocket | 1,523 | 585 | 194 | 10,179 | 3,483 | 195 | 11,376 | 3,706 | 187 |
| quarters | 831 | 433 | 164 | 5,623 | 2,803 | 173 | 5,812 | 2,922 | 169 |

- Every differing pixel of every pair lies in one box around the thing and its shadow (the `box` of each count).
- Shapes, triangles and the page's draw count of each thing are the same as before (lighter 1 shape 140 triangles, glass 2 shapes 40 + 624, whiskey 272, peanuts 2,284, beer 376, bottle rocket 192, quarters 224; 120 to 123 draws a frame).
- What differs from before besides the size, read in the pictures: the label of the whiskey bottle and of the beer bottle is on a face that is now narrower, so its letters are narrower by the same share (the whiskey 78 percent as wide, the beer 85 percent). The lighter's lid stands further open. The peanuts lie in the mouth of the bowl and no longer over it.
