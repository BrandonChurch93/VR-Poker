# The list's order against what stands: one scratch trial, its words and forecast BEFORE any build (B6421 (2))

Written Dec 11, 2026, before a line of the trial. Scratch only: named, offered and placed to no one; not laid.
It calls no bar of the table MET. Headset: UNKNOWN.

## Where it stands

B6421 (2) says "off your tip". My branch's tip (agent/blender-table 9b6eac12) holds another maker and another
list (other blobs). The 223 rows, the 43 and the 26 are the joined line's list (blob 6b9cbd16, the same on
0743e0b4, on my scratch e6404835 and on the hands' builder's d9d4f206). So the trial stands off scratch
e6404835724c1bbcf7d33484a4afe7405f978216, on a branch of its own: agent/blender-table-trial-listorder.

## What comes in from the hands, and what it does not hold

A data file of my own, for this trial alone: src/scenes/table/serve-handcalls.trial.json. Copied by hand from
FREE_PLACES_READ.md (sha256 dc5c083c...) and ASKED_DART_READ.md (sha256 2aaa4dca...) under
pipeline/look/bench/hands_tools at d9d4f206, read by GitHub's API; the commit is named in the file. For each of
five orders: the rows of the list his papers call clear in 9 of 9 draws for the right hand and for the left.

| order | rows | rows with a call | clear right | clear left |
|---|---|---|---|---|
| flare | 11 | 1 to 5 (the free ones) | 4 | 2, 3, 5 |
| quarters | 17 | 1 to 8, 13, 17 | 2, 6, 8, 13 | 5, 8 |
| darts (the asked dart) | 15 | all 15 | 5, 6, 7, 13 | 1, 4 |
| dice | 20 | 1 to 13 | 1, 2, 5, 6, 9, 12, 13 | 4, 5, 10, 13 |
| bottle rocket | 8 | 1 to 4 | none | 1, 2, 3, 4 |

What the two papers do NOT hold: any call for the other 12 orders that have a list; any call for the 24 rows
that were not free on his night (flare 6 to 11, quarters 9 to 12 and 14 to 16, dice 14 to 20, rocket 5 to 8);
which thing stood in the way at a row, so they cannot tell a thing that stands from one that moves (the
table's dice, the keys, a roll); any number in mm; any night but night.later seed 1987 with nothing bought
before; a played take (they are sums). The five calls of 3 or 6 draws of 9 count as not clear, as he counts them.
The 43 and the 26 themselves are of his older print at 802b128c (the worst dart), not of these two papers.

## The rule of the trial (in serve-list.ts alone; landing.ts and bought.ts unchanged)

For an order the data file names, the list as the maker makes it today is put in a new order and nothing else:
first the rows called clear for both hands, then the rows called clear for one hand, then all other rows; inside
each of the three the order of today. No row is added, none is dropped, no place or turn or room changes.
Rows are matched to the file's calls by place and turn, not by number.
- RULE E UNDER THE ORDER: E's first place for the flare and the rocket is set as today, then the order above is
  made over it, so E's place may leave the first row.
- RULE E OVER THE ORDER: the order above is made, then E's place is put first again.
An order the data file does not name keeps its list row for row.
Not done by the trial, and a standing form would need it: the places of rule B that follow another order's NEW
first place.

## Bars of the trial (words first; a bar is not narrowed to fit a mark)

1. src/scenes/table opens no import from src/hands and none from src/shop: 0 lines.
2. landing.ts, bought.ts, layout.ts, kinds.ts, setup.ts: the same blobs as e6404835.
3. The rows of every list are the same set as today's, 223 in all; only positions change.
4. The 12 lists the data file does not name, and the boombox's: the same row for row.
5. `new WeakMap` in src/scenes/table stays 4; no Math.hypot there.
6. The file is what the maker makes (`make_serve_places.ts --check`) on each of the two commits.
7. The maker's order is the order reckoned beforehand by another road (reckon.py, below), list for list.
8. No test line is changed. The rows that turn red are printed by name, not mended.

## "The head of a list", as counted here

A not-clear read (a row and a hand, of his print at 802b128c) STANDS AT THE HEAD of its list when no row before
it is called clear for that hand by the data file. It LEAVES THE HEAD when it stood there in today's order
and does not in the trial's.

## Forecast (reckoned by reckon.py from the file's lists and the calls; the maker has not been run)

| | E under the order | E over the order |
|---|---|---|
| rows in a new position, of 223 | 41 | 36 |
| lists changed | 4 (flare, quarters, darts, dice) | 3 (quarters, darts, dice) |
| first places moved | quarters (250, 120) to (170, 10), 136.0 mm; dice (180, 90) to (170, 10), 80.6 mm; flare (250, 160) turn 90 to (200, 160) turn 105, 50.0 mm | quarters 136.0 mm; dice 80.6 mm |
| bottle reads at the head today, of 43 | 14 | 14 |
| of them leave the head | 7 | 5 |
| ashtray reads at the head today, of 26 | 2 | 2 |
| of them leave the head | 1 | 1 |

- The darts' and the rocket's first places stay. The rocket's list does not change at all (no row clear for the
  right hand, every called row clear for the left).
- 2 of the 43 bottle reads (darts rows 1 and 4, left hand) are called clear by the asked dart's paper.
- Rows of mine I forecast red, on both: tests/table.serve.places "on T's table the first place is the place the
  whole search finds" for quarters and dice (2 rows). With E under the order alone: the flare's row "the first place leaves
  each order named beside it a felt place ..." (1 row; the maker's own words say the rocket finds no felt
  place with the flare aslant at (200, 160)). In tests/table.serve.promises, table.bought.spread, table.serve.arcs,
  table.floor-places and table.rideover, which read the lists or the choice: 0 to 6 rows more, which I cannot
  name beforehand. Every other file of the group: as on e6404835.
- Time: the group about 12.5 minutes each, read one after the other, nothing beside.

Set right before the build: the rows with no call are 24 (6, 7, 7 and 4), not 26 as first written here.

## After the first print (E over, 30d66377), before the second run: what the first found, and the forecast for E under

MEASURED on 30d66377 (group, clean, read alone): 4 failed, 1,056 passed, 1 expected fail of 1,061 (e6404835: 1 failed,
1,059 passed). Red as forecast: the two first-place rows of tests/table.serve.places (dice, quarters). Red on the base
too: tests/table.keysend WON seed 5 K2. RED NOT FORECAST: tests/table.takeoff "let go by a hand over each of the 17
items Sal has touched ...", at "dice, keys: on a way after the lift" (the keys are still on the dice at the lift at the
dice's new first place; on the base they are not). Cause NOT READ. The five files named above: 0 more.
Bar 1 by its letter is NOT MET: 2 lines of src/scenes/table open src/hands on the base (index.ts and peanut.ts,
handsTuning); the trial adds 0. Not reworded.

Forecast for the group on E under: 5 failed (the four of E over and the flare's rule E row of
tests/table.serve.places), 1,055 passed; at the most 8 failed, the flare's new first place being new to every row.
The takeoff row red again at the dice; what it says of the quarters and the flare stays unread behind it.
