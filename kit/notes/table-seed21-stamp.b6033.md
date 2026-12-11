# Seed 21 as a row of its own: red by three cards that leave before the hand (numbers and cause, no mend)

Dec 11, 2026, table_builder_twenty. Scratch only, named, offered and laid to no one. The made-up giver's
numbers rule nothing (B6012); this is a read. Headset: UNKNOWN.

## What was run

The row (B6033 (6)): tests/table.handsteps.moreseeds.test.ts with seed 21 as a row of its own beside the
standing list, commit 5673a4d542c825082a731452166ccadc50c7f1e1 over 94f5589136f458af1160a9560f833efccb30f82c
(the fourth build), run once from that commit with nothing changed. tsc 0.

## What it reads (MEASURED)

- The file: 4 rows, 3 pass (seeds 10, 11, 15, as before), 1 red (seed 21): "expected 3 to be +0", the bar
  "nothing leaves before the hand is at it".
- My forecast, written in the commit before the run, was 0 moves over 60 mm. That part holds: 0 over 60 mm,
  the longest step 50.0 mm (card.4, Donnie discard, tick 7,220). The red is by another bar of the row, and I
  did not forecast it.
- Seed 21, hand.whole, the made-up giver: 52 moves; left early 3; over 30 mm at the touch 3, the farthest
  316.8 mm; over 60 mm in a tick 0.
- The three, by a probe that adds prints to the row's own reader: card.6, card.17 and card.47, Sal's deal
  of three cards to Vince in the draw (places 1, 2 and 3 of 3). The move's first tick 7,353. At tick 7,357
  they are 46.1, 46.9 and 46.7 mm from the move's start, drawn as going; the made-up touches are ticks 7,361,
  7,365 and 7,369, and there the cards are 201.8, 306.1 and 316.8 mm from the hold.
- Their stamp: action "puff his cigar", variant 2, begun tick 7,352; written tick 7,353; cut tick 7,356.
  Sal's "deal the draw" begins tick 7,356.
- The same three, with the same numbers, on the joined line 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5 (the
  same probe): not the fourth build's making. There seed 21 also has its one move over 60 mm (62.2 mm,
  card.4, Donnie discard, tick 7,221), which the fourth build takes to 50.0 mm.
- Seeds 1 to 24 by the same probe on 5673a4d5: left early 0 and over 30 mm at the touch 0 on 23 nights;
  seed 21 alone has the three. Over 60 mm in a tick: 0 on all 24.

## The cause, in words (by the prints and by src/scenes/table/handsteps.ts; no mend)

`stampMen`, line 432: an action of the man's that began on the move's first tick less one, or later, is
taken as the move's own and written at once; otherwise the stamp waits for him to begin one. On seed 21
Sal begins "puff his cigar" on tick 7,352 and the deal's cards leave the deck on tick 7,353: the puff is
taken as the deal's action, at once. His "deal the draw" comes three ticks after. Line 438 then reads it as
another action and writes the cut (tick 7,356), and a cut move goes alone from the cut (onmove.ts line 232;
handsteps.ts lines 291 to 313). So the cards go with no hand at them, from the tick his dealing begins.

A deal has no name of its own in the stamp (`NAMED`, line 417, holds a gather and a pot), so it is written
by what he is doing.

This is a late form of its own kind: the action for the move is not late by the stamp's rule, a wrong one
is in time. "Not proven: that no fourth late form exists" stands; this is one candidate, read with a
made-up giver on one night of 24.

## NOT READ

- The same tick with the men's own givers (what Sal's giver answers for a deal stamped "puff his cigar";
  what is drawn). The whole night of seed 21 as drawn reads 0 steps over 60 mm by the table (the probe of
  whole nights), which does not read whether a card leaves before a hand.
- night.first and seeds past 24; how often a puff or another action of his begins within a tick of a deal.
- Whether the same can be for another man's move (a discard, a push) stamped by another action of his.

## Ways, in words only (none built, none opened)

1. A deal is written by its own name, as a gather and a pot are (`NAMED`): the stamp waits for "deal the
   draw" (or the deal's other actions) and takes no other. Touches handsteps.ts and what `NAMED` holds.
2. The stamp's rule of line 432 takes an action as the move's only if it is one a move of that kind can be
   made by. Touches handsteps.ts; needs the list of such actions for each kind.
3. Nothing in the table: Sal's scene does not begin a puff on the puppet step before a deal. Not the table's.

The logs: branch stills/table_builder_twenty, folder stills/table_builder_twenty/b6080/.
