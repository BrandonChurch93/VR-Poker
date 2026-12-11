# The stamp's narrow way: the read, bar by bar (the lead's B6121 (3))

Dec 11, 2026, table_builder_twenty. A scratch trial: named, offered and laid to no one. A read on scratch
calls no bar of record MET. Headset: UNKNOWN against every time below. One process at a time throughout.

Before: 1a91aa96c63eb245c29101c11b2388ab61195f72 (the paper's commit; its src and tests are those of the base
8350a293). After: 3370f4c608e1ed7eefe05b9f2c136648312ce02b (the build). The bars and the forecast are
kit/notes/table-stampfirst.b6121.md, pushed at 1a91aa96 before the build. All below MEASURED unless marked.

## Misses first

- Bar 9 as worded reads two names, not one: `git diff --stat` 8350a293 to 3370f4c6 names
  src/scenes/table/handsteps.ts (2 lines in, 2 out) and the paper itself, kit/notes/table-stampfirst.b6121.md.
  I did not foresee the paper in my wording. 1a91aa96 to 3370f4c6 names handsteps.ts alone. tests: the same.
  `new WeakMap` in src/scenes/table 4; src/hands and src/shop not touched; no import from src/shop.
- My forecast WRONG: tests/men.reach.test.ts reads 10 of 10 pass alone on the base and on the build, where I
  forecast 4 red by name.
- My paper's words WRONG on bar 8's before: I wrote that the steps over 60 mm on seeds 4, 10 and 16 are all in
  Donnie's "pull in the pot". On seed 4 one of the 2 is a card sent as a deal with Sal doing "idle". It reads
  the same before and after; this way does not turn it. Whose hand that card is, by name: NOT READ.
- No bar missed on a number.

## The bars

| bar | before | after | forecast | read |
|---|---|---|---|---|
| 1. seed 21, hand.whole, silent lengths: the stamp of card.6, card.17, card.47 (first tick 7,353) | "puff his cigar" since 7,352, written 7,353, cut 7,356 | "deal the draw" since 7,356, written 7,356, cut 7,436 | holds | MET on scratch |
| 2. the same three with Sal's own giver | no steps; leave as drawn on 7,385, 7,391, 7,397 | touch 7,376 for each; let-go 7,416, 7,444, 7,476; all three leave on 7,385 | a touch and a let-go: holds; none before its touch: a guess, holds | MET on scratch |
| 3. the seed 21 row of tests/table.handsteps.moreseeds.test.ts | red: left early 3, over 30 mm at the touch 3 (farthest 316.8 mm) | passes: left early 0, over 30 mm 0 (farthest 20.0 mm), over 60 mm 0 (longest 50.0 mm) | passes | MET on scratch |
| 4. stamps with an action begun on first less one, four reads | 3, 0, 46, 12 things | 0, 0, 0, 0 | 0 | MET on scratch |
| 5. every other stamp, by a dump set side by side | 1,481, 1,342, 42,074, 42,074 stamps | the same counts; of the others (1,478, 1,342, 42,028, 42,062) differing in kind, seat, action, variant, start, written tick or cut tick: 0, 0, 0, 0 | 0 | MET on scratch |
| 6. the 14 files, one at a time, 93 rows | 92 pass, 1 red (the seed 21 row) | 93 pass, 0 red | the seed 21 row turns; men.reach 4 red (WRONG: 10 of 10 pass) | MET on scratch |
| 7. the table's group in one run, 87 files, 1,055 rows | 1 red (the seed 21 row), 1,053 pass, 1 expected fail; 682.6 s | 0 red, 1,054 pass, 1 expected fail; 683.3 s | as read | MET on scratch |
| 8. whole nights as drawn, list read, seeds 4, 10, 16: steps over 60 mm by the table | 2, 3, 7 (largest 60.8, 61.1, 61.0 mm), read on 94f55891, whose src is the base's | 2, 3, 7 (largest 60.8, 61.1, 61.0 mm) | 2, 3, 7 again or fewer | MET on scratch |
| 9. every other file the same | | two names as worded; one of src; see above | one file | as worded NOT MET: 2 names against 1 |

The four reads of bars 4 and 5, in order: hand.whole silent lengths; hand.whole with the sound's list read;
night.first silent lengths; night.first with the list read; seeds 1 to 24 each.

## Prints with no bar

- Bar 2: Sal's nearer hold from the drawn card on the tick each leaves: 51.2, 50.4 and 48.9 mm (before 71.7,
  178.8 and 242.0 mm; on his deal of the draw before it, first tick 7,217, 33.8 to 36.3 mm). At the touch
  (7,376) his left hold is 105.6, 104.2 and 101.2 mm from the drawn card (on his deal before it, touch 7,240,
  89.9 and 85.9 mm on the two printed). Largest step of the three as drawn after leaving: 47.2, 48.7 and
  48.3 mm.
- The stamp is cut on 7,436, the tick he goes to "idle"; the giver's let-go for card.17 and card.47 is 7,444
  and 7,476, after it. On that I say nothing but the numbers.
- What the 61 turned to, each begun and written on first plus 3, none written with an action begun before
  first, none cut within 8 ticks of first:
  hand.whole silent, 3: deals to "deal the draw".
  night.first silent, 46: 23 deals to "deal the draw"; 2 antes to "ante"; 1 call to "call"; 19 of a top-up to
  "top up"; 1 ante (seed 15, first 25,881) to "top up".
  night.first list read, 12: 6 deals to "deal the draw"; 1 ante to "ante"; 5 of a fold to "fold".
  "top up" on an ante is on my list of the kind's own with the doubt written beside it (paper of 8350a293).
- Bar 6, a second road: in 13 of the 14 files every printed line is the same before and after, run times set
  aside (0 lines differ); in tests/table.handsteps.moreseeds.test.ts seeds 10, 11 and 15 print the same line
  and seed 21's differs.
- Bar 7, the group's printed lines set side by side: 65 lines of the before and 56 of the after have no
  twin. Those I read carry seed 21's row, a time in ms, megabytes, V8's own count, or a row vitest shows only
  when slow. Not every one was read.
- Bar 8, a second road: the three MEASURED lines of each night are the same to the letter before and after
  on seeds 4, 10 and 16.
- Times, this machine, one run at a time (heartbeats and pushes beside): the count probe 2 min for hand.whole and 8.4 to 9.1 min for
  night.first, 24 seeds; the 14 files alone 27.6 min on the base, 27.4 min on the build; the three nights
  6.9, 4.9 and 6.6 min. Headset: UNKNOWN.

## What is NOT claimed, and NOT READ

- That a hand is at the things of the other 58 on their nights as drawn: read on seed 21's hand only.
- That no wrong action begins on the first tick or after it: 0 read on these nights; this way does not guard it.
- Seeds past 24; browser files; the headset; the group or any row on the joined line 0743e0b4 with this change
  alone (the base holds the fourth build and the red row, which are not on that line).
- The fault found (B6121 (4)): on its night, silent lengths, the three cards now leave nine ticks after a
  touch of Sal's own giver. Whether that is called turned is the lead's.

## Where the logs are

Branch stills/table_builder_twenty, stills/table_builder_twenty/b6121/: zz_s21men.*, zz_s21count.*, dump.*.gz,
file.*, group.*, loose.3370f4c6.*, and tools/.
