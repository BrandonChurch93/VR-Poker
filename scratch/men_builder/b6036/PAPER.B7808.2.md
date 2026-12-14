# PAPER.B7808.2 (men_builder, 10:51 AM MT, Dec 14): a man's push of his stacks into the pot, for the first table's builder (B7808 item 2)

Forecast pushed first: FORECAST.B7808.1 (66a0ccae). By file and by my own kept print, no start, nothing typed. READ AT my checkout de06a74e. MEASURED (git diff --stat 0743e0b4 de06a74e): it differs from the line I hold, 0743e0b4, in src/scenes/men/reach.ts (30 lines, the closed rise trial, none of them in the giver or the namer) and one scratch test; every other file named here is 0743e0b4's. The joined top 07307998 is not in my store: NOT READ there.

## MISSES FIRST
1. Sal's keys were read from src/scenes/sal/built/record.seated.film.json (python3, in place); the forecast's P3 named json files by other words.
2. Two sed reads were longer than the 40 lines a hit the forecast gave: src/scenes/table/handsteps.ts 322-482 and src/scenes/men/reach.ts 1076-1150. The whole stayed under the 1,400 lines named.
3. P5 (git log -1 on each file) NOT DONE.

GUARD: nothing in B7808 differs from my papers.

## THE FILES, BY NAME
- The giver of Vince and Donnie: src/scenes/men/reach.ts, giver, lines 1081-1121; registered at 1220.
- The touch namer of Vince and Donnie: the same file, namer, lines 1128-1148; registered at 1221 (registerTouchTick). Its form is the table's, src/scenes/table/handsteps.ts 150-166.
- Sal's giver: src/scenes/sal/built/handsteps.ts, makeSalHandStepsGiver, lines 154-311; registered at 316. Sal has NO namer: rg finds registerTouchTick called in reach.ts alone.
- The steps' table: src/scenes/men/pushsteps.ts 10-29 (Vince, Donnie). Sal's: the held keys of src/scenes/sal/built/record.seated.film.json.
- FORECAST T1 FELL in part: the namer is reach.ts, not handsteps.ts. Sal's giver: STOOD.

## (1) touch, letGo, arriveBy; the namer's
RULE, Vince and Donnie (reach.ts 1086-1095): k = 4 ticks a puppet step. pair = pairOf(nth, of, pairs) (line 275): a clip with one grab takes all; a clip with two grabs takes the first ceil(of / 2) stacks on the first and the rest on the second. touch = max(first, actionSince + (touchStep + late) x 4); letGo = max(touch, actionSince + (letGoStep + late) x 4). late (rule (a), lines 689-701): max(0, ceil((wayM + 0.035) / 0.06) - (firstTouchStep + 1)), wayM from his home wrist to the wrist at the first touch for the highest stack of the move.
The clip is action + variant + 1 (ante, push a bet and match the keys play push-a-bet). Counts from the ACTION's first tick, late 0 (SUM, steps x 4):
| clip | Vince touch, let go | Donnie touch, let go | Sal touch, let go |
|---|---|---|---|
| push-a-bet.1 | 12, 40 | 20, 48 | 20, 52 |
| push-a-bet.2 | 12, 60 | 16, 40 | 20, 68 |
| push-a-bet.3 | 12, 36 and 60, 80 | 24, 52 | 20, 48 |
| call.1 | 12, 40 | 20, 44 | 20, 44 |
| call.2 | 12, 60 | 16, 40 | 41, 52 (squeezed) |
| call.3 | 16, 48 | 24, 48 | 20, 56 |
| raise.1 | 12, 40 and 68, 92 | 20, 48 | 20, 52 |
| raise.2 | 12, 64 | 20, 44 | 20, 44 |
| raise.3 | 36, 64 | 16, 40 | 20, 56 |
RULE, Sal (sal/built/handsteps.ts 176-177, 246-264): touch = max(first, actionSince + floor(touchStep x kEff)), letGo the same with his let go step; touchStep is the held key chips_grab, the let go the first of bet_push, bet_push_far, chips_toss, call_set after it; ONE pair a clip whatever nth is (his second grab in push-a-bet.3, raise.2, raise.3 takes no stack). kEff is 4 but for call.2: 52 / 25 = 2.08.
From the MOVE's first tick: add actionSince - first. RULE (table/handsteps.ts 394-431, stampMen): his action begins on first or up to 4 ticks after (its note: MEASURED Dec 5, 0 to 3), and one begun on first - 1 is taken. So -1 to 4 counts are added. The number for one push: NOT READ.
arriveBy: no giver and no namer says it. The table's reader writes it (src/scenes/table/onmove.ts 95-99) when the namer's let go is later than the giver's. cutAt on the move is the table's (handsteps.ts 431). FORECAST T3 STOOD.
The namer (reach.ts 1128-1148) answers null unless a sip's steps home are drawn before the clip (lateOfStart > 0). Then: touch and letGo each later by steps x 4, holdAt(tick - late), and cutAt from his played.ts (cutOfStart; null: the clip plays to its end). It names nothing else anew.

## (2) holdAt
RULE, Vince and Donnie (reach.ts 1098-1120): the foot of ONE finger's pad over the stack's own pile, on WHOLE steps: it stands 4 counts and steps. Step = floor((tick - actionSince) / 4), stretched by late (stepOn, 703-706).
NUMBERS from my kept print /dev/shm/men_builder-b6106/b7272/holdstep.b7542.txt (lines 2244-2245, 5188-5192; made on de06a74e, rough, seed 1987, not committed; the giver asked for one stack on each pile). Room metres, x, y, z, by clip step from touch to let go:
- Donnie call.1, since 38,892, pile 0, from 0.346, 0.761, 0.010: 5: 0.342, 0.762, 0.003; 6: 0.350, 0.759, 0.001; 7: 0.357, 0.757, -0.001; 8: 0.364, 0.754, -0.002; 9: 0.371, 0.752, -0.004; 10: 0.379, 0.750, -0.006; 11: 0.328, 0.750, -0.011.
- Donnie call.1, pile 1, from 0.392, 0.755, 0.066: 5: 0.389, 0.761, 0.074; 6: 0.394, 0.758, 0.075; 7: 0.396, 0.755, 0.076; 8: 0.395, 0.753, 0.078; 9: 0.394, 0.752, 0.079; 10: 0.395, 0.751, 0.078; 11: 0.341, 0.752, 0.075.
- Vince push-a-bet.3 (his ante), since 68,336, pile 0, from -0.394, 0.743, 0.025: 3: -0.403, 0.744, 0.026; 4: -0.414, 0.744, 0.016; 5: -0.426, 0.745, 0.006; 6: -0.430, 0.748, -0.011; 7: -0.426, 0.760, -0.035; 8: -0.427, 0.778, -0.056; 9: -0.375, 0.787, -0.059.
- Vince, pile 1, from -0.353, 0.743, 0.090: 3: -0.342, 0.749, 0.088; 4: -0.349, 0.749, 0.073; 5: -0.357, 0.750, 0.059; 6: -0.354, 0.752, 0.044; 7: -0.339, 0.763, 0.029; 8: -0.330, 0.784, 0.013; 9: -0.272, 0.796, 0.008.
- Vince, second grab, pile 0: 15: -0.403, 0.744, 0.026; 16: -0.417, 0.744, 0.013; 17: -0.424, 0.748, -0.006; 18: -0.423, 0.760, -0.032; 19: -0.426, 0.778, -0.057; 20: -0.375, 0.787, -0.059. Pile 1: 15: -0.342, 0.749, 0.088; 16: -0.351, 0.750, 0.070; 17: -0.350, 0.752, 0.052; 18: -0.337, 0.763, 0.034; 19: -0.330, 0.784, 0.014; 20: -0.272, 0.796, 0.008.
These are one stack a pile, not a push of five: for five, NOT READ.
RULE, Sal (sal/built/handsteps.ts 80-91, 181): his right hold (sal_hold_R) baked on every step of the clip and sampled in a straight line between two steps, so it moves on every count. Numbers: NOT READ, no print of mine holds Sal.

## (3) do the five ride one hold together; move.ride
- Vince and Donnie: NO, by file. Each stack rides the pad of the finger over ITS pile (reach.ts 1089, 1105: two piles, two fingers), and a stack keeps its own step from that hold (table/handsteps.ts 284, 300: the hold plus where it lay less the hold at the touch). In a two-grab clip (Vince push-a-bet.3, raise.1) stacks 0, 1, 2 of five go on the first grab and 3, 4 on the second. FORECAST T2 FELL.
- Sal: YES, by file: one hold, one touch and one let go for all of a move.
- move.ride: the table writes it, for a card that left a fan onto a path (handsteps.ts 52-57, 480; cards.ts rideOn). No giver reads it. For a stack: absent by file.

## (4) one from and to of a seat
From my kept print: Vince's piles stand at -0.395, 0.740, 0.026 and -0.350, 0.740, 0.088 (line 5); the top stacks asked lay at -0.394, 0.743, 0.025 and -0.353, 0.743, 0.090. Donnie's top stacks lay at 0.346, 0.761, 0.010 and 0.392, 0.755, 0.066. Stacks lying in the pot on that night: 0.000, 0.743, 0.000 and 0.011, 0.749, 0.029 (lines 8-9). A "to" of one stack of one push: NOT READ.

## (5) where no steps are given (a top up)
RULE: Vince's and Donnie's giver answers null for a top up (PUSH_KINDS, reach.ts 58, 1082: ante, bet, call, raise alone). The count his action is written is mvKnown (handsteps.ts 425-429): at once when his action began on first - 1 or later, else when he begins one, 4 counts at the most, then whatever he is doing. Written late, the stack goes alone from that count (aloneSteps, 456-457). Sal's giver DOES give steps for a top up: wallet_out to chips_grab, steps 16 and 24, squeezed: SUM touch 34, let go 52 from his action. The count in one night: NOT READ.

## (6) three men on one count
By file NO for the ante: the game pays one man's ante, then names the next (src/game/game.ts 442-456), and the night waits manAnte, 0.5 s, 30 counts, between two (night.ts 185-186; gaps.ts 18). Betting: one turn at a time, manMove 1 to 3.5 s (gaps.ts 27). The least counts between two men's pushes in a night, by first: NOT READ. FORECAST T5 FELL on the ante (I forecast one step).

## "Or instead, one kept print"
None of mine prints the reader's answer as tests/table.touchtick.test.ts 108 does (part, hidden, place, turn). The nearest is the print above: per count, each of his stacks and the pot's lying stacks with their world places and the pads' distance (its lines "B7527 NS"), for Donnie's top up and call and Vince's top up and ante of seed 1987. It is in /dev/shm, 2.7 MB, not committed. FORECAST T4 STOOD in part (two men, none for Sal).

## NOT READ, AND THE ONE START THAT WOULD PRINT IT
NOT READ: actionSince - first for one push; holdAt for five stacks and for Sal; one "to"; mvKnown of a top up; the least counts between two men's pushes; the reader's answer per tick and piece.
ONE start prints all of it: one throwaway row under tests/, removed at once, that reads a night's list with the three men built (rough), finds each man's first push of five stacks and prints, per count from the move's first tick and per stack, the move, the giver's and the namer's answers, the reader's steps and its answer as line 108 prints it, and the pot's lying stacks; and for the whole night each push's first tick by man. Its like ran 50.06 s (my b7542 read, to tick 68,460). NOT GRANTED; item 3's paper sizes it.

## STANDING
Nothing named, offered, laid or joined; no bar MET; a read by file calls nothing MET. Every scratch hash stays scratch; 47016648 stays the named hash. Headset: UNKNOWN by name; the emulator is not a headset. Film, an eye that leans, Vince's lean back after his raise, the drawn look of the ride and the landing's sound: NOT READ by name. The browser files beyond tests/table.wholehand.browser and tests/scene.sal.collar.browser stay UNKNOWN by name until the third reader's next whole read after a laying; the tree is not read. I sent nothing to any builder, owner, joiner, reader or the clerk.
