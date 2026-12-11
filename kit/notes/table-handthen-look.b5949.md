# The hand "as it was" moves when the man's action changes: the cause, by print (no mend)

Dec 10, 2026. Read on the joined tip 3d532969e4cbbdee711ac2e2ff9962a75e84be64, clean, the whole night of
seed 10 with the men's own givers, as drawn. Headset: UNKNOWN. Nothing is mended here; the lead rules.

## What is seen (MEASURED)

card.15 leaves Sal's hand on tick 44,717. On tick 44,720 Sal's action changes from "idle" (since 44,664)
to "dealer draws". The place the table's drawer gives for his left hold as it was on tick 44,717 is
(253.9, 828.4, -503.1) mm on ticks 44,717 to 44,719 and (238.8, 828.5, -495.8) mm from tick 44,720 on:
16.8 mm apart. The card's steps as drawn: 23.0, 23.0, then 36.0 mm on tick 44,720.

## The cause (MEASURED)

`holdLThen` (src/scenes/table/draw.ts, line 1811) poses the man again on the tick the card left. It reads
his action back to the start he was in on that tick: `action`, `variant`, `actionSince`, `actionUntil`,
`before`, `befores`, from the world's `before` list. His look it does not read back: the world's `Before`
(src/core/world.ts, line 247) keeps the action, the variant, the tick, the line and the line's tick of a
start, and nothing of the look. So from tick 44,720 the man is posed on tick 44,717 with the look that
began on tick 44,720.

Between tick 44,719 and tick 44,720 18 fields of Sal's slice differ, 9 of them his look's (lookAt "Vince"
to "cards", lookPoint, lookFromPoint, lookFromEyes, lookFromShoulders, lookFromStand, lookSince 44,664 to
44,720, lookUntil, lookVariant). Put back as they were on tick 44,719, on top of what `holdLThen` reads
back:

| put back | the hold on tick 44,717, from where it was |
| --- | --- |
| nothing (as `holdLThen` reads) | 16.8 mm |
| the 9 other fields (busyUntil, args, actionUntil, before, befores, beforesLong, inbox, head, mouth) | 16.8 mm |
| any one field alone | 16.8 mm (lookSince alone 23.2 mm, lookFromShoulders alone 26.0 mm) |
| lookSince and lookFromShoulders | 26.0 mm |
| lookSince, lookFromShoulders and lookPoint | 0.0 mm |
| the 9 fields of his look | 0.0 mm |
| all 18 | 0.0 mm |

Read back a second time on the same tick: 0.0 mm from the first read (the read itself is steady).

## What it touches

A card that has left a man's hand and has not yet landed when his look next changes. tests/table.fansteps
reads this offset on seed 2 (under 0.5 mm there). The third build of B5949 (2) (f381d2d7) leaves 20 mm
for it in the wait; this case takes 16.8 mm (55.3 mm on that tick). Not read: how large it is on other
seeds and other men; whether it is in seed 10's three "pull in the pot" (61.1 mm) or seed 11's "deal the
draw" (64.6 mm).

## Ways to mend it, in words only (none built)

1. The table keeps, for a card that has left a hand, the three look fields of the man as they stood on
   the tick it left, in the card's own data in the world (the table's step writes them), and `holdLThen`
   puts them back. In the table's files alone; the world's file grows by three numbers a card in flight.
2. The world's `Before` keeps the look of each start. Not the table's file (src/core and the puppet).

The prints: branch stills/table_builder_twenty, commit 6cc0f7a54706991f8f96386b62f4554172757de3, folder
stills/table_builder_twenty/b5949/: cause.3d532969.s10.log, cause2.3d532969.s10.log,
tools/zz_cause.test.ts.

## How large it is on whole nights, seeds 1 to 16 (a count by print, nothing mended)

MEASURED Dec 10, 4:40 PM to 6:01 PM MT, from a clean checkout of
d69238e83945e47caa661139e9ef726ffb51356e (its src is fef89216db664c8cb86cd2321c90ab8a8af27606's), the
men's own givers, each night played to its end, one run at a time. Headset: UNKNOWN. The probe is
tools/zz_look.test.ts: on each tick a man's look begins while a card of his is on its way from his
hand, it reads the hold as it was on the card's leaving tick before and after the look began, and how
far apart the two are; "by share" is that length times the share of the card's way still left.

| seed | ticks | times | over 5 mm | over 10 mm | over 20 mm | over 30 mm | the most, mm | the most by share, mm |
|---|---|---|---|---|---|---|---|---|
| 1 | 101,286 | 35 | 0 | 0 | 0 | 0 | 0.0 | 0.0 |
| 2 | 71,492 | 30 | 0 | 0 | 0 | 0 | 4.9 | 0.0 |
| 3 | 101,814 | 36 | 2 | 1 | 0 | 0 | 15.7 | 6.7 |
| 4 | 133,336 | 56 | 5 | 4 | 0 | 0 | 17.1 | 14.5 |
| 5 | 97,596 | 38 | 3 | 2 | 0 | 0 | 16.0 | 3.6 |
| 6 | 101,464 | 38 | 2 | 0 | 0 | 0 | 8.2 | 7.4 |
| 7 | 73,166 | 20 | 1 | 1 | 0 | 0 | 16.0 | 2.9 |
| 8 | 109,913 | 40 | 0 | 0 | 0 | 0 | 3.8 | 2.6 |
| 9 | 143,852 | 44 | 6 | 3 | 0 | 0 | 17.9 | 12.9 |
| 10 | 100,208 | 36 | 4 | 4 | 1 | 1 | 32.3 | 11.7 |
| 11 | 40,468 | 8 | 1 | 0 | 0 | 0 | 8.6 | 7.1 |
| 12 | 65,579 | 30 | 1 | 0 | 0 | 0 | 9.6 | 8.6 |
| 13 | 53,788 | 22 | 0 | 0 | 0 | 0 | 0.1 | 0.0 |
| 14 | 30,116 | 6 | 0 | 0 | 0 | 0 | 0.0 | 0.0 |
| 15 | 117,186 | 31 | 3 | 2 | 0 | 0 | 16.8 | 9.1 |
| 16 | 134,459 | 49 | 3 | 2 | 0 | 0 | 16.8 | 15.1 |
| all | | 519 | 31 | 19 | 1 | 1 | 32.3 | 15.1 |

- The most: 32.3 mm, seed 10, tick 76,492, Sal, card.31 left his hand on tick 76,484; his "sip" was cut
  to "idle" on 76,492 and his look began the same tick.
- The most by share: 15.1 mm, seed 16, tick 61,960, card.35, Sal "dealer draws", the hold moved 16.8 mm,
  share of the way left 0.899.
- The most of each seed, on the 14 seeds where it is over 0.0 mm, is Sal's: in "dealer draws" on 8
  seeds, "show his cards" on 4, "sip" on 1 (seed 2) and "idle" on 1 (seed 10). Whose the other times
  are is not printed by the probe: UNKNOWN.
- No step of a card went over 60 mm by it on these 16 nights: the 15 steps over 60 mm the probe's night
  prints are the 15 of Donnie's "pull in the pot" on seeds 4, 6, 10 and 16 (2, 3, 3, 7), the same as the
  whole nights read on fef89216 before.

Second roads (MEASURED): (a) seed 10, tick 44,720: this probe 16.8 mm, the cause probe on 3d532969
16.8 mm. (b) seed 10, tick 76,492: this probe 32.3 mm; the cause probe (tools/zz_cause.test.ts, hold
kept on ticks 76,484 to 76,491, read back on 76,492) 32.3 mm; with the 9 fields of his look put back
0.0 mm, with the 14 other fields put back 32.3 mm, with `lookSince` alone put back 0.0 mm. (c) the sums
of the bottom row were added twice, by hand and by awk over the 16 logs; the hand sum of "over 5 mm" was
28 and wrong, awk's 31 is right by a recount.

Not read: seeds past 16; a browser; the headset. Nothing is mended.

The prints: branch stills/table_builder_twenty, commit ebbecaa15039dbcdd2d2da7531e7f22f58e8ef77, folder
stills/table_builder_twenty/b5949/: look.d69238e8.s1.log to look.d69238e8.s16.log,
cause3.d69238e8.s10.log, tools/zz_look.test.ts, tools/look.sh.
