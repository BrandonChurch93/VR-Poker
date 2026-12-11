# The fourth build, off the joined line 0743e0b4: paper before any number (the lead's B6012)

Written Dec 10, 2026, after 7:12:49 PM MT (clock MEASURED). Headset: UNKNOWN. Named, offered and laid to
no one.

## Where it stands

- (a) The joined line's ref, read by ls-remote: agent/whole-game-upper =
  0743e0b4e5e8990add0835022de9bcdd1b7c9ec5 (MEASURED). Its parents are 3d532969 and b263872d.
- (b) 0743e0b4 against 3d532969: one file, src/scenes/table/cards.ts, lines 1311 and 1336 (Sal's fan,
  `salFanUp`). The build changes cards.ts lines 496 to 511 (`gatherCards`), onmove.ts and draw.ts. They do
  not touch: some 800 lines apart in cards.ts, other files otherwise. src and tests of 0743e0b4 are those
  of b263872d to the byte (MEASURED, `git diff --quiet`).
- B6012 reached me at 7:10 PM MT. Before it, at 7:07 PM, a fourth build b44c7c6425fef03ade7af9767402dcfb6fc25a68
  was already pushed on agent/blender-table-trial-handseeds, over 3d532969. It stays there, read no
  further. What was read on it (tsc 0; three row files 23 of 23; the wider probe on seeds 1 to 24, 0 moves
  over 60 mm) is a made-up giver's or no giver's and rules nothing (B6012 (2)).

## What the build is

Two mends, both the table's own files, brought onto a new scratch branch off 0743e0b4:
1. The wait (the third build, onmove.ts and draw.ts): while a card waits for his action it gives up no
   more than 50 mm of the world's way and 40 mm of the way as drawn, a tick.
2. The gather's stamp (cards.ts, `gatherCards`): each fan is read once before any card is taken out of
   it, so a card gathered from a fan is drawn as the card of the fan it was in. Cause by print:
   kit/notes/table-gatherslot.b5949.md on agent/blender-table-trial-handseeds.

## The bars, in words. Every night is a whole night with the men's own givers.

Red first, on 0743e0b4 itself, before the build is read:
- R1. The whole night of seed 17: Sal's "gather the cards" has a step over 60 mm (61.7 mm at tick 61,553
  on 3d532969; to be read on 0743e0b4).
- R2. The whole night of seed 18: the steps of card.42 and card.32 on tick 24,356 are read (56.9 and
  50.5 mm on 3d532969); the night's steps over 60 mm are counted by name.
- R3. tests/table.gatherslot (no giver) is red on seed 15; tests/table.handsteps.moreseeds (a made-up
  giver) is red. These two rule nothing alone.

The build:
1. Seed 17, whole night: 0 steps over 60 mm in Sal's "gather the cards".
2. Seed 18, whole night: 0 steps over 60 mm in Sal's "gather the cards"; card.42 and card.32 on tick
   24,356 step no more than they do on 0743e0b4.
3. Seeds 17 and 18: the steps over 60 mm that are left are no more than on 0743e0b4, tick for tick.
4. Seeds 10, 11, 15 and 19, whole nights: no more steps over 60 mm than on fef89216 (3, 0, 0 and 6), and
   the largest step of the table no larger than there. (fef89216's src is 0743e0b4's with the third
   build on it.)
5. Seeds 1 to 9, 12 to 14 and 16, whole nights: no more steps over 60 mm than on fef89216 (15 on seeds 4,
   6, 10 and 16 together; 0 on the others).
6. Seeds 20 to 24, whole nights, read on no tree before: every step over 60 mm is named; any that is not
   on a tick of Donnie's "pull in the pot" is red, and that night is then read on 0743e0b4 too.
7. The table's group on the build: nothing red that is not red on 0743e0b4. The three row files
   (tests/table.gatherslot, tests/table.handsteps.moreseeds, tests/table.handsteps) pass; they are a
   made-up giver's or no giver's and are carried as such.
8. tsc 0; `new WeakMap` in src/scenes/table stays 4; src/scenes/table opens no import from src/shop.

Donnie's "pull in the pot" steps over 60 mm are another fault, NOT MET by name (tests/table.fandown, not
in this build), and are counted but not mended here.

Any bar NOT MET is reported with its numbers only. No bar is moved; 60 mm stays. No test line of another
row is changed. Disk is printed before each run; one run at a time.

Order of the reads: R3, R1, R2 on 0743e0b4; the build; then bars 8, 7's three rows, 2, 1, 3, 4, 7's group,
5, 6.

## The reads on the build 94f5589136f458af1160a9560f833efccb30f82c (Dec 10, 2026, 7:15 to 10:46 PM MT)

Named, offered and laid to no one. All MEASURED on this machine from a clean checkout, the men's own
givers, every thing as drawn, one run at a time. Headset: UNKNOWN against every number.

Red first, on 0743e0b4 (7:14 to 7:30 PM): R3 tests/table.gatherslot red on seed 15 (3 of 4 pass),
tests/table.handsteps.moreseeds 3 of 3 red; R1 seed 17: 5 steps over 60 mm, one of them Sal's "gather the
cards" (61.7 mm, tick 61,553, card.38); R2 seed 18: 4, all "pull in the pot" on tick 24,076; card.42 and
card.32 on tick 24,356 step 56.9 and 50.5 mm.

| bar | read | |
| --- | --- | --- |
| 8 | tsc 0; `new WeakMap` 4; imports from src/shop 0 | MET |
| 7 | the five row files 30 of 30; the group (8:10:11 to 8:21:54 PM, beside light git reads) 87 files, 1,054 rows, 1,053 pass, 1 expected fail, 0 red. The group on 0743e0b4: NOT READ by me | MET by 0 red |
| 2 | seed 18: 4 steps over 60 mm, none in "gather the cards", the same ticks as on 0743e0b4; card.42 and card.32 on tick 24,356 step 40.0 and 40.0 mm | MET |
| 1 | seed 17: 4 steps over 60 mm, none in "gather the cards" (0743e0b4: 5) | MET |
| 3 | seeds 17 and 18: what is left is "pull in the pot", no more than on 0743e0b4 | MET |
| 4 | seed 10: 3, largest 61.1 mm (fef89216: 3, 61.1); 11: 0, 57.7 (0, 57.7); 15: 0, 57.7 (0, 57.7); 19: 6, 60.9 (6, 60.9) | MET |
| 5 | 13 whole nights, 9:11:29 to 10:12:13 PM, below | MET; seed 2 by its 0 alone |
| 6 | 5 whole nights, 10:12:24 to 10:37:03 PM, below | NOT MET on seed 22, numbers below |

Bar 5, steps over 60 mm by the table and the largest step (fef89216's log beside it):
- seed 1: 0, 58.6 mm, tick 8,144, stack.Vince.11, Vince "ante" (the same)
- seed 2: 0, 58.6 mm, tick 16,096, stack.Vince.5, Vince "ante" (no log on fef89216: UNKNOWN there)
- seed 3: 0, 59.7 mm, tick 53,912, card.49, Sal "lean back" (the same)
- seed 4: 2, 60.8 mm, tick 111,364, card.11, Donnie "pull in the pot"; the other is printed "Sal idle, sent
  as deal" (the same 2, the same line)
- seed 5: 0, 58.6 mm, tick 27,144, stack.Sal.12, Vince "ante" (the same)
- seed 6: 3, 61.0 mm, tick 85,744, card.0, Donnie "pull in the pot" (the same 3)
- seed 7: 0, 58.6 mm, tick 27,192, stack.Vince.11, Vince "ante" (the same)
- seed 8: 0, 58.6 mm, tick 68,944, stack.Sal.14, Vince "ante" (the same)
- seed 9: 0, 58.6 mm, tick 42,476, stack.Vince.8, Vince "ante" (the same)
- seed 12: 0, 58.6 mm, tick 13,592, stack.Vince.13, Vince "ante" (the same)
- seed 13: 0, 57.7 mm, tick 9,380, stack.Vince.11, Vince "call" (the same)
- seed 14: 0, 56.1 mm, tick 15,912, stack.You.4, Vince "raise" (the same)
- seed 16: 7, 61.0 mm, tick 14,772, card.24, Donnie "pull in the pot" (the same 7)

Bar 6, read on no tree before:
- seed 20: 0, 58.6 mm, tick 31,620, stack.Vince.1, Vince "ante"
- seed 21: 0, 57.7 mm, tick 7,800, stack.Vince.11, Vince "call"
- seed 22: 2: one a card in Donnie's "pull in the pot"; one printed "Sal idle, sent as deal", 60.5 mm, tick
  13,188, card.28. By the bar's words the second is red. Read on 0743e0b4 too (10:37:27 to 10:41:56 PM):
  the same 2, the same 60.5 mm, tick and card. It is not this build's.
- seed 23: 0, 59.8 mm, tick 22,284, card.28, Sal "fold", on a path
- seed 24: 4, all Donnie "pull in the pot", largest 60.8 mm, tick 114,108, card.40

Two narrow reads on the build (tools/zz_loosep, one card, tick by tick):
- Seed 22, card.28, ticks 13,176 to 13,192: the card is in a hand in the world (its world place 999 mm up,
  at x 461 mm), not on a way of Sal's deal; the print names Sal from the card's old stamp (Sal, deal, touch
  12,188). Its steps as drawn: 45.0 mm on tick 13,184, 0.0 on the three after, 60.5 mm on 13,188, then 24.6,
  24.6, 24.6 and 43.6 mm. That is the run of the fan's way down in kit/notes/table-fandown-handstep.b5949.md
  (a hand's step on every fourth tick, the way's start on one of them, about 24 mm a tick between). Whose
  hand it is and what he plays on that tick: NOT READ. So the print's "sent as deal" on seeds 4 and 22 is a
  name, and whether seed 4's is the same run: NOT READ.
- Seed 3, card.49, ticks 53,902 to 53,916 (the 59.7 mm): the card is in Sal's hand in the world (1,001.7 mm
  up), on no way. As drawn it steps on every fourth tick alone: 26.9, 46.7, 59.7 and 32.1 mm on ticks
  53,904, 53,908, 53,912 and 53,916, 0.0 mm between, while Sal does "lean back" (since 53,896). What sets
  it is his hand's own step of that tick with the card in it; no way of the table's is in it. The same
  number on fef89216.

One thing my lists carried wrong: "15 of pull in the pot on seeds 4, 6, 10, 16" is 14 printed "pull in the
pot" and 1 printed "Sal idle, sent as deal" (seed 4).

Not read: the group on 0743e0b4; seeds past 24; a browser; the headset.
