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
