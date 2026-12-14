# B6759, step 1: the words and the forecast, pushed before any line of code

Dec 11, 2026. The first table's builder. A trial on scratch: not named, not offered, not laid; nothing goes
to the joiner. Base: the standing top 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5. Branch:
agent/blender-table-trial-payhold0743. Headset: UNKNOWN. Every forecast is a guess; the men's builder's
numbers are STATED to me by the lead; sums on them are mine.

## 1. One point that misreads my state (B1829), said once

My "margin of 3 or 4" (paper 0febf2d3) was a sum on the men's builder's TRIAL column (his paying action
begun at 57 to 67) with the top-up's stacks drawn landing at 73. This trial's base is the standing top,
where his paying action begins at 25 to 31 and the top-up's stacks of Vince and Donnie are drawn as the
world has them. So the forecast below is a new sum on today's column. I go on with it.
His paper (480407a8) is not on this machine and I fetch nothing of his (B6715): the names of his seven
checks are NOT READ by me. Section 5 says what I expect by my own files.

## 2. The words of the change

A man's payment that comes on the tick of his top-up is held by the table: its stacks do not leave. It is
let go on the first tick on which
 (i) his action is a paying action (ante, call, raise, push a bet) begun on the payment's tick or after, and
 (ii) as many of his stacks as the payment needs lie at rest on his piles and are drawn where the world
      has them;
or after a most of ticks (PAY_WAITS_AT_MOST_STEPS, 30 puppet steps, 120 ticks: a stand-in number), or at
once when the game says something that reads the pot or his money (the pot pushed, stacks returned, the
hand ended, a deal started, another payment or move of his). Then it is pushed as every payment is, from
the stacks at rest on his piles first, and under (i) his paying action is written on the stamp on that tick.
A payment not beside a top-up, the player's, and one with stacks slid back, go as today.

## 3. The field, its file, its owner; the lines

- The field: `waitingPay?: WaitingPay[]` on `ThingsSlice`, with `interface WaitingPay { seat; stacks; kind;
  since }`, in src/core/world.ts, beside `waitingDeal` (line 183). Not my file. Its owner by the file's own
  words (line 181): "the engine's owner". That owner's address is UNKNOWN to me; the one line to the owner
  goes through the lead unless the lead names the address.
- Mine: src/scenes/table/index.ts (the hold in `show`, a function beside `dealWaiting`, the clear in
  `init`); src/scenes/table/money.ts (`pushToPot` takes one more word: the stacks at rest first);
  src/scenes/table/handsteps.ts (one small function that writes his action on a stamp at once).
- A new check, tests/table.payhold.test.ts. No existing test line, no bar, no limit, no pin is changed;
  vite.config.ts, src/hands, src/shop, the men's and Sal's files are not touched. `new WeakMap` in
  src/scenes/table stays 4.

## 4. The six payments: the steps from the world's payment to his hand's touch (BY SUM)

In his count (ticks from the game's tick). The stamp's first tick is the world's payment. Stack n of a
top-up rests n x 4 + 33 ticks in (MEASURED on seed 4 of 0743e0b4 for Vince and Donnie: first + 32 + 4n).
m is the count of his stacks at rest on his piles before the top-up; m is NOT READ.

| payment | stacks | today: stamp, touch, between | trial: stamp if m = 0 | trial: between if m = 0 | each stack on the pile adds |
|---|---|---|---|---|---|
| Donnie's call, seed 1987 | 4 | 1, 45, 44 | 46 | -1 | 4 |
| Vince's ante, seed 1987 | 1 | 1, 37, 36 | 34 | 3 | - |
| Vince's call, seed 1987 | 2 | 1, 38, 37 (42, 41 under the doubt) | 38 | 0 (4 under the doubt) | 4 |
| Donnie's call, seed 2 | 2 | 1, 49, 48 | 38 | 11 | 4 |
| Vince's raise, seed 1 | 4 | 1, 67, 66 | 46 | 21 | 4 |
| Donnie's raise, seed 1 | 4 | 1, 49, 48 | 46 | 3 | 4 |

Today no touch is read for these stacks at all: they are stamped by "top up" and drawn as the world has
them or alone (MEASURED, the 9:00 PM run). Under the trial a stack with "between" 0 or more is drawn by
the hand's steps (it stands on his pile, rides from his touch, is let go); one under 0 has no steps and
goes alone. So by sum, if the piles were empty: steps on five of six, alone on one (Donnie's call of
1987), with 0 to 3 ticks to spare on three. This is the cost the lead named, on today's column.

## 5. Forecasts for the runs

1. Typecheck: 0 errors.
2. The new check (seed 1987 to tick 93,800, the three built men, one process, 30 to 60 s): on the old code
   RED once (payment stacks stamped by "top up" and made at his hand); on the new code green: of every
   payment beside a top-up no stack is made at his hand, none is stamped by "top up", none is stamped
   before its action began. Payments read: 5 (Donnie's call, Sal's ante, Vince's ante, Sal's call, Vince's
   call).
3. My reader's five files (handsteps, touchtick, touchlate, turnshort, twonights): every bar green, each
   under 300 s (40 to 200 s as before). Printed lines differ where a night holds a payment beside a
   top-up: in tests/table.twonights "Donnie call by top up" 2 and "Vince call by top up" 5 go to 0 and
   "Donnie top_up" 18 and "Vince top_up" 15 go to 20 and 20.
4. The two-night tool on the trial: both nights end on the same ticks (122,309 and 71,492); 436 stacks;
   the 425 rows drawn by steps the same to the line; the 11 stamped by "top up" become stamped by a paying
   action, 0 made at his hand (23 made at his hand becomes 12); of the 11, Vince's ante (1), Vince's
   call (2) and Donnie's call of seed 2 (2) by steps, Donnie's call of 1987 (4) alone unless a stack lay
   on his pile; Sal's two (ante 1, call 1): UNKNOWN, a guess: alone (his top-up is drawn by his own
   giver, so (ii) is later for him).
5. The drawn landing: for a payment drawn by steps, as a push of that kind has today (the drawn end 13 to
   74 ticks after the world's, by the 9:00 PM run); at rest as drawn by his let go plus 21 at the most: 90,
   106, 87 (95), 94, 116, 94 in his count for the six.
6. The world's pot is behind the game's count from the game's tick to the payment's rest: about 34 to 46
   and the way's 31 to 41 ticks, 65 to 87, where today it is 32 to 43.
7. The men's checks: his seven names NOT READ. By my files, I expect red or moved: any row of his that
   reads a push kind's stack stamped by "top up" or made at his hand beside a top-up, and any that keeps
   the tick such a stack leaves or rests (tests/men.moneyhand 201 and 422 read the tick the world's way is
   done, laid against as it is on the same code: I expect those two to hold). I do not forecast a count.
8. The strip (step 5): drawn only if / stands over 1,640 MB before and by forecast after (a strip is
   under 10 MB). How it looks: UNKNOWN.

If a forecast of 1 to 4 falls, I stop there and mail.
