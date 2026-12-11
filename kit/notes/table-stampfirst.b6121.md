# The stamp's narrow way, one line: the forecast and the bars, before any build (the lead's B6121 (3))

Dec 11, 2026, table_builder_twenty. One scratch trial: named, offered and laid to no one. Way 2 stays on
paper. If this way misses a bar I stop, mail the numbers and open nothing wider. Headset: UNKNOWN.

## The base

Cut from 8350a293c2b069bfddf4d8843de5a37f69eb956b, the commit that holds the paper
(kit/notes/table-seed21-reads.b6097.md). Its src is that of 5673a4d542c825082a731452166ccadc50c7f1e1, which
holds the red row (the seed 21 row of tests/table.handsteps.moreseeds.test.ts) and, under it, the fourth build
94f5589136f458af1160a9560f833efccb30f82c over the joined line 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5. The
red row is not on 0743e0b4, so the trial cannot be cut from there. src/scenes/table/handsteps.ts is the same
file on 0743e0b4 and on the base.

## The change, whole

src/scenes/table/handsteps.ts, `stampMen`, line 432: `man.actionSince < first - 1` becomes
`man.actionSince < first`. The words above the function that say "began on `first - 1` or later" are set to
"began on `first` or later". No other line of src. No test line is changed; no pin is written; no bar moves.

What it does, in words: an action of his that began on the tick before the move's first tick is no longer
taken as the move's own. The stamp waits, as it does today for an older action, at most the 4 ticks of one
puppet step, for him to begin one on the first tick or after; if he begins none it takes what he is doing, as
today.

## The bars, as words

1. The found fault, counted again on its night: hand.whole, seed 21, silent lengths. card.6, card.17 and
   card.47 of Sal's deal with first tick 7,353 are stamped "deal the draw" since 7,356 and are not cut before
   7,436. Before: "puff his cigar" since 7,352, cut 7,356.
2. The same three with the men's own givers: Sal's giver answers a touch and a let-go for each, and none of the
   three leaves as drawn before its touch. Before: no steps; they leave on ticks 7,385, 7,391 and 7,397 with
   his nearer hold 71.7, 178.8 and 242.0 mm from them. The distance of his hold on the tick each leaves is a
   print with no bar.
3. The red row: the seed 21 row of tests/table.handsteps.moreseeds.test.ts passes by its own lines as they
   stand (left early 0, over 30 mm at the touch 0, over 60 mm in a tick 0, no move with no steps). Before:
   red, left early 3.
4. The count on the four reads (hand.whole and night.first, seeds 1 to 24, silent lengths and the list read):
   stamps written with an action that began on first less one: 0. Before: 3, 0, 46 and 12 things.
5. Nothing else moves in the stamps: on the four reads every stamp that is not one of those 61 has the same
   kind, seat, action, variant, start, written tick and cut tick before and after (0 differ), and the count
   of stamps is the same (1,481, 1,342, 42,074 and 42,074).
6. Every row that reads the stamp or the cards' leaving, by name, before and after, one file at a time:
   in the table's group: tests/table.handsteps.test.ts, tests/table.handsteps.moreseeds.test.ts,
   tests/table.touchlate.test.ts, tests/table.touchtick.test.ts, tests/table.twonights.test.ts,
   tests/table.turnshort.test.ts; outside it: tests/men.moneyhand.test.ts, tests/men.reach.test.ts,
   tests/men.reachlook.test.ts, tests/men.followhand.test.ts, tests/men.sip.test.ts,
   tests/scene.sal.b720-hand-rule.test.ts, tests/scene.sal.b931-gather.test.ts,
   tests/scene.sal.handsteps.test.ts. The bar: no row that passes before is red after.
7. The table's whole group in one run, before and after: no red but those forecast below.
8. The whole nights as drawn that hold such a move with the list read (seeds 4, 10 and 16): steps over 60 mm
   by the table not more than before.
9. Every other file the same by hash: `git diff --stat` of the base against the build names
   src/scenes/table/handsteps.ts and nothing else. `new WeakMap` in src/scenes/table stays 4; no import from
   src/shop; no line in src/hands.

## Forecast, before any run

- Bar 1: holds. The reason: his actions begin on puppet steps, 4 ticks apart; one that began on first less one
  is followed by the next on first plus 3, inside the wait. In the count every one of the 61 things is cut
  within 8 ticks of its first tick, and the ones printed are cut on first plus 3.
- Bar 2: a touch and a let-go for each: holds. That none leaves before its touch: I do not know; my guess is
  that it holds, as on his deal of the draw before it (touch 7,240, the three leave on 7,249).
- Bar 3: passes. Left early 0. Over 30 mm at the touch: I do not know for a deal stamped three ticks after its
  first tick; my guess is 0. Over 60 mm: 0.
- Bar 4: 0 on all four.
- Bar 5: 0 differ. This is the bar I am least sure of on the whole nights: a wait of three ticks changes
  nothing in the world (the stamp is read for drawing only, STATED by my reading), so I forecast 0.
- Bar 6, before: the seed 21 row red (1 of 4 in its file); tests/men.reach.test.ts 4 red by name; every other
  row of the 14 files passes. After: the seed 21 row passes; tests/men.reach.test.ts the same 4 red; no other
  change. The files outside the group I have not run on this base before: their counts are read, not forecast.
- Bar 7, before: 1 red (the seed 21 row) and 1 expected fail. After: 0 red and 1 expected fail.
- Bar 8, before, read last night on 94f55891, whose src is the base's (git diff): seed 4, 2 steps over 60 mm
  (largest 60.8 mm); seed 10, 3 (61.1 mm); seed 16, 7 (61.0 mm), all in Donnie's "pull in the pot". Those are
  the fan's steps, which this base does not cure and this way does not touch. After: 2, 3 and 7 again, or
  fewer; I do not know whether one of the four moves it turns holds a step over 60 mm.
- Bar 9: one file.

## What is NOT claimed

That a hand is at the things of the other 58 on their nights as drawn: read on seed 21's hand only. That no
wrong action begins on the first tick or after it: 0 read on these nights, not guarded by this way.
