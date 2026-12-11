# The two reads owed on the stale stamp's names (seeds 22 and 19), and which line gives the larger step on ticks four apart (B6212 (3), (4))

Dec 11, 2026, table_builder_twenty. Scratch only: named, offered and placed to no one. Headset: UNKNOWN.
A finding, not a mend; nothing is built here.

## The two reads (run on cebf7701ca02597cc7eae785a15936db7a01bcb4, clean, one after the other, nothing beside)

Started 6:12:21 AM MT, before B6212 came; the forecast is in kit/notes/table-stalestamp-names.b6193.md.

| point forecast | seed 22, card.28 | seed 19, card.5 and card.37 | held |
|---|---|---|---|
| the card is Donnie's, where man, spot fan | yes | yes, both | yes |
| its stamp is Sal's "deal the draw", cut and not written again | first 12,165, cut 12,248 | first 60,804, cut 60,884, both | yes |
| its place in the world steps 0.0 mm on the ticks read | 0.0 mm, ticks 13,176 to 13,196 | 0.0 mm, ticks 61,964 to 61,984 | yes |
| the nearest hold is Donnie's | Donnie L, 66.5 mm | Donnie L, 66.5 and 68.0 mm | yes |
| Donnie does "pull in the pot" | since 13,168 | since 61,956 | yes |
| the step over 60 mm | 60.5 mm on tick 13,188 | 60.9 and 60.1 mm on tick 61,976 | as counted |

So all 4 of the 35 steps the probe named "Sal doing idle, sent as deal" are cards of Donnie's fan, drawn in
his hand, with a stale stamp of Sal's deal on them. No step of the 35 is a card of Sal's. MEASURED.
Logs: stills/table_builder_twenty/b6193/s22card.oncebf7701.log and s19card.oncebf7701.log.

## Which line gives the larger step on ticks four apart (by file and by the logs on file; no run)

By file (line numbers on 3370f4c6 and cebf7701; on 0743e0b4 in brackets):

- config/showcase.json, lines 640 and 642: tickHz 60, puppetStepHz 15. A man's built body takes a new pose on
  one tick in four.
- src/scenes/table/draw.ts, carryFan, line 1843 [1833]. Line 1904 [1886] places a card going down between its
  place in the row and its place in his hand OF THIS TICK, at the share of the way left.
- draw.ts line 1916 [1898]: the share gone is `fanWayShare(held.fanFlipTicks(...))`; src/scenes/table/cards.ts
  line 926 [914]: `(ticks + 1) / 12`. One twelfth goes on every tick, and one twelfth is gone on the laying
  tick itself.

So on three ticks of four the card goes a twelfth of its way and no more. On the fourth the hand steps too,
and the card takes the share of the hand's step that is left with its twelfth. He lays his fan down on a
tick his body steps, so on that tick it takes eleven twelfths of the hand's step and a twelfth of the way.

By the logs (MEASURED, the drawn step of the card, mm):

| | in his hand, ticks four apart | three between | the laying tick | three after | fourth | three after | fourth |
|---|---|---|---|---|---|---|---|
| seed 4, card.47 | 0.6, 0.6, 43.7 | 0.0 | 60.3 (tick 111,364) | 26.9 each | 44.4 | 25.6 each | 30.8 |
| seed 22, card.28 | 0.2, 0.2, 45.0 | 0.0 | 60.5 (tick 13,188) | 24.6 each | 43.6 | 23.1 each | 28.9 |
| seed 19, card.5 | 0.4, 0.4, 45.2 | 0.0 | 60.9 (tick 61,976) | 24.2 each | 43.9 | 22.6 each | 28.7 |

Does the man's drawn hand step on those ticks: yes. While the card is in his hand its distance to his left
hold does not change (67.1, 66.5 and 66.5 mm) and it goes 43.7, 45.0 and 45.2 mm on the body's tick before
the laying and 0.0 mm on the three ticks between: it goes with the hand, and the hand goes on one tick in
four. A second reckoning of the laying tick: 11/12 of 45.0 mm is 41.3 mm; with a twelfth of 24.6 mm that is
between 48.1 mm (at right angles) and 65.9 mm (in one line); 60.5 mm lies between. The hold's own step on the
laying tick is not in these three logs; on seed 10 it was printed, 46.0 mm against a card's 61.1 mm
(kit/notes/table-fandown-handstep.b5949.md on agent/blender-table-trial-fanlate).

A correction of my 6:11 AM mail: I wrote the share's line as 1917; on that tree it is 1916 (1917 is its
place on a159ce21).

## What a159ce21 and 2a58bbd1 change in that drawing (from my notes and by diff)

- a159ce21: 11 lines added and 3 taken out, in two files. cards.ts gets `fanWayShareDown(ticks) = ticks / 12`
  (line 934): 0 on the laying tick. draw.ts, the share's line: the way down reads it, the way up keeps
  `fanWayShare`. So on the laying tick the card goes with the hand alone and its way begins a tick later.
  MEASURED on it: 0 steps over 60 mm on each of the nine nights that had them, the largest 58.6 mm
  (58.9 mm on seed 10).
- 2a58bbd1 changes no line of the drawing. Over a159ce21 it changes tests/table.carryfan.test.ts (43 lines
  added, 3 taken out, in two commits) and adds three notes. The nine nights read on it are the same numbers.

## Why neither stands on a tip

- `fanWayShareDown` is on none of 0743e0b4, 9b6eac12, 94f55891, 3370f4c6 (MEASURED, 0 lines each).
- a159ce21 turns tests/table.carryfan red, 2 of 2, with the words that file has on the joined line: its rows
  read the twelfth on the laying tick. A test line is not changed and no bar moves without the lead's word.
- The rows are reworded on scratch only (aefc6df97, 2a58bbd1), and the lead's ruling on them is that nothing
  is named, offered or placed. The nine nights owed before any naming were read (cf0070a2). No word since
  has named the trial (STATED, by my notes).
- The trial was built over the fourth build (94f55891), which is on scratch too. The fan's change alone over
  0743e0b4 is a tree that is not made and not read.

## The 35 steps: one cause or more (by the logs on file; no run)

The 35 are all cards, on 13 ticks of 9 nights of 94f55891, every tick a multiple of four, 2 to 5 cards a
tick, 60.0 to 61.2 mm:

| seed | tick | cards | mm | the laying tick read by a narrow print |
|---|---|---|---|---|
| 4 | 111,364 | 2 | 60.3 to 60.8 | yes, today (20 ticks after "pull in the pot" began) |
| 6 | 85,744 | 3 | 60.2 to 61.0 | not read |
| 10 | 99,360 | 3 | 60.2 to 61.1 | yes, on 3d532969 (table-fandown-handstep.b5949.md; 20 ticks after) |
| 16 | 14,772 | 5 | 60.0 to 61.0 | yes (tests/table.fandown, d69238e8) |
| 16 | 59,440 | 2 | 60.3 to 60.8 | not read |
| 17 | 61,452 | 2 | 60.3 to 60.7 | not read |
| 17 | 78,864 | 2 | 60.1 to 60.6 | not read |
| 18 | 24,076 | 4 | 60.1 to 61.2 | not read |
| 19 | 18,896 | 3 | 60.1 to 60.9 | not read |
| 19 | 61,976 | 3 | 60.1 to 60.9 | yes, today (20 ticks after) |
| 22 | 13,188 | 2 | 60.0 to 60.5 | yes, today (20 ticks after) |
| 24 | 111,568 | 2 | 60.3 to 60.7 | not read |
| 24 | 114,108 | 2 | 60.3 to 60.8 | not read |

First road: on 5 of the 13 ticks (15 of the 35 cards) a narrow print shows the tick is the laying tick of
Donnie's fan in "pull in the pot". On the other 8 ticks (20 cards) the whole-night logs name the man and
what he does and no more: Donnie, "pull in the pot", on every one.

Second road: from 94f55891 to a159ce21 the only lines of src that change are the 8 in cards.ts and the 6 in
draw.ts that give the way down no share on the laying tick (MEASURED by diff). On 2a58bbd1, which has the
same src, the same nine nights read 0 steps over 60 mm (0 lines in each of the nine logs). So all 35 go
with that one change.

By sum, on a later fourth tick of the way down the card takes eight twelfths or fewer of the hand's step:
44.4, 43.6 and 43.9 mm read today, under 60.

So: one cause for all 35 by the second road; the laying tick itself is read on 5 ticks of 13 and is NOT READ
on the other 8.

## B6247 (2): one night, one seed, for the laying tick. Words and forecast, pushed before the run

Dec 11, 2026 (a time stood here first, "7:30 AM MT", that was not read from a clock: struck; this part was
pushed at 3a0137f2 before the run's START, 7:28:02 AM MT). The lead's word is for ONE night of ONE seed. The 8 ticks no log holds lie on six
seeds (6: 85,744; 16: 59,440; 17: 61,452 and 78,864; 18: 24,076; 19: 61,976; 24: 111,568 and 114,108), so
one night reads 2 of the 8 at the most. The night read is seed 17 (two ticks, the earlier pair). The other 6
ticks on 5 seeds stay NOT READ.

The read: on 94f55891 (the tree of the 35 steps), detached, 0 changes, one process, nothing beside; the
probe is tests/table.loosesteps of bfa3d3fa as zz_s4card had it, with prints in two windows (ticks 61,425
to 61,457 and 78,837 to 78,869) for card.4, card.11, card.8 and card.15, and a line of its own that stops
the night at tick 78,870. No src line is touched; the probe is copied in, run and taken out; status 0 after.

FORECAST
- The four steps print again as on the log of Dec 10: tick 61,452 card.4 60.3 mm and card.11 60.7 mm; tick
  78,864 card.8 60.6 mm and card.15 60.1 mm, each "Donnie doing pull in the pot".
- On both ticks Donnie's "pull in the pot" began 20 ticks before (61,432 and 78,844), as on the 5 ticks read.
- On both ticks the world's own step of each of the four cards is 0.0 mm, and the card is in Donnie's fan
  (fanSeat Donnie) on the tick before: the step is the fan's laying, as drawn.
- The probe's own row goes red by my stop line (the night is not played to its end): a print, no bar.
  Exit 1. About 4.5 minutes (3 to 6). Headset: UNKNOWN.
- A miss on any of these is said first, with numbers. No bar is called MET by this read.

### The read (seed 17 on 94f55891, 0 changes before, status 0 after, START 7:28:02 AM, END 7:32:02 AM MT)

Miss first: I named the wrong word in the forecast. The cards' data has no `fanSeat` on these ticks (it
prints undefined); that the card is in his fan reads as `where man, spot fan, seat Donnie`. No other miss.

MEASURED, as forecast:
- The four steps again: tick 61,452 card.4 60.3 mm and card.11 60.7 mm; tick 78,864 card.8 60.6 mm and
  card.15 60.1 mm, Donnie doing "pull in the pot".
- Donnie's "pull in the pot" began on ticks 61,432 and 78,844: 20 ticks before each step.
- On each of the two ticks the world's own step of the stepping card is 0.0 mm; on the tick before, its
  drawn step is 0.0 mm and it is where man, spot fan, seat Donnie, 66.5 to 67.1 mm from Donnie's left hold.
- The probe's own row red by my stop line at tick 78,870 (the night not played to its end): a print, no
  bar. Exit 1. 4 min 0 s (forecast about 4.5). Headset: UNKNOWN.

So the laying tick is now read by print on 7 of the 13 ticks (19 of the 35 cards). NOT READ: the other 6
ticks on 5 seeds (6: 85,744; 16: 59,440; 18: 24,076; 19: 61,976; 24: 111,568 and 114,108), 16 cards. The
second road (the nine nights read 0 on 2a58bbd1) stands for all 35. No bar is called MET.
Log: branch stills/table_builder_twenty, stills/table_builder_twenty/b6247/s17lay.on94f55891.log, with the
probe zz_s17lay.test.ts and run17.sh.

## B6254 (4): the laying tick on the 6 ticks not read, 5 nights. Words and forecast, pushed before the runs

A slip of mine, set right first: in the two lists above and in my mails of 7:35 and 7:37 AM the tick not read
on seed 19 is named 61,976. That tick WAS read by a narrow print (the table's row says so). The tick of seed
19 that no narrow print holds is 18,896 (card.1, card.32, card.33; the log of Dec 10). The count stands: 6
ticks on 5 seeds, 16 cards. The 6 are: seed 6: 85,744; seed 16: 59,440; seed 18: 24,076; seed 19: 18,896;
seed 24: 111,568 and 114,108.

The read: on 94f55891, detached, 0 changes, ONE process at a time, nothing beside, the tree's status read
after each night; the same probe as for seed 17 (zz_s17lay.test.ts, no line of it changed), its prints in a
window of 27 ticks before to 5 after each tick, its stop line 6 ticks after the night's last tick. Order:
seeds 19, 18, 16, 6, 24. No src line is touched.

FORECAST
- The 16 steps print again as on the logs of Dec 10: seed 19 tick 18,896 card.1 60.1, card.32 60.9, card.33
  60.5 mm; seed 18 tick 24,076 card.3 60.7, card.17 61.2, card.24 60.3, card.32 60.1 mm; seed 16 tick 59,440
  card.30 60.8, card.31 60.3 mm; seed 6 tick 85,744 card.0 61.0, card.20 60.6, card.32 60.2 mm; seed 24
  tick 111,568 card.5 60.7, card.13 60.3 mm and tick 114,108 card.40 60.8, card.42 60.3 mm; each "Donnie
  doing pull in the pot".
- Donnie's "pull in the pot" began 20 ticks before each: 18,876; 24,056; 59,420; 85,724; 111,548; 114,088.
- On each tick the world's own step of each stepping card is 0.0 mm; on the tick before its drawn step is
  0.0 mm and it reads where man, spot fan, seat Donnie.
- Each night's own row red by my stop line: a print, no bar. Exit 1 each, status 0 after each.
- Time, by the seed 17 run's 3.04 ms a tick: about 1.0, 1.2, 3.0, 4.4 and 5.8 minutes, about 15.5 minutes
  in all (12 to 20). Read with nothing beside. Headset: UNKNOWN.
- What these runs cannot show: a pile at the keys' kept place. Each night is stopped at its tick, long
  before its end, and the probe has no line on the keys. That stays UNKNOWN by name.
- A miss on any of these is said first, with numbers. No bar is called MET by this read.

### The read (five nights on 94f55891, forecast 280361ef713e7211ea0d03025f62bd4fc32c33e6 pushed first)

Dec 11, one process at a time, each HEAD named in its log with 0 changes before the probe was laid, the
tree's status 0 after each: seed 19 7:50:15 to 7:51:09 AM, seed 18 7:51:09 to 7:52:14, seed 16 7:52:15 to
7:55:11, seed 6 7:55:11 to 7:59:18, seed 24 7:59:18 to 8:04:46 AM MT. Disk 2,309 MB after. Read beside one
mail's send, one heartbeat push and the reading of the finished logs; no other run. Headset: UNKNOWN.

Misses: none.

MEASURED, as forecast, on all 6 ticks and all 16 cards:
| seed | tick | cards, drawn step in mm | Donnie's "pull in the pot" since | world's step on the tick | the tick before |
|---|---|---|---|---|---|
| 19 | 18,896 | card.1 60.1, card.32 60.9, card.33 60.5 | 18,876 | 0.0 mm each | drawn 0.0, where man, spot fan, seat Donnie |
| 18 | 24,076 | card.3 60.7, card.17 61.2, card.24 60.3, card.32 60.1 | 24,056 | 0.0 mm each | the same |
| 16 | 59,440 | card.30 60.8, card.31 60.3 | 59,420 | 0.0 mm each | the same |
| 6 | 85,744 | card.0 61.0, card.20 60.6, card.32 60.2 | 85,724 | 0.0 mm each | the same |
| 24 | 111,568 | card.5 60.7, card.13 60.3 | 111,548 | 0.0 mm each | the same |
| 24 | 114,108 | card.40 60.8, card.42 60.3 | 114,088 | 0.0 mm each | the same |
Each 20 ticks after the action began. On the tick before, the 16 cards lie 66.5 to 69.3 mm from Donnie's
left hold.
- Second road for the steps: the lines of steps over 60 mm in today's five logs against the whole-night logs
  of Dec 10 up to each stop: 3, 4, 7, 3 and 4 lines, 0 differ (seed 16's 7 hold the 5 of tick 14,772).
- Each night's own row red by my stop line: a print, no bar. Exit 1 each.
- Time: 54 s, 65 s, 2 min 56 s, 4 min 7 s, 5 min 28 s; 14 min 31 s in all (forecast about 15.5, 12 to 20).

So the laying tick is read by a narrow print on 13 of the 13 ticks, 35 of the 35 cards: 8 ticks on 94f55891
by this probe (seed 17's two and these six), the other 5 as the table above names them. On every one the
step is 20 ticks after Donnie's "pull in the pot" began. No bar is called MET; the 35 steps stay NOT MET on
94f55891 by name.
NOT READ by these runs: a pile at the keys' kept place (each night is stopped at its tick; the probe has no
line on the keys). Logs, runner and reader: branch stills/table_builder_twenty, folder b6254/.
