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
