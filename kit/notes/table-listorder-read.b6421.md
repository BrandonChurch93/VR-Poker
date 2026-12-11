# The list's order against what stands: the two prints (B6421 (2), B6436, B6451)

Dec 11, 2026. Scratch only: named, offered and placed to no one; not laid. It calls no bar of the table MET.
Headset: UNKNOWN. Words and forecast: table-listorder-bars.b6421.md beside this (6dec4ad1, then 83953011).
Base e6404835. E over: 30d66377acbbd4879fa663bc9d8d7c038e6f0fb4. E under: fe0d7e9cf27526fceb645cfc7c3d64ddde519a79.

## The counts (MEASURED from the file the maker made, by heads.py; forecast by reckon.py beside)

| | E under the order | forecast | E over the order | forecast |
|---|---|---|---|---|
| rows in a new position, of 223 | 41 | 41 | 36 | 36 |
| lists changed | flare, quarters, darts, dice | the same | quarters, darts, dice | the same |
| bottle reads at the head today, of 43 | 14 | 14 | 14 | 14 |
| of them leave the head | 7 | 7 | 5 | 5 |
| ashtray reads at the head today, of 26 | 2 | 2 | 2 | 2 |
| of them leave the head | 1 | 1 | 1 | 1 |

First places moved (both, but the flare under E alone):
- quarters (250, 120) to (170, 10), 136.0 mm; room on the bare felt 33.85 mm to 2.06 mm.
- dice (180, 90) turned 120 to (170, 10) turned 90, 80.6 mm; room 36.95 mm to 29.75 mm.
- flare (250, 160) turned 90 to (200, 160) turned 105, 50.0 mm; room 9.5 mm to 20.46 mm (E under alone).
- darts and bottle rocket: the first place stays; the rocket's list does not change.
Bottle reads that stay at the head on both: flare row 2 right; darts row 1 right, row 1 left, row 4 right;
rocket rows 2, 6, 8 right. With E over also flare row 1 right and left. Ashtray: rocket row 7 right stays.

## The limits of the hands' builder's two papers, beside these counts

Mine, read from the papers: no call for the other 12 orders; no call for 24 rows not free on his night; no word
on which thing stood in the way; no mm; a made-up order of a call's worth (3 or 6 of 9 count as not clear).
His, from PAPERS_LIMITS_ONE_LINE.md at 8ef23a1b (read by GitHub's API, one call): the papers do not hold any
place's call once an earlier order lies on the felt; "clear" is clear by the hand's balls alone, not the
forearm or the sleeve (at place 1 the right arm's middle line reads inside glass.You in 41 of 50 starts of
the take his tool adds); "free" is the table's firstClear read by his tool two seconds after the order came
to rest; the dice at each die's own step are not held; the two darts not asked for are not held; no take
played at each place; one night, one seed (night.later 1987), nothing bought before; no mouse's or tracked hand.
So "leaves the head" above says a row his sums call clear for that hand, on that one night, now stands before
the read. It does not say a hand is clear there in play, with an arm, or after another order was bought.

## The group on each (clean commit, one run at a time)

| | e6404835 | E over 30d66377 | E under fe0d7e9c | forecast for E under |
|---|---|---|---|---|
| failed | 1 | 4 | 6 | 5, at the most 8 |
| passed | 1,059 | 1,056 | 1,054 | 1,055 |
| time | 7:00 AM print | 12:35:45 to 12:48:23 PM | 12:50:34 to 1:03:16 PM | |

Red rows:
1. tests/table.keysend WON seed 5 K2: red on all three (53,613 against 53,609).
2. tests/table.serve.places, dice "the first place is the place the whole search finds": red on both. Forecast.
3. The same row for quarters: red on both. Forecast.
4. tests/table.serve.places, flare "the first place leaves each order named beside it in LEAVES a felt place":
   red with E under alone. Forecast.
5. tests/table.takeoff "let go by a hand over each of the 17 items Sal has touched", at "dice, keys: on a way
   after the lift": red on both. NOT FORECAST for E over (mailed at once); forecast for E under. Cause NOT READ.
6. tests/table.steady-alloc "blockersOf ... makes under 0.1 MB in its own frame": red with E under alone,
   0.11 MB by V8's sampling against under 0.1. NOT FORECAST. The same row's counts are the same on all three
   (48 free-place calls, blockersOf called 39 times, 57 lists and objects, 1,829 pushes, 0 walks). The same
   print over my 25 kept group prints: 0.03 to 0.08 MB on 24, 0.11 on this one; e6404835 0.03, E over 0.05.
   Whether it is the sampling's spread or the trial: NOT READ (one read of each).
The five files that read the lists (serve.promises, bought.spread, serve.arcs, floor-places, rideover): 0 red
on both.

## Bars of the trial

1. NOT MET by its letter: 2 lines of src/scenes/table open src/hands on the base and on 0743e0b4 (index.ts
   and peanut.ts, handsTuning). The trial adds 0. Not reworded.
2. MET on scratch: landing.ts, bought.ts, layout.ts, kinds.ts, setup.ts the same blobs as e6404835.
3. MET on scratch: the same rows in every list, 223.
4. MET on scratch: the 13 lists the data file does not name are the same row for row.
5. `new WeakMap` 4. Math.hypot: 0 lines of code; 10 lines of words (letgo.ts 3, hyp.ts 7), as on the base.
6. MET on scratch: `make_serve_places.ts --check` says the same on each commit.
7. MET on scratch: the maker's order is the reckoned order, list for list, on both.
8. No test line changed. The red rows are above, by name, not mended.
