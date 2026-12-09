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

## Dec 9, 2026, 3:13 PM MT: what the ONE trial read (lines added; none above is reworded)

Every number here is MEASURED by me (the second builder), rough, seed 2, the list read, each run alone on
the commit itself with 0 changes, unless a line says otherwise. Checked by the first builder: only the two
steps named as his cast below; the rest is not checked by him. Headset: UNKNOWN against every time.

The trial is 2c76e80d394f7dbc3281ab92174624914aad0c2f (src/scenes/table/cards.ts alone; draw.ts was NOT
touched, against line 80 above; WAY_TURN_STEPS stays 9). The rows are 86666dfd and 81b224a5. The line here
is 81b224a50209800f7904fcb3a3b79527220c65d8 (the game's code that of ab14c7dc).

Corrections to the lines above, by the rows' own count (not by the earlier prints):
- The cuts of the night are 36, not 27 (7 sip, 24 deal the draw, 2 show his cards, 3 dealer draws).
- The line's fan rests at tick +13 after the cut by `data.fanUp`, not at +11: 36 of 36 cuts by the cards no
  path moves (by every card of the fan 34 at +13 and 2 at +18). On the first cut (tick 4888, a probe) the
  way's last step is at +11; `data.fanUp` then holds a remainder of 0.000003 and is dropped at +13. The
  forecast's "+11 to +15, four ticks later" is so +13 to +15, two ticks later.

Bar 1 (50 mm on every tick from the cut to the fan's rest; `npx vitest run --project unit
tests/table.loosesteps.test.ts`):
- Line: exit 1. Largest 60.52 mm (tick 31056, the cut, card.39); over 50 mm on 195 steps of 9 of 36 cuts.
- Trial: exit 0. Largest 42.82 mm (tick 57093, the cut's +13, card.8); over 50 mm on 0 of 36 cuts. The cut's
  own step 0.11 to 26.53 mm; the tick after 30.67 to 41.36 mm. HELD.
Bar 2 (50 mm on every tick of a way up or down; `npx vitest run --project unit
tests/table.fansteps.test.ts`):
- Line: exit 1. Largest 55.83 mm (tick 57091, card.8, Sal, sip, down); over 50 mm on 881 steps, all Sal's.
- Trial: exit 0, 6 of 6. Largest 43.52 mm (tick 8192, card.17, Vince, the way stood); over 50 mm on 0. HELD.
Bar 3 (the rows as they stand): on the trial the table's steps over 60 mm are 0 (largest 58.6 mm, tick
  16096, stack.Vince.5; the line has 2) and every row of tests/table.fansteps is green. HELD.
Bar 4 (the fan's rest is told; no bar), by the cards no path moves: the line +13 on 36 of 36 cuts, the
  trial +15 on 36 of 36. By every card of the fan: the line 34 at +13 and 2 at +18, the trial 34 at +15 and
  2 at +18. By place (the last tick a card went more than 0.01 mm): the line 34 at +13 and 2 at +11, the
  trial 36 at +15.
Bar 5 (the night is the same night): seed 2 71,492 ticks and 1,008 happenings, seed 1987 122,309 ticks and
  1,740 happenings; the lists' sha256 on the trial are the line's (9d61d5df... and bc4dd237...). HELD.

What the trial has that is held by no bar (the list, by name; the lead's B5371 (9) and (12)):
- THE FAN'S REST COMES LATER. 15 ticks after the cut on the trial against 13 on the line, on 36 of 36 cuts.
- THE UNEVEN STEP ON THE BODY'S TICK. On a tick the man's body steps the way stands and the card's step is
  the hold's alone; on the trial it can be larger than the steps beside it. card.17 at tick 8192 steps 30.43,
  30.43, 30.43, 43.52, 27.41 mm on the trial where the line reads 40.58, 40.58, 40.58, 38.69, 36.54 (these
  two rows are the first builder's cast, the same as mine). Over the night (a probe, no build, not checked):
  steps on a body's tick with a tick of the way on both sides, larger than the mean of the two beside by
  more than a fifth: trial 133 of 2,683 (Sal 123, Vince 10, Donnie 0), line 15 of 2,490 (Sal 15, Vince 0,
  Donnie 0); largest share trial 1.518 (tick 46460, card.51: 40.86 mm between 28.78 and 25.07), line 1.288
  (tick 49744, card.26: 31.82 mm between 49.39 and 0.00, the mean small by a still tick). Read by no eye.
- A find on the LINE, not mended: on the first cut (tick 4888, a probe of its five cards) a card lies two
  ticks (+11 and +12) 0.60 to 1.50 mm under its place and comes up at +13 when the way is dropped. The rise
  itself is meant (STATED from reading Sal's scene's row: "Up by 2 mm at most"); the find is the two ticks
  between the card's coming down and its rise (the lead's B5396 (3)).

NOT MET, by name: the trial turns ONE row of Sal's scene's that is green on the line:
tests/scene.sal.smoke-track.test.ts line 394, "expected 0.7585035070438809 to be less than 0.75". The row
steps 12 ticks and then wants the card on the felt. The row is not mine and is not touched. The table group
on the trial is otherwise the line's: 1 file failed of 83, tests/table.throwman line 1040, red on my base
before the build with the same number (0.0709816487069771).

So: NO sheet and no strip; the form is not offered and nothing is named to the joiner; no fifth form
without the lead's word (B5371 (10), B5396 (1)). Sal's scene's builder answers what his 12 ticks stand for
(B5396 (2)); neither of us changes the other's file.
