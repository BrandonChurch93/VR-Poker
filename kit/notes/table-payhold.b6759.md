# B6759: the trial "the world holds the payment until the paying action", where it stands

Dec 11, 2026. The first table's builder. Scratch: not named, not offered, not laid; nothing to the joiner.
Base 0743e0b4. Forecast d2aba85b (pushed before any line). Row alone 7cd7a5a3. Code 993a2475 (one commit).
Tool beside the code, side branch agent/blender-table-trial-payhold0743-tool, 5e7e4d78. Headset: UNKNOWN.
Prints: kit/notes/b6759/ (each names its commit and "changes 0", but tc.wip, which had 4; tc.clean is the
clean one).

STOPPED after step 4: two forecasts fell (section 3). Steps 5 and 7 are not done. Step 6 is a sum, below.

## 1. The change (BY FILE, git diff --numstat 7cd7a5a3 993a2475)

src/core/world.ts 14/0 (not mine: `waitingPay?: WaitingPay[]` on ThingsSlice and the interface);
src/scenes/table/index.ts 68/5; src/scenes/table/money.ts 5/3; src/scenes/table/handsteps.ts 13/0.
No test line of record, bar, pin or limit changed; vite.config.ts not touched; `new WeakMap` in
src/scenes/table 4; no import from src/shop; src/hands, src/shop, the men's and Sal's files not touched.

## 2. Runs (MEASURED; one process at a time; / 2,107 MB before and after each)

| run | commit | result | seconds |
|---|---|---|---|
| new check, old code | 7cd7a5a3 | RED once: 9 of 9 stacks of 5 payments made at his hand, stamped by "top up" | 28 |
| typecheck | 993a2475 | exit 0 | 4 |
| new check | 993a2475 | green, 5 payments, 9 stacks of 9 | 28 |
| tests/table.handsteps | 993a2475 | 16 of 16 | 41 |
| tests/table.touchtick | 993a2475 | 5 of 5 | 45 |
| tests/table.touchlate | 993a2475 | 6 of 6 | 100 |
| tests/table.turnshort | 993a2475 | 2 of 2 | 35 |
| tests/table.twonights | 993a2475 | 2 of 2; "call by top up" 2 and 5 gone; top_up 20 and 20; "call by call" 1 and 1 as on the standing top; 25 and 25 as before | 196 |
| two-night tool | 5e7e4d78 | exit 0; ends 122,309 and 71,492 | 50 |

Not run on the trial: every other file of the suite; the men's seven; any browser file.

## 3. The two-night tool, the trial beside the standing top (MEASURED; kit/notes/b6759/gap.differ.txt)

| | standing 0743e0b4 | trial |
|---|---|---|
| stacks stamped for a push | 436 | 436 |
| drawn by steps / alone / as the world has it | 425 / 3 / 8 | 436 / 0 / 0 |
| made at his hand | 23 | 12 |
| stamped by an action not the kind's own | 61 + 32 | 52 + 30 |
| rows the same to the line | | 420 |

FORECAST FALLEN (4): I said 425 rows the same; 420 are. Five rows of Sal's stacks later in seed 1987 differ
(ticks 78,494 to 119,311): the same moves, ticks, touch and let go, other stacks of his taken, the world's
end 37 to 45 and 40 to 33 on two, the drawn end 56 to 59, 62 to 59, 62 to 65 on three.
FORECAST FALLEN (5): I said the drawn end comes 13 to 74 ticks after the world's, as today. On the 11 it is
-7 to 18; under 13 on 8 of 11; under 0 on Sal's two.
Guess fallen: Sal's two by steps, not alone. Donnie's call of 1987 by steps (three stacks lay on his pile).

The 11 stacks (ticks; "in his count" = from the game's tick):

| payment | stacks taken | stamp, in his count (today 1) | his action begun, before the stamp | touch after the stamp | let go after the stamp | rides from, goes from | world's end | drawn end | drawn less world |
|---|---|---|---|---|---|---|---|---|---|
| Donnie's call, 1987 | Donnie.19, 20, 16, 17 | 33 | 8 | 12 | 36 | 12, 37 | 31, 34, 54, 35 | 47, 52, 54, 47 | 16, 18, 0, 12 |
| Sal's ante, 1987 | Sal.22 | 41 | 16 | 4 | 52 | 4, 9 | 31 | 25 | -6 |
| Vince's ante, 1987 | Vince.20 | 33 | 8 | 4 | 28 | 4, 29 | 38 | 43 | 5 |
| Sal's call, 1987 | Sal.42 | 44 | 16 | 4 | 28 | 4, 9 | 31 | 24 | -7 |
| Vince's call, 1987 | Vince.22, 40 | 33 | 7 | 9 | 41 | 9, 42 | 43, 34 | 58, 50 | 15, 16 |
| Donnie's call, seed 2 | Donnie.20, 21 | 37 | 12 | 12 | 36 | 12, 37 | 40, 41 | 52, 50 | 12, 9 |

- The margin, stamp to touch: 12, 4, 4, 4, 9, 12 ticks, that is 3, 1, 1, 1, 2 and 3 steps (my sum on his
  other column said 3 or 4; my forecast at empty piles said -1, 3, 0 or 4, 11).
- Touch and let go in his count: Donnie's call 45 and 69 (his: 45, 69); Vince's ante 37 and 61 (his: 37,
  85; why 61: NOT READ); Vince's call 42 and 74 (his: 38, 66, with the doubt 42, 74); Donnie's call of
  seed 2 49 and 73 (his: 49, 73).
- The drawn landing, in his count: 66 to 91 on the 11. Today these 11 are drawn as the world has them
  or alone and are drawn at rest 21 to 42 in; a push with a hand at it today is drawn at rest 49 to 112 in.
- Sal's two: drawn riding 5 ticks, going alone from tick 9, 43 and 19 ticks before the read let go, and
  drawn at rest 6 and 7 ticks before the world's stack is. Why: NOT READ. Found on the trial, not mended.
- The world's pot is short of the game's count until the last stack rests: 71 to 87 ticks in his count on
  the six (forecast 65 to 87); today 32 to 43.
- Not read: the two payments of seed 1 (Vince's raise, Donnie's raise): seed 1 is not in the tool.

## 4. Step 6, BY SUM, no run: the player's all in inside a top-up

The window itself (from the game's tick to the begin of his paying action, 25 to 31 ticks by the men's
builder's numbers, STATED) is in the men's queue, which the trial does not touch: left as it is.
What follows from it changes. Today the money has gone on the game's tick and only his hand's action is
thrown away. Under the trial the money waits for that action; if it never begins the payment goes at the
next thing the game says of him or of the pot (another move of his, keys matched, stacks returned, the pot
pushed, the hand ended, a deal started) or after 120 ticks (30 steps, a stand-in number), with no hand at
it, from stacks at rest on his pile and not from the stand-in point. Till then the world's pot is short by
that payment: up to 120 ticks against 32 to 43 today. Not run; no night with that all in is read.

## 5. Not done, by name

Step 5 (the strip): not drawn. Step 7: the scratch commit is not named to the men's builder by me.
The one line to the owner of src/core/world.ts: the owner's address is UNKNOWN to me; the line is in my
mail to the lead. m by a read of its own; Sal's two rows' cause; Vince's ante's let go; seed 1.

## 6. Sal's two rows: why they go alone early (BY FILE and BY SUM; no run)

BY FILE: a stamped thing whose man's `actionSince` is no longer the stamp's is cut on that tick
(src/scenes/table/handsteps.ts, `stampMen`, the last line of its loop); a cut before the let go makes the
thing go alone from where it was (`placeOnMove`). The trial changes neither line.
BY SUM on the trial's rows: Sal's ante began 16 ticks before the stamp and the stack goes alone from tick 9
after it: his "ante" was replaced 25 ticks after it began. His call: the same, 16 and 9, 25 ticks. On the
standing top his ante with no top-up beside it keeps its action 52 ticks or more (let go 55 after the stamp,
begun 3 after it). So beside a top-up Sal's paying action is replaced after 25 ticks, 5 after its touch.
Which action replaces it, and where that is said (Sal's files or the men's queue): NOT READ; it needs one
read of a night's span of about 17 s, over the ten seconds a read may take without a word.
Vince and Donnie: the four payments ride to their let go (rode 25, 25, 33, 25 ticks): no cut on the six read.

## 7. B6785 (1): the read of Sal's ante, the forecast, written before the run

MISS, mine: my rider said one read of about 17 s names what replaces "his ante and his call". 17 s reaches
the ante (tick 63,172) alone. The call is at tick 81,796 and needs a read of about 25 s. So this read is the
ante's; the call stays BY SUM (the same 16, 9 and 25) and NOT READ until a read of that size is allowed.

The run: one file, one process, the trial's code and the tool committed beside it (side branch
agent/blender-table-trial-payhold0743-tool), seed 1987 stepped to tick 63,262, rough, the three built men.
It prints Sal's action, variant, begin, end and queue on every tick they change from 63,120 on, the game's
happenings of that span, and the stamp of stack.Sal.22. No bar. Forecast of cost: 17 to 22 s; / stays 2,106 MB.

FORECAST of the answer (BY FILE, src/scenes/sal/puppet/system.ts 734 to 752 and actions.ts 76 to 82):
- The game orders Sal "top up" and "ante" on one puppet step. The run of two is squeezed to the seconds of
  the last of them (`runMostSeconds`), each by its share: "top up" 24 ticks, then "ante" from 63,156 with
  about 24 ticks, its end written as 63,180 (or 63,184).
- At that end no order of the game replaces it: the squeezed "ante" runs out and the next thing he does
  begins on that puppet step, by my guess "idle" or a look or other free business (the weakest point).
  `actionSince` changes there, and the stamp is cut on 63,180 or 63,181.
- Where it is said: in the queue of src/scenes/sal/puppet/system.ts (the squeeze), which serves the three
  men; not in Sal's built files and not in a line of the table's.
