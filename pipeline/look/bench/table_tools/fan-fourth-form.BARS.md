# The fan's way, a fourth form: the bars, as words, before the trial

Written by the table's second builder (/root/table_builder_twentyone) on Dec 9, 2026, before any code of the
trial and before any row is written or touched. The lead's B5261 (2) allows ONE trial of a fourth form; this
file is its bars. Nothing in this commit changes the game: it is this one file.

## What stands today (MEASURED by me in earlier prints, named; Headset: UNKNOWN)

- The line (ab14c7dc), rough, seed 2, the list read: on the tick Sal begins to lay his fan down (a cut) a
  card of his is drawn 11/12 up its way at once: 24.97 to 60.52 mm on 27 cuts, over 50 mm on 4, over 60 mm on
  1 (tick 31056, card.39). The way then goes a third of a twelfth on the tick after and four thirds of a
  twelfth on each tick his body does not step: 9 ticks of the way in all, the card in his row at tick +11
  (print b5183.3.firsttick.txt). tests/table.loosesteps and tests/table.fansteps are red by name on the line.
- The third form (59f93420, CLOSED as no mend by the lead's B5261 (1)): the cut takes no step of the way;
  the cut's step is 0.11 to 26.53 mm on 36 cuts; the tick after takes a ninth of the way, 40.89 to 55.15 mm,
  over 50 mm on 6 of 36; a later tick of a way reads 55.8 mm (tick 57091, card.8, "sip"). Both readers of
  sheet m449 measured the far step moved one tick on (print firsttick.trial.59f93420.loosesteps.txt).

## The bars (the lead's words, B5261 (2))

"A fourth form, the cards' way spread over the ticks after the cut, with the row's own 50 mm a tick held on
every tick from the cut to the fan's rest and not on the cut's tick alone"

"ONE trial after the bars, then a strip under B5209's rule."

## How each bar is read (mine)

Where: night.first to its end by the made-up player, rough, the three men built, the sound's list read first,
seed 2 (the rows' own night); seed 1987 is printed beside it and held to the same numbers.

1. 50 mm a tick on every tick from the cut to the fan's rest. A cut is as tests/table.loosesteps has it on
   59f93420: a tick on which Sal begins an action with a card of his in the world's fan and no way on it,
   laid down by the world on the tick after. For every cut, on the cut's tick and on every tick after it
   until no card of that fan has a way left (`data.fanUp` gone), the largest step as drawn of a card of that
   fan is 50.0 mm or less. Counted and printed: the cuts, the ticks read, the largest step, every tick over.
2. The same on a way up. For every way of a card of a man between his row and his hand in the night, as
   tests/table.fansteps reads them, the largest step as drawn on a tick of the way is 50.0 mm or less.
3. The rows as they stand are not moved: the table's steps over 60 mm are 0 and its largest is under 100 mm
   (tests/table.loosesteps); no card of a man steps 80 mm or more, 0 over 60 mm, a way stands on every tick
   his hold goes over 5 mm, a card turns 30 degrees a tick at the most, and the drawer keeps nothing
   (tests/table.fansteps, every row).
4. The fan's rest is told. For every cut: the tick the last card of the fan is in the row, on the line and
   on the trial, and the difference in ticks, printed. No bar is set on it; the lead rules if it matters.
5. The night is the same night. The count of the night's ticks and the tick of every happening of the game
   (world.game.happenings) on seeds 2 and 1987 are the line's, or each difference is printed by name.

## The form, unless the lead rules another before it is built (my default)

The cut's tick takes no step of the way (as the third form). Each tick after it that his body does not step
takes one twelfth of the way (today four thirds of a twelfth, and a third on the first): 12 ticks of the way
in place of 9. The way stands on the ticks his body steps, as today.

## The forecast, before any build (a SUM of mine from the prints above, not a run, not checked)

- The step of a tick of the way becomes nine twelfths of the third form's: on the tick after the cut 30.67 to
  41.36 mm (the third form's 40.89 to 55.15); the 55.8 mm of tick 57091 becomes about 41.9 mm. Forecast: 0
  ticks over 50 mm, with 8 mm or more of room.
- The cut's own step stays the hold's: 0.11 to 26.53 mm.
- The fan's rest moves from tick +11 to tick +15 after the cut (three more ticks of the way and one more of
  the body's), four ticks later. Whether a later action of Sal's waits on it, and so whether the night's
  ticks move (bar 5), is UNKNOWN before the run.
- What a reader sees is UNKNOWN before the strip: the readers' finding on m449 was a step moved, not a step
  made even; this form makes the way's ticks equal and cannot make the body's tick equal to them.

## The rows forecast to turn, and whose (STATED from reading; nothing was run)

- tests/table.loosesteps (the cut's row, red on the line): green, with a row for bar 1 added. The table's.
- tests/table.fansteps, the night's row (red on the line): green; its rows that count the ticks of a way
  (the way stood on 2490 of 9256 ticks on eeca8fdb) print other counts. The table's.
- tests/table.cards, tests/table.dealjoin, tests/table.twonights and tests/table.steady-alloc: any row that
  names a tick of the night turns if bar 5 does not hold; each printed by name. The table's.
- The men's probe of cuts (zz_cuts) and tests/men.*: the men's builder's; told the numbers, not touched.
- src/scenes/men/lookhold.ts line 66 reads `data.fanUp` of a man's cards (READ by me:
  `rg -n "fanUp|FAN_WAY_TICKS" src`): the men's builder's. With twelve ticks of the way what it reads lasts
  four ticks longer on each way. Not touched; he is told through the lead. src/scenes/table/index.ts line 158
  and src/scenes/table/onmove.ts line 136 read it too: the table's.
- tests/shop.nomoney.pins.json and the shop's pinned nights, tests/hands.playthrough: theirs; they turn only
  if bar 5 does not hold; not touched.
- Touches: src/scenes/table/cards.ts (the way's share a tick, FAN_WAY_TICKS, fanWayPose) and
  src/scenes/table/draw.ts (salFanUp on the cut). The table's, mine in this trial. src/scenes/men and
  src/scenes/sal are not touched.

## The strip

After the trial, under B5209's rule. I do not hold B5209's words; no strip is drawn before the lead gives
them. B4714 holds for the sheet (the sheets branch alone, the key to the lead alone).

No bar is moved. If a bar is not met it is printed red by name and goes on the NOT MET list.
