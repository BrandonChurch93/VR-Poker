# FORECAST.B7658.1 — the reads by file for B7658 (6) (ii) and (iii), named before they are made

Clock read 6:15:14 AM MT, Sunday December 13, by the men's builder. Checkout de06a74e, tree clean. Root 1717 MB free, memory's available column 6878 MB, pgrep 0. No start; no script; rg, sed and wc only.
Before this file: one sum by awk over my own kept print (B7658 (6) (i)); no repo file read.
Guard: no hash or count in B7658 differs from my paper. One name to watch: the first table's lines (reach.ts l.1054 to l.1057, table/index.ts l.122) are by file on 07307998; my checkout is de06a74e, so the numbers may sit elsewhere here. I say where they sit.

## What will be read (nothing typed)

- src/scenes/men/reach.ts: wc -l; rg -n for the words top-up, top_up, topUp, "top up", track, PUSH_STEPS, giver, namer, holdAt, carry, padOverM, afterTopUp, topUnder, liftedAt, padsShort; then by sed at most 450 lines, taken from l.95 to 115, l.800 to 890, l.925 to 950, l.1030 to 1085 and the giver's and namer's bodies where the rg names them.
- src/scenes/table/index.ts (the first table's, read and not touched): rg -n for top_up, topUp, "top up"; sed of l.100 to 140.
- src/scenes/table/money.ts (the first table's, read and not touched): sed of l.105 to 165.
- tests/men*.test.ts: rg -l and rg -n for top up, top-up, top_up, topup, kept to the lines that carry a title (it, test, describe). Titles only; no row's body.

## Forecast

- reach.ts: the top up's clip has no track of steps for stacks (as the first table states), and the giver answers for push kinds only, so a top up's stack gets no hold from the hand. To carry stacks the top up would need a pair of steps of its own in PUSH_STEPS or a table like it, and the giver would have to answer for the kind top_up: 2 to 4 places, 15 to 60 lines.
- Tests that name the top up by title: 3 to 9 files of tests/men*, men.topuprise and men.reach-aftertopup among them.
- T2 (money.ts near l.125) reads as my PAPER.B7547.1 worded it.
- Cost: seconds of rg and sed; no MB.

Nothing named, offered or laid. No bar MET.
