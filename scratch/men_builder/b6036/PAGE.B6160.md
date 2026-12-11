# The page of B6160 (4) and (6): by files, nothing built

The men's builder, Dec 11, 2026, Mountain Time. Written from the files of scratch/men_builder-b6137-cost at e9fbd4a3
and from the raws of the reads already made on 6604b2ff, dbdcbcae and e9fbd4a3. No file of the tree was changed for
it, no test was made, nothing was run but the reads the lead allowed. Each line says MEASURED (a raw of mine shows
it), BY READING (I read the code; that is not proof) or UNKNOWN. Every number is the emulator's unit rows in Node on
this machine. Headset: UNKNOWN by name.

## 1. What the worst sum is made of (B6160 (4))

MEASURED, tests/men.headcost, the game's own readers on night.first, 40,000 ticks, whole faces asked in one sum of a
head, the most:

| | dbdcbcae (pins) | 6604b2ff | e9fbd4a3 |
|---|---|---|---|
| seed 2 Vince | 10 | 90 | 88 |
| seed 2 Donnie | 20 | 132 | 132 |
| seed 1987 Vince | 12 | 130 | 126 |
| seed 1987 Donnie | 20 | 148 | 148 |

The means beside them on e9fbd4a3: 4.97, 7.84, 6.28, 7.73 (13.92, 29.19, 20.61, 29.86 on 6604b2ff).

UNKNOWN: on which tick and in which action each worst sum falls. The file prints the most, not where.

BY READING (src/scenes/men/headsum.ts 520 to 575; src/scenes/men/walkkept.ts; src/scenes/men/drawn.ts 69 to 74):
- A pace is on while the band is under 40 degrees: 0.25 degrees a step for the first 8 drawn steps of an action,
  1.5 degrees a step after, so for the first 33 drawn steps of an action. Outside that no walk is made.
- A sum inside a pace whose key holds nothing kept walks every step from the pace's first to the step before the
  one summed (32 steps at the most), reads the look on each (the look is read twice a step), and once reads the
  turn before the action (`paceBeforeOf`), which, where the action before was cut inside its own pace, walks that
  action's steps as well (`pacedTo` once deeper). That whole walk is the worst sum.
- The store takes away a walk only where the same question was asked before. The worst sum is a FIRST asking, so
  the store cannot lower it. Three things make a first asking in the game:
  1. The game's readers sum a head on about one tick in 40 (MEASURED: 1,014 sums in 40,000 ticks on seed 2, 969 on
     seed 1987). The head sum has a store of its own (headsum.ts line 311), not the drawer's (man.ts line 267),
     because his system runs where no built file is held. So the first sum of a head that falls late in a pace finds
     nothing kept and walks the whole way.
  2. Anything of his own slice that changed since the last sum (a look begun, a line begun) is a new key.
  3. Through a laugh the body's share handed to the faces' reader differs on every tick
     (src/scenes/sal/puppet/pose.ts 676 to 692 eases it between two steps of the body), so every drawing of a laugh
     is a first asking. MEASURED beside it: the five "then laugh" rows of tests/men.sipcuts read 43.6, 42.0, 38.3,
     35.0, 40.3 s on e9fbd4a3 (45.5, 44.4, 42.6, 39.1, 45.4 s on 6604b2ff; 14.2, 13.1, 12.9, 11.8, 13.1 s on
     dbdcbcae), where the ten other second-start rows fell to 10.7 to 12.9 s.
- MEASURED beside it in the drawer (the count of readings a drawing, z.sh): on 6604b2ff the worst drawing was drawn
  step 33 of an action (the longest walk); on e9fbd4a3 it is drawn step 1 after a cut (Vince 60, Donnie 128 to 140):
  the first drawing of the new action walks the action before it once, under a key never kept.

UNKNOWN: why Vince's worst fell by 2 and by 4 (90 to 88, 130 to 126) and Donnie's did not move.

UNKNOWN: how long the worst sum takes. No print times one sum. ARITHMETIC ONLY, from the MEASURED means (microseconds
a sum over faces a sum, the counting in it: 88, 72, 70 and 60 microseconds a face): 88 faces about 7.7 ms, 132
about 9.5 ms, 126 about 8.8 ms, 148 about 8.8 ms. A mean cost a face need not hold in the worst sum, and nothing
says the two men's worst sums cannot fall on one tick.

What follows from it, BY READING: lowering the mean (this trial) and lowering the worst sum are two different
things. The worst can only fall by a shorter first walk, which is a change of what the walk is, or of the key, and
is not built.

## 2. Do the 16 failed rows of men.pacestep follow the mean or the worst sum? (B6160 (4))

Neither. MEASURED: the 16 are red on drawn numbers, not on cost and not on a clock.
- 7 rows "the read is made, and its count is the one the row below says": the pins say 9 of 122, 64 of 549, 63 of
  550, 17 of 151, 68 of 606, 65 of 609, 68 of 606 drawn steps over; the read on both tips is 0 over (expected
  '0 of 122' to be '9 of 122', and so on).
- 7 rows marked NOT MET (B3287 (3)), written to fail, which now pass and so read red ("Expect test to fail").
- 2 rows of pinned starts (Donnie cutting sip.1 and sip.3): 3 of the 32 starts read one drawn step later than
  their pins (14 where the pin says 13: the 4th, 12th and 20th).
All 16 are what the pace of 6604b2ff draws, closed NOT MET with that trial. Their words are the same on 6604b2ff
and on e9fbd4a3 outside times (diff 0 lines); the file took 38 s before and 13 s after. No cost of the walk, mean or
worst, turns one of them.

The OTHER 16, the rows red on their own clocks (tests/men.wrists60 seed 1987 and the 15 second-start rows of
tests/men.sipcuts), follow the SUM of the cost over the row, that is the mean, and not the worst sum. MEASURED: where
the mean fell the row turned green (seed 1987 653.6 s to 189.3 s; ten rows 39.3 to 45.6 s down to 10.7 to 12.9 s);
where every drawing is a first asking (the five "then laugh" rows) the mean did not fall and the row stayed red.

## 3. What a stale store would show at the table, and the one read that would catch it (B6160 (6))

"Stale" here: a walk taken from the store for a question that is not the same one, because something the walk
reads is not in the key. The three UNKNOWNs stay UNKNOWN; this says what each would look like.

### The second: headsum.ts, which the game calls, now holds memory between calls

BY READING: what is kept is the paced turn of the shoulders after a walked step (two numbers) and the turns before.
A stale one hands the step summed a turn from another walk. The band bounds how far the paced turn may stand from
it, so the sum's shoulders stand off by no more than the band allows (a quarter of a degree a step for 8 steps, a
degree and a half a step after), for the rest of that pace (33 drawn steps at the most), and are right again at his
next change of action or look.
At the table that would show as:
- the head the game reads standing a little off the head that is drawn: the hands' head ball, the shop's clippers
  and aim, the table's fan (the readers the top of headsum.ts names) would work on a head that is not quite where
  he is seen. How many millimetres of the head a degree of the shoulders is: UNKNOWN. STATED in drawn.ts: the wrist
  goes 6.6 mm for a degree of the shoulders;
- the sum and the drawer saying two different heads on one tick, since each has its own store;
- in the drawer's own store (man.ts): a step of the shoulders' turn larger than the band widens on that step, the
  thing tests/men.pacestep counts, and with it possibly a wrist step over 60 mm, the thing tests/men.wrists60
  counts.

THE ONE READ THAT WOULD CATCH IT: every sum of a head made twice on the same tick, in the game's own order of
calls, over whole nights: once from the store as the game left it, once from a store that holds nothing; the two
held the same to the last bit; the same for the drawer's `drawAt`. That read is NOT BUILT: it needs a test file and
a way to the store from outside, which is a build.

What was read in its place, MEASURED: bar 3a. The trial's tip was compared with 6604b2ff, which keeps nothing, on
every tick of three whole nights (seeds 2, 1987, 3; 71,492, 122,309 and 101,814 ticks), both men: the face, the
wrists, and on every 8th tick the game's head sum of the tick and of the tick after. The sha256 sums are the same
before and after. That is the same comparison in THAT test's order of calls (the drawer on every tick, the sum on
every 8th). In the game's own order (a head summed on about one tick in 40, through the lazy `headDrawn`) it is NOT
READ by name. tests/men.headcost runs the game's own readers but compares counts, not the heads' numbers.
tests/men.headdrawn, which holds the sum near the drawer, is NOT READ on either trial.

### The third: a config, a table or a line's file edited in place is not in the key

BY READING: the key holds WHICH config object and WHICH line files are handed in, not what they hold. After an edit
in place the walk goes on from the turn made with the old numbers until his slice next changes: a number changed
live at the table would seem not to take on his shoulders until his next action or look, 33 drawn steps at the
most, and then take.
BY READING, one pattern, not proof: no file of src/core freezes the config (no `freeze` found), and one search of
src for a write to a field of `c`, `config` or `cfg` found none that is a config (canvases, counters, the talk's
own counts). Whether a test edits one in place between two drawings of the same world: UNKNOWN; the files not read
stay NOT READ by name.

THE ONE READ THAT WOULD CATCH IT: the same double sum as above with, between two drawings of one world, one number
of the config and one of a table changed in place; the two held the same. NOT BUILT.

### The first stays as written

Whether my reading of what the walk reads is whole: UNKNOWN. Bar 3a says no difference showed on three nights in
that test's order of calls, and on nothing else.

## Standing

Nothing is offered while these stand open. 47016648 stays the named hash; nothing named, offered, laid or moved;
the scratch tip and the trials named to no one, on no line. No second build without the lead's word.
