# A card gathered from a man's fan: its first step, and the third build's fault on it (B5949 (2))

Paper first: the cause by print and the bars, pushed before any build. Dec 10, 2026, pushed 7:02 PM MT (clock MEASURED at the push).
Headset: UNKNOWN. Nothing here is mended yet.

## What was found (MEASURED, the men's own givers, clean checkouts, one run at a time)

Seed 18, the tick after Sal's "gather the cards" takes two cards from Donnie's fan (the move's first tick
24,355, his action written 24,356), the step of the card as drawn on tick 24,356:

| tree | card.42 | card.32 | share of the way left |
|---|---|---|---|
| the tip 3d532969e4cbbdee711ac2e2ff9962a75e84be64 | 56.9 mm | 50.5 mm | 0.9643 |
| the third build f381d2d775362bdcc703331f2c06e7a63b6068f8 | 66.2 mm | 60.2 mm | 0.9528 |
| fef89216 (the third build with b263872d) | 66.2 mm | 60.2 mm | 0.9528 |

The ticks after: 34.0 and 33.8 mm on the tip, 33.6 and 33.4 mm on the third build.

Seed 17, tick 61,553, card.38, the same gather, his action written on the move's first tick: 61.7 mm on
the tip itself (share 0.9583; 35.3 mm a tick after). Over 60 mm on the tip, not from any build of mine.

So two things: (a) the tip's first step of such a card is some 20 to 27 mm longer than the ticks after;
(b) the third build's wait gives up 40 mm of the drawn way on that same tick, where the tip gives up the
world's share, and (a) with (b) goes over 60 mm.

## The cause of (a), by print

`gatherCards` (src/scenes/table/cards.ts, lines 490 to 524) goes through the cards one by one. For a
card in a man's fan it counts the fan anew (`cardsAt(things, "fan", seat)`, line 499) and stamps which
card of how many it is (`fanI`, `fanN`, lines 519 and 520). But each card is taken out of the fan
(`t.data.spot = "deck"`, line 502) before the next one is counted. So of a fan of five the first card
read is stamped as one of 5, the next as one of 4, and the last as card 0 of 1. The drawer draws a card
on its way from the built hand as "card `fanI` of a fan of `fanN`" (draw.ts, line 1853 on the tip), so on the tick
the card leaves, its place in the hand jumps from its slot in the fan of five to its slot in a fan of
fewer.

MEASURED on the tip, seed 18 (the probe tools/zz_gcause.test.ts):
- in the fan card.42 was card 0 of 5 and card.32 card 1 of 5; the stamps read 0 of 1 and 1 of 2.
- Donnie's left hold as it was on tick 24,355, read back on 24,356, against the hold as drawn on
  24,355: 0.0 mm apart. His hold went 0.5 mm on tick 24,356. The hand is not the cause.
- with the slot of the fan it was in put back over the stamp before each draw (0 of 5, 1 of 5), the
  first step reads 31.1 mm (from 56.9) and 30.7 mm (from 50.5); the ticks after 35.0 and 34.6 mm.

## The cause of (b)

onmove.ts of the third build, `paceOf`: in the wait for his action a card gives up as much as
`WAIT_DRAWN_STEP_M` (40 mm) of its way as drawn in a tick, never less than the world's share. That bounds
the way given up, not the whole step of the tick. On the tick of (a) the jump of the slot comes on top.
Not seen on the whole nights of seeds 1 to 16; the six bars of the third build read no whole night past
seed 16.

## The mend, in words

In `gatherCards` the fans are read once, before the first card is taken out of any fan, and each card
is stamped from that reading. cards.ts alone; no other file of src. The third build's onmove.ts stays
as it is: with (a) gone its 40 mm is the step.

## The bars (written before any build)

1. A new row in a file of its own, tests/table.gatherslot.test.ts, on the short nights of seeds 2, 5 and
   9 (the world alone, no drawer): every card that leaves a man's fan in a tick with a stamp is stamped
   as the card of the fan it was in before that tick, and at least one such card is read on each seed.
   Red on the tip and on the third build; passes on the build.
   CORRECTED before any build (MEASURED, ended before 7:05:34 PM MT, on the third build's tree, the row run on the short
   nights of seeds 1 to 24): on seeds 2, 5 and 9 no card is gathered from a man's fan (0 wrong of 40, 25
   and 35 cards read), so the row could not be red there. The dealer gathers from a fan on seed 15 alone
   (tick 8,691: 4 of Donnie's 5 cards stamped wrong). The row reads seeds 2, 5, 9 and 15; it is red on
   seed 15 on the tip and on the third build, and all four seeds pass on the build.
2. Seed 18 with the men's own givers, tick 24,356: card.42 and card.32 step no more than the tip's 56.9
   and 50.5 mm. Seed 17, tick 61,553, card.38: under 60 mm.
3. Whole nights of seeds 17, 18 and 19 with the men's own givers: 0 steps over 60 mm in Sal's "gather the
   cards". (Donnie's "pull in the pot" steps are another fault, NOT MET by name, not counted here.)
4. The third build's six bars as they were: the wider probe 0 moves over 60 mm on seeds 1 to 16, and now
   on seeds 17 to 24 too; tests/table.handsteps.moreseeds passes; seeds 2, 5 and 9 no higher than the
   tip (50.0, 50.0, 48.1 mm on the third build); whole nights of seeds 10, 11 and 15 no higher than on
   the third build (3 at 61.1 mm, 10 at 64.6 mm, 0 at 57.7 mm).
5. The table's group otherwise as it reads on the third build: tests/table.fansteps and
   tests/table.loosesteps red by name (they are the tip's; b263872d is not in this build), nothing else red.
6. tsc 0; `new WeakMap` in src/scenes/table stays 4; no import from src/shop.

Any bar NOT MET is reported with its numbers only. No bar is moved; 60 mm stays.

The prints: branch stills/table_builder_twenty, commit 07a512465417e241ff718706f6ce90a48fb532dc, folder stills/table_builder_twenty/b5949/:
loosep.3d532969.s18.log, loosep.f381d2d7.s18.log, loosep.fef89216.s18.log, loosep.3d532969.s17.log,
looseh.3d532969.s18.log, gcause.3d532969.s18.put0.log, gcause.3d532969.s18.put1.log,
tools/zz_gcause.test.ts.
