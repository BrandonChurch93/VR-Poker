# Which hand each list place lies nearer, and which hand takes a bought thing: by file alone

Dec 11, 3:58 PM MT, the hands' builder. Named as NEXT in my 3:57 PM mail. NOTHING RAN in the game. BY FILE at
ad2d9f1e (0 changed): my own print of 3:37 PM (`sleeve_line/places_by_file.txt`, from
`src/scenes/table/serve-places.json` and `config/showcase.json`), counted by `sleeve_line/hands_by_file.py`
(print `sleeve_line/hands_by_file.txt`); and three places in `src/hands` read by eye.

## Misses first

1. BY FILE IS NOT MEASURED. No take was played from any place but place 1; what either arm's cloth does at
   the other 70 places is NOT READ.
2. "Nearer" is the straight line from the place's point on the table's top to the shoulder's point
   (sleeve.ts 115), not the wrist's way at a grasp.
3. What a tracked hand in a headset takes with: UNKNOWN.
4. I read the three places in `src/hands` by eye today; I did not search every file that could name a hand
   for a take. Where I say "no line", it is of the two files named.

## The places by the nearer shoulder (BY FILE)

| list | places | nearer the right shoulder | nearer the left shoulder | place 1: right / left, mm |
|---|---|---|---|---|
| bottle_rocket | 8 | 6 (places 1, 2, 3, 4, 6, 8), by 78.5 to 159.4 mm | 2 (places 5, 7), by 94.6 to 159.4 mm | 808.0 / 892.7 |
| dice | 20 | 13 (places 1, 2, 4, 5, 8, 9, 10, 11, 12, 13, 15, 19, 20), by 58.9 to 168.5 mm | 7 (places 3, 6, 7, 14, 16, 17, 18), by 68.5 to 166.5 mm | 864.0 / 943.7 |
| darts | 15 | 10 (places 1, 2, 3, 4, 5, 6, 7, 10, 12, 14), by 68.3 to 166.2 mm | 5 (places 8, 9, 11, 13, 15), by 71.8 to 166.2 mm | 808.0 / 910.4 |
| quarters | 17 | 10 (places 1, 2, 3, 4, 5, 6, 8, 10, 12, 13), by 69.8 to 168.0 mm | 7 (places 7, 9, 11, 14, 15, 16, 17), by 73.9 to 180.5 mm | 837.2 / 949.2 |
| flare | 11 | 8 (places 1, 2, 3, 4, 5, 7, 8, 11), by 65.7 to 162.4 mm | 3 (places 6, 9, 10), by 80.2 to 147.0 mm | 800.1 / 916.6 |
| all | 71 | 47 | 24 | |

- No place lies on the middle line; every place lies nearer the shoulder of its own side (71 of 71), by 58.9 mm
  at the least.
- Place 1 of every list lies on his right. So every read of mine of today stands at a place nearer the right
  shoulder; at place 1 the left shoulder lies 79.7 to 116.5 mm farther from the place than the right.

## Which hand takes a bought thing (BY FILE)

- The scripted player's own script (`src/hands/player-script.ts`) has no line with the word "bought" (0 of its
  lines, counted). Its six takes (lines 52, 55, 124, 134, 144) are of the fan by the right hand and, by the left,
  of his stacks, of cards of his past the line and of the keys. In my reads and tools the hand is named by the
  tool.
- The mouse (`src/hands/sources/mouse.ts` 1316 to 1345): a thing is taken by the hand the mouse is on, but
  "his own things go to the hand nearer them" when that hand is at ease. His own things (mouse.ts 171,
  playersOwn): glass.You, the keys, the house card, the ranking card, his money. A BOUGHT THING IS NOT AMONG
  THEM: by file the nearer-hand rule does not reach it, and the hand the mouse is on takes it wherever it lies.
- So by file nothing in the game sends the nearer hand to a bought thing at any of the 71 places.
