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

## 8. B6785 (1): the read (MEASURED; kit/notes/b6759/sal.out.txt; commit 95da0562 = the trial's code and the tool, changes 0; 19 s; / 2,106 MB before and after)

| tick | Sal |
|---|---|
| 63,132 | the game: man_tops_up, then ante_paid (1 stack). "top up" begins, to end 63,156; in his queue: "ante", 27 ticks |
| 63,156 | "ante", variant 1, begins from his queue; its end written 63,180; queue empty |
| 63,172 | stack.Sal.22 at rest on his pile; stamped "ante" (the trial's release) |
| 63,180 | "idle" begins (to 63,196; no order of the game). The stamp is cut on 63,180 |
| 63,203 | the world's stack at rest in the pot |

The one happening of the game between 63,132 and 63,262 beside those two is a line said on 63,144.
The forecast held: no order of the game replaces his "ante". It runs out after 24 ticks, squeezed into the
run of two, and "idle" begins. Said in the queue of src/scenes/sal/puppet/system.ts (the squeeze, line 738,
with `runMostSeconds` of actions.ts: the run of two gets the seconds of the last alone). The hold's touch is
20 ticks into "ante" by his giver; the squeezed "ante" lasts 24.
His call (81,796): NOT READ; BY SUM the same 16, 9 and 25.

## 9. B6785 (2): the men's builder's diff d4656fd4, BY FILE (one read through the GitHub API; kit/notes/b6759/d4656fd4.diff.txt; nothing fetched into the tree, no run)

Two lines of src/scenes/sal/puppet/system.ts, 746 and 749. Both act only when a NEW order of the game comes
while his action is "top up": the new order then waits behind his queue and does not cut the top-up, and what
waited goes first. Neither line changes the squeeze (738) or the ticks an action from the queue is given.
On the span read (section 8) no new order comes inside Sal's top-up or his ante: the ante starts from the
queue on its own and runs out. So BY FILE his diff would NOT TOUCH the replacing of Sal's ante.
For Sal's call: UNKNOWN (its span is not read); if it goes as the ante does, not touched either.

## 10. B6785 (3): who reads the world's pot between the stamp and the let go, BY FILE (rg over src; no run)

The world's pot is the money things with spot "pot" (`potOf`, src/scenes/table/money.ts 30).
- The words on the page (src/capture/pagewords.ts 41): `view.potStacks`, the game's count, not the world's.
  They say the pot's full sum on the game's tick. Whether the headset shows those words: UNKNOWN.
- The player's own prompt and help (src/ui/system.ts 1140): the game's view, not the world's pot.
- The captions' place (src/ui/system.ts 131): keeps captions clear of pot money at rest on the table: a
  place, no count.
- The men's looks (src/scenes/sal/puppet/respond.ts 62 to 102, pose.ts 159): "pot" is a place they look at
  and reach to; they read no count and no thing of the pot.
- The talk (src/talk/triggers.ts 131, `h.pot`): a fact of the hand from the game, not the world's things.
- The shop and src/hands: no line names the pot (rg "pot" in quotes: 0 lines in either).
- The table's own: `toPot` (the heap place, by how many pieces the pot has), `potTo` and the share at
  pot_pushed and stacks_returned (the trial pushes a waiting payment first), the home of a pot thing
  (queries.ts 892), the money's landing sound (`soundMoneyLanded`, on the world's landing).
- Checks of record: 16 files under tests name the pot's things. None was run on the trial. The hold acts
  only for a puppet with a top-up on the payment's tick; which of the 16 step one: NOT READ file by file
  (a count of names alone: 7 of the 16 name a night, an engine or a top-up).
What would show the player the 71 to 87 ticks, BY FILE: nothing that reads a number. What is drawn and heard
shows it: the stacks stand on his pile until his hand takes them and rest in the middle 71 to 87 ticks in
(32 to 43 today); the landing's sound comes with them; a line he says and the page's words come on the
game's tick. Whether the next seat is asked to move before the stacks rest: NOT READ (on the one span read,
no happening of the game falls inside it).

## 11. B6785 (4): the strip, the forecast of its cost, written before any start

One strip, Donnie's call of seed 1987 (four stacks), rough tier, from the seat: the standing top above, the
trial below, one still each puppet step from tick 38,892 (his "call" begins) to 38,956 (the last stack at
rest on the trial is 38,954): 17 stills a row, 34 stills. One scout still first, to set the crop.
Cost by the logs of my earlier rough strips (33 stills in 393 s; a still 6.5 MB as PNG; a take 65 KB):
- two reads to write the takes, one process each, 12 to 20 s each;
- three draws (scout, standing, trial), one page at a time: about 60 s, 230 s and 230 s;
- disk: 35 stills of 6.5 MB and 35 takes: about 230 MB on /; / from 2,106 to about 1,875 MB, over 1,640.
  The strip itself as JPEG q90: under 2 MB, on stills/table_builder_twenty alone.
How it looks: UNKNOWN. Sal's two are not drawn.

## 12. B6785 (4): the strip (MEASURED; on stills/table_builder_twenty alone, commit 38177ca4170b9e41fe61a156536c84f0a22bbd23)

Path: stills/table_builder_twenty/b6785.strip/donnie.call.seed1987.tick38892-38956.jpg and its .record.json;
the 34 takes, the 34 stills' records, the two take prints, the three draw logs under b6785.strip.facts/; the
tools under b6785.strip.tools/. 17,340 x 744 px, 3,783,758 bytes, JPEG q90, sha256 54a726f6b5c17e3a...
The seat's still of each take, rough tier 2,720 x 1,530, cut to one box (x 1,160 to 2,180, y 520 to 880) at
drawn size, no px resampled; left to right ticks 38,892 to 38,956 by 4; the upper row from fac582d7 (the
joined line 0743e0b4 and the take tool, changes 0), the lower row from dbe7ea21 (the trial 993a2475 and the
tools, changes 0). The only marks added: the tick over each column. The box holds no head (the whole stills
do; they are not pushed).

Cost against the forecast of section 11:
- takes 12 s and 12 s (forecast 12 to 20 s each: HELD);
- scout 28 s (forecast about 60 s), rows 217 s and 217 s (forecast about 230 s each: HELD);
- / 2,106 MB before, 1,886 MB after the draws, 1,877 MB after the strip and its push (forecast about 1,875:
  HELD; never under 1,640);
- the strip's size 3.8 MB (forecast under 2 MB: FELL; the box at drawn size, not halved).

What the takes say of the world at the 17 ticks (in the record, stack by stack):
- upper row: the call's four stacks are stack.Donnie.20, 21, 22, 23, the top-up's first four, in the pot's
  spot with kind "call" first on tick 38,868 (his "top up"); on a way at 38,892 and 38,896; at rest by
  38,900 (20), 38,904 (21), 38,908 (23), 38,912 (22); all four at rest from 38,912 to 38,956. Donnie.16, 17
  and 19 stay on his pile throughout.
- lower row: Donnie.20, 21, 22, 23 are top-up stacks on his pile, at rest by 38,900, 38,904, 38,908, 38,912;
  the call's four are Donnie.16, 17, 19, 20, on his pile at 38,892 to 38,900, in the pot's spot with kind
  "call" first on tick 38,900 and on a way from the take of 38,904; at rest by 38,932 (19), 38,936 (17, 20)
  and 38,956 (16).
- second road for the ends of section 5: the tool's world ends there (stamp 38,900 and 31, 34, 54, 35 ticks
  = 38,931, 38,934, 38,954, 38,935) fall each inside the take step where the takes first show the stack at
  rest (38,932, 38,936, 38,956, 38,936).
Px of the box that differ between the rows by more than 8 of 255: 7.5, 5.5, 6.4 percent at 38,892 to 38,900;
12.4 to 22.1 percent at 38,904 to 38,948; 2.5 and 3.2 percent at 38,952 and 38,956 (of 367,200 px).
Looked at by me, 8 of the 17 columns (38,892, 38,904, 38,912, 38,924, 38,932, 38,940, 38,948, 38,956): from
the seat the bottle is drawn between the camera and part of his piles in each. How it looks: UNKNOWN.
Not drawn: Sal's two. Not read: the drawn (as against the world's) place of a stack in px.

## 13. B6797 (1): the men's three test files on 993a2475, by git alone (0 MB)

`git ls-tree 993a2475`: tests/men.reach.test.ts cf416d5d285d279751d7e843905ce0e7023e7555, tests/men.reach.helpers.ts
b3ac35fd44da9772ef402301e95e1bf4d536cb0b, tests/men.moneyhand.test.ts 7748247419d8033cc54522907c0271be11b0daa8:
the three the lead names for the men's tree c080ba3b. The same three on 0743e0b4 and on dbe7ea21.
The men's eight body and head files the rows read (public/assets/men, rough and film) on 993a2475, by blob:
donnie-body film 2784b3f5 rough 1d932e15, donnie-head film 402b8286 rough f233a81f, vince-body film e6fdb2a6
rough 7f999dd3, vince-head film 4bcaaff2 rough b8de1b3f. Whether they are the ones of c080ba3b: UNKNOWN to me
(I fetch nothing of his).

## 14. B6797 (2): my forecast for the men's seven on 993a2475, written before any start

The starts, one process at a time, on 993a2475 with changes 0 (no start before the lead's word):
(a) tests/men.reach.test.ts -t "rough: three whole nights|rough: the first tick|rough: on every push"
(b) the same with film
(c) tests/men.moneyhand.test.ts -t "unlaid, rough, seed 2"
Cost: (a) 200 s at the most (his 135), (b) 210 s at the most (his 140), (c) 60 s at the most (his 31); no
limit of a row is near (900 s, 300 s) and none is lengthened. Disk: 0 to 10 MB on / (the prints); / is
1,867 MB now; no start under 1,640.

What the trial changes for these rows, BY FILE (tests/men.reach.helpers.ts, src/scenes/men/reach.ts; no run):
- a held payment's stacks carry his own paying action from the stamp's tick (8 ticks after the action began
  on Donnie's call of seed 1987). Today they carry "top up", so the rows count them as stacks with no steps
  or sent alone, and their way in as a way with another action than his (no bar on it). On the trial they
  come under the rows' bars: a touch seen, the pad and the hold within 30 mm, no step over 60 mm, the body on
  the touch's step, and the way in's wrist step.
- the reach has two forms for a push clip: with a stack on its move (`lateOn`) and with none, come into from
  his top up (`afterTopUp`; reach.ts 762 to 764). On the trial the stamp appears inside the clip, so the form
  changes on that tick. What the wrist does on that tick: NOT READ by a run.
- the first tick's read counts a push only when a stack of his carries the action's own first tick on the
  tick after it (helpers 266). A held payment's stacks carry no stamp then, on the trial as today (today
  they carry the top-up's). So the counts stay.

FORECAST, each row:
1. rough, three whole nights: RED, at the wrist of a held payment's way in (the longest wrist step of the
   way in over 60 mm and over its even step by more than 2 mm) or at the body not on the touch's step. More
   likely than not; if it is GREEN this forecast FELL.
2. and 3. rough, the first tick's two rows: RED by following if row 1 throws before the read is kept (the
   bars of lines 105 to 128 come before the keeping at line 160); if row 1 is green, GREEN with Vince 0, 0, 0
   of 27, 52, 49 and Donnie 0, 0, 0 of 39, 73, 62.
4. to 6. film: as rough, row for row.
7. unlaid, rough, seed 2: GREEN: pushes that cut a sip 0 and 0; stacks drawn away before the hand 0 and 0
   (Donnie's call of seed 2, two stacks, comes under it on the trial: the risk is there).
The lines the men's builder asks set beside his (his today: Vince 205 stacks on a push, 201 seen at the
touch, 3 alone, 1 no steps; Donnie 268, 258, 4, 6; wrist 57.1 and 54.5 mm):
- stacks on a push: Vince 205, Donnie 268 (the same);
- no steps: Vince 0 or 1, Donnie 0 to 2; sent alone: Vince 0 to 3, Donnie 0 to 4 (by my tool on seeds 2 and
  1987, 9 stacks of the two men leave these two counts, Vince 3 and Donnie 6; seed 3 NOT READ);
- touch not seen: 0 and 0;
- the wrist's longest step through push clips: Donnie over 60.0 mm, Vince 57.1 mm or more;
- the two first tick lines: as in 2 and 3.

## 15. A count of section 10 set right (BY FILE; no run)

Section 10 said 16 test files name the pot's things. That count's pattern also matched `spotOf(`. By the
stricter pattern (`potOf(` as a word, `=== "pot"`, `!== "pot"`, `spot: "pot"`): 11 files, and one of them
(tests/game.sim.test.ts) reads the game's stage, not the world's pot: 10. Of the 10, by how each makes its
world: 6 make a world with no man's body in it or no night (cards, layout, letfall, namedplace, potfree,
slideback; the hold cannot act: `toppingUp` needs a body); tests/hands.bet
(seed 2, the page's systems, the player's own stacks in the pot); tests/table.dynamics (lines 374 to 560 on
a made-up world, no body; line 828 a night of seed 2); tests/table.handsteps (ran GREEN on the trial, 16 of
16); tests/table.tier-and-engine (seed 1987, three hands, the whole set: it reads the world's pot's worth as
a finite number not under nought, tick by tick, and the same night twice: BY FILE the hold keeps both).
Not run on the trial: all but tests/table.handsteps.

## 16. B6797 (3) / B6801 (1): the men's seven on 993a2475 (MEASURED; changes 0; one process at a time; prints kit/notes/b6759/seven.rough.out.txt, seven.film.out.txt, seven.seventh.out.txt; runner seven.sh.txt)

| start | rows | seconds (my bound) | / before, after | least available |
| rough, tests/men.reach.test.ts | 3 RED of 3 | 134 (200) | 1,867, 1,867 MB | 6,935 MB |
| film, tests/men.reach.test.ts | 3 RED of 3 | 137 (210) | 1,867, 1,867 MB | 6,911 MB |
| tests/men.moneyhand.test.ts, unlaid rough seed 2 | 1 GREEN of 1 | 34 (60) | 1,867, 1,867 MB | 6,914 MB |

The reds, each with its line and number, as printed:
- rough, three whole nights: "Vince: the longest wrist step of the way in at seed 1987 tick 68345
  vince.action.push-a-bet.3, his action "ante", its even step 70.8 mm: expected 0.07354504388059466 to be less
  than or equal to 0.07278232798533904" (tests/men.reach.test.ts line 128): 73.5 mm against 72.8 mm.
- film, the same row: the same way, "its even step 70.1 mm: expected 0.07320803482694549 to be less than or
  equal to 0.07214831459213489": 73.2 mm against 72.1 mm.
- the two first tick rows of each tier: "the whole nights' row above is read first: expected undefined to be
  defined": the row above threw before its read was kept. The two first tick lines are not printed.
The row stops at its first red: what other bars of it would say is NOT READ beyond the printed lines below.

The lines the men's builder asks, beside his (his: STATED by the lead's B6797 and B6801, today on c080ba3b):
| line | Vince, his today | Vince, 993a2475 rough / film | Donnie, his today | Donnie, 993a2475 rough / film |
| stacks on a push | 205 | 205 / 205 | 268 | 268 / 268 |
| with the hand's steps and seen at the touch | 201 | 205 / 205 | 258 | 268 / 268 |
| sent alone by the table | 3 | 0 / 0 | 4 | 0 / 0 |
| no steps | 1 | 0 / 0 | 6 | 0 / 0 |
| touch not seen | (not given) | 0 / 0 | (not given) | 0 / 0 |
| the wrist's longest step in a tick through push clips | 57.1 mm | 116.4 / 115.3 mm | 54.5 mm | 195.2 / 195.3 mm |
| the two first tick lines | (not given) | not printed | (not given) | not printed |
Where the wrist's longest step lies, as printed: Vince seed 3 tick 28656, vince.action.push-a-bet.2, his action
"ante"; Donnie seed 2 tick 47421, donnie.action.call.3, his action "call".
Other printed lines on 993a2475, rough / film:
- ways in to the first touch: Vince 131, wrist steps 615, over 60 mm 5 / 5; Donnie 177, 1,062, over 60 mm
  10 / 10; ways whose stacks carry another action than his: 0 and 0; ways too long for the clip's steps to
  its touch at 60 mm a step: Vince 3 (push-a-bet.3, call.3, push-a-bet.2), Donnie 3 (call.3, call.1, raise.1);
  the furthest a step is over its way's even step: Vince 21.9 mm, Donnie 106.7 mm (rough).
- at the touch, nearest pad to the stack at the most: Vince 28.0 / 27.7 mm, Donnie 18.9 / 19.0 mm (over 30: 0);
  the giver's hold: 20.4 / 20.0 and 17.6 / 17.6 mm; drawn elsewhere before the touch 0 and 0.
- the stack's longest step in a tick: Vince 59.0 / 58.5 mm, Donnie 54.5 / 54.6 mm (stacks over 60: 0).
- first step alone longer than the last step in the hand: 0 of 205 and 0 of 268.
- pierces while the hand has a stack: 0 of 9,619 drawings; at other times of a push clip 0 of 19,528 (rough).
- no steps, by the table's count, by seed (2, 1987, 3): Donnie top_up 2; Donnie top_up 1, Sal top_up 2,
  Vince top_up 2; Vince top_up 1, Donnie top_up 1.
- the seventh: Vince 27 pushes, the start before them "idle" 27, 38 stacks with the hand's steps, away before
  the hand 0 stacks; Donnie 40 pushes, "idle" 39 and "top up" 1, 60 stacks, away 0 stacks.

My forecast of section 14 against this:
- rows 1 and 4 RED at the wrist of a held payment's way in: HELD (the way named is Vince's ante of seed 1987);
  rows 2, 3, 5, 6 red by following: HELD; row 7 GREEN, 0 and 0: HELD;
- stacks 205 and 268: HELD; no steps Vince 0 or 1, Donnie 0 to 2: HELD (0, 0); alone Vince 0 to 3, Donnie 0
  to 4: HELD (0, 0); touch not seen 0, 0: HELD; the wrist Donnie over 60.0 mm, Vince 57.1 mm or more: HELD
  (195.2, 116.4 mm); the seconds and the MB: HELD.
Nothing here is a cause: the print holds the numbers and the places and no more.

## 17. B6801 (2): the read of Sal's call, the forecast, written before the run

One read, the tool tests/zz_sal.test.ts as it is on dbe7ea21 (changes 0), seed 1987, ticks 81,740 to 81,880,
stack.Sal.42; about 25 s, 45 s at the most; no file laid (the print goes to /dev/shm); / stays at 1,867 MB.
By my print of 10:01 PM (gap.differ.txt): on the trial stack.Sal.42 is stamped "call" first 81,796, his "call"
since 81,780, touch 4 and let go 28 after the stamp, going alone from 9 after it.
FORECAST: the game says man_tops_up and his call on tick 81,752. His "top up" runs 28 ticks to 81,780 with
"call" waiting behind it in the queue. His "call" runs 24 ticks, 81,780 to 81,804. "idle" begins 81,804 with
no order of the game on that tick, and the stamp is cut there. So, as with the ante, it is said in the men's
queue (the squeeze of src/scenes/sal/puppet/system.ts) and not by a game order. If an order of the game
falls on 81,804 or the "call" runs another length, this forecast FELL.

## 18. B6801 (2): the read of Sal's call (MEASURED; kit/notes/b6759/salcall.out.txt, salcall.raw.txt; commit dbe7ea21, changes 0; 24 s, exit 0; / 1,867 MB before and after; no file laid)

- tick 81,753: the game says man_tops_up and his call (1 stack) and betting_round_ended; stack.Sal.42 comes
  as a top-up stack; the payment waits (`waitingPay` since 81,753).
- "top up" since 81,756 until 81,780 (24 ticks), with "call" behind it in the queue (27 ticks asked).
- "call" variant 0 since 81,780 until 81,804: 24 ticks; the queue empty.
- stack.Sal.42 at rest on his pile 81,793; stamped "call" first 81,796 (his "call" since 81,780).
- "idle" begins 81,804 (until 81,820). The game's happenings of the span: line_said 81,765, draw_started and
  Donnie's draw turn 81,843, line_said 81,855: none on 81,804. The stamp is cut 81,804; the world's stack at
  rest 81,827.
The forecast of section 17: HELD in the answer (his "call" runs 24 ticks to 81,804, "idle" begins there by no
order of the game, the stamp is cut there; said in the men's queue as with the ante). FELL in two numbers:
the game's tick is 81,753, not 81,752; his "top up" runs 24 ticks from 81,756, not 28 from the game's tick.
The men's builder's diff d4656fd4 against this print, BY FILE: its two lines act when a new order comes while
his action is "top up"; in the span Sal's action and queue change on 81,756, 81,780 and 81,804 only, so no
such order is printed. It would NOT TOUCH the replacing of his call.

## 19. B6801 (3): the three files of section 15 that step a night and were not run on the trial: would they see a held payment (BY FILE and by older prints; no run)

A payment is held only for a man whose slice has a `from` (the men's system is in the world; it is in all
three: `makeSystems` or `startNight`) and only on a tick on which he tops up. So a file sees one only if its
night reaches such a tick.
Where the first such ticks lie: seed 1987: Donnie tops up on tick 38,868, in hand 7 (MEASURED today on the
trial; the same tick in my older print /tmp/worldall.6df82b66.1987.txt, whose five top-up ticks 38,868,
63,132, 68,312, 81,753, 93,679 and whose night's end 122,309 are today's). Seed 2: Donnie's held call is
stamped 47,420, his "call" since 47,408 (MEASURED today); in my older print /tmp/worldall.494ad847.2.txt his
first top-up is on tick 47,296, in hand 8 (that print's night ends 71,632, today's 71,492: 140 ticks apart,
so its ticks are near today's, not today's).
- tests/table.tier-and-engine.test.ts (Pass 15): seed 1987, the whole set, stops after 3 hands or 90,000
  ticks. By the older print hand 3 ends on tick 20,080 and hand 6 on 32,998, before 38,868. It would NOT see
  a held payment.
- tests/table.dynamics.test.ts (the real engine 5-hand night, line 826): seed 2, film and rough, stops after
  5 hands. By the older print hand 5 ends on tick 33,664; the first top-up is in hand 8, about 13,700 ticks
  later. It would NOT see one. Its other rows make a world with no night (lines 321, 654, 785).
- tests/hands.bet.test.ts: seed 2, the player by hands, the first hand only (his turn at tick 3,424 and his
  next turn of the round). BY SUM no man tops up in the first hand of a night (the first top-up of either
  night read is in hand 7 or 8). It would NOT see one.
So none of the three would see a held payment. Not run on the trial: all three. Today's hand-end ticks on
993a2475: NOT READ by a run (the 1987 print agrees with today in six ticks; the seed 2 print is 140 ticks off
at the night's end).

A second road for tests/hands.bet (BY SUM from config/showcase.json): a man starts with 20 stacks (200 at 10)
and pays in one hand at the most 1 (ante) + 3 (before the draw: 1 with two raises) + 6 (after the draw: 2
with two raises) = 10. `pay` in src/game/game.ts (line 1201) tops a man up only when the payment is more than
he has. So no man tops up in the first hand of a night. (The keys' 5 stacks are not in the sum.)

## 20. Past the three: which other test files reach a held payment (BY FILE; no run; not asked)

Read: the 152 files under tests/ that name `night.first`, for the ones that play nights of seeds 2, 1987 or
3 to the end. A held payment was MEASURED today on seed 2 (stamp tick 47,420), on seed 1987 (five top-ups
from 38,868). On seed 3 the men's row's print holds a wrist step of 116.4 mm in Vince's "ante" at tick
28,656; whether a held payment is there is NOT READ (seed 3 on the trial by my tool is not done).
(A) tests/men.wrists60.test.ts: whole nights of seeds 2, 1987 and 3, rough, the list read; the bones hand_L
    and hand_R of Vince and Donnie on EVERY tick; its bar is 60 mm a tick (WRIST_PACE_M, line 45; `expect(over)
    .toEqual([])`, line 148). The trial's print of tests/men.reach reads the same men's wrist "in a tick
    through push clips" at 195.2 mm (seed 2, tick 47,421, Donnie, "call") and 116.4 mm (seed 3, tick 28,656,
    Vince, "ante"), and 73.5 mm on the way in (seed 1987, tick 68,345, Vince, "ante"). FORECAST BY FILE: RED
    on the trial on all three seeds. Not run. It is not one of the men's seven as named in B6797.
(B) tests/table.loosesteps.test.ts: the whole night of seed 2, rough, every drawn thing on every tick; bars:
    0 steps over 60 mm by the table, the largest under 100 mm. It reaches the held call. What it would read:
    NOT READ. (The men's row on the trial prints the stacks' longest step at 59.0 and 54.6 mm, rough.)
(C) tests/table.twonights.test.ts: seed 2 whole, then seed 5, both tiers; bars: night two's steps and drawn
    places the same after night one as alone; 0 stacks drawn standing over 2 mm up. It reaches seed 2's held
    call. Whether a held stack is drawn standing in the air: NOT READ. Seed 5's top-ups: NOT READ.
(D) Reach such a tick and draw a man, with no stack and no wrist bar found by a pattern read (NOT READ line
    by line): men.cuts, men.cutclock, men.breathact, men.laughbuild, men.linewait, men.salglassbetween,
    men.salholdstands, men.pacebefore, men.actlaugh, scene.sal/vince/donnie.body-wholestep, table.fansteps.
(E) Stop before the first top-up, or play one hand (hand.whole: no top-up, by the sum above): hands.bet,
    table.dynamics, table.tier-and-engine (section 19), hands.betpile-men, table.touchlate, men.wayin
    (40,000 ticks of seed 2), men.followhand, men.reachlook's first row, men.moneyfar.
(F) tests/men.reachjoins.test.ts reads Donnie's right wrist on seed 1987 ticks 51,880 to 51,960 and Vince's on
    seed 3 ticks 52,300 to 52,380: after the first top-ups; whether a held payment lies in either span: NOT READ.
Not sorted: the other files of the 152.

Section 20, two lines more (BY FILE and by older prints; no run):
(F) set down: tests/men.reachjoins would NOT see a held payment. A payment is held only from a top-up's tick
    and for 120 ticks at the most (30 puppet steps). Seed 1987's top-ups are on ticks 38,868, 63,132, 68,312,
    81,753 and 93,679 (today's): none within 120 ticks before 51,880 to 51,960. Seed 3's, by my older print
    /tmp/worldall.6df82b66.3.txt alone (not today's ticks): Vince on 28,623 (hand 6) and Donnie on 86,254
    (hand 15): none within 120 ticks before 52,300 to 52,380. Seed 3's first is 33 ticks before the tick 28,656
    at which the trial's men's row prints Vince's 116.4 mm in his "ante".
(C) one line more: while a payment waits the trial makes and moves no stack for it; the hold is one entry of
    seat, stacks, kind and since in `things.waitingPay` (src/scenes/table/index.ts lines 104 and 105 on
    993a2475). So nothing new is drawn while it waits; what tests/table.twonights reads when it is pushed is
    still NOT READ.

## 21. B6821: R1's table side, by file and by the kept takes (no run, no build, no src line)

The men's builder's paper read: scratch/men_builder/b6036/PAPER.B6802.md, last changed by aa5e1ef5 (the
branch's tip when I fetched it: 75504ab42bf0e270e839ba17151b1105cd6e7e63). Nothing else of his was read.

### 21.1 What the table knows on the tick it holds a payment (BY FILE)
- Which stacks: NOT under the trial's rule as it stands. `pushToPot` (money.ts line 149) picks at the push:
  those at rest as drawn first, then the highest, then by id. Which are at rest then hangs on the tick his
  paying action begins, and that tick is the men's system's. It can be said at the hold only if the pick is
  made at the hold: his stacks at rest then, the highest first, then the top-up's in the order sent.
- Where across the felt: yes. `bringStacks` (money.ts line 118) starts each top-up stack on a path on the
  top-up's tick, and `startPath` (cards.ts lines 153, 154) writes its end on the stack as `toX`, `toZ`, with
  its pile.
- When it will lie there: yes. `pathT0 + pathFly + pathSlide` is on the stack; the n-th starts 1 + 4 n ticks
  after the top-up.
- How high: by a sum only. The end height is read at the landing from what lies under (cards.ts lines 197
  to 208). The sum: the pile's rest height plus one stack's height (6 mm) for each stack that will lie under
  it. It holds while no stack under it is taken or moved before it lands.

### 21.2 The same on one kept case (MEASURED on the takes of section 16, tool dbe7ea21, seed 1987, Donnie's call)
- At the hold (tick 38,868) Donnie has three stacks at rest: stack.Donnie.16 (pile 1, y 0.743),
  stack.Donnie.17 (pile 0, y 0.743), stack.Donnie.19 (pile 0, y 0.749). The payment is 4. The top-up is 20
  stacks, stack.Donnie.20 to .39; each carries toX, toZ, its pile and pathT0 38,869 + 4 n, 13 + 17 ticks.
- stack.Donnie.20 (the top-up's first) is on its path in the take of 38,896 and at rest in the take of
  38,900: its place is its toX, toZ to the last bit (0.0000 mm across the felt) and y 0.749, the sum's
  (0.743 + 0.006, on stack.Donnie.16). Its landing tick by the sum is 38,899.
- The push is on 38,900 and takes 19, 20, 16, 17 (mvNth 0, 1, 2, 3). Each one's stamped place (mvFx, mvFy,
  mvFz) is its toX, toZ and its height above, to the last bit. 19 and 20 are both at 0.749 to the last bit;
  the id parts them.
- So on this case a mark made at the hold by the rule of 21.1 would name the four that went, and its places
  would be the stamp's places with 0.0000 mm between them. One case; no other was read.
- Where the sum falls, on the same takes: stack.Donnie.21 is on its way to y 0.755 in the take of 38,896 (on
  17 and 19) and lies at y 0.743 in the take of 38,904, because the payment took 17 and 19 from under it on
  38,900. It is not a stack of the payment.
- stack.Donnie.20 carries the top-up's own stamp through 38,900 (mvKind "top_up", mvSince 38,868, mvCut
  38,892). A thing carries one stamp. So the mark cannot be written in the stamp's own keys on a top-up's
  stack: it needs names of its own, and the men's line 724 would read those names.

### 21.3 What it would cost in lines of mine (an estimate BY FILE; nothing written)
- src/scenes/table/index.ts: `holdPay` picks and marks (about 20 to 25 lines); `payWaiting`'s ready test and
  the two `pushToPot` calls take the marked ones (about 4 lines changed); the mark is taken off at the push
  (about 3 lines).
- src/scenes/table/money.ts: 0 to 2 lines (the order at the push kept as the mark's).
- src/scenes/table/handsteps.ts: 0 lines if the mark has names of its own. If it were the stamp's keys, four
  readers of mine would misread it: `stampMen` would write the action he is doing on the next step ("top
  up"), `waitingForHisAction` and `drawnOnMove` would draw the stack where the mark says before it lies there,
  and `toppingUp` reads the top-up's stamp on the same stack.
- src/core/world.ts: 0 lines (the mark rides on the things' data).
- About 30 lines of src/scenes/table in all. `new WeakMap` stays 4. No import from src/shop.

### 21.4 Which rows of mine would read it (BY FILE)
- tests/table.payhold.test.ts (the trial's own row: none made at his hand, none stamped by "top up", none
  stamped before its action began).
- The five that ran on the trial: tests/table.handsteps, table.touchtick, table.touchlate, table.turnshort,
  table.twonights. And tests/table.steady-alloc and the bit-for-bit row of tests/table.tier-and-engine.
- My tool's count (436 of 436 by steps on the trial) would have to be read again: the pick changes.
- A new row would be owed: the mark's place against the stamp's place at the push, in mm, on seeds 2 and 1987.

### 21.5 What goes wrong if the place said early is off
- If the push writes the stamp from where the stack lies then (as `stampMove` does today, handsteps.ts lines
  354 to 356), the way's end moves by the offset on the stamp's tick, and the wrist steps that far on that
  tick on top of its paced step.
- If the push keeps the mark's place, the wrist does not step but the hand is at the said place and the
  stack is the offset away from it.
- The offset on the one case read is 0.0000 mm. It is not small where the payment is pushed before its
  stacks rest: `payNow` pushes at once when the game says something that reads the pot or his money, and
  `payWaiting` pushes after 30 puppet steps whatever lies. There a marked stack can be in the air, and the
  offset is up to its whole way from his hand (0.497, 0.94, 0 for Donnie) to its pile.
- It is also off where a stack under a marked one is taken or moved between the hold and the push (the case
  of stack.Donnie.21 above, 12 mm in height, had it been marked).

### 21.6 R1 against R2, my view in three lines
1. R1's table side can be said and is small, and on the one case read its places are the stamp's to the last
   bit; but it changes which stacks go whenever his action begins after more than the payment's count have
   landed, so the trial's own reads must be made again.
2. R1 does not cover a payment pushed before its stacks rest or a pile touched between hold and push; there
   the way's end still moves on one tick, and only a rule of R2's kind (pace anew from where the wrist is)
   keeps the wrist from stepping.
3. So I rank R1 first, weakly, for the plain case, and I would not call it whole without R2's rule behind
   it; if only one is built, R2 alone covers every case, at the price of a later touch. Not built; not read
   in mm.

### 21.7 B6821 (2): the two longest steps
My prints do NOT hold the wrist's place on either tick. They hold the step's length and its tick only:
195.2 mm at seed 2 tick 47,421 (Donnie, "call") and 116.4 mm at seed 3 tick 28,656 (Vince, "ante"), from
the men's row's own print. By my tool on seed 2: Donnie's "call" is since 47,408; stack.Donnie.20 and .21
are stamped first on 47,420 and known on 47,420; the stated touch is 12 ticks after the action's start,
which is the stamp's own tick; the longest step is printed for the tick after it. On seed 3 the stamp's
tick is NOT READ. The world's own `handR` in my takes is the stand-in's hand, not the drawn wrist the row
reads, and the takes are of seed 1987 only. The jump by its parts: NOT READ.

### 21.8 A second road for the height's sum and for "no settling", from older prints (weak; older code)
My kept prints /tmp/worldall.494ad847.2.txt (seed 2) and /tmp/worldall.6df82b66.1987.txt (seed 1987), places
to 0.001 mm, a line where a thing changes. They are of older code, not the trial, and they do not hold toX,
toZ. Read: every stack of a man who topped up that came to rest on a pile after his top-up's tick (his
top-up's stacks and winnings alike): 20 landings on seed 2 and 100 on seed 1987.
- Every landing's height is 743 + 6 k mm, k a whole number (743 to 797 on 115; 881, 911, 959, 977 and 983 on
  5, winnings on tall piles).
- After the landing no line of the 120 gives the stack another place while it rests on the pile (0 lines).
What this does not say: that the place is the said end (not in these prints), or anything of the trial.

## 22. B6826: tests/men.wrists60 on the trial 993a2475, one run. FORECAST, written before the start

Command: `NO_COLOR=1 timeout 220 npx vitest run tests/men.wrists60.test.ts` on 993a2475, changes 0, one
process, root read first, no start under 1,640 MB. No file laid but its print (kit/notes/b6759/wrists60.out.txt).
- The three whole-night rows (seeds 2, 1987, 3): RED, 3 of 3. The three rows of the first describe: GREEN.
  So 3 failed, 3 passed of 6.
- Seed 2: an OVER line of Donnie R at tick 47,421, within 1 mm of 195.2 mm; no OVER line of Vince (weak).
- Seed 3: an OVER line of Vince R at tick 28,656, within 1 mm of 116.4 mm.
- Seed 1987: an OVER line of Vince R at tick 68,345, 70 to 76 mm (weak: the men's row reads that step as a
  step of the way in); an OVER line of Donnie R within 40 ticks after 38,892 (weak).
- OVER lines in all three nights: 10 to 40 (weak; the men's row counts 5 and 10 way-in steps over 60 mm).
- Every OVER line within 130 ticks after a top-up of that man (weak; seed 3's top-ups are from an older print).
- Seconds: 140 (bound 220). Least available: 6,500 MB or more. Root: 1,867 MB before and after, within 5.
If it is ended from outside at 220 s, or a forecast line falls, I stop and mail.

### 22.1 What the run gave (MEASURED; kit/notes/b6759/wrists60.out.txt, 10 lines)

Commit 993a2475a6cac9b76fc90ac0adf4c8357927b463, changes 0, one process, START 11:08:13 PM, END 11:11:54 PM.
THE RUN WAS ENDED FROM OUTSIDE at 220 s by its own bound (exit 124). Vitest wrote no row's verdict and no
count of passed and failed.
- FORECAST FALLEN: seconds. I said 140; at 220 only the row of seed 2 had printed. My 140 was the time of
  the men's seven (134 and 137 s), not a sum of this file's ticks: a miss of mine.
- FORECAST FALLEN: root. 1,867 MB before, 1,853 MB at the end: the ended run left its own folder in /tmp
  (/tmp/hDt9tEXLZcHGTgoFa3uVA, 252 files, 14 MB, written 11:08 PM). I took that folder out; 1,867 MB again.
- NOT READ: 3 failed and 3 passed of 6; every line of seeds 1987 and 3; the count of OVER lines; every OVER
  line within 130 ticks after a top-up.
- HELD, seed 2 (its print is whole): last tick 71,492; one OVER line, "Donnie R 195.2 mm, seed 2 tick 47421,
  call, a cut: donnie.action.call.3 step 3 -> donnie.action.call.3 step 3"; no OVER line of Vince; the
  longest steps Vince L 58.6 mm (tick 8,192), Vince R 57.8 mm (tick 34,068), Donnie L 58.5 mm (tick 38,360).
  With an OVER line the row's expect at line 148 fails BY FILE; its verdict was not written.
- HELD: least available 6,975 MB.
Time by sum: the OVER line of seed 2 was not in the print at 11:09:41 PM and was at my next read, so seed
2's 71,492 ticks took about 90 s from the start, about 1.3 ms a tick. Seed 1987 is 122,309 ticks (today's):
about 155 s more, so its row would end about 245 s after the start. Seed 3 ended at 102,170 on an older
print: about 130 s more. The whole file about 375 s by this sum. Each row's own limit in the file is 600 s.

## 23. B6826's line, BY FILE, no run: a held payment whose paying action never begins (trial 993a2475)

Two ways out, by src/scenes/table/index.ts lines 108 to 133 and handsteps.ts lines 406 to 438.
(a) The game says something first. Any of: another move or ante of his, keys matched, stacks returned (to
    any seat), the pot pushed, the hand ended, a deal started. Then `payNow` pushes the held payment on that
    tick as a payment was pushed before the trial, but for the pick: stacks at rest on his piles and drawn
    where the world has them go first, then the highest. In the men's builder's made hand (top-up and bet
    of 2 on one tick, stacks returned 8 ticks after) this is the way out, on the 8th tick, not the 120th:
    by sum no top-up stack is at rest yet then (the first lands 31 ticks after the top-up's tick), so the 2
    are older stacks of his if 2 rest on his piles, else top-up stacks on their way or at his hand's point,
    as before the trial. On the same tick the take-back is started from the pot.
(b) Nothing is said for 120 ticks. Then `payWaiting` pushes it. By sum all 20 top-up stacks are at rest by
    then (the last starts 77 ticks after the top-up's tick and goes 30), so the stacks are the highest at
    rest on his piles.
Either way the stamp has no action written on that tick (`stampActionNow` is called only when his paying
action had begun). `stampMen` then waits 4 ticks at the most for him to begin an action and writes the one
he is doing then, whatever it is: on the base form "top up", "take stacks back" or his idle. The stack is
drawn where it lay until that is written. What is drawn after is the men's reach's reading of that action
for a push: NOT READ by me.
MISS in section 4 of this paper: I wrote "with no hand at it, from stacks at rest on his pile and not from
the stand-in point". By file the stamp is not written alone (that is only for a gather and a pot), and the
stacks are from rest only where enough rest: so on way (a) at 8 ticks neither half holds as I wrote it.
Not run. No night with that all in is read on the trial.

### 23.1 What is drawn after, BY FILE (read 11:16 PM; sets the MISS line of section 23 right in one half)

The men's reach has a track only for the clips named in PUSH_STEPS (src/scenes/men/reach.ts lines 405 to
465). Its giver looks the track up by the stamp's action (lines 1053 to 1057): for a push kind whose stamp
took "top up", "take stacks back" or his idle there is no track and the giver gives null. The table then
counts the move once in `noSteps` (handsteps.ts lines 219 to 236) and, the action having been written after
the move's first tick, draws the stack going alone from the tick the action was written (`aloneSteps`,
handsteps.ts lines 469 to 470; onmove.ts lines 38 to 46), in a slide of 12 ticks or longer.
So "with no hand at it" of section 4 holds BY FILE, by this road (no steps given), not by `mvAlone`. The
other half stays as section 23 has it: from stacks at rest only where enough rest.
If his action then is a push clip's own (he began "push a bet" within the 4 ticks) the giver gives steps as
for any payment. Not run.

## 24. B6834: four starts, one after the other. FORECASTS, each written and pushed before its start

Pace BY SUM from section 22.1, set right: seed 2's row of tests/men.wrists60 ended between 88 and 113 s after
the start (its line was not in the print at 88 s; my next read came 25 s later), so 1.1 to 1.5 ms a tick with
the two men drawn each tick, and about 10 s before the first tick.

### 24.1 Start (1): the wrist read of seed 2. FORECAST
Command: `ZZ_SEED=2 ZZ_MAN=Donnie ZZ_FROM=47404 ZZ_TO=47424 NO_COLOR=1 timeout 94 npx vitest run
tests/zz_wristread.test.ts` on the tool branch dbe7ea21 (the trial 993a2475 and three tool commits), with the
one untracked probe tests/zz_wristread.test.ts (taken out after start (2)); one process; rough files; root
read first. The probe draws Vince and Donnie on every tick as tests/men.wrists60 does and prints, on each tick
of the span: Donnie's action, variant and start tick; the clip and step drawn; hand_R in the room; its step
from the tick before by x, y, z; the payments that wait; each stack of his with a push stamp (kind, nth, first
tick, since, known, action, where it lay, the stamped top, the wrist's way to the top, where the world has it).
- Seconds: 75 (bound 94, 1.25 times). Exit 0. Least available 6,500 MB or more. Root within 5 MB.
- The step of hand_R on tick 47,421: within 1 mm of 195.2 mm. Every other step of the span under 60 mm.
- Donnie's action on tick 47,420: "call", variant 3, since 47,408.
- Two stacks with a "call" stamp, nth 0 and 1 of 2, since 47,408 and known 47,420 on tick 47,420; none with
  a since on ticks 47,404 to 47,419.
- Their first tick: 47,420 (weak, 5 in 10; 47,416, pushed by the 120 ticks' end, is the other reading: by an
  older print of older code his top-up is on tick 47,296).
- A payment waits ("call 2") on tick 47,404; none waits on tick 47,420.
- On tick 47,421 the wrist is nearer the stamped top than on tick 47,420 (weak).

### 24.2 Start (1), what it gave (MEASURED; kit/notes/b6759/wristread.2.out.txt, 92 lines; the probe and its
runner beside it as zz_wristread.test.ts.txt and wristread.sh.txt)
Commit dbe7ea21 with the one untracked probe, one process, START 11:28:31 PM, END 11:29:35 PM, exit 0, 64 s by
the wall (60.5 s by the probe's own clock, 0.9 s of it before the first tick), least available 6,973 MB, root
1,867 MB before and after. Forecast lines: HELD but two, which fell by one tick as I worded them.
THE LABEL: the probe prints the world's tick after a step, as tests/men.wrists60 does. A stamp whose first
tick is 47,420 is first in the world on the print labelled 47,421. So "tick 47,421" of the 195.2 mm is the
first draw on which the stamp is in the world.
- FELL as worded: I said the two stamped stacks and the end of the wait show on tick 47,420. They show on the
  print labelled 47,421 (first 47,420, since 47,408, known 47,420); the wait "call 2 since 47384" is printed
  through 47,420 and is gone on 47,421.
- FELL as worded: "variant 3". His slice says variant 2; the clip drawn is donnie.action.call.3.
- Donnie: "top up" since 47,384, drawn at step 5 of donnie.action.top-up-his-money.1 on 47,404 to 47,407;
  "call" since 47,408, a cut, drawn donnie.action.call.3 steps 0, 1, 2, 3 from 47,408, 47,412, 47,416, 47,420.
- The payment: held since 47,384; his paying action's first tick 47,408; pushed 47,420 (stack.Donnie.20 nth 0
  and stack.Donnie.21 nth 1 of 2, from 340.7 743.0 4.5 and 384.5 743.0 71.7 mm; the stamped top 340.7 743.0 4.5).
- hand_R, mm in the room:
    47,404 to 47,407   698.6 646.6 -209.7   (step 46.3 on 47,404)
    47,408 to 47,411   698.6 697.0 -209.7   step 50.4, parts 0.0 +50.4 0.0
    47,412 to 47,415   698.6 747.4 -209.7   step 50.5, parts 0.0 +50.5 0.0
    47,416 to 47,419   698.6 798.0 -209.7   step 50.5, parts 0.0 +50.5 0.0
    47,420             691.3 839.8 -205.0   step 42.7, parts -7.2 +41.8 +4.7
    47,421 to 47,423   543.2 751.6 -113.4   step 195.2, parts -148.1 -88.1 +91.6
    47,424             504.4 778.2 -89.4    step 52.9, parts -38.8 +26.6 +24.1
- THE JUMP BY ITS PARTS: 195.2 mm = 148.1 mm toward the table across x, 88.1 mm down, 91.6 mm across z, on
  the first draw with the stamp in the world, with the clip's step unchanged (step 3 on both draws).
- The wrist's way to the stamped top: 419.7 mm on 47,420 (my sum from the two places; the stamp is not in
  the world yet), 234.6 mm on 47,421, 192.0 mm on 47,424.
- Before the stamp the wrist goes straight up, 50.4 to 50.5 mm a step, x and z standing, for three steps.
- Every step of the span but the one is under 60 mm (the most 52.9).
- The trial's giver's stated touch there (kept print gap.trial.out.txt, lines of stack.Donnie.20 and .21:
  "first 47420 ... since 47408 ... steps touch 12 letGo 36", counted from the first tick): tick 47,432, which
  is 24 ticks after his action's start, step 6. MISS of mine in section 21 and the 11:05 PM mail: I wrote
  "12 ticks after the start"; it is 12 after the stamp and 24 after the start.
- Two more stacks of his carry an older push stamp in the span (stack.Donnie.16 and .17, "bet", first 46,890,
  cut 46,988, lying in the pot): not this action's, since 46,892.

### 24.3 The six held payments by my kept prints (no run): hold, his paying action's first tick, push
From kit/notes/b6759/gap.trial.out.txt (first, since) and the top-up ticks of section 19; seed 2's hold now
MEASURED by start (1).
| payment | hold | action's first tick | push | hold to action | action to push |
|---|---|---|---|---|---|
| Donnie's call, 1987 | 38,868 | 38,892 | 38,900 | 24 | 8 |
| Sal's ante, 1987 | 63,132 | 63,156 | 63,172 | 24 | 16 |
| Vince's ante, 1987 | 68,312 | 68,336 | 68,344 | 24 | 8 |
| Sal's call, 1987 | 81,753 | 81,780 | 81,796 | 27 | 16 |
| Vince's call, 1987 | 93,679 | 93,704 | 93,711 | 25 | 7 |
| Donnie's call, seed 2 | 47,384 | 47,408 | 47,420 | 24 | 12 |
Seed 3's: NOT READ until start (2). Seed 1's two: NOT READ.

### 24.4 Start (2): the wrist read of seed 3. FORECAST
Command: `ZZ_SEED=3 ZZ_MAN=Vince ZZ_FROM=28640 ZZ_TO=28660 NO_COLOR=1 timeout 50 npx vitest run
tests/zz_wristread.test.ts`, the same commit and probe, one process.
- Seconds: 40 (bound 50, 1.25 times; by start (1)'s 1.26 ms a tick and 4 s around it). Exit 0. Least
  available 6,500 MB or more. Root within 5 MB.
- The step of hand_R on the print labelled 28,656: within 1 mm of 116.4 mm. Every other step under 60 mm.
- Vince's action there: "ante". One stack with an "ante" stamp, nth 0 of 1, first 28,655, first seen on the
  print labelled 28,656; the wait "ante 1" printed through 28,655 and gone on 28,656.
- His ante's first tick: 28,647 or 28,648 (weak; 7 or 8 ticks before the push on his two of 1987). The
  hold: 28,623 or 28,624 (weak; an older print of older code has his top-up on 28,623).
- On 28,656 the wrist is nearer the stamped top than on 28,655.

### 24.5 Start (2), what it gave (MEASURED; kit/notes/b6759/wristread.3.out.txt)
Commit dbe7ea21 with the one untracked probe, one process, START 11:30:39 PM, END 11:31:21 PM, exit 0, 42 s by
the wall (38.2 s by the probe's clock), least available 6,961 MB, root 1,867 MB before and after. The probe is
taken out of the tree (0 changes after).
- FORECAST FALLEN: "every other step under 60 mm". The print labelled 28,660 has a step of 72.7 mm (parts
  +61.5 -7.5 +38.0), clip step 2 to 3, four ticks after the stamp is in the world.
- HELD: the rest. Seconds 42 against 40 (bound 50).
- Vince: "top up" since 28,624, drawn vince.action.top-up-his-money.1 steps 4 and 5 on 28,640 and 28,644;
  "ante" since 28,648 (slice variant 1, clip vince.action.push-a-bet.2), a cut, steps 0, 1, 2, 3 from 28,648,
  28,652, 28,656, 28,660.
- The payment: held since 28,623 ("ante 1 since 28623", printed through 28,655); his paying action's first
  tick 28,648; pushed 28,655 (stack.Vince.20, nth 0 of 1, first 28,655, since 28,648, known 28,655, from and
  top -397.3 743.0 23.5 mm), first in the world on the print labelled 28,656. Hold to action 25, action to
  push 7.
- hand_R, mm in the room:
    28,640 to 28,643   -705.3 870.4 -3.7
    28,644 to 28,647   -721.8 883.3 -43.1   step 44.5
    28,648 to 28,651   -672.9 876.8 -20.7   step 54.2, parts +48.9 -6.5 +22.3
    28,652 to 28,655   -624.7 877.1 -0.7    step 52.1, parts +48.2 +0.3 +20.0
    28,656 to 28,659   -536.6 859.8 73.3    step 116.4, parts +88.1 -17.3 +74.0
    28,660             -475.1 852.3 111.2   step 72.7, parts +61.5 -7.5 +38.0
- THE JUMP BY ITS PARTS: 116.4 mm = 88.1 mm across x toward the table, 17.3 mm down, 74.0 mm across z, on the
  first draw with the stamp in the world; the clip goes from step 1 to step 2 on that draw (on seed 2 the
  clip's step stood).
- The wrist's way to the stamped top: 265.1 mm on 28,655 (my sum), 188.4 mm on 28,656, 160.3 mm on 28,660.
  MISS: commit 5e424ad3 has 198.3 and 159.2 mm on this line, written before I had read the print's two
  numbers; set right here from the print (my sum from the two places gives 188.5 and 160.3).
- The steps before the stamp (54.2, 52.1 mm) and the two after it (116.4, 72.7 mm) go the same way across
  the felt (x and z both up); the two after are 2.2 and 1.4 times as long.

### 24.6 Start (3): tests/men.wrists60 -t "seed 3 read" on 993a2475. FORECAST
Command: `NO_COLOR=1 timeout 220 npx vitest run tests/men.wrists60.test.ts -t "seed 3 read"`, changes 0, one
process, root read first.
- RED: 1 failed, 5 skipped of 6.
- OVER lines of Vince R at tick 28,656 (116.4 mm) and at tick 28,660 (72.7 mm). No OVER line before 28,656.
- OVER lines in all: 2 to 10 (weak); each of Vince or Donnie within 130 ticks after a top-up of his (weak;
  Donnie's top-up of seed 3 is on tick 86,254 by an older print of older code).
- Seconds: 140 (bound 220; 1.3 ms a tick by starts (1) and (2), the night about 102,000 ticks by an older
  print). Least available 6,500 MB or more. Root within 5 MB.

### 24.7 Start (3), what it gave (MEASURED; kit/notes/b6759/wrists60.seed3.out.txt, 54 lines)
Commit 993a2475a6cac9b76fc90ac0adf4c8357927b463, changes 0, one process, START 11:32:30 PM, END 11:34:49 PM,
exit 1, 139 s by the wall (forecast 140, bound 220), least available 6,987 MB, root 1,866 MB before and after.
Vitest: "Test Files 1 failed (1)", "Tests 1 failed | 5 skipped (6)": the row of seed 3 is RED, at
"ticks with a wrist over 60 mm: expected [ ...(7) ] to deeply equal []". Last tick 101,814.
- HELD: red, 1 failed and 5 skipped; Vince R 116.4 mm at tick 28,656 and 72.7 mm at tick 28,660; no OVER line
  before 28,656; 7 OVER lines (I said 2 to 10); seconds.
- NOT READ by this print: whether the five of Donnie's lie within 130 ticks after a top-up of his (the print
  holds no top-up; an older print of older code has his on tick 86,254, which is after them).
- The seven OVER lines:
    Vince R 116.4 mm, tick 28,656, ante, a cut: vince.action.push-a-bet.2 step 1 -> step 2
    Vince R 72.7 mm, tick 28,660, ante, a cut: vince.action.push-a-bet.2 step 2 -> step 3
    Donnie R 66.4 mm, tick 85,932, raise, a cut: donnie.action.raise.1 step 0 -> step 1
    Donnie R 66.3 mm, tick 85,936, raise, a cut: step 1 -> 2
    Donnie R 66.3 mm, tick 85,940, raise, a cut: step 2 -> 3
    Donnie R 66.2 mm, tick 85,944, raise, a cut: step 3 -> 4
    Donnie R 66.2 mm, tick 85,948, raise, a cut: step 4 -> 5
- Donnie's five are even steps, 66.2 to 66.4 mm, on the first five steps of his raise, from its first step:
  not the one-tick jump of a stamp come late, by their shape. What lies beside that raise (a top-up, a held
  payment): NOT READ.
- The longest of the other two wrists: Vince L 59.1 mm, Donnie L 59.2 mm.

### 24.8 Start (4): tests/men.wrists60 -t "seed 1987" on 993a2475. FORECAST
Command: `NO_COLOR=1 timeout 220 npx vitest run tests/men.wrists60.test.ts -t "seed 1987"`, changes 0, one
process, root read first.
- RED: 1 failed, 5 skipped of 6. Last tick 122,309.
- An OVER line of Vince R at tick 68,345, 70 to 76 mm (the men's row has 73.5 mm there).
- An OVER line of Donnie R at tick 38,901, over 100 mm (weak; the first draw with his call's stamp of 38,900).
- An OVER line of Vince R at tick 93,712 (weak; the first draw with his call's stamp of 93,711).
- OVER lines in all: 3 to 14 (weak). None before tick 38,868, his first top-up of the night.
- Seconds: 168 (122,309 ticks at 1.3 ms and 9 s around them; bound 220). Least available 6,500 MB or more.
  Root within 5 MB.

### 24.9 Start (4), what it gave (MEASURED; kit/notes/b6759/wrists60.seed1987.out.txt, 54 lines)
Commit 993a2475a6cac9b76fc90ac0adf4c8357927b463, changes 0, one process, START 11:35:32 PM, END 11:38:13 PM,
exit 1, 161 s by the wall (forecast 168, bound 220), least available 6,961 MB, root 1,866 MB before and after.
Vitest: "Tests 1 failed | 5 skipped (6)": the row of seed 1987 is RED, 7 OVER lines.
- FORECAST FALLEN: "Vince R at tick 68,345, 70 to 76 mm". At 68,345 it is 68.0 mm; the 73.5 mm is at 68,348.
- HELD: the rest (red; Donnie R at 38,901 over 100 mm; Vince R at 93,712; 7 lines; none before 38,868).
- The seven OVER lines:
    Donnie R 169.2 mm, tick 38,901, call, a cut: donnie.action.call.1 step 2 -> step 2
    Donnie R 62.7 mm, tick 38,904, call, a cut: step 2 -> 3
    Donnie R 62.6 mm, tick 38,908, call, a cut: step 3 -> 4
    Donnie R 62.6 mm, tick 38,912, call, a cut: step 4 -> 5
    Vince R 68.0 mm, tick 68,345, ante, a cut: vince.action.push-a-bet.3 step 2 -> step 2
    Vince R 73.5 mm, tick 68,348, ante, a cut: step 2 -> 3
    Vince R 73.5 mm, tick 93,712, call, a cut: vince.action.call.3 step 1 -> step 2
- Each is 33 to 44 ticks after a top-up of that man (38,868; 68,312; 93,679) and 1 to 12 ticks after the
  push of his held payment (38,900; 68,344; 93,711).

### 24.10 The three nights together (MEASURED; three starts)
15 OVER lines on the trial: seed 2 one (195.2 mm), seed 3 seven, seed 1987 seven. Two shapes:
- a step on the first draw with the stamp in the world, the clip's step standing or going one on: 195.2 mm
  (seed 2, 47,421), 169.2 mm (1987, 38,901), 116.4 mm (seed 3, 28,656), 68.0 mm (1987, 68,345), 73.5 mm
  (1987, 93,712);
- steps that follow it, one a puppet step, 62.6 to 73.5 mm: 72.7 mm (seed 3, 28,660); 62.7, 62.6, 62.6 mm
  (1987, 38,904 to 38,912); 73.5 mm (1987, 68,348);
- and Donnie's five of seed 3 (66.2 to 66.4 mm, 85,932 to 85,948, the first five steps of a raise). Whether
  a held payment lies beside that raise on the trial: NOT READ. An older print of older code has his top-up
  and a raise of 4 stacks said on one tick there (86,254, hand 15), on a night that ends 356 ticks later.
The lead's read of the joiner's print finds tests/men.wrists60 not among the top's reds (STATED).

### 24.11 BY FILE, read only: where the way in takes its step count from (src/scenes/men/reach.ts on 993a2475)
- With stacks on the move (rule (a), `lateOn`, lines 683 to 701): the way is measured from the wrist of his
  HOME pose to the wrist at the first touch, plus 35 mm, and cut into steps of 60 mm at the most
  (`stepMostM`, handsteps.ts line 93). The file's own words, lines 684 to 686: "the giver knows no more of
  where the hand is than that; where the body's hand starts elsewhere the body's way is another".
- With no stack on the move and the clip come into from his top-up (`afterTopUp`, lines 870 to 881): the way
  is measured from the wrist of the top-up clip's step he came from, over the table's edge where it must.
So BY FILE a push clip come into from a top-up with its stacks on the move has its steps counted from home
though the hand comes from the top-up's place: where that way is longer than home's, each even step is over
60 mm. This is the men's builder's second cause, as the file words it. The 62.6, 66.2 to 66.4 and 73.5 mm
steps of section 24.10 have that shape. Not run; whether each of them is that: NOT READ.

## 25. B6843 (12:01 AM, Dec 12): the granted read, Donnie of seed 3 beside his raise

### 25.1 FORECAST, pushed before the start (mine, NOT MEASURED)
One read, one process, the same probe (kit/notes/b6759/zz_wristread.test.ts.txt) laid untracked on the tool
branch dbe7ea21cfc07acbb5ad6d278e250d4b6297c2bb, by /dev/shm/b6759/wristread.sh 3 Donnie 85890 85960 146.
- Seconds: 117 by the wall (85,960 ticks at 1.33 ms a tick, the pace of start (2), plus 3 s); bound 146 s.
- Exit 0, "1 passed (1)". Root 1,866 MB before and within 2 MB of it after; no start under 1,640.
- Print: 71 tick lines (85,890 to 85,960) and stack lines under them.
- What lies beside the raise (WEAK, a guess from the shape of the five even steps):
  (a) a hold is on him ("waits raise" with a count) from a tick between 85,896 and 85,910, and he is in
      "top up" over those ticks;
  (b) "raise" begins on 85,928, a cut from "top up";
  (c) the push's stamp is in the world by 85,932 (its stacks on the move as the raise begins), so that no
      single step is over 100 mm;
  (d) the five steps of 66.2 to 66.4 mm stand at 85,932, 85,936, 85,940, 85,944 and 85,948, as
      tests/men.wrists60 printed them.
  If no hold is printed on any of the 71 ticks, (a) to (c) fall and I say so.
- After: the probe is taken out of the tree (changes 0); the print goes into kit/notes/b6759/ as
  wristread.3.Donnie.out.txt. Seed 3 Vince's print in /dev/shm is renamed first so it is not written over.

### 25.2 What the read gave (MEASURED; kit/notes/b6759/wristread.3.Donnie.out.txt, 354 lines)
Commit dbe7ea21cfc07acbb5ad6d278e250d4b6297c2bb with the one untracked probe, one process, START 12:02:23 AM,
END 12:04:24 AM, exit 0, "1 passed (1)", 121 s by the wall (forecast 117, bound 146), least available
6,944 MB, root 1,866 MB before and after. Probe taken out after: changes 0. 71 tick lines, 262 stack lines.
LABEL as before: a print tick is the world's tick after the step.
- FORECAST: (a), (b), (c), (d), the exit, the seconds and the root all HELD. None fell.
- A HELD PAYMENT LIES BESIDE THE RAISE: "waits raise 4 since 85898" stands on 33 tick lines, 85,898 to 85,930.
- His action: idle to 85,899; "top up" since 85,900 (donnie.action.top-up-his-money.1, steps 0 to 6);
  "raise" since 85,928, a cut (donnie.action.raise.1 step 0); 30 ticks after the hold began.
- The push: four stacks, stack.Donnie.17 to .20, "first 85930", in the print from 85,931; "waits none" from
  85,931. So: hold 85,898; his paying action's first tick 85,928; push 85,930.
- hand_R: 710.0 620.3 -216.5 (85,924 to 85,927, the top-up's step 6); 710.0 675.2 -216.5 (85,928 to 85,930,
  the raise's step 0; 54.9 mm, all of it up); 662.8 656.7 -187.3 at 85,931 (58.5 mm, the clip's step
  standing at 0, the first draw with the stamp in the world); then 66.4, 66.3, 66.3, 66.2, 66.2 mm at
  85,932, 85,936, 85,940, 85,944 and 85,948, each of parts -47.2, +36.0 to +36.4, +29.2, ending at
  426.8 837.9 -41.3; then 9.3, 10.2 and 10.5 mm at 85,952, 85,956 and 85,960. No step over 66.4 mm.
- The stamped top is 342.6 749.0 3.7 (stack.Donnie.19, nth 0 of 4). Wrist to it: 384.1 mm at 85,931,
  322.2 at 85,932, 262.6, 207.0, 159.9, 130.4 mm at 85,948, then 137.7, 145.4, 153.4 mm.
- stack.Donnie.19 is first off its place on 85,932 (327.8 765.9 4.3), the wrist 322.2 mm from the top;
  stack.Donnie.20 first off on 85,935; .17 and .18 stand to 85,936 at the least.

### 25.3 BY SUM from that print (mine; a second reckoning by the places, not the printed steps)
- From the top-up's last drawn place 710.0 620.3 -216.5 to 426.8 837.9 -41.3 is 397.8 mm; a sixth of it is
  66.3 mm; the point a sixth along is 662.8 656.6 -187.3, the place printed at 85,931 to 0.1 mm. So the
  six draws 85,931 to 85,948 are six even parts of the straight line from the TOP-UP's place, not from the
  raise's step 0 (710.0 675.2 -216.5; 370.6 mm) and not from his idle place.
- 397.8 mm at 60 mm a step is 6.63, so 7 steps; 6 were taken.
- His idle wrist (595.2 807.4 -148.2 at 85,896 to 85,899) to 426.8 837.9 -41.3 is 201.8 mm; with 35 mm,
  236.8 mm, which at 60 mm is 3.95, so 4 steps, not 6. So by this sum the count of 6 is NOT shown to be
  home's way to that place plus 35 mm. What way gives 6 (home's wrist to the first touch may be another
  place than the one printed at 85,948): NOT READ.
- Second road for the printed steps: the parts -47.2, +36.4, +29.2 square up to 66.4 mm; -47.2, -18.5,
  +29.2 to 58.5 mm; both as printed.

## 26. B6843, by file, no run: the men's builder's PAPER.B6833 against my reads
Read: scratch/men_builder/b6036/PAPER.B6833.md at ab02cad9f3ed367b429b7fa076ddc3bb12c7024e (80 lines), that
one hash fetched on the lead's word of B6843, the one file read into /dev/shm; nothing sent to him. The tip
of scratch/men_builder-holds reads c315ea69d04f4ad81acc5a9986ead13b363af209 by ls-remote at 12:06 AM (not read).
MY MISS, found by his line: sections 20 and 22.1 of this paper say the row's expect is "line 148" of
tests/men.wrists60.test.ts. On 993a2475 it is line 149 (MEASURED: grep -n "expect(" on git show). His 149 stands.

### 26.1 What gives the 6 steps of section 25.3 (BY FILE, src/scenes/men/reach.ts and pushsteps.ts on 993a2475)
- pushsteps.ts line 26: "donnie.action.raise.1": [[5, 12]]; the clip's own first touch is step 5.
- reach.ts line 700: late = the most of 0 and ceil((home's way + 35 mm) / 60 mm) - (5 + 1). By my sum home's
  way needs 4, so late is 0 and line 1007 gives first = 5.
- Line 1026: along = (step - came.step + 1) / (first - came.step + 1); with came.step 0 that is (step + 1) / 6
  from `cameWrist` (line 1022, the pose he came from, here the top-up's) to the wrist at the first touch.
So the 6 is the CLIP'S OWN count (its touch step and one), which home's count does not lengthen; the start
is the top-up's pose, 397.8 mm off, which needs 7. The NOT READ of section 25.3 is closed by file.

### 26.2 WHERE MY READS AGREE with PAPER.B6833
- His line numbers fit reach.ts on 993a2475 at every one I checked: 699, 700, 724, 873, 878, 980, 985, 995,
  1006, 1007, 1008, 1011, 1015, 1022, 1025, 1026, 1027. reach.ts is not among the trial's files (MEASURED:
  git diff --stat 0743e0b4 993a2475 -- src names world.ts, handsteps.ts, index.ts, money.ts; 100 in, 8 out).
- His (β), "count from home (line 699) and go straight from the top-up's pose": my read of Donnie's raise of
  seed 3 is that to 0.1 mm (section 25.3) and by file (26.1).
- His miss 1, "a held payment has no stack on its move on the action's first tick": on my eight held
  payments the push is 2, 7, 7, 8, 8, 12, 16 and 16 ticks after the action's first tick; none on it.
- His seed 2 case, "stamp on step 3, Donnie's call.3 touches on step 6": push 47,420, action since 47,408,
  12 ticks, step 3; pushsteps.ts line 25 [[6, 12]]; the stated touch 47,432.
- "Not touched: a stamp whose action is top up, take stacks back or idle (no track, line 980)": my section 23.1.
- handsteps.ts: line 225 (`given.touch >= move.first`) and line 351 (`t.data.mvFirst = tick`) are the same
  lines on 993a2475; his line 470 (`first: Number(d.mvFirst)`) is line 483 on 993a2475 (the trial adds 13).
- His section 9: the six blobs' bytes are as he has them (MEASURED: git cat-file -s on 993a2475: 59,438;
  29,550; 28,086; 19,659; 9,703; 6,849); 0743e0b4 is an ancestor of 993a2475, 3 commits on it (MEASURED).
- 195.2 mm at 47,421 and 116.4 mm at 28,656: as my prints. The green one of the seven: tests/men.moneyhand,
  unlaid rough seed 2 (my section 16), as he guessed.

### 26.3 WHERE MY READS DO NOT AGREE, or add (numbers only; the way is the lead's)
- (1) "the ticks between the stamp and the next whole step draw no new form" with hs = ceil((first - since)
  / 4). MEASURED on my prints: a stamp with `mvFirst` N is in the draw first on tick N + 1 (the draw is
  after the world's step). Where first - since is a multiple of 4, step hs has begun on tick N with no stamp
  in the draw, and the stamp comes on its SECOND tick. Three of my six cases of Vince and Donnie are so:
  Donnie's call of seed 2 (12 ticks; step 3 drawn at 47,420 with no stamp, the stamp at 47,421), Donnie's
  call of 1987 (8 ticks; 169.2 mm at 38,901, "step 2 -> step 2"), Vince's ante of 1987 (8 ticks; 68.0 mm at
  68,345, "step 2 -> step 2"). BY SUM, not run: with hs as written the form changes inside step hs on those
  three; counted from first + 1 it would not. The other three: 7, 7 and 2 ticks (the stamp on a step's
  first tick at 93,712 and 28,656; on step 0's fourth tick at 85,931).
- (2) All of my measured cases are BOTH his (α) and his (β): the trial holds a payment only beside a top-up,
  so each held push is come into from a top-up. No case of (α) without (β) is in my prints.
- (3) His "70.8 mm even step" is not in my prints; mine are 62.6 to 62.7 (Donnie's call of 1987), 66.2 to
  66.4 (Donnie's raise of seed 3), 72.7 (Vince's ante of seed 3) and 73.5 mm (Vince's ante and call of 1987).
- (4) "seeds 3 and 1987 pending by him": done; 7 OVER lines each (sections 24.7 and 24.9).
- (5) The six cases for his sums (action's first tick; push; clip and its touch step by pushsteps.ts; hs by
  his formula; the first draw with the stamp and its step in mm):
    Donnie call 1987:  38,892; 38,900; donnie.action.call.1, 5; hs 2; 38,901, 169.2
    Vince ante 1987:   68,336; 68,344; vince.action.push-a-bet.3, 3; hs 2; 68,345, 68.0
    Vince call 1987:   93,704; 93,711; vince.action.call.3, 4; hs 2; 93,712, 73.5
    Donnie call s2:    47,408; 47,420; donnie.action.call.3, 6; hs 3; 47,421, 195.2
    Vince ante s3:     28,648; 28,655; vince.action.push-a-bet.2, 3; hs 2; 28,656, 116.4
    Donnie raise s3:   85,928; 85,930; donnie.action.raise.1, 5; hs 1; 85,931, 58.5
  On three of them hs is one under the clip's touch step (3 against 2 twice; 4 against 2 is two under).
NOT READ: c080ba3b's reach.ts against 993a2475's (c080ba3b is not in my store); his lines 761 to 764,
1065 to 1067 and 1100 to 1120; tests/men.reach.test.ts lines 104 to 191; his forecasts' odds.

## 27. B6843, by file alone: the cast of the second table's two counts
Fetched: c0ae95292bb2647aed089c45e2f293786bedfa7e alone (no blobs), then its nine files by name into
/dev/shm/b6843 (87,673 bytes). Root 1,866 MB before and after. No run of the game.
- 2a (fb4b3b9c, seed 1987) against 2c (0743e0b4): cmp: the same; diff | grep -c '^[<>]': 0; 114 lines each;
  sha256 7ce076c27af47725... both. HIS 0 OF 114: CAST, the same.
- 2b (fb4b3b9c, seed 2) against 2d (0743e0b4): cmp: the same; 0; 108 lines each; sha256 1d198faa94545b0e...
  both. HIS 0 OF 108: CAST, the same.
- Second road (python, line by place): 0 and 0. Every line of each out print is in its raw print (114 of
  114 twice, 108 of 108 twice). The raw prints of a pair differ on 8 lines each: the HEAD line (fb4b3b9c...
  against 0743e0b4..., each "changes 1 zz 1"), the command's out path, START, two lines of ms, "Start at",
  Duration and END. None is a line of the probe.
- ONE COUNT OF HIS DOES NOT CAST: "each print: 18 tick lines, 90 card lines". The seed 1987 pair: 18 and 90.
  The seed 2 pair: 17 tick lines (53,834 to 53,850) and 85 card lines; with 1 head line and 5 "MOST" lines
  that is the 108. "60 on a tick the card asks": 60 in each of the four.
- His numbers in the prints, read: 16.799 mm at 56,480; 17.053 mm by 56,492; cards' largest steps 42.652 to
  44.308 mm; 4.034 mm to 53,847; 10.275 mm at 53,848; 52.269 to 53.994 mm: as he mailed them.
- WHAT THE PRINTS DO NOT HOLD: a card line carries a place and a distance, no turn. So "no card is seen to
  gain" is of the PLACE of five cards at two holds; his own words. That each print came of its tree: STATED
  by the raw prints' HEAD lines.

## 28. B6855 (4): tests/table.loosesteps and tests/table.twonights on the trial 993a2475

### 28.1 FORECAST, pushed before the start (mine, NOT MEASURED but where said)
MY MISS, said first: my NOT DONE lists since 10:26 PM name "tests/table.twonights on the trial" as not done.
Section 2 of this paper has it RUN on 993a2475 at 9:55:51 PM: 2 of 2 green, 196 s (print
/dev/shm/b6759/f5.twonights.out.txt). The lead's word of B6855 (4) is for both files, so it runs again; the
9:55 PM read is the second road for it. tests/table.loosesteps was not run on the trial.
Runner kit/notes/b6759/two.sh.txt, on 993a2475a6cac9b76fc90ac0adf4c8357927b463 with changes 0, one process
at a time, each file its own start, loosesteps first.
- tests/table.loosesteps.test.ts (1 row, seed 2 rough, the whole night, its own limit 600 s): 210 s by the
  wall (150 to 250; a guess from 1.3 ms a tick with the men drawn and the second table's 200 s for a whole
  night of seed 2 drawn whole on his machine); bound 262 s.
- tests/table.twonights.test.ts (2 rows): 196 s (MEASURED at 9:55 PM); bound 245 s.
- Together 406 s; the bound for both 507 s, under 600. So both go.
- Verdicts: loosesteps GREEN, 1 of 1, 6 in 10 (the table's steps over 60 mm 0 against 0 at the most; the
  largest step under 100 mm; a man's glass in his hand at most 16); WEAK: its state on 0743e0b4 is not in
  my papers. If red: the row by name with its first line. twonights GREEN, 2 of 2, 9 in 10, with the same
  print as at 9:55 PM (25 stacks; top_up 20; "call by call" 1).
- Root 1,866 MB before, within 20 MB of it after each (a vitest temp folder may stay if a start is ended
  from outside; it is then taken out). No start under 1,640.
- The second does not start if the first is ended from outside at its bound; then I mail.

### 28.2 What the two starts gave (MEASURED; kit/notes/b6759/loosesteps.993a2475.out.txt and
### twonights.993a2475.second.out.txt)
Commit 993a2475a6cac9b76fc90ac0adf4c8357927b463, changes 0, one process at a time. Root 1,866 MB before and
after each. No row is red.
- tests/table.loosesteps.test.ts: START 12:25:30 AM, END 12:28:46 AM, exit 0, "1 passed (1)", 196 s by the
  wall (forecast 210, bound 262), least available 6,789 MB. Its print: seed 2, 71,492 ticks, 10,567,248
  steps of drawn things (90,012 on a path); over 60 mm by the table 0; the table's largest step 58.6 mm at
  tick 16,096, stack.Vince.5, Vince doing "ante"; with a man's hold that itself went over 60 mm 0; in the
  player's hands 0; a man's glass drawn in his hand, steps over 60 mm 0.
- tests/table.twonights.test.ts: START 12:28:46 AM, END 12:32:01 AM, exit 0, "2 passed (2)", 195 s (forecast
  196, bound 245), least available 6,900 MB. Both tiers: night one seed 2 71,492 ticks, 1,185 moves with
  steps; night two seed 5 97,596 ticks, 1,755 moves; moves whose steps differ 0; ticks whose drawn places
  differ 0 of 97,596; stack-ticks drawn standing over 2 mm up 0 on all three nights of each tier; stacks made
  at a man's hand 25 (top_up 20) on each.
- SECOND ROAD for twonights: its MEASURED and verdict lines are the same as the 9:55 PM print's (diff of the
  two prints with the ms taken out: nothing).
- FORECAST: all lines HELD (GREEN and GREEN; 196 against 210; 195 against 196; root the same).
- What the largest step is NOT: it is at tick 16,096, before the night's first held payment (47,384). The
  largest step of a held payment's stack as this row reads it is not in its print: NOT READ.
CORRECTION to 28.1: "since 10:26 PM" was written without the mails in view. My 12:05 and 12:11 AM mails
carry "tests/table.twonights on the trial" as not done; which earlier ones do: NOT TRACED.

### 28.3 B6855 (5), BY FILE, no run: what one read of seed 1's two payments would cost (a forecast only)
- What is known, from an OLDER print of OLDER code only (/tmp/worldall.6df82b66.1.txt, not today's ticks):
  Vince tops up and raises 4 on tick 28,097 (hand 4); Donnie tops up and raises 4 on tick 33,399 (hand 5);
  the night ends at 100,693. On seed 3 the older print's first top-up tick held on the trial (28,623) and
  its second did not (86,254 against 85,898 today), so the second's tick is a guess to some hundreds.
- The read: the same probe on the tool branch dbe7ea21 with one change of about 8 lines to the PROBE (no
  src line, no test of record): both men, one wide span (27,900 to 34,000), a tick printed only while a hold
  stands on that man or within 40 ticks after it ends. One start, one process.
- Seconds: 34,000 ticks at 1.36 ms a tick (MEASURED: 116.6 s to 85,960) and 3.5 s: 50 s by the wall; bound
  62 s. With the probe unchanged it is two starts, 42 and 49 s (bounds 52 and 61), and the second's narrow
  span may miss.
- Room: root 0 MB (the print goes to /dev/shm, about 600 lines, 120 KB by the other reads' shape); memory
  as the other reads, least available about 6,940 MB.
- What it would give: for each of the two, hold; the action's first tick; the push; the clip and its touch
  step; the first draw with the stamp and its step in mm. That would make eight cases of Vince and Donnie.
- What it would not give: a row of record. Seed 1 is not a seed of tests/men.wrists60 (2, 1987, 3).
- Odds, mine: both payments found in the span 8 in 10; a step over 60 mm at one of them 8 in 10.

## 29. B6875 (a) (12:53 AM, Dec 12): my six cases read on the men's builder's scratch commit 058b0574

### 29.1 FORECAST, pushed before the first start (mine, NOT MEASURED but where said)
- What is read: 058b0574233592fdd9d547264c005c074ea80431 (parent e9a41626, whose parent is 993a2475; MEASURED by
  git log), fetched by that one hash (root 1,865 to 1,860 MB by the fetch, MEASURED). Its diff from 993a2475:
  src/scenes/men/reach.ts and tests/men.heldpush.test.ts, 363 lines in, 23 out; no line of src/scenes/table
  (MEASURED by git diff --stat). Read in my own clone at a detached HEAD with the one untracked probe
  (tests/zz_wristread.test.ts, unchanged). Nothing is written to his branch.
- Six starts, one process at a time, runner kit/notes/b6759/r2.sh.txt. Seconds by 1.36 ms a tick and 3.5 s:
  seed 2 Donnie 47,380 to 47,500: 68 s (bound 85); seed 3 Vince 28,615 to 28,740: 43 s (54); seed 3 Donnie
  85,890 to 86,010: 121 s (151); seed 1987 Donnie 38,860 to 38,980: 57 s (71); seed 1987 Vince 68,305 to
  68,425: 97 s (121); seed 1987 Vince 93,670 to 93,790: 131 s (164). All six: 517 s.
- Root: 0 MB by the reads (prints go to /dev/shm). No start under 1,640 MB.
- Exit 0 and "1 passed (1)" on each: 9 in 10.
- The ticks of hold, of the action's first tick and of the push are the same as on 993a2475 at all six (the
  stamp is the table's, his diff has no table line): 9 in 10.
- The wrist's step on the first draw with the stamp (on 993a2475: 195.2, 116.4, 58.5, 169.2, 68.0, 73.5 mm):
  seed 2's at or under 60.0 mm: 8 in 10. All six at or under 60.0 mm: 4 in 10. All six at or under 62 mm:
  6 in 10.
- Donnie's five steps of seed 3 after his raise's push (66.2 to 66.4 mm on 993a2475) at or under 60.0 mm:
  7 in 10.
- The largest wrist step of each whole span at or under 60.0 mm on all six: 3 in 10.
- A stack's first tick off its place later than on 993a2475 at one case or more (his giver and namer are
  changed): 6 in 10.
If a line falls it is said as fallen with its number; no cause beyond the print.

### 29.2 What the six reads gave (MEASURED; kit/notes/b6759/r2.058b0574.*.out.txt, six prints; read off them by
### kit/notes/b6759/r2read.py.txt)
Commit 058b0574233592fdd9d547264c005c074ea80431 at a detached HEAD, changes 1 (the one untracked probe), one
process at a time. START 12:59:58 AM, END 1:08:27 AM. Each start exit 0, "1 passed (1)". Seconds 67, 42, 119,
54, 92, 133 (forecast 68, 43, 121, 57, 97, 131; all 507 against 517). Root 1,861 MB before and after each.
Least available 6,931 MB. Nothing was written to his branch; the probe is taken out again.

| case | hold; action's first tick; push | first draw with the stamp | step there on 993a2475 | on 058b0574 | largest step of the span, 058b0574 | over 60.0 mm |
|---|---|---|---|---|---|---|
| Donnie call, seed 2 (call.3) | 47,384; 47,408; 47,420 | 47,421 | 195.2 mm | 0.0 mm | 52.1 mm at 47,444 | 0 |
| Vince ante, seed 3 (push-a-bet.2) | 28,623; 28,648; 28,655 | 28,656 | 116.4 mm | 48.1 mm | 57.8 mm at 28,736 | 0 |
| Donnie raise, seed 3 (raise.1) | 85,898; 85,928; 85,930 | 85,931 | 58.5 mm | 0.0 mm | 55.5 mm at 85,932 | 0 |
| Donnie call, seed 1987 (call.1) | 38,868; 38,892; 38,900 | 38,901 | 169.2 mm | 0.0 mm | 52.3 mm at 38,908 | 0 |
| Vince ante, seed 1987 (push-a-bet.3) | 68,312; 68,336; 68,344 | 68,345 | 68.0 mm | 0.0 mm | 55.7 mm at 68,380 | 0 |
| Vince call, seed 1987 (call.3) | 93,679; 93,704; 93,711 | 93,712 | 73.5 mm | 47.8 mm | 57.8 mm at 93,780 | 0 |

- The ticks of hold, action and push are the same as on 993a2475 at all six.
- Donnie's five steps of seed 3 after his raise's push (66.2 to 66.4 mm on 993a2475): on 058b0574 nine steps,
  85,932 to 85,964, of 53.8 to 55.5 mm.
- Where the way in ends, read off the step lists (the last step over 40 mm before the small ones; my reading,
  not a printed word), against the clip's touch step by pushsteps.ts (BY SUM): Donnie call seed 2: 47,444
  against 47,432 (3 steps later); Vince ante seed 3: 28,668 against 28,660 (2); Donnie raise seed 3: 85,964
  against 85,948 (4); Donnie call 1987: 38,928 against 38,912 (4); Vince ante 1987: 68,356 against 68,348 (2);
  Vince call 1987: 93,724 against 93,720 (1).
- The two largest of 57.8 mm (28,736 and 93,780) are at clock steps 22 and 19 of the clip, after the push;
  whether they are the same on 993a2475 is NOT READ (my prints of 993a2475 end before them).
- SECOND ROAD: the same reader run on my three kept prints of 993a2475 gives 195.2, 116.4 and 58.5 mm at the
  first draw and Donnie's five of 66.2 to 66.4 mm, as sections 24 and 25 have them.
- FORECAST: exit 0 six times HELD; the ticks HELD; all six at or under 60.0 mm HELD; Donnie's five HELD; the
  largest step of each span at or under 60.0 mm HELD. FELL: "a stack's first tick off its place later than on
  993a2475 at one case or more": by the WORLD's place it is the same tick on the three cases I hold a print of
  993a2475 for (47,422; 28,657; 85,932). MY MISS in the forecast: this probe prints the world's place of a
  stack, not the drawn one; the first tick a stack is DRAWN off its place on 058b0574 is NOT READ.
- What this read is not: no bar is read, no row of record, three nights' six payments only; Sal is not read;
  a stack's drawn place is not read.

## 30. B6875 (b), BY FILE on 058b0574, no run, no line written: one touch step for giver and reach

### 30.1 Whether I read the cause as he does: yes, by file, and by the two ticks of my own read
- tests/men.reach.helpers.ts line 358 takes `stepsOnMove(w.things.list, t)`; line 375 `r.touch = on.steps.touch`;
  line 382 reads the pad on the tick `w.tick === r.touch`. `stepsOnMove` (src/scenes/table/onmove.ts 38 to 46)
  gives the GIVER's steps (handStepsOf, asked once a move and kept: handsteps.ts 219 to 230). What is DRAWN is
  `withNamedTouch` (onmove.ts 80 to 111, called at line 163): a namer's later tick stands in for the giver's.
- On 058b0574 the giver calls `heldOf(..., null)`: no top up is handed to it. The namer adds `more` steps read
  off his slice (`cameOfSlice`, `moreOf`). Where he came into the push from a top up and that lengthens the
  way, the two ticks are `more` x 4 apart, and the helper reads the pad on the earlier one.
- MEASURED by my read of seed 2 (29.2): the wrist ends its way in on tick 47,444 (call.3, clock step 9). The
  clip's touch step is 6 (pushsteps.ts), and 47,408 + 6 x 4 = 47,432 (BY SUM). Those are his two ticks.
  His "13 stacks": NOT CAST by me.
- One thing more, BY FILE, no case read: in the reach `cameFrom` takes `at` from the step drawn first
  (`c.step`); in the namer `cameOfSlice` writes `at: 0`. Where an action is joined late the two could part
  there too.

### 30.2 What it costs in the table's files
What the giver lacks is the action he came from (its name, variant and first tick). The move does not carry it,
and a giver "reads the move, not the world of the moment" (handsteps.ts lines 20 to 21).
- WAY S, the stamp carries it. In src/scenes/table/onmove.ts: 0 lines (`stepsOnMove` hands on the move as
  `moveOf` makes it). In src/scenes/table/handsteps.ts, about 11 lines in and 2 changed: STAMP_KEYS (line 338,
  three names more); `stampActionNow` (446 to 453, 3 lines: his `before` on the stamp's tick); `stampMen` (433
  to 437, the same 3 lines, for a push that was not held); `HandMove` (58 to 63, 2 lines, an optional `came`);
  `moveOf` (1 line); `keyOf` (line 205, changed). No line of src/core/world.ts (a thing's data is free). The
  game's ticks, the pot and the amounts are not read or written by it. HIS side, not mine and not written: the
  giver hands `move.came` to `heldOf` where it hands null; his namer's `more` then comes to 0.
- WAY W, `stepsOnMove` takes the world: about 6 lines (onmove.ts 38 to 46, handsteps.ts 219 to 236). The
  giver would read his slice at the asking. The answer is kept once a move and asked again after the kept ones
  are cleared (line 228) or for a still, when his slice no longer holds that start: against lines 20 to 21 by
  their letter.
- WAY T, the least, and not what was asked: 1 exported line in onmove.ts (what `withNamedTouch` gives, by a
  name) and the helper's line 358 reads it. Giver and reach still name two ticks, and a line of his test of
  record changes.

### 30.3 Which of my tests WAY S could turn (BY FILE)
- No file tests/table.* registers a man's reach (grep of registerReach, reachVince, reachDonnie: 6 files, all
  men.* or scene.*, and my probe). The table's rows play made-up givers or Sal's. A changed count in reach.ts
  turns none of them by itself.
- The three new keys: `unstampMove` takes them off with the rest. Rows that compare world.things as text
  compare one run with another (table.firstcall 82, table.port 106, table.floor-places 152). A kept text of a
  stamp in a test: none found by grep; NOT READ in full.
- `keyOf`: tests/table.handsteps "asked once a move" could turn only if a move's `came` differed between two
  askings; by form it is written once.
- What changes in the DRAW against 058b0574 as it is: today the late touch comes by the namer's road, where a
  let go later than the giver's shortens the slide after it (`arriveBy`, onmove.ts 97 to 99; to no less than
  0.75 of its ticks). With one touch the namer says nothing there and the slide is whole: a held payment's
  stack lands some ticks later. `landingTickOf` is called in src by onmove.ts alone (grep). Rows that read
  drawn steps on nights with the men's scene are his (men.reach, men.moneyhand, men.wrists60, men.heldpush).

### 30.4 The reads it needs (after a build on both sides on scratch; none starts without the lead's word)
Seconds from my kept prints on 993a2475, one process at a time: tests/table.payhold 28; table.handsteps 41;
table.touchtick 45; table.touchlate 100; table.turnshort 35; table.twonights 196; table.loosesteps 196; my six
reads as in 29.2; his tests/men.reach rough 134 and film 137; tests/men.moneyhand "unlaid, rough, seed 2" 34;
tests/men.wrists60 seed 3 139 and seed 1987 161. BY SUM without the six reads: 1,246 s.

### 30.5 What it risks on two whole nights, and my odds
- A stamp written by `stampMen` (a push not held) is written up to 4 ticks after the action began; his
  `before` is the same unless a second start came between (his `cameOfSlice` already reads `befores[1]` for
  that). One more form to read.
- The slide after the let go (30.3): a new largest step is possible there. tests/table.loosesteps does not see
  it (no reach in that file); his rows do.
- The three keys ride on the stack for 20 s (STAMP_KEPT_SECONDS) as the others do.
- Sal's giver is not the reach's: by file untouched.
- Two nights in one process: the stamp is made from the world of its tick, so by form the same on both.
Odds, mine: with WAY S on both sides tests/men.reach line 108 green: 6 in 10. My rows of 30.4 all green: 8 in
10. Two nights the same (tests/table.twonights): 9 in 10. His six cases still at or under 60 mm: 7 in 10.

## 31. B6885 (1:43 AM, Dec 12): the table's side of WAY S, a scratch trial on top of 058b0574

### 31.1 FORECAST, pushed before a line is written (mine, NOT MEASURED but where said)
- Whether my WAY S and the men's builder's "way one" are one way: UNKNOWN to me. His mail of 1:12 AM is not in
  my view, and I fetch nothing of his. His count is about 16 lines in my file against my 11 (STATED by the
  lead). What I write is section 30.2's WAY S and no more; if his way wants more on the move than the action
  before (name, variant, first tick), that is where the two part.
- The lines: src/scenes/table/handsteps.ts alone. A new optional field on HandMove,
  `came?: { action: string; variant: number; since: number }`, from three new stamp keys (mvCameAction,
  mvCameVariant, mvCameSince), written where his own action is written on a stamp (`stampActionNow`, and
  `stampMen`'s branch for a move with no name of its own), on a push of chips alone (ante, bet, call, raise),
  from `man.before` of that tick. `moveOf` gives it; `keyOf` holds it; `unstampMove` takes the keys off. About
  20 lines in with the words over them (11 without), 2 changed. No line of onmove.ts, of a test, or of
  another builder's file.
- The branch: local scratch/came0885, remote agent/blender-table-trial-came0885, one commit on
  058b0574233592fdd9d547264c005c074ea80431. Scratch: not offered, not named, not laid.
- The starts, each its own, one process at a time, from the clean commit: the type check exit 0 (9 in 10);
  tests/table.payhold 1 of 1 green, 28 s, bound 35 (9 in 10); tests/table.handsteps 16 of 16 green, 41 s,
  bound 51 (9 in 10); tests/table.touchtick 5 of 5 green, 45 s, bound 56 (9 in 10). Root 0 MB by the starts;
  no start under 1,640 MB.
- What the draw does with it before his side is written: nothing (no giver reads the field yet): 9 in 10.
If a line falls it is said as fallen with its number; no cause beyond the print.

### 31.2 What came of it (MEASURED where said; prints kit/notes/b6759/came.6416aa46.*.out.txt, runner came.sh.txt)
- The commit: 6416aa4694c4d0ee4a007d6cf2189c22ec07f8cc, one commit on
  058b0574233592fdd9d547264c005c074ea80431, remote agent/blender-table-trial-came0885. MEASURED by
  `git show --stat`: src/scenes/table/handsteps.ts alone, 23 lines in, 2 out. No line of onmove.ts, of a test or
  of another builder's file. `new WeakMap` in src/scenes/table: 4 (things 1, landing 1, draw 2). Scratch: not
  offered, not named, not laid; no bar is called MET by it.
- The four starts, each its own, one process at a time, each from the clean commit (0 changes by its print's
  first line), 1:45:11 to 1:47:08 AM:
  | start | forecast | MEASURED | bound |
  | the type check (`tsc --noEmit`) | exit 0 | exit 0, 0 lines, 5 s | 290 |
  | tests/table.payhold | 1 of 1, 28 s | 1 passed of 1, exit 0, 28 s | 35 |
  | tests/table.handsteps | 16 of 16, 41 s | 16 passed of 16, exit 0, 39 s | 51 |
  | tests/table.touchtick | 5 of 5, 45 s | 5 passed of 5, exit 0, 45 s | 56 |
  Root: 1,860 MB before the first start, 1,861 MB after the last (forecast 0 MB; MEASURED 1 MB the other way).
  No forecast line fell.
- One number of the payhold print is not the kept one: Vince's ante of seed 1987 (the game's tick 68,312,
  Vince.20) prints "touch +40" on 6416aa46 against "touch +36" in the kept print on 993a2475
  (/dev/shm/b6759/row.new.out.txt). The other five MEASURED lines of the two prints are the same letter for
  letter (`diff`: 4 lines, that one line each way). The row is green on both. Which of the two commits between
  them moves it (058b0574, his reach; or 6416aa46, the field) is NOT READ: no payhold print on 058b0574 itself
  is kept. A read of it is one start, 28 s, bound 35 s; not started, it is not in B6885 (b).
- BY FILE, the field: `HandMove.came?: { action: string; variant: number; since: number }`. On the stamp:
  mvCameAction, mvCameVariant, mvCameSince, written by `stampCame` from `man.before` on the tick his action is
  written (`stampActionNow`, and `stampMen`'s own-action branch), where mvKind is ante, bet, call or raise and
  `man.before` is not null; taken off by `unstampMove`; given by `moveOf`; held in `keyOf`. No giver reads it
  in this commit.
- NOT DONE: (d) of B6885 (waits on his commit through the lead); a payhold print on 058b0574 alone; any read
  of the draw with a giver that reads the field.

### 31.3 B6892 (1) (2:11 AM, Dec 12): the one read on 058b0574 alone. FORECAST, pushed before the start
- The start: `NO_COLOR=1 timeout 35 npx vitest run tests/table.payhold.test.ts` from the clean commit
  058b0574233592fdd9d547264c005c074ea80431 (detached, 0 changes), one process, no start under 1,640 MB on /.
- Forecast: 1 passed of 1, exit 0, 28 s (bound 35). Root 0 MB.
- Forecast of the line: Vince's ante of seed 1987 (the game's tick 68,312, Vince.20) prints "touch +40" on
  058b0574 alone, as on 6416aa46: 058b0574 moves it and the field does not (8 in 10). By file: no giver reads
  the field, and 058b0574 changed src/scenes/men/reach.ts. The other five MEASURED lines the same letter for
  letter as on 6416aa46 (9 in 10).
- If it prints "+36": the field's commit moves it; said so, and that line of work stops there with a mail.
- No mend by it. No bar is called MET by it.

### 31.4 What the one read gave (MEASURED; print kit/notes/b6759/part.058b0574.payhold.out.txt)
- From the clean commit 058b0574233592fdd9d547264c005c074ea80431 (0 changes), 2:11:34 to 2:12:03 AM:
  1 passed of 1, exit 0, 29 s (forecast 28 s; bound 35). Root 1,860 MB before and after.
- Vince's ante of seed 1987 (the game's tick 68,312, Vince.20) prints "touch +40" on 058b0574 alone. So
  058b0574 moves the number from +36 to +40, and the field's commit 6416aa46 does not: the six MEASURED lines
  of the print on 058b0574 and on 6416aa46 are the same letter for letter (`diff`: 0 lines); against the kept
  print on 993a2475, 4 lines of `diff` (that one line each way). The forecast held. No mend by it.

### 31.5 B6885 (d) with B6892 (2): FORECAST, pushed before the first start
- His commit came by his own mail at 2:11 AM (granted by B6892 (2)):
  37c5b7135897a51398f4d6672874de3ca6be3b16, branch scratch/men_builder-b6886-came. MEASURED by one fetch of that
  hash and `git show --stat`: one commit on my 6416aa4694c4d0ee4a007d6cf2189c22ec07f8cc, src/scenes/men/reach.ts
  alone, 27 lines in, 4 out. BY FILE: his giver hands `cameOfMove(move)` (from `move.came`) to `heldOf` where it
  handed null; his namer's `more` is counted against that; one scratch line prints "HELD MORE ..." once a held
  stack.
- The starts, each its own, one process at a time, on 37c5b713 (runner kit/notes/b6759/d.sh.txt; the list stops
  at the first exit that is not 0; no start under 1,640 MB on /). A bound is 1.25 times the seconds forecast.
  | start | forecast | seconds | bound | odds |
  | tests/table.touchlate | 6 of 6 green | 100 | 125 | 6 in 10 |
  | tests/table.turnshort | 2 of 2 green | 35 | 44 | 8 in 10 |
  | tests/table.twonights | 2 of 2 green | 196 | 245 | 7 in 10 |
  | tests/table.loosesteps | 1 of 1 green, 0 steps over 60 mm by the table | 196 | 245 | 7 in 10 |
  | read, seed 2 Donnie 47,380 to 47,500 | exit 0 | 67 | 84 | 9 in 10 |
  | read, seed 3 Vince 28,615 to 28,740 | exit 0 | 42 | 53 | 9 in 10 |
  | read, seed 3 Donnie 85,890 to 86,010 | exit 0 | 119 | 149 | 9 in 10 |
  | read, seed 1987 Donnie 38,860 to 38,980 | exit 0 | 54 | 68 | 9 in 10 |
  | read, seed 1987 Vince 68,305 to 68,425 | exit 0 | 92 | 115 | 9 in 10 |
  | read, seed 1987 Vince 93,670 to 93,790 | exit 0 | 133 | 166 | 9 in 10 |
  By sum 527 s and 507 s, 1,034 s. Root 0 MB.
- Forecast of the six reads' numbers: the wrist's largest step in each span at or under 60 mm, six of six
  (7 in 10). The ticks of hold, action's first tick and push unchanged from 058b0574 (9 in 10). "HELD MORE"
  lines, where printed in the spans: more 0 on each (8 in 10).
- NOT forecast (I do not know which way it falls): whether the wrist's numbers are the same to 0.1 mm as on
  058b0574 (first draw with the stamp 0.0, 48.1, 0.0, 0.0, 0.0, 47.8 mm; largest 52.1, 57.8, 55.5, 52.3, 55.7,
  57.8 mm), and on which tick each stack's way in ends (on 058b0574: 47,444, 28,668, 85,964, 38,928, 68,356,
  93,724). Both are read and printed.
- The risk said in section 30 stands: with one touch for giver and reach the shortening by `arriveBy`
  (onmove.ts 97 to 99) may not apply and a stack's slide be whole; touchlate is the row I hold weakest.
- If a line falls or a start is ended by its bound: said as a red with its line and number, no cause beyond the
  print; the list stops and I mail. By B6892 (3) a start ended by its bound alone, with no reading, may go once
  more at 1.5 times the bound.
- Scratch: nothing offered, named or laid; no bar called MET by any of it; no test, bar, pin or limit changed.

### 31.6 What (d) gave on 37c5b713 (MEASURED; prints kit/notes/b6759/d.37c5b713.*.out.txt, runner d.sh.txt)
- Ten starts, each its own, one process at a time, 2:13:34 to 2:30:47 AM, each on
  37c5b7135897a51398f4d6672874de3ca6be3b16 (the rows with 0 changes, the reads with the one untracked probe);
  the list did not stop (stop 0); the tree is clean after it. Root 1,860 MB at each end line.
  | start | forecast | MEASURED | seconds (forecast; bound) |
  | tests/table.touchlate | 6 of 6 | 6 passed of 6, exit 0 | 99 (100; 125) |
  | tests/table.turnshort | 2 of 2 | 2 passed of 2, exit 0 | 36 (35; 44) |
  | tests/table.twonights | 2 of 2 | 2 passed of 2, exit 0 | 195 (196; 245) |
  | tests/table.loosesteps | 1 of 1, 0 over 60 mm by the table | 1 passed of 1, exit 0; over 60 mm by the table 0 | 198 (196; 245) |
  | read, seed 2 Donnie | exit 0 | exit 0 | 65 (67; 84) |
  | read, seed 3 Vince | exit 0 | exit 0 | 44 (42; 53) |
  | read, seed 3 Donnie | exit 0 | exit 0 | 119 (119; 149) |
  | read, seed 1987 Donnie | exit 0 | exit 0 | 54 (54; 68) |
  | read, seed 1987 Vince, the ante | exit 0 | exit 0 | 95 (92; 115) |
  | read, seed 1987 Vince, the call | exit 0 | exit 0 | 127 (133; 166) |
  By sum 528 s and 504 s, 1,032 s (forecast 1,034). No start was ended by its bound. No forecast line fell.
- The six reads: the wrist's largest step in each span 52.1, 57.8, 55.5, 52.3, 55.7, 57.8 mm; 0 over 60 mm, six
  of six. The ticks of hold, action and push unchanged.
- What was NOT forecast, now read: each of the six prints on 37c5b713 is the same as its print on 058b0574 in
  every tick line of the probe (`diff` of the lines that begin "ZZW" and a tick: 0 lines of 523, 211, 683, 683,
  202 and 279). So by the probe the wrist's numbers and each stack's world place are those of 058b0574 to the
  letter. The probe prints a stack's world place, not its drawn place; the drawn place is NOT READ here.
- "HELD MORE" lines: 0 in the six probe prints, 0 in touchlate, turnshort and twonights; 2 in loosesteps (the
  whole night of seed 2 as drawn): stack.Donnie.20 and stack.Donnie.21 since 47,408, each "more 0 (the slice's
  late 3, the giver's 3)". No line with more not 0 in any of the ten prints.
- This calls no bar MET. Scratch: nothing offered, named or laid.
- NOT READ on 37c5b713: tests/table.payhold (which touch it prints for Vince's ante of seed 1987; one start,
  28 s, bound 35); tests/table.handsteps and tests/table.touchtick; the type check; any row of tests/men.*;
  a stack's drawn place; a whole night of seed 3 or of seed 1987 as drawn.

## 32. B6892 (5): the cast of the second table's second rule of fault 1 (B6883)
- What was cast: his numbers of the second rule (the last joint of a finger more than 0.5 mm to one side of a
  card's middle plane, skin of that joint with its foot inside past the card's solid on the other side; of each
  finger only the card nearest its joint), reckoned by him with b6883.rule2.py.txt over his two prints of B6877.
- My road: one fetch of his stills hash d3030aa99221e15836b427f8bf49cdb510348411; four files of it read
  (b6883.rule2.py.txt, b6883.rule2.out.txt, b6877.tipcard.seed2.0743e0b4.out.txt and .ab14c7dc.out.txt); my own
  reader kit/notes/b6759/cast.b6883.py.txt, which cuts each line at "; " and " | " and reads it by its words,
  with no regular expression over the line; its print cast.b6883.out.txt. No run of the game.
- MEASURED by my reader: each print has 21 ticks (31,050 to 31,070) and 105 finger lines.
  0743e0b4: 3 lines on 2 of 21 ticks: 31,057 index card.38 joint 22.572 mm before, 7 of 26 behind, 1.300 mm;
  31,057 middle card.39 joint 3.108 mm before, 31 of 31 behind, 21.549 mm; 31,058 index card.40 joint 8.708 mm
  before, 15 of 17 behind, 12.427 mm.
  ab14c7dc: 4 lines on 3 of 21 ticks: those three and 31,056 middle card.39 joint 9.455 mm before, 25 of 28
  behind, 16.372 mm.
  His numbers, as mailed at 1:48 AM and as in his b6883.rule2.out.txt: the same, line for line.
- What the cast does not hold: the two prints themselves (his probe, his starts; not run by me); the first
  rule; fault 2; his B6846, B6877 and B6893 reads; whether the rule's words are the right rule.
- MISS, mine: I listed his folder with `git ls-tree -l`, which on this partial clone began to fetch every
  file of the folder for its size. Stopped by hand within a minute; nothing kept in the pack folder's temp
  names; root 1,858 MB before, 1,856 MB after the four files.

## 33. By file and by sum, no run (2:36 AM, Dec 12): what tests/table.payhold would print on 37c5b713
- BY FILE (tests/table.payhold.test.ts as on 37c5b713, lines 110 to 153): the row's four bars are a count of
  payments (3 or more), stacks not read, stacks made at his hand, stacks not stamped by a paying action, and
  stacks stamped before their action began. No bar reads "touch"; it is printed only (`on.steps.touch`, the
  giver's touch as the table holds it for the stack). So by file the row does not go red by a later touch.
- BY SUM, NOT MEASURED, for the three held payments of Vince and Donnie on seed 1987 (Sal's two are his own
  giver's and not in this trial):
  | payment | action begun | clip's touch | way in ends (my read on 058b0574) | late by sum | touch on 993a2475, on 058b0574 | touch by sum on 37c5b713 |
  | Donnie's call, game's tick 38,868 | 38,892 | 38,912 | 38,928 | 4 steps | +44, +44 | +60 |
  | Vince's ante, game's tick 68,312 | 68,336 | 68,348 | 68,356 | 2 steps | +36, +40 | +44 |
  | Vince's call, game's tick 93,679 | 93,704 | 93,720 | 93,724 | 1 step | +41, +41 | +45 |
  The sum: with his side the giver counts the late the reach's slice counts, so the giver's touch is the tick
  the reach's way in ends. One case of that is MEASURED: Donnie's call of seed 2 (action begun 47,408, clip's
  touch 47,432, way in ends 47,444 by my read, 3 steps) prints "the slice's late 3, the giver's 3" in the
  loosesteps print on 37c5b713. The three of seed 1987 are by sum alone: 6 in 10 each.
- What follows by sum if it holds: as drawn, the stacks of a held payment leave his pile at the later touch,
  up to 16 ticks after the tick they left on 058b0574 (Donnie's call of seed 1987). Their world place does not
  change (my six reads, 31.6). NOT READ by a run: the payhold print on 37c5b713; a stack's drawn place.

## 34. B6909 (2:42 AM, Dec 12)
### 34.1 (1) and (2): FORECAST, pushed before the first start
- Four starts on 37c5b7135897a51398f4d6672874de3ca6be3b16, from the clean commit, each its own, one process at
  a time (runner kit/notes/b6759/e.sh.txt; the list stops at the first exit that is not 0; no start under
  1,640 MB on /). A bound is no more than 1.25 times the seconds forecast.
  | start | forecast | seconds | bound | odds |
  | tests/table.payhold | 1 of 1 green | 28 | 35 | 9 in 10 |
  | the type check (`tsc --noEmit`) | exit 0, 0 lines | 6 | 8 | 9 in 10 on the exit; 7 in 10 inside the bound (4, 5 and 6 s read before) |
  | tests/table.handsteps | 16 of 16 green | 40 | 50 | 8 in 10 |
  | tests/table.touchtick | 5 of 5 green | 45 | 56 | 8 in 10 |
  By sum 119 s. Root 0 MB.
- The payhold print, forecast (section 33's sums): Donnie's call at the game's tick 38,868 "touch +60" on each
  of his 4 stacks; Vince's ante at 68,312 "touch +44"; Vince's call at 93,679 "touch +45" on each of his 2
  stacks: 6 in 10 each. Sal's two lines as on 058b0574 ("touch +44", "touch +47"): 9 in 10. The last line
  "5 payments beside a top-up, 9 stacks read of 9": 9 in 10.
- If a touch prints otherwise than its sum: said with its number; it is a sum that fell, no red of a row; the
  list goes on (the row has no bar on "touch"), and the mail says it first.
- If a row is red or a start ends by its bound: said as a red with its line and number, the list stops, I
  mail. By B6909 (6) a start ended by its bound alone, with no reading, may go once more at 1.5 times the bound.
- Scratch: nothing offered, named or laid; no bar called MET; no test, bar, pin or limit changed.

### 34.2 What the four starts gave on 37c5b713 (MEASURED; prints kit/notes/b6759/e.37c5b713.*.out.txt)
- Each from the clean commit 37c5b7135897a51398f4d6672874de3ca6be3b16 (0 changes), one process at a time,
  2:42:38 to 2:44:36 AM; the list did not stop; root 1,858 MB at each line.
  | start | forecast | MEASURED | seconds (forecast; bound) |
  | tests/table.payhold | 1 of 1 | 1 passed of 1, exit 0 | 27.5 (28; 35) |
  | the type check | exit 0, 0 lines | exit 0, 0 lines | 6.4 (6; 8) |
  | tests/table.handsteps | 16 of 16 | 16 passed of 16, exit 0 | 40.8 (40; 50) |
  | tests/table.touchtick | 5 of 5 | 5 passed of 5, exit 0 | 43.4 (45; 56) |
  By sum 118.1 s (forecast 119). No start ended by its bound. No forecast line fell.
- The payhold print's touches, MEASURED beside section 33's sums:
  | payment | on 993a2475 | on 058b0574 and 6416aa46 | by sum on 37c5b713 | MEASURED on 37c5b713 |
  | Donnie's call, game's tick 38,868 (4 stacks) | +44 | +44 | +60 | +60 on each of the 4 |
  | Vince's ante, game's tick 68,312 (1 stack) | +36 | +40 | +44 | +44 |
  | Vince's call, game's tick 93,679 (2 stacks) | +41 | +41 | +45 | +45 on each of the 2 |
  | Sal's ante, 63,132, and Sal's call, 81,753 | +44, +47 | +44, +47 | the same | +44, +47 |
  Last line: 5 payments beside a top-up, 9 stacks read of 9. The three sums held.
- So MEASURED: with his side the giver's touch for a held payment's stacks is the tick the reach's way in ends
  by my six reads (38,928; 68,356; 93,724), 16, 4 and 4 ticks later than on 058b0574.
- This calls no bar MET. Scratch: nothing offered, named or laid.

### 34.3 (3): the cast of the second table's count of B6906 (3), Donnie's parts through cards
- My road: one fetch of his stills hash ba15b8c9195a3472abe3d52cd8adf265e7ddf5e7; the folder listed by name
  alone (no sizes, no fetch of files); five files read (b6906.3.result.txt, b6906.parts.py.txt,
  b6906.parts.out.txt, and the two prints b6906.tipparts.seed2.0743e0b4.donnie.down.out.txt and .up.out.txt).
  My own reader kit/notes/b6759/cast.b6906.py.txt cuts each line at "; " and " | " and reads it by its words;
  "through" is reckoned from the two counts (points before and points behind both over 0), not from the
  print's word THROUGH; the two agree on every line (0 differ). Its print cast.b6906.out.txt. No run of the game.
- MEASURED by my reader (pairs of tick and card; deepest in mm):
  Donnie's way down (ticks 5,958 to 5,978; in hand 7, on the way 14). On the way: index1 2 (1.999), index2 2
  (1.999), middle1 7 (9.431), middle2 5 (9.298), ring1 6 (16.229), ring2 7 (7.347), pinky1 5 (4.089), pinky2 4
  (4.089), every one on ticks 5,965 to 5,968; thumb 0. In hand: index1 7 (2.818), middle1 1 (12.843, tick
  5,964, card.8). Palm 39 (35 in hand, 4 on the way). All pairs 85.
  Donnie's way up (ticks 4,692 to 4,712; in hand 3, on the way 18). On the way: middle1 9 (10.674), middle2 6
  (10.674), ring1 7 (16.093), ring2 7 (6.963), pinky1 6 (3.049), pinky2 4 (3.049), every one on ticks 4,706 to
  4,709; index 0; thumb 0. In hand: index1 3 (2.818). Palm 23 (15 in hand, 8 on the way). All pairs 65.
  His numbers (his mail of 2:36 AM and his b6906.parts.out.txt): the same.
- What the cast does not hold: the two prints themselves (his probe, his start; not run by me); Vince's two
  prints; the second rule's lines of B6906 (28 and 20); B6906 (2); whether skin points on both sides of a card
  is a hand through a card as seen.

### 34.4 (4): by file alone, no run: one read of a stack's drawn place on 37c5b713, and its cost
- BY FILE (37c5b713): the table says where a thing on a man's move is drawn with
  `drawnOnMove(world, t, tick)` (src/scenes/table/onmove.ts line 127), which gives the place, the turn, the part
  of the move (`part`) and `hidden`, or null for a thing drawn where the world has it. The table's own draw
  calls it at draw.ts 1849 and 1960. My probe (tests/zz_wristread.test.ts, 76 lines, untracked) prints a stack's
  world place `t.p` and never calls it; that is why the six reads are the same on 058b0574 and 37c5b713.
- The read: the same probe with about 6 lines more: an import of `drawnOnMove`, and on each stamped stack's
  line of a tick its drawn place in mm, its `part`, `hidden`, its drawn step from the tick before, and the
  distance from the drawn place to the drawn wrist (bone hand_R, as the probe already reads it). No line of
  src, no test of record; the probe goes in untracked and comes out after, as before. The changed probe is
  pushed with its forecast before the start (B3599).
- Which span: Donnie's call of seed 1987, ticks 38,860 to 38,980 (4 stacks; the giver's touch MEASURED +60
  on 37c5b713 against +44 on 058b0574, the widest of the three).
- What it would say, as lines to read: (a) the first tick each stack's drawn place leaves his pile (by sum
  38,928 on 37c5b713 against 38,912 on 058b0574); (b) the largest drawn step of a stack in the span, against
  60 mm; (c) the least distance from the drawn wrist to a stack while its part is the ride; (d) whether a
  stack is hidden on a tick; (e) the tick the drawn place and the world place are the same again.
- Cost: on 37c5b713 alone one start, 54 s by the probe's kept time on that span (bound 68 s). Set beside the
  same read on 058b0574: two starts, 108 s by sum (bound 68 s each). All three of seed 1987's held payments
  on 37c5b713: three starts, 54, 95 and 127 s, 276 s by sum. Root 0 MB by the starts before.
- What it would not say: the film tier; a whole night; Sal's stacks (his own giver); whether a hand at a
  stack looks so.
- Beside it, by file: two rows of the men's builder read `drawnOnMove` for a push's stacks
  (tests/men.moneyhand line 173, tests/men.reach.helpers line 359); they are his rows and his to run.

## 35. B6917 (3:07 AM, Dec 12): a stack's drawn place on 37c5b713
### 35.1 (1): FORECAST, pushed with the changed probe before the start
- The probe: kit/notes/b6759/zz_drawnread.test.ts.txt, my zz_wristread with 10 lines more (an import of
  `drawnOnMove`, a map of each stack's last drawn place, and a line "ZZD" a stamped stack a tick: its part of
  the move, hidden or not, the drawn place, its step from the tick before, its distance to the drawn wrist
  (bone hand_R), to its world place and to where it lay). Untracked in tests/ for the start, taken out after.
  No line of src, no test of record. Runner kit/notes/b6759/f.sh.txt.
- The start: on 37c5b7135897a51398f4d6672874de3ca6be3b16, seed 1987, Donnie, ticks 38,860 to 38,980 (his call
  beside his top-up, the game's tick 38,868; 4 stacks stamped first 38,900; the giver's touch MEASURED 38,928).
  One process. Forecast exit 0, 54 s, bound 68 s (9 in 10). Root 0 MB.
- Forecast of the reading:
  (a) the first tick a stack's drawn place is off where it lay: 38,929 to 38,932, the first step of his hold
      after the touch 38,928 (7 in 10). My sum in 34.4 said "38,928"; by the words over `onMoveOf` its first
      step away is after the named tick, so I set the sum right here, before the start.
  (b) the largest drawn step of a stack in the span: at or under 60 mm (6 in 10).
  (d) no stack hidden on a tick of the span (6 in 10).
  The lines "ZZW" the same as in my print of this span on 37c5b713 of 2:27 AM, to the letter (9 in 10).
- NOT forecast (I do not know): (c) the least distance from the drawn wrist to a stack while it rides; (e) the
  tick the drawn place and the world place are one again; how many ticks a stack rides.
- If (b) reads over 60 mm, or a stack is hidden, or (a) falls: said first with its number; no cause beyond the
  print; the two other reads of (2) do not start, and I mail. Nothing is called MET by any of it.
### 35.2 (1): the reading, MEASURED on 37c5b713 (print kit/notes/b6759/f.37c5b713.s1987.Donnie.txt)
- Start 3:09:00 AM, exit 0, 1 passed of 1, 59.0 s against 54 forecast and the bound 68; it ended by itself.
  Commit 37c5b7135897a51398f4d6672874de3ca6be3b16, changes: the one untracked probe; status 0 after. Root 1,857
  MB before and after.
- Donnie's call, the 4 stacks of the payment (Donnie.16, .17, .19, .20), by the reader fread.py:
  - each stands 38,901 to 38,927, rides 38,928 to 38,952 (25 ticks), goes alone 38,953 to 38,962 / 38,962 /
    38,967 / 38,969, then is drawn as the world has it;
  - (a) first tick the drawn place is off where it lay: 38,932 on all 4 (forecast 38,929 to 38,932: HOLDS; my
    sum of 34.4 said 38,928, the touch itself: 4 ticks early, set right in 35.1 before the start);
  - (b) largest drawn step: 54.5 mm (Donnie.16 and .20) and 50.7 mm (Donnie.17 and .19), each on tick 38,952,
    the last tick it rides; 0 steps over 60 mm (forecast at or under 60: HOLDS);
  - (c) drawn wrist (bone hand_R) to the stack while it rides: least 130.4 mm (Donnie.19, tick 38,928), most
    167.7 mm (Donnie.16, tick 38,952); by stack 149.0 to 167.7, 132.6 to 135.7, 130.4 to 134.7, 148.5 to 166.7 mm
    (NOT forecast);
  - (d) hidden on 0 ticks (forecast: HOLDS);
  - drawn off its world place on 52 to 63 ticks a stack, first 38,902, last 38,969, the most 496.0 mm (NOT
    forecast; the world has it gone before the draw lets it go: the found thing of B6728 (5), not mended).
  - Two more stacks in the print, Donnie.18 and Sal.14: drawn as the world has them on all 121 ticks, no step.
  - The 683 lines "ZZW" are the same as my 2:27 AM print of this span on 37c5b713, 0 lines differ (HOLDS).
  - "HELD MORE" (the men's builder's scratch lines): 4, one a stack, each "more 0 (the slice's late 4, the
    giver's 4)". STATED by his print; not read further.
- SECOND ROAD (awk over the raw lines, not the reader). SET RIGHT at 3:11 AM: I wrote "the same" here before I
  had read its print; the first awk named the wrong fields for three of its five numbers (no wrist number, 562
  for hidden). Named rightly and reread: largest step 54.5 at 38,952, first tick off 38,932, 100 riding lines,
  least 130.4 at 38,928 (Donnie.19), most 167.7 at 38,952 (Donnie.16), hidden 0. The same as the reader.
- Nothing is called MET by this. No cause is named.

### 35.3 (2): FORECAST of the two other reads, pushed before each start
- Vince's ante: seed 1987, Vince, ticks 68,305 to 68,425 (game's tick 68,312; giver's touch 68,356). Forecast
  exit 0, 95 s, bound 118 s (9 in 10; my 2:46 AM paper said 119, and 1.25 times 95 is 118.75). (a) first tick off where it lay 68,360, the step after the touch as on
  Donnie's (7 in 10); (b) largest drawn step at or under 60 mm (6 in 10); (d) hidden on 0 ticks (7 in 10);
  "ZZW" lines the same as my print of 2:29 AM (9 in 10). NOT forecast: (c), and how many stacks.
- Vince's call: seed 1987, Vince, ticks 93,670 to 93,790 (game's tick 93,679, 2 stacks; giver's touch 93,724).
  Forecast exit 0, 127 s, bound 158 s (9 in 10). (a) 93,728 (7 in 10); (b) at or under 60 mm (6 in 10); (d)
  hidden on 0 ticks (7 in 10); "ZZW" lines the same as my print of 2:31 AM (9 in 10). NOT forecast: (c).
- If one reads otherwise than its forecast: said first with its number, that line of work stops, and I mail.

### 35.4 (2): Vince's ante, MEASURED on 37c5b713 (print kit/notes/b6759/f.37c5b713.s1987.Vince.ante.txt)
- Start 3:10:56 AM, exit 0, 1 passed of 1, 100.6 s against 95 forecast and the bound 118; ended by itself.
  Changes: the one untracked probe; status 0 after. Root 1,857 MB before and after.
- One stack, Vince.20: stands 68,345 to 68,355, rides 68,356 to 68,380 (25 ticks), goes alone 68,381 to 68,394.
  (a) first tick off where it lay 68,360 (forecast: HOLDS). (b) largest drawn step 52.4 mm on 68,380, the last
  tick it rides; 0 over 60 mm (HOLDS). (c) wrist to stack while it rides 160.0 mm at the least (68,364), 178.4
  at the most (68,380). (d) hidden on 0 ticks (HOLDS). Drawn off its world place on 49 ticks, 68,346 to
  68,394, the most 410.1 mm. "ZZW": 0 of 202 lines differ from my 2:29 AM print (HOLDS). "HELD MORE": 1 line,
  "more 0 (the slice's late 2, the giver's 2)". Second road by awk: the same.

### 35.5 (2): Vince's call, MEASURED on 37c5b713 (print kit/notes/b6759/f.37c5b713.s1987.Vince.call.txt)
- Start 3:12:50 AM, exit 0, 1 passed of 1, 132.9 s against 127 forecast and the bound 158; ended by itself.
  Changes: the one untracked probe; status 0 after. Root 1,857 MB before and after.
- Two stacks, Vince.22 and Vince.40: each stands 93,712 to 93,723, rides 93,724 to 93,756 (33 ticks), goes alone
  93,757 to 93,772 / 93,764. (a) first tick off where it lay 93,728 on both (HOLDS). (b) largest drawn step
  51.3 and 55.7 mm on 93,756, the last tick it rides; 0 over 60 mm (HOLDS). (c) wrist to stack while it rides
  160.1 and 168.8 mm at the least (93,736), 178.5 and 197.0 at the most (93,756). (d) hidden on 0 ticks (HOLDS).
  Drawn off its world place on 60 and 49 ticks, 93,713 to 93,772, the most 470.5 mm. "ZZW": 0 of 279 lines
  differ from my 2:31 AM print (HOLDS). "HELD MORE": 2 lines, "more 0 (the slice's late 1, the giver's 1)".
  Second road by awk: the same.

### 35.6 (3): THE PAPER. The three held payments of seed 1987 as drawn on scratch 37c5b713
| payment (game's tick) | stacks | giver's touch | first tick off the pile: my sum of 34.4 / MEASURED | rides | largest drawn step against 60 mm | least wrist to stack riding | hidden |
|---|---|---|---|---|---|---|---|
| Donnie's call (38,868) | 4 | 38,928 | 38,928 / 38,932 | 25 ticks, to 38,952 | 54.5 mm, tick 38,952 | 130.4 mm, tick 38,928 | 0 of 4 |
| Vince's ante (68,312) | 1 | 68,356 | 68,356 / 68,360 | 25 ticks, to 68,380 | 52.4 mm, tick 68,380 | 160.0 mm, tick 68,364 | 0 of 1 |
| Vince's call (93,679) | 2 | 93,724 | 93,724 / 93,728 | 33 ticks, to 93,756 | 55.7 mm, tick 93,756 | 160.1 mm, tick 93,736 | 0 of 2 |
- Against my sum: the drawn place leaves the pile 4 ticks after the tick my sum of 34.4 named, on all 7 stacks
  (the sum named the touch itself; the first drawn step is the next step of his clip, 15 steps a second).
- Against 60 mm: 0 drawn steps over 60 mm on the 7 stacks; the most 55.7 mm (Vince.40). On each of the 7 the
  largest step is on the last tick it rides, and the step after it, the first it goes alone, is 43.6 to 48.1 mm.
- The drawn wrist (bone hand_R) is 130.4 to 197.0 mm from a stack on every tick it rides (191 riding lines: 100 of
  Donnie's 4, 25 and 66 of Vince's 3). MEASURED as a distance of the bone to the stack's place; what part of the hand is
  at the stack is NOT READ (no finger's place is read by the probe).
- Hidden: no stack on any tick (562, 81 and 158 lines).
- Each stack is drawn off its world place on 49 to 63 ticks, the last of them the last tick it goes alone as
  drawn; the most 496.0 mm (Donnie.16). The first such tick is 1 to 10 ticks after its first line in the print.
- The wrist's lines of the three spans equal my prints of 2:27 to 2:31 AM to the letter (683, 202, 279).
- Seconds: 59.0, 100.6, 132.9 against 54, 95, 127 forecast; each under its bound; none ended from outside.
- NOT READ: the same on 058b0574 (stays on paper by B6917 (3)); a finger or pad point at the stack; seeds 2 and
  3; the men's builder's lift trial (his file; nothing of his fetched but 37c5b713).
- Nothing is called MET by this paper. Nothing is named, offered or laid. No cause is named.

### 35.7 ON PAPER ONLY (no start; it waits for the lead's word): a read of the hold against the stack
- BY FILE on 37c5b713, src/scenes/table/handsteps.ts lines 291 and 307: while a stack rides it is drawn at
  `holdAt(tick)` plus `inHold`, and `inHold` is where it lay less `holdAt(touch)`. So by file the stack keeps
  one distance to the hold for the whole ride: the distance from the hold at the touch to where the stack lay.
  That number is NOT READ. The 130.4 to 197.0 mm of 35.6 is from the wrist bone, not from the hold.
- What the read would take: two lines more in the same probe (`stepsOnMove(world.things.list, t)`, exported at
  onmove.ts line 38, its `steps.holdAt(world.tick)` and `steps.touch`, `steps.letGo`): per stack per tick the
  hold's place, hold to drawn stack, hold to wrist. No line of src, no test of record.
- What it would not say: `onMoveOf` takes its steps through `withNamedTouch` (not exported), so where the namer
  names a hold of its own the drawn hold is not the giver's; the read would print the drawn place less the
  giver's hold and show by that whether the two are one (a constant) or not.
- Cost by today's seconds: 59, 101 and 133 s, three starts on 37c5b713, one at a time, root 0 MB. Over ten
  seconds each, so not mine to start without the lead's word (B6219 (1)).
- Nothing is asked of the men's builder for it; nothing of his is fetched.

## 36. B6925 (3:25 AM, Dec 12): the hold against the stack on 37c5b713
### 36.1 (1): WORDS AND FORECAST, pushed with the changed probe before the first start
- The probe: kit/notes/b6759/zz_holdread.test.ts.txt, zz_drawnread with the import of `stepsOnMove` and two
  lines more (7 lines by diff: the import's two, 3 of its heading, the 2 new; I wrote 5 before I had counted): a line "ZZH" a stamped stack a tick with the steps the
  table has for it (touch, let go, alone or not) and, on a tick from the touch to the let go, the GIVER's hold
  (`steps.holdAt(tick)`), its distance to the drawn stack (whole, flat, up), to the drawn wrist and to where
  the stack lay. Untracked in tests/ for a start, taken out after. No line of src, no test of record. Runner
  kit/notes/b6759/g.sh.txt.
- Three starts on 37c5b7135897a51398f4d6672874de3ca6be3b16, one at a time, seed 1987: Donnie 38,860 to 38,980
  (forecast 59 s, bound 73 s); Vince 68,305 to 68,425 (101 s, bound 126 s); Vince 93,670 to 93,790 (133 s,
  bound 166 s). Exit 0 each (9 in 10). Root 0 MB.
- THE ONE DISTANCE I EXPECT FOR EACH STACK. By file (handsteps.ts line 75, `STEPS.touchMostM` 0.03): at the
  touch the hold is within 30 mm of where the stack lay. So for each of the 7 stacks the distance from the
  giver's hold to the drawn stack while it rides: one number, at or under 30.0 mm (7 in 10). Which number under
  30 I do not know: the hold is by the men's file the foot of a pad over the pile, and a pile's stacks lie at
  different heights (his file: "raised by 6 mm for every" stack), so I expect most of it to be up and not flat
  (5 in 10).
- HOW FAR IT MAY STRAY. By file (handsteps.ts lines 291 and 307) not at all: over a stack's riding ticks the
  distance from the giver's hold to the drawn stack differs by 0.1 mm at the most, the print's rounding
  (6 in 10). The 4 in 10: the draw takes its steps through `withNamedTouch`, and where the namer names a hold
  or a touch of its own the drawn stack rides that and not the giver's; then the distance to the giver's hold
  strays, and I do not know how far.
- The touch and let go the table has for each: touch 38,928 / 68,356 / 93,724 as MEASURED by payhold at 2:46 AM
  (8 in 10); let go 38,952 / 68,380 / 93,756, the last riding ticks of 35.6 (6 in 10).
- The lines "ZZW" and "ZZD" the same as the prints of 35.2, 35.4 and 35.5 to the letter (9 in 10).
- NOT forecast: the hold's distance to the wrist; the hold's place before the touch (not asked of the giver).
- If a start reads otherwise than this forecast: said first with its number; that line of work stops; I mail.
  A start that ends by its bound alone goes once more at 1.5 times the bound (B6925 (4)) and I say so.
  Nothing is called MET by any of it. No build.

### 36.2 (1): two of the three starts read, MEASURED on 37c5b713; ONE LINE OF MY FORECAST FELL; the third not started
- Donnie's call: start 3:26:21 AM, exit 0, 1 passed of 1, 56.1 s (forecast 59, bound 73); ended by itself.
  Vince's ante: start 3:27:27 AM, exit 0, 1 passed of 1, 101.8 s (forecast 101, bound 126); ended by itself.
  Commit 37c5b7135897a51398f4d6672874de3ca6be3b16, changes the one untracked probe, status 0 after each. Root
  1,857 MB before and after each. Prints kit/notes/b6759/g.37c5b713.s1987.Donnie.txt and .Vince.ante.txt;
  reader gread.py.txt.
- The steps the table has (stepsOnMove): touch 38,928 and let go 38,952 on Donnie's 4; touch 68,356 and let go
  68,380 on Vince's 1; alone false on all 5 (forecast: HOLDS).
- The giver's hold to the drawn stack, on every tick it rides (25 lines a stack):
  | stack | hold to drawn stack | strays | flat | up (stack's place less the hold) | hold to wrist |
  |---|---|---|---|---|---|
  | Donnie.16 | 13.5 mm | 0.0 | 6.9 | -11.6 | 147.2 to 166.5 |
  | Donnie.17 | 9.6 mm | 0.0 | 6.1 | -7.4 | 129.8 to 134.4 |
  | Donnie.19 | 2.0 mm | 0.0 | 1.3 | -1.4 | 129.8 to 134.4 |
  | Donnie.20 | 6.3 mm | 0.0 | 2.9 | -5.6 | 147.2 to 166.5 |
  | Vince.20 (ante) | 6.1 mm | 0.0 | 6.1 | -0.9 | 155.6 to 173.6 |
  - One distance a stack, each at or under 30.0 mm (forecast: HOLDS on 5 of 5).
  - Strays 0.0 mm over the ride on 5 of 5 (forecast 0.1 at the most: HOLDS). So on these two payments the drawn
    stack rides the giver's hold.
  - On the touch tick the hold is that same distance from where the stack lay (13.5, 9.6, 2.0, 6.3, 6.1 mm).
  - FELL: "most of it up and not flat" (I gave it 5 in 10). It is so on Donnie's 4 (up 11.6, 7.4, 1.4, 5.6
    against flat 6.9, 6.1, 1.3, 2.9) and NOT so on Vince's ante: flat 6.1 mm, up 0.9 mm. No cause named.
  - The stack's place is under the hold on all 5 (0.9 to 11.6 mm).
  - Before the touch and after the let go the hold is not asked of the giver (the probe prints so): no number.
  - "ZZW" and "ZZD" lines: 0 of 1,245 and 0 of 283 differ from the prints of 35.2 and 35.4 (HOLDS).
- SECOND ROAD (awk on the raw lines, a stack at a time): 25 riding hold lines each; 13.5, 9.6, 2, 6.3 and 6.1
  from the least to the most. The same.
- Because a line of the forecast fell, Vince's call (the third start) is NOT STARTED: that line of work stops
  and I mail (B6917 (5), B6759). Nothing is called MET.

### 36.3 (2): THE PAPER, no start
A. WHAT THE READ OF 36.2 SAYS (5 stacks, Donnie's call and Vince's ante of seed 1987, scratch 37c5b713):
- While it rides, the drawn stack is one distance from the giver's hold, 2.0 to 13.5 mm, to the print's 0.1 mm,
  on all 25 riding ticks of each. On these two payments the drawn stack rides the giver's hold.
- On the touch tick the giver's hold is 2.0 to 13.5 mm from where the stack lay; the file's own limit is 30 mm.
- The stack's place is under the hold on all 5 (0.9 to 11.6 mm), and flat 1.3 to 6.9 mm from it.
- The giver's hold is 129.8 to 173.6 mm from the drawn wrist bone on the riding ticks.
B. WHAT IT DOES NOT SAY:
- Nothing of Vince's call (2 stacks): its start was not made (a line of my forecast fell on the start before).
- Not where a finger or a pad of the DRAWN hand is. The hold is the giver's answer from the move alone (by the
  men's file: it "reads no world and keeps nothing"); it is a sum of the clip's poses, not a point of the drawn
  skin. Whether a drawn pad is at the hold on a tick is NOT READ by me.
- Nothing before the touch or after the let go: the hold is not asked of the giver there.
- Not whether the namer (`withNamedTouch`) named a touch, a let go or a hold of its own on these two: a namer
  that names the giver's own and one that names none read alike here.
- Not the 49 to 63 ticks a stack is drawn off its world place (35.6): that is the world's side.
- Nothing of seeds 2 and 3, of 058b0574, or of a push that is not held.
- No bar is MET by it.
C. BY FILE on 37c5b713: THE LINES THAT MAKE THE FIRST STEP OFF THE PILE COME 4 TICKS AFTER THE TOUCH
- src/scenes/men/reach.ts line 372: `k` is the clock's ticks a second over the puppet's steps a second, 60
  over 15: 4 ticks a step.
- reach.ts line 1264: the touch is `move.actionSince + (touchStep + late) * k` (or the move's first tick if
  later): a whole step of his clip.
- reach.ts lines 1286 to 1288: `holdAt(tick)` takes the step `floor((tick - move.actionSince) / k)`; its own
  words: "On whole steps, as his body is drawn: between two steps the hand stands, and so does what it holds."
  So the hold is the same on the touch tick and the 3 ticks after it.
- src/scenes/table/handsteps.ts line 291: `inHold` is where the stack lay less `holdAt(touch)`; line 307: a
  riding stack is drawn at `holdAt(tick)` plus `inHold`. On the touch and the 3 ticks after it that is where
  it lay, to the bit; on touch + 4 the hold is the next step's and the stack takes its first step.
- MEASURED to match: first tick off the pile is touch + 4 on 7 of 7 stacks (35.6); of the riding steps over
  0.05 mm in the three prints of 35, 0 of 46 are on a tick that is not a multiple of 4 (24, 6 and 16 by awk).
- By the same file, lines 11 to 14 of its heading: on the step before the let go the hand "stands 51 mm short"
  of the let-go pose, "its last step with the stack is a shove". MEASURED: the largest drawn step of each of
  the 7 is on its let-go tick, 50.7 to 55.7 mm.
D. WHAT A READ OF A FINGER OR PAD POINT AT THE STACK WOULD TAKE (on paper; not started)
- The points: by the men's file (reach.ts line 354 and lines 383 to 398) a pad is the skin points whose most
  weight is on the last bone of a finger of the right hand, `(thumb|index|middle|ring|little|pinky)_3_R`. His
  own helper reads them as drawn (tests/men.reach.helpers.ts lines 200 to 215 gather them; lines 278 to 288
  bring the skeleton up to the drawing and read each point with `getVertexPosition`), and his rows keep
  `padTouch` and `padMost` (the nearest pad point to the drawn stack at the touch, and the most over the ride)
  and `padsUnder` (a pad point under the felt's top between a touch and its let go). Those rows are his, a test
  of record; NOT READ by me on 37c5b713.
- In my probe: about 14 lines more, no line of src, no test of record: gather the pad points by that same
  pattern for ZZ_MAN (said in the probe's own lines, since `PAD` is not exported); on each tick of the span,
  after the draw, read them; print for each stamped stack the nearest pad point to its drawn place (whole,
  flat, up, which finger), the nearest pad point to the giver's hold, and the lowest pad point against the
  felt's top (`TABLE.feltY`).
- What it would say: on each tick a stack is stamped in the span, to its let go and after, how far the nearest drawn pad is
  from the stack and from the hold, and whether a pad is under the felt.
- What it would not say: whether skin and stack cut each other as bodies (the stack is read as its place, a
  point; its box is not read); a finger that is not a pad; the tracked hand; anything of the look.
- Cost: the same three starts on 37c5b713, one at a time; 59, 101 and 133 s by today's seconds, and more by
  the skin read, which I have not timed: I would forecast 65, 108 and 140 s (bounds 81, 135, 175 s). Root 0 MB.
  Each over ten seconds: not mine to start without the lead's word.
- Nothing is asked of the men's builder for it; nothing of his is fetched but 37c5b713, already here.

## 37. B6932 (3:49 AM, Dec 12)
### 37.1 (1): Vince's call by the hold read, FORECAST pushed before the start
- The probe and runner of 36.1 unchanged (zz_holdread.test.ts.txt, sha256 below; g.sh.txt). On
  37c5b7135897a51398f4d6672874de3ca6be3b16, seed 1987, Vince, ticks 93,670 to 93,790. Forecast exit 0, 133 s,
  bound 166 s (9 in 10). Root 0 MB.
- STRUCK, by the lead's B6932 (1): the line of 36.1 "most of it up and not flat". It fell on Vince's ante
  (flat 6.1 mm, up 0.9 mm). I forecast nothing of flat against up on this start.
- Forecast of the reading: on each of the 2 stacks (Vince.22, Vince.40) the giver's hold is one distance from
  the drawn stack while it rides, at or under 30.0 mm (7 in 10), straying 0.1 mm at the most (7 in 10); the
  steps the table has: touch 93,724, let go 93,756, alone false (8 in 10); 33 riding hold lines a stack
  (8 in 10); the lines "ZZW" and "ZZD" the same as the print of 35.5 to the letter (9 in 10).
- NOT forecast: flat against up; the hold's distance to the wrist.
- If it reads otherwise: said first with its number; the line stops; I mail. A start that ends by its bound
  alone goes once more at 249 s (1.5 times the bound) and I say so. Nothing is called MET.
- sha256 of the probe: 7533fd784e90a05d6d72ed3bbb961bd1d182c1621ff39785ecb60dd6e208d35d; the same as kit/notes/b6759/zz_holdread.test.ts.txt: yes

### 37.2 (1): Vince's call by the hold read, MEASURED on 37c5b713 (print kit/notes/b6759/g.37c5b713.s1987.Vince.call.txt)
- Start 3:49:58 AM, exit 0, 1 passed of 1, 132.7 s against 133 forecast and the bound 166; ended by itself; the
  1.5 times bound not used. Changes: the one untracked probe; status 0 after. Root 1,857 MB before and after.
- Steps the table has: touch 93,724, let go 93,756, alone false, on both (forecast: HOLDS). 33 riding hold lines
  a stack (HOLDS).
- Hold to drawn stack on every riding tick: Vince.22 8.9 mm (flat 8.8, the stack's place 0.9 under the hold),
  hold to wrist 155.6 to 173.6 mm; Vince.40 8.8 mm (flat 6.3, 6.1 under), hold to wrist 169.9 to 201.4 mm. Each
  at or under 30.0 mm (HOLDS); strays 0.0 mm (HOLDS). On the touch tick the hold is that far from where it lay.
- "ZZW" and "ZZD": 0 of 437 lines differ from the print of 35.5 (HOLDS).
- Second road (awk on the raw lines): 33 riding hold lines each, 8.9 to 8.9 and 8.8 to 8.8. The same.
- SO, ON ALL 7 STACKS of the three held payments of seed 1987: the drawn stack rides the giver's hold, 2.0 to
  13.5 mm from it, straying 0.0 mm; the hold is 129.8 to 201.4 mm from the drawn wrist bone. Flat against up:
  up is the larger on Donnie's 4, flat the larger on Vince's 3. Nothing is called MET.

### 37.3 (2): THE PAD READ, WORDS AND FORECAST, pushed with the changed probe before the first start
- The probe: kit/notes/b6759/zz_padread.test.ts.txt, zz_holdread with 19 lines more by diff (4 of its heading,
  an import of `TABLE`, 14 of code and a line of words; the lead's word said about 14). It gathers the skin points
  whose most weight is on the last bone of a finger of ZZ_MAN's right hand, by the men's own pattern
  (reach.ts line 354), prints how many a finger, and on each tick of the span after the draw reads them as
  drawn (`skeleton.update`, `getVertexPosition`, as tests/men.reach.helpers.ts lines 281 to 288). A line "ZZP"
  a stamped stack a tick: the nearest pad point to the drawn stack's place (whole, which finger, flat, up),
  the nearest to the giver's hold (from the touch to the let go), the lowest pad point against the felt's top,
  and how many pad points are under the felt's top inside the rail, with the deepest (as his helper's line 334).
  Untracked in tests/ for a start, taken out after. No line of src, no test of record. Runner h.sh.txt.
- Three starts on 37c5b7135897a51398f4d6672874de3ca6be3b16, one at a time, seed 1987: Donnie 38,860 to 38,980
  (forecast 65 s, bound 81 s); Vince 68,305 to 68,425 (108 s, bound 135 s); Vince 93,670 to 93,790 (140 s,
  bound 175 s). Exit 0 each (8 in 10: the probe's new lines have not been run or type checked). Root 0 MB.
- FORECAST OF THE READING, each start:
  (a) pads of 5 fingers are found on the man (6 in 10); how many points I do not know.
  (b) while a stack rides, the nearest pad point is at or under 30.0 mm from its drawn place on every riding
      tick of every stack (6 in 10). BY FILE that is the bar of the men's own row (tests/men.reach line 110);
      I have not read that row on 37c5b713.
  (c) from the touch to the let go, 0 pad points under the felt's top inside the rail (7 in 10; STATED by the
      lead's digest of the men's builder: 0 of 4,850 and 0 of 4,769 on his scratch commits over 37c5b713).
  (d) before the touch, on the ticks a stack of the payment is stamped and stands: a pad point under the felt
      inside the rail on one tick or more, no deeper than 4.7 mm (6 in 10; STATED by the same digest: all six
      held payments, never deeper than 4.7 mm).
  (e) the lines "ZZW", "ZZD" and "ZZH" the same as the prints of 36.2 and 37.2 to the letter (9 in 10).
- NOT forecast: which finger is nearest; the nearest pad point to the hold; the lowest pad over the felt
  while it rides; how near a pad is on the ticks before the touch.
- If a start reads otherwise than (a) to (e): said first with its number; that line stops; I mail. A start that
  ends by its bound alone goes once more at 1.5 times the bound and I say so. Nothing is called MET. No build.
- sha256 of the probe: ede809a958fabefcabb2927491ad5ba2986ecfeb0af3d42aba28dd32c99ba309.

### 37.4 (2): THE PAD READ, three starts, MEASURED on 37c5b713
- SET RIGHT: the commit 0a2f53eb says "Paper 37.4, 37.5" in its message and holds only the three prints and the
  reader; the words did not go in (my script that adds them failed and I did not read its error before the
  commit). The words are in this commit. The line count of 37.3 is set right here too: the probe is 20 lines
  more by diff, not 19.
- Starts, each on 37c5b7135897a51398f4d6672874de3ca6be3b16 with the one untracked probe, status 0 after, root
  1,857 MB before and after, each ended by itself, exit 0, 1 passed of 1; the 1.5 times bound not used:
  Donnie's call 3:53:14 AM, 54.8 s (forecast 65, bound 81); Vince's ante 3:54:49 AM, 95.8 s (108, 135); Vince's
  call 3:56:39 AM, 127.6 s (140, 175). Prints kit/notes/b6759/h.37c5b713.s1987.Donnie.txt, .Vince.ante.txt,
  .Vince.call.txt; reader hread.py.txt.
- (a) Pads found: Donnie 242 points (index 47, middle 50, pinky 47, ring 48, thumb 50); Vince 229 (index 46,
  little 45, middle 46, ring 46, thumb 46). 5 fingers each (forecast: HOLDS).
- (b) While the stack rides, the nearest drawn pad point to its drawn place, and to the giver's hold:

  | stack | riding ticks | nearest pad to the stack | finger | nearest pad to the hold | lowest pad over the felt |
  |---|---|---|---|---|---|
  | Donnie.16 | 25 | 13.7 to 14.1 mm | index | 2.9 to 4.7 mm | 6.7 to 7.3 mm |
  | Donnie.17 | 25 | 13.4 to 13.7 mm | pinky | 3.9 to 5.2 mm | 6.7 to 7.3 mm |
  | Donnie.19 | 25 | 5.8 to 6.9 mm | pinky | 3.9 to 5.2 mm | 6.7 to 7.3 mm |
  | Donnie.20 | 25 | 8.1 to 8.7 mm | index | 2.9 to 4.7 mm | 6.7 to 7.3 mm |
  | Vince.20 (ante) | 25 | 4.6 to 5.3 mm | thumb | 2.1 to 4.3 mm | 1.1 to 45.4 mm |
  | Vince.22 (call) | 33 | 6.4 to 7.7 mm | thumb | 2.0 to 4.3 mm | 1.1 to 45.4 mm |
  | Vince.40 (call) | 33 | 8.5 to 11.3 mm | index | 3.9 to 4.8 mm | 1.1 to 45.4 mm |

  At or under 30.0 mm on all 191 riding lines; the most 14.1 mm (forecast: HOLDS). One finger a stack for the
  whole ride.
- (c) From the touch to the let go: 0 of 191 riding lines with a pad point under the felt's top inside the rail
  (forecast: HOLDS).
- (d) Before the touch, with the payment's stacks stamped and standing, a pad point under the felt's top inside
  the rail: Donnie's call on 8 ticks, 38,912 to 38,919 (his call clip's steps 5 and 6; the touch is step 9),
  3 points, 2.5 mm deep at the most; Vince's ante on 4 ticks, 68,352 to 68,355 (his clip's step 4; the touch is
  step 5), 4 points, 0.8 mm; Vince's call on 4 ticks, 93,720 to 93,723 (step 4; touch step 5), 4 points, 0.2 mm.
  One tick or more on each, none deeper than 4.7 mm (forecast: HOLDS).
- (e) The lines "ZZW", "ZZD" and "ZZH": 0 of 1,807, 0 of 364 and 0 of 595 differ from the prints of 36.2 and
  37.2 (forecast: HOLDS).
- NOT FORECAST, FOUND: on Donnie's span the print also holds the ticks before his call began (two older stacks
  are stamped through the whole span). On ticks 38,872 to 38,875, in his "top up" (drawn clip
  top-up-his-money.1, step 1), 44 of his 242 pad points are under the felt's top inside the rail, 11.4 mm deep
  at the most. His call began on 38,892; no stack of the payment is stamped yet. No cause named. Whether the
  men's builder's count (12 of 308 pushes, never deeper than 4.7 mm, STATED by the lead's digest) takes in the
  ticks of a top up: UNKNOWN to me. On Vince's two spans the ticks before the stack's first line (68,305 to
  68,344 and 93,670 to 93,711) have no pad line: NOT READ.
- Not forecast, read: while a stack stands before the touch the nearest pad point comes to 24.6 to 32.6 mm of
  Donnie's 4 at the least (tick 38,924), 13.2 mm of Vince.20 (68,352), 12.5 and 36.5 mm of Vince.22 and
  Vince.40 (93,720); while a stack goes alone the least is 8.9 to 45.3 mm, on its first or second tick.
- SECOND ROAD (awk on the raw lines): riding lines 100, 25 and 66; nearest pad to the stack 5.8 to 14.1, 4.6 to
  5.3 and 6.4 to 11.3 mm; riding lines with a point under 0, 0, 0; ticks with a point under 12 (4 and 8), 4 and
  4, deepest 11.4, 0.8 and 0.2. The same as the reader.
- Nothing is called MET.

### 37.5 (3): THE PAPER on the pad read
WHAT IT SAYS (7 stacks, the three held payments of seed 1987, scratch 37c5b713):
- From the touch to the let go a pad point of the drawn right hand is 4.6 to 14.1 mm from the drawn stack's
  place and 2.0 to 5.2 mm from the giver's hold, on every riding tick. The giver's hold, a sum from the move
  alone, and the drawn skin are within 5.2 mm of each other on these 191 lines.
- The same finger is the nearest for a stack's whole ride: Donnie's index and pinky, Vince's thumb and index.
- No pad point is under the felt's top inside the rail while a stack rides.
- On the way in, before the touch, pad points are under the felt's top inside the rail on 8, 4 and 4 ticks,
  0.2 to 2.5 mm deep. That agrees in kind with what the lead's digest holds of the men's builder's count.
- In Donnie's top up before his call, pad points are 11.4 mm under the felt's top inside the rail on 4 ticks.

WHAT IT DOES NOT SAY:
- Whether skin and stack cut each other as bodies. The stack is read as its place, one point; its box is not
  read, and what point of the stack its place is I have not read by file.
- Anything of a part of a finger that is not a pad, of the palm, or of the left hand.
- Whether the pad nearest the stack is over that stack's own pile (the men's file lays two pads over two piles;
  which pad he means for which stack is not read off his file by me).
- Anything on Vince's ticks before his stack is stamped; anything of seeds 2 and 3; of a push that is not held;
  of 058b0574; of the men's builder's lift trial (not fetched).
- Whether the 11.4 mm of Donnie's top up is new, old, or his clip's own pose: NOT READ on 0743e0b4.
- The tracked hand; the look. No bar is MET by it.

WHAT WOULD TELL MORE, on paper only (no start asked here):
- The 11.4 mm on the joined line 0743e0b4, same span, the same probe (it reads no line of the trial's field):
  one start, about 55 s. It would say whether Donnie's top up puts pads under the felt there too. Over ten
  seconds: the lead's word.
- The stack as a box (its radius and height by the table's file) against the pad points: about 6 probe lines.

## 38. B6941 (4:25 AM, Dec 12)
### 38.1 (1): the pad read of Donnie's span on the joined line 0743e0b4, FORECAST pushed before the start
- The probe of 37.3 unchanged (kit/notes/b6759/zz_padread.test.ts.txt, sha256 ede809a9...9ba309). BY FILE on
  0743e0b4e5e8990add0835022de9bcdd1b7c9ec5 every name it imports is there (drawnOnMove, stepsOnMove, TABLE,
  registerReach, joinDonnie, seatDonnie, reachDonnie; the men's `PAD` pattern is the same line 354). Runner
  kit/notes/b6759/j.sh.txt: h.sh with the commit's name changed. Untracked in tests/ for the start, taken out
  after. No line of src, no test of record.
- One start on 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5, seed 1987, Donnie, ticks 38,860 to 38,980. Forecast
  exit 0, 55 s, bound 68 s (8 in 10: the probe has not been run on this commit). Root 0 MB.
- Forecast of the reading:
  (a) pads found: 242 points on 5 fingers, as on 37c5b713 (9 in 10);
  (b) on ticks 38,872 to 38,875 his action is "top up.0 since 38868" and the drawn clip
      top-up-his-money.1, step 1, as on 37c5b713 (8 in 10);
  (c) on those 4 ticks 44 pad points are under the felt's top inside the rail, 11.4 mm deep at the most, as on
      37c5b713 (7 in 10). That is: the 11.4 mm is on the joined line too.
- NOT forecast: anything from his call on (38,892): the joined line has no field and no held push of the
  trial's kind, so its stacks, touch and pads there may differ; I read them and say them, and call nothing by it.
- If (a), (b) or (c) reads otherwise: said first with its number; the line stops; I mail. A start that ends by
  its bound alone goes once more at 102 s and I say so. Nothing is called MET.

### 38.2 (1): the reading, MEASURED on the joined line 0743e0b4 (print kit/notes/b6759/j.0743e0b4.s1987.Donnie.txt)
- Start 4:26:42 AM, exit 0, 1 passed of 1, 56.5 s against 55 forecast and the bound 68; ended by itself; the 1.5
  times bound not used. Commit 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5, changes the one untracked probe,
  status 0 after. Root 1,856 MB before and after.
- (a) Pads found: 242 points (index 47, middle 50, pinky 47, ring 48, thumb 50), as on 37c5b713 (HOLDS).
- (b) On ticks 38,872 to 38,875 his action is "top up.0 since 38868", the drawn clip top-up-his-money.1, step
  1 (HOLDS).
- (c) On those 4 ticks 44 pad points are under the felt's top inside the rail, 11.4 mm deep at the most
  (HOLDS). THE 11.4 mm IS ON THE JOINED LINE TOO: it is not brought by the trial's field or by 37c5b713.
- Second road (awk on the raw lines of a stack stamped through the whole span): 4 ticks with a point under,
  38,872 to 38,875, 44 points, deepest 11.4. The same.
- NOT forecast, read on the joined line, nothing called by it:
  - No other tick of the span has a pad point under the felt inside the rail (4 ticks in all). On 37c5b713
    there are 8 more, 38,912 to 38,919 (3 points, 2.5 mm): those are not on the joined line. On the ticks
    38,908 to 38,928 by the whole steps (38,908, 38,912, 38,916, 38,920, 38,924, 38,928) the lowest pad point is 13.0, 13.0, 1.0, 1.0,
    1.0, 1.0 mm over the felt's top on the joined line and -4.4, -2.5, -0.3, 2.3, 4.7, 7.3 mm on 37c5b713 (the
    -4.4 of 38,908 is not inside the rail by the count).
  - The payment's stacks on the joined line are Donnie.20 to .23, stamped on the game's tick 38,868 and drawn
    as the world has them from 38,869 on: the money goes on the game's tick (the found thing of B6728 (5)). On
    37c5b713 they are Donnie.16, .17, .19, .20 and ride his hold from 38,928.
  - The lines "ZZW" of the two prints are not one (815 against 683 lines).
- Nothing is called MET. The lead passes the 11.4 mm to the men's builder; I send him nothing.

### 38.3 (2): the cast of the second table's trial (a) by my own tool, RULE IN WORDS and FORECAST, pushed before the start
- What is cast: his result b6929.1.result.txt (his stills commit 9cd42513), on his scratch commit
  3bb48983e99a15f6be28fe35f3eae66bbf65a757 (one commit on 0743e0b4; src/scenes/table/draw.ts alone), seed 2,
  rough tier, Donnie's first way down and first way up. His numbers (STATED by him): joints through a card on
  the way 4 down and 0 up; the palm on the way 0 and 0; the largest step of a card 59.720 mm (card.31, tick
  4,699, the way up), 58.593 mm on the way down.
- My tool: the probe kit/notes/b6759/zz_castjoint.test.ts.txt, written by me for this cast; runner
  kit/notes/b6759/k.sh.txt. I read his probe and reader for the RULE only; no line of his is run. The rule in
  words, as I take it from his files:
  1. A way: the first tick S of the night on which the world's share (fanUpOf) of a card of Donnie's changes to
     a value over 0 and under 1; falling is his first way down, rising his first way up. Read: the 21 ticks
     S - 7 to S + 13.
  2. A part: the first and the second joint of each of the five fingers of his left hand (bones <finger>_1_L,
     <finger>_2_L) and the palm (hand_L). A part's skin: every vertex its bone holds by half or more.
  3. THROUGH a card: of the part's skin points whose foot on the card's plane is inside the card's outline, one
     or more stand before the card's solid and one or more behind. Against every card drawn with its middle
     within 300 mm of his left hold. Depth: the lesser of the two sides' farthest.
  4. IN HIS HAND: a tick on which one or more cards of his are within 400 mm of his hold and each has the share
     1.000. ON THE WAY: every other tick of the 21.
  5. A card's step: its drawn middle against the tick before.
- Where my road is another than his (so that a like number is a cast and not a copy):
  (i) I draw EVERY tick from 1 to the later S + 13 (as the page and tests/table.fansteps do); he draws from
      S - 70. (ii) A skin point's place by three's own SkinnedMesh.getVertexPosition; he sums the bones by hand.
  (iii) The skin from the meshes under Donnie's own root; he picks the skeleton nearest the hold in the whole
      scene. (iv) The card's box from the mesh's vertices, and the point against the card in the room (the card's
      middle and three unit axes); he goes through the inverse of the card's matrix. (v) The scene is built as my
      tests/table.fansteps builds it. The sums are made in the probe; the second road is a count of the raw
      lines by awk.
- ONE start on 3bb48983e99a15f6be28fe35f3eae66bbf65a757, the one untracked probe: forecast exit 0, 1 passed,
  32 s, bound 40 s (6 in 10 inside the bound: the probe has never run, and 5,978 ticks are drawn). No type
  check is started (not asked). Root 0 MB.
- Forecast of the reading:
  (a) the ways: up S 4,699 (card.8, 0.000 to 0.111), down S 5,965 (card.31, 1.000 to 0.889) (9 in 10);
  (b) joints through a card on the way: down 4, all on tick 5,965 with card.8: ring1, ring2, pinky1, pinky2
      (7 in 10); up 0 (8 in 10);
  (c) the depths 7.347 mm (ring) and 4.089 mm (pinky) to the third place (6 in 10; within 0.01 mm 8 in 10);
  (d) the palm through a card on the way: 0 down, 0 up (8 in 10);
  (e) the largest step of a card of his in the 42 ticks: 59.720 mm at 4,699, card.31 (7 in 10); on the way
      down 58.593 mm (6 in 10: mine is the largest of ALL his cards, card.8 on its path among them if it still
      has his seat); 0 steps over 60 mm (8 in 10).
- CAST is said of a line only where my number is his. A line that reads otherwise is said first with both
  numbers; the line of work stops and I mail. If the start ends by its bound alone it goes once more at 60 s and
  I say so. A probe that fails by its own fault (an error of mine in it) is said as that, not as a reading.
  Nothing is called MET; nothing is named, offered or laid.

### 38.4 (2): the reading, MEASURED on the second table's scratch commit 3bb48983 (print kit/notes/b6759/k.3bb48983.s2.Donnie.txt)
- Start 4:33:42 AM, exit 0, 1 passed of 1, 19.8 s against 32 forecast and the bound 40 (my seconds were 12 too
  many); ended by itself; the 1.5 times bound not used. Commit 3bb48983e99a15f6be28fe35f3eae66bbf65a757,
  changes the one untracked probe (sha256 c6f96815...63c0277b), status 0 after. Root 1,856 MB before and after.
  5,978 ticks drawn, every one.
- Every forecast line HELD:
  (a) the ways: up S 4,699 (card.8, 0.000 to 0.111), down S 5,965 (card.31, 1.000 to 0.889). His: the same.
  (b) joints through a card on the way: DOWN 4, all on tick 5,965 with card.8 (ring1, ring2, pinky1, pinky2);
      UP 0. His: 4 and 0. CAST.
  (c) the depths: ring1 and ring2 7.347 mm, pinky1 and pinky2 4.089 mm. His: the same to the third place. CAST.
  (d) the palm through a card on the way: 0 down, 0 up. His: 0 and 0. CAST.
  (e) the largest step of a card of his in the 42 ticks: 59.720 mm at tick 4,699, card.31 (way up); on the way
      down 58.593 mm at 5,966, card.31; 0 steps over 60 mm. His: 59.720 and 58.593. CAST.
- NOT forecast, read, and the same as his (STATED by him in b6929.1.result.txt): any part through a card 47
  down and 18 up; of them in his hand 43 (joints 8, palm 35) and 18 (joints 3, palm 15); ticks on the way 14
  of 21 down and 18 of 21 up; the skin points of the eleven parts (43, 22, 49, 24, 49, 24, 49, 24, 45, 20, 82).
- NOT forecast, read: the card of the four pairs, card.8, has no seat on tick 5,965 (the world's seat of it is
  empty from 5,964 on; his on 5,958 to 5,963; card.14 has his seat from 5,964): it is the card he gives up, on
  a path of its own. With a card that has his seat on the way: 0 joints
  and 0 palm, down and up. In his hand the deepest pair is the palm's 57.782 mm (down and up alike) and a
  joint's 12.843 mm (down), 2.818 mm (up): the hand's pose in the fan, the same ticks on every tree by his
  word; NOT READ by me on any other tree.
- Second road (awk on the raw lines ZZJ, ZZC, ZZT): on the way 4 joints (all 5,965) and 0 palm down, 0 and 0 up;
  in hand 8 and 35, 3 and 15; all 47 and 18; largest step 58.593 (5,966 card.31) and 59.720 (4,699 card.31);
  over 60: 0 and 0. The same as the probe's own sums.
- Third: my 105 lines a way of his cards' share and step (tick, card, share, step to the third place) against
  the 105 "ZZP C" lines of each of his two prints: 0 lines differ down, 0 up. So drawing every tick from 1 and
  drawing from S - 70 give the same places on these 42 ticks.
- What this does NOT say: nothing of Vince's two ways on (a); nothing of his second rule's 17 and 6, of the
  most turn 25.210 degrees, of a card's rim through a card, or of the type check (none cast by me); nothing
  past the 21 ticks of each way, past seed 2, or of the film tier; no test of record was run by me on 3bb48983
  (his tests/table.fansteps start under B6940 is his). The rule's words are his; I took them from his files
  and wrote the code myself: a fault in the RULE would be in both. Nothing is called MET; nothing is named,
  offered or laid.

### 38.5 What the print of 38.2 holds about the 11.4 mm (no run; sums on j.0743e0b4.s1987.Donnie.txt and a read of files)
- By the print (MEASURED in the start of 38.2; the sums are mine), Donnie's right wrist and his lowest pad point
  by the whole steps of his "top up" on the joined line (flat: from the table's middle; up: over the felt's top,
  740.0 mm):
    tick    drawn step   wrist flat   wrist up   lowest pad up   pad points counted under
    38,868  0            613.4        +67.0      +13.6 (pinky)   0
    38,872  1            626.2        +48.3      -11.4 (pinky)   44
    38,876  2            651.8        +11.0      -62.1 (pinky)   0
    38,880  3            677.6        -26.3      -112.8 (pinky)  0
    38,884  4            703.5        -63.5      -162.6 (pinky)  0
    38,888  5            729.4        -100.7     -211.3 (ring)   0
  So his hand goes out and DOWN past the table's rim from step 1 on: 211.3 mm under the felt's top by step 5.
  The 11.4 mm of step 1 is the one step of that way on which pad points are both under the felt's top and
  nearer the middle than 529 mm.
- BY FILE (0743e0b4): the count's ring is TABLE.feltRadius + TABLE.railRise = 0.517 + 0.012 = 0.529 m (my
  probe, and tests/men.reach.helpers.ts line 218). The table's outer radius is 0.600 m (config/showcase.json
  line 623, tableDiameterM 1.2). A pad point under the felt's top between 529 and 600 mm from the middle is
  inside the table's outer edge and is NOT counted by that ring.
- BY FILE: the men's own row (tests/men.reach.test.ts line 118, "pads under the felt while the hand has a
  stack") counts only where the hand has a stack (helpers line 334 is under `if (held)`). These 4 ticks are
  before any touch (his call begins 38,892; the touch is 38,928 on 37c5b713). So my count is WIDER than his
  row: the 11.4 mm is not, by the files, a red of his row. NOT READ by a run of his row.
- What this does NOT say: where the 44 points are flat (over the felt, under 517 mm, or in the rail's band,
  517 to 529 mm); whether on steps 2 to 5 pad points or the hand's other parts are between 529 and 600 mm
  under the top, that is inside the table's body; whether the drawn table has a solid there; why the clip
  goes that way (no cause named). The same of Vince's top up: NOT READ.
- A read that would say it (NOT STARTED; it needs the lead's word): the probe of 37.3 with one line more a
  tick: of the pad points under the felt's top, the count and the least flat distance, and the count inside
  600 mm; Donnie's span on 0743e0b4, one start, about 57 s.

### 38.6 The same sums on the two prints side by side (no run): j (0743e0b4) and h (37c5b713), Donnie, seed 1987
- His "top up", steps 0 to 5 (ticks 38,868 to 38,891): the two prints are ONE on the wrist's flat distance, the
  wrist's height, the lowest pad and the count (the table of 38.5 holds for both).
- His "call" (begun 38,892, cut on both), by the whole steps; wrist flat mm, wrist over the felt's top mm, the
  lowest pad point over the felt's top mm, pad points counted under inside the 529 mm ring:
    tick    step   0743e0b4                        37c5b713
    38,892  0      729.4  -48.9  -158.8  0         729.4  -48.9  -158.8  0
    38,896  1      729.4   +2.8  -106.2  0         729.4   +2.8  -106.2  0
    38,900  2      729.4  +54.5   -53.3  0         729.4  +54.5   -53.3  0
    38,904  3      723.4  +99.8    -6.6  0         722.7 +100.0    -6.2  0
    38,908  4      674.1 +117.5   +13.0  0         672.3  +99.6    -4.4  0
    38,912  5      625.1 +115.3   +13.0  0         622.3  +99.3    -2.5  3
    38,916  6      576.7 +100.8    +1.0  0         572.8  +98.9    -0.3  3
    38,920  7      529.0  +97.8    +1.0  0         524.0  +98.6    +2.3  0
    38,924  8      482.1  +94.8    +1.0  0         475.9  +98.2    +4.7  0
    38,928  9      436.3  +91.6    +1.0  0         428.8  +97.9    +7.3  0
    38,932  10     435.9  +90.9    +1.0  0         439.1  +96.7    +6.7  0
- Read off it, nothing more: on both trees his hand comes back UP from 158.8 mm under the felt's top at the
  call's step 0 to over it by step 3 or 4, with the wrist 723 to 729 mm from the middle (outside the table's
  600 mm) on steps 0 to 3. On the joined line the lowest pad is 13.0 mm over on steps 4 and 5 and 1.0 mm over
  from step 6 on; on 37c5b713 it is 4.4, 2.5 and 0.3 mm UNDER on steps 4, 5 and 6 (on step 4 with 0 points
  inside the 529 mm ring, so outside it) and over from step 7 on; his touch is step 9 there (38,928), 7.3 mm
  over. By the files his row counts from the touch on.
- NOT READ: where flat the pad points under the top are on any of these steps (see the read asked in 38.5).

## 39. B6950 (4:46 AM, Dec 12)
- Guard: my paper stands at e44aff4b (38.6, pushed 4:39 AM, after my 4:38 AM mail); B6950 names 6eec0ce0, the
  tip of that mail. 38.6 is the "same sums on the 37c5b713 print" of B6950 (3), done before the ruling came.
### 39.1 (1): the pad read with the flat line, Donnie's span on the joined line 0743e0b4, FORECAST pushed before the start
- The probe: zz_padread of 37.3 with ONE line a tick more, "ZZU" (kit/notes/b6759/zz_padflat.test.ts.txt,
  sha256 e254e9d0fc18c1c75d9c3d62284c357204a4d548e32bfafdacfb3269ef24d100): of the pad points under the felt's top (740.0 mm): the count; the least and the most flat
  distance from the table's middle; the count inside the felt (517 mm), inside the count's ring (529 mm) and
  inside the table's outer edge (TABLE.radius, 600 mm); the deepest of all and of those inside the edge; the
  fingers of those inside the edge. Runner kit/notes/b6759/m.sh.txt (j.sh with the probe's name changed).
  Untracked in tests/ for the start, taken out after. No line of src, no test of record.
- ONE start on 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5, seed 1987, Donnie, ticks 38,860 to 38,980: forecast
  exit 0, 1 passed, 57 s, bound 71 s (9 in 10). Root 0 MB.
- Forecast of the reading (each a replay of the 4:26 AM start by another line; 9 in 10 each):
  (a) on ticks 38,872 to 38,875 the count inside 529 mm is 44 and the deepest of those 11.4 mm;
  (b) on every other tick of the span the count inside 529 mm is 0;
  (c) on ticks 38,876 to 38,903 (his top up's steps 2 to 5 and his call's steps 0 to 2) the count under the
      felt's top is over 0 with the deepest 53.3 to 211.3 mm by the whole steps.
- NOT forecast (I lean, and say what is read): on the 4 ticks of step 1 the least flat distance lies between
  500 and 529 mm (6 in 10) and more than 44 points are under the top (6 in 10); on step 2 (38,876 to 38,879)
  one or more pad points under the top are inside 600 mm (6 in 10); on steps 3 to 5 the same (5 in 10).
- If (a), (b) or (c) reads otherwise: said first with its number; the line stops; I mail. A start that ends
  by its bound alone goes once more at 106 s and I say so. Nothing is called MET.

### 39.2 (1): the reading, MEASURED on the joined line 0743e0b4 (print kit/notes/b6759/m.0743e0b4.s1987.Donnie.txt)
- Start 4:47:04 AM, exit 0, 1 passed of 1, 55.4 s against 57 forecast and the bound 71; ended by itself; the
  1.5 times bound not used. Commit 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5, changes the one untracked probe,
  status 0 after. Root 1,856 MB before and after. 121 "ZZU" lines, one a tick.
- (a) HOLDS: on ticks 38,872 to 38,875 the count inside 529 mm is 44, the deepest 11.4 mm.
- (b) HOLDS: on the other 117 ticks of the span the count inside 529 mm is 0.
- (c) HOLDS: pad points under the felt's top on 36 ticks, 38,872 to 38,907; by the whole steps from 38,876 to
  38,900 the deepest is 62.1, 112.8, 162.6, 211.3, 158.8, 106.2, 53.3 mm.
- NOT forecast, read. Pad points under the felt's top by the whole steps (each value stands 4 ticks), flat
  distance from the table's middle in mm:
    tick    his step      under    least   most    in 517  in 529  in 600  deepest  deepest in 600
    38,872  top up 1      76/242   515.6   536.7   2       44      76      11.4     11.4
    38,876  top up 2      242/242  546.2   650.7   0       0       192     62.1     62.1
    38,880  top up 3      242/242  579.3   679.2   0       0       127     112.8    112.8
    38,884  top up 4      242/242  611.7   709.2   0       0       0       162.6    none
    38,888  top up 5      242/242  646.2   740.2   0       0       0       211.3    none
    38,892  call 0        242/242  642.7   735.2   0       0       0       158.8    none
    38,896  call 1        242/242  638.2   731.2   0       0       0       106.2    none
    38,900  call 2        234/242  633.4   726.0   0       0       0       53.3     none
    38,904  call 3        41/242   626.3   653.8   0       0       0       6.6      none
  So: INSIDE THE TABLE'S OUTER EDGE (600 mm) AND UNDER THE FELT'S TOP on 12 ticks, 38,872 to 38,883: 76, 192
  and 127 of his 242 pad points, 11.4, 62.1 and 112.8 mm under at the deepest (fingers middle, pinky, ring;
  the index too on step 2). The count's 529 mm ring sees the first 4 of those ticks and 44 of the points. On
  the way back up (his call's steps 0 to 3) no pad point under the top is inside 600 mm: the least is 626.3 mm.
  My leanings: the least flat distance of step 1 is 515.6 (I leaned 500 to 529: so); more than 44 under on
  step 1 (76: so); step 2 inside 600 (192: so); steps 3 to 5 inside 600 (step 3 so, 127; steps 4 and 5 not, 0).
- Second road: the count inside 529 of the 121 "ZZU" lines against the count of the 4:26 AM print's "ZZP"
  lines, tick by tick: 0 of 121 differ. The other lines of the two prints (2,901) are one but for the two
  lines of seconds.
- What this does NOT say: only the PADS are read (the last joint of each finger, 242 points): the palm, the
  other joints and the wrist are not; whether the table as DRAWN has a solid there (39.3, by file); Vince's
  top up; any other night or top up of Donnie's; 37c5b713 (the same ticks are one in the two prints up to
  38,903 by 38.6, so I lean the same; NOT READ). By the files none of these 12 ticks is in the men's row
  (no stack in the hand). Nothing is called MET.

### 39.3 (2): two more casts on the second table's trial (a) 3bb48983, RULE IN WORDS and FORECAST, pushed before the first start
- The probe in its second form (kit/notes/b6759/zz_castjoint.2.test.ts.txt, sha256
  b4b7490a15d2af3508a857f518511aa90bfdd5e205d15d3f906ae5fdcdb454bf; 31 lines differ from the first form): the
  man by ZZ_MAN (Vince's fifth finger is "little"), and THE SECOND RULE of fault 1 added. Runner k.2.sh.txt.
- The second rule in words, as I take it from his reader b6893.rule2.py.txt and his probe: for a part on a
  tick, of the near cards (middle within 300 mm of his left hold) on which the part's JOINT (its bone's place)
  has its foot inside the outline, the one whose middle plane the joint is nearest. A line by the rule: the
  joint is more than 0.5 mm to one side of that plane and one or more of the part's skin points (foot inside)
  stand past the card's solid on the other side. Counted over all 21 ticks, in his hand and on the way alike.
- His numbers (STATED by him; b6929.1.parts.out.txt, b6929.1.rule2.out.txt and his two prints of Vince):
  Vince's ways up S 5,009 and down S 6,458 (card.12); joints through a card 0 and 0; the palm on the way 16
  down (41.415 mm at the deepest) and 10 up (41.495 mm), in his hand 7 and 4 (41.425 mm); any part 23 and 14;
  ticks in hand 7 and 4; largest step of a card of his 41.313 mm (6,459, card.17) and 41.275 mm (5,019,
  card.17); second rule Vince 8 down, 5 up; Donnie 17 down, 6 up.
- START A, Vince: ZZ_SEED=2 ZZ_MAN=Vince on 3bb48983e99a15f6be28fe35f3eae66bbf65a757, the one untracked
  probe; forecast exit 0, 1 passed, 22 s, bound 27 s (8 in 10). Forecast of the reading:
  (a) ways up S 5,009 (card.12, 0.000 to 0.111), down S 6,458 (card.12, 1.000 to 0.889) (9 in 10);
  (b) joints through a card: on the way 0 down, 0 up; in his hand 0 and 0 (8 in 10);
  (c) the palm on the way 16 down, deepest 41.415; 10 up, deepest 41.495; in his hand 7 and 4, deepest 41.425
      (7 in 10);
  (d) any part 23 down, 14 up; ticks in hand 7 down, 4 up (7 in 10);
  (e) largest step of a card of his 41.313 mm at 6,459 card.17 down, 41.275 mm at 5,019 card.17 up; 0 over
      60 mm (7 in 10);
  (f) lines by the second rule 8 down, 5 up (7 in 10: the rule's code is new in my probe).
- START B, Donnie, after A and only if A reads as forecast: ZZ_SEED=2 ZZ_MAN=Donnie on the same commit;
  forecast exit 0, 1 passed, 20 s, bound 25 s (9 in 10). Forecast of the reading:
  (g) lines by the second rule 17 down, 6 up (7 in 10);
  (h) every sum of 38.4 again: 4 and 0; 0 and 0; 59.720 and 58.593 mm; 47 and 18 (9 in 10).
- CAST is said of a line only where my number is his. A line that reads otherwise is said first with both
  numbers; the line of work stops and I mail. A start that ends by its bound alone goes once more at 1.5 times
  the bound (40 s, 37 s) and I say so. An error of mine in the probe is said as that. Root 0 MB. Nothing is
  called MET; nothing is named, offered or laid.

### 39.4 (2): the two casts READ (MEASURED, my probe's second form; on 3bb48983, one untracked probe, forecast 213a0b86 pushed first)
- START A, Vince: 4:51:37 AM, exit 0, 1 passed, 20.0 s (forecast 22, bound 27; the 1.5 times bound not
  used). Print kit/notes/b6759/k2.3bb48983.s2.Vince.txt.
  (a) HELD: ways up S 5,009 (card.12, 0.000 to 0.111), down S 6,458 (card.12, 1.000 to 0.889).
  (b) HELD: joints through a card 0 down, 0 up on the way; 0 and 0 in his hand.
  (c) HELD: the palm on the way 16 down (41.415 mm at the deepest), 10 up (41.495 mm); in his hand 7 and 4
      (41.425 mm).
  (d) HELD: any part 23 down, 14 up; ticks in hand 7 down, 4 up.
  (e) HELD in the number, NOT in the tick I wrote: 41.313 mm down and 41.275 mm up, 0 over 60 mm. My probe
      names tick 6,458 and 5,017; my forecast wrote 6,459 and 5,019. The same step stands on ticks 6,458 and
      6,459 (down) and on 5,017, 5,018 and 5,019 (up) in his print and in mine; my forecast took the last of a
      tie from a sort and wrote it as the one tick. The error is my forecast's wording.
  (f) HELD: lines by the second rule 8 down, 5 up.
- START B, Donnie: 4:52:30 AM, exit 0, 1 passed, 18.3 s (forecast 20, bound 25; the 1.5 times bound not
  used). Print kit/notes/b6759/k2.3bb48983.s2.Donnie.txt.
  (g) HELD: lines by the second rule 17 down, 6 up.
  (h) HELD: 4 and 0; 0 and 0; 59.720 and 58.593 mm; 47 and 18; in his hand 43 and 18.
- SECOND ROAD: awk over the ZZJ, ZZR, ZZT and ZZC lines of each print gives the same counts as the probe's
  own ZZS sums (Vince 0, 0, 16, 7, 23, 8, 7 down and 0, 0, 10, 4, 14, 5, 4 up; Donnie 4, 8, 0, 35, 47, 17
  down and 0, 3, 0, 15, 18, 6 up). Vince's 105 card lines a way (tick, card, share, step) against his two
  prints' ZZP C lines: 0 differ, down and up. The second rule's 36 lines of both men (tick, part, card, the
  joint's distance from the plane to 0.001 mm) against the 36 lines of his b6929.1.rule2.out.txt: 0 differ.
  Donnie's ZZC, ZZJ and ZZT lines of this start against the 4:33 AM print: 0 differ.
- CAST, on 3bb48983 seed 2: Vince's two first ways (the ticks, 0 joints through a card, the palm's 16, 10, 7
  and 4, the 41.313 and 41.275 mm); the second rule's 17 and 6 (Donnie) and 8 and 5 (Vince).
- What the second rule's lines are, by the prints: Donnie's 17 down are index1 at card.40 and the palm at
  card.31 on each of the 7 ticks in his hand (14), then middle1 at card.8 on 5,964 and ring1 and ring2 at
  card.8 on 5,965; his 6 up are index1 and the palm on the 3 ticks in his hand. Vince's 13 are all the palm:
  at card.25 on the 11 ticks in his hand, at card.12 on 6,458 and 5,018. So by the second rule 3 of Donnie's
  lines and 2 of Vince's are on the way; the others are in his hand.
- This calls no bar MET. Nothing is named, offered or laid. The pairs in his hand stay found, not mended.
- NOT DONE: Sal by my tool; seeds 1 and 3 by my tool; the rims; the turn; any test of record on the trial.

### 39.5 (3): BY FILE, no start. The built table between 529 and 600 mm, the clip's lines, and the 37c5b713 print
Tools and prints in kit/notes/b6759/: b6950.glbread.py.txt, b6950.section.py.txt (prints b6950.section.rough.txt,
b6950.section.film.txt), b6950.fk.py.txt (print b6950.fk.out.txt), b6950.wristin.py.txt (print
b6950.wristin.out.txt). All python over files of 0743e0b4 and over my own prints; no game run, no start.

(i) THE TABLE AS DRAWN.
- Where there is no browser (every test, my probes too) the table is plain shapes: src/scenes/table/draw.ts
  lines 1197 to 1199 on 0743e0b4, a drum of radius TABLE.radius (0.600 m) from the floor to the felt's top;
  lines 1211 to 1215, the rail's wall and top ring from 517 to 600 mm at the felt's top plus 12 mm. By that
  shape every point under the felt's top and inside 600 mm is inside the drum.
- In a browser the table is the built file public/models/table/table.{rough,film}.glb (draw.ts lines 1012 to
  1020, 1185 to 1186; laid at the world's own place, no turn or shift). Read by python (rough sha256 44ed2d23...,
  film c0df122f...; 8 meshes each). Its parts about the middle line: table.felt r 0 to 520.0, y 738.8 to 740.0;
  table.rail r 516.0 to 600.0, y 700.0 to 752.0; table.table r 1.0 to 593.0, y 0 to 732.0 (a top on a
  middle post: under 616 mm its outer skin is at r 104 to 158 mm); table.rail.tape on the far side (x -593 to
  -338), not at Donnie's hand.
- It is NOT a drum to the floor. Its outer skin by height, the same all round to 0.9 mm (rough; film within
  0.6 mm): y 620 and 640: r 546 to 548; y 660 and 680: r 587; y 690: r 593; y 699: r 590; and the rail over
  it, y 701: r 578 to 579; y 710: r 592 to 593; y 720 to 733: r 598 to 600; y 740: r 593 to 596; y 750:
  r 572 to 578.
- On a plumb line at the angle of his hand (hand_R 606.7, -155.1 at tick 38,872; -14.3 degrees), the heights
  of the skins met going down (rough; film within 1.9 mm):
    r 517: 740.4, 738.9, 727.8, 616.0      r 529: 749.0, 721.1, 616.0        r 545: 751.6, 712.1, 619.0
    r 565: 751.5, 702.6, 648.0              r 585: 747.7, 704.5, 700.5, 655.2  r 590: 743.4, 708.0, 697.6, 686.1
    r 594: 740.0, 712.9                     r 597: 736.1, 717.5                r 599.5: none (film 733.1, 724.1)
    r 602: none.
- So YES: between 529 and 600 mm the built table has skins under the felt's top: the rail's top over it
  (743.4 to 751.6 mm from r 529 to 590, 11.6 mm over the felt at the most), and under that the table's own
  top and under side down to 616.0 mm at r 529, 648.0 at r 565, 655.2 at r 585, 686.1 at r 590; from 594 to
  597 the rail alone, down to 712.9 and 717.5; none at 602.
- What I do not say: the meshes are not closed (edges on one triangle only: rail 128, table 208, felt 64 in
  rough), so "inside the solid" is said only as "between the topmost and the lowest skin on the plumb line".
  Between the rail's under side and the table's own top there is a gap of 4.0 mm at r 585 and 10.4 mm at
  r 590 on that line.
- His pad points against it, BY SUM from the 4:47 AM print (per-tick sums; the points one by one are NOT in
  the print): tick 38,872 (step 1): 76 points under 740, flat 515.6 to 536.7, 11.4 mm under at the most; the
  skins there run from 742.9 or more (r 520 and out, all round) down to 616.0; the 32 points past 529 mm are
  so between the topmost and lowest skin; of the other 44 I cannot say how many are past 520. Ticks 38,876 and
  38,880 (steps 2, 3): 192 and 127 points inside 600, flat from 546.2 and 579.3, to 62.1 and 112.8 mm under
  (677.9 and 627.2 mm); the lowest skin there is at 619.0 (r 545) to 686.1 (r 590), so some of them may be
  under the table's under side or in the gap; the count between the skins is NOT READ.
- NOT READ: the pads against the rail's top (up to 752.0 mm): my count is of points under the felt's top
  740.0 only, and the rail stands up to 12 mm over that from 517 to 600 mm.

(ii) THE CLIP'S LINES.
- The clip is src/scenes/donnie/built/arms.json, "donnie.action.top-up-his-money.1", lines 1201 to 1221 (21
  steps, a line a step; 44 numbers a line, 4 a bone of the chain). The wrist reckoned from that file alone
  (the chain's places, each step's turns) and laid on the print's drawn hand_R of steps 0 to 5 by one turn
  about the plumb line and one shift (-90.20 degrees, root at 854.5, -4.8, -0.6 mm): the worst of the six is
  0.38 mm. So on ticks 38,868 to 38,891 the wrist is drawn as the file poses it.
- The wrist by step (flat from the middle line mm / over the felt's top mm):
    0: 613.3 / +67.2    1: 626.1 / +48.5    2: 651.8 / +11.1    3: 677.6 / -26.3    4: 703.5 / -63.7
    5: 729.4 / -101.1   6: 742.4 / -119.8   7: 717.3 / -108.9   8: 667.2 / -87.0    9: 617.5 / -65.1
   10: 568.1 / -43.3   11: 519.3 / -21.4   12: 471.1 / +0.4    13: 441.1 / +32.3   14: 435.7 / +51.8
   15: 437.1 / +45.3   16: 462.6 / +43.4   17: 505.0 / +50.2   18: 548.0 / +57.0   19: 591.4 / +63.8
   20: 613.3 / +67.2
- The lines that take his hand down past the rim: 1202 to 1207 (steps 1 to 6): the wrist goes out and down
  23.0, 46.0, 46.0, 46.0, 46.0 and 23.0 mm a step, 187 mm down in all, outside the 600 mm edge the whole
  way (613 to 742 mm). The bones that do it, by the angle of each one's own turn from step 0 to step 6:
  forearm_R 29.4 degrees (numbers 41 to 44 of a line), upper_arm_R 18.6 (37 to 40), shoulder_R 4.4 (33 to
  36), spine_2 and chest 3.0, spine_1 2.6. His pads hang inward of the wrist, which is how they are inside
  600 mm (and 529 mm on step 1) while the wrist is outside.
- FOUND BY SUM, not as drawn: the clip's way back, lines 1209 to 1213 (steps 8 to 12), brings the wrist in
  under the felt's top: step 10 at flat 568.1 mm, 43.3 mm under (696.7 mm; the skins on its plumb line 751.4,
  702.3, 649.0: BETWEEN the topmost and the lowest); step 11 at flat 519.3 mm, 21.4 mm under (718.6 mm;
  skins 742.5, 738.8, 726.6, 616.0: BETWEEN). Rough and film alike. On seed 1987 his top up is left at step 5
  or 6 for the call, so these two steps are not drawn there; a night on which his top up is played to its end
  is NOT READ.
- By the file src/scenes/men/reach.ts lines 797 to 808 and 817 to 820 the men's reach already knows this
  place by name ("Donnie's pocket", "under the rail's top") for the push that comes after a top up, and lifts
  that push's way over the edge. No line there or in the print lifts the top up's own steps: the print's hand_R
  is the file's within 0.38 mm.
- No cause is named beyond that. The clip is made from the body's file by src/scenes/men/clipsteps.tool.ts;
  not mine. Nothing is mended.

(iii) THE SAME SUMS ON THE 37c5b713 PRINT.
- The 37c5b713 print (3:53 AM, the older probe) has no flat-distance line. What it has, beside the 0743e0b4
  print of 4:47 AM, tick by tick: the wrist's line (action, clip, step, hand_R) and the pad line (lowest pad,
  count under the felt inside the rail, deepest). Both are the same on the first 49 of 121 ticks, 38,855 to
  38,903; the first tick that differs is 38,904.
- So BY SUM the flat sums of 39.2 stand on 37c5b713 for ticks 38,872 to 38,883 (the same wrist, the same pad
  numbers, the same clip steps). The flat distances themselves are NOT READ on 37c5b713; a start of 57 s
  would read them.

OFFERED, not begun (each needs the lead's word): (p) one start of the pad probe with a line a tick more, each
pad point under 752 mm and inside 602 mm (its place), about 57 s on 0743e0b4, then by python the count between
the built table's skins; (q) the same start on a night where Donnie's top up plays to its end, if I can name
one by file.

- Set right in 39.5 (i): the lines of draw.ts where the built file is laid are 1185 to 1186; I first wrote 1188 to 1189 from a count by eye.

### 39.6 BY FILE: can a night be named where Donnie's top up plays to its end? (no start)
- src/game/game.ts lines 1201 to 1209 on 0743e0b4: a man tops up only inside `pay`, in a loop before the
  payment that needed it; "man_tops_up" is sent, then that payment, on the same step of the game. It is the
  one place in src/game that sends it.
- src/scenes/sal/puppet/system.ts lines 734 to 739: two orders of the game on one step are done one after the
  other and the run is squeezed, each by its share, to the seconds of the last
  (src/scenes/sal/puppet/actions.ts, `runMostSeconds`). "top up" and "ante", "call", "push a bet" have the
  same seconds (actions.ts lines 380, 381, 386: low(P.manMove) * 0.9), "raise" 0.95; so the top up's share in
  a run of two is one half, or 0.95 / 1.85 before a raise.
- The print holds that: his top up runs 24 ticks, 38,868 to 38,891, clip steps 0 to 5 (4 ticks a step:
  tickHz 60, puppetStepHz 15, config/showcase.json lines 640 and 642), and the call cuts it at 38,892.
- So BY SUM: at its own length, twice that, the top up would be 48 ticks, steps 0 to 11 of the clip's 21; in
  a run with its payment it is steps 0 to 5 or 6. By the files it is never ordered alone. I can name no night
  by file on which steps 10 and 11 are drawn, and by these lines there is none while the payment follows on
  the same step. Not proven by a run: a run of three or more, or an order that waits in his queue, is NOT READ.
- So the wrist between the built table's skins on steps 10 and 11 (39.5 (ii)) stands as a thing of the clip's
  file, found by sum, with no drawn case named. What IS drawn is steps 1 to 5: the hand down past the rim.
- NOT DONE: Vince's top-up clip by the same sum (src/scenes/vince/built/arms.json, 26 steps, its chain begins
  at the hips; to lay his wrist in the world I need his seat's place and turn, which I hold in no print);
  Sal has no arms.json (his puppet is made of keys, not of a body's clip).

### 40.1 (B6961 (1)): one start of the pad probe with each near pad point printed, FORECAST pushed before the start
- Probe kit/notes/b6759/zz_padpts.test.ts.txt (sha256 1d5019d3573086c863a86333eefa11eabb88014495f7909e434c2fdbe5ef0616): zz_padflat with one line
  "ZZV" a tick more: each pad point under 752 mm and inside 602 mm, by finger, its place. 3 lines differ from
  zz_padflat. Runner n.sh.txt. On 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5, seed 1987, Donnie, ticks 38,860
  to 38,980, the one untracked probe; one process; root read before and after.
- FORECAST: exit 0, 1 passed, 57 s, bound 71 s (9 in 10).
  (a) the ZZU lines are those of the 4:47 AM print: 0 of 121 ticks differ (9 in 10);
  (b) of the ZZV points, those under 740.0 mm and inside 600.0 mm number 76, 192 and 127 on the ticks of steps
      1, 2 and 3 (38,872, 38,876, 38,880), as the ZZU line (9 in 10);
  (c) then by python (the plumb line of b6950.section.py through each point, table.rough.glb and
      table.film.glb), points BETWEEN the topmost and the lowest skin: step 1, 70 to 76 of the 76; step 2, 150
      to 192 of the 192; step 3, 40 to 127 of the 127 (6 in 10; I do not know the points one by one);
  (d) points under the table's top by the plain shapes' rule (740.0 inside 517 mm, 752.0 from 517 to 600 mm,
      the men's `topUnder`): more than 76 on step 1 (7 in 10); on some tick outside 38,872 to 38,883 one or
      more (5 in 10: the hand crosses the rail on the call's way);
  (e) root's free MB the same before and after within 5 MB (9 in 10).
- A start that ends by its bound alone goes once more at 1.5 times the bound (107 s) and I say so. A line that
  reads otherwise than forecast is said first with both numbers. Nothing is called MET; nothing is mended,
  named, offered or laid.

### 40.2 (B6961 (1)) READ: each near pad point against the built table's skins
- The start (MEASURED): 5:13:12 AM on 0743e0b4, the one untracked probe, exit 0, 1 passed, 55.5 s (forecast
  57, bound 71; the 1.5 times bound not used). Root 1,855 MB before and 1,855 MB after. Print
  kit/notes/b6759/n.0743e0b4.s1987.Donnie.txt.
- FORECAST LINES THAT FELL, first:
  (c) step 3: I forecast 40 to 127 of the 127 points between the topmost and lowest skin; the reading is 0.
      All 127 are under the lowest skin on their plumb line (65 under the rail's two skins alone, 62 under the table's own under side too; film 57 and 70).
  (d) second half: I forecast (5 in 10) a point under the plain shapes' top on some tick outside 38,872 to
      38,883; there is none on the 109 other ticks.
  HELD: (a) 0 of 121 ZZU lines differ from the 4:47 AM print (of all other lines, 1: the seconds in the end
  line); (b) 76, 192, 127; (c) step 1 76 of 76, step 2 177 of 192 (film 181); (d) first half, 144 on step 1;
  (e) root the same.
- By python over the print's points and the two table files (b6961.padskin.py.txt by heights alone,
  b6961.padskin2.py.txt by part; prints b6961.padskin.out.txt, b6961.padskin2.out.txt). Each step stands 4
  ticks with the same numbers. Rough file first, film in brackets where it differs. Of his 242 pad points:
  STEP 1 (ticks 38,872 to 38,875; line 1202 of the clip): 144 under 752 mm and inside 602 mm. 138 (140) are
    BETWEEN the topmost and the lowest skin: 133 (135) under the rail's top skin and over the table's own top
    skin, that is in the rail, to 20.1 (20.7) mm under the rail's top; 3 under the rail's and the felt's skin;
    2 under the felt's skin by 1.0 (1.1) mm. 6 (4) are over every skin. None is under the table's own top
    skin. The 76 under 740 mm and inside 600 mm are all among the 138.
  STEP 2 (38,876 to 38,879; line 1203): 192, all under 740 mm and inside 600 mm. 177 (181) are BETWEEN: 139
    under the table's own top skin and over its under side, to 73.9 (74.0) mm under the rail's top skin; the
    other 38 (42) in the rail or between the rail's under side and the table's top. 15 (11) are under the
    lowest skin.
  STEP 3 (38,880 to 38,883; line 1204): 134 near, 127 under 740 mm and inside 600 mm. 0 BETWEEN. All 127 are
    under the lowest skin on their line, to 118.3 (118.7) mm under the rail's top skin; 7 have no skin on
    their line.
  No other tick of the 121 has a point between the skins or under the plain shapes' top.
- THE PADS AGAINST THE RAIL'S TOP, by the plain shapes' rule (the men's `topUnder`: 740.0 mm inside 517 mm,
  752.0 mm from 517 to 600 mm): under it 144, 192 and 127 points on steps 1, 2 and 3, to 23.4, 74.1 and
  124.8 mm, on the same 12 ticks 38,872 to 38,883 and on no other. On ticks 38,916 to 38,951 (the call's
  push) 45 to 179 points are under 752 mm and inside 602 mm, all over the topmost skin and none under that
  top: they are over the felt inside 517 mm.
- SECOND ROAD: the points under 740 mm and inside 600 mm counted by awk over the ZZV lines are 76, 192 and 127,
  the probe's own ZZU sums. The count between the skins by heights alone (138, 177, 0; film 140, 181, 0) is
  the count by part (133 + 3 + 2; 192 - 15; 0; film 135 + 3 + 2; 192 - 11; 0).
- What I do not say: the meshes are not closed, so "between" is by the skins on a plumb line, as in 39.5.
  This calls no bar MET. Nothing is mended, named, offered or laid.

### 40.3 (B6961 (4)) FOR THE LEAD TO PASS ON: the clip's steps, six lines
1. The clip: src/scenes/donnie/built/arms.json, "donnie.action.top-up-his-money.1", lines 1201 to 1221, a line a step (step k on line 1201 + k), made by src/scenes/men/clipsteps.tool.ts from the body's file. The table as built (public/models/table/table.rough.glb, table.film.glb): felt's top 740.0 mm; rail 516 to 600 mm out, to 752.0 mm high; the table's own body to 593 mm out, its under side 616.0 to 686.1 mm high.
2. Steps 1 to 6 (lines 1202 to 1207) take the wrist out and down from 613.3 mm out and 67.2 mm over the felt's top to 742.4 mm out and 119.8 mm under it, outside 600 mm the whole way; forearm_R turns 29.4 degrees (numbers 41 to 44 of a line), upper_arm_R 18.6 (37 to 40). Drawn as the file poses it (0.38 mm at the worst of steps 0 to 5; seed 1987 on 0743e0b4, ticks 38,868 to 38,891).
3. The pads hang inward of the wrist. As drawn, of 242 pad points: step 1 (line 1202) 138 between the built skins, all in the rail, to 20.1 mm under its top; step 2 (line 1203) 177 between, 139 of them under the table's own top skin, to 73.9 mm under the rail's top; step 3 (line 1204) none between, 127 under the lowest skin on their line (65 under the rail's under side alone, 62 under the table's own under side too); steps 4 and 5 (lines 1205, 1206) none inside 600 mm.
4. Steps 6 to 9 (lines 1207 to 1210): the wrist 742.4, 717.3, 667.2 and 617.5 mm out, 119.8 to 65.1 mm under the felt's top, outside 600 mm; the pads there are NOT READ (not drawn on the night read).
5. BY SUM, with no drawn case: steps 10 and 11 (lines 1211, 1212) put the wrist itself between the built skins, 568.1 mm out and 43.3 mm under the felt's top, then 519.3 mm out and 21.4 mm under; step 12 (line 1213) 471.1 mm out, 0.4 mm over; the grab's step 14 (line 1215) 435.7 mm out, 51.8 mm over.
6. Why 10 and 11 are not drawn: his top up is ordered only with the payment that needed it (src/game/game.ts lines 1201 to 1209) and the run is squeezed (src/scenes/sal/puppet/system.ts lines 734 to 739), so it is 24 ticks, steps 0 to 5, before the payment cuts it. Nothing is mended; no cause is named beyond these files.

### 41.1 (B6966 (2)): Vince's top-up clip by the same sum, by python and by file, no start. FORECAST pushed first
- Set right first: at 5:02 AM I wrote that no print of mine holds Vince's seat. That was wrong. Two prints of
  mine hold his drawn wrist through 24 ticks of his top up: /dev/shm/b6759/h.s1987.VinceAnte.out.txt (3:54 AM)
  and h.s1987.VinceCall.out.txt (3:56 AM), both on the men's scratch 37c5b713, seed 1987, ticks 68,305 to
  68,425 and 93,670 to 93,790. I have read of them so far only the count of top-up lines (24 each) and the
  idle wrist's line. They are of 37c5b713, not of 0743e0b4; the sum below is said with that.
- The road: the wrist of each of the 26 steps reckoned from src/scenes/vince/built/arms.json alone
  ("vince.action.top-up-his-money.1", from line 849), laid on the print's drawn hand_R of the drawn steps by
  one turn about the plumb line and one shift; second road for the body's place: src/scenes/vince/built/man.ts
  lines 730 to 732 (root at his seat, turned to the table). Then each step's wrist on the plumb line of the
  built table's skins (table.rough.glb, table.film.glb), as b6950.wristin.py did for Donnie.
- FORECAST:
  (a) the reckoned wrist lies on the drawn hand_R of the drawn steps within 1.0 mm at the worst (8 in 10);
  (b) the drawn steps before the payment cuts the run are 0 to 5, 24 ticks, in both prints (9 in 10);
  (c) the fitted body stands within 10 mm of his seat by the file and within 1 degree of its turn (7 in 10);
  (d) on one or more of the 26 steps the wrist is under the felt's top 740.0 mm (7 in 10);
  (e) on one or more of the 26 steps the wrist is between the topmost and lowest skin of the built table
      (5 in 10); on the drawn steps 0 to 5, none (7 in 10);
  (f) the pad line of the two prints (the older probe: points under the felt's top inside 529 mm) reads 0 on
      every tick of his top up (6 in 10).
- No start. A line that reads otherwise is said first with both numbers. Nothing is called MET; nothing is
  mended, named, offered or laid.

### 41.2 (B6966 (2)): Vince's top-up clip by the same sum. READ. By python and by file, no start
FALLEN FIRST, with both numbers:
- (a) FELL. Forecast: the reckoned wrist on the drawn hand_R within 1.0 mm. Read: 11.11 mm at the worst over
  the two prints together (9.79 mm and 8.77 mm on each alone). With the body laid by the files at his seat the
  drawn hand_R stands off the clip's wrist by 18.3 and 19.8 mm at step 0, 15.0 and 15.5 at step 1, 11.8 and
  11.2 at step 2, 8.5 and 6.8 at step 3, 6.1 and 2.2 at step 4, 5.9 and 1.8 at step 5. So Vince's drawn hand
  on his top up is NOT the clip's file alone on these ticks. No cause is named. (Donnie's lay within 0.38 mm.)
- (c) FELL. Forecast: the fitted body within 10 mm and 1 degree of his seat. Read: fit turned 86.94 deg at
  -851.2 -6.5 -7.2 mm; his seat by the files -859.1 0.0 -1.8 mm, turned 89.88 deg: 11.6 mm and 2.94 deg off.
  The fit is of a hand that is not the clip alone (line (a)), so the fit is set aside and the sums below are
  given by the files' seat, with the fit's beside them.
- (d) FELL. Forecast: on one or more steps the wrist under the felt's top. Read: 0 of 26 steps. The lowest is
  step 21, 60.9 mm OVER the felt's top at 506.1 mm from the middle line (by the fit 54.4 mm over at 505.7).
- (e) first half (5 in 10): read 0 of 26 steps between the built table's skins, rough and film. Second half
  HELD: none on the drawn steps 0 to 5.
- (f) NOT READ, and the forecast's ground was wrong: the two prints hold no pad line on a tick of his top up.
  That older probe wrote a pad line only for a stack in his hand; the first are at ticks 68,345 and 93,712,
  after the top up's last ticks 68,335 and 93,703.
- (b) HELD: in both prints the clip is drawn on 24 ticks (68,312 to 68,335; 93,680 to 93,703), steps 0 to 5,
  4 ticks a step, the hand_R the same on the 4 ticks of a step; then "ante.2 cut" and "call.2 cut" take him.
WHAT STANDS, each BY SUM unless said (seat by the files; clip lines 850 to 875 of vince/built/arms.json, step
k on line 850 + k):
- The right wrist, flat from the middle line / over the felt's top, mm: step 0: 663.9 / +76.7; 1: 670.0 /
  +90.0; 2: 679.1 / +103.3; 3: 690.9 / +116.7; 4: 705.3 / +130.0; 5: 722.2 / +143.3; 6 to 9: 731.5 / +150.0;
  10: 689.9 / +136.7; 11: 649.1 / +123.3; 12: 609.4 / +110.0; 13: 567.4 / +96.7; 14: 525.6 / +83.5;
  15: 487.2 / +71.7; 16 to 19: 483.8 / +73.9; 20: 482.8 / +66.6; 21: 506.1 / +60.9; 22: 549.8 / +63.5;
  23: 594.2 / +66.1; 24: 639.2 / +68.7; 25: 661.9 / +70.0.
- His clip takes the wrist UP and out on steps 0 to 9 (Donnie's takes it down 187.0 mm on steps 0 to 6), and
  it is inside the 600 mm edge only on steps 13 to 23, 60.9 mm or more over the felt's top. On no step is
  the wrist under the topmost skin on its plumb line: by the fit's places that skin is 739.2 to 752.8 mm on
  steps 13 to 23 and the wrist 794.4 mm or more; on the other steps no skin is on its plumb line.
- The left wrist does not move in the clip (0.1 mm): 579.4 mm out by the fit, 113.6 mm over the felt's top.
- The bones' own turns from step 0 to step 21: forearm_R 64.3 deg, upper_arm_R 40.6, forearm_L 6.1,
  upper_arm_L 2.2, spine_1 and spine_2 1.1, chest 0.9, hips 0.6, the shoulders 0.0.
- Drawn (the prints, 37c5b713, seed 1987): steps 0 to 5 only, said by its lines: hand_R -632.4 807.2 180.0 at step 0 to -722.5 879.9 -45.3 at step 5 (ante), -635.9 807.9 184.4
  to -721.1 881.5 -40.7 (call): 67.2 to 141.5 mm over the felt's top and outside the 600 mm edge on all six.
- NOT READ: his pad points on any step (the file of the arms holds no finger; his hand hangs under a wrist
  that is 60.9 to 150.0 mm over the felt); the same on 0743e0b4 (both prints are of 37c5b713); steps 6 to 25
  as drawn (not drawn on the nights read).
- Second road: the body's place two ways (the fit to the drawn wrist; the files' seat and turn, man.ts 730 to
  732 with picture.ts 20 to 31 and layout.ts 23 to 27). They differ by 11.6 mm and 2.94 deg and both read 0
  steps under the felt's top and 0 between skins; the lowest wrist differs by 6.5 mm between them.
- Tools and prints: kit/notes/b6759/b6966.{fk2,seat2,bodyroot}.py.txt, b6966.fk2.vince.out.txt,
  b6966.seat2.out.txt, h.37c5b713.s1987.Vince{Ante,Call}.topup.txt (the lines read, cut from the 3:54 and
  3:56 AM prints).

### 41.3 (B6966 (3)): six lines for the lead to pass on. Paper only; no test of record is changed by me
1. THE ROW'S WORDS: "On every tick of a whole night, rough and film, with or without a stack in his hand, no
   pad point of a man's right hand stands inside the table's 600 mm edge and under the top there (740.0 mm
   inside 517 mm, 752.0 mm from 517 to 600 mm). The count is 0."
2. THE SAME AGAINST THE BUILT TABLE, a second row or a second count: "... no pad point stands between the
   topmost and the lowest skin of table.rough.glb / table.film.glb on its plumb line. The count is 0."
3. TODAY ON DONNIE'S TOP UP (seed 1987, 0743e0b4, ticks 38,872 to 38,883, MEASURED): row 1 is RED on all 12
   ticks, 144, 192 and 127 of 242 points on steps 1, 2 and 3, 23.4, 74.1 and 124.8 mm under at the deepest.
4. Row 2 is RED on 8 of the 12 ticks: 138 (film 140) and 177 (181) points on steps 1 and 2; it reads 0 on
   step 3, where 127 points are under the lowest skin. Row 2 alone would pass a hand that is wholly under.
5. WHY NO ROW IS RED TODAY, BY FILE: the men's row counts pads under the top only while the hand has a stack
   (tests/men.reach.helpers.ts line 290 and lines 334 to 338, under `if (held)`; the row tests/men.reach.test.ts
   lines 108 to 118), and only inside 529 mm and under 740.0 mm (line 218); Donnie has none on those 12 ticks.
   With the `if (held)` alone off it would read 44 points, 11.4 mm, on the first 4 ticks (MEASURED); row 1 is
   that count with the edge at 600 mm and the rail's top too.
6. WHAT ROW 1 WOULD READ ELSEWHERE IS NOT READ: Vince's pads on his top up (his wrist by sum is 60.9 mm or
   more over the felt on all 26 steps, his drawn steps 0 to 5 outside the edge); any other tick of a night;
   the left hand; Sal; and the seconds the count costs on a whole night.

- Set right (41.1, first line): the words "which I hold in no print" stand in paper 39.5 (commit 6217f572, the
  5:00 AM mail), not in a 5:02 AM paper. The rest of that line stands.

### 42.1 (B6977 (2)): Vince's pad points on his drawn top up, ONE start on 0743e0b4. FORECAST and bound, pushed first
- MY WRONG NUMBER FIRST: my 5:52 AM mail said "about 20 s". That was the seconds of another probe (the cast on
  seed 2). By my own prints this probe plays the night from its first tick: 55.5 s to tick 38,980 of seed
  1987, 95.8 s to tick 68,425 (Vince's ante of seed 1987), 44 s to tick 28,740 of seed 3. No read of Vince's
  top up costs 20 s. The lead's "about 20 s" (B6977 (2)) came from my wrong line; my prints stand (the guard).
- So the one start is the cheapest I hold: seed 3, where Vince's "top up" is since tick 28,624 on 37c5b713 (my
  print d.s3.Vince, 44 s) and on 28,623 in an older print of older code. Span read: ticks 28,600 to 28,700.
  Probe tests/zz_padpts.test.ts (sha256 1d5019d3..., as at 5:13 AM, unchanged), runner n.sh, HEAD 0743e0b4
  detached, the probe the one untracked file, taken out after. Seconds forecast 44; bound 55 (1.25 times).
  / is at 1,849 MB; no start under 1,640.
- The reader kit/notes/b6759/b6977.padrow.py.txt counts by the wording of rows 1 and 2 of paper 41.3. Checked
  by a second road before the start: on my 5:13 AM print of Donnie it gives 144, 192, 127 (row 1) and 138
  (140), 177 (181), 0 (row 2), the numbers of paper 40.2 from the other reader
  (b6977.padrow.n.s1987.Donnie.out.txt).
- FORECAST:
  (a) on 0743e0b4 his "top up" lies inside the span, 24 ticks, drawn steps 0 to 5 of
      vince.action.top-up-his-money.1 (8 in 10; its tick on this code is not in a print of mine);
  (b) ROW 1 reads 0 on every tick of his top up (6 in 10);
  (c) ROW 2 reads 0 on every tick of his top up, rough and film (7 in 10);
  (d) on the ticks of the span outside the top up (idle before, his payment after) ROW 1 reads 0 (5 in 10);
  (e) exit 0 inside the bound; / the same after as before, to 5 MB.
- A limit of the read, said before: the probe lists only points under 752 mm and inside 602 mm, so a point
  from 752.0 to 752.8 mm over the rail (under the rail's tape skin) is in no count.
- A line that reads otherwise is said first with both numbers, and I stop there and mail. Nothing is called
  MET; nothing is mended, named, offered or laid; no test of record is changed.

### 42.2 (B6977 (2)): Vince's pad points on his drawn top up. READ. One start, MEASURED
Start 6:05:13 AM on 0743e0b4 (the probe the one untracked file, taken out after; status 0 lines after), seed 3,
ticks 28,600 to 28,700, exit 0, 44.21 s (forecast 44, bound 55), / 1,854 MB before and after.
FALLEN FIRST, with both numbers:
- (b) FELL. Forecast: ROW 1 reads 0 on every tick of his top up. Read: over 0 on 12 of its 24 ticks:
  6 of 229 points on ticks 28,628 to 28,631 (drawn step 1; 3.7 mm under at the deepest), 77 on 28,632 to
  28,635 (step 2; 15.0 mm), 26 on 28,636 to 28,639 (step 3; 12.3 mm). All are in the rail's ring (517 to 600
  mm from the middle line) under 752.0 mm; under the felt's 740.0 mm there: 0, 16 and 2 points (3.0 and 0.3 mm).
- (c) FELL. Forecast: ROW 2 reads 0. Read: 0 on step 1; 75 (film 75) on step 2, 14.6 (14.8) mm under the
  topmost skin at the deepest, each with one skin of the rail over it and two of the table's under it; 6 (6)
  on step 3, 6.6 (7.4) mm. So 8 of the 24 ticks.
HELD: (a) his "top up" is since tick 28,624, 24 ticks to 28,647, drawn steps 0 to 5 of
vince.action.top-up-his-money.1, 4 ticks a step, then "ante.1 cut" (push-a-bet.2). (d) ROW 1 and ROW 2 read 0
on the 24 idle ticks before and the 53 ticks of his ante after. (e) exit 0 inside the bound, / the same.
MORE, as printed:
- His drawn wrist on those steps: 661.0, 670.9 and 685.9 mm out, 85.4, 99.4 and 114.5 mm OVER the felt's top.
  So the wrist is up and outside the edge while pad points are in the rail. The wrist's sum of 41.2 said
  nothing of the pads and says nothing still.
- Step 1's 6 points are under the plain shapes' 752.0 mm and over the built rail's skin (0 between skins).
- Steps 0, 4 and 5: 0 points listed (none under 752 mm and inside 602 mm).
- On the 12 ticks a stack of his is on a move, stack.Vince.20, his ante, drawn "goes", "alone true", with no
  touch or let-go tick set (the print's ZZD and ZZH lines from tick 28,623; it is at the stand-in point, hidden,
  on 28,623 and 28,624 and lands by 28,647). By the helper's lines 290 to 293 a hand has a stack only between a
  stated touch and let-go of a move of the "hand" kind, so by the files this is no red of the men's row as it
  stands. The men's row was not run. (My first writing of this line, "the print's first held line is after
  28,647", was wrong and is struck here before any mail.)
SECOND ROAD: (1) the probe's own line ZZU gives 16 and 2 points under 740.0 mm inside 600 mm on ticks 28,632
and 28,636, 3.0 and 0.3 mm, equal to the reader's. (2) ROW 2 by the other reader, by part
(b6977.padskin2.v.py.txt): 0; 75 "R|TT", 14.6 (14.8) mm; 6, 6.6 (7.4) mm: equal.
A FAULT OF MY TOOL, said: the reader of 5:13 AM (b6961.padskin2.py.txt) keeps only the table's triangles with
x over 0.3 m, Donnie's side. Run as it was on Vince's print it read no skin at all. It was right for Donnie
and is wrong for any other seat; the copy b6977.padskin2.v.py.txt takes x under -0.3 m. padrow.py takes all.
NOT READ: the same on seed 1987 (his ante 68,312 and his call 93,679 or 93,680); on 37c5b713; steps 6 to 25
(not drawn); the left hand; points from 752.0 to 752.8 mm (not listed by the probe).
Prints: kit/notes/b6759/n.0743e0b4.s3.Vince.txt (whole), b6977.padrow.n.s3.Vince.out.txt,
b6977.padskin2.v.out.txt. Nothing is called MET. Found, not mended; nothing named, offered or laid.

### 42.3 (B6977 (3)): what makes Vince's drawn hand differ from his clip's file on steps 0 to 5. By file and by sum, no start. Six lines
1. FOUND, the greater part: THE GOING-OVER from the pose he was in. src/scenes/men/mix.ts lines 14 and 64 to
   93 (`makePoser` lays on every bone what is left of the gap between the old pose and the new clip's first
   step), called at src/scenes/vince/built/man.ts lines 263 and 275; the shares at src/scenes/men/drawn.ts
   lines 8 to 13 and 540 (1/5, 2/5, 3/5, 4/5 of the new clip on four steps, the fifth step whole).
2. BY SUM (b6977.over.py.txt: the clip's turns with that gap from idle step 0 laid on by those shares, the body
   at his seat by the files): the drawn hand less the sum is 3.3, 3.1, 2.7, 2.5, 2.2, 1.8 mm on steps 0 to 5 of
   his call (it was 19.8 to 1.8 mm less the clip alone) and 6.9, 6.9, 6.7, 6.5, 6.1, 5.9 mm on his ante (18.3
   to 5.9 mm). By the files his idle step 0 and his top-up step 0 stand 23.3 mm apart at the wrist; Donnie's
   0.0 mm, which is why Donnie's lay on his clip within 0.38 mm.
3. FOUND, the height left: THE BREATH. man.ts lines 664 to 671 (`riseOnTop(chest, breathM)`; 0.004 m and 4.4 s,
   src/scenes/vince/character.ts line 19). BY SUM it is -4.0 to -3.5 mm on the ante's six steps and -3.3 to
   -1.8 mm on the call's, equal to the height left over on all 12 within 0.1 mm.
4. With both, the call's drawn hand is the sum within 0.1 mm on each axis on all six steps.
5. NOT FOUND by sum: 4.8 to 5.7 mm flat left on the ante's six steps (and on his idle before it). The code
   turns the chest, which carries both arms, by the look's share at man.ts line 659
   (`yawOnTop(chest, face.shoulders.yaw)`). I point to the line; I did not sum it and name it no cause.
6. NOT READ: whether the reach's arm solve (man.ts lines 678 to 695) or its `drawnOf` (line 274) acts in a
   top up; the same sum on seed 3's top up, where the pads were read; why the pads are in the rail on steps 1
   to 3 (the sum is of the wrist; the file of the arms holds no finger).
Tools: kit/notes/b6759/b6977.over.py.txt, b6977.over.out.txt. Nothing is called MET; no line of theirs changed.

### 43.1 (B6988 (2)): does the reach act in a top up, and where the fingers' pose in a top up comes from. By file and by sum, no start. Six lines
1. THE REACH DOES NOT ACT IN A TOP UP, BY FILE. It keeps a track only for a clip named in PUSH_STEPS
   (src/scenes/men/reach.ts lines 373 and 405 to 411; src/scenes/men/pushsteps.ts lines 10 to 29 name 18 push,
   call and raise clips and no top-up clip). With no track `apply` gives null at reach.ts lines 979 and 980 and
   `drawnOf` gives the step back unchanged at lines 757 and 758. (`pushAfterTopUp`, line 987, acts in the push
   that FOLLOWS a top up, not in the top up.)
2. THE FINGERS' POSE IS THE BODY FILE'S OWN CLIP, BY FILE: src/scenes/vince/built/man.ts lines 197 and 198
   (every bone of the body's file), 137 to 157 and 200 (the clips from the file's animations), 203 to 219
   (`pose`: every bone from rest, then the clip's tracks of that step; the key at lines 159 to 169). In
   public/assets/men/vince-body.rough.glb the clip vince.action.top-up-his-money.1 has tracks for hand_R and
   all 15 finger bones of the right hand.
3. THEN THE GOING-OVER, on the fingers as on every bone: src/scenes/men/mix.ts lines 64 to 93 (only the arm
   bones of AHEAD_BONES, src/scenes/men/drawn.ts lines 43 to 46, are ever left out). By the lines I read nothing
   else in `drawAt` writes a finger of the right hand on a top up: the look turns `head`, `neck` (src/faces/
   body.ts lines 100 to 112) and `chest` (man.ts line 659), the breath lifts `chest` (lines 670, 671), the
   reach gives null (line 1 above), and the props (line 699; src/scenes/vince/puppet/props.ts lines 173, 345,
   360) set the fan's and the glass's own groups, no bone.
4. BY SUM from the body's file alone (b6988.pads.py.txt: the 229 pad points skinned in python, body at his
   seat by the files, the breath laid on), counted by rows 1 and 2, steps 1, 2, 3 of seed 3's top up:
   (A) THE CLIP'S POSE ALONE: row 1 reads 55, 65, 8 points (7.4, 10.9, 9.2 mm under); row 2 reads 22, 65, 1.
   (B) WITH THE GOING-OVER from idle step 0: row 1 reads 15, 77, 31 (8.8, 15.0, 12.3 mm); row 2 reads 5, 75, 6.
   THE PRINT of 6:05 AM (MEASURED): row 1 6, 77, 26 (3.7, 15.0, 12.3 mm); row 2 0, 75, 6. Steps 0, 4, 5: 0 in
   all three. So the clip's file alone already puts pad points in the rail on steps 1 to 3.
5. HOW CLOSE THE SUM (B) IS TO THE PRINT: the lowest pad 742.6, 737.0, 739.7 mm in both; hand_R's height
   equal within 0.1 mm on all six steps; the points listed (under 752 mm, inside 602 mm) 0, 65, 77, 40, 0, 0
   against 0, 65, 77, 38, 0, 0. What differs (15 against 6 on step 1, 31 against 26 on step 3) lies with the
   look's turn of the chest, which is not in this sum (43.2).
6. WHAT THE FILE SHOWS OF THE WAY, BY SUM: at idle step 0 his wrist is 661.9 mm out and his lowest pad 753.3 mm
   high at 489.3 mm out, the hand lying in over the rail; the clip takes the wrist out and up (to 722.2 mm
   out, 143.3 mm over the felt at step 5) and the pads cross the rail's ring on steps 1 to 3 at 741.1 to
   744.6 mm at the lowest, under the ring's 752.0 mm. NOT READ: the film body's file; Donnie's by the same sum.

### 43.2 (B6988 (3)): the look's turn of the chest on his ante. By sum, no start
- The sum (b6988.yaw.py.txt): the clip's turns, the going-over, the breath, and then ONE turn of the chest
  about the plumb line through the chest's joint, the motion `yawOnTop` makes (man.ts lines 221 to 230, called
  at line 659). The turn's size is FITTED to the drawn hand_R step by step; it is not read from the code's
  face reader, which needs a start.
- His ante of seed 1987 (37c5b713): with no turn the drawn hand is 5.6, 5.7, 5.5, 5.3, 4.9, 4.9 mm from the
  sum; with a turn of +1.10, +1.28, +1.49, +1.69, +1.87, +1.99 degrees it is 0.0 to 0.1 mm from it on each of
  the six steps, on all three axes. His idle before it (tick 68,305): 5.6 mm; +1.08 degrees leaves 0.0 mm.
- His call of seed 1987: 0.0 to 0.1 mm with no turn; the fitted turn is -0.02 to +0.02 degrees.
- His ante of seed 3 (0743e0b4, the print of 6:05 AM): 6.4, 7.0, 6.9, 6.5, 4.7, 2.5 mm with no turn; +1.25,
  +1.58, +1.85, +2.09, +1.80, +1.05 degrees leave 0.0 mm on each step. His idle before it (tick 28,600): 5.6
  mm; +1.08 degrees leaves 0.0 mm.
- What this is: one number a step is fitted and three (x, y, z) come out at 0.0 to 0.1 mm, on 12 steps and
  two idle ticks. So the 4.8 to 5.7 mm flat of paper 42.3 line 5 is what a turn of the chest of 1.1 to 2.0
  degrees about the plumb line would make. NOT READ: that the code's look gave those sizes on those ticks
  (`face.shoulders.yaw`); that needs a start, and I ask for none.
- With the going-over, the breath and that turn, the drawn hand of all 18 steps read is the files' sum
  within 0.1 mm.

### 44.1 (B6996 (1)): the pads sum for Donnie's top up, and for Vince on the film body's file. By sum, no start
The tool: b6996.pads2.py.txt, the sum of 43.1 made to take the man and the body's file. Run for Vince's rough file it
gives the lines of b6988.pads.out.txt again, letter for letter (MEASURED, diff).
DONNIE, public/assets/men/donnie-body.rough.glb, his top up before his call of seed 1987, steps 0 to 5 (ticks 38,868
to 38,891), beside my print on 0743e0b4 as rows 1 and 2 read it (listed; row 1 with the deepest; row 2 rough):
- THE PRINT (MEASURED): steps 1, 2, 3: 144, 192, 134 listed; row 1 144 (23.4 mm), 192 (74.1), 127 (124.8); row 2
  138, 177, 0. Steps 0, 4, 5: 0.
- (A) THE CLIP'S POSE ALONE and (B) WITH THE GOING-OVER give the same numbers on every step: his idle step 0 and his
  top up's step 0 are one pose (0.0 mm at the wrist, paper 42.3).
- With the breath's lift set from the print's hand_R (one number a step: -5.0, -5.0, -4.9, -4.8, -4.6, -4.4 mm): 144,
  192, 134 listed; row 1 144 (23.4), 192 (74.1), 127 (124.8); row 2 138, 177, 0; the lowest pad 728.6, 677.9, 627.2 mm
  at 522.6, 555.8, 591.7 mm out, the pinky. All equal to the print.
- With a plain sine for his breath (5 mm, 3 s; not his by the files): row 1 125 (19.8), 192 (69.9), 127 (120.0); row
  2 115, 181, 2. His breath is the face's (src/faces/live.ts lines 805 to 811, a start from the night's seed; his
  man.ts line 594); by file I did not sum it. NOT READ: his breath by the files alone.
- The clip donnie.action.top-up-his-money.1 has tracks for hand_R and all 15 finger bones of the right hand; 242 pad
  points (index 47, middle 50, pinky 47, ring 48, thumb 50), as the print counts them.
- So for Donnie the clip's file alone gives the whole of what the print reads on steps 0 to 5; the going-over adds
  nothing there.
VINCE, public/assets/men/vince-body.film.glb, steps 0 to 5 of seed 3's top up (ticks 28,624 to 28,647). No print of
the film body exists; the rough body's sum of 43.1 stands beside it. 450 pad points (90 a finger) against 229.
- (A) THE CLIP'S POSE ALONE, steps 1, 2, 3: row 1 79 (7.4 mm), 106 (11.1), 17 (9.6) of 450; row 2 against the film
  table's file 48, 102, 2. (Rough: 55, 65, 8 of 229; 22, 65, 1.)
- (B) WITH THE GOING-OVER: row 1 28 (9.0 mm), 122 (15.2), 53 (12.8); row 2 9, 120, 14. (Rough: 15, 77, 31; 5, 75, 6.)
- Steps 0, 4, 5: row 1 and row 2 read 0 in both. hand_R is the same in both files on all six steps (within 0.1 mm);
  the lowest pad with the going-over 742.4, 736.8, 739.2 mm (rough 742.6, 737.0, 739.7).
- The look's turn of the chest is not in either sum.

### 44.2 (B6996 (2)): FORECAST, pushed before the start. ONE start: the code's own turn of the chest beside my fitted sizes
WHAT IS STARTED: one process, `ZZ_NIGHTS="3:28596-28647;1987:68300-68335,93665-93703" timeout 212 npx vitest run
tests/zz_yaw.test.ts`, on 0743e0b4 detached and clean with the one untracked probe (b6996.zz_yaw.test.ts.txt, sha256
2129825a731801b9...; runner b6996.y.sh.txt). The probe plays seed 3 and then seed 1987, the men joined anew for each
night, and on each tick of a span prints Vince's action, the drawn clip and step, his bone hand_R and what `drawAt`
gives back: face.shoulders.yaw, the number man.ts line 659 lays on the chest. No src, no test of record changed;
the probe is taken out after.
ONE LINE ON THE LETTER: my 18 steps lie on two commits (seed 3 on 0743e0b4; seed 1987's ante and call on the men's
scratch 37c5b713) and one start holds one commit. I take 0743e0b4 for both nights and print hand_R beside the turn,
so each fit can be made again on this start's own hand. And the idle ticks I fitted are 3, not 2 (28,600; 68,305;
93,670): my mail of 6:25 AM said 2, wrongly.
SECONDS: about 170 s (44 s to tick 28,700 of seed 3 and about 128 s to tick 93,790 of seed 1987, kept seconds, the
pads not printed this time). BOUND 212 s (1.25 times). / is at 1,849 MB; no start under 1,640, stop at 1,600.
FORECAST
(a) The start ends of itself, exit 0, inside the bound; / stays over 1,640 MB.
(b) On 0743e0b4 Vince's "top up" begins at 28,624 (seed 3) and at 68,312 and 93,680 (seed 1987), each with drawn steps
    0 to 5 on 4 ticks a step.
(c) hand_R of this start equals the prints I fitted within 0.1 mm an axis on all 18 steps and the 3 idle ticks
    (seed 1987's against the prints of 37c5b713).
(d) The code's turn is within 0.03 degrees of my fitted size on each of the 18 steps and 3 idle ticks: seed 3
    +1.25, +1.58, +1.85, +2.09, +1.80, +1.05 and idle +1.08; seed 1987's ante +1.10, +1.28, +1.49, +1.69, +1.87, +1.99
    and idle +1.08; seed 1987's call -0.02 to +0.02 and idle 0.00.
(e) On the 4 ticks of one drawn step the code's turn is one number.
If a line falls or the start is ended from outside, I stop there and mail. One more go at 1.5 times the bound (318 s)
only if the start ends by its bound alone with no reading (B6892).

### 44.3 (B6996 (2)): READING of the one start. The code's own turn of the chest beside my fitted sizes
THE START (MEASURED): 6:42:01 AM to 6:44:41 AM on 0743e0b4 with the one untracked probe, exit 0, 160.5 s (forecast
about 170, bound 212), 1 test passed, / 1,853 MB before and after; 127 ticks printed; the probe taken out, the tree
clean after. Print: b6996.y.0743e0b4.s3.s1987.txt; reader b6996.yawread.py.txt, its output b6996.yawread.out.txt.
FORECAST: (a) HELD. (b) HELD: "top up" since 28,624 (seed 3), 68,312 and 93,680 (seed 1987), steps 0 to 5 on 4 ticks
each. (c) HELD: hand_R is within 0.05 mm an axis of the prints I fitted on all 18 steps and 3 idle ticks, seed
1987's on 0743e0b4 against the prints of 37c5b713. (d) HELD: the most apart is 0.021 degrees. (e) HELD: on the 4
ticks of each of the 18 steps the code's turn is one number.
STEP BY STEP, the code's turn (face.shoulders.yaw as `drawAt` gave it back) | my fitted size | apart, degrees:
- Seed 3, idle tick 28,600: +1.0789 | +1.08 | 0.001. Steps 0 to 5: +1.2425 | +1.25 | 0.008; +1.5929 | +1.58 |
  0.013; +1.8429 | +1.85 | 0.007; +2.0929 | +2.09 | 0.003; +1.8141 | +1.80 | 0.014; +1.0288 | +1.05 | 0.021.
- Seed 1987's ante, idle tick 68,305: +1.0789 | +1.08 | 0.001. Steps 0 to 5: +1.0957 | +1.10 | 0.004; +1.2862 |
  +1.28 | 0.006; +1.4870 | +1.49 | 0.003; +1.6936 | +1.69 | 0.004; +1.8724 | +1.87 | 0.002; +2.0008 | +1.99 | 0.011.
- Seed 1987's call, idle tick 93,670: 0.0000 | 0.00 | 0.000. Steps 0 to 5: 0.0000 on all six | 0.00, -0.02, 0.00,
  0.00, +0.01, +0.02 | 0.000, 0.020, 0.000, 0.000, 0.010, 0.020.
SECOND ROAD: the fit made anew on this start's own hand_R (printed to 0.001 mm) is within 0.004 degrees of the
code's turn on all 21 and leaves 0.00 to 0.01 mm. The older fits stood on prints rounded to 0.1 mm; that is the
0.02 degrees.
THE ORDER `drawAt` gave on all 127 ticks: action, faceAt, applyFace, applyBody, shoulders, breath, props; no
"reach" on any, as 43.1 line 1 has it by file. sipOff 0 on all.
WHAT THIS SAYS: on the 18 steps and 3 idle ticks read, the drawn hand_R is the files' sum (clip, going-over, breath)
with the code's own turn of the chest laid on, within 0.01 mm. Whether the 4.8 to 5.7 mm of 42.3 line 5 is thereby
FOUND is the lead's to rule.
NOT READ: any other night, seed or man; Donnie's breath by the files alone.

### 45.1 (B7008 (2)): three sums from my NOT DONE lines. By sum, no start
The tool: b7008.pads3.py.txt, the sum of 44.1 with any steps of the clip, the breath's three ways, and the look's
turn of the chest laid on as man.ts lines 221 to 230 lay it, its size given a step from the start of 44.3.
TOOL CHECK (b7008.pads3.vince.s3.turn.out.txt): Vince's rough file on seed 3's top up with the going-over, the
breath and the code's six turns of 44.3 gives, on steps 0 to 5, listed 0, 65, 77, 38, 0, 0; row 1 0, 6 (3.7 mm), 77
(15.0), 26 (12.3), 0, 0; row 2 0, 0, 75, 6, 0, 0; the lowest pad 742.6, 737.0, 739.7 mm at 504.8, 542.7, 585.8 mm
out. The print of 6:05 AM reads the same on every one of these numbers (hand_R's flat within 0.1 mm). The 15
against 6 and 31 against 26 of 43.1 line 5 were the turn.
(i) DONNIE'S FILM FILE, his top up before his call of seed 1987, steps 0 to 5, the breath's lift set from the rough
print's hand_R: 255 pad points (51 a finger) against 242. Steps 1, 2, 3: row 1 155 (23.6 mm), 204 (74.1), 131
(124.8); row 2 against the film table's file 151, 192, 1. (Rough, 44.1: 144, 192, 127; 138, 177, 0.) Steps 0, 4, 5:
0. The clip alone and with the going-over are the same numbers. hand_R and the lowest pad's height equal the rough
file's within 0.1 mm on steps 2 to 5 (728.4 against 728.6 mm on step 1). No print of the film body exists.
(ii) DONNIE'S STEPS 6 TO 9, the clip's pose alone, no breath laid on (his is the face's, up to 5 mm either way
when plain). NO PRINT is in my hand for them: as drawn on the night read he leaves the top up at step 5. The clip
has 21 steps (0 to 20) in both files.
- hand_R, flat / against the felt's top: 742.3 / -115.0; 717.2 / -104.1; 667.2 / -82.2; 617.6 / -60.4 mm.
- Rough: row 1 0, 0, 123 (196.1 mm under), 196 (166.3) of 242; row 2 0, 0, 0, 4; lowest pad 508.4, 524.6, 555.9,
  585.7 mm high at 679.3, 646.2, 594.6, 534.8 mm out. On steps 6 and 7 every pad point is outside the 600 mm edge.
- Film: row 1 0, 0, 130, 207 of 255; row 2 0, 0, 0, 2.
(iii) VINCE'S PADS ON SEED 1987, rough file, with the going-over, his breath and the code's turn of 44.3. NO PAD
PRINT is in my hand for these ticks (the prints of 37c5b713 print pads only beside a stack; none is there then).
hand_R of the sum equals those prints' within 0.1 mm on all 12 steps.
- His top up before his ante (68,312 to 68,335), steps 0 to 5: listed 35, 109, 97, 44, 0, 0; row 1 0, 61 (9.1 mm),
  97 (20.0), 32 (16.8), 0, 0; row 2 0, 35, 91, 9, 0, 0; lowest pad 737.1, 732.0, 735.2 mm on steps 1 to 3.
- His top up before his call (93,680 to 93,703), the turn 0: listed 31, 109, 91, 41, 0, 0; row 1 0, 46 (13.3 mm),
  91 (18.9), 32 (15.5), 0, 0; row 2 0, 25, 78, 9, 0, 0; lowest pad 738.0, 733.1, 736.5 mm.
- The clip's pose alone on the same ticks: row 1 2 (1.5 mm), 63, 78, 10, 0, 0 and 2 (0.7), 59, 77, 9, 0, 0.
- More points and deeper than on seed 3 (6, 77, 26; 15.0 mm): his breath stands 3.0 to 4.0 mm lower on these ticks
  (+0.8 to +1.5 mm on seed 3's).
These are sums, not prints: they call no bar MET and name no red of a row of record.

### 45.2 (B7008 (3)): FORECAST, pushed before the start. ONE start, a cast on the men's builder's scratch trial
THE BRANCH (MEASURED, ls-remote and one fetch of that branch by name): scratch/men_builder-b7000-corner is at
8ccf944880a52ed43d1a8f332b662c24c89c3256, as the ruling says. It holds 0743e0b4 and 37c5b713 in its line. I read
none of his papers or numbers on it; I send him nothing.
WHAT IS STARTED: one process, `ZZ_SEED=3 ZZ_MAN=Donnie ZZ_FROM=85920 ZZ_TO=85975 timeout 152 npx vitest run
tests/zz_padpts3.test.ts`, on 8ccf9448 detached and clean with the one untracked probe (b7008.zz_padpts3.test.ts.txt,
sha256 d1e579b7617fb9fa...: my pad probe with its list taken from 752 to 753 mm, nothing else changed; runner
b7008.c.sh.txt). Reader b7008.padrow2.py.txt, checked on my print of Donnie's top up of seed 1987 (row 2 138, 177,
0 as before). No src and no test of his or of record is changed; the probe is taken out after.
HOW I READ THE TWO PHRASES: "under the table's top" is my ROW 1 (pad points inside the 600 mm edge and under the
top there: 740.0 mm inside 517 mm, 752.0 mm from 517 to 600 mm). "Under the rail's drawn face" is FACE rail: pad
points on whose plumb line the built table's rough file has its rail or the rail's tape as the topmost skin, and
which are under it. Both tick by tick, with ROW 2 (between the skins) beside them and the wrist's step.
SECONDS: about 122 s (119 s for seed 3 to tick 86,010 by my wrist probe on 37c5b713, twice). BOUND 152 s (1.25
times). / is at 1,848 MB; no start under 1,640, stop at 1,600.
WHAT I HAVE OF THESE TICKS: on 37c5b713 (my print of 2:24 AM, the wrist only, no pads) Donnie's "raise" begins at
85,928 (cut); the wrist stands 742 mm out and goes straight up 55.5 mm a step to 840 mm, then in at 55.0 to 55.4 mm
a step to tick 85,964; the longest step on 85,932 to 85,964 is 55.5 mm. No pad print of these ticks is in my hand
on any commit.
FORECAST
(a) The start ends of itself, exit 0, inside the bound; / stays over 1,640 MB.
(b) On 8ccf9448 Donnie's "raise" begins at tick 85,928 and the drawn clip on 85,932 to 85,964 is donnie.action.raise.1.
(c) The wrist's longest step on ticks 85,932 to 85,964 is at or under 60.0 mm.
(d) The wrist's places differ from those of 37c5b713 on some tick of 85,932 to 85,964 (a corner moved).
(e) ROW 1 reads 0 pad points and FACE rail reads 0 on every tick of 85,932 to 85,964. This line stands on the least:
    I have no pad print here, and on 37c5b713 the wrist rises beside the rim with the hand reaching in.
If a line falls or the start is ended from outside, I stop there and mail the numbers. One more go at 1.5 times
the bound (228 s) only if the start ends by its bound alone with no reading (B6892).

### 45.3 (B7008 (3)): READING of the one start, a cast on the men's builder's scratch 8ccf9448
THE START (MEASURED): 7:11:06 AM to 7:13:05 AM on 8ccf944880a52ed43d1a8f332b662c24c89c3256 with the one untracked
probe, exit 0, 119.3 s (forecast about 122, bound 152), 1 test passed, / 1,853 MB before and after; ticks 85,920 to
85,975 of seed 3 printed (56); the probe taken out, the tree clean after. Print: b7008.c.8ccf9448.s3.Donnie.txt;
reader's output b7008.padrow2.c.s3.Donnie.out.txt.
FORECAST: (a) HELD. (b) HELD: "raise" since 85,928 (cut), drawn clip donnie.action.raise.1, steps 1 to 9 on 85,932
to 85,964. (c) HELD. (d) HELD: at step 1 the wrist is 729.4 mm out and 12.0 mm under the felt's top, where 37c5b713
has it 742.3 mm out and 9.2 mm under. (e) HELD.
ON TICKS 85,932 TO 85,964 (33 ticks), MEASURED:
- THE WRIST'S LONGEST STEP: 54.4 mm (ticks 85,932, 85,936 and 85,940); no step over 60.0 mm. Step by step: 54.4,
  54.4, 54.4, 44.1, 54.3, 54.2, 54.1, 54.0, 53.9 mm on the first tick of steps 1 to 9, 0.0 on the three after each.
  (Before the asked ticks: 54.9 mm on 85,928, the raise's step 0.)
- UNDER THE TABLE'S TOP (ROW 1): 0 pad points of 242 on every tick.
- UNDER THE RAIL'S DRAWN FACE (FACE rail): 0 on every tick. Under the felt's or any other skin of the table's file:
  0 on every tick. Between the skins (ROW 2): 0 on every tick.
- THE WAY, tick by tick as the print has it, hand_R flat / against the felt's top: 729.4 / -12.0 (85,932 to 85,935);
  716.5 / +40.8; 703.6 / +93.5; 680.2 / +130.3; 628.6 / +123.8; 577.5 / +117.3; 527.0 / +110.8; 477.4 / +104.3;
  428.8 / +97.9 (85,964).
- PAD POINTS LOWER THAN THE FELT'S TOP (740.0 mm), all outside the 600 mm edge: 242 of 242 on 85,932 to 85,935 (the
  nearest 644.1 mm out) and on 85,936 to 85,939 (627.7 mm out); 117 on 85,940 to 85,943 (the nearest 609.2 mm out,
  16.6 mm under at the deepest); 0 from 85,944 on. The table's file is 601.5 mm out at its widest (the rail's
  tape), so the print's list (inside 602 mm) holds every point that could be under a skin of it.
- PAD POINTS LISTED BUT UNDER NO SKIN: 3 on 85,956 to 85,959 (752.8 mm high), 26 on 85,960 to 85,963 (750.0 mm at
  the lowest), 64 on 85,964 (747.3 mm at the lowest), all over the felt, 328.3 to 430.9 mm out.
- THE STACKS: stack.Donnie.17 to 20 have touch 85,964 and let go 85,992 by the table's steps; they stand on 85,932
  to 85,963 and ride from 85,964. So the asked ticks are the hand's way to the touch and the touch's own tick.
WHAT THIS IS: a read on scratch. It calls no bar MET, names nothing and offers nothing. NOT READ on 8ccf9448: any
other tick, night, seed or man; any row of his or of record; his top ups; the ticks after 85,975.

### 45.4 (B7024 (1)): FORECAST, pushed before the start. ONE more start, a cast on the men's builder's scratch 8ccf9448
WHAT: Donnie's held call of seed 2, its whole way in to the touch, on 8ccf944880a52ed43d1a8f332b662c24c89c3256 with
the same one untracked probe (tests/zz_padpts3.test.ts, sha256 d1e579b7617fb9fa..., unchanged) and the same runner
and reader. THE TICKS, found by me from my own print of 2:22 AM on 37c5b713 (d.s2.Donnie, seed 2, 47,380 to 47,500):
"top up" since 47,384, "call" since 47,408 (cut), clip donnie.action.call.3, his two call stacks first at 47,420,
idle from 47,500. No number of the men's builder's is in my hand. I print 47,380 to 47,500 (121 ticks) and read the
way in from 47,408 to the touch tick the table's steps give.
COMMAND: ZZ_SEED=2 ZZ_MAN=Donnie ZZ_FROM=47380 ZZ_TO=47500 NO_COLOR=1 timeout 82 npx vitest run tests/zz_padpts3.test.ts
FORECAST:
(a) exit 0, 1 test passed, about 66 s (bound 82, 1.25 times; the 2:22 AM read of the same span took 65 s); / at or
    over 1,640 MB before and after (1,847 MB now).
(b) his action reads "top up" since 47,384 and "call" since 47,408 (cut), drawn clip donnie.action.call.3, as on
    37c5b713; his call's stacks have one touch tick, between 47,408 and 47,470.
(c) from 47,408 to the touch the wrist's longest step is at or under 60.0 mm.
(d) the wrist's place differs from 37c5b713's on some of the call's steps 0 to 3 (there 729.4 mm out on steps 0 to
    2, straight up 50.4 to 50.5 mm a step).
(e) from 47,408 to the touch: 0 pad points under the table's top, 0 under the rail's drawn face, 0 under the felt's
    or another skin, 0 between the skins, on every tick.
(f) beside, before the call and not asked: in his top up, pad points under the table's top on each of steps 1 to 3
    (47,388 to 47,399), more than 0 on each, as found on 0743e0b4 for seed 1987.
If any line falls, or the start ends from outside, I stop there and mail. A read on scratch calls no bar MET.

### 45.5 (B7024 (1)): READING of the one more start. TWO FORECAST LINES FELL: (d) and (e)
THE START (MEASURED): 7:34:56 AM to 7:36:02 AM on 8ccf944880a52ed43d1a8f332b662c24c89c3256 with the one untracked
probe, exit 0, 65.86 s (forecast about 66, bound 82), 1 test passed, / 1,852 MB before and after; ticks 47,380 to
47,500 of seed 2 printed (121); the probe taken out, the tree clean after. Print: b7024.c.8ccf9448.s2.Donnie.txt;
reader's output b7024.padrow2.c.s2.Donnie.out.txt.
FORECAST:
(a) HELD.
(b) HELD: "top up" since 47,384, "call" since 47,408 (cut), drawn clip donnie.action.call.3; stack.Donnie.20 and 21
    have touch 47,444 and let go 47,468 by the table's steps. The way in is 47,408 to 47,444, steps 0 to 9, 37 ticks.
(c) HELD: the wrist's longest step on 47,408 to 47,444 is 52.2 mm (tick 47,444); none over 60.0 mm on the 121 ticks.
(d) FELL: on steps 0 to 3 (47,408 to 47,423) the wrist is where 37c5b713 has it, within 0.05 mm on every tick:
    729.4 / -43.0; 729.4 / +7.4; 729.4 / +58.0; 721.1 / +99.8 (flat / against the felt's top). Step 4 the same
    (671.5 / +98.5). It differs on steps 5 to 8 only, by height: 5.2, 3.9, 2.3 and 0.8 mm higher (622.0 / +102.3;
    572.8 / +99.7; 524.2 / +96.8; 476.1 / +94.0); step 9 the same (428.8 / +91.9).
(e) FELL: on 8 ticks of the way in pad points are under the table's top:
    - step 4, ticks 47,424 to 47,427: 122 of 242 pad points inside the 600 mm edge and under the top there (17.8 mm
      at the deepest, 734.2 mm high); 77 of them under the rail's drawn face (15.1 mm under it at the deepest) and
      between the skins;
    - step 5, ticks 47,428 to 47,431: 92 of 242 (11.5 mm at the deepest); 83 under the rail's drawn face (8.8 mm)
      and between the skins;
    - steps 0 to 3 and 6 to 9: 0 on every tick, by each of the four counts. Under the felt's or another skin: 0 on
      every tick.
(f) HELD: in his top up, steps 1, 2, 3 (47,388 to 47,399): under the table's top 99 (14.1 mm), 192 (65.2), 127
    (116.3); under the rail's drawn face 71 (10.8), 192 (65.0), 127 (109.9); between the skins 71, 192, 4.
AFTER THE TOUCH (not asked, printed): steps 10 to 22, 47,445 to 47,500: 0 by each count; the longest step 48.9 mm.
SECOND ROAD: the count under the table's top made again straight from the print's points by another script: 99, 192,
127 on the top up's steps and 122 (17.8 mm), 92 (11.5 mm), 0 on steps 4, 5, 6: equal.
WHAT THIS IS: a read on scratch; it calls no bar MET and names no cause. NOT READ: his pads on these ticks on
37c5b713 or on 0743e0b4 (no pad print of seed 2 is in my hand; the wrist alone is, and on steps 0 to 4 it is the
same place); any other tick, night, seed or man on 8ccf9448.
THE LINE OF CASTS ON 8ccf9448 STOPS HERE (a forecast fell) until the lead's word.

### 45.6 (B7024 (2)): BY FILE and BY SUM, no start: the least change that keeps the top ups' pad points over the rail
Read on 0743e0b4. The sums are from my own prints of the two top ups (n.0743e0b4.s1987.Donnie.txt,
n.0743e0b4.s3.Vince.txt; listed points under 752 mm and inside 602 mm), the hand moved as one: "lift" is the least
rise that puts every listed point inside the 600 mm edge at or over the top there (752.0 mm in the rail's ring, 740.0
mm inside 517 mm; the rail's tape is 0.8 mm higher and not in the sum); "way out" is the least shift along the
wrist's own line out from the table's middle that puts every such point at 600 mm or more.
1. WHAT IS NEEDED, BY SUM, steps 1, 2, 3 (steps 0, 4, 5 need nothing). Donnie: lift 23.4, 74.1, 124.8 mm, or way
   out 85.3, 54.4, 21.1 mm (his wrist 626.2, 651.8, 677.6 mm out and +48.3, +11.0, -26.3 mm against the felt's
   top). Vince: lift 3.7, 15.0, 12.3 mm, or way out 82.9, 70.2, 20.4 mm (his wrist 661.0, 670.9, 685.9 mm out and
   +85.4, +99.4, +114.5 mm).
2. IN THE CLIP'S FILE, BY FILE. Donnie: pipeline/blender/donnie/actions.json, performance
   donnie.action.top-up-his-money.1, keys home (0), pocket_reach (6), money_reach (14), home (20): one straight
   way from his rest to the pocket; the least change there is one pose keyed between home and pocket_reach that
   takes the hand out past the rail before it goes down (and one on the way back, where by sum steps 10 and 11
   put his wrist between the skins). Vince: pipeline/blender/vince/actions.json, performance
   vince.action.top-up-his-money.1, beats top_up_pocket (7), top_up_way (3), bet_grab (4), home (6): his way back
   has a way pose, his way out has none; the least change is the same kind, or 15.0 mm and a margin more height
   on the way to top_up_pocket. A changed file then goes through Blender (make_body.sh) into
   public/assets/men/<man>-body.rough.glb and .film.glb, and from those into src/scenes/<man>/built/arms.json
   (src/scenes/men/clipsteps.tool.ts) and the tables counted from the clips' steps.
3. IN CODE, BY FILE: src/scenes/men/reach.ts line 373 gives the reach a track only for the clips named in
   src/scenes/men/pushsteps.ts lines 10 to 29 (18 clips, no top up), so nothing moves the drawn wrist in a top up
   today. The least change in code is a rise of the drawn wrist on the top up's steps where a pad point is under
   the top, of the kind reach.ts has for the push after a top up (padOverM 1 mm, edgeOverM 88 mm, edgeOutM 700
   mm, lines 98 to 107): the top-up clips given a track, and the rise laid on steps 1 to 3. Files: reach.ts,
   with or without a row in pushsteps.ts; no body file.
4. WHAT EACH COSTS, BY SUM. Vince: the code's rise is 15.0 mm at the most on three steps; the wrist's step
   changes by 12.3 mm at the most (the rise's own change from one step to the next: 3.7, 11.3, 2.7 and 12.3
   mm on steps 1 to 4); his wrist's steps as drawn there are NOT SUMMED against 60 mm with the rise laid on. Donnie: with the rise alone his wrist would stand 124.8 mm higher on step 3 than his clip has
   it, and from a risen step 2 (651.8 mm out, +85.1 mm) to his step 4 as it is (703.5 mm out, -63.5 mm) is 157.3
   mm in two steps, over 60 mm a step; so by sum Donnie's does not fit his clip's steps 1 to 5 by a rise or a way
   out of the wrist alone. His needs more steps on the way down (a longer top up: the nights' ticks move; how many
   rows of record pin them is NOT READ) or another pose of the hand on the way (the fingers; the clip's file).
   NOT SUMMED: a cornered way over steps 2 to 6; a changed pose of the fingers.
5. WHO HOLDS EACH, BY MY READING OF THE RECORD. The clips' files (actions.json, actions.py, the body files,
   arms.json): last changed by the commits "Men: the sips and the top-ups paced by equal steps" (0e2de940, Dec
   5), 8f37bdf4 and 51f8da82 (Dec 6) and laid by the merge b777b5cc "into agent/rough-bodies" (Dec 7): the
   bodies' line (the branch agent/rough-bodies stands on GitHub at ef31785a by ls-remote; not fetched). parts/PARTS.json has donnie.body, vince.body and both top-up rows as stand-in, by
   rules_builder, files empty: it names no holder. Who holds that line today: UNKNOWN to me, the lead's to rule.
   The code (src/scenes/men/reach.ts, pushsteps.ts): the men's builder, whose scratch trials 6e61bdeb, d4411557,
   91075c36 and 8ccf9448 all change reach.ts.
6. SO, BY MY READING: for Vince the least change is in code, one file, a rise of at most 15.0 mm and a margin on
   three steps; for Donnie no change of the wrist alone fits his five steps, and the least is in his clip's file
   (one or two poses keyed on the way, then the body files and arms.json made again). These are sums and
   readings: no line is written, nothing is named as a mend of mine, and no bar is called MET.

### 45.7 (B7029 (1)): FORECAST, pushed before the start. ONE start, the same cast, on the men's builder's scratch 8e8ca908
THE BRANCH (MEASURED, ls-remote and one fetch of that branch by name): scratch/men_builder-b7025-seed2 is at
8e8ca908036448ffc1877808f837329d4234992b, its one parent 8ccf944880a52ed43d1a8f332b662c24c89c3256, as ruled. By
git diff --stat it changes src/scenes/men/reach.ts (12 lines in, 1 out) and also tests/men.heldpush.test.ts (6 in,
7 out; his scratch row); B7029 names the first alone, the branch stands. BY FILE, the 12 lines: a held payment
whose wrist at the action's start is 700 mm or more out and under the gate's height takes a gate from where it
stands. On seed 2 his wrist at the call's start is 729.4 mm out and 93.4 mm under the felt's top (my print).
WHAT: Donnie's held call of seed 2, ticks 47,380 to 47,500, the same one untracked probe
(tests/zz_padpts3.test.ts, sha256 d1e579b7617fb9fa..., unchanged), the same reader, the runner b7029.c2.sh.txt (c.sh
with the commit given).
COMMAND: ZZ_SEED=2 ZZ_MAN=Donnie ZZ_FROM=47380 ZZ_TO=47500 NO_COLOR=1 timeout 82 npx vitest run tests/zz_padpts3.test.ts
FORECAST:
(a) exit 0, 1 test passed, about 66 s (bound 82, 1.25 times); / at or over 1,640 MB before and after (1,846 now).
(b) "top up" since 47,384, "call" since 47,408 (cut), clip donnie.action.call.3; his two stacks' touch at 47,444
    and let go at 47,468, as on 8ccf9448.
(c) on 47,408 to 47,444 the wrist's longest step is at or under 60.0 mm.
(d) the wrist's place differs from 8ccf9448's on some of the call's steps 0 to 5 by more than 1.0 mm.
(e) on 47,408 to 47,444: 0 pad points under the table's top, 0 under the rail's drawn face, 0 under the felt's or
    another skin, 0 between the skins, on every tick.
(f) beside: in his top up, steps 1, 2, 3 (47,388 to 47,399), under the table's top 99, 192, 127 and between the
    skins 71, 192, 4, as on 8ccf9448.
A line that falls is a stop and a mail; no second start. A read on scratch calls no bar MET.

### 45.8 (B7029 (1)): READING of the one start on 8e8ca908. All six forecast lines HELD
THE START (MEASURED): 8:04:34 AM to 8:05:41 AM on 8e8ca908036448ffc1877808f837329d4234992b with the one untracked
probe, exit 0, 66.87 s (forecast about 66, bound 82), 1 test passed, / 1,852 MB before and after; ticks 47,380 to
47,500 of seed 2 printed (121); the probe taken out, the tree clean after. Print: b7029.c.8e8ca908.s2.Donnie.txt;
reader's output b7029.padrow2.8e8ca908.s2.Donnie.out.txt.
(a) HELD. (b) HELD: "top up" since 47,384, "call" since 47,408 (cut), clip donnie.action.call.3; stack.Donnie.20 and
21 touch 47,444, let go 47,468; action, clip and step equal to 8ccf9448's on all 121 ticks.
(c) HELD: the wrist's longest step on 47,408 to 47,444 is 54.2 mm (tick 47,444); steps 0 to 9: 50.4, 50.5, 50.5,
    42.7, 53.7, 52.5, 53.9, 54.0, 54.1, 54.2 mm; none over 60.0 mm on the 121 ticks.
(d) HELD: against 8ccf9448 the wrist is 31.2, 23.1, 17.3, 11.8 and 6.2 mm away on steps 4 to 8 and the same place
    on steps 0 to 3 and 9 (0.0 mm). Flat / against the felt's top, steps 4 to 8: 677.7 / +129.0; 627.6 / +124.6;
    577.1 / +116.4; 526.9 / +108.2; 477.4 / +100.0 (8ccf9448: 671.5 / +98.5; 622.0 / +102.3; 572.8 / +99.7;
    524.2 / +96.8; 476.1 / +94.0). Outside 47,408 to 47,447 the two prints' wrists are equal on every tick.
(e) HELD: on 47,408 to 47,444, 0 pad points under the table's top, 0 under the rail's drawn face, 0 under the
    felt's or another skin, 0 between the skins, on every tick. Listed (under 753 mm, inside 602 mm): 0 on steps
    0 to 6; 12 on step 7 (751.9 mm at the lowest, 428.2 mm out), 63 on step 8 (746.5 mm), 167 on step 9 (741.3 mm
    at 336.0 mm out, 1.3 mm over the felt's top).
(f) HELD: in his top up, steps 1, 2, 3: under the table's top 99 (14.1 mm), 192 (65.2), 127 (116.3); between the
    skins 71, 192, 4: as on 8ccf9448.
SECOND ROAD: the count under the table's top made again straight from the print's points by another script: 99,
192, 127 on the top up's steps and 0 on each of the call's steps 0 to 9: equal.
A read on scratch: it calls no bar MET. NOT READ on 8e8ca908: any other tick, night, seed or man; any row.

### 45.9 (B7029 (2)): BY FILE, then FORECAST pushed before the start: the same cast on the joined line 0743e0b4
BY FILE, whether his call lies in ticks 47,380 to 47,500 on 0743e0b4:
- 0743e0b4 is in 8e8ca908's line; between the two, under src, five files differ: src/core/world.ts (a type and one
  field that may be absent, 14 lines), src/scenes/table/handsteps.ts, index.ts and money.ts (the table's trial,
  `payWaiting`), src/scenes/men/reach.ts (how the wrist is drawn). No file of src/game and no other file of
  src/scenes/men differs.
- BY PRINT in hand, on the other night: Donnie's top up and call of seed 1987 read on 0743e0b4 (5:13 AM) and on
  37c5b713 (2:22 AM run) have the same action, clip and step on all 121 ticks, 38,860 to 38,980.
- So by the files his action "call" lies in those ticks on 0743e0b4 as on the scratch commits, and I start.
- But by the files it is not a HELD call there: on 0743e0b4 the payment's money leaves on the game's tick, the
  top up's own (found, not mended, B6728 (5)); the hold until his paying action begins is the trial's (`payWaiting`
  in index.ts, `waitingPay` in world.ts). On seed 1987 on 0743e0b4 his call's four stacks print "steps none".
WHAT: seed 2, Donnie, ticks 47,380 to 47,500, on 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5, the same probe, reader
and runner (b7029.c2.sh.txt).
COMMAND: ZZ_SEED=2 ZZ_MAN=Donnie ZZ_FROM=47380 ZZ_TO=47500 NO_COLOR=1 timeout 82 npx vitest run tests/zz_padpts3.test.ts
FORECAST:
(a) exit 0, 1 test passed, about 66 s (bound 82, 1.25 times); / at or over 1,640 MB before and after.
(b) "top up" since 47,384, "call" since 47,408 (cut), clip donnie.action.call.3, steps 0 to 22, idle from 47,500:
    the same action, clip and step as on 8e8ca908 on all 121 ticks.
(c) no stack of his has a touch tick in 47,408 to 47,499: his call there is a push after a top up with no stack
    on its move.
(d) on 47,408 to 47,444 the wrist's longest step is at or under 60.0 mm.
(e) on 47,408 to 47,444: 0 pad points under the table's top, 0 under the rail's drawn face, 0 between the skins,
    on every tick (as on his call of seed 1987 on this line, 38,892 to 38,928).
(f) in his top up, steps 1, 2, 3: under the table's top 99, 192, 127; between the skins 71, 192, 4.
A line that falls is a stop and a mail. A read calls no bar MET.

### 45.10 (B7029 (2)): READING of the one start on the joined line 0743e0b4. All six forecast lines HELD
THE START (MEASURED): 8:08:05 AM to 8:09:11 AM on 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5 with the one untracked
probe, exit 0, 66.00 s (forecast about 66, bound 82), 1 test passed, / 1,851 MB before and after; ticks 47,380 to
47,500 of seed 2 printed (121); the probe taken out, the tree clean after. Print: b7029.c.0743e0b4.s2.Donnie.txt;
reader's output b7029.padrow2.0743e0b4.s2.Donnie.out.txt.
(a) HELD. (b) HELD: the same action, clip and step as on 8e8ca908 on all 121 ticks ("top up" since 47,384, "call"
    since 47,408, cut, donnie.action.call.3).
(c) HELD: stack.Donnie.20 and 21 print "steps none" on all 117 ticks they are in the world (47,384 to 47,500): on
    this line his call is NOT a held call; it is a push after a top up with no stack on its move.
(d) HELD: the wrist's longest step on 47,408 to 47,444 is 53.7 mm (tick 47,424); steps 0 to 9: 50.4, 50.5, 50.5,
    42.7, 53.7, 50.9, 53.0, 51.1, 51.2, 51.3 mm; none over 60.0 mm on the 121 ticks.
(e) HELD: on 47,408 to 47,444, 0 pad points under the table's top, 0 under the rail's drawn face, 0 under the
    felt's or another skin, 0 between the skins, on every tick. Listed: 0 on steps 0 to 5; 104, 112, 130, 171 on
    steps 6 to 9, the lowest 741.0 mm on each (1.0 mm over the felt's top), 476.5 to 333.4 mm out.
(f) HELD: in his top up, steps 1, 2, 3: under the table's top 99 (14.1 mm), 192 (65.2), 127 (116.3); between the
    skins 71, 192, 4.
THE WAY, flat / against the felt's top, steps 4 to 9: 672.6 / +117.6; 624.3 / +115.3; 576.5 / +100.8; 529.0 /
+97.8; 482.2 / +94.8; 436.3 / +91.6. Steps 0 to 3 are the same place as on 8ccf9448 and 8e8ca908.
SO, on the ticks 47,424 to 47,431 of seed 2, by my probe: 0743e0b4 0 and 0 pad points under the table's top (no
stack on the move); 8ccf9448 122 and 92 (a held call); 8e8ca908 0 and 0 (a held call). 37c5b713: NOT READ.
SECOND ROAD: the count under the table's top made again straight from the print's points by another script: 99,
192, 127 on the top up's steps and 0 on each of the call's steps 0 to 9: equal.
A read calls no bar MET.

### 45.11 (B7041 (1)): his paper read by file, then FORECAST pushed before the start. ONE cast on 8e8ca908, Vince's ante of seed 3, FILM
HIS PAPER, BY FILE: commit 2052cc230cbda18de914615f742fb0f4cdda827d (no branch's tip; its full name read by one
call of the commits API, then that one commit fetched), scratch/men_builder/b6036/RUN.B7025.2.md. It says of Vince
on 8e8ca908: "his way home after seed 3's ante on film 8 of 20 ticks to 1.6 mm". (B7041 has "8 of 20 steps"; his
paper has ticks; his paper stands.) THE NIGHT it names: seed 3, his ante, film. THE TICKS it does not name; I take
them from my own print of 2:24 AM on 37c5b713 (d.s3.Vince, rough): "top up" since 28,624, "ante" since 28,648
(cut), clip vince.action.push-a-bet.2, step 21 (the first of the way home) on 28,732, the print ending at step 23
on 28,740. I print 28,615 to 28,800 (186 ticks) so that the clip's end is in it.
THE PROBE: my probe as it stands reads the rough men; his thing is on film. So the probe is taken to
tests/zz_padpts4.test.ts (b7041.zz_padpts4.test.ts.txt, sha256 9b14bc7640b47a20...): zz_padpts3 with the tier from
ZZ_TIER, four words changed (the two files' tier, joinVince's tier, the two headOf tiers), joined as his own helper
joins the film men. The reader b7041.padrow3.py.txt is padrow2 with the table's file by tier (table.film.glb; its
rail 600.0 mm out and 752.0 mm high, its tape 601.6 mm and 752.8 mm, by the file). "Under the rail's drawn face"
in my reader: the rail or its tape topmost on the point's plumb line; his count reads the mesh table.rail alone.
The runner b7041.c3.sh.txt. This probe on film has not run before.
COMMAND: ZZ_TIER=film ZZ_SEED=3 ZZ_MAN=Vince ZZ_FROM=28615 ZZ_TO=28800 NO_COLOR=1 timeout 65 npx vitest run tests/zz_padpts4.test.ts
FORECAST:
(a) exit 0, 1 test passed, about 52 s (bound 65, 1.25 times, under the 82 of my last two; the rough read of this
    night to 28,740 took 44 s); / at or over 1,640 MB before and after (1,844 now).
(b) "top up" since 28,624, "ante" since 28,648 (cut), clip vince.action.push-a-bet.2: the same action, clip and
    step as my rough print of 37c5b713 on 28,615 to 28,740.
(c) the pads' line reads 450 points (Vince's film body, as my sum's tool counts them).
(d) the wrist's longest step on the ante is at or under 60.0 mm.
(e) on the way home (step 21 on, 28,732 to the action's end) pad points are under the rail's drawn face on more
    than 0 ticks, the deepest under 5.0 mm. My ground for (e) is his paper alone; I have no sum of my own for it.
(f) from 28,648 to his stacks' touch: 0 pad points under the rail's drawn face on every tick; and beside, in his
    top up, more than 0 pad points under the table's top on steps 2 and 3 (28,632 to 28,639; by my sum of 6:46 AM
    122 and 53 of 450 without the chest's turn).
A line that falls is a stop and a mail; no second start, but a start that ends by its bound alone may go once more
at 1.5 times the bound (B6892). A read on scratch calls no bar MET.

### 45.12 (B7041 (1)): READING. The one cast on 8e8ca908, Vince's ante of seed 3, FILM. All six lines HELD
One start, 8:38:43 to 8:39:28 AM MT, 45.57 s by its own line (bound 65), exit 0, 1 passed; commit
8e8ca908036448ffc1877808f837329d4234992b, 1 change (the one probe, taken out after; 0 after). / 1,851 MB before,
1,850 after. Print b7041.c.s3.Vince.film.out.txt (1,161 lines), rows b7041.row.film.txt. MEASURED, all of it.
(a) HELD: 45.57 s, exit 0, 1 passed.
(b) HELD: "top up" since 28,624, "ante" since 28,648 (cut), clip vince.action.push-a-bet.2, steps 0 to 25 on
    28,648 to 28,751, "idle" since 28,752: the same action, clip and step as my rough print of 37c5b713 on every
    tick both hold. His stack.Vince.20: touch 28,668, let go 28,716.
(c) HELD: 450 pad points (90 a finger).
(d) HELD: the wrist's longest step 57.8 mm, tick 28,736 (step 22, on the way home); 0 ticks over 60.0 mm.
(e) HELD: on the way home, steps 21 to 25, 28,732 to 28,751 (20 ticks), pad points are under the rail's drawn face
    on 8 ticks: 2 of 450 on 28,740 to 28,743 (step 23; 1.6 mm at the deepest) and 2 on 28,744 to 28,747 (step 24;
    0.8 mm); 0 on steps 21, 22 and 25. All four points are the thumb's, 532.5 to 564.9 mm out, 748.9 to 751.8 mm
    high, the face over them 750.5 to 751.9 mm. This is his "8 of 20 ticks to 1.6 mm" to the number.
    Beside, by the table's 752.0 mm top inside its 600 mm edge (my other count): 4 points (3.1 mm), 2 (1.1 mm) and
    1 (0.2 mm) on steps 23, 24, 25, 12 ticks. The wrist there 616.2, 649.5, 661.9 mm out and 65.3 to 67.5 mm over
    the felt's top. The lowest pad point on those ticks is the ring finger's, 748.4 mm high at 441.9 mm out, over
    the felt and 8.4 mm above its top.
(f) HELD: from 28,648 to the touch at 28,668 and on to 28,731, 0 pad points under the rail's drawn face and 0
    under the table's top, on 84 of 84 ticks. In his top up: 7 of 450 under the table's top on step 1 (5.5 mm; 0
    under the rail's face), 122 on step 2 (15.2 mm; 118 under the rail's face, 15.1 mm), 48 on step 3 (12.8 mm;
    14, 6.6 mm); 12 ticks, 28,628 to 28,639. (My sum of 6:46 AM had 122 and 53 for steps 2 and 3.)
SECOND ROAD (b7041.road2.py.txt): the film table's file read straight, mesh table.rail alone (3,225 points, 6,144
faces, 700.0 to 752.0 mm high), the highest face on each listed point's plumb line: way home 8 ticks of 20, 2 and
2 points, 1.6 and 0.8 mm; 28,648 to 28,731 0 of 84 ticks; top up 118 (15.1 mm) and 14 (6.6 mm). The same counts
and depths as the reader's, which takes the rail or its tape from the kept arrays.
NOT DONE, by name: the same ticks on film on 8ccf9448, 37c5b713 or 0743e0b4 (his paper says the way home is "on
the lift as here"; that is STATED by him, NOT READ by me); the same ticks rough on 8e8ca908; any other ante, night
or seed of Vince's on film; Donnie on film by my probe; the hand's other parts beside the pads.
A read on scratch calls no bar MET. Nothing built, offered, laid or mended.

### 45.13 (B7051 (3)): the men's trial read by file, then FORECAST pushed before the start. The same film read once more, on 6f4e741c
BY FILE: 6f4e741c83df2d6e27dd3dccda3d0767a63099f7, the tip of scratch/men_builder-b7042-rise (ls-remote; that one
branch fetched by name), one commit over 8e8ca908036448ffc1877808f837329d4234992b: src/scenes/men/reach.ts +29/-1,
tests/men.heldpush.test.ts +15/-14 (44 in, 15 out). In reach.ts: for Vince alone, in a clip with no track that is
a top up (risenInTopUp), where a pad point is under the table's top and padOverM (0.001 m; padsShort), the wrist
is raised by that much and the arm solved, twice at the most; and a way that came from a top-up step begins from
the wrist raised by padsShort. Nothing in it names the way home. The test file is his scratch row pointed at
Vince's top up of seed 3; I do not run it.
COMMAND: ZZ_TIER=film ZZ_SEED=3 ZZ_MAN=Vince ZZ_FROM=28615 ZZ_TO=28800 NO_COLOR=1 timeout 65 npx vitest run tests/zz_padpts4.test.ts
(the probe and the readers of 45.11, unchanged; commit 6f4e741c, the one probe untracked, taken out after)
FORECAST:
(a) exit 0, 1 test passed, about 52 s (bound 65, 1.25 times; the last took 45.57 s); / at or over 1,640 MB
    before and after (1,843 now).
(b) the same action, clip and step on every tick as on 8e8ca908: "top up" since 28,624, "ante" since 28,648
    (cut), vince.action.push-a-bet.2 steps 0 to 25 to 28,751, idle since 28,752; 450 pad points.
(c) THE TOP UP, 28,624 to 28,647: 0 pad points under the rail's drawn face and 0 under the table's top inside its
    600 mm edge on 24 of 24 ticks (on 8e8ca908: 118 and 14 on 8 ticks; 7, 122 and 48 on 12).
(d) the wrist in the top up is higher than on 8e8ca908 by 6.5, 16.2 and 13.8 mm on steps 1, 2, 3 (each within
    1.0 mm; my sum: the deepest point's depth and 1.0 mm), and the same on steps 0, 4 and 5 (within 0.1 mm); its
    longest step in the top up 55.3 mm, on tick 28,632 (within 1.2 mm; my sum from the steps' parts as printed).
(e) THE WAY HOME, 28,732 to 28,751: as on 8e8ca908 to the number: under the rail's drawn face 2 points on 28,740
    to 28,743 (1.6 mm) and 2 on 28,744 to 28,747 (0.8 mm), 8 of 20 ticks; under the table's top 4, 2 and 1.
(f) from 28,648 to 28,731, 0 points under on 84 of 84 ticks; the wrist's place on every tick from 28,640 to
    28,800 the same as on 8e8ca908 within 0.1 mm; the window's longest step 57.8 mm on tick 28,736, 0 over 60.0.
A line that falls is a stop and a mail; no second start, but a start that ends by its bound alone may go once more
at 1.5 times the bound (B6892). A read on scratch calls no bar MET. I change nothing in his trial.

### 45.14 (B7051 (3)): READING. The same film read on the men's trial 6f4e741c. All six lines HELD
One start, 9:11:50 to 9:12:36 AM MT, 46.37 s by its own line (bound 65), exit 0, 1 passed; commit
6f4e741c83df2d6e27dd3dccda3d0767a63099f7, 1 change (the one probe, taken out after; 0 after). / 1,850 MB before
and after. Print b7051.c.s3.Vince.film.out.txt (1,161 lines), rows b7051.row.film.txt, runner b7051.c4.sh.txt (c3
with its prints in another folder). MEASURED, all of it; set beside the print of 45.12 tick for tick.
(a) HELD: 46.37 s, exit 0, 1 passed.
(b) HELD: the action, the clip and the step are the same on 186 of 186 ticks; 450 pad points.
(c) HELD: THE TOP UP, 28,624 to 28,647: 0 pad points under the rail's drawn face and 0 under the table's top on
    24 of 24 ticks (on 8e8ca908: 118 and 14 on 8 ticks; 7, 122 and 48 on 12). On step 1 the lowest pad point over
    the rail's ring is 753.0 mm high (the little finger's, 520.4 mm out); on steps 2 and 3 no pad point is under
    753 mm inside 602 mm.
(d) HELD: the wrist is higher than on 8e8ca908 by 6.5, 16.2 and 13.7 mm on steps 1, 2, 3 (forecast 6.5, 16.2,
    13.8), with no move to the side, and the same on steps 0, 4 and 5; 12 ticks differ, 28,628 to 28,639, and no
    other of the 186. The wrist's steps in the top up 54.3, 55.3, 50.9, 47.4, 44.5 mm (were 52.4, 51.9, 51.6,
    49.9, 44.5); the longest 55.3 mm on tick 28,632.
(e) HELD: THE WAY HOME, 28,732 to 28,751, as on 8e8ca908 to the number: under the rail's drawn face 2 of 450 on
    28,740 to 28,743 (1.6 mm) and 2 on 28,744 to 28,747 (0.8 mm), 8 of 20 ticks; under the table's top 4 (3.1
    mm), 2 (1.1 mm), 1 (0.2 mm), 12 ticks. The trial does not change it.
(f) HELD: 28,648 to 28,731, 0 points under on 84 of 84 ticks; the wrist's place from 28,640 to 28,800 differs by
    0.00 mm at the most; the window's longest step 57.8 mm on tick 28,736; 0 ticks over 60.0 mm.
SECOND ROAD (b7041.road2.py.txt, the film table's file read straight, mesh table.rail alone): top up 0 of 24
ticks; 28,648 to 28,731 0 of 84; way home 8 of 20, 2 and 2 points, 1.6 and 0.8 mm. The same as the reader's.
NOT DONE, by name: the rough men on 6f4e741c by my probe; any other top up, night or seed of Vince's on it;
Donnie on it; his row tests/men.heldpush and any test of record on it; the arm and the hand's other parts beside
the pads in the risen top up; what is seen from a seat.
A read on scratch calls no bar MET. Nothing built, offered, laid or mended; nothing changed in his trial.

### 45.15 (B7059 (3)): what is seen from the seat, on film: THE COST ON PAPER. NOT STARTED: it is over three starts of 120 s
THE WAY (the tools of my strip of B6785, commit 38177ca4 on stills/table_builder_twenty): (1) one vitest start of
tests/zz_paytake.test.ts writes a take of one state for each tick asked, the head at the seat's eye (0, 1,200, 898
mm) turned to the felt's middle; (2) a draw start of still-file.see.mjs opens ONE page on the commit checked out
(the page tool makes a built copy of the site under out/work/site for the start and takes it out after) and draws
each take as the seat's still.
WHAT A FILM STILL COSTS, MEASURED in my old logs on this machine (same page tool, same software renderer):
- seat size 2,720 x 1,530, film, 16 samples: 193.54, 176.41, 174.70, 175.76, 178.51, 175.65, 175.29, 175.33 s a
  still (see.draw.49025ee7.film.main.log), the page opened in 7.0 s;
- 1,280 x 720, film: 76.08 s a still, 84.0 s the whole start of one still (see.draw.ca3f3eb8.film.one.log);
- rough, seat size: 12.6 to 19.9 s a still. A take start: 12 s (B6785).
THREE PICTURES ARE ASKED (the top up on 8e8ca908, the top up on 6f4e741c, the way home on 6f4e741c), each on film.
WAY 1, as asked, seat size: 4 starts: the takes about 15 s (bound 19); three draws about 195 s each (bound 244), or
  two draws (8e8ca908 one still about 195 s; 6f4e741c two stills about 375 s). About 600 s in all. OVER the cap.
WAY 2, 1,280 x 720: 4 starts: the takes about 15 s; three draws about 91 s each (bound 114). About 290 s in all,
  each start under 120 s, but FOUR starts, not three.
WAY 3, 1,280 x 720: 3 starts: the takes; one draw of two stills on 6f4e741c about 167 s (bound 209); one draw on
  8e8ca908 about 91 s. Three starts, ONE over 120 s.
No way I know draws three film stills inside three starts of 120 s each. So nothing is started.
BY SUM, from the camera of my old seat still (fov 70, 16:9) and my probe's wrist places (film):
- the wrist is in the picture: the top up's step 2 at px (542, 703) on 8e8ca908 and (535, 685) on 6f4e741c of
  2,720 x 1,530; the way home's step 23 at px (579, 790); 1,106 to 1,111 mm and 1,018 mm from the eye;
- at seat size 100 mm at the hand is 98 to 107 px, so the top up's rise of 16.2 mm is about 16 px and the way
  home's 1.6 mm about 1.7 px; at 1,280 x 720 they are about 7.6 px and 0.8 px. The cut at three times the size
  would be a box of the still made three times as wide and as high (the filter named in the record).
WHAT I WOULD SAY WITH THE PICTURES, by file:
- the take holds ONE state; whether the page poses his hand on one state as it does in the night's run is NOT
  READ. I would have the draw tool's hook, which only reads, print the drawn place of the bones named hand_R, to
  set beside my probe's (855.6 mm high on 6f4e741c, 839.4 on 8e8ca908, step 2);
- with WAY 3 the takes are written once: the two commits differ in reach.ts inside makeReach and in one test
  file, and the take's probe joins no man, so by the files the takes are the same on both.
DISK: the pictures and takes would lie under /dev/shm/b7059 (a seat still is about 6.5 MB as PNG; /dev/shm has
3,900 MB); the site's copy under out/work/site lies on / for the length of a start; its size is UNKNOWN to me.
Beside (MEASURED, du): my old draws lie on / under /home/user/see (4,191 MB, of it 2,824 MB under hand/),
/home/user/pay (225 MB) and /home/user/strip (362 MB). I take nothing out without a word.

### 45.16 (B7069 (3), (4), (5)): FORECAST, bound and cost pushed before the first start. The top up from the seat, film, 1,280 x 720
THREE STARTS, one at a time (tools b7069.t.sh.txt, b7069.d.sh.txt, b7069.still-file.hand.mjs.txt, b7069.zz_paytake.test.ts.txt):
1. the take, on 8e8ca908036448ffc1877808f837329d4234992b: tests/zz_paytake.test.ts (untracked, the tool of my strip
   of B6785, sha256 7f4a6245a50a3c88..., unchanged; taken out after) writes the state of seed 3 at tick 28,632
   (Vince's top up, step 2) as a take of one state, the head at the seat's eye (0, 1,200, 898 mm) turned to the
   felt's middle. About 20 s, bound 25.
2. the draw on 8e8ca908, tree clean: still-file.hand.mjs (outside the tree; my still-file.see.mjs with two lines
   added, B7069 (4)) opens one page, film, 1,280 x 720, and draws that take. About 91 s, bound 114.
3. the draw on 6f4e741c83df2d6e27dd3dccda3d0767a63099f7, tree clean: the same take's bytes under a second name
   (the take is not written again: the two commits differ in reach.ts inside makeReach and in one test file, and
   the take's probe joins no man). About 91 s, bound 114.
About 200 s in all. Pictures, takes and prints under /dev/shm/b7059.
DISK, BY FILE (B7069 (5)): the draw tool's page is tools/lib/frozen.mjs frozenSite: vite builds the tree into
out/work/site/p<pid>.* with publicToo false, so public/ (230 MB) is NOT copied; it is served beside from the
repo. The copy is the page's html and script alone; src/ is 11 MB of source. Its size is not written in any old
record of mine; forecast at most 20 MB, taken out when the tool ends. The browser's own files: place and size
UNKNOWN to me, forecast at most 60 MB while it runs. / is 1,842 MB now: lowest forecast 1,760 MB or over, over
1,640 and 1,600. The runner reads / and the copy's size each second and prints the least and the most, and stops
the tool under 1,600 MB.
FORECAST:
(a) start 1: exit 0, 1 passed, inside 25 s; one take, tick 28,632, Vince "top up" since 28,624.
(b) starts 2 and 3: exit 0, inside 114 s each; one still each, 1,280 x 720, film, 16 samples; the record names the
    full commit with 0 changes.
(c) / at 1,760 MB or over at the least on each start, and within 2 MB of 1,842 after each; the copy 20 MB or under.
(d) (B7069 (4)) the bone hand_R of Vince as the page draws it: (-665.6, 839.4, 84.3) mm on 8e8ca908 and (-665.6,
    855.6, 84.3) mm on 6f4e741c, each within 1.0 mm of my probe's. I give this 7 in 10: a take holds one state and
    I have not read how the page poses him on one state. By the lead's word both draws are made either way; if (d)
    falls the difference goes on paper and no further start is made.
(e) the two stills differ: more than 0 px differ in the hand's box.
THE CUT, set before the draws by sum (the camera of my old seat still, fov 70, 16:9; my probe's wrist and listed
pad points of 45.12): the wrist at px (255, 331) and (252, 322), the listed pad points at x 341 to 364, y 347 to
374. Box x 180 to 420, y 260 to 420 (240 x 160 px), each px made 3 x 3 with no filter: 720 x 480 px. The same
box on both. If the hand is not whole in the box I say so and cut again; that takes no start.
A read on scratch calls no bar MET. Nothing named, offered or laid; no src or test of record changed.

### 45.17 (B7069 (3) to (8)): READING. Three starts made; the top up from the seat, film, 1,280 x 720
RED FIRST, by its line and number: forecast line (c), second part, "within 2 MB of 1,842 after each", read 1,850 MB
after each of the three starts, 8 MB more free. Before each start the print reads 1,850 MB too (0 MB taken by any
start); with my paper branch checked out / read 1,842 MB before the first start and after the third. No cause
named. I did not stop at it after start 1; starts 2 and 3 were made. That is mine to own.
STARTS (MEASURED, prints t.8e8ca908.out.txt, d.8e8ca908.out.txt, d.6f4e741c.out.txt):
1. take on 8e8ca908036448ffc1877808f837329d4234992b: exit 0, 1 passed, 11.02 s (bound 25); tick 28,632, Vince
   "top up" since 28,624; take 114,436 bytes, sha256 6abc0d45abeb9cf5f33dfea0814aefa6e015264e1ca4354d2cba9b5304b480ce.
2. draw on 8e8ca908, changes 0: exit 0, 103.70 s (bound 114; drawn in 90.06 s), film, 1,280 x 720, 16 samples.
3. draw on 6f4e741c83df2d6e27dd3dccda3d0767a63099f7, changes 0, the same take's bytes under a second name (same
   sha256): exit 0, 91.338 s (bound 114; drawn in 78.74 s), film, 1,280 x 720, 16 samples.
FORECAST: (a) HELD. (b) HELD. (c) first part HELD (/ least 1,839 and 1,843 MB against 1,760), third part HELD
(the copy out/work/site 4,824 kB at the most on each draw, 0 after), second part FELL as above. (d) HELD. (e) HELD.
(4) THE HOOK (MEASURED): the page draws Vince's bone hand_R at (-665.6, 839.4, 84.3) mm on 8e8ca908 and at
(-665.6, 855.6, 84.3) mm on 6f4e741c; my probe's (45.12, 45.14) are the same to the print's 0.1 mm: difference
0.0 mm on each. The two draws differ by 16.2 mm in height at that bone, the probe's +16.2 mm of step 2.
THE PICTURES (MEASURED, b7069_px.py, two counts by two libraries, the same): 37,039 of 921,600 px differ between
the two PNGs as drawn, x 0 to 373, y 211 to 462; 14,534 by over 8 of 255; the most 227. In the cut's box
13,045 of 38,400 px differ; 23,994 outside it. By the camera file the bone hand_R lies at px (254.4, 331.0) and
(251.2, 322.3), against (255, 331) and (252, 322) by sum before the draws. I looked at both cuts: Vince's right
hand is whole in the box on each; his other hand is cut by the box's top edge. I call no look.
ON stills/table_builder_twenty, commit 5dbd8d4aa54dc93215d748545ae08daa03c29dce (over 38177ca4), JPEG quality 90,
a .record.json beside each naming the full commit with changes 0:
- b7069.topup/pay.tick28632.8e8ca908.film.jpg, 217,273 bytes, sha256 4e45777a178febddb5079176a7c923c1850420682ebf337506388deb2fcd9e40
- b7069.topup/pay.tick28632.8e8ca908.film.x180y260.3x.jpg, 56,853 bytes, sha256 5694813cb7b007ea1b0d2f628ac4b7c8794969edab934fefe41405dca7491b69
- b7069.topup/pay.tick28632.6f4e741c.film.jpg, 217,566 bytes, sha256 429d468fc61e52bfe28fecc582fd6e45b9f6f67919ab6b7df963ba25319a5663
- b7069.topup/pay.tick28632.6f4e741c.film.x180y260.3x.jpg, 56,825 bytes, sha256 b4130851900456b0df4da421f46d355c7cf91a0faead1e4e8c2ac1d8510cc966
Beside them b7069.topup.facts (records of the PNGs, camera files, the take twice, three prints) and
b7069.topup.tools (six files). The whole stills hold three heads; the cuts hold none. None is on a code branch.
The PNGs as drawn (1,675,623 and 1,676,317 bytes; sha256 640ee80b... and 23c72ce9...) stay under /dev/shm/b7059.
(7) MY OLD DRAWS, on paper, no start, nothing taken out (MEASURED, du -sm and newest file's date, UTC):
/home/user/see 4,191 MB, 11,100 files: hand 2,824 MB (7,785 files, Dec 10 18:34); rest 540 (112, Dec 10 17:29);
  loose files 273 (189, Dec 10 06:46 to 07:24; 43 PNG 269 MB); strip 181 (585, Dec 10 11:32); fan 166 (1,477,
  Dec 10 08:54); b6318 86 (66, Dec 11 17:09); scan 50 (369, Dec 10 06:52); b6121 29 (50, Dec 11 12:10); join 25
  (10, Dec 10 14:36); b5949 5; out 4; b5880w 4; b6421 2; b6080 2; b6019 2; and b5897, b6012, b6039, b6108, b6193,
  b6209, b6219, b6247, b6254, b6273, b6302, b6332, b6397, b6451 at 1 MB or under each (Dec 10 16:42 to Dec 11 20:10).
/home/user/pay 225 MB, 145 files: loose 220 MB (143 files, Dec 12 05:16 to 05:25; 34 rough PNGs with take,
  record and camera file each, 4 logs); out 4 MB (2 files, Dec 12 05:26).
/home/user/strip 362 MB, 175 files: loose 244 MB (104, Dec 9 19:47 to Dec 10 03:07); first 51 (25, Dec 10 02:31);
  second 51 (25, Dec 10 02:33); out 17 (21, Dec 10 03:08).
WHAT STILL POINTS THERE (MEASURED, git grep over all 1,255 files of the stills commit 5dbd8d4a, by first folder,
lines): see/hand 1,468; see/strip 171; pay's loose files 103 and the folder alone 6; see/scan 92; see's loose
files 78 and the folder alone 5; strip's loose files 105 (names pothand 66, turn 39) and the folder alone 10;
see/b6318 37; see/rest 35; b5897 5; b6451, b6332, b6254, b6121,
b5880w 4 each; b6273, b6247 3 each; fan, b6421, b6397, b6302, b6219, b6209, b6193, b6108, b6080, b5949 1 each.
No line of the stills commit names see/join, see/out, see/b6012, see/b6019, see/b6039, pay/out, strip/first,
strip/second or strip/out. These lines are path names in records, prints and tools; the strips, sheets and
prints they stand beside are themselves in the commits. My paper branch names the three folders on two lines
(45.15, the sizes) and no file under them. NOT READ: the papers of other branches, and whether any delivered
sheet outside my stills branch names a path there.
(8) BESIDE, BY FILE (my reader padrow3.py, my papers 45.12 and 45.14; no start), for the men's builder's guard,
Vince's top up on 8e8ca908 on film, 450 pad points a tick:
- 7, 122 and 48 of 450, on 12 ticks 28,628 to 28,639 (steps 1, 2, 3; 15.2 mm at the deepest): points inside the
  600 mm edge and under the table's top taken FLAT by place, 740.0 mm inside 517 mm and 752.0 mm from 517 to
  600 mm. "122 of 450 on 12 steps" is step 2's count; the 12 are ticks, 4 a step.
- 0, 118 and 14, on 8 ticks 28,632 to 28,639 (steps 2 and 3; 15.1 and 6.6 mm): points under the rail's DRAWN
  face, the topmost face of the built table's mesh on the point's plumb line.
They differ because the drawn rail is rounded and lies under 752.0 mm away from its crest: 7 of 7, 4 of 122 and
34 of 48 points are under the flat top and over the drawn face. Both stand, each for its own count; neither
takes the other's place. Which of them is the like of a count in his reach.ts I have NOT READ today; STATED by
my own earlier paper only.
A read on scratch calls no bar MET. Nothing named, offered or laid; no src or test of record changed; no limit
moved; nothing sent to the men's builder or the joiner. tests/zz_paytake.test.ts taken out after start 1.

### 45.18 (B7085 (1)): CLEARING, written before anything is removed
MY PAPER 45.17 MISREAD three of the nine: it counted full path names only. A second road (git grep of the
stills commit 5dbd8d4a for the folder by a tool's variable) finds tools there that point at an "out" folder
through D: b6785.strip.tools/paystrip.py.txt line 34 and paystrip_push.sh.txt lines 4, 11, 12 (D=/home/user/pay,
O=$D/out), tools/strip_push.sh.txt lines 5 and 13 (D=/home/user/strip, O=$D/out), tools/see_count2.py line 120
({D}/out/). By B7085 (1), "No folder a record points at is touched": /home/user/see/out (4,080 kB, 16 files),
/home/user/pay/out (3,760 kB, 2 files) and /home/user/strip/out (16,920 kB, 21 files) are NOT removed.
THE SIX I REMOVE (MEASURED, du -sk and find; no folder inside any):
- /home/user/see/join, 24,652 kB, 10 files
- /home/user/see/b6012, 576 kB, 5 files
- /home/user/see/b6019, 1,480 kB, 15 files
- /home/user/see/b6039, 592 kB, 8 files
- /home/user/strip/first, 51,820 kB, 25 files
- /home/user/strip/second, 52,116 kB, 25 files
No record points at any of the six, by two roads over all 1,255 files of the stills commit 5dbd8d4a: 0 lines
name the full path, and 0 lines name "/first", "/second", "b6012", "b6019" or "b6039" in any form; "/join" is
named on 3 lines, each the words "tests/join.oneglass.walk.ts" in a probe's comment, not the folder. My paper
branch names each once, in 45.17's own list. agent/blender-table 9b6eac12: 0 lines. NOT READ: other branches'
papers. / before: 1,839 MB free. About 128 MB forecast back.

### 45.19 (B7085 (1), (2)): the clearing's reading, and the FORECAST for the way home on f7018a58, pushed before the start
(1) CLEARED (MEASURED, df -m /): / 1,839 MB free before, 1,967 MB after, 128 MB back. The six folders of 45.18
removed and nothing else; see/out, pay/out and strip/out stand. /home/user/see 4,165 MB, pay 225, strip 261.
(2) THE COMMIT (MEASURED, one hash fetched): f7018a58be2ca9d6548c5baf4c1cb15bb38b03db, parent
6f4e741c83df2d6e27dd3dccda3d0767a63099f7, one file changed, src/scenes/men/reach.ts, +11 and -4. BY FILE: his top
up's rise is made a function of its own (risenAsPosed) and is also called for Vince on a clip's steps after its
last let go where the reach's share is 0 (risenHome, two call places).
ONE START: c5.sh (c4.sh of B7051 with its prints under /dev/shm/b7085), the untracked probe
tests/zz_padpts4.test.ts (unchanged, taken out after), film, seed 3, Vince, ticks 28,615 to 28,800, on f7018a58
detached. About 46 s (46.37 s on 6f4e741c), bound 58 s. Read by padrow3.py and, as the second road, road2.py.
A second start only if the first ends by its bound alone with no reading (B6950), then at 87 s.
FORECAST, the way home being the 20 ticks 28,732 to 28,751 (steps 21 to 25):
(a) exit 0, 1 passed, inside 58 s.
(b) under the rail's DRAWN face: 0 of 450 on 20 of 20 ticks (6f4e741c: 2 points on 8 ticks, 1.6 mm).
(c) under the table's FLAT top inside the 600 mm edge: 0 of 450 on 20 of 20 ticks (6f4e741c: 4, 2 and 1 points
    on 12 ticks, 3.1 mm). I give this 7 in 10: BY FILE his top up's rise read 0 by this count on 6f4e741c, but
    I have not read by sum that the same holds on these steps.
(d) the top up's 24 ticks and the 84 ticks 28,648 to 28,731 read as on 6f4e741c: 0 by both counts.
(e) his drawn wrist differs from 6f4e741c's on ticks inside 28,732 to 28,751 only, on 28,740 to 28,751 at the
    least, and only upward: about +4.1, +2.1 and +1.2 mm on steps 23, 24, 25, each within 1.5 mm.
(f) the wrist's longest step on the ticks read is 60.0 mm or under (57.8 mm at tick 28,736 on 6f4e741c).
A read on scratch calls no bar MET. No picture. Nothing named, offered or laid; no src or test of record changed.

### 45.20 (B7085 (2)): READING. The way home on f7018a58, film
STARTS (MEASURED): two, one at a time, on f7018a58be2ca9d6548c5baf4c1cb15bb38b03db with the one untracked probe.
The first ended by its bound alone, exit 124 at 58.12 s, with no reading (its print stops after the list's
line); forecast line (a) FELL on it. By B6950 it went once more at 87 s: exit 0, 1 passed, 50.38 s. / 1,975 MB
before the first, 1,961 MB after each. No cause named for the first.
READ (padrow3.py on the second start's print; 6f4e741c's print of 45.14 read again beside it), the way home,
20 ticks 28,732 to 28,751, 450 pad points a tick:
- under the rail's DRAWN face: 0 on 20 of 20 ticks (6f4e741c: 2 points on 8 ticks, 1.6 mm). Forecast (b) HELD.
- under the table's FLAT top inside the 600 mm edge: 0 on 20 of 20 ticks (6f4e741c: 4, 2 and 1 points on 12
  ticks, 3.1 mm). Forecast (c) HELD.
- on all 186 ticks 28,615 to 28,800: 0 by both counts on 186 of 186. Forecast (d) HELD.
- his drawn wrist differs from 6f4e741c's on 12 ticks, 28,740 to 28,751, and on no other of the 186: +4.1, +2.1
  and +1.2 mm in height on steps 23, 24, 25 (65.3 to 69.4, 66.8 to 68.9, 67.5 to 68.7 mm over 740). Forecast
  (e) HELD. Beside: tick 28,752's step, the first after the clip, reads 0.9 mm against 0.3 mm; its place is the same.
- the wrist's longest step 57.8 mm at tick 28,736, as on 6f4e741c; 0 ticks over 60.0 mm. Forecast (f) HELD.
  The steps into 28,740, 28,744 and 28,748 read 49.1, 33.7 and 12.6 mm (48.8, 33.7, 12.6 on 6f4e741c).
SECOND ROAD (road2.py, the film table's file read straight, mesh table.rail alone): 0 ticks with a point under
on f7018a58 of 186; 8 ticks, 1.6 mm, on 6f4e741c.
NOT READ: rough; any other seed, night or man; any test of record on f7018a58; Donnie (the change names Vince alone).
A read on scratch calls no bar MET. No picture. Nothing named, offered or laid; no src or test of record changed.

### 45.21 (B7097 (1), (2)): FORECAST for rough on f7018a58, pushed before the start; and why (2) is not started
(1) ONE START: c5.sh, the untracked probe tests/zz_padpts4.test.ts (unchanged, taken out after), ZZ_TIER=rough,
seed 3, Vince, ticks 28,615 to 28,800, on f7018a58be2ca9d6548c5baf4c1cb15bb38b03db detached. About 50 s (50.38 s
on film); bound 87 s, the lead's word in B7097 (1) (my own rule of 1.25 would give 63 s; I say so). / 1,953 MB
now, over 1,640. Read by padrow3.py (rough: the kept arrays of table.rough.glb) and, as the second road,
road2r.py (road2.py with the file's name changed to table.rough.glb, mesh table.rail alone).
FORECAST:
(a) exit 0, 1 passed, inside 87 s.
(b) the way home, 20 ticks 28,732 to 28,751: under the rail's DRAWN face 0 points on 20 of 20 ticks.
(c) the same ticks: under the table's FLAT top inside the 600 mm edge 0 points on 20 of 20 ticks.
(d) all 186 ticks: 0 by both counts.
(e) the wrist's longest step on the ticks read 60.0 mm or under.
(b) to (d) at 7 in 10: I have no rough read of these ticks on 6f4e741c or 8e8ca908 to set beside it (NOT DONE
by name), so on rough I can say what f7018a58 reads and not what it changed.
(2) NOT STARTED, by B7097 (2)'s own line ("if it cannot fit your cap, no start"): the cap is ONE start, and the
picture takes TWO. MEASURED by file: I hold no take of seed 1987 at any tick before 38,892 (my 34 takes are
38,892 to 38,956 by 4, on fac582d7 and dbe7ea21), and the draw tool draws a take's own tick alone. So: one take
start on 0743e0b4 (seed 1987 to tick 38,876; about 15 s by my take of today at tick 28,632, 11.02 s, bound 19),
then one film draw at 1,280 x 720 (about 91 to 104 s by today's two, bound 114, inside 120). Disk by today's
draws: 11 MB under the start's reading at the least, back after; 1,953 MB now.
THE TICK, by my own read (45.x, lines 1983 to 1985 of this paper): 38,876, the first of the four ticks 38,876 to
38,879 where 192 of 242 pad points stand under the felt's top inside the 600 mm edge (62.1 mm); 76 on 38,872
to 38,875 and 127 on 38,880 to 38,883.
FORECAST IN WAITING for that picture (BY SUM, no start): from the seat's eye (0, 1,200, 898 mm) the points under
the top are HIDDEN, not seen through: the eye is over the table's top and on the far side of the middle from
his hand, so each line of sight to a point under the top and inside the 600 mm edge meets the top's skin first.
What I forecast is seen: his wrist and the hand's upper part ending at the rail's face. 8 in 10.
A read on scratch calls no bar MET. Nothing named, offered or laid; no src or test of record changed.

### 45.22 (B7097 (1), (3)): READING of rough on f7018a58; and Donnie's rise by sum
(1) ONE START (MEASURED): on f7018a58be2ca9d6548c5baf4c1cb15bb38b03db with the one untracked probe, ZZ_TIER=rough:
exit 0, 1 passed, 46.17 s (bound 87). / 1,960 MB before and after. Rough, seed 3, Vince, 229 pad points a tick:
- the way home, 20 ticks 28,732 to 28,751: under the rail's DRAWN face 0 on 20 of 20; under the table's FLAT
  top inside the 600 mm edge 0 on 20 of 20. Forecast (b), (c) HELD.
- all 186 ticks 28,615 to 28,800: 0 by both counts on 186 of 186. Forecast (d) HELD.
- the wrist's longest step 57.8 mm at tick 28,736; 0 ticks over 60.0 mm. Forecast (e) HELD. (a) HELD.
- his drawn wrist on steps 23, 24, 25 stands +67.9, +67.3 and +67.5 mm over 740 (on film on the same commit
  +69.4, +68.9, +68.7; on film on 6f4e741c +65.3, +66.8, +67.5). NOT READ on rough on 6f4e741c, so what f7018a58
  changed on rough is not measured.
SECOND ROAD (road2r.py, table.rough.glb read straight, mesh table.rail alone, 845 points, 1,536 faces): 0 ticks
with a point under, of 186.
(3) DONNIE'S RISE, BY SUM, no start (my read of 0743e0b4, seed 1987, his top up; lines 1898 to 1903, 1983 to
1985 and 2220 to 2236 of this paper; each step stands 4 ticks with the same numbers). The rise is taken straight
up, his hand's turn and flat place as posed, so the points inside the 600 mm edge stay the same points. mm:
    ticks             step  points   to clear the     to clear the top     to clear the rail's   wrist over the felt's
                            inside   felt's top       taken flat by place  drawn top skin,       top: as posed / after
                            600 mm   (740.0)          (740.0 / 752.0)      rough (film)          the middle rise
    38,872 to 38,875  1     76       11.4             23.4                 20.1 (20.7)           +48.3 / +71.7
    38,876 to 38,879  2     192      62.1             74.1                 73.9 (74.0)           +11.0 / +85.1
    38,880 to 38,883  3     127      112.8            124.8                118.3 (118.7)         -26.3 / +98.5
  The middle column is the one his own rule reads (topUnder, BY FILE in my earlier paper; NOT READ today); with
  the 1 mm his Vince's rise keeps over it: 24.4, 75.1 and 125.8 mm.
  On steps 0 (38,868) and 4 on (38,884 on) no pad point is inside the 600 mm edge and under a top: rise 0.
  BESIDE, BY SUM: a rise on these three steps alone would leave the wrist's step into tick 38,884 at about
  164 mm (as posed 45.3 mm: 25.9 flat and 37.2 down; the rise of 124.8 mm falling to 0 adds to the fall),
  against 60. The steps into 38,872, 38,876 and 38,880 would be about 13.6, 28.9 and 29.1 mm.
  These four are from the wrist's distance from the table's middle and its height alone (a second reckoning
  by python gives the same 164.1, 13.6, 28.9, 29.1); any move across is not in them, so each is a least.
  NOT in these sums: the palm, the fingers' other parts, the arm; on step 3 all 127 points are under the lowest
  skin (the hand is under the table), and a rise of 118 to 125 mm takes them up through it.
A read on scratch calls no bar MET. Nothing named, offered or laid; no src or test of record changed.

### 45.23 (B7107 (1)): FORECAST, bound and disk pushed before the first start. Donnie's top up from the seat, film, 1,280 x 720
TWO STARTS, one at a time (tools b7107.t2.sh.txt and b7107.d2.sh.txt: t.sh and d.sh of B7069 with seed 1987,
Donnie, tick 38,876 and their prints under /dev/shm/b7107; the probe and the draw tool unchanged, sha256
7f4a6245a50a3c88... and 756487f9eca7df77...):
1. the take on the joined line 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5, detached: the untracked
   tests/zz_paytake.test.ts (taken out after) writes the state of seed 1987 at tick 38,876 as a take of one
   state, the head at the seat's eye (0, 1,200, 898 mm). About 15 s, bound 19. If it ends over its bound I stop
   and mail; no second start.
2. the film draw of that take on 0743e0b4, tree clean, one page, 1,280 x 720. About 91 to 104 s, bound 114.
DISK: / 1,952 MB now. By today's two draws the least reading is 11 MB under the start's and it comes back;
the site copy 4,824 kB. Lowest forecast 1,930 MB or over; over 1,640 and 1,600.
FORECAST:
(a) start 1: exit 0, 1 passed, inside 19 s; one take, tick 38,876, Donnie "top up" since 38,868.
(b) start 2: exit 0, inside 114 s; one still, film, 16 samples; the record names the full commit, changes 0.
(c) / at 1,930 MB or over at the least, the same after each start as before it within 2 MB.
(d) the hook: Donnie's hand_R drawn at (629.6, 751.0, -168.7) mm, within 1.0 mm of my probe's (line 318 of
    n.0743e0b4.s1987.Donnie.txt). 8 in 10 (it held on both of today's draws).
(e) WHAT IS SEEN (BY SUM, 8 in 10): the 192 pad points under the top are HIDDEN from the seat, not seen through
    the rail: the eye is over the top and each line of sight to them meets the top's skin first. Seen: his
    wrist and the hand's upper part ending at the rail's face. I report what I see in the cut in plain words
    and call no look.
THE CUT, set before the draw by sum (the camera file of today's stills, the same eye): hand_R at px (920, 321);
the 192 listed points at px x 889 to 934, y 358 to 372. Box x 800 to 1,040, y 250 to 410 (240 x 160 px), each
px made 3 x 3 with no filter: 720 x 480. If the hand is not whole in the box I say so and cut again; no start.
The whole still holds heads; it and the cut go on stills/table_builder_twenty only.
A read on the joined line calls no bar MET. Nothing named, offered or laid; no src or test of record changed.

### 45.24 (B7107 (1)): READING. The take made; the draw ended by its bound with no picture. STOPPED
1. the take on 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5 (MEASURED): exit 0, 1 passed, 12.58 s (bound 19); tick
   38,876, Donnie "top up" since 38,868; 113,547 bytes, sha256
   3e42d0e0ea54858a94c004ecd5d0abc34f169c6ca9daf55faf4ae4f53d7e10c4. Forecast (a) HELD.
2. the film draw on 0743e0b4, changes 0 (MEASURED, print d.0743e0b4.out.txt): exit 124 at 114.69 s, ended by its
   bound. The print: "page opened in 42.0 s" (10.3 and 9.8 s on today's two draws), then "Still failed:
   page.evaluate: Target page, context or browser has been closed". No still, no hook line. Forecast (b) FELL;
   (d) and (e) NOT READ. No cause named beyond the print.
   / 1,960 MB before, 1,949 MB at the least, 1,954 MB after; forecast (c) held on the least (1,930) and FELL on
   "the same after within 2 MB" (6 MB under). The site copy 4,816 kB at the most, 0 after. No process left
   alive (pgrep 0). With my paper branch checked out again / reads 1,946 MB (1,952 before the two starts).
STOPPED there, by B7029: no second start. BY SUM from the print: 42 s to open the page and 79 to 90 s to draw
(today's two) is 121 to 132 s, over the bound of 114 and over 120.
The take stays under /dev/shm/b7107. No picture exists; nothing went to the stills branch.

### 45.25 (B7107 (2) and (3)): BY SUM and on paper. No start
(2) FROM WHICH EYE PLACES (BY SUM; tick 38,876 of seed 1987 on 0743e0b4; no start).
THE POINTS: the 192 listed on line 316 of n.0743e0b4.s1987.Donnie.txt (68 places, the rest are the rings' closing
repeats), r 546.2 to 598.3 mm, y 677.9 to 721.9 mm. THE TOP'S SKIN: every face of table.felt, table.rail,
table.rail.tape and table.table of the built table's two files (5,552 faces rough, 17,912 film). A place is SEEN
from an eye when the straight line to it meets no face before it (0.1 mm short of it).
THE BOX I TAKE: around the seat's eye (0, 1,200, 898) mm (draw.ts line 50), x -400 to 400, y 900 to 1,400, z 400 to
1,100: a lean of 400 mm to either side, 300 down, 200 up, 498 toward the table, 202 back. WHY: my choice for a
torso's lean with the hips in the chair; the repo holds a head box of the MEN (puppet/api headBox) and none of
the player (grep), so this box is STATED by me, not the repo's.
IN THE BOX: NONE. rough, 2,805 eyes on a 50 mm grid: 0 eyes see a place. film, 432 eyes on a 100 mm grid: 0. The
seat's own eye: 0 of 68, both files. So forecast (e) of 45.23 stands by this sum too (still no picture).
OUTSIDE THE BOX, the nearest eyes that see a place:
  a. nearest of all: (0, 740, 580) mm, 559.2 mm from the seat's eye (460 down, 318 toward the table), sees 47 of
     the 68 places, both files. That eye is itself inside the table: at the player's own rim, under the rail's
     shell (skins on its plumb line at 748.7 and 701.2 mm). The line runs on under the felt (740.0) and over the
     table's lowest skin (616.0): on the plumb lines read along it (r 368 to 501) those two skins and none between.
     Grid there 50 x 10 x 20 mm, so 559.2 is the nearest READ, not a least.
  b. nearest in the open: rough (670, 1,100, 860) mm, 678.5 mm from the seat's eye (10 x 50 x 20 mm grid; 660 at
     the same y and z sees 0); film (700, 1,100, 800) mm, 713.9 mm (50 x 100 x 100 mm grid). Each sees 1 place, on
     the index's ring at (597.4, 715.3, -33.4) mm, r 598.3: at the rail's outer face under its widest line.
     That is 670 to 700 mm sideways toward Donnie's side; no chair or man is in the sum.
  c. lower than the top (rough only, 100 mm grid, y 300 to 600): the nearest (500, 600, 900) mm, 781.0 mm, 1 place.
NOT IN THE SUM: Donnie's own hand, arm and body (they may cover the place seen in b), the other men, the chairs,
the things on the table; the eye is a point, no near plane. NOT READ: film under y 900; any eye over y 1,500.
SECOND ROAD (eyes_road2.py: signed volumes, no shared cut code; both files): seat 0 and 0; (680, 1,200, 900) 1 on
rough and 0 on film; (670, 1,100, 860) 1 and 0; (660, 1,100, 860) 0 and 0; (0, 740, 580) 47 and 47; (0, 700, 560) 48
and 48; four corners of the box 0 and 0. The same as the first road on each. The "open / between skins" word in
eyes2.py's print is by an odd-count rule that these open shells break ((100, 700, 500) read "open"); I do not
use it; the eye's place in a. is read off the plumb lines of the second road.
Prints: eyes.rough.box.txt, eyes.film.box.txt, eyes.rough.wide.txt, e2.rough.open.txt, e2.rough.solid.txt,
e2.rough.low.txt, e2.film.open.txt, eyes_road2.txt under kit/notes/b6759/b7107/, with the three scripts.
That sum calls no bar MET. Found, not mended.

(3) NOTE FOR THE MEN'S BUILDER (to pass as STATED; the table builder's sums on 0743e0b4, seed 1987, ticks 38,872
to 38,883; I changed no clip):
1. In donnie.action.top-up-his-money.1 the steps that put pad points under the top inside the 600 mm edge are
   steps 1, 2 and 3: wrist 626.2 / 651.8 / 677.6 mm from the middle and +48.3 / +11.0 / -26.3 mm against the felt's
   top (740.0); nearest pad point 515.6 / 546.2 / 579.3 mm from the middle; deepest 23.4 / 74.1 / 124.8 mm under.
2. For 0 points on the 12 ticks EITHER the hand is out past the edge before it goes down: further out by 84.4 /
   53.8 / 20.7 mm on steps 1 / 2 / 3 (step 0 has the wrist at 613.4 and step 1 moves it 12.8; 84.4 more in that
   one step is about 97 mm against 60, so it wants spreading over step 0 and before; from step 4, wrist 703.5,
   all points are outside already),
3. OR the hand stays up: higher by 23.4 / 74.1 / 124.8 mm on steps 1 / 2 / 3, and then step 4 on must change
   too, since the step into tick 38,884 would be 164 mm or more against 60.

### 45.26 (B7115 (1)): FORECAST before the ONE film draw of Donnie's top up. Pushed before the start
THE START: the film draw at 1,280 x 720 of the kept take /dev/shm/b7107/pay.tick38876.0743e0b4.take.json (sha256
3e42d0e0ea54858a94c004ecd5d0abc34f169c6ca9daf55faf4ae4f53d7e10c4) on 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5, the
tree clean, the same tool (still-file.hand.mjs, sha256 756487f9...) and the same script d2.sh as 45.23. Bound
180 s (the lead's; 1.25 times my 144). One start; no retry on a red (B7115). Not started under 1,640 MB.
FORECAST:
(a) exit 0 in 91 to 144 s: the page opens in 10 to 42 s (10.3, 9.8 and 42.0 s on today's three), then 81 to 102 s.
    7 in 10: I name no cause for the 42.0 s, so I cannot say it will not be longer.
(b) one still, film, 16 samples; the record names the full commit, changes 0.
(c) / at 1,930 MB or over at the least and 1,940 MB or over after (1,946 now).
(d) the hook: Donnie's hand_R drawn at (629.6, 751.0, -168.7) mm, within 1.0 mm of my probe's line 318. 8 in 10.
(e) WHAT THE PICTURE SHOWS WHERE THE PAD PLACES MEET THE TOP (BY SUM, first.py, the still's own eye (0, 1,200,
    898) mm from today's camera file): each of the 68 places lies behind a face of the top, 75 to 149 mm behind
    it: behind table.felt on 43 (rough) / 44 (film) and behind table.rail on 25 / 24. Those meetings fall at px x
    889 to 934, y 358 to 372 (height 739 to 752 mm, r 482 to 559 mm: the felt's edge and the rail's inner slope on
    Donnie's side). So at those px the picture shows FELT AND RAIL, no finger. His wrist is drawn at px (920, 321),
    over the rail's far top; I forecast the hand seen from the wrist down to where it ends at the rail's top line,
    and no part of it at px y 358 to 372 inside x 889 to 934. 8 in 10.
THE CUT, as set in 45.23: box x 800 to 1,040, y 250 to 410 (240 x 160 px), each px made 3 x 3 with no filter:
720 x 480. If the hand is not whole in the box I say so and cut again; no start.
The whole still holds heads; it and the cut go on stills/table_builder_twenty only. The picture is for the look
only (B7115 (2)); I report what is in the cut in plain words and call no look.
A read on the joined line calls no bar MET. Nothing named, offered or laid; no src or test of record changed.

### 45.27 (B7115 (1)): READING. The still made; forecast (e) FELL: his other hand stands before the place. STOPPED
1. the draw on 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5, changes 0 (MEASURED, print d.0743e0b4.out.txt): exit 0 in
   116.35 s (bound 180); "page opened in 29.4 s"; drawn in 82.77 s; film, 1,280 x 720, renders 16; PNG 1,703,558
   bytes, sha256 34c0c0399a2f69491a71c958ca756c1f3a25cf7fc026389146cfeb78c56052f3; the record names the full
   commit, changes 0. Forecast (a) HELD (91 to 144), (b) HELD.
   / 1,954 MB before, 1,943 at the least, 1,954 after; (c) HELD. Site copy 4,816 kB at the most, 0 after; no
   process left alive.
2. the hook (MEASURED): the page drew Donnie's hand_R at (629.6, 751.0, -168.7) mm; my probe's line 318 says the
   same three numbers. (d) HELD. The camera file is the same as this morning's, number for number.
3. WHAT THE PICTURE SHOWS THERE (MEASURED by pxread.py on the PNG as drawn; the words on what is drawn are my
   reading of the picture, STATED): forecast (e) FELL.
   - The drawn hand_R falls at px (920, 321). The picture there is the back of a hand that holds his fan of
     cards (colour 160, 97, 66). By my reading that is his OTHER hand, nearer the eye; the hand that tops up is
     behind it and I cannot tell any part of it apart in the still or the cut.
   - The 192 listed pad points fall at px x 889 to 934, y 358 to 372, as forecast. The picture's px there:
     skin colour on 78 (the index's 47 of 47 and 31 of the middle's 50: they lie on the lowest finger of the
     card hand), green on 81 (felt: 34 of the ring's 48, 40 of the pinky's 47, 7 of the middle's), other on 33
     (the bottle's label edge and dark px at the finger's edge). Second road, classes by hue: 90, 81 and 21.
   - I forecast "felt and rail, no finger" at those px and "the hand seen from the wrist down to the rail's top
     line". Neither is what is drawn: a finger of the other hand is drawn on 78 to 90 of the 192, and no hand is
     cut by the rail's line. My sum of 45.25 and first.py leaves his own hands and body out (said in 45.25,
     NOT said in the forecast 45.26 (e): my miss).
   - So from the seat's eye at tick 38,876 the still neither shows nor denies a hand under the top: the place
     is covered by his card hand. The by-sum reading of 45.25 for the seat's eyes is untouched by this (B7115 (2)).
4. the files, on stills/table_builder_twenty, commit 386f363f365a02cb2ecada034774a2291c1ae6e5 (over 5dbd8d4a):
   b7115.seat/pay.tick38876.0743e0b4.film.jpg, 228,377 bytes, sha256
   0940dcf4cb0cb7e295839ec97baccf5ac13d0bdcbaa61c8488e1ef2071739984 (three heads in it);
   b7115.seat/pay.tick38876.0743e0b4.film.x800y250.3x.jpg, 69,700 bytes, sha256
   3de90b011dce9cde8a977d085ad01877e03faf47b3579fe2b6c164809e6a624f (the box x 800 to 1,040, y 250 to 410 at three
   times; no head in it; the card hand is whole in the box); a .record.json beside each; records, take, prints and
   tools under b7115.seat.facts/ and b7115.seat.tools/. JPEG quality 90. No mark or label on either.
STOPPED there (a forecast line fell; no second start, and none was granted). No look is called.
That read calls no bar MET. Nothing named, offered or laid; no src or test of record changed.

### 45.28 (B7115 (3)): FORECAST before a read BY FILE, no start: is any drawn tick at steps 10 or 11 of Donnie's top-up clip?
THE LINE OF THE LIST: "by sum the clip's own steps 10 and 11 put Donnie's wrist between the built table's skins (43.3
and 21.4 mm under the felt's top at 568.1 and 519.3 mm), with no drawn case named".
THE READ: every print under kit/notes/b6759 that holds the words "drawn donnie.action.top-up-his-money.1 step"
(grep; the ZZW lines of my probes), the ticks counted by step, by commit and seed; then, by the source as it
stands on 0743e0b4 (read only, no line touched), how many ticks his "top up" lasts against the clip's steps.
FORECAST, written before the grep:
(a) the prints that hold the words: 3 to 12 files (not counted yet).
(b) the highest drawn step of the clip is 5 or 6 on every top up in them; 0 ticks at step 10 or 11. 8 in 10
    (the list says "leaves top up at step 5 or 6" on the four read; these prints are other spans).
(c) by the source his "top up" lasts 24 or 28 ticks, 4 ticks a step, so steps 0 to 5 or 6 are all that can be
    drawn on any night as the code stands. 6 in 10 (I have not read that line for Donnie today).
IF (b) falls (a drawn step 10 or 11 exists): I say its commit, seed, tick and the wrist's place from the print,
stop and mail. No start either way. A read by file calls no bar MET; nothing is taken off the list.

### 45.29 (B7115 (3)): READING BY FILE, no start. No drawn tick at steps 10 or 11; forecast (a) FELL on a count
1. the prints (MEASURED by steps.py over kit/notes/b6759): 18 files hold the words, not 3 to 12. Forecast (a)
   FELL (my own files, miscounted before the grep). I stop this line here and mail.
2. the steps drawn (BY FILE): three top ups of Donnie's are in them: seed 1987, ticks 38,868 to 38,891 (24 ticks,
   steps 0 to 5; on 0743e0b4, 37c5b713 and 058b0574); seed 2, ticks 47,384 to 47,407 (24 ticks, steps 0 to 5; on
   0743e0b4, 8ccf9448, 8e8ca908, 37c5b713 and 058b0574); seed 3, ticks 85,900 to 85,927 (28 ticks, steps 0 to 6; on
   37c5b713 and 058b0574; its last 8 ticks on 8ccf9448). Four ticks a step on each. Ticks at step 10: 0. At step
   11: 0. Forecast (b) HELD.
3. the source on 0743e0b4 (BY FILE, read only): the clip has 21 steps (donnie/built/seconds.json line 36). The
   action "top up" has 0.9 s of its own (sal/puppet/actions.ts lines 384 to 386: low(manMove) * 0.9, manMove
   [1, 3.5] in game/gaps.ts line 27), which is 54 ticks and would reach step 13. The game says man_tops_up at one
   place only, inside its mover of stacks to the middle (game/game.ts line 1208), so a top up comes on the tick
   of a payment, and "the run is squeezed to fit, each action by its share" (actions.ts line 80). BY SUM: beside
   a call, an ante or a pushed bet (0.9 s) his share is 27 of 54 ticks; beside a raise (0.95 s) 27.7 of 57.
   The prints read 24, 24 and 28. Steps 10 and 11 want 44 ticks. Forecast (c) HELD as to the 24 or 28; my word
   "lasts" was loose: the length is the squeeze's, not a number written for the top up. NOT READ: the lines
   that do the squeeze; a run of a top up with more than one other action; any night but these three.
SO: no drawn case of steps 10 and 11 is found in my prints, and by the sums above none is expected while a top up
is squeezed beside a payment. The line of the list stays as it is: found by sum, not mended, no drawn case named.
A read by file calls no bar MET. Nothing is taken off the list.

### 45.30 (B7133 (1)): FORECAST before a read BY FILE, no start: Vince's top up of seed 3 on 0743e0b4
THE LINE OF THE LIST: "in Vince's top up before his ante of seed 3 his pad points are inside the 600 mm edge and under
the top there on 12 ticks, 28,628 to 28,639 (6, 77 and 26 of 229 points; 3.7, 15.0 and 12.3 mm under at the deepest, all
in the rail's ring), and between the built table's skins on 8 of them ... his drawn wrist 85.4 to 114.5 mm over the
felt's top".
THE READ, three parts, as for Donnie (45.22, 45.25, 45.29), from the print n.0743e0b4.s3.Vince.txt and my other
prints, the clip's file and the built table's two files. No start.
FORECAST, written before any of it:
(a) prints that hold the words "drawn vince.action.top-up-his-money.1 step": 5 to 25 files.
(b) on 0743e0b4 seed 3 the top up before his ante is drawn for 24 or 28 ticks, steps 0 to 5 or 6 of his clip,
    and the 12 ticks 28,628 to 28,639 are three whole steps of it. 8 in 10.
(c) a rise of the hand of 3.7, 15.0 and 12.3 mm on those three steps (the list's depths, under 16 mm at the
    most) would leave 0 points under the top, and with it no wrist step of the top up goes over 60 mm. 6 in 10.
(d) eyes, by sum, tick 28,632, the same skins and the same lean box as 45.25: the seat's own eye sees 0 to 6 of
    the listed places, and I cannot say which end before the sum: nearly all listed places lie between the
    skins (75 of 77 by the list); the few others may lie in the open over the rail's shoulder, where the seat's
    eye looks down on them. NOT in that sum, said here this time: Vince's own hands, arms and body, the other
    men, the chairs, the things on the table.
IF a line falls I stop there and mail. A read by file calls no bar MET; nothing is taken off the list.

### 45.31 (B7133 (1)): READING BY FILE, no start: Vince's top up of seed 3 on 0743e0b4. The four forecast lines HELD
1. the prints (MEASURED, steps.vince.py): 19 files hold the words (forecast 5 to 25: HELD). Three top ups of Vince's
   are in them, each 24 ticks, steps 0 to 5 of his clip, four ticks a step: seed 3, ticks 28,624 to 28,647 (on
   0743e0b4, 37c5b713, 058b0574 and the two film prints); seed 1987, ticks 68,312 to 68,335 and 93,680 to 93,703
   (on 37c5b713 and 058b0574). No step over 5 is drawn.
2. on 0743e0b4 seed 3 (BY FILE, n.0743e0b4.s3.Vince.txt and its row print): the 12 ticks 28,628 to 28,639 are his
   clip's steps 1, 2 and 3 whole (HELD). On them: wrist 661.0 / 670.9 / 685.9 mm from the middle and +85.4 /
   +99.4 / +114.5 mm against the felt's top (740.0); points inside 600 mm and under the top there 6 / 77 / 26 of
   229, deepest 3.7 / 15.0 / 12.3 mm; between the built skins 0 / 75 / 6 (deepest 14.6 and 6.6 mm rough, 14.8 and
   7.4 film).
3. the rise (BY SUM, riseV.py): with the hand higher by more than 3.7 / 15.0 / 12.3 mm on steps 1 / 2 / 3 no
   point is under the top there, nor between the built skins (their depths are the smaller). The wrist's steps
   then: 53.4, 56.0, 50.8 and 47.4 mm into ticks 28,628, 28,632, 28,636 and 28,640 (as drawn 52.4, 51.9, 51.6,
   49.9); the most 56.0 against 60. Second road, from the printed places and not the printed parts: 53.4, 56.1,
   50.8, 47.4. HELD. That is a sum on a hand moved as one piece; no pose was made and no clip changed.
4. the eyes (BY SUM, tick 28,632; the same skins and the same lean box as 45.25; 29 places for the 77 listed
   points, r 529.9 to 558.4 mm, y 737.0 to 751.7 mm): the seat's own eye sees 3 of 29 on rough and 2 of 29 on
   film (forecast 0 to 6: HELD). Every eye of the box sees the same: 2 to 3 on rough (2,805 eyes at 50 mm; 432
   at 100 mm), 2 on film (432 eyes). The places seen are the ones that lie OVER the built rail's skin on their
   plumb line: (-533.9, 751.4, 14.7) and (-530.6, 751.7, 39.7) mm, 0.7 to 1.7 mm over it and 0.6 and 0.3 mm
   under 752.0; and on rough one more that touches it, (-542.2, 751.2, 25.9), 0.0 mm under. The 26 (rough) or
   27 (film) places under the built skin are seen from no eye of the box. Second road (signed volumes): seat
   3 and 2; two far corners of the box 3 and 2. NOT in the sum: Vince's own hands, arms and body, the other
   men, the chairs, the things on the table.
SO for Vince: what a seated eye can meet is 2 or 3 pad places within 1.7 mm of the rail's top, in the open; the
rest is under the rail's skin. The list's line stays as it is: found, not mended. A read by file calls no bar MET.

### 45.32 (B7133 (2)): MY HOLDING on Donnie's line of the list, three lines
1. KEEP AS FOUND, and pass the note of 45.25 (3) to the men's builder as STATED for the day he next opens that
   clip; ask no mend now and make no further read.
2. WHY: by sum no eye of a seated lean meets the places (0 of 2,805 and 0 of 432), the nearest that does is
   559.2 mm off and inside the table, the seat's still hides the place behind his card hand, and no row of
   record counts it; a mend is his clip's steps 1 to 3 by 20.7 to 84.4 mm out or 23.4 to 124.8 mm up, with the
   steps before and after to redo against the 60 mm, in files that are his.
3. WHAT WOULD CHANGE IT: a player's head outside my box. My box is STATED by me and the headset is UNKNOWN; a
   head-reach box from whoever holds the headset is the one read I would ask for, and it is not mine to make.

45.31 note: the print kept beside this paper, b7107/steps.vince.txt, says "files 20": it was made again after the
tool was copied into the folder and counts the tool's own file (0 ticks). The prints are 19, as read before the copy.

### 45.33 FORECAST, before the read (B7115 (3), the next item by file; no start): Vince's two top ups of seed 1987
What is known before the read: the two prints d.37c5b713.s1987.Vince.ante.out.txt and .call.out.txt hold wrist
lines only (205 and 282 ZZW lines, no pad-point lines; counted by the first three letters of each line, the numbers
not read). So the pad points of seed 1987 are NOT READ by file and stay so; this read is of the wrist alone.
Forecast, on scratch 37c5b713 (a read on scratch calls no bar MET):
(a) on the first tick of clip steps 1, 2 and 3 of each of the two top ups (68,316 / 68,320 / 68,324 and 93,684 /
    93,688 / 93,692) hand_R lies within 2.0 mm of hand_R on the same steps of his seed 3 top up on 37c5b713
    (28,628 / 28,632 / 28,636): same seat, same clip.
(b) hand_R of seed 3 on 37c5b713 lies within 2.0 mm of hand_R of seed 3 on 0743e0b4 on those three ticks.
(c) the wrist's step into each of those ticks is at or under 60.0 mm in all three top ups.
If a line falls: stop and mail. Nothing is run; the prints are read by a script kept beside the paper.

### 45.34 READING BY FILE of 45.33: forecast (a) FELL; (b) and (c) HELD. Stopped there
RED FIRST: (a) FELL. On scratch 37c5b713, on the first tick of clip steps 1, 2 and 3, Vince's hand_R in his two
top ups of seed 1987 is NOT within 2.0 mm of its place in his seed 3 top up: 5.6 / 5.2 / 4.8 mm off before his
ante (ticks 68,316 / 68,320 / 68,324) and 8.3 / 7.9 / 7.3 mm off before his call (93,684 / 93,688 / 93,692)
(MEASURED by file, vince1987.py). No cause named; the print holds the places and no more. My miss: I forecast one
place for one clip step in one seat and did not allow for the night.
What the files hold (MEASURED):
   seed 1987 before his ante: hand_R (-648.6, 820.0, 132.2), (-666.2, 834.4, 85.5), (-685.1, 849.9, 40.1) mm;
      661.9 / 671.7 / 686.3 mm from the middle; +80.0 / +94.4 / +109.9 mm against 740.0.
   seed 1987 before his call: hand_R (-651.7, 820.9, 137.0), (-668.5, 835.5, 90.5), (-686.4, 851.2, 45.2) mm;
      665.9 / 674.6 / 687.9 mm from the middle; +80.9 / +95.5 / +111.2 mm against 740.0.
   seed 3 (37c5b713 and 0743e0b4 alike): 661.0 / 670.9 / 685.9 mm; +85.4 / +99.4 / +114.5 mm.
   So on seed 1987 his wrist is 4.6 to 5.4 mm (ante) and 3.3 to 4.5 mm (call) LOWER on those steps than on seed 3,
   and 0.4 to 4.9 mm farther from the middle.
(b) HELD: seed 3's hand_R on 37c5b713 is 0.0 mm from 0743e0b4's on the three ticks.
(c) HELD: the wrist's step into those ticks is 52.1 / 51.9 / 51.6 mm (ante), 51.7 / 51.5 / 51.2 mm (call), 52.4 /
    51.9 / 51.6 mm (seed 3); the most on any step of the three top ups after the first 54.2 mm. Second road, by
    differences of the printed places: the same to 0.1 mm.
NOT READ: the pad points of seed 1987 (the prints hold none); whether more or fewer of them are under the top
there than on seed 3. The counts 6 / 77 / 26 and the rise 3.7 / 15.0 / 12.3 mm of 45.31 are seed 3's alone and are
NOT carried to seed 1987; with the wrist 3.3 to 5.4 mm lower there, a rise read from seed 3 is not shown to be
enough on seed 1987. A read of them wants a start, which I have not got and do not take.
STOPPED: a forecast line fell; this line of work stops here and I mail. A read on scratch calls no bar MET.

### 45.35 (B7141 (3)): FORECAST for my probe on scratch beff21c1, film then rough, pushed before either start
THE COMMIT (MEASURED, one hash fetched): beff21c1c6895f294c3d42f2dff8f68832440f41 (remote branch
scratch/men_builder-b7104-hand), parent 47016648d340fbd4333409e8fef1294207bc02a2, one file changed,
src/scenes/men/reach.ts, +38 and -3. BY FILE: Vince alone; his rise in the top up (risenInTopUp), on a push
clip's steps after its last let go (risenHome, two call places), and the way after a top up begun from the risen
wrist. GUARD, said before the start: 47016648 is an ancestor of the joined line 0743e0b4, 48 commits before it,
and is NOT on f7018a58 or 6f4e741c; against f7018a58 18 files of src differ (reach.ts by 487 lines, and
table/cards.ts, handsteps.ts, index.ts, money.ts). The table's two files and Vince's body files are the same
blobs as on 0743e0b4; Vince's film head file is another blob. So the ticks of his top up and of his way home on
this commit are FORECAST, not known.
TWO STARTS, one at a time, the second only if the first shows no red: c6.sh (c5.sh of B7085 with its prints
under /dev/shm/b7141), the untracked probe tests/zz_padpts4.test.ts (unchanged, taken out after), seed 3, Vince,
ticks 28,615 to 28,800, on beff21c1 detached; ZZ_TIER=film, then ZZ_TIER=rough. Seconds: film about 50 (46.37
and 50.38 s today), rough about 46 to 50 (46.17 s today). Bound 62 s each (under 1.25 times 50). No second start
of a tier on any red. Read by padrow3.py and, as the second road, road2.py (film) and road2r.py (rough).
FORECAST, film (450 pad points a tick):
(a) exit 0, 1 passed, inside 62 s.
(b) his top up is drawn on ticks 28,624 to 28,647 (steps 0 to 5) and the way home after his ante on ticks 28,732
    to 28,751 (steps 21 to 25), as on 0743e0b4. 8 in 10, for the GUARD's reason.
(c) the top up's 24 ticks: 0 points under the rail's DRAWN face and 0 under the table's FLAT top inside the
    600 mm edge, on 24 of 24.
(d) the way home's 20 ticks: 0 by both counts on 20 of 20.
(e) all 186 ticks: 0 by both counts. (c) to (e) at 7 in 10.
(f) hand_R's height on the first tick of steps 1, 2, 3 of the top up: 831.9, 855.6 and 868.2 mm, each within
    1.5 mm (my own 825.4, 839.4, 854.5 on 0743e0b4 with the men's builder's STATED 6.5, 16.2, 13.7; my still of
    6f4e741c read 855.6 at tick 28,632).
(g) the wrist's longest step on the ticks read is 60.0 mm or under. 7 in 10: I hold no read of this base.
FORECAST, rough (229 pad points a tick):
(h) exit 0, 1 passed, inside 62 s.
(i) the same ticks as (b).
(j) the top up's 24 ticks, the way home's 20 ticks and all 186: 0 by both counts. 7 in 10.
(k) hand_R on the first tick of steps 1, 2, 3 stands higher than on 0743e0b4 by 3.7 to 8.0, 15.0 to 18.0 and
    12.3 to 15.5 mm (my rough depths 3.7, 15.0, 12.3 mm at the least; the rise on rough is not STATED to me).
(l) the wrist's longest step on the ticks read is 60.0 mm or under. 7 in 10.
A line that falls is a stop and a mail. A read on scratch calls no bar MET. No picture. Nothing built on it
beyond the probe; nothing named, offered or laid; no src or test of record changed.
ALSO (GUARD on B7141 (4)): the default named there, Vince's two top ups of seed 1987 by file, was read at
12:01 PM before B7141 came (45.33, 45.34): forecast (a) fell, mailed 12:02:17 PM, that line stopped.

### 45.36 (B7141 (3)): READING of my probe on scratch beff21c1, film then rough. All twelve forecast lines HELD
STARTS (MEASURED): two, one at a time, on beff21c1c6895f294c3d42f2dff8f68832440f41 detached with the one untracked
probe, seed 3, Vince, ticks 28,615 to 28,800. Film: exit 0, 1 passed, 48.10 s (bound 62). Rough: exit 0, 1 passed,
43.46 s (bound 62). / 1,951 MB before and after each. The probe taken out after each; status 0 lines.
FILM (450 pad points a tick; padrow3.py):
- (b) HELD: the top up is drawn on ticks 28,624 to 28,647, steps 0 to 5, four ticks a step; push-a-bet steps 21
  to 25 on ticks 28,732 to 28,751.
- (c), (d), (e) HELD: under the rail's DRAWN face 0 points and under the table's FLAT top inside the 600 mm edge
  0 points on 186 of 186 ticks (the top up's 24 and the way home's 20 among them).
- (f) HELD: hand_R on steps 1, 2, 3 of the top up stands +91.9, +115.6 and +128.2 mm over 740.0, that is 831.9,
  855.6 and 868.2 mm: 6.5, 16.2 and 13.7 mm over my read of 0743e0b4, the men's builder's STATED numbers.
- (g) HELD: the wrist's longest step 57.8 mm, on tick 28,732; 0 ticks over 60.0 mm. The top up's steps read
  54.3, 55.3, 50.9, 47.4, 44.5 mm and 54.2 mm into the ante.
ROUGH (229 pad points a tick):
- (i) HELD: the same ticks. (j) HELD: 0 by both counts on 186 of 186 ticks.
- (k) HELD: hand_R on steps 1, 2, 3 stands +90.1, +115.4 and +127.7 mm over 740.0: 4.7, 16.0 and 13.2 mm over
  0743e0b4 (forecast 3.7 to 8.0, 15.0 to 18.0, 12.3 to 15.5).
- (l) HELD: the wrist's longest step 57.8 mm, on tick 28,732; 0 over 60.0 mm. The top up's steps 53.7, 56.0,
  50.8, 47.4, 44.5 mm and 54.2 mm into the ante.
SECOND ROAD (road2.py and road2r.py, the table's two files read straight, mesh table.rail alone): 0 ticks with a
point under, of 186, on film and on rough.
BESIDE, MEASURED, no cause named: on this commit the way home's wrist is not where f7018a58 draws it on the same
ticks: at tick 28,732 (step 21) 568.0 mm from the middle and +66.6 mm here, 510.9 mm and +61.1 mm on f7018a58;
steps 22 to 25 read 616.2, 649.5, 661.9, 661.9 mm and +69.9, +69.8, +70.0, +70.0 mm, film and rough alike. The
longest step is on tick 28,732 here and on tick 28,736 there. Tick 28,752, the first after the clip, steps 2.2 mm
and stands +67.8 mm.
NOT READ: any other seed, night or man on beff21c1; any test of record there (four STATED green by the men's
builder, not run by me); Donnie.
A read on scratch calls no bar MET. No picture. Nothing named, offered or laid; no src or test of record changed.

### 45.37 (B7149 (2)): FORECAST for my probe over Vince's two top ups of seed 1987, pushed before any start
EIGHT STARTS, one at a time, each read before the next, stopping at the first red: c6.sh with the untracked probe
tests/zz_padpts4.test.ts (unchanged, taken out after), seed 1987, Vince; first on 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5
detached, then on beff21c1c6895f294c3d42f2dff8f68832440f41 detached; on each: film ante, film call, rough ante,
rough call. Ticks 68,305 to 68,340 (before his ante) and 93,673 to 93,708 (before his call).
SECONDS, by the probe's two reads of today scaled by ticks (film 43.2 s and rough 39.2 s of test for 28,800 ticks,
4 to 5 s around them): film ante 108 s, bound 135; film call 146 s, bound 182; rough ante 98 s, bound 122; rough
call 132 s, bound 165. Each bound is at or under 1.25 times its forecast. No second start of any on a red.
FORECAST on 0743e0b4 (NOT READ before for this night and man; my wrist read is of scratch 37c5b713):
(a) each start: exit 0, 1 passed, inside its bound.
(b) the top ups are drawn on ticks 68,312 to 68,335 and 93,680 to 93,703, steps 0 to 5, four ticks a step.
(c) hand_R on the first tick of steps 1, 2, 3 stands +80.0, +94.4, +109.9 mm over 740.0 before his ante and
    +80.9, +95.5, +111.2 mm before his call, each within 0.5 mm, on film and on rough.
(d) under the table's FLAT top inside the 600 mm edge (ROW 1), steps 1 / 2 / 3: on rough at least 6 / 77 / 26
    of 229 points, on film at least 7 / 122 / 48 of 450 (seed 3's counts; the wrist is lower here), on all 12
    ticks of those steps; the deepest 5 to 13 / 16 to 24 / 12 to 21 mm.
(e) under the rail's DRAWN face: more than 0 points on 8 to 12 of the 12 ticks, on both tiers.
(f) steps 0, 4 and 5: 0 by both counts.
(g) the wrist's longest step on the ticks read is 60.0 mm or under (53.0 and 52.4 mm on 37c5b713, within 0.5).
FORECAST on scratch beff21c1:
(h) each start: exit 0, 1 passed, inside its bound.
(i) the same ticks and steps as (b). 8 in 10.
(j) 0 points by both counts on every tick read, on both tiers. 7 in 10.
(k) hand_R on steps 1, 2, 3 stands higher than on 0743e0b4 on the same tier by that step's deepest of ROW 1
    there and 0.5 to 2.5 mm more (seed 3 on rough: 4.7, 16.0, 13.2 against 3.7, 15.0, 12.3).
(l) the wrist's longest step on the ticks read is 60.0 mm or under. 7 in 10: by sum a rise of 24 mm on step 2
    over 6 mm on step 1 would bring the step between them to about 59.5 mm.
A line that falls is a stop and a mail. A read on 0743e0b4 by file and probe moves no bar; a read on scratch
calls no bar MET. No picture. Nothing named, offered or laid; no src or test of record changed.

### 45.38 (B7149 (2)): READING of the FIRST of the eight starts; forecast (f) FELL. Stopped: 1 start made, 7 not made
RED FIRST: (f) FELL. I forecast 0 points by both counts on steps 0, 4 and 5 of the top up. On 0743e0b4, film,
seed 1987, before Vince's ante, step 0 (ticks 68,312 to 68,315) has 1 of 450 pad points under the table's FLAT
top inside the 600 mm edge, 0.6 mm at the deepest, on 4 of 4 ticks (0 under the rail's DRAWN face). Steps 4
and 5 read 0. No cause named. My miss: I took step 0 from seed 3, where it reads 0.
AND, not forecast, MEASURED on the same print: in his idle before the top up, ticks 68,305 to 68,311 (all 7
read), 2 of 450 pad points are under the FLAT top inside the 600 mm edge, 1.7 mm at the deepest, and the same
2 under the rail's DRAWN face, 0.3 mm (second road, the rail's mesh alone: 2 points, 0.3 mm). His wrist there
is 657.3 mm from the middle and +66.0 mm over 740.0 (on seed 3's idle before its top up: 657.3 mm and +72.2 mm,
0 points). How long before tick 68,305 that stands is NOT READ.
THE START (MEASURED): 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5 detached, the one untracked probe, ZZ_TIER=film,
seed 1987, Vince, ticks 68,305 to 68,340: exit 0, 1 passed, 96.93 s (forecast 108, bound 135). / 1,951 MB
before and after. The probe taken out after; status 0 lines.
THE OTHER LINES on this start:
- (a) HELD. (b) HELD: the top up is drawn on ticks 68,312 to 68,335, steps 0 to 5, four ticks a step.
- (c) HELD: hand_R on steps 1, 2, 3 stands +80.0, +94.4, +109.9 mm over 740.0 (661.9, 671.7, 686.3 mm from the
  middle), as on scratch 37c5b713.
- (d) HELD: under the FLAT top inside 600 mm, steps 1 / 2 / 3: 91 / 165 / 59 of 450 points, 11.5 / 20.2 /
  17.3 mm at the deepest, on all 12 ticks (seed 3 on film, on scratch 8e8ca908: 7 / 122 / 48, 15.2 mm).
- (e) HELD: under the rail's DRAWN face 7 / 162 / 28 points on 12 of 12 ticks, 4.9 / 20.1 / 11.1 mm; on step 1
  another 60 points are under the felt's or another skin (2.6 mm). Second road, the rail's mesh alone: 6 points
  and 3.6 mm at tick 68,316; 19 ticks with a point under of 36, 20.1 mm at the deepest.
- (g) HELD: the wrist's longest step 53.0 mm, on tick 68,336; 0 ticks over 60.0 mm.
NOT MADE, by the stop: film call on 0743e0b4; rough ante and call on 0743e0b4; all four on beff21c1. So on
seed 1987: his call's top up, rough, and what beff21c1 draws there are NOT READ.
The joined line's bars are not moved by this read. No picture. Nothing named, offered or laid; no src or test of
record changed.

### 45.39 (B7156 (1), (2)): FORECAST, written again, for the seven starts not made; pushed before the first
ORDER (the lead's): on scratch beff21c1c6895f294c3d42f2dff8f68832440f41 film ante, film call, rough ante, rough
call; then on 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5 film call, rough ante, rough call. One at a time, each
read before the next; c6.sh with the untracked probe tests/zz_padpts4.test.ts (unchanged, taken out after), seed
1987, Vince, ticks 68,305 to 68,340 (ante) and 93,673 to 93,708 (call); read by rd.sh (padrow3.py, and road2.py
or road2r.py as the second road). Bounds as they stand: film ante 135 s (forecast 97 to 108), film call 182 s
(146), rough ante 122 s (98), rough call 165 s (132).
By B7156 (2), for these seven alone: a line that falls is written as fallen and the next start goes on. I stop
and mail only if a start does not exit 0, runs past its bound, leaves a status line after the probe is taken
out, or / is under 1,640 MB before a start (1,600 at any time).
FORECAST on scratch beff21c1 (the idle is ticks 68,305 to 68,311 and 93,673 to 93,679):
(h) each: exit 0, 1 passed, inside its bound.
(i) the top ups are drawn on ticks 68,312 to 68,335 and 93,680 to 93,703, steps 0 to 5. 8 in 10.
(j) steps 0 to 5 of each top up, both tiers: 0 points under the table's FLAT top inside the 600 mm edge and 0
    under the rail's DRAWN face. 7 in 10.
(j2) the idle is NOT risen there by file (the rise is called in his top up and on a push's way home): before his
    ante on film 2 points under the FLAT top (1.7 mm) and 2 under the DRAWN face (0.3 mm), as on 0743e0b4; on
    rough 0 to 2 by each count; before his call 0 to 4 by each count on either tier (not known to me).
(k) hand_R on the first tick of steps 1, 2, 3 stands within 2.5 mm of where it stands on seed 3 on this commit:
    film +91.9, +115.6, +128.2 mm over 740.0; rough +90.1, +115.4, +127.7 mm.
(l) the wrist's longest step on the ticks read is 60.0 mm or under; by sum about 56 mm before his ante. 8 in 10.
FORECAST on 0743e0b4 (film call, rough ante, rough call):
(a) each: exit 0, 1 passed, inside its bound.
(b) the same ticks and steps as (i).
(c) hand_R on steps 1, 2, 3: +80.0, +94.4, +109.9 mm (ante) and +80.9, +95.5, +111.2 mm (call), within 0.5 mm.
(d) under the FLAT top inside 600 mm on steps 1 / 2 / 3, on all 12 ticks: film call 50 to 120 / 130 to 190 /
    35 to 75 of 450, deepest 9.0 to 12.5 / 17.5 to 21.0 / 14.5 to 18.0 mm; rough ante 30 to 60 / 60 to 110 /
    20 to 45 of 229, deepest 9.5 to 11.5 / 18.5 to 20.2 / 15.5 to 17.3 mm; rough call 20 to 60 / 55 to 110 /
    15 to 45 of 229, deepest 8.0 to 12.5 / 16.5 to 21.0 / 13.5 to 18.0 mm.
(e) under the rail's DRAWN face: more than 0 points on 12 of 12 ticks of steps 1 to 3 on film, on 8 to 12 on rough.
(f) step 0: 0 to 2 points under the FLAT top, 1.5 mm at the deepest, 0 under the DRAWN face; steps 4 and 5: 0 by
    both counts. The idle: before his ante on rough 0 to 2 points by each count (film: 2 and 2); before his call
    0 to 4 by each count (not known to me).
(g) the wrist's longest step on the ticks read: 53.0 mm (ante) and 52.4 mm (call), within 0.5 mm; none over 60.0.
These reads move no bar; a read on scratch calls no bar MET. No picture. Nothing named, offered or laid; no src
or test of record changed.

### 45.40 (B7156 (1), (2), (4)): READING of the seven starts; with the first, the eight in one table
STARTS (MEASURED): seven, one at a time, each read before the next, in the lead's order; each exit 0, 1 passed,
inside its bound; the probe taken out after each and status 0 lines; / 1,951 MB before and after each.
Seconds: beff21c1 film ante 101.0 (bound 135), film call 134.1 (182), rough ante 91.49 (122), rough call 125.9
(165); 0743e0b4 film call 134.4 (182), rough ante 93.04 (122), rough call 124.7 (165). The first, 96.93 (135).
In all eight the top up is drawn on ticks 68,312 to 68,335 (ante) or 93,680 to 93,703 (call), steps 0 to 5, four
ticks a step; the idle read is the 7 ticks before it. "top" is points under the table's FLAT top inside the
600 mm edge; "face" is points under the rail's DRAWN face; each with its deepest in mm; of 450 points a tick on
film and 229 on rough; the same on each of a step's 4 ticks.

commit   | tier  | top up | idle top / face       | step 0 top / face | step 1 top / face     | step 2 top / face       | step 3 top / face     | steps 4, 5 | longest step
0743e0b4 | film  | ante   | 2 (1.7) / 2 (0.3)     | 1 (0.6) / 0       | 91 (11.5) / 7 (4.9)   | 165 (20.2) / 162 (20.1) | 59 (17.3) / 28 (11.1) | 0 / 0      | 53.0 mm
0743e0b4 | film  | call   | 2 (1.4) / 0           | 0 / 0             | 72 (13.5) / 22 (6.5)  | 155 (19.1) / 148 (19.0) | 62 (16.0) / 22 (9.8)  | 0 / 0      | 52.4 mm
0743e0b4 | rough | ante   | 2 (0.1) / 0           | 0 / 0             | 61 (9.1) / 2 (3.7)    | 97 (20.0) / 91 (19.6)   | 32 (16.8) / 9 (11.3)  | 0 / 0      | 53.0 mm
0743e0b4 | rough | call   | 0 / 0                 | 0 / 0             | 46 (13.3) / 13 (5.0)  | 91 (18.9) / 82 (18.6)   | 32 (15.5) / 9 (10.5)  | 0 / 0      | 52.4 mm
beff21c1 | film  | ante   | 2 (1.7) / 2 (0.3)     | 0 / 0             | 0 / 0                 | 0 / 0                   | 0 / 0                 | 0 / 0      | 55.8 mm
beff21c1 | film  | call   | 2 (1.4) / 0           | 0 / 0             | 0 / 0                 | 0 / 0                   | 0 / 0                 | 0 / 0      | 56.6 mm
beff21c1 | rough | ante   | 2 (0.1) / 0           | 0 / 0             | 0 / 0                 | 0 / 0                   | 0 / 0                 | 0 / 0      | 55.9 mm
beff21c1 | rough | call   | 0 / 0                 | 0 / 0             | 0 / 0                 | 0 / 0                   | 0 / 0                 | 0 / 0      | 56.9 mm

Beside the table (MEASURED): on 0743e0b4 on step 1 another 60, 25, 33 and 12 points are under the felt's or
another skin (2.6, 1.4, 2.0, 1.0 mm), in the table's order. The idle before his call reads 1.2 to 1.4 mm over
its 7 ticks on film. No tick has a wrist's step over 60.0 mm in any of the eight.
hand_R over 740.0 on steps 0 / 1 / 2 / 3: 0743e0b4 ante +67.2 / +80.0 / +94.4 / +109.9 and call +67.9 / +80.9 /
+95.5 / +111.2, film and rough alike; beff21c1 film ante +68.8 / +92.5 / +115.6 / +128.2, film call +68.8 /
+95.4 / +115.6 / +128.2, rough ante +67.2 / +90.1 / +115.4 / +127.7, rough call +67.9 / +95.2 / +115.4 / +127.7.
THE ONE LINE (B7156 (4)): on the four beff21c1 reads no point is under by either count on any of the 24 ticks of
either top up, film or rough; the points under on that commit are in the IDLE before the top up, where by file
the rise is not called: film ante 2 points (1.7 mm under the flat top, 0.3 mm under the rail's drawn face), film
call 2 points (1.4 mm under the flat top, 0 under the face), rough ante 2 points (0.1 mm, 0 under the face),
rough call none.
SECOND ROAD (the table's file read straight, the rail's mesh alone), ticks with a point under of 36: beff21c1
film ante 7 (0.3 mm, the idle), the other three 0; 0743e0b4 film ante 19 (20.1 mm), film call 12 (19.0 mm),
rough ante 12 (19.6 mm), rough call 12 (18.6 mm); step by step the same counts as "face" but on 0743e0b4 film
step 1 (6 and 3.6 mm ante, 21 and 6.4 mm call; my count has the tape) and rough call step 1 (13 and 4.8 mm).
FORECAST LINES of 45.39, said as they fell (B7156 (2): written down, the next start went on):
- beff21c1: (h), (i), (j), (j2), (l) HELD on all four. (k) HELD on film ante and rough ante; FELL on step 1 of
  both calls: +95.4 on film and +95.2 on rough against my 91.9 and 90.1 within 2.5 (3.5 and 5.1 mm off); steps
  2 and 3 are to the tenth where seed 3's are. No cause named.
- 0743e0b4: (a), (b), (c), (e), (f), (g) HELD on all three. (d) FELL on step 1 of each: film call's deepest 13.5
  against 9.0 to 12.5; rough ante's 61 points against 30 to 60 and 9.1 mm against 9.5 to 11.5; rough call's
  13.3 mm against 8.0 to 12.5. Steps 2 and 3 HELD on each.
NOT READ: the idle before tick 68,305 and before tick 93,673; any other night or man on beff21c1; Donnie.
These reads move no bar; a read on scratch calls no bar MET. No picture. Nothing named, offered or laid; no src
or test of record changed.

### 45.41 (B7156 (3)): MY HOLDING on the idle, two lines
1. A hand lying on the rail, not a fault to pass on as a mend: it is 2 points of 450, 0.3 mm under the rail's
   drawn face on film before his ante alone, 0 on rough and 0 before his call; what I would pass on is a number
   and STATED: his idle wrist stands +66.0 and +66.4 mm on seed 1987 against +72.2 mm on seed 3, and the top up
   after it runs 3.3 to 5.4 mm lower.
2. One read says how long: BY FILE the print gives his idle "since 68104" (201 ticks before 68,305) and "since
   92840" (833 ticks before 93,673); the probe on 0743e0b4, film, seed 1987, ticks 68,104 to 68,311, one start
   of about 100 s (bound 125), a print of about 0.4 MB on /dev/shm and nothing on /, gives the ticks with a
   point under and the deepest; the call's idle would be a second start of about 136 s (bound 170).

### 45.42 (B7179 (3)): FORECAST before two starts, pushed first. Donnie's top up before his call of seed 1987 on scratch beff21c1
WHAT: the same one untracked probe (tests/zz_padpts4.test.ts, copied in, taken out after) and readers (padrow3.py;
road2.py on film, road2r.py on rough), on beff21c1c6895f294c3d42f2dff8f68832440f41, seed 1987, ZZ_MAN=Donnie, ticks
38,861 to 38,920 (60 ticks: the 7 of his idle before, his top up 38,868 to 38,891, and 29 ticks of his call after).
Film first, then rough, ONE at a time, each read before the next. Nothing built; no src or test of record changed.
SECONDS AND BOUNDS (mine): film about 61 s, bound 76; rough about 57 s, bound 71 (by today's starts: seed 3 to tick
28,800 took 48.10 and 43.46 s, seed 1987 to 68,340 took 101.0 and 91.49 s). DISK: / 1,941 MB now; no start under
1,640; each print about 0.2 MB on /dev/shm, nothing on /.
WHAT I SET IT BESIDE: my read of 0743e0b4 ROUGH (39.2 and 45.22 of this paper, print n.0743e0b4.s1987.Donnie.txt):
76, 192 and 127 of 242 points under the top inside the 600 mm edge on steps 1, 2, 3 (11.4, 62.1, 112.8 mm); hand_R
+48.3, +11.0 and -26.3 mm over 740 on those steps; the wrist's longest step on 38,861 to 38,920 54.5 mm (tick 38,908),
45.9 mm in the top up. FILM for Donnie on 0743e0b4 is NOT READ by my probe: the film start has no number of the
joined line to stand beside, and I say so in the mail.
BY FILE (git show beff21c1, src/scenes/men/reach.ts): the rise is behind `RISES = seat === "Vince"`; Donnie's is not
called. beff21c1's parent 47016648 is 48 commits before 0743e0b4, so a difference could come from those too.
LINES
(a) each start: exit 0, 1 passed, inside its bound, status 0 lines after the probe is taken out. 9 in 10.
(b) by print, both tiers: Donnie "idle" to 38,867, "top up" since 38,868, steps 0 to 5 on 38,868 to 38,891, "call"
    from 38,892. 9 in 10.
(c) ROUGH, the top: 76, 192 and 127 of 242 on steps 1, 2, 3, deepest 11.4, 62.1 and 112.8 mm, each to 0.2 mm; 0 on the
    idle, step 0, steps 4 and 5. So the rise does not move his top up. 8 in 10.
(d) ROUGH, the wrist: hand_R +48.3, +11.0, -26.3 mm over 740 on steps 1, 2, 3, each to 0.2 mm; the longest step of the
    span 54.5 mm within 0.5; 0 ticks over 60.0 mm. 8 in 10.
(e) ROUGH, the face: points under a drawn skin on all 12 ticks of steps 1 to 3; under the rail's the deepest 20.1 mm on
    step 1 within 1.0 (45.22's 20.1, 73.9 and 118.3 mm were sums against the rail's top skin; the reader's split of
    rail and other on steps 2 and 3 is not forecast). 7 in 10.
(f) ROUGH, after the top up, 38,892 to 38,920: 0 under the top inside the 600 mm edge (on 0743e0b4 the least was
    626.3 mm from the middle). It could fall the way scratch 37c5b713 read (2.5 mm under on 38,912 to 38,919, not on
    0743e0b4); 47016648 is behind both. 7 in 10.
(g) FILM, the wrist: hand_R on steps 1, 2, 3 within 1.0 mm of rough's (no rise is called for him; Vince's unrisen
    wrist read alike on both tiers on 0743e0b4); the longest step within 1.0 mm of rough's; 0 ticks over 60.0. 7 in 10.
(h) FILM, the top: points under on all 12 ticks of steps 1 to 3 and on none of the idle, step 0, steps 4, 5; the
    deepest 11.4, 62.1, 112.8 mm each within 2.0; the counts not forecast beyond "more than rough's" if film has more
    points a tick (Vince's has 450 against 229; Donnie's on film I have not counted). 6 in 10.
A line that falls is written down as fallen and the next start goes on (B7179 (3)); a start that does not exit 0
stops me and is mailed at once. A read on scratch calls no bar MET.

### 45.43 (B7179 (3)): READING. Donnie's top up before his call of seed 1987 on scratch beff21c1, film then rough
TWO STARTS (MEASURED), one at a time, the film read before the rough began, on
beff21c1c6895f294c3d42f2dff8f68832440f41 with the one untracked probe; forecast 45.42 (c4563f16) pushed first.
- film: START 1:11:09 PM, exit 0, 1 passed, 57.49 s (bound 76); status 0 after; / 1,950 MB before and after.
- rough: START 1:12:23 PM, exit 0, 1 passed, 54.79 s (bound 71); status 0 after; / 1,950 MB before and after.
Ticks 38,861 to 38,920 (60). By print his "top up" is since 38,868, steps 0 to 5 on 38,868 to 38,891, "call" from 38,892.
"felt" = points under the felt's top (740.0 mm) inside the 600 mm edge, the count of 39.2 (the lead's 76, 192, 127);
"top" = the reader's ROW 1 (740.0 inside 517 mm, 752.0 from 517 to 600 mm); "face" = under the rail's drawn face.
Deepest mm in brackets. 255 points a tick on film (51 a finger), 242 on rough.
    tier   step  ticks             hand_R over 740  step into  felt          top           face (rail)
    film   idle  38,861 to 38,867  +67.1            0.0        0             0             0
    film   0     38,868 to 38,871  +67.0            0.0        0             0             0
    film   1     38,872 to 38,875  +48.3            23.0       86 (11.6)     155 (23.6)    150 (20.8)
    film   2     38,876 to 38,879  +11.0            45.9       204 (62.1)    204 (74.1)    204 (74.0)
    film   3     38,880 to 38,883  -26.3            45.9       131 (112.8)   131 (124.8)   131 (118.7)
    film   4, 5  38,884 to 38,891  -63.5, -100.7    45.8       0             0             0
    rough  idle  38,861 to 38,867  +67.1            0.0        0             0             0
    rough  0     38,868 to 38,871  +67.0            0.0        0             0             0
    rough  1     38,872 to 38,875  +48.3            23.0       76 (11.4)     144 (23.4)    136 (20.1)
    rough  2     38,876 to 38,879  +11.0            45.9       192 (62.1)    192 (74.1)    192 (73.9)
    rough  3     38,880 to 38,883  -26.3            45.9       127 (112.8)   127 (124.8)   127 (118.3)
    rough  4, 5  38,884 to 38,891  -63.5, -100.7    45.8       0             0             0
- Beside, step 1: 1 point on film (3.2 mm) and 2 on rough (1.0 mm) under the felt's or another skin. Inside the 529 mm
  ring on step 1: 45 on film, 44 on rough.
- After the top up, 38,892 to 38,920 (29 ticks): 0 by all three counts on both tiers.
- The wrist's longest step of the span 54.5 mm at tick 38,908 on both tiers; 0 ticks over 60.0 mm.
SET BESIDE 0743e0b4 (my rough print n.0743e0b4.s1987.Donnie.txt, 5:13 AM, and 39.2): rough on beff21c1 reads the same
76, 192 and 127 of 242 points and the same 11.4, 62.1 and 112.8 mm; hand_R differs by 0.0 mm and the wrist's step by
0.0 mm on 60 of 60 ticks, and his action's name on none. So on rough the rise does not move Donnie's top up, and
nothing of his on these 60 ticks reads otherwise than on 0743e0b4. FILM for Donnie on 0743e0b4 is NOT READ by my
probe: the film numbers stand alone; the film wrist is the rough wrist to 0.0 mm on 60 of 60 ticks.
SECOND ROAD: (1) "felt" was counted again from the print's own point lists by a few lines of python apart from the
reader (r under 600, y under 740.0), giving the 39.2 count on rough to the point. (2) road2.py / road2r.py (the
table's file read straight, the rail's mesh alone): ticks with a point under 12 of 60 on each tier, deepest 118.7 mm
(film) and 118.3 mm (rough); by step 150, 204, 131 and 136, 192, 127, the reader's "face" to the point.
FORECAST 45.42: (a), (b), (c), (d), (e), (f), (g), (h) HELD. None fell.
NOT READ: Donnie on film on 0743e0b4; any other top up, night or seed of his on beff21c1; ticks outside 38,861 to
38,920; the arm, palm and the hand's other parts; any test of record. A read on scratch calls no bar MET.

### 45.44 (B7188 (2)): FORECAST before six starts, pushed first. Vince's top ups on scratch 186b70d5 (the rise alone on 0743e0b4)
THE COMMIT (MEASURED by git): 186b70d59711653aaa7c75f26e4bfb86af76179a, remote branch scratch/men_builder-b7162-top,
parent 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5, one file, src/scenes/men/reach.ts, 29 lines in and 1 out. It agrees
with B7188. BY FILE: `RISES = seat === "Vince"`; `risenInTopUp` where the action has no track; the way into the next
action begins from the risen wrist; no piece for the way home (beff21c1 has `risenHome`, this has not).
WHAT: the same one untracked probe and readers, the commit detached, ONE start at a time, each read before the next:
1. seed 1987, ante, film, ticks 68,305 to 68,340: about 108 s, bound 135.
2. seed 1987, call, film, ticks 93,673 to 93,708: about 146 s, bound 182.
3. seed 1987, ante, rough: about 98 s, bound 122.
4. seed 1987, call, rough: about 132 s, bound 165.
5. seed 3, film, ticks 28,615 to 28,800: about 50 s, bound 62.
6. seed 3, rough, the same ticks: about 50 s, bound 62.
The forecasts and bounds are those of 45.35 and 45.39 as they stand (today's starts ran 91 to 134 s and 43 to 48 s).
DISK: / 1,940 MB now; no start under 1,640; prints about 0.4 MB each on /dev/shm, nothing on /.
LINES
(a) each start: exit 0, 1 passed, inside its bound, status 0 lines after the probe is taken out. 9 in 10.
SEED 1987 (beside beff21c1's four reads of 45.40)
(b) the top up on ticks 68,312 to 68,335 and 93,680 to 93,703, steps 0 to 5, four ticks a step. 9 in 10.
(c) 0 points by both counts on all 24 ticks of each top up, film and rough. 8 in 10.
(d) hand_R over 740 on steps 0 / 1 / 2 / 3 within 1.0 mm of beff21c1's: film ante +68.8 / +92.5 / +115.6 / +128.2;
    film call +68.8 / +95.4 / +115.6 / +128.2; rough ante +67.2 / +90.1 / +115.4 / +127.7; rough call +67.9 / +95.2 /
    +115.4 / +127.7. 7 in 10.
(e) the wrist's longest step within 1.0 mm of beff21c1's 55.8, 56.6, 55.9 and 56.9 mm; 0 ticks over 60.0 mm. 7 in 10
    (the two commits stand on different parents, 48 commits apart).
(f) the idle, the 7 ticks before, as on 0743e0b4 and beff21c1 (the rise is not called there): film ante 2 points
    (1.7 mm) top and 2 (0.3 mm) face; film call 2 (1.4 mm) and 0; rough ante 2 (0.1 mm) and 0; rough call 0 and 0. 8 in 10.
SEED 3 (beside beff21c1's two reads of 45.36)
(g) the top up on ticks 28,624 to 28,647: 0 points by both counts on all 24, film and rough; hand_R on steps 1, 2, 3
    within 1.0 mm of +91.9, +115.6, +128.2 (film) and +90.1, +115.4, +127.7 (rough). 8 in 10.
(h) the way home, ticks 28,732 to 28,751, FILM: NOT 0, since this commit has no rise there: as scratch 6f4e741c read
    (the rise in the top up alone), points under the rail's drawn face on 8 ticks, 28,740 to 28,747 (2 of 450, 1.6 mm at
    the deepest), and under the table's flat top on 12 ticks, 28,740 to 28,751 (4, 2, 1 points; 3.1 mm). 7 in 10.
    beff21c1 read 0 there.
(i) the way home, ROUGH: not forecast by count (rough on 6f4e741c is NOT READ); if any point is under, 3.5 mm at the
    most and on ticks 28,740 to 28,751 alone. 6 in 10.
(j) outside the top up and the way home: 0 by both counts on the other 142 ticks, both tiers. 8 in 10.
(k) the wrist's longest step of the 186 ticks at or under 58.5 mm; 0 ticks over 60.0 mm, both tiers. 7 in 10.
A line that falls is written down as fallen and the next start goes on (B7188 (2)); a start that does not exit 0
stops me and is mailed at once. A read on scratch calls no bar MET.

### 45.45 (B7188 (2)): READING. Vince's top ups on scratch 186b70d5, six starts
SIX STARTS (MEASURED), one at a time, each read before the next, on 186b70d59711653aaa7c75f26e4bfb86af76179a detached
with the one untracked probe; forecast 45.44 (e7359a85) pushed first. Each exit 0, 1 passed, inside its bound; the
probe taken out after each, status 0 lines; / 1,950 MB before and after each.
    1. seed 1987 ante film   START 1:21:53 PM   98.44 s (bound 135)
    2. seed 1987 call film   START 1:23:40 PM   133.1 s (bound 182)
    3. seed 1987 ante rough  START 1:26:02 PM   97.48 s (bound 122)
    4. seed 1987 call rough  START 1:27:46 PM   130.2 s (bound 165)
    5. seed 3 film           START 1:30:05 PM   47.67 s (bound 62)
    6. seed 3 rough          START 1:31:09 PM   46.68 s (bound 62)
"top" = points under the table's flat top inside the 600 mm edge; "face" = under the rail's drawn face; deepest mm
in brackets; 450 points a tick on film, 229 on rough.
SEED 1987, the top up's 24 ticks (68,312 to 68,335; 93,680 to 93,703) and the 7 of the idle before:
    read         idle top / face     steps 0 to 5 top / face   hand_R over 740, steps 0/1/2/3       longest step
    film ante    2 (1.7) / 2 (0.3)   0 / 0                     +68.8 / +92.5 / +115.6 / +128.2      55.8 mm (68,316)
    film call    2 (1.4) / 0         0 / 0                     +68.8 / +95.4 / +115.6 / +128.2      56.6 mm (93,684)
    rough ante   2 (0.1) / 0         0 / 0                     +67.2 / +90.1 / +115.4 / +127.7      55.9 mm (68,320)
    rough call   0 / 0               0 / 0                     +67.9 / +95.2 / +115.4 / +127.7      56.9 mm (93,684)
SEED 3, ticks 28,615 to 28,800 (186): 0 by both counts on 186 of 186 ticks, film and rough: the top up's 24
(28,624 to 28,647), the way home's 20 (28,732 to 28,751) and the other 142. hand_R on steps 1, 2, 3: +91.9, +115.6,
+128.2 (film) and +90.1, +115.4, +127.7 (rough). The wrist's longest step 57.8 mm at tick 28,732 on both; 0 ticks over
60.0 mm. The top up's steps 54.3, 55.3, 50.9, 47.4, 44.5 mm (film) and 53.7, 56.0, 50.8, 47.4, 44.5 mm (rough), and
54.2 mm into the ante. The way home's wrist: 568.0 mm / +66.6 at 28,732, 616.2 / +69.9, 649.5 / +69.8, 661.9 / +70.0.
BESIDE beff21c1 (prints of 45.36 and 45.40, compared line by line by a few lines of python): on all six reads hand_R
and the wrist's step differ by 0.0 mm on every tick (36, 36, 36, 36, 186 and 186 ticks) and the action's and clip's
names on none; the counts are the same on every step and in the idle.
BESIDE 0743e0b4 (45.40; and for seed 3 my rough print n.0743e0b4.s3.Vince.txt, ticks 28,600 to 28,700):
- seed 1987: 0743e0b4 has 91, 165, 59 (film ante), 72, 155, 62 (film call), 61, 97, 32 (rough ante) and 46, 91, 32
  (rough call) points under the top on steps 1 to 3 (20.2 mm at the deepest) and 1 point on step 0 of film ante; here 0.
  The idle is the same. The wrist's longest step 53.0 and 52.4 mm there, 55.8 to 56.9 mm here.
- seed 3, rough: 0743e0b4 has 6, 77, 26 of 229 points under the top on steps 1 to 3 (15.0 mm); here 0. The top up's
  steps there 52.4, 51.9, 51.6, 49.9, 44.5 mm and 54.2 into the ante; here 56.0 mm at the most.
- NOT READ on 0743e0b4 by my probe: seed 3 on film; the way home of seed 3 on either tier (my print ends at 28,700).
SECOND ROAD (road2.py / road2r.py, the table's file read straight, the rail's mesh alone), ticks with a point under:
seed 1987 film ante 7 of 36 (0.3 mm, the idle's 7), the other three 0 of 36; seed 3 film 0 of 186, rough 0 of 186.
FORECAST 45.44: (a), (b), (c), (d), (e), (f), (g), (i), (j), (k) HELD. (h) FELL: I forecast the way home on film NOT 0
(2 points under the rail's drawn face on 8 ticks, as scratch 6f4e741c read); it reads 0 by both counts on 20 of 20
ticks. Written down as fallen; the next start went on. No cause named beyond the print: the way home's wrist here is
beff21c1's to 0.0 mm on the 20 ticks.

### 45.46 (B7188 (3)): MY HOLDING, two lines
1. By my casts the rise alone on the joined line's top does for Vince's top ups what beff21c1 did: on both top ups of
   seed 1987 and the top up of seed 3, film and rough, 0 points by both counts on every one of the top up's ticks,
   and the wrist the same as beff21c1's to 0.0 mm on all 516 ticks read.
2. Nothing of his reads worse with it on the ticks read: no wrist's step over 60.0 mm (57.8 mm at the most, where
   0743e0b4's top ups step 53.0 mm at the most, so 3 to 4.5 mm longer and under the bar's number), the idle as found
   (2 points, 0.3 mm), the way home after seed 3's ante 0; NOT READ: any other night, man or tick, and any test of
   record by me (his are STATED). A read on scratch calls no bar MET.

### 45.47 (B7197 (4)): WHAT IS OPEN IN MY OWN PIECE, on paper, no start. Worst first as the seat sees it; and my pick
WHERE THE NUMBERS COME FROM: my NOT MET list as mailed 1:33:18 PM. Each number was MEASURED when first read and is
NOT RE-READ for this paper. THE SEAT MEASURE: for none of the seven do I hold a read from the seat's eye (px in a seat
picture or an angle); what I hold is mm in the world and on how many nights or things. The seat's px is NOT READ for
each, and I say what one seat read would take. The order is mine, by the mm and by how often it is drawn; it is a
holding, not a measure. The men's hands under the top (Vince's, Donnie's top ups) are the men's piece and not in it.
1. THE TOP-UP STACKS AND THE PAYMENT'S MONEY GO WITH NO HAND. In the world: no hand is stated at Vince's or Donnie's
   top-ups (69 stacks on seeds 4, 10, 20 of 0743e0b4); 130 of 130 stacks that came into the world on the spans read
   were first at the stand-in point; Sal's top-up stacks go 8 ticks before their stated touch, his hold 62.1 mm at
   the least from their middles; Sal's ante beside a top-up goes with no hold within 143 mm; the payment's money
   leaves on the game's tick and not with his hand. How often: every top up read. Seat: NOT READ.
   WHAT IT WOULD TAKE: it is not the table's alone. By sum a stack begun at the wrist lands 15 to 19 ticks after the
   given ends, and Donnie's crosses the edge 55.7 to 69.6 mm under the felt's top; so it wants the men's clip or
   reach as well, which I may not touch. From me: a paper of the table's half (where a top-up stack is first drawn
   and on which tick it leaves, src/scenes/table alone), then one scratch trial with its forecast; the men's half
   through the lead. Cost of my half: UNKNOWN till that paper.
2. THE KEYS DRAWN APART FROM THE WORLD ON A LOST NIGHT. 36 of 36 lost nights of seeds 1 to 96 on scratch e6404835:
   92.1 mm riding on 29; 287.9 mm standing on 7 (seeds 11, 14, 16, 27, 36, 82, 96), where they then go with his hold
   up to 263.8 mm from them. Row 8 / P8 red by name on scratch (8.57 mm against 60). Seat: NOT READ.
   WHAT IT WOULD TAKE: the lead ruled it found, not mended; line 299 stays; way (iii) is closed on paper; way C is on
   paper. A new way wants the lead's word first; then one scratch trial in src/scenes/table/keysend.ts, forecast
   first, and the 7 standing nights read again (seven whole-night starts) with the keys' three row files.
3. THREE CARDS OF SAL'S DEAL LEAVE WITH NO HAND AT THEM (FOUND FAULT by name, B6121 (4)): seed 21, card.6, card.17,
   card.47, ticks 7,385, 7,391, 7,397; 316.8 mm at the touch on 0743e0b4. One night of those read. Seat: NOT READ.
   WHAT IT WOULD TAKE: no new build. Scratch 3370f4c6 and fe5aba7b stand on 0743e0b4 (MEASURED by git today) and
   read bars 1 to 8 MET; bar 9 is NOT MET by its letter (2 names against 1). It wants the lead's ruling on bar 9's
   letter and his word to offer; then the checks of record on it, one start at a time.
4. STEPS OVER 60 MM ON THE JOINED LINE. Fan down: 2, 3 and 7 steps on seeds 4, 10, 16 of 0743e0b4 (0 on the fan
   trial, scratch only); 61.7 mm on seed 17 in Sal's "gather the cards" (mended on scratch 94f55891 only); 62.2,
   62.2, 64.1, 61.4 mm on seeds 10, 11, 15 and 62.2 mm on seed 21; 60.5 mm on seed 22; 66.2 mm on seed 18; 65.2 mm
   on seed 10. Each is 0.5 to 6.2 mm over the bar's number, on one tick. Seat: NOT READ.
   WHAT IT WOULD TAKE: 94f55891 stands on 0743e0b4 and holds two of the mends; its own reds (35 steps over 60 mm on
   9 of 24 nights, tests/table.fandown red by name) stand against offering it as it is. A paper first: which of the
   mends can be carried one by one, each a scratch commit with its row.
5. THE KEYS END ON A PILE OR A CARD at the kept place (6.00 mm on a made-up pile; 0.30 mm on a single card); a
   thing at the kept place on 0 of 36 lost nights read. Seat: NOT READ; a made-up case, not drawn on a night read.
6. THE CAMERA BY THE FLOOR on 1 of 60 kept tables (seed 4, tick 3,600): a take of my still tool, not the seat's eye.
7. NOT DRAWN TODAY: the six-falls flag stays OFF, the let-go tick and T's three rolls NOT MET by name; the tracked
   hand and the headset UNKNOWN. Nothing of them is seen from the seat while the flag is OFF.
ONE SEAT READ, what it would take, for any one of 1 to 4: the two starts of 45.23 to 45.27 (the take of one tick,
about 15 s, bound 19; one film draw from the seat, 1,280 x 720, whose first try ended by its bound and whose second
was made), a picture of about 0.1 MB on my stills branch, no head in it by the crop or the line on heads says so.
MY PICK: 3, Sal's deal. It is the one FOUND FAULT by name in my piece, it is the table's alone
(src/scenes/table), its mend already stands on the joined line's top with bars 1 to 8 read MET on scratch, and it
costs no build: a ruling on bar 9's letter and the checks of record. Second, if the lead would rather the commonest
sight: the paper of the table's half of 1, no start. I hold no number that says 3 is worse at the seat than 1 or 2;
by mm and by how often 1 and 2 are worse, and neither is the table's alone or free of a ruling that stands.
A read on scratch calls no bar MET. Nothing named, offered or laid; no src or test of record changed.

### 45.48 (B7207 (2)): FORECAST for the seat read of Sal's deal, pushed before any start
WHAT: one moment, from the seat's eye, on 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5 (before) and on
fe5aba7bfb35c168a4a0bf6d336a1036f55a5bb9 (after; my pick of the two scratch commits, said 2:23:04 PM: neither
stands on the other, and fe5aba7b is the one that stands on 0743e0b4). FOUR STARTS, one at a time, nothing beside a
draw: on each tree the take of one tick (t3.sh), then one film draw at 1,280 x 720 from the seat (d3.sh).
THE MOMENT: hand.whole, seed 21, the sound's list NOT read (as the row tests/table.handsteps.moreseeds has it),
tick 7,392, card.6. WHY: card.6 is the first of the three to leave (tick 7,385 on both trees), and at 7,392 it is
near the top of its way in the air on 0743e0b4, the farthest it gets from the deck before it starts down, with
card.17 one tick off the deck and card.47 still on it; so one still has all three states.
CAVEAT, said before the start: this state arises with silent lengths (the list not read). The page reads the list.
My counts of Dec 11 of stamps with an action begun on first less one, seeds 1 to 24: 3 (hand.whole, silent), 0
(hand.whole, list read), 46 (night.first, silent), 12 (night.first, list read). None of the 12 has a seat read,
and this read is not one of them. The page is opened at night.first and draws this one state from the take.
TOOLS (changed from this morning's; kit/notes/b7207/tools, commit before this one): zz_dealtake.test.ts sha256
37eab50a754a00ead7a8e51eabcac6d37f7962c1a51124fe77d1de1d6d54eeea (zz_paytake with ZZ_PRESET=hand.whole, the list
not read, the three cards' rows printed, stepping ended at the tick); still-file.deal.mjs sha256
f0f46eec3191429bffcd6ede4d24bc75b530ffca7882726ecc8c2a3dcab77667 (still-file.hand.mjs, the page opened at the
take's pagePreset); t3.sh, d3.sh (gates: / free and memory available each at or over 1,640 MB, no run alive; the
draw stops under 1,600 MB).
BY FILE (my rough-tier prints of Dec 11, /dev/shm/b6484/zz_s21men.men.on0743e0b4.log and .onfe5aba7b.log), tick 7,392:
- 0743e0b4: card.6 drawn at (-144.0, 802.6, -215.8) mm, in the air, Sal's R hold 345.2 mm and L hold 384.7 mm
  from it, stamped "puff his cigar", no giver's steps; card.17 at (-55.9, 775.6, -332.3); card.47 on the deck at
  (-27.0, 747.7, -367.0).
- fe5aba7b: card.6 at (41.6, 805.6, -552.2) mm, L hold 25.9 mm from it, stamped "deal the draw", touch 7,376,
  let-go 7,416; card.17 at (41.6, 807.7, -552.2); card.47 at (41.6, 812.5, -552.2).
PX BY SUM (this morning's camera file, seat eye (0, 1,200, 898) mm; check: Donnie's hand_R falls at (920, 321) as
read this morning): 0743e0b4 card.6 at px (576, 292), card.17 (617, 287), the deck (629, 295); fe5aba7b the three
cards at about (654, 251). 63 mm across at card.6 is 27.6 px.
THE BOX: x 500 to 700, y 220 to 340 (200 x 120 px); at three times 600 x 360.
SECONDS: each take about 15 s, bound 19 s. Each film draw about 125 s, bound 156 s (this morning: page open 10 to
42 s, draw 79 to 90 s, 116.35 s whole; 156 = 1.25 x 125 to the second below).
FORECAST:
(a) each take: exit 0, 1 passed, inside 19 s; the probe taken out after, status 0 lines.
(b) each film draw: exit 0, inside 156 s, one picture and its record, the record naming the full commit, changes 0.
(c) the hook's SEEN line for card.6: drawn within 1.0 mm of (-144.0, 802.6, -215.8) on 0743e0b4 and of
    (41.6, 805.6, -552.2) on fe5aba7b. 7 in 10: the page draws one state from a take; my prints drew tick by tick.
(d) on 0743e0b4 the still has a card about px (576, 292) with no hand at it; on fe5aba7b the still has felt there
    and the cards at Sal's left hand about (654, 251). What a px "is" is my reading of the picture, STATED.
(e) in the box, px whose value differs by over 30 on a channel between the two stills: at least 200 in the
    60 x 60 px around (576, 292); and outside the box, over the whole frame, fewer than in the box. 6 in 10 for
    the second half: Sal's arms move too, and the film tier's samples differ from draw to draw.
(f) disk: / free at the least 1,930 MB or over through each draw.
A start ended by its bound, or a film draw that does not exit 0, stops me and is mailed at once; no second try.
A read on scratch calls no bar MET. Nothing named, offered or laid; no src or test of record changed.

### 45.49 (B7207 (2)): READING of the seat read of Sal's deal. All six forecast lines HELD but one word of (d)
B7220 (2:37 PM): fe5aba7bfb35c168a4a0bf6d336a1036f55a5bb9 stands as the after.
STARTS (MEASURED): four, one at a time, nothing beside a draw; prints kit/notes/b7207/facts.
| tree | start | exit | seconds (forecast; bound) | / free MB |
| 0743e0b4 | take, tick 7,392 | 0, 1 passed | 8.36 (15; 19) | 1,949 |
| 0743e0b4 | film draw | 0 | 132.34 (125; 156); page open 25.0, draw 104.59 | least 1,938, after 1,949 |
| fe5aba7b | take, tick 7,392 | 0, 1 passed | 8.64 (15; 19) | 1,949 |
| fe5aba7b | film draw | 0 | 112.80 (125; 156); page open 30.7, draw 78.89 | least 1,938, after 1,949 |
Each record names its full commit with changes 0. Takes: sha256 067216f9... (0743e0b4), 2fbc61bb... (fe5aba7b).
Stills (PNG, on /dev/shm): sha256 1276d613e391a8eca2c24d5ddc6f5717f396bef1e15f5841303230117a40a532 (0743e0b4),
a26f5fcfd0bc4601c2e64ab8c31cefcadd21a1ec70570f0385b85c7128172bed (fe5aba7b). The camera file is the same on both
and the same as this morning's, byte for byte.
(a), (b) HELD. (f) HELD (1,938).
(c) HELD: the page drew card.6 at (-144.0, 802.6, -215.8) mm on 0743e0b4 and at (41.6, 805.6, -552.2) mm on
    fe5aba7b, the forecast's numbers to 0.0 mm. The world's own place of card.6 in both takes is the same
    (-144.0, 802.6, -215.8); its stamp reads "by puff his cigar since 7352 cut 7356" on 0743e0b4 and "by deal the
    draw since 7356 cut null" on fe5aba7b. Sal's hand_R is drawn at (-48.3, 1023.3, -505.3) mm on both.
(e) HELD: px differing by over 30 on a channel between the two stills: 1,656 in the whole frame, 1,656 of them in
    the box and 0 outside it; 978 in the 60 x 60 px around (576, 292) (forecast at least 200); 85 in the 60 x 60
    around (654, 251). They lie in x 559 to 666, y 247 to 324. Outside the box the two stills are equal px for px
    (0 px differ at all; 1,946 differ at all in the frame). SECOND ROAD (ImageMagick: difference, the largest
    channel, threshold 30 of 255): 1,656, 1,656, 978 and 85.
(d) first half HELD, one word FELL. On 0743e0b4 the px (576, 292) is (158, 80, 70), the card backs' colour, and by
    my reading of the picture (STATED) two cards are drawn in the air there, between the deck and the money on
    the felt's far left, with no hand at them; Sal's hands are up at his chest. On fe5aba7b the px (576, 292) is
    (196, 137, 76): by my reading NOT felt, as I forecast, but the money stack that stands behind where the card
    was; the deck lies whole on the felt, no card is in the air, and a card's edge is drawn at Sal's hand about
    px (654, 251). My miss: I did not look what stands behind the card from the seat.
NOT READ: any other tick, card, seed or eye; the same moment with the list read (it does not arise there by my
counts of Dec 11); the rough tier from the seat; whether the card at his hand is seen as held (85 px differ there).
No look is called. A read on scratch calls no bar MET. Nothing named, offered or laid.

### 45.50 (B7207 (3)): FORECAST for the checks of record on fe5aba7b, pushed before the first start
WHICH ROWS (B7220): on fe5aba7bfb35c168a4a0bf6d336a1036f55a5bb9, clean, each its own start, one process at a time,
shortest first; runner kit/notes/b7207/tools/k.sh with k1.list, k2.list, k3.list; the list stops at the first exit
that is not 0. The type check; the 13 files of bar 6 that are in that tree; then the table's group.
NOT IN THAT TREE, so NOT RUN: tests/table.handsteps.moreseeds (4 rows) and with it the seed 21 row; and
tests/table.gatherslot. So no check of record on this tree reads the fault of seed 21; my probe and the seat read do.
SECONDS: forecast = the file's Duration of Dec 11 on 3370f4c6 and 3 s more (the group: Dec 11 on fe5aba7b itself,
703.05 s, and 7 s more); bound = 1.25 times the forecast, to the second below.
| start | forecast | seconds | bound |
| the type check (`npx tsc --noEmit`) | exit 0, 0 lines | 6.4 | 8 |
| tests/men.followhand | 5 of 5 | 8 | 10 |
| tests/men.reachlook | 2 of 2 | 16 | 20 |
| tests/table.turnshort | 2 of 2 | 37 | 46 |
| tests/scene.sal.b931-gather | 6 of 6 | 41 | 51 |
| tests/table.handsteps | 16 of 16 | 42 | 52 |
| tests/table.touchtick | 5 of 5 | 46 | 57 |
| tests/scene.sal.b720-hand-rule | 5 of 5 | 48 | 60 |
| tests/scene.sal.handsteps | 10 of 10 | 78 | 97 |
| tests/table.touchlate | 6 of 6 | 104 | 130 |
| tests/table.twonights | 2 of 2 | 201 | 251 |
| tests/men.sip | 5 of 5 | 236 | 295 |
| tests/men.reach | 10 of 10 | 319 | 398 |
| tests/men.moneyhand | 15 of 15 | 465 | 581 |
| the table's group (`npx vitest run --project unit --project nights tests/table.`) | 85 files, 1,046 passed, 1 expected fail, 0 red | 710 | 887 |
By sum 2,357 s, about 40 minutes. ODDS: the group and the five tests/table.* files green, 9 in 10 (the group was
green on this very commit on Dec 11). The eight men.* and scene.sal.* files: NOT READ on this tree before; green
on 3370f4c6 on Dec 11; 8 in 10 each on the rows, 7 in 10 that each ends inside its bound (the two shortest have
2 s of room).
A red row, or a start ended by its bound (exit 124), stops the list; said as a red with its line and number and
mailed at once; no second start. No test line is changed; no bar moves. Scratch: no bar is called MET.

### 45.51 (B7207 (3)): READING of the checks of record on fe5aba7b. 15 starts, each exit 0 inside its bound; 0 red
On fe5aba7bfb35c168a4a0bf6d336a1036f55a5bb9, clean (changes 0 before each), one process at a time, 2:40:28 to
3:20:07 PM; the list did not stop. / 1,947 or 1,948 MB and memory available 7,427 MB or more at each line. Prints:
kit/notes/b7207/facts/k.*.out.txt (the group's gzipped). MEASURED:
| start | read | exit | seconds (forecast; bound) |
| the type check | 0 lines | 0 | 5.64 (6.4; 8) |
| tests/men.followhand | 5 passed of 5 | 0 | 8.02 (8; 10) |
| tests/men.reachlook | 2 of 2 | 0 | 15.43 (16; 20) |
| tests/table.turnshort | 2 of 2 | 0 | 35.47 (37; 46) |
| tests/scene.sal.b931-gather | 6 of 6 | 0 | 40.68 (41; 51) |
| tests/table.handsteps | 16 of 16 | 0 | 43.94 (42; 52) |
| tests/table.touchtick | 5 of 5 | 0 | 46.54 (46; 57) |
| tests/scene.sal.b720-hand-rule | 5 of 5 | 0 | 47.22 (48; 60) |
| tests/scene.sal.handsteps | 10 of 10 | 0 | 78.95 (78; 97) |
| tests/table.touchlate | 6 of 6 | 0 | 103.64 (104; 130) |
| tests/table.twonights | 2 of 2 | 0 | 201.18 (201; 251) |
| tests/men.sip | 5 of 5 | 0 | 234.49 (236; 295) |
| tests/men.reach | 10 of 10 | 0 | 328.61 (319; 398) |
| tests/men.moneyhand | 15 of 15 | 0 | 479.59 (465; 581) |
| the table's group | 85 files passed of 85; 1,046 passed, 1 expected fail, of 1,047 | 0 | 671.47 (710; 887) |
By sum 2,340.9 s (forecast 2,357). Every forecast line HELD. SECOND ROAD: the 13 files' rows by sum 89 (5, 2, 2, 6,
16, 5, 5, 10, 6, 2, 5, 10, 15); the group's file count against the tree and against the print's pass marks is in
this commit's message.
BESIDE (MEASURED): while tests/scene.sal.b931-gather ran I wrote git objects for the stills commit (no file of the
tree touched; status 0 before the next start). Its seconds read 40.68 against 41.
NOT IN THAT TREE, NOT RUN: tests/table.handsteps.moreseeds (the seed 21 row) and tests/table.gatherslot.
NOT RUN: any other test of record (the whole run, the browser list, the other owners' files).
These greens are on scratch: no bar is called MET by them. Nothing named, offered or laid.
SECOND ROAD on the group's files (MEASURED): fe5aba7b's tree holds 87 files tests/table.*.test.ts; the group's print
has a pass mark on 85; the 2 not in the group are tests/table.far.browser.test.ts and
tests/table.wholehand.browser.test.ts, which the two projects named do not take. NOT RUN: those two browser files.

### 45.52 (after B7207): THE NEXT, on paper, no start: the same fault where the page reaches it (the list read)
WHY: today's seat read is of a state that arises with the list NOT read. The page reads the list. BY FILE (my
dumps of Dec 11, /dev/shm/b6484/dump.night.list.on0743e0b4.jsonl and .onfe5aba7b.jsonl, 42,074 stamp rows each,
night.first, seeds 1 to 24, the list read; read again today, no start): on 0743e0b4 the stamp takes an action
begun on first less one on 12 things, all Sal's, in 4 moves:
| seed | first tick | things | kind | stamped on 0743e0b4 | stamped on fe5aba7b |
| 4 | 51,641 | card.4, card.35, card.14 | deal | "puff his cigar" since 51,640, cut 51,644 | "deal the draw" since 51,644, cut 51,724 |
| 10 | 10,745 | stack.Sal.9 | ante | "puff his cigar" since 10,744, cut 10,748 | "ante" since 10,748, cut 10,800 |
| 10 | 23,637 | card.38, card.46, card.7, card.8, card.49 | fold | "idle" since 23,636, cut 23,640 | "fold" since 23,640, cut 23,688 |
| 16 | 132,245 | card.34, card.24, card.20 | deal | "puff his cigar" since 132,244, cut 132,248 | "deal the draw" since 132,248, cut 132,328 |
The other three counts, read again from the dumps: hand.whole with the list read 0 of 1,342 rows; night.first
silent 46; hand.whole silent 3 (seed 21's three).
SEAT MEASURE: NOT READ for any of the four. The dumps hold the stamps, not where a thing is drawn or where his
hold is; so I cannot say from them which is the worst from the seat, nor that any is seen.
WHAT IT WOULD TAKE, in starts (none taken):
1. A print first, rough, no picture: the things' drawn places and Sal's two holds tick by tick over the move, on
   0743e0b4 and on fe5aba7b: my probe zz_s21men with its night begun as night.first with the list read (one line
   of the probe; the probe is outside the tree). By the take's seconds today (38,876 ticks in 12.6 s with the
   list read, without a drawn man) and the probe's of Dec 11, about 60 s for seed 10 to tick 23,700 and about
   130 s for seed 4 to tick 51,750, each tree. Two starts a move.
2. Then the seat pair as today: a take and a film draw on each tree at the tick the print names: four starts,
   about 15 s and 125 s each.
MY PICK, if the lead wants one: seed 10's fold at 23,637 first (five cards, a kind the seat has not seen, the
shortest way to its tick), with seed 10's ante at 10,745 read in the same print (the same night, no start more);
then seed 4's deal. 6 starts for the first, by the list above.
NOT A PICK OF MINE: anything on fe5aba7b's standing. It is scratch; bar 9 by its letter and the ruling on it are
the lead's.

### 45.53 (after 45.52): READ BY CODE AND BY SUM, no start: what each tree draws the 12 things by, and a finding by the way
WHY: 45.52 could not say what the 12 stamps change as drawn. This reads the code of 0743e0b4 and fe5aba7b (their
diff under src is 4 lines of src/scenes/table/handsteps.ts; src/scenes/table/onmove.ts, src/scenes/sal/built/
handsteps.ts and src/scenes/sal/built/record.seated.film.json are the same blobs on both, MEASURED by git rev-parse)
and reckons Sal's giver's ticks from the record's keys. No start, no build. Tool: kit/notes/b7207/tools/
cutcount.py.txt (sha256 763c16cb...); print: kit/notes/b7207/facts/cutcount.out.txt.
BY CODE (read, not run):
- 0743e0b4: each of the 12 is stamped on its first tick with "puff his cigar" or "idle". Sal's giver answers null
  for those (their clip is an idle one, not a tracked one); the stamp was written on `first`, so `aloneSteps` is
  null too; `stepsOnMove` is null and the thing is drawn where the world has it from `first` on, with no hand's
  steps. The same road as seed 21's three cards (MEASURED Dec 11: "no giver's steps").
- fe5aba7b: the stamp waits 3 ticks (the thing stands where it lay), is written with the kind's own action, and the
  giver answers; the thing stands till the touch, rides his hold, and goes at the let go or at the cut.
BY SUM (the giver's rule and the record's keys; clips by `playedFor`), fe5aba7b, the list read:
| seed | things | clip | touch | let go | the stamp's cut |
| 4 | card.4, card.35, card.14 | deal-the-draw.1 | 51,664 | 51,704; 51,732; 51,764 | 51,724 |
| 10 | stack.Sal.9 | push-a-bet.3 | 10,768 | 10,796 | 10,800 |
| 10 | card.38, .46, .7, .8, .49 | fold.2 | 23,656 | 23,684 | 23,688 |
| 16 | card.34, card.24, card.20 | deal-the-draw.1 | 132,268 | 132,308; 132,336; 132,368 | 132,328 |
The stack's row is the giver's alone; a stack's touch can be named by its man's scene as well, NOT READ here.
SECOND ROAD for the reckoning: seed 21 on fe5aba7b, the list not read. By sum: touch 7,376; let go 7,416, 7,444,
7,476. My print of Dec 11 (zz_s21men.men.onfe5aba7b.log) has "steps touch 7376 letGo 7416", "letGo 7444",
"letGo 7476" for card.6, card.17, card.47. Equal, 4 of 4 numbers.
WHAT IT DOES NOT SAY: where a thing is drawn on any tick of the 4 moves, or from which tick the two trees differ.
On seed 21 the first step of card.6 is on tick 7,385 on both trees (32 ticks after `first`). NOT READ for the 12.
A FINDING BY THE WAY (BY SUM over BY FILE; not a red of any check of record; whether it is a fault is the lead's):
on both trees, Sal's dealt and folded cards whose let go by his giver comes after his action ends are cut: by the
reader (`placeOnMove`) such a card goes alone from his hold on the tick of the cut. Counts, night.first, seeds 1
to 24, the list read, 0743e0b4 (fe5aba7b in brackets where it differs):
- "deal the draw": 1,665 of 2,669 cards (1,669 of 2,675), the cut up to 40 ticks before the let go;
- "dealer draws": 536 of 903, up to 40 ticks;
- "fold": 240 of 675 (240 of 680), up to 20 ticks;
- "deal" (the first deal): 0 of 8,200.
His "deal the draw" and "dealer draws" last 80 ticks on every stamp of the dump (2,669 and 903) and the clip lets
the 2nd and 3rd card go 88 and 120 ticks in; so every card after the first is cut (875 + 790 and 272 + 264; of the
first cards 0 of 1,004 and 0 of 367), and the 2nd and 3rd of one draw go on the same tick. His "fold" lasts 36 or
48 ticks; fold.1 lets go 56 ticks in (195 of 195 cut), fold.2 and fold.3 44 ticks in (20 and 25 cut, the 36s).
BY FILE, one case: seed 21 on fe5aba7b (Dec 11 print, rough): card.17 and card.47 ride his hold to tick 7,436,
both "goes" from 7,437 with cutAt 7,436, first steps 48.7 and 48.3 mm, from (54.1, 813.6, -560.6) and
(54.1, 818.4, -560.6) mm; their let go by the giver is 7,444 and 7,476.
For stacks (ante, bet, call) the tool prints counts too; I do not carry them: the men's scene can name a stack's
touch, let go and cut, and my sum does not read that.
NOT READ: the seat's px for any of it; whether Sal's drawn hand is still at the cards on the tick of the cut.
A read on scratch calls no bar MET. Nothing named, offered or laid; no src or test of record changed.

### 45.54 (after 45.53): BY FILE, no start: where Sal's drawn hold is when the two cut cards go (one of 45.53's NOT READ)
From my print of Dec 11, zz_s21men.men.onfe5aba7b.log (rough, hand.whole, seed 21, the list not read), its ZZH rows
(the drawn card to Sal's drawn L hold; MEASURED then, read again now):
| tick | Sal doing | card.17 to his L hold | card.47 to his L hold |
| 7,435 | "deal the draw" since 7,356 | 51.1 mm | 49.5 mm |
| 7,436 (the cut) | "idle" since 7,436 | 48.6 mm | 47.1 mm |
| 7,437 (both "goes") | "idle" | 43.4 mm | 38.6 mm |
| 7,438 | "idle" | 76.5 mm | 71.6 mm |
| 7,440 | "idle" | 152.4 mm | 147.4 mm |
| 7,444 | "idle" | 296.2 mm | 287.4 mm |
For card.6, let go by the giver on 7,416 with no cut: 59.6 mm on 7,415, 66.0 mm on 7,416, 56.3 mm on 7,417.
So in this one case the two cut cards leave from within 48.6 mm of his drawn L hold, as near as card.6 is at its
own let go; his action on that tick is "idle". One case, rough, the list not read; with the list read NOT READ.
The seat's px NOT READ. A read on scratch calls no bar MET. Nothing named, offered or laid.

### 45.55 (after 45.54): TOOLS MADE READY, NOT STARTED, for the print 45.52 names (if the lead gives the word)
kit/notes/b7207/tools (the commit before this one): zz_listmen.test.ts.txt, sha256 bd34c442... (my probe zz_s21men of
Dec 11, sha256 f52b9f29..., with four changes: the night's preset read from ZZ_PRESET; the printed ticks from ZZ_WIN
as a list of spans; with ZZ_TO said it ends there with a ZZE line and no row's asserts, so a whole print exits 0;
the Dec 11 probe exited 1 by the row's asserts) and p3.sh, sha256 510d2654... (the gates of t3.sh: the named commit
with the one probe, no run alive, root's free and memory's available each at or over 1,640 MB; a bound by timeout).
NOT RUN: neither file has been started, type-checked or run in any part; that the probe runs at all is UNKNOWN.
BY SUM, seconds, for a forecast when one is owed: my Dec 11 whole-night rough runs drew seed 10's 100,208 ticks in
294.9 s and seed 4's 133,336 in 410.1 s (2.94 and 3.08 ms a tick, every thing as drawn, the list read); so seed 10
to tick 23,720 about 70 s and about 75 s with the scene's load, bound 93 s; seed 4 to 51,790 about 160 s and
about 165 s, bound 206 s. (45.52 said about 60 and 130 s, from the take's seconds; these are from the same kind
of run and stand in their place.)
No start without the lead's word; a forecast pushed first. Nothing named, offered or laid.

### 45.56 (B7252 (2)): THE COMMIT WITH handsteps.ts ALONE, made with no start, not offered
741d931e3c82428a8cfb9c5d5f8138e36c8022ca, parent 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5, pushed to my branch
agent/blender-table-trial-stampalone0743. Made by git alone (read-tree of 0743e0b4, one blob set, commit-tree); no
file of the worktree touched. MEASURED by git:
| | 741d931e | fe5aba7b | 0743e0b4 |
| git diff --stat against 0743e0b4 | 1 file, 2 in, 2 out: src/scenes/table/handsteps.ts | 2 files | - |
| src (tree) | e82f1f9a576fd5f9b8f9b649f0050bd58878b9f3 | e82f1f9a576fd5f9b8f9b649f0050bd58878b9f3 | 50ae684ddd42a0bdef84628f4784fef3b9b4a1d8 |
| tests (tree) | 165857a128965b45e1b2f3848811363e52d8e56d | 165857a128965b45e1b2f3848811363e52d8e56d | 165857a128965b45e1b2f3848811363e52d8e56d |
| src/scenes/table/handsteps.ts (blob) | e59e3beae261aba58ef9f72e6f69270e8baa0d1a | e59e3beae261aba58ef9f72e6f69270e8baa0d1a | 11d39dd0c32d2492d38283d1e9151b3777373875 |
| kit/notes (tree) | 8c70bf878f96fd23cc2ad3c488f31bcf8f02b3aa | aa65ac7011a345b0fa4e5f8de00d2940a328f2f2 | 8c70bf878f96fd23cc2ad3c488f31bcf8f02b3aa |
git diff --name-only 741d931e fe5aba7b: one name, kit/notes/table-stamp0743.b6484.md. Every other path is equal.
DOES A CHECK OF RECORD READ kit/notes? BY GREP of 741d931e's text: under tests, 14 lines in 14 files name kit/notes,
each a comment line, 0 lines of code; under src 4 lines (a .md and three comments), 0 of code; vite.config.ts,
package.json, tsconfig.json 0; "table-stamp0743" is named 0 times in tests, src, tools, scripts and the configs.
In the files of the rows I read on fe5aba7b (13 files by name and tests/table.*) the one code line naming kit/ is
a row's title (kit/13-SHOP.md). NOT TRACED: what a row's imports open at run time; a grep reads text, not a run.
SO, by the print: the src and tests trees are equal and no row's text reads kit/notes; the 15 checks read on
fe5aba7b (45.51) carry to 741d931e by the lead's rule in B7252 (2). They were NOT RUN on 741d931e.
Bar 9 by its letter on 741d931e: the diff names src/scenes/table/handsteps.ts and nothing else (MEASURED). The
other clauses of bar 9 (`new WeakMap` count, no import from src/shop, no line in src/hands) NOT RE-READ here.
It is made, not offered. Nothing named or laid.

### 45.57 (B7252 (3)): FORECAST for the first of two starts, pushed before it: seed 10 as drawn, rough, on fe5aba7b
START 1 of 2: `bash /dev/shm/b7207/p3.sh fe5aba7bfb35c168a4a0bf6d336a1036f55a5bb9 93 10
stack.Sal.9,card.38,card.46,card.7,card.8,card.49 10740-10830,23630-23720 23720 s10`. night.first, seed 10, the
sound's list read, rough, every thing drawn each tick, ended after tick 23,720. Probe zz_listmen sha256 9181fbc6...
(set right before any start: night.first begun with autoplay; 45.55's sha is the older file's). The second start,
the same on 0743e0b4, is made only if this print stands, with its own forecast pushed first.
SECONDS: about 75 s; bound 93 s by timeout (93 = 1.24 x 75).
FORECAST:
(a) exit 0 inside 93 s; 1 passed; a ZZE line at tick 23,720 or 23,721; the probe taken out, status 0. 7 in 10: the
    probe has never been run.
(b) the stamps as my Dec 11 dump has them: stack.Sal.9 first 10,745, "ante" since 10,748, known 10,748; the five
    cards first 23,637, "fold" since 23,640, known 23,640.
(c) the steps printed (the giver's): the stack touch 10,768 letGo 10,796; each card touch 23,656 letGo 23,684;
    cutAt null till the cut, then 10,800 and 23,688. (45.53's sums.)
(d) the five cards: "stands", step 0.0 mm, from 23,637 to 23,655; "rides" from 23,656 to 23,684; "goes" from 23,685;
    not cut before the let go. 7 in 10.
(e) at the touch, 23,656, each card is within 100 mm of Sal's drawn L hold. 5 in 10: I hold no number for a fold.
(f) the stack: "stands" from 10,745 to 10,767 by the giver's steps. 6 in 10: Sal's scene can name another tick.
(g) no step of the six things in the two spans over 60.0 mm. 8 in 10.
(h) disk: / free 1,925 MB or over at the end.
STOP: a start ended by its bound, or one that does not exit 0, stops me and is mailed at once; no second try.
A read on scratch calls no bar MET. Nothing named, offered or laid; no src or test of record changed.

### 45.58 (B7252 (3)): the first start's print STANDS (read in full in 45.59); FORECAST for the second start, on 0743e0b4
START 1, MEASURED: commit fe5aba7b, exit 0, 73.358 s (bound 93), 1 passed, ZZE "ended by ZZ_TO at tick 23721",
1,092 ZZP and 1,092 ZZH rows (6 things x 182 ticks), the probe taken out, status 0; / free 1,946 MB before and
after. Print: kit/notes/b7252/facts/p.s10.fe5aba7b.out.txt; its reading by kit/notes/b7252/tools/rd.py.txt in
kit/notes/b7252/facts/rd.fe5aba7b.txt. Forecast 45.57: (a), (b), (c), (f), (g), (h) held; (d) missed in part and
(e) missed (the numbers in 45.59).
START 2 of 2: the same command on 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5:
`bash /dev/shm/b7207/p3.sh 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5 93 10
stack.Sal.9,card.38,card.46,card.7,card.8,card.49 10740-10830,23630-23720 23720 s10`.
SECONDS: about 75 s (start 1 took 73.4 s); bound 93 s by timeout.
FORECAST:
(a) exit 0 inside 93 s; 1 passed; ZZE at tick 23,721; 1,092 ZZP and 1,092 ZZH rows; status 0. 9 in 10.
(b) the stamps: stack.Sal.9 first 10,745 with action "puff his cigar" since 10,744, cut 10,748; the five cards
    first 23,637 with action "idle" since 23,636, cut 23,640. (My Dec 11 dump.) 8 in 10.
(c) the steps printed for these two moves: null, or with no touch and no letGo. No "rides" part for any of the six
    in the two spans. 7 in 10 (45.53, by code).
(d) the five cards leave the fan from 23,638 at 23.6 to 24.7 mm a tick as on fe5aba7b, and are at their lying place
    (drawn to world under 2.0 mm) before tick 23,697, the tick card.38 lies on fe5aba7b. 5 in 10.
(e) the stack: drawn off its first place (-229.0, 767.0, -260.7) before tick 10,768. 6 in 10.
(f) no step of the six things in the two spans over 60.0 mm. 5 in 10: I hold no number for this tree.
(g) disk: / free 1,925 MB or over at the end.
STOP: a start ended by its bound, or one that does not exit 0, stops me and is mailed at once; no second try.
A read on scratch calls no bar MET. Nothing named, offered or laid; no src or test of record changed.

### 45.59 (B7252 (3)): BOTH STARTS READ: seed 10 as drawn, rough, the list read; the ante's stack and the fold's five cards
Both exit 0: fe5aba7b 73.358 s, 0743e0b4 71.561 s (bound 93 each); 1 passed each; ZZE at tick 23,721 each; 1,092
ZZP and 1,092 ZZH rows each; / free 1,946 MB before and after each. Prints and readings in kit/notes/b7252/facts/.
"R" and "L" are the mm from the drawn thing to Sal's drawn R and L holds. For scale, MEASURED in the same prints:
the five cards in his fan at 23,637 are 80.5 to 81.1 mm from his L hold; the lowest y a card lies at is 740.1.
ASKED: where the things are drawn at the touch, the let go and the cut. The giver's ticks are fe5aba7b's steps
(ante: touch 10,768, let go 10,796, cut 10,800; fold: 23,656, 23,684, 23,688). On 0743e0b4 the same ticks are read.
| the ante's stack.Sal.9 | fe5aba7b | 0743e0b4 |
| stamp | "ante" since 10,748, steps 10,768 / 10,796, cut 10,800 | "puff his cigar" since 10,744, no steps, cut 10,748 |
| before the touch | stands at (-229.0, 767.0, -260.7), step 0.0, 10,745 to 10,767 | moves from 10,747, drawn as the world has it |
| at 10,768 | still there; part rides; R 161.5 | (-5.6, 755.0, -35.9), in the air; R 408.5 |
| 10,768 to 10,796 | rides; R 90.1 to 168.7 | at rest from 10,776 at (5.3, 755.0, -24.9) |
| at 10,796 | (-68.7, 785.3, -218.8); R 93.2 | at rest; R 290.4 |
| at 10,800 | (-17.5, 764.3, -84.7), goes; R 230.5 | at rest; R 293.8 |
| at rest from | 10,806 | 10,776 |
| greatest step | 44.0 mm at 10,797 | 27.0 mm at 10,759 |
| the fold's five cards | fe5aba7b | 0743e0b4 |
| stamp | "fold" since 23,640, steps 23,656 / 23,684, cut 23,688 | "idle" since 23,636, no steps, cut 23,640 |
| 23,638 to 23,655 | part "stands", yet each goes 23.6 to 24.7 mm a tick from the fan to a row on z -255.0, y 740.1 to 741.6 | leave the fan the same; drawn as the world has it from 23,654 or 23,655 |
| at 23,656 | in that row, step 0.0, part rides; R 291.4 to 345.0, L 380.9 to 445.7 | in the air on the world's way; R 315.6 to 421.7, L 333.7 to 417.0 |
| 23,656 to 23,684 | rides; R 275.6 to 380.5, L 380.9 to 549.3; drawn y under 740.0 from 23,669; least y 700.7 to 702.2 at 23,680 | at rest from 23,667 to 23,680, card by card; no drawn y under 740.0 |
| at 23,684 | z -37.8, y 705.6 to 707.1; R 326.8 to 336.6, L 392.6 to 455.4 | lying; R 352.3 to 389.8, L 117.6 to 140.7 |
| at 23,688 | goes, y 720.6 to 725.3; R 287.3 to 311.1, L 243.9 to 296.8 | lying |
| at rest from | 23,698 to 23,703 | 23,667 to 23,680 |
| greatest step | 47.7 mm (card.46 at 23,685) | 27.8 mm (card.38 at 23,651) |
| rows with drawn y under 740.0 | 131 (25 to 28 ticks a card, 23,669 to 23,696) | 0 |
FOUND, said as the prints hold it, no cause named:
1. On fe5aba7b each thing has its own action and waits for the touch. But through the fold's ride no hold of Sal's
   is drawn within 275 mm of a card, and the cards are drawn as low as 39.4 mm under the lowest y a card lies at,
   for 25 to 28 ticks each. NOT ON 0743e0b4 (0 rows). 741d931e holds the same src tree as fe5aba7b; not run.
2. On fe5aba7b the ante's stack is 161.5 mm from his R hold at the touch and 93.2 mm at the let go.
3. On 0743e0b4 the stack and the cards go with no hold within 100.0 mm (the stack: 245.5 mm at the nearest) and are
   at rest before the let go tick: the stack 20 ticks before it, the cards 4 to 17 ticks before it.
4. On both trees the cards leave the fan from 23,638 with his L hold going from them (no hold within 100.0 mm from
   23,640 to 23,642 on).
Whether any of the four is seen from the seat: NOT READ. Whether any is a fault is the lead's.
FORECAST 45.57 (fe5aba7b): (a) held; (b) held; (c) held; (d) MISSED in part: "stands" is from 23,638 and the step
is not 0.0 but 23.6 to 24.7 mm; rides and goes held; (e) MISSED: at the touch the cards are 380.9 to 445.7 mm from
his L hold, not within 100; (f) held; (g) held, 47.7 mm; (h) held.
FORECAST 45.58 (0743e0b4): (a) held; (b) held; (c) held: steps null, no "rides" part; (d) held: drawn to world under
2.0 mm from 23,654 or 23,655; (e) held; (f) held, 27.8 mm; (g) held.
SECOND ROAD: the raw rows by rg against the reading: card.38 on fe5aba7b at 23,656 R 345.0 L 380.9; card.49 on
0743e0b4 at 23,656 R 315.6 L 417.0; the stack on 0743e0b4 at 10,768 R 408.5; card.49 on fe5aba7b at 23,680 y 700.7:
4 of 4 equal. Rows under y 740.0 in ticks 23,650 to 23,689 by awk: 105 on fe5aba7b, 0 on 0743e0b4; by the tool
over the same ticks 5 cards x 21 = 105.
NOT DONE: the seat's px of any of this; seeds 4 and 16 as drawn; any other fold or ante; 741d931e run.
A read on scratch calls no bar MET. Nothing named, offered or laid; no src or test of record changed.

### 45.60 (no start): HOW FAR 45.59's FINDING 1 REACHES, by code and by file. It is not fe5aba7b's alone.
45.59 finding 1 (the fold's cards ride with no hold within 275 mm and are drawn under y 740.0) was MEASURED on
fe5aba7b and not on 0743e0b4 FOR SEED 10's FOLD. That fold is the one fold whose stamp differs between the trees.
BY CODE (the same bytes on 0743e0b4 and fe5aba7b: src/scenes/sal tree 135345d1905d892bc679f536308c86b922283546 on
both; the reader's lines from `const inHold` to the end of `placeOnMove` differ on 0 lines):
- the felt's top is y 740.0 mm (config/showcase.json line 624, tableHeightM 0.74; src/scenes/table/layout.ts line
  36). So the 131 rows are under the felt's top, by as much as 39.3 mm.
- a fold stamped "fold" gets Sal's giver's steps: his L hold's baked track of the clip, from the key "cards_low" to
  the toss, shove or lay (src/scenes/sal/built/handsteps.ts, "5. FOLD").
- while it rides, the reader draws the thing at the hold's place plus where the thing lay at the touch measured
  from the hold at the touch (`inHold`; "It does not jump to the hold"). The table's own word for a giver
  (handsteps.ts line 68) is that at the touch the hold is within 30 mm of where the thing lies.
- the print: at the touch the cards lie 380.9 to 445.7 mm from his drawn L hold, and from the touch to the let go
  each card's drawn place moves by (-134.8, -34.6, +217.2) mm, the same for all five (y: -34.5 to -34.6 by the print's rounding).
BY FILE (my Dec 11 dumps of the stamps, seeds 1 to 24, the list read): Sal's folds on 0743e0b4 are 136 moves, 680
things: 135 moves (675 things) stamped "fold" (variant 0: 39, 1: 53, 2: 43) and 1 move (5 things) stamped "idle",
seed 10's. On fe5aba7b all 136 moves (680 things) are stamped "fold" (variant 1: 54).
SO, by code and by file, NOT MEASURED as drawn: on 0743e0b4 the other 135 of Sal's 136 folds go by the same reader
and the same giver as seed 10's fold does on fe5aba7b. What fe5aba7b changes is that seed 10's fold goes that way
too. Whether those 135 are drawn under the felt's top on 0743e0b4: NOT READ; no fold stamped "fold" was in the two
prints of 45.59, and I hold no other print of one.
Whose it is to mend, if it is a fault, is the lead's to say: the giver is under src/scenes/sal, not the table's.
I mail no owner. Nothing named, offered or laid; no src or test of record changed.
A START THAT WOULD READ IT, not made, the lead's to grant: by the Dec 11 dump the earliest of Sal's folds stamped
"fold" on 0743e0b4 is seed 8, first tick 5,706, variant 1, "fold" since 5,708 to 5,756, cards 7, 21, 37, 47, 48. The
probe to tick 5,800 on 0743e0b4: about 22 s by sum (5 s to begin and 2.87 ms a tick, from 45.59's 67.98 s of test
for 23,721 ticks); bound 27 s.

### 45.61 (B7268 (3)): FORECAST for the one start granted, pushed before it: a fold stamped "fold" as drawn on 0743e0b4
B7268 received 5:41 PM MT. ONE start: `bash /dev/shm/b7207/p3.sh 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5 27 8
card.7,card.21,card.37,card.47,card.48 5700-5800 5800 s8`. night.first, seed 8, the sound's list read, rough, every
thing drawn each tick, ended after tick 5,800. Probe zz_listmen sha256 9181fbc6..., the same as in 45.59.
SECONDS: about 22 s by sum (45.60); bound 27 s by timeout (27 = 1.23 x 22).
FORECAST (by the Dec 11 dump for the stamp; by 45.59's print of seed 10's fold on fe5aba7b for the rest: the same
variant, 1):
(a) exit 0 inside 27 s; 1 passed; a ZZE line at tick 5,800 or 5,801; 505 ZZP and 505 ZZH rows (5 x 101); status 0.
    7 in 10: the seconds are a sum, never run to this tick.
(b) the stamp of each of the five: Sal fold, first 5,706, known 5,708, "fold" since 5,708, cut 5,756.
(c) the steps: touch 5,724, let go 5,752 (16 and 44 ticks after the action begins, as in seed 10). 7 in 10.
(d) parts: stands to 5,723, rides 5,724 to 5,752, goes from 5,753.
(e) rows with drawn y under 740.0: 100 to 150 over the five cards. 6 in 10.
(f) least drawn y: 700.0 to 703.0 mm. 6 in 10.
(g) to his drawn L hold at the touch: 350 to 480 mm for each card; at the let go: 360 to 490 mm. 5 in 10: where his
    cards lie on the felt in seed 8 against seed 10 is not read.
(h) no step over 60.0 mm.
(i) disk: / free 1,920 MB or over at the end.
STOP: a start ended by its bound, or one that does not exit 0, stops me and is mailed at once; no second try.
A read on scratch calls no bar MET. Nothing named, offered or laid; no src or test of record changed.

### 45.62 (B7268 (3) and (4)): THE ONE START READ: a fold stamped "fold" as drawn on 0743e0b4, seed 8; and what sets the ride's place
MEASURED: commit 0743e0b4, exit 0, 18.870 s (bound 27), 1 passed, ZZE "ended by ZZ_TO at tick 5801", 505 ZZP and
505 ZZH rows, the probe taken out, status 0; / free 1,945 MB before and after. Print and reading:
kit/notes/b7252/facts/p.s8.0743e0b4.out.txt, rd.s8.0743e0b4.txt.
| Sal's fold, five cards | 0743e0b4, seed 8 (this start) | fe5aba7b, seed 10 (45.59) |
| stamp | "fold" since 5,708, first 5,706, cut 5,756 | "fold" since 23,640, first 23,637, cut 23,688 |
| steps | touch 5,724, let go 5,752 | touch 23,656, let go 23,684 |
| parts | stands 5,707 to 5,723, rides 5,724 to 5,752, goes from 5,753 | stands 23,638 to 23,655, rides, goes from 23,685 |
| rows with drawn y under 740.0 | 145 (28 to 31 ticks a card, 5,737 to 5,767) | 131 (25 to 28 ticks a card) |
| least drawn y | 700.7 to 702.2 mm, at 5,748 (card.21: 700.7) | 700.7 to 702.2 mm, at 23,680 |
| under the felt's top (740.0) by at most | 39.3 mm | 39.3 mm |
| to his drawn L hold at the touch | 382.9 to 447.5 mm | 380.9 to 445.7 mm |
| to his drawn L hold at the let go | 392.9 to 456.3 mm | 392.6 to 455.4 mm |
| to his drawn R hold through the ride | 279.8 to 383.7 mm | 275.6 to 380.5 mm |
| drawn place at the touch | the row on z -255.0, y 740.1 to 741.6, x 14.0 to -74.0 | the same row |
| drawn place at the let go | z -37.8, y 705.6 to 707.1, x -120.8 to -208.8 | the same |
| greatest step | 47.7 mm at 5,753 | 47.7 mm at 23,685 |
One difference by the print: on seed 8 four of the five cards make their last step to the row on the touch tick
itself (step 23.8 to 24.4 mm at 5,724; card.37 0.0); on seed 10 all five were in the row one tick before the touch.
SO, MEASURED: a fold of Sal's stamped "fold" is drawn on 0743e0b4 under the felt's top, with no hold of his within
279.8 mm, as seed 10's is on fe5aba7b. ONE fold of the 135 read; the other 134 NOT READ. The seat's px NOT READ.
FORECAST 45.61: (a) to (i) all held ((a) 18.9 s against about 22; (e) 145; (f) 700.7 to 702.2; (g) as above;
(h) 47.7 mm; (i) 1,945 MB).
SECOND ROAD: rows under 740.0 by awk on the raw print 145, by the tool 145; raw rows by rg, card.21: L 447.5 at
5,724, 456.3 at 5,752, drawn y 700.7 at 5,748: 3 of 3 equal to the reading.
(4) BY FILE, what sets the place the cards ride at (0743e0b4; the same bytes on fe5aba7b):
- the giver (src/scenes/sal/built/handsteps.ts, "5. FOLD", lines 267 to 274): his L hold's baked track of the fold
  clip, the touch at the clip's key "cards_low", the let go at the first of "fold_toss", "fold_shove", "fold_lay".
  For variant 1 the clip is sal.action.fold.2 (record.seated.film.json: 36 steps, keys at 0 home, 4 cards_low,
  11 fold_lay, 18 fold_shove, 28 table): touch at step 4, let go at step 11, 4 ticks a step: 16 and 44 ticks after
  the action begins, as printed.
- the reader (src/scenes/table/handsteps.ts, `inHold` and `placeOnMove`): the riding place is that hold's place on
  the tick plus (where the card lay at the touch less the hold's place at the touch). Where the card lay is the
  world's place when the move was stamped (mvFx, mvFy, mvFz; lines 354, 355): the row on the felt, not his fan.
- by the print: that row is 382.9 to 447.5 mm from his L hold at "cards_low", and from the touch to the let go the
  cards' drawn place moves by (-134.8, -34.5, +217.2) mm, 39.4 mm down at its lowest (step 10). The cards begin on
  the felt's top, so what the hold goes down, they go under it.
ONE LINE: the cards ride at the row on the felt where the world has them, carried by the same way Sal's L hold
goes from "cards_low" to "fold_lay" in the clip; that hold is 383 to 448 mm from the row at the touch and goes down
34.5 mm (39.4 at its lowest), so the cards are drawn under the felt.
I change nothing in the giver and mail no owner; the lead carries it. Nothing named, offered or laid.

### 45.63 (B7273 (3), (4)): A PROPOSAL BY PAPER, no start, no make: a fold's riding cards at or over the felt's top
B7273 received 5:48 PM MT. Nothing below is made. Line numbers are 0743e0b4's.
WHOSE FILE: the reader's, src/scenes/table/handsteps.ts (the table's). Not the giver's.
WHICH LINES: 283 to 284 (`inHold`), 300 (the ride), 303 (where the go begins), 315 (the same place in `landingTickOf`).
THE CHANGE: one helper beside `inHold`, and the three lines that now write `add(steps.holdAt(x), inHold(move, steps))`
call it instead:
    /** Where the thing is in the hold on a tick, and never lower than the lower of where it lay and where it lands. */
    const heldAt = (move: Readonly<HandMove>, steps: HandSteps, tick: number): Vec3 => {
      const p = add(steps.holdAt(tick), inHold(move, steps));
      const least = Math.min(move.from[1], move.to[1]);
      return p[1] < least ? [p[0], least, p[2]] : p;
    };
By sum 1 file, about 9 lines in, 3 out. No import, no new WeakMap, no line of src/hands, src/shop or Sal's folder.
WHY THE READER: it is the table's own file and one place for all three men. A floor in the giver would be Sal's
scene's file and would hold for Sal alone.
WHAT IT DOES NOT MEND: the cards still ride with no hold of his within about 280 mm; that lies in the giver or the
clip (handsteps.ts line 68: at the touch the hold is within 30 mm of where the thing lies; the print: 383 to 448 mm).
WHAT THE LEAST DRAWN y BECOMES, BY SUM from the two prints (kit/notes/b7252/tools/floor.py.txt, facts/floor.out.txt),
ten cards: each card's floor is the lower of where it lay and where it lands, 740.1 to 741.6 mm; the least drawn y
becomes 740.1 mm (now 700.7); rows under 740.0: 0 (now 131 and 145). 16 of the 29 ride ticks of each card are lifted.
x and z are not changed. The greatest ride step goes from 34.7 to 34.4 mm.
WHAT COULD TURN RED (NOT RUN; none is forecast green or red here):
(i) the landing tick. The go begins higher, so its way is 1.4 to 2.2 mm shorter; by sum 4 of the 10 cards land one
    tick sooner (15 to 14 ticks, 18 to 17), and their first step after the let go rises from 45.3 and 46.1 mm to 48.2
    and 48.5 mm (the bar 60.0; `goFirstStepM` 50). `landingTickOf` is read by onmove.ts for the sound, so those cards'
    sound moves one tick. Test files that name landingTickOf: scene.sal.handsteps, table.handsteps, table.touchlate,
    table.touchtick, table.turnshort. Whether a row of the sound's pins those ticks: NOT TRACED.
(ii) any row with a number pinned on a drawn place of a ride. 13 test files read the drawn place on a move:
    men.followhand, men.moneyhand, men.reach.helpers, scene.sal.b720-hand-rule, scene.sal.b931-gather,
    scene.sal.body-wholestep, scene.sal.handsteps, table.fansteps, table.handsteps, table.touchlate, table.touchtick,
    table.turnshort, table.twonights. The floor holds for every ride of every man whose hold goes lower than both
    ends. How many such rides the nights of record hold besides Sal's folds: NOT READ.
(iii) by file, not red: table.handsteps line 69's made-up hold is 20 to 70 mm over where the thing lay (line 39); line
    122 sets a cut move against an uncut one, both through the same helper.
(iv) bar 9, if this went with the stamp's two lines: the diff would still name handsteps.ts alone; its other clauses
    are not touched by sum.
A NARROWER FORM, if the lead wants the least reach: the same helper with `move.kind === "fold" &&` before the
compare. It reaches folds alone (of all three men) and takes (ii) away for every other kind of move.
SECOND ROAD for the sum: the reader's form of the first step after the let go, way x (2t - 1) / t^2, gives for the
ten cards as they are now 45.4, 47.7, 45.3, 46.6, 46.1 and 45.3, 46.1, 45.4, 47.7, 46.5 mm; the prints' greatest steps
are the same ten numbers, 10 of 10. The ticks by sum (13 for card.38, 18 for card.49) are the prints' (at rest on
23,697 and 23,702).
THE ONE START THAT WOULD READ IT (after a make, which wants the lead's word: one scratch commit on 0743e0b4 with
that change alone): the probe, seed 8 to tick 5,800, cards 7, 21, 37, 47, 48, as in 45.62. About 19 s (18.9 s
MEASURED there); bound 23 s. It would read: rows under 740.0 (by sum 0), least drawn y (by sum 740.1), the
greatest step, and the tick each card is at rest (by sum cards 7 and 21 one tick sooner). It reads no check of
record; those are the 15 rows of 45.51, each a start of its own.
(4) THE SECOND TABLE'S TWO TRIALS, read by hash (two fetches, one hash each): 72216020e0bc411bb94adf5055831f0e3708d7e1
(parent 0743e0b4) and 584b454a73505ce9bbb6c71b6056e48c2c1e4ed2 (parent 72216020). Each changes one file,
src/scenes/table/draw.ts: 12 in, 1 out at lines 1,844 to 1,864; then 15 in, 1 out at line 1,864. ONE LINE: not the
same file and not the same lines as mine (handsteps.ts 283 to 315); his lines take the reader's place as the base
of a riding card's pose and change its turn alone, for Donnie ("Its place is not touched", his own comment), so
mine would change the y under his pose only where a fold of Donnie's rides lower than both its ends: NOT READ.
(5) The joiner's 07307998: read as told; not fetched. My papers on 0743e0b4 stand.
I mail no owner. Nothing named, offered or laid; no src or test of record changed; no make.

45.64 B7289 (6:05 PM MT, Dec 12): THE MAKE, AND THE FORECAST BEFORE THE ONE START. Written before any start.
THE MAKE (granted, B7289 2): f4ea57888530ae308c5bc308208d8468d27a2f03 on agent/blender-table-trial-foldfloor0743, parent
0743e0b4e5e8990add0835022de9bcdd1b7c9ec5 (the base I took; its handsteps.ts blob is 11d39dd0c32d2492d38283d1e9151b3777373875,
the lead's for 07307998, which I did not fetch). Made by commit-tree; 1 file, src/scenes/table/handsteps.ts, 10 in, 2 out;
new blob 1c32b0b571cc98274355b86dc59b91531448f1b9; tests tree 165857a128965b45e1b2f3848811363e52d8e56d as 0743e0b4's.
Scratch: not named, not offered, not laid. No type check and no build was run on it.
WHICH FORM (B7289 3). The narrow form of 45.63 (the helper for folds alone, at lines 300, 303 and 315) moves no
landing and no sound of any move that is not a fold, but by 45.63's sum it moves the landing of 4 of the 10 given-up
cards one tick sooner, and their sound with them. So it is not the form that moves the fewest. THE FORM MADE moves
none, by file: a helper `overEnds` beside inHold (lines 285 to 292) and two calls, on the place the reader GIVES OUT
while the card rides (was line 300) and while it goes on (was line 308). Lines 303 and 315 are not touched: the
place the go is reckoned from and landingTickOf are as they were. It holds for move.kind "fold" alone, y alone.
A clip of the height to a floor makes no step longer (|max(a,c) - max(b,c)| is never over |a - b|), so by reckoning
no step of a fold's card grows.
FORECAST for the one start (probe zz_listmen, sha256 9181fbc6..., seed 8, cards 7, 21, 37, 47, 48, window 5,700 to
5,800, to tick 5,800, on f4ea5788 clean), BY SUM with kit/notes/b7289/tools/clip.py.txt from the print of 45.62
(kit/notes/b7289/facts/clip.forecast.out.txt):
 F1 exit 0 in about 19 s; bound 23 s (1.21 times). Gates before it: root's free and memory's available each at or
    over 1,640 MB; no run alive.
 F2 rows of the five cards drawn under 740.0 on the way: 0 (as it stood 145: 29, 31, 28, 29, 28).
 F3 least drawn y on the way, cards 7, 21, 37, 47, 48: 740.5, 740.1, 740.1, 740.1, 741.1 mm, each within 0.2 mm
    (as it stood 701.9, 700.7, 701.3, 701.6, 702.2). The 0.2: the floor is the lower of move.from's and move.to's y,
    and the sum takes the drawn y at the touch and at rest, which the print shows 0.1 over the world's for 3 cards.
 F4 at rest from tick 5,767, 5,770, 5,765, 5,767, 5,767: the same ticks as it stood. No landing moves.
 F5 greatest step going on 45.0, 45.9, 45.1, 47.4, 46.3 mm (as it stood 45.2, 46.1, 45.4, 47.6, 46.5), riding 34.4
    (34.7), each within 0.3 mm; none over 60.0.
 F6 every row's x and z as in the print of 45.62 within 0.1 mm; its y the old y or the floor; no row's part differs.
 F7 the stamps and Sal's steps as in 45.62 (touch 5,724, let go 5,752, cut 5,756).
A miss on any point is said as a miss with its number. A start ended by its bound or not exit 0: I stop and mail.
WHAT THE START DOES NOT READ: the other five of the ten cards (seed 10's 38, 46, 7, 8, 49 ride only on fe5aba7b's
stamp; on 0743e0b4 they go alone and none is under 740.0, 45.59); their start is about 72 s on another tree and is
not in the grant. For them the floor is by sum alone. Nor any check of record, nor the seat's px.
THE 13 TEST FILES, BY FILE, NONE RUN (B7289 4). No pinned number that I found is expected to turn red:
 - scene.sal.handsteps builds "fold v0, v1, v2" (lines 106 to 108) and reads the longest step (bar 60) and leftEarly;
   a step can only shrink. Its printed "longest" for the three folds may go down; that line is not pinned.
 - scene.sal.b720-hand-rule steps the fold clips (line 108 on): counts of ticks that move, by part; parts do not change.
 - table.handsteps (lines 73 to 122, 192, 274) and table.touchtick (146) set the reader against itself or read
   steps, the touch and leftEarly; before the touch and at the touch the place is not lower than move.from.
 - men.reach.helpers lines 388 to 400 read, while a thing rides, how far it is from the hold and from the hand's
   pads (holdMost, padMost). A fold of Donnie's whose hold goes lower than both ends would be drawn farther from his
   pads than now. Whether he has such a fold: NOT READ. Its users (men.reach, men.followhand, men.moneyhand) are
   the ones I would name as able to move. Vince's folds go alone (table.handsteps line 379) and are not reached.
 - table.fansteps, table.touchlate, table.turnshort, table.twonights, scene.sal.b931-gather, scene.sal.body-wholestep,
   men.moneyhand: no line that names a fold or pins a height of a ride found by grep; NOT RUN.
(5) THE FLOOR BRINGS NO HOLD NEARER. The cards still ride about 280 to 450 mm from Sal's holds (45.62: L 382.9 to
447.5 mm at the touch, R 279.8 to 383.7 mm). The floor mends the height alone. The distance stays a found fault.

45.65 B7289: THE ONE START, READ. Forecast 45.64 was pushed first (e1005ad0076117d877437d530f446c5ae4d75782).
The start: f4ea57888530ae308c5bc308208d8468d27a2f03 checked out clean but for the one probe (sha256 9181fbc6...);
/ free 1,944 MB, memory available 7,414 MB before; START 6:12:05 PM, exit 0 in 18.561 s (bound 23), END 6:12:24 PM;
1 test file, 1 passed; the tree clean after. Rough, night.first, seed 8, the list read, to tick 5,800. No second start.
Print: kit/notes/b7289/facts/p.s8.f4ea5788.out.txt. Side by side with 45.62's print: clip.read.out.txt, hold.read.out.txt.
ONE MISS, said first. F3 for card.48: forecast least drawn y 741.1 within 0.2 mm; READ 740.5. Its rows' y differ from
the sum by as much as 0.60 mm. The sum took the floor from the drawn y at rest (741.1); the print's drawn y for
that card on the way is 740.5 to 741.1, each row at or 0.1 over the world's y on that tick. It is over 740.0 in
every row. No cause named beyond that.
HELD:
 F1 exit 0, 18.561 s.
 F2 rows of the five cards drawn under 740.0 on the way: 0 (as it stood 145).
 F3 cards 7, 21, 37, 47: least drawn y 740.5, 740.1, 740.1, 740.1 mm (as it stood 701.9, 700.7, 701.3, 701.6).
 F4 at rest from tick 5,767, 5,770, 5,765, 5,767, 5,767 (cards 7, 21, 37, 47, 48): the same five ticks as it stood.
 F5 greatest step going on 45.1, 45.9, 45.1, 47.5, 46.3 mm (as it stood 45.3, 46.1, 45.4, 47.7, 46.5 printed);
    riding 34.3 (34.6 printed); none over 60.0.
 F6 x and z of all 505 rows as in 45.62's print, greatest difference 0.00 mm; no row's part differs.
 F7 the steps and stamp text of all 505 rows the same as 45.62's (0 differ).
NOT FORECAST, READ: 149 of the 505 rows' printed hold distances differ (ticks 5,737 to 5,767), since the cards are
drawn higher. Riding, the least of the five cards to his R hold 279.8 mm as it stood and 279.8 with the floor; to
his L hold 382.9 and 373.4. At the touch nothing differs (R 297.2 to 349.2, L 382.9 to 447.5 mm).
SO (B7289 5): the floor brings no hold of his nearer than 279.8 mm. It mends the height alone, on this one fold.
The distance stays a found fault, not mended.
NOT READ: the other five of the ten cards (seed 10's); by file their landing ticks do not move, lines 303 and 315
being as they were. The other 134 folds. The seat's px. Any check of record; none of the 13 test files was run.
No type check, no build. A read on scratch calls no bar MET. f4ea5788 is not named, not offered, not laid.

45.66 B7301 (6:16 PM MT, Dec 12): THE SECOND MAKE, AND THE FORECAST BEFORE THE ONE START. Written before any start.
THE MAKE (granted, B7301 5): af45489edac4d1c3c2023ef4780271ee14f8794e on agent/blender-table-trial-foldfloorstamp, parent
fe5aba7bfb35c168a4a0bf6d336a1036f55a5bb9. Made by commit-tree: fe5aba7b's src/scenes/table/handsteps.ts with the three
changes of f4ea5788 (the helper and its two calls), that file alone, 10 in, 2 out; blob 220629a85a2ef1d4b0136288d40544e6c3831394;
it differs from f4ea5788's file in the stamp's 2 lines alone. Tests tree 165857a1... as fe5aba7b's. Scratch: not named, not
offered, not laid. No type check, no build.
WHY CARD.48 MISSED IN 45.65, BY FILE (onmove.ts line 31, landingOf): move.to is the END OF THE CARD'S PATH as the world
has it on that tick, and its y rises as the pile it lands on grows. In seed 8's new print card.48's reader y is 740.4
to tick 5,744 and 741.0 from 5,746. So the floor is not one number per card, and the old print does not hold it.
FORECAST for the one start (probe zz_listmen, sha256 9181fbc6..., seed 10, ids stack.Sal.9, card.38, card.46, card.7,
card.8, card.49, windows 10,740 to 10,830 and 23,630 to 23,720, to tick 23,720: the command of 45.58, on af45489e clean):
 F1 exit 0 in about 73 s (73.358 s MEASURED on fe5aba7b in 45.59); bound 90 s (1.23 times). Gates as before.
 F2 rows of the five cards drawn under 740.0 on the way: 0 (as it stood 131: 25, 26, 26, 26, 28).
 F3 least drawn y on the way, cards 38, 46, 7, 8, 49. BY SUM (clip2.py, kit/notes/b7289/facts/clip2.s10.forecast.out.txt):
    740.7, 741.0, 741.3, 741.6, 740.1 mm. By the finding above a card's floor may be lower early in its ride than the
    sum has it. So the forecast is a BAND: each card's least at or over 740.1 and no more than 0.2 over the sum's
    number. A read under 740.1 or more than 0.2 over the sum is a miss. (As it stood 701.3, 701.6, 701.9, 702.2, 700.7.)
 F4 at rest from tick 23,697, 23,699, 23,699, 23,699, 23,702: the ticks as it stood. If one moves I stop and say both.
 F5 greatest step going on 45.1, 47.4, 45.0, 46.3, 45.9 mm within 0.3 (as it stood 45.4, 47.6, 45.3, 46.5, 46.1);
    riding 34.4 within 0.3 (34.7); none over 60.0.
 F6 x and z of every row of the five cards as in 45.59's print within 0.1 mm; no row's part differs.
 F7 the steps and stamp text of every row as in 45.59's print; stack.Sal.9's rows (an ante, not a fold) the same in full.
A miss on any point is said as a miss with its number. A start ended by its bound or not exit 0: I stop and mail.
The start reads no check of record and not the seat's px.

45.67 B7301: THE ONE START, READ; AND (6) BY PAPER. Forecast 45.66 was pushed first (8c2ac5aa922ad99915fbf4f2159cb7e7c20a7da8).
The start: af45489edac4d1c3c2023ef4780271ee14f8794e checked out clean but for the one probe (sha256 9181fbc6...); / free
1,944 MB, memory available 7,410 MB before; START 6:21:44 PM, exit 0 in 73.690 s (bound 90), END 6:22:58 PM; 1 test
file, 1 passed; the tree clean after. Rough, night.first, seed 10, the list read, to tick 23,720. No second start.
Print: kit/notes/b7289/facts/p.s10.af45489e.out.txt; side by side with 45.59's print: clip2.s10.read.out.txt,
hold.s10.read.out.txt, rows.s10.out.txt.
NO MISS. Every point of 45.66 held:
 F1 exit 0, 73.690 s.
 F2 rows of the five cards drawn under 740.0 on the way: 0 (as it stood 131).
 F3 least drawn y, cards 38, 46, 7, 8, 49: 740.8, 741.1, 741.3, 741.6, 740.1 mm (sum 740.7, 741.0, 741.3, 741.6,
    740.1; as it stood 701.3, 701.6, 701.9, 702.2, 700.7). Each in the band.
 F4 at rest from tick 23,697, 23,699, 23,699, 23,699, 23,702: the same five ticks as it stood. No landing tick moved.
 F5 greatest step going on 45.1, 47.5, 45.1, 46.3, 45.9 mm (as it stood 45.4, 47.6, 45.3, 46.5, 46.1); riding
    34.3 (34.6 printed); none over 60.0.
 F6 x and z of the five cards' 910 rows as in 45.59's print, greatest difference 0.00 mm; y against the sum 0.10 mm
    at most; no row's part differs.
 F7 the steps and stamp text of all 1,092 rows the same (0 differ); stack.Sal.9's 182 rows the same in full.
NOT FORECAST, READ: 134 of the 1,092 rows' printed hold distances differ (ticks 23,669 to 23,696; none of the
stack's). Riding, the least of the five cards to his R hold 275.6 mm as it stood and 275.6 with the floor; to his
L hold 380.9 and 373.0. At the touch nothing differs (R 291.4 to 345.0, L 380.9 to 445.7 mm).
So on the second fold too the floor mends the height alone; no hold of his is nearer than 275.6 mm. Not mended.
TEN CARDS READ NOW, on two trees: seed 8's five on f4ea5788 (45.65) and seed 10's five on af45489e. Rows under
740.0: 276 as it stood (145 + 131), 0 with the floor. Landing ticks: ten the same.

(6) BY PAPER, NO START.
(a) ONE start of the test files on f4ea5788. Of the 13 names of 45.63, men.reach.helpers is a helper, not a test
file; 12 are test files. Seconds MEASURED today on fe5aba7b, each its own start (45.52 to 45.54): men.followhand
8.0, men.moneyhand 479.6, scene.sal.b720-hand-rule 47.2, scene.sal.b931-gather 40.7, scene.sal.handsteps 79.0,
table.handsteps 43.9, table.touchlate 103.6, table.touchtick 46.5, table.turnshort 35.5, table.twonights 201.2;
table.fansteps 292.0 as vitest printed it inside the group start; scene.sal.body-wholestep NEVER TIMED by me.
Sum of the eleven: 1,377.2 s. In one start vitest runs files side by side (the group start: 1,898 s of tests in
671 s by the clock), and no start is shorter than its longest file, men.moneyhand's 479.6 s. FORECAST for one start
of the 12: about 560 s; bound 700 s (1.25 times). The body-wholestep file's share is UNKNOWN and is inside that
guess. With the helper's other user men.reach (328.6 s) added, 13 test files: about 600 s; bound 750 s.
(b) A type check (npx tsc --noEmit): 5.64 s MEASURED on fe5aba7b; forecast about 5.6 s on f4ea5788; bound 7 s.
(c) DOES A FOLD OF DONNIE'S RIDE LOWER THAN BOTH ITS ENDS? BY FILE, NO: it does not ride at all.
src/scenes/men/reach.ts line 58: PUSH_KINDS is ante, bet, call, raise; line 1054: the men's giver answers null for
any other kind. In src, registerHandSteps is called in two places only: reach.ts line 1,192 (Vince and Donnie) and
Sal's scene (line 316). The namer (withNamedTouch, onmove.ts) is for stacks alone. So a fold of Donnie's or
Vince's has no steps; its card goes alone from where it lay to where it lands (aloneSteps), each place between the
two ends, and the floor does not reach it. So what 45.64 named as able to move (men.reach.helpers' users) is by
file not able to move by the floor. NOT RUN.
NOT READ: the other 134 folds less this one (133); the seat's px; any check of record; a type check; a build.
A read on scratch calls no bar MET. af45489e, f4ea5788, fe5aba7b, 741d931e: scratch, not named, not offered, not laid.
A WRONG CITE IN 45.67 (6)(a), set right here: the seconds are those of 45.51's rows (the 15 starts on fe5aba7b), not
of "45.52 to 45.54". The numbers are as written.

45.68 B7317 (6:28 PM MT, Dec 12): FORECAST BEFORE THE ONE START on af45489e. Written before the start.
The start (kit/notes/b7317/tools/c.sh.txt), on af45489edac4d1c3c2023ef4780271ee14f8794e clean: `npx tsc --noEmit` under
a bound of 7 s; only if it is exit 0, one `npx vitest run` of 12 test files under a bound of 700 s: men.followhand,
men.moneyhand, scene.sal.b720-hand-rule, scene.sal.b931-gather, scene.sal.body-wholestep, scene.sal.handsteps,
table.fansteps, table.handsteps, table.touchlate, table.touchtick, table.turnshort, table.twonights. No test line
and no timeout is changed; no reporter is added. Gates: / free and memory available each at or over 1,640 MB
(read at 6:32 PM: 1,929 and 7,401); no run alive.
GUARD: B7317 says 710 s at most together. My bounds are 7 and 700, 707 together, 1.25 times 5.6 and 560. Mine stand.
 F1 the type check: exit 0, 0 lines, about 5.6 s (5.64 s MEASURED on fe5aba7b). If its bound ends it the tests do
    not start and I stop.
 F2 the 12 files: exit 0 in about 560 s. 4 cores here; the group start of 45.51 ran 1,898 s of tests in 671 s with
    no file slower than alone (twonights 201.0 and 201.2 s). Eleven files sum to 1,377 s; body-wholestep UNKNOWN.
 F3 rows passed of rows, as on fe5aba7b today: men.followhand 5 of 5, men.moneyhand 15 of 15, scene.sal.b720-hand-rule
    5 of 5, scene.sal.b931-gather 6 of 6, scene.sal.handsteps 10 of 10, table.fansteps 6 of 6 (in the group),
    table.handsteps 16 of 16, table.touchlate 6 of 6, table.touchtick 5 of 5, table.turnshort 2 of 2,
    table.twonights 2 of 2: 78 rows, 0 failed, 0 marked to fail.
 F4 scene.sal.body-wholestep: 7 rows by the count of `it(` in the file. Never run by me on any tree. Whether it is
    green on fe5aba7b's stamp alone is UNKNOWN, so its rows are not forecast; if one is red my logs cannot say
    whether the stamp or the floor does it, and I will say so.
 F5 by 45.64's read by file the floor turns no pinned number of these files red. That is the forecast being tried.
A red is said as a red with its line and number. If the bound comes first I stop and say which files had ended.

### 45.69 (B7317): READING. One start on scratch af45489e: the type check, then the 12 test files. No red.
STARTED 6:32:53 PM, ENDED 6:42:51 PM MT. Commit af45489edac4d1c3c2023ef4780271ee14f8794e, changes 0. / free 1,943 MB
before and after; memory available 7,402 MB before, 7,428 MB after. Print: kit/notes/b7317/facts/c.out.txt.gz (whole),
c.summary.txt (the lines below). Tool: kit/notes/b7317/tools/c.sh.txt.
TYPE CHECK (MEASURED): exit 0, 4.914 s (forecast about 5.6; bound 7). F1 HELD.
THE 12 FILES (MEASURED), side by side as vitest runs them: ONE exit for the start: 0. 592.09 s by my clock around it
(vitest's own: 590.98 s). Forecast about 560 s; bound 700 s. 32 s (5.7 %) over the forecast, under the bound. F2 HELD
as to exit and bound. Test Files 12 passed (12); Tests 105 passed (105); none failed, none skipped.
| file | mark | rows passed | failed | marked to fail | seconds (the file's tests, side by side) |
| men.followhand | passed | 5 | 0 | 0 | 3.749 |
| men.moneyhand | passed | 15 | 0 | 0 | 475.211 |
| scene.sal.b720-hand-rule | passed | 5 | 0 | 0 | 45.596 |
| scene.sal.b931-gather | passed | 6 | 0 | 0 | 38.051 |
| scene.sal.handsteps | passed | 10 | 0 | 0 | 77.806 |
| scene.sal.body-wholestep | passed | 27 | 0 | 0 | 393.853 |
| table.fansteps | passed | 6 | 0 | 0 | 289.777 |
| table.handsteps | passed | 16 | 0 | 0 | 41.005 |
| table.touchlate | passed | 6 | 0 | 0 | 100.379 |
| table.touchtick | passed | 5 | 0 | 0 | 44.691 |
| table.turnshort | passed | 2 | 0 | 0 | 33.647 |
| table.twonights | passed | 2 | 0 | 0 | 197.480 |
vitest gives one exit for a start, not one a file; each file's own mark is its line "passed" in the print.
F3 HELD: the 11 files 78 rows, each file's count as forecast, 0 failed. F5 HELD on these 12 files.
F4, MY WRONG COUNT: I wrote scene.sal.body-wholestep "7 rows by count of `it(`". It ran 27. BY FILE: 9 rows (7 `it(`
and 2 `(flag ? it.fails : it)(`, lines 755 and 766) in a loop over 3 nights (NIGHTS, lines 134 to 138: seeds 2, 1987,
3). Both flags are false on all 3 nights, so 0 rows are marked to fail. It was never run by me before today, so I hold
no seconds or rows of it on fe5aba7b or 0743e0b4 to set this beside.
MARKED TO FAIL, BY FILE: `.fails` is written in none of the other 11 files.
SECOND ROAD: the rows by file sum 5+15+5+6+10+27+6+16+6+5+2+2 = 105 = vitest's "Tests 105 passed (105)"; 78 + 27 =
105. The seconds by file sum 1,741.245 = vitest's "tests 1741.25s".
WHAT THIS DOES NOT SAY: af45489e stays scratch; not named, not offered, not laid; no bar is called MET. These are 12
files of my choosing by file (45.67 (6)); the rest of the tests of record were not run, nor a build. men.reach was
not run (B7317 (1)).
GUARD: the lead's "710 s at most together"; my bounds 7 s and 700 s (1.25 times 5.6 and 560) stood. The lead's "the
other 133 folds": 134 by (5b) below; the 133 was first my own wrong count in 45.67.

(5) BY PAPER, NO START.
(a) THE EYE'S STRIP. It cannot be ONE start: each picture is drawn from one clean tree, so "as it stood" (0743e0b4) and
"with the floor" (f4ea5788) are drawn apart, then set one over the other by a tool outside the game (no start). The
fold: seed 8's at tick 5,706; the tick where the least height is lowest is 5,748 (700.7 to 702.2 mm, 45.62). As in
45.48 and 45.49 (the seat read of Sal's deal), FOUR STARTS, one at a time: on each tree the take of one tick, then one
draw at 1,280 x 720 from the seat's eye. MEASURED there: a take 8.36 and 8.64 s (hand.whole, tick 7,392, the list not
read); a film draw 132.34 and 112.80 s. Here the take is night.first with the list read to tick 5,748: by the
probe's pace about 19 s, bound 24 s. A draw on rough was NEVER TIMED by me: forecast about 125 s, bound 156 s, as at
film. Together about 290 s in four starts. One tick a draw: the ticks beside the lowest (5,737 where the cards go
under, 5,760 on the go) would be a draw each, about 125 s more a tick and a tree. A frame of the seat's whole view
holds Sal's head, so the pictures would go to my stills branch and not to a code branch; no name or hash is drawn in.
WHETHER THE CARDS UNDER THE FELT'S TOP ARE SEEN FROM THE SEAT AS IT STOOD: NOT READ; the seat's px were never read. BY
RECKONING only: a card lies flat, so once its height is under 740.0 the whole card is under the felt's top face; an eye
over the table looks at it through that face; if the felt hides what is under it (not checked by file), each card is
not seen for its 25 to 31 ticks under (0.42 to 0.52 s at 60 ticks a second) and comes up again at the pile.
(b) THE OTHER FOLDS. BY FILE (folds.py on my Dec 11 dump of the stamps, seeds 1 to 24, night.first, the list read, on
0743e0b4; kit/notes/b7317/facts/folds.out.txt): Sal has 136 fold moves of 5 cards; 135 are stamped "fold" on 0743e0b4;
the 136th is seed 10's at 23,637, stamped "idle" there and "fold" on fe5aba7b. READ as drawn: 2 (seed 8's at 5,706;
seed 10's at 23,637). NOT READ: 134. (My "133" of 45.67 was a wrong count; 134 stands.)
BOTH FOLDS READ ARE OF VARIANT 1. The 135 are 39 of variant 0, 53 of variant 1, 43 of variant 2; each variant plays
its own clip, so its own hold. Whether a fold of variant 0 or 2 goes under the felt's top at all is NOT READ.
The probe's pace by the two measures of today: 0.72 s and 3.076 ms a tick.
 - ALL of them: one start a seed to its last fold, 24 starts, by sum about 6,060 s (101 minutes); the longest about
   423 s (seed 9 to tick 137,119). On one tree. Twice that to read them as they stand and with the floor.
 - A SAMPLE, and how I would choose it: by what differs between folds by file: the clip (3 variants) and how many
   ticks after the move's first tick his action began (0, 1, 2 or 3: where in the clip the cards are picked up). 12
   cells; the earliest fold of each cell: 12 starts on one tree, by sum about 535 s, the longest about 112 s; one cell
   (seed 8's) is read, so 11 starts, about 516 s.
 - THE LEAST SAMPLE: the two variants not read, at their earliest folds: seed 3 at tick 6,578 (variant 0), about 21 s,
   bound 26 s; seed 1 at tick 10,094 (variant 2), about 32 s, bound 40 s. Two starts on 0743e0b4, about 53 s; the same
   two on f4ea5788 for the floor, about 53 s more.
(c) ONE PARAGRAPH FOR A STATUS:
When Sal gives up his hand, his five cards are carried along the way of his left hand, and that hand goes under the
table's top. So the cards were drawn under the felt, by as much as 39.3 mm, for about half a second each. The floor is
one small change in the table's own file (10 lines in, 2 out): a given-up card is never drawn lower than the lower of
where it lay and where it comes to rest. With it, on the two folds read (ten cards, rough), no card is drawn under the
felt's top (276 rows before, 0 after); where each card is across the table, the tick it lands, its sound's tick and
every move that is not a fold are as they were. What it gives up: for the ticks the hand is under the top the card no
longer follows the hand's height; it slides flat on the felt. What it does not mend: the cards still ride 275.6 mm or
more from his nearer hand; that stays a found fault. Not read: the picture from the seat, the other 134 folds, and
the two fold clips (variants 0 and 2) that neither read fold plays.

### 45.70 (B7334 (2)): FORECAST before four starts, pushed first. The least sample of 45.69 (5b): variants 0 and 2
FOUR STARTS, one after another, nothing beside one; the probe zz_listmen (sha256 9181fbc6...), rough, night.first, the
list read, by /dev/shm/b7207/p3.sh as in 45.62 and 45.65:
 1. 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5, seed 3, card.23, card.27, card.36, card.43, card.48, ticks 6,570 to 6,700
 2. 0743e0b4, seed 1, card.7, card.8, card.19, card.23, card.51, ticks 10,088 to 10,220
 3. f4ea57888530ae308c5bc308208d8468d27a2f03 (scratch: the floor on 0743e0b4), seed 3, as 1
 4. f4ea5788, seed 1, as 2
The folds, BY FILE (Dec 11 dump): seed 3's first tick 6,578, variant 0; seed 1's first tick 10,094, variant 2; each of 5
cards, each stamped "fold" on 0743e0b4, his action since first + 2, cut first + 50, as seed 8's.
SECONDS: by the probe's pace (0.72 s and 3.076 ms a tick): seed 3 about 21 s, bound 26 s; seed 1 about 32 s, bound
40 s. About 106 s in the four; 132 s by the bounds.
FORECAST LINES:
 G1 each start exit 0, 1 passed, inside its bound.
 G2 AS IT STOOD (0743e0b4): A GUESS, not a reckoning: I hold no read by file of how low his left hold goes in the
    clips of variants 0 and 2. By variant 1 alone (145 and 131 rows; least 700.7 mm): each of the two folds has rows
    under the felt's top (740.0 mm): between 100 and 180 rows over its five cards, the deepest between 30 and 45 mm
    under. If a fold has 0 rows under, the line falls and I say so: then that clip had no fault for the floor to mend.
 G3 WITH THE FLOOR (f4ea5788): 0 rows under 740.0 on each fold; each card's least height on its way no lower than the
    lower of where it lay and where it comes to rest (740.1 to 741.6 mm by the two folds read).
 G4 the tick each card comes to rest is the same on the two trees, card by card; x and z of every row printed are
    the same on the two trees (0.0 mm as printed).
 G5 / free at or over 1,900 MB and memory available at or over 7,000 MB before each start.
If a start is ended by its bound or is not exit 0, I stop and mail at once; no second try.
Nothing here is named, offered or laid; no bar is called MET by a read on scratch.

### 45.71 (B7334): READING. Four starts, variants 0 and 2 on both trees. G2 FELL for variant 0: that fold has no row under
STARTS (MEASURED), one after another, 6:47:47 to 6:49:40 PM MT; each record names its full commit with the one probe;
prints kit/notes/b7334/facts (p.*.out.txt.gz; cmp.s3.out.txt, cmp.s1.out.txt); tool kit/notes/b7334/tools/cmp.py.txt.
| tree | seed, fold's first tick | exit | seconds (forecast; bound) | / free MB | memory MB |
| 0743e0b4 | 3, 6,578 (variant 0) | 0, 1 passed | 21.985 (21; 26) | 1,943 | 7,416 |
| 0743e0b4 | 1, 10,094 (variant 2) | 0, 1 passed | 29.940 (32; 40) | 1,943 | 7,420 |
| f4ea5788 | 3, 6,578 | 0, 1 passed | 21.752 (21; 26) | 1,943 | 7,406 |
| f4ea5788 | 1, 10,094 | 0, 1 passed | 30.966 (32; 40) | 1,943 | 7,404 |
G1 HELD. G5 HELD.
SEED 3, VARIANT 0 (card.23, card.27, card.36, card.43, card.48; touch 6,596, let go 6,636; `Sal "fold".0`):
 as it stood: rows under 740.0: 0. Each card's least height on its way is where it lay (741.3, 741.1, 740.1, 740.8,
 741.6 mm, at the touch tick); on their way the cards are between 740.1 and 831.7 mm. At rest from ticks 6,642, 6,642,
 6,644, 6,640, 6,642. Least distance to his nearer hold (the right): 189.2 to 199.2 mm; to the left 292.6 to 323.5.
 with the floor: THE SAME PRINT, ROW FOR ROW: the 655 card rows and the hold rows of the two prints differ in 0 lines.
 G2 FELL for this fold: I guessed 100 to 180 rows under; it has 0. The clip of variant 0 carries the cards over the
 felt; there is nothing under the top for the floor to mend, and the floor moves nothing in it.
SEED 1, VARIANT 2 (card.7, card.8, card.19, card.23, card.51; touch 10,112, let go 10,140; `Sal "fold".2`):
 as it stood: rows under 740.0: 28, 29, 29, 31, 28 = 145, on ticks 10,125 to 10,155; least heights 701.3, 701.9,
 701.6, 700.7, 702.2 mm at tick 10,136: the deepest 39.3 mm under the felt's top. G2 HELD for this fold.
 with the floor: rows under 740.0: 0. Least heights 740.1, 740.5, 740.1, 740.1, 740.5 mm. G3 HELD as to the rows.
 G3's second half, said plainly: card.51's least is 740.5 with its place of lying 741.6 and its last printed row
 741.1: 0.6 mm under "the lower of the two" by the print's last row, as card.48 of seed 8 was (45.65).
 At rest from ticks 10,153, 10,155, 10,155, 10,158, 10,155 on BOTH trees. x and z over the 133 rows of each card:
 greatest difference 0.00 mm. The height differs on 28, 30, 30, 31, 30 rows, by at most 39.4 mm. The part of the
 way (rides, goes) differs on 0 rows. G4 HELD (and on seed 3, where no row differs).
 Greatest printed step on the way: 45.4, 45.3, 47.7, 46.1, 46.5 mm as it stood; 45.1, 45.1, 47.5, 45.9, 46.3 with the
 floor. Least distance to his nearer hold (the left): 129.5 to 156.9 mm as it stood, 127.9 to 155.6 with the floor;
 to the right 279.1 to 301.4 and 279.1 to 293.0.
SECOND ROAD (awk over the prints' rows, not by the part of the way): card rows from the fold's first tick with drawn
height under 740.0: seed 3: 0 and 0 of 655; seed 1: 145 and 0 of 665; least height 740.1, 740.1, 700.7, 740.1.
WHAT IS READ NOW, ALL FOLDS: 4 of Sal's 136 (seed 8 and seed 10: variant 1; seed 3: variant 0; seed 1: variant 2);
132 not read. Under the felt's top as it stood: variant 1 (two folds) and variant 2 (one fold); not variant 0 (one
fold). With the floor: 0 rows under on the three folds that had them; variant 0's fold the same print.
ONE FOLD A CLIP IS NOT THE CLIP: the other 38 folds of variant 0 and 42 of variant 2 are not read.
Nothing is named, offered or laid; f4ea5788 stays scratch; no bar is called MET.

### 45.72 (B7341): BY PAPER, NO START. The pot that goes by no hand, drawn leaving all on one tick: the trial potapart
I HOLD IT. It is my trial of Dec 9 (the lead's B5402 (3)). All below is read now from the commits and from my stills
branch; what those do not say is marked UNKNOWN. I hold today no ruling's words on it beyond what the files quote.
WHERE: branch agent/blender-table-trial-potapart, tip 34cd2458c015fe6b85148fad5c8ae075420e8179 (read on the remote
now, the same). TEST aef3b0181bdb6a344c1a5db37426865d429a6946 (tests/table.potapart.test.ts, 151 lines in; Dec 9,
10:20 PM); MEND 34cd2458 (src/scenes/table/handsteps.ts and money.ts, 16 in, 4 out; Dec 9, 10:22 PM), on the line
b9900872ba2a90b99eda6d3fe15d7028958f4c46. Bars as words, written before the build: stills 9afd6e9d,
stills/table_builder_twenty/b5402.pot-onetick.bars.words.txt (nine bars). The reads: stills 4964eeb6,
b5402.pot-onetick.trial.print.txt and .raw.txt. All three are in my stills tip bcc7479e.
IS IT CLOSED, AND BY WHOSE WORD: my papers hold NO word that closes it and none that lays it. The print's own words:
"named to no one, not offered." UNKNOWN beyond that.
WHY IT WENT NO FURTHER AFTER DEC 9: my papers do not say: UNKNOWN. What they do say: (i) bar 4 read NOT MET as written;
(ii) "No picture was made. No eye has read the trial."; (iii) on Dec 10, 1:01 AM its mend was merged over the row
that reads the whole night (branch agent/blender-table-trial-potend, 662fa3acf4a2afadfc4ba39f80f9a9fc62766dd0; B5505
(5)): the row 2 failed of 2 on the line's code 60116ffc, 2 passed of 2 on 662fa3ac in 41.1 s (12 pots, 200 pieces;
23 pots, 388 pieces); (iv) the trials after it (pothand, potletwarm, Dec 10) do not stand on 34cd2458.
THE BARS RUN, AS THE PRINT HAS THEM (MEASURED Dec 9, rough, seeds 2 and 1987; not run again today):
 1 each piece's first drawn tick off its place, 0 to 4 ticks after the world's: MET. The test 2 failed of 2 on
   aef3b018 (150 of 200 and 206 of 247 pieces out), 2 passed of 2 on 34cd2458, 32.9 s. As drawn: seed 2's pot of 34
   pieces drawn off on ticks 15,666 to 15,666 on the line (32 before the world's), 15,666 to 15,762 on the trial;
   seed 1987's of 36: 62,753 to 62,753 (35 before), and 62,753 to 62,857.
 2 no more than 2 on one drawn tick: MET (2 and 1; the line 34 and 36).
 3 the world's order: MET (0 pairs out of order).
 4 no step over the line's own largest on the same push: NOT MET AS WRITTEN: seed 1987 48.39 mm against the line's
   48.09 mm, over by 0.30 mm; seed 2 48.65 and 48.65. No step over 50 mm on either.
 5 the end is the world's place: MET (34 of 34, 36 of 36).
 6 the world's lists the same to the byte, whole nights: MET.
 7 nothing else drawn otherwise, whole nights: MET (stacks and cards the same sha256 on both; the pot's pieces going
   alone differ, as meant).
 8 the rows: type check exit 0; the table's group 84 files, 1,043 tests, 1 failed (tests/table.throwman, red on the
   base too), 678.95 s; the joiner's three passed: MET as the print says it.
 9 the time printed, no ms bar: ms a tick, one run each.
HAS A READER READ IT: by my papers NO: "No picture was made. No eye has read the trial." No picture of it is on my
stills branch. Headset: UNKNOWN.
WHERE IT STANDS NOW, BY FILE: 34cd2458 is on neither agent/blender-table 9b6eac12 nor the joined line 0743e0b4;
tests/table.potapart.test.ts is on neither. On 0743e0b4 aloneSteps (handsteps.ts line 456) is the one line the mend
replaced and money.ts line 312 still reads `delayTicks: k * 3`: so by file the fault stands on 0743e0b4. NOT READ as
drawn on 0743e0b4. The two files the mend changes are the SAME BLOBS on b9900872 and on 0743e0b4 (handsteps.ts
11d39dd0c32d2492d38283d1e9151b3777373875, money.ts 199d4873bbb6aba217638421ba0d492e2952f0dc), so by file the mend's
16 lines in and 4 out lie on 0743e0b4's two files as they lay on b9900872's. NOT TRIED there: no make, no run. The
floor (f4ea5788) is in the same file, handsteps.ts, at other lines (285 to 308; the mend is at 456 and above it).
(A first writing of this paragraph said handsteps.ts had moved since b9900872: WRONG, mended in this commit.)
SEEN BESIDE THEN, not mended by the trial: Sal standing idle while the pot goes; the push through the ashtray and
the player's roll (seed 2: 13 pieces in the ashtray, 17 in the roll on the trial); the heap's height.

### 45.73 (B7347 (4)): FORECAST before the eye's strip of seed 1's fold, pushed first
GUARD, SAID FIRST: the ruling says ONE start. By my paper 45.69 (5a) it cannot be one: each row is drawn from one
clean tree. FOUR STARTS, one after another, nothing beside one: on each tree the takes (t4.sh, the probe zz_dealtake,
sha256 37eab50a..., night.first, seed 1, the list read), then ONE page that draws the takes one after another (d4.sh,
my still tool of 45.48, rough, 1,280 x 720). The strip is joined outside the game: no start.
THE LOWER ROW STANDS ON f4ea57888530ae308c5bc308208d8468d27a2f03 (the floor on 0743e0b4, handsteps.ts alone): it
differs from the upper row's tree, 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5, by the floor alone. Not af45489e.
THE STEPS: THREE of the 31 drawn steps the cards were under as it stood (10,125 to 10,155), not all: ticks 10,130
(card.23 at 716.4 mm, riding), 10,136 (700.7 mm, the deepest), 10,146 (725.1 mm, on the go). WHY THREE: the ruling's
limit (no start if the forecast's top is over 240 s); a fourth step puts the top at 246 s. All 31 would be about
890 s at the top.
THE CAMERA, AS NUMBERS: the head at the seat's own eye place, p (0, 1.2, 0.898) m, turned to the felt's middle,
q (-0.234495, 0, 0, 0.972117), as in 45.48; the page's own camera is read back and written beside each still.
SECONDS (forecast; top; bound = 1.25 times the top):
 a take start (three takes): about 12 s; top 32 s (the list probe's pace to tick 10,146); bound 40 s. Never timed by
   me for night.first with the list read.
 a draw start (one page, three stills): about 59 s; top 79 s (page open 31, first still 20, two more 12 each, 4 more);
   bound 98 s. Rough at 1,280 x 720 was NEVER TIMED on this machine: the page opened in 25.0 and 30.7 s at film
   today; rough stills on another day and machine: 20 s the first, 11.5 to 13 s after, at 2,720 x 1,530.
 TOGETHER: about 142 s; top 222 s (under 240); bounds 276 s (under 300).
ROOT AND MEMORY: / free at or over 1,900 MB before each start and never under 1,880 MB in a draw (the stills go to
/dev/shm); memory available at or over 6,000 MB before each start.
WHAT THE PAGE WILL DRAW (to be set beside the probe's rows of 45.71, another road):
 J1 card.23 as the page draws it: on 0743e0b4 at (-200.8, 716.4, -126.5), (-217.8, 700.7, -29.2), (-1.1, 725.1,
    -150.1) mm at the three ticks; on f4ea5788 the same x and z with the height 740.1 mm.
 J2 A GUESS: the takes of one tick are the same bytes on the two trees (the floor is in the drawing reader alone).
 J3 each start exit 0 inside its bound; each record names its full commit with changes 0.
WHAT I DO NOT FORECAST: what an eye sees in the cut. Whether the cards under the top are hidden by the felt as it
stood is what the strip is for. The frames hold Sal's head: they go to my stills branch, on no code branch; nothing
is drawn in but the tick over each column. Nothing is named, offered or laid; no bar is called MET.

### 45.74 (B7347 (4)): READING of the eye's strip of seed 1's fold (four starts, each exit 0)
THE STRIP (it holds heads: on my stills branch alone, on no code or paper branch): stills/table_builder_twenty,
commit ea096a6c71c54144b4b685612bd7d32d60839b9c on bcc7479e, path
stills/table_builder_twenty/b7347.strip/fold.seed1.ticks10130.10136.10146.jpg (6,112 x 1,512, JPEG q90, 2,134,237 bytes,
sha256 2c9685fd...) and its .record.json beside it (upper row 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5 changes 0;
lower row f4ea57888530ae308c5bc308208d8468d27a2f03 changes 0). Three columns, ticks 10,130, 10,136, 10,146; in each
the seat's frame at 1,280 x 720 and beside it a cut of 240 x 240 px at three times, nearest neighbour; the cut's
box is the same on both rows (at px 448,218; 434,242; 533,210). Drawn in: the tick over each column, nothing else.
THE STARTS (MEASURED; forecast 45.73 pushed before the first, f6862076):
 take on 0743e0b4: exit 0, 6.664 s (forecast 12, top 32, bound 40), 7:08:15 to 7:08:22 PM.
 draw on 0743e0b4: exit 0, 34.009 s (forecast 59, top 79, bound 98); page open 9.9 s; stills 13.53, 3.75, 3.60 s.
 take on f4ea5788: exit 0, 6.745 s, 7:09:15 to 7:09:22 PM.
 draw on f4ea5788: exit 0, 31.934 s; page open 8.6 s; stills 13.52, 3.74, 3.44 s; ended 7:09:55 PM.
 TOGETHER 79.352 s (forecast about 142, top 222). MY SECONDS WERE WIDE: the real is 0.56 of the forecast; a rough
 still after the first takes 3.4 to 3.8 s here, not 12. By that pace all 31 steps on both trees are about 290 s.
 / free: 1,942 MB before each, least 1,935 MB in a draw, 1,925 MB after the push. Memory available 7,402 to 7,427 MB.
THE FORECAST'S LINES:
 J1 HELD: the page drew card.23 on 0743e0b4 at (-200.8, 716.4, -126.5), (-217.8, 700.7, -29.2), (-1.1, 725.1,
    -150.1) mm and on f4ea5788 at the same x and z with 740.1 mm: the probe's rows of 45.71, by another road.
 J2 HELD: the three takes are the same bytes on the two trees (sha256 67610952..., ca39cd88..., 11b0ed95...).
 J3 HELD: each start exit 0 inside its bound; each still's record names its full commit with changes 0.
MEASURED ON THE STILLS (strip.py; px whose greatest channel differs by more than 8 of 255 between the two rows):
 tick 10,130: 1,253 px, all inside the cut, 0 outside it in the frame of 921,600 px.
 tick 10,136: 1,560 px, all inside the cut, 0 outside.
 tick 10,146: 776 px, all inside the cut, 0 outside.
 The ten drawn middles of the five cards (both trees) are inside the cut's box at each tick, 10 of 10.
 By the camera's own numbers the cards' middles as it stood sit 9.3 to 9.9 px lower at 10,130, 16.9 to 17.3 px lower
 at 10,136 and 4.0 to 6.1 px lower at 10,146 than with the floor.
MY READ OF THE CUT (STATED, a builder's read, not the eye's): on the upper row I find no card back in the cut where
 the five middles project, at any of the three ticks: felt is drawn there. On the lower row card backs are drawn
 there at each of the three ticks; at 10,146 they lie partly behind the pot's bills.
NOT DONE: 28 of the 31 steps (not drawn); the other 132 folds; film; a build; a reader. No bar is called MET.
Nothing is named, offered or laid.

MENDED in 45.74 (my own slip, found on reading the print again): the px lower read 9.2 and 16.6 at their low ends;
the print (kit/notes/b7347/facts/strip.print.txt) gives 9.3 and 16.9. No other number is changed.

### 45.75 (B7359 (4), (5)): BY PAPER, NO START. What stands between f4ea5788 and an offer; a forecast for the rest of Sal's folds; Vince's and Donnie's
THE FORECAST'S TOP IS OVER 240 s, SO BY B7359 (5) NOTHING IS STARTED: see (b).
(a) WHAT STANDS BETWEEN f4ea57888530ae308c5bc308208d8468d27a2f03 AND AN OFFER, by my own list:
 1. THE TESTS OF RECORD ON THAT TREE: NONE RUN. On f4ea5788 I ran no test file, no type check, no build. What I ran
    there: the probe's rows on three folds (seed 8's, 45.65; seeds 3 and 1, 45.71) and the six stills of 45.74. The 12
    files of my choosing and a type check ran on af45489e (the floor on fe5aba7b, another base): 105 rows passed, 592.09 s,
    45.69. The tests tree of f4ea5788 is 0743e0b4's (no line differs); it holds 839 test files; the rest were not run
    on either floor tree. Seconds for the 12 on f4ea5788: about 592 s by af45489e's; for the whole of record: UNKNOWN.
 2. NO TEST OF THE FLOOR ITSELF IS WRITTEN: `overEnds` is named in handsteps.ts alone (3 places), in no test.
 3. THE LANDING: MEASURED the same on the two trees on four folds, 20 cards (seeds 8, 10 on af45489e, 3, 1), tick for
    tick. BY FILE `landingTickOf` (handsteps.ts lines 320 to 325 on f4ea5788) does not call the floor. NOT READ on the
    other 132 folds. The sound's tick: read with the landing on seeds 8 and 10 alone.
 4. BOTH TIERS: every row and every still of the floor is ROUGH. Film: NOT READ, no still, no row.
 5. WHAT THE FLOOR CHANGES OUTSIDE A FOLD: BY FILE, NOTHING. `overEnds` gives the place back as it came unless the
    move's kind is "fold" and the height is under the lower of its two ends; it is called in two places, both in
    `placeOnMove` (rides, goes). MEASURED: seed 3's print is the same row for row on the two trees; on seeds 1, 8, 10
    the rows differ in the height alone, at the fold's ticks alone; x and z 0.00 mm apart.
 6. WHAT IT DOES NOT MEND (stands in NOTMET): the cards ride 127.9 to 275.6 mm from his nearer hold; while his hold is
    under the top the card slides flat on the felt and no longer follows the hold's height.
 7. THE EYE: three of 31 steps of one fold seen (45.74); 28 steps and 135 folds not seen. No proof from a clean commit
    in both tiers with its record, as an offer wants.
 8. THE BASE: f4ea5788 stands on 0743e0b4. Whether the joined line has moved past 0743e0b4: NOT READ here.
(b) THE REST OF SAL'S FOLDS, THE PROBE'S ROWS BY FILE, NO STILL (tool kit/notes/b7359/tools/rest.py.txt on my Dec 11
    dump of the stamps; print kit/notes/b7359/facts/rest.out.txt):
 THE REST: 132 folds (136 less seed 8's at 5,706, seed 10's at 23,637, seed 3's at 6,578, seed 1's at 10,094): 38 of
 variant 0, 52 of variant 1, 42 of variant 2; in 24 seeds.
 PROCESSES: one a seed and a tree, to the seed's last fold and 100 ticks: 24 a tree, 48 on the two trees, one after
 another. SECONDS by the probe's pace (0.72 s and 3.076 ms a tick; today's four starts were 0.93 to 1.03 of it):
 about 6,062 s a tree, about 12,124 s on the two (202 minutes); top (1.10 times) about 13,340 s; the longest one
 process about 423 s (seed 9 to tick 137,219). THE TOP IS OVER 240 s: NO START.
 ROOT AND MEMORY: / free at or over 1,900 MB (the prints go to /dev/shm, under 1 MB a process); memory available at or
 over 6,000 MB.
 ROWS UNDER THE FELT'S TOP (740.0 mm), FORECAST:
  AS IT STOOD (0743e0b4), A GUESS by one fold read of each clip: each of the 38 of variant 0: 0 rows (seed 3's: 0).
  Each of the 52 of variant 1 and the 42 of variant 2: 120 to 150 rows of its five cards (seed 8's 145, seed 1's
  145, seed 10's 131), the deepest 35 to 40 mm under (39.3 on each read). Together 11,300 to 14,100 rows on 94 folds.
  My guess of 45.70 for variant 0 fell today (I guessed 100 to 180 rows; it had 0): a guess by one fold is weak.
  WITH THE FLOOR (f4ea5788), A RECKONING by the form of the floor: 0 rows on each of the 132, if each fold's two ends
  lie at or over 740.0 mm (on the four read they lie at 740.1 to 740.7 mm); x, z and the landing tick as on 0743e0b4.
 WHAT FITS UNDER A TOP OF 240 s (not started; not what was ruled): two seeds on each tree, FOUR processes: seed 14 to
 tick 11,788 (folds at 5,998, variant 1, and 11,688, variant 2), about 37 s; seed 19 to tick 18,277 (folds at 8,243,
 variant 0; 13,786, variant 1; 18,177, variant 0), about 57 s. FIVE folds not yet read, about 188 s on the two trees,
 top 207 s; bounds 46 s and 71 s a process, 234 s together. It would bring the folds read to 9 of 136.
(c) VINCE'S AND DONNIE'S FOLDS, BY FILE: THEY DO NOT GO THE SAME WAY. They ride no hold (as 45.67 (6c)).
 src/scenes/men/reach.ts line 58: PUSH_KINDS is ante, bet, call, raise; line 1,054: their giver answers null for any
 other kind. So a fold of theirs has no steps: its card goes alone from where it lay to where it lands
 (onmove.ts line 44; handsteps.ts `aloneSteps` lines 456 to 457), each of x, y, z between the two ends (`goAt`,
 lines 253 to 257). So by file its height is never under the lower of its ends, and the floor does not move it.
 NOT READ AS DRAWN: no row and no still of a fold of Vince's or Donnie's is held by me.
 THE COUNT (my Dec 11 dump, night.first, the list read, on 0743e0b4): on seed 1's night Vince 6 folds (first ticks
 20,062, 32,057, 41,627, 53,984, 74,534, 85,282), Donnie 8 (15,242, 21,714, 28,489, 33,953, 38,142, 53,765, 76,800,
 99,605), Sal 4. Over the 24 seeds: Vince 182 folds (910 cards), Donnie 85 (425 cards), Sal 136 (680 cards).
Nothing is named, offered or laid; f4ea5788 stays scratch; no bar is called MET.

MENDED in 45.75 (my own slip): the four starts of 45.71 were 0.93 to 1.03 of the pace's reckoning (29.940 of 32.16 s; 21.985 of 21.33 s), not 0.94 to 1.05. No other number is changed.

### 45.76 (B7367 (3), (4)): FORECAST before ONE start of FOUR processes, pushed first: five folds of Sal's not yet read
FOUR PROCESSES, one after another, nothing beside one; the probe zz_listmen (sha256 9181fbc6...), rough, night.first, the
list read, by /dev/shm/b7207/p3.sh as in 45.70; the rows by file, no still:
 1. 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5, seed 14, to tick 11,788, windows 5,990 to 6,098 and 11,680 to 11,788
 2. 0743e0b4, seed 19, to tick 18,277, windows 8,235 to 8,343, 13,778 to 13,886 and 18,169 to 18,277
 3. f4ea57888530ae308c5bc308208d8468d27a2f03 (scratch: the floor on 0743e0b4), seed 14, as 1
 4. f4ea5788, seed 19, as 2
SECONDS: seed 14 about 37 s, bound 46 s; seed 19 about 57 s, bound 71 s. Together about 188 s; top 207 s; by the bounds
234 s (under the lead's 258; mine stands). / free at or over 1,900 MB, memory available at or over 6,000 MB before each.
THE FIVE FOLDS, BY FILE (Dec 11 dump), and THE ROWS UNDER 740.0 mm I FORECAST (a row is one card on one tick):
| fold | seed, first tick | clip | his action since, cut (from first) | as it stood: low to high | with the floor |
| A | 14, 5,998 | variant 1 | +2, +50 | 120 to 150 | 0 |
| B | 14, 11,688 | variant 2 | +0, +48 | 120 to 150 | 0 |
| C | 19, 8,243 | variant 0 | +1, +49 | 0 to 0 | 0 |
| D | 19, 13,786 | variant 1 | +2, +50 | 120 to 150 | 0 |
| E | 19, 18,177 | variant 0 | +3, +39 | 0 to 0 | 0 |
Cards: A card.10, 13, 19, 39, 48; B card.3, 25, 28, 40, 44; C card.11, 23, 32, 39, 44; D card.7, 17, 22, 36, 45;
E card.8, 12, 23, 35, 51.
THE FORECAST UNDER TEST is my guess of 45.75: 120 to 150 rows a fold on variants 1 and 2 (A, B, D), and 0 on variant 0
(C, E). It rests on one fold read of each clip (seed 8's 145 rows, seed 1's 145, seed 3's 0). HELD or FELL is said
fold by fold. E's action is cut 11 ticks sooner than any fold read: its cards leave the hold sooner; still 0 by guess.
ALSO FORECAST: K1 each process exit 0, 1 passed, inside its bound. K2 with the floor 0 rows under 740.0 on each of the
five (a reckoning by the floor's form). K3 on the 25 cards x and z are the same on the two trees on every row, and the
tick each card comes to rest is the same. K4 the deepest row as it stood on A, B, D: 35 to 40 mm under.
A read on scratch calls no bar MET. Nothing is named, offered or laid.

### 45.77 (B7367 (5), (6)): READING of the four processes over five folds; the floor's own test written, NOT run; the joined top by git
THE FOUR PROCESSES (MEASURED; forecast 45.76 e49c96e0 pushed before the first, which began 7:36:17 PM):
| tree | seed, to tick | exit, tests | seconds (forecast; bound) | / free MB | memory MB |
| 0743e0b4 | 14, 11,788 | 0, 1 passed | 34.959 (37; 46) | 1,938 | 7,385 |
| 0743e0b4 | 19, 18,277 | 0, 1 passed | 53.987 (57; 71) | 1,938 | 7,377 |
| f4ea5788 | 14, 11,788 | 0, 1 passed | 33.896 (37; 46) | 1,938 | 7,368 |
| f4ea5788 | 19, 18,277 | 0, 1 passed | 52.901 (57; 71) | 1,938 | 7,375 |
Together 175.743 s (forecast about 188; top 207); ended 7:39:21 PM. K1 HELD. Prints: kit/notes/b7367/facts/p.s14.*.gz,
p.s19.*.gz; side by side: folds5.out.txt (tool kit/notes/b7367/tools/folds5.sh.txt, cmp.py of 45.71 on each fold's window).
ROWS UNDER 740.0 mm, FOLD BY FOLD (a row is one card on one tick; five cards a fold):
| fold | seed, first tick | clip | as it stood (0743e0b4) | forecast | | with the floor (f4ea5788) | deepest as it stood |
| A | 14, 5,998 | variant 1 | 145 (28, 28, 31, 29, 29) | 120 to 150 | HELD | 0 | 39.3 mm (700.7 at tick 6,040) |
| B | 14, 11,688 | variant 2 | 132 (27, 26, 28, 25, 26) | 120 to 150 | HELD | 0 | 39.3 mm (700.7 at tick 11,728) |
| C | 19, 8,243 | variant 0 | 0 | 0 to 0 | HELD | 0 | none under (least 740.1) |
| D | 19, 13,786 | variant 1 | 127 (24, 25, 25, 27, 26) | 120 to 150 | HELD | 0 | 39.3 mm (700.7 at tick 13,828) |
| E | 19, 18,177 | variant 0 | 0 | 0 to 0 | HELD | 0 | none under (least 740.1) |
THE FORECAST UNDER TEST (120 to 150 rows a fold on variants 1 and 2; 0 on variant 0) HELD on each of the five.
K2 HELD: 0 rows under with the floor on each. K4 HELD: 39.3 mm on A, B, D.
K3 HELD: on the 25 cards, over 545 rows a fold on each tree, the greatest difference in x or z between the two trees is
0.00 mm; the rows whose part of the way differs: 0; the tick each card comes to rest is the same on both, 25 of 25.
SECOND ROAD (awk on the whole prints, asking no part and no kind of a row): under 740.0 as it stood 145, 132, 0, 127, 0;
with the floor 0 on each; the lowest 700.7 mm on A, B, D: the same as cmp.py's.
READ NOW: 9 of Sal's 136 folds (stamped "fold": variant 0: 3; variant 1: 3; variant 2: 2; and seed 10's, stamped
"idle" on 0743e0b4, 131 rows under by 45.67). Of the folds read that play variant 1 or 2, each one (5 of 5, seeds 8, 1, 14, 14, 19) goes under as it
stood; of the stamped folds of variant 0 read (3: seeds 3, 19, 19), none. NOT READ: 127.
(6a) THE FLOOR'S OWN TEST, WRITTEN, NOT RUN, NOT TYPE-CHECKED: scratch commit 7bbb89c1a1cb57a2f404cba6b8dbc83b6a16745e
 on f4ea5788, branch agent/blender-table-trial-foldfloor0743-test, path tests/table.foldfloor.test.ts (110 lines, blob
 0d02d478; nothing else differs from f4ea5788). The unit project takes it by its name (tests/**/*.test.ts); it is no
 browser test and no night's, so vite.config.ts is not touched. It builds no scene and no night: the reader alone,
 with a made-up hold that goes 40 mm down on its way and is still under at its let go. FIVE ROWS, what each holds true:
  1. a fold: on every tick from two before its first to five after it lands the card is at or over the lower of its
     two ends, and at or over 740.0 mm; its x, z and the part of its way are those with no floor; its height is its
     own, or the lower end where its own is under; and the made-up hold does take it under on more than 10 ticks.
  2. the same when his action is cut while the hold is under (the card goes alone from under).
  3. nothing but a fold is moved: for each of the 13 other kinds the thing rides at the hold, under the top too.
  4. a fold whose hold stays over both ends is where the hold is, tick for tick.
  5. the tick the card lands is the same as with no floor, and there it is where the move says.
 "With no floor" is read off the same reader with the kind set to "discard": BY FILE handsteps.ts asks the kind in
 the floor alone (line 291; line 233 is a count's name).
 SECONDS, FORECAST (never run): 3 s; low 2 s, high 10 s, as one process of its own. WHAT IT DOES NOT HOLD: any man's
 clip, the drawn page, a night. UNKNOWN until run: whether it passes, and whether it type-checks.
(6b) THE JOINED TOP, BY GIT ALONE (one fetch of the one hash, no checkout): 07307998cb2eca1b0b812caa47e09c7a6c1c002a
 (on agent/whole-game-upper by the remote's list). 0743e0b4 is its ancestor; 2 commits past it (a5da067f, and the
 merge 07307998); ONE file differs between them: src/main.ts. The one file f4ea5788 changes, src/scenes/table/handsteps.ts,
 is the same blob on 0743e0b4 and on the top (11d39dd0); the tests tree is the same (165857a1); src/scenes/table is the
 same tree (889276a3). `git merge-tree --write-tree f4ea5788 07307998`: exit 0, NO CONFLICT, tree 98c830b9, in which
 handsteps.ts is f4ea5788's blob (1c32b0b5). So by git the floor would move there with no conflict. NOT MADE, not run there.
A read on scratch calls no bar MET. Nothing is named, offered or laid.

MENDED in 45.77 (my own slip of words): the tally of the 9 read is 3 + 3 + 2 stamped "fold" and seed 10's beside them; no number of a row is changed.

### 45.78 (B7382 (3)): FORECAST before ONE start of THREE processes on scratch 7bbb89c1, pushed first
THE START, on 7bbb89c1a1cb57a2f404cba6b8dbc83b6a16745e (f4ea5788 and the floor's test), clean, THREE PROCESSES one
after another (tool kit/notes/b7382/tools/c2.sh.txt):
 1. the type check, `npx tsc --noEmit`. If it is not exit 0 the start stops there.
 2. the floor's own test, `npx vitest run tests/table.foldfloor.test.ts`. A red row there is a finding and does not
    stop the third; a process ended by its bound stops the start.
 3. the 12 test files of 45.69 in one vitest run, side by side as vitest runs them.
SECONDS (forecast; low; high):
 1. type check: 4.9 s; low 4.5; high 7 (4.914 s on af45489e, 5.64 s on fe5aba7b). Bound 9 s.
 2. the floor's test: 3 s; low 2; high 10. NEVER RUN. Bound 13 s.
 3. the 12 files: 592 s; low 560; high 640 (592.09 s on af45489e, another base). Bound 775 s.
 THE WHOLE: about 600 s; low 567; high 657. 25 percent over the high is 821 s, over the lead's 800: so the bounds
 are 9, 13 and 775 s, 797 s together.
 / free at or over 1,900 MB, memory available at or over 6,000 MB before it.
THE TYPE CHECK: FORECAST exit 0. The new test was never type-checked; by file tsconfig.json is `strict` with no other
 check named, and the test's imports and shapes are those of tests/table.handsteps.test.ts.
THE FLOOR'S TEST, ROW BY ROW (never run; forecast by reading handsteps.ts lines 244 to 325 on f4ea5788):
 row 1 (a fold whose hold goes under the top): GREEN.
 row 2 (the same, his action cut while the hold is under): GREEN.
 row 3 (nothing but a fold is moved): GREEN.
 row 4 (a fold whose hold stays over both ends): GREEN.
 row 5 (the landing tick the same, and it lands where the move says): GREEN.
THE 12 FILES: FORECAST 12 green, 0 red; 105 rows passed, 0 failed, 0 marked to fail (men.followhand 5,
 men.moneyhand 15, scene.sal.b720-hand-rule 5, scene.sal.b931-gather 6, scene.sal.handsteps 10, scene.sal.body-wholestep
 27, table.fansteps 6, table.handsteps 16, table.touchlate 6, table.touchtick 5, table.turnshort 2, table.twonights 2).
 HOW FIRM: the six table files were green on 0743e0b4 itself in my group start (85 table files, 1,046 passed); the
 six men and Sal files were NEVER RUN BY ME on 0743e0b4's base: green on fe5aba7b and on af45489e (the stamp's base).
 For those six the forecast is A GUESS. I name none red.
Inside the start no line of handsteps.ts, of a test of record or of the new test is changed. No second start.
A read on scratch calls no bar MET. Nothing is named, offered or laid.

## 45.79 The reading of B7382 (3): the one start on 7bbb89c1, and (5), (6) by paper (Dec 12, 7:49 to 8:01 PM MT)

Print `kit/notes/b7382/facts/c.out.txt.gz`, its summary `kit/notes/b7382/facts/c.summary.txt`. Tree 7bbb89c1a1cb57a2f404cba6b8dbc83b6a16745e,
0 changes before and after. One start, three processes one after another, 7:49:09 to 7:59:08 PM. No red. No part ended by its bound.

| part | forecast 45.78 (low to high), bound | MEASURED | read |
|---|---|---|---|
| type check | 4.9 s (4.5 to 7), 9 | exit 0, 4.860 s | HELD |
| the floor's test | 3 s (2 to 10), 13; rows 1 to 5 each green | exit 0, 1.309 s; 5 passed of 5 | rows HELD; seconds MISSED low by 0.69 s |
| the 12 files | 592 s (560 to 640), 775; 12 green, 105 rows | exit 0, 592.53 s; 12 passed of 12, 105 passed of 105, 0 red | HELD |
| whole | 600 s (567 to 657), 797 | 598.70 s | HELD |

By file, rows passed: table.fansteps 6, scene.sal.body-wholestep 27, men.moneyhand 15, table.twonights 2, table.touchlate 6,
scene.sal.b720-hand-rule 5, table.touchtick 5, scene.sal.handsteps 10, table.handsteps 16, men.followhand 5, scene.sal.b931-gather 6,
table.turnshort 2. Second road: the 12 file lines sum to 105 by `bc`, the same as the runner's "Tests 105 passed (105)".
The print names the floor's test as a file line with "(5 tests)" and "Tests 5 passed (5)"; it does not print its five rows by name.

What this is and is not: MEASURED on scratch, 12 files of record and the floor's own test on the floor's tree. It calls no bar MET. Not
run: the other test files of record, a build, the browser tests, film. The floor's test was written by me for my own change.
Free on / 1,935 MB before and after; memory available 7,368 and 7,376 MB.

### (5a) The card and the hold with the floor, by paper from the prints of 45.77 (zero starts; tool `kit/notes/b7382/tools/gap.py.txt`, print `kit/notes/b7382/facts/gap.out.txt`)

The prints hold no place of a hold in x, y, z. They hold two things: the drawn card's place on each tick on each tree (ZZP), and the
drawn card's distance to Sal's body's drawn R and L hold (ZZH). As it stood the card rides at the giver's hold plus how it sat in it at
the touch (handsteps.ts, `inHold`: "It does not jump to the hold."), so the card's place as it stood IS its place by the hold, and the
floor's lift over it (height with the floor less height as it stood, same card, same tick) is how far the floored card stands off that
place. MEASURED from the prints:

| fold | rows lifted | deepest row | as it stood, height | with the floor | lift | lift over 10 mm | over 20 | over 30 |
|---|---|---|---|---|---|---|---|---|
| A (seed 14, first 5,998) | 149 | card.19 tick 6,040, riding | 700.7 | 740.1 | 39.4 mm | 101 rows | 73 | 41 |
| B (seed 14, first 11,688) | 137 | card.40 tick 11,728, riding | 701.6 | 741.1 | 39.5 mm | 99 rows | 74 | 42 |
| D (seed 19, first 13,786) | 130 | card.7 tick 13,828, riding | 701.3 | 740.8 | 39.5 mm | 99 rows | 74 | 41 |

x and z the same on both trees on each of these rows. (45.77's "39.3 mm" is how far under 740.0 the card was; the lift is to the
floor's own height, 0.1 to 1.1 mm over 740.0: 39.4 to 39.5. The lead's "up to 39.3 mm" differs from this by 0.1 to 0.2 mm; my paper
stands.) Lifted rows are 4, 5 and 3 more than the rows under 740.0 of 45.77 (145, 132, 127): rows at 740.0 or over as it stood and
under the floor's own height.

Where his hand is, by the same prints (the body's drawn holds, not the giver's hold):

| fold | deepest row, to R / L hold as it stood | with the floor | all lifted rows, to his nearer hold as it stood | with the floor | rows nearer / farther with the floor |
|---|---|---|---|---|---|
| A | 319.2 / 458.8 mm | 303.0 / 448.8 mm | 129.6 to 377.0 mm | 128.0 to 368.4 mm | 149 / 0 |
| B | 328.1 / 409.1 mm | 310.8 / 397.9 mm | 141.1 to 381.9 mm | 139.1 to 372.4 mm | 137 / 0 |
| D | 332.8 / 393.9 mm | 315.5 / 382.3 mm | 142.6 to 382.5 mm | 141.8 to 372.9 mm | 130 / 0 |

Read against the question (does the floor trade a card under the felt for a card that stands off the hand):
- MEASURED: on these three folds the drawn card stood 129.6 mm or more from his nearer drawn hold on every lifted row as it stood, the
  floor or no floor. The card was off the drawn hand before the floor.
- MEASURED: with the floor the card is nearer his nearer drawn hold on every lifted row (416 of 416), by up to 16.2, 17.6, 17.7 mm; on
  none farther. His drawn holds are over the felt on these rows; the lift is toward them.
- MEASURED: against its own place by the giver's hold the floored card is up to 39.5 mm higher, and over 10 mm higher on 101, 99, 99
  rows (about two rows of three).
- UNKNOWN: whether either is seen from the seat (no still; not asked now); which of his hands the giver's hold is on these ticks (the
  print does not say); the same on the 127 folds not read.

### (5b) The 136 folds by variant (a file holds it: `/dev/shm/b6484/dump.night.list.on0743e0b4.jsonl`; print `kit/notes/b7359/facts/rest.out.txt`)

| variant | folds | read | not read | read: under 740.0 as it stood | the not read, RECKONED |
|---|---|---|---|---|---|
| 0 | 40 (39 stamped "fold", seed 10's at 23,637 stamped "idle") | 4 (seeds 3, 19, 19; seed 10's) | 36 | 0 of the 3 stamped "fold"; seed 10's apart | not under: 36 |
| 1 | 53 | 3 (seeds 8, 14, 19) | 50 | 3 of 3 | under: 50 |
| 2 | 43 | 2 (seeds 1, 14) | 41 | 2 of 2 | under: 41 |
| sum | 136 | 9 | 127 | 5 of 8 | under 91, not under 36 |

MEASURED: the counts (the file). RECKONED, not read: "under 91, not under 36", from 5 of 5 folds of variants 1 and 2 and 0 of 3 of
variant 0 as my papers 45.72 to 45.77 have them. Three read folds of variant 0 are few; a variant-0 fold under the felt is not shut out.

### (6) The top-up stacks and `src/scenes/table/money.ts` line 118, by paper (zero starts, no line changed, nothing sent to the men's builder)

1. Whose file. The table unit's. The joined top 07307998 has it as blob 199d4873, the same as 0743e0b4 and as 7bbb89c1. Line 118 was
   written in 7a928df2 ("Table unit: money, ...", the table's first commit of the file). On agent/blender-table 9b6eac12 the file is
   blob d901ebf4; two commits past it are on the joined top (85da97f3, 26d2d379, B4436 (1), Dec 9 02:49 and 02:50; 17 lines in, 1 out):
   they are not in my branch and not in my papers. Whose those two are: UNKNOWN to me. The line itself is of the first table's line.
2. The line's own words on the joined top, line 118, inside `bringStacks` (lines 116 to 130):
   `  const hold = holdPointOf(from);`
   `holdPointOf` (cards.ts lines 546 to 549): "Where a seat's hand holds the fan when the men's units have not said: in front of his
   chest, over the rail." = the seat's place + its facing x MAN_HOLD.fromSeatM, at the felt + MAN_HOLD.aboveFeltM. Line 124 makes each
   stack at that one point (`where: "man"`), line 125 starts its way to its pile after 1 + 4 n ticks (20 stacks: the last after 77).
3. How it is drawn, by file. (i) With steps of a hand (Sal: sal/built/handsteps.ts lines 276 to 284 answers "top_up"): hidden while it
   stands (onmove.ts lines 157, 162, 184), then from the touch it rides at the hold + (the set point - the hold at the touch)
   (handsteps.ts `inHold`, line 284 on 0743e0b4), so it is drawn at the set point on the touch tick and keeps that offset: at the hand
   only if his hold is at the set point on that tick. (ii) Vince and Donnie: the giver in men/reach.ts (line 1,054) answers only
   PUSH_KINDS = ante, bet, call, raise (line 58); "top_up" gets null, so the stacks are drawn where the world has them (the set point,
   then the way to the pile) or go alone from the set point (onmove.ts `stepsOnMove`, lines 42 to 45). That agrees with the fault he found. NOT RUN.
4. What ONE line. At money.ts line 118 itself: none that I can write. On that tick the man's action for the move is not written yet
   (the stamp waits for it: handsteps.ts `waitingForHisAction`, line 443), a giver answers only for a written move, and the world's things hold
   no place of a drawn hand; line 118 can be given another set point, not a hand. The one line of the table's that decides whether a
   stack with steps is AT the hold is the reader's `inHold` (handsteps.ts line 284 on 0743e0b4 and on the joined top, blob 11d39dd0 on both):
   `const inHold = (move, steps): Vec3 => (move.kind === "top_up" ? [0, 0, 0] : sub(move.from, steps.holdAt(steps.touch)));`
   With it, and with his giver answering "top_up" (his file), a top-up stack stays hidden to the touch and is drawn at his hold from
   the touch to the let go. "While they wait" before the touch they are drawn nowhere (B844 (2)); that stays.
5. What it could break, in my order: (1) Sal's top up, which rides by the same line today (rows of tests/table.handsteps and
   tests/scene.sal.handsteps that read a top up's ride, and its landing tick: `landingTickOf` reads `inHold`, so the sound's tick can
   move); (2) the 20 stacks of one top up would ride at one point, one inside another, unless his hold differs by `nth`; (3) the step
   from the hold at the let go to the pile is another length: the 60 mm list on nights with a top up; (4) tests/men.moneyhand (15
   rows) and tests/table.touchtick, touchlate; (5) two nights the same (tests/table.twonights): the reader is the draw's, the world's
   things do not change, so I forecast no change there. All five: a forecast by file, NOT RUN. Not written, not offered.

## 45.80 Forecast before the ONE start of B7411 (6): six stills from the seat, rough (Dec 12, 9:53 PM MT), pushed before it

What starts: `kit/notes/b7411/tools/s8.sh.txt`. ONE start = EIGHT processes one after another, never two at once, nothing beside: on each
of 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5 (as it stood) and 7bbb89c1a1cb57a2f404cba6b8dbc83b6a16745e (with the floor): a take of
seed 14 at ticks 6,040 and 11,728; a take of seed 19 at tick 13,828; a draw of seed 14's two takes in one page; a draw of seed 19's
take in one page. (A page is opened on its first take's seed, so the two seeds get a page each; a take runs with the one probe file
in the tree and is taken out after; a draw runs on the clean tree.) By B7359 (1) a count is said in the mail that asks; this start was
granted unasked, so the count is said here, before the start, and in the end mail. It ends at the first part that does not exit 0.
The draw tool is still-file.deal.mjs with two prints more (the bones hand_L, a line for each of five ids); `node --check` passes; no
line of the tree is changed. Tier rough, 1,280 x 720, the head at the seat's eye turned to the felt's middle (as B7347's strip).

Seconds (from B7347's four: takes 6.664 and 6.745 s to tick 10,146; draws of three takes 34.009 and 31.934 s):

| part, each tree | forecast | low | high | bound |
|---|---|---|---|---|
| take seed 14 to tick 11,728 | 7.5 s | 6 | 11 | 13 |
| take seed 19 to tick 13,828 | 8.5 s | 7 | 12 | 15 |
| draw seed 14, two takes | 30.5 s | 27 | 38 | 47 |
| draw seed 19, one take | 26.5 s | 23 | 34 | 42 |
| the whole, two trees, with the checkouts | 148 s | 128 | 190 | 234 (under 1.25 x 190 = 237.5; under 800) |

Each of the six stills, from the prints of 45.77 through B7347's camera (`kit/notes/b7411/facts/fc.out.txt`): on all three ticks the
five folded cards ride side by side at z -29.2 mm, x -217.8 to -129.8 mm; as it stood at heights 700.7 to 702.2 mm, with the floor
at 740.1 to 741.6 mm.

| still | does the card show from the seat | with the floor, does a gap between the card and the hand show |
|---|---|---|
| A, seed 14 tick 6,040, card.19, as it stood | NO: under the felt; none of the five shows | (not asked) |
| A, with the floor | YES: its back on the felt about px (532, 353); all five show | YES: his right hand's bone 80 to 140 px over the card's middle in the picture, felt between |
| B, seed 14 tick 11,728, card.40, as it stood | NO; none of the five | (not asked) |
| B, with the floor | YES, about px (565, 353); all five | YES, 80 to 140 px |
| D, seed 19 tick 13,828, card.7, as it stood | NO; none of the five | (not asked) |
| D, with the floor | YES, about px (575, 353); all five | YES, 80 to 140 px |

Also forecast: between the two trees no px differs by more than 8 of 255 outside the cut at the cards and the hand (as B7347's strip:
all inside the cut). Where his hand is on these ticks I hold no print (B7347's seed 1 at tick 10,136: hand_R at (-217.8, 886.9,
-378.2) mm, px (552, 238)): the 80 to 140 px is from that one row of another fold. A guess: whether a rough still shows a card's
edge through the felt as it stood. Root's free forecast 1,905 MB or more through the start; memory available 6,000 MB or more.

## 45.81 The reading of B7411 (6): six rough stills from the seat (Dec 12, start 9:47:15 PM, end 9:49:37 PM MT by the print)

Mend of my own slip: 45.80's heading says "9:53 PM MT". That was a guessed time. It was written and pushed by 9:47:10 PM (clock read).

Stills branch `stills/table_builder_twenty`, commit 7e685a19366c1d7415b939bc442a8f02b514be54: folder `stills/table_builder_twenty/b7411.seat/`
(six stills as JPEG q90, each with its `.record.json`: the full commit, 0 changes; and the sheet
`fold.seeds14.19.ticks6040.11728.13828.seat.rough.sheet.jpg`, 6,112 x 1,512, with its record), prints in `b7411.seat.facts/`.
Upper row of the sheet: drawn on 0743e0b4. Lower row: drawn on 7bbb89c1. Beside each still its cut at three times, box 240 x 240 px
at (434, 222), (434, 221), (434, 221): the five folded cards' middles and Sal's bone hand_R on both trees are inside it, 12 of 12 a column.

The start, MEASURED (`kit/notes/b7411/facts/s8.out.txt`): eight processes in turn, each exit 0, no bound reached.

| part | forecast (low to high) | 0743e0b4 | 7bbb89c1 | read |
|---|---|---|---|---|
| take seed 14 | 7.5 s (6 to 11) | 6.969 s | 6.915 s | HELD |
| take seed 19 | 8.5 s (7 to 12) | 7.232 s | 6.829 s | the second MISSED low by 0.17 s |
| draw seed 14, two takes | 30.5 s (27 to 38) | 30.606 s | 29.572 s | HELD |
| draw seed 19, one take | 26.5 s (23 to 34) | 26.351 s | 24.339 s | HELD |
| whole | 148 s (128 to 190) | 141.947 s (the eight sum to 138.812 s) | | HELD |

Root's free least 1,927 MB (forecast 1,905 or more: HELD). The takes' sha256 are the same on the two trees at each tick (08c13a55,
b8a9056e, 4d332452): the world's state is the same; the trees differ in the drawing alone.

Each still, MEASURED two ways: the mean colour of the 5 x 5 px at each card's drawn middle (`shows.out.txt`: a card back's red, the
felt's green, or other), and my own look at the cuts. The places are the page's own (lines SEENALL, HANDS).

| still | forecast | MEASURED | read |
|---|---|---|---|
| A as it stood (card.19 at 700.7 mm) | does not show; none of five | card back red at 0 of 5 middles; no card back in the cut by my look | HELD |
| A with the floor (card.19 at 740.1 mm) | shows at px (532, 353); all five; a gap to the hand | red at 5 of 5; five backs in a row on the felt; card.19's middle 109.1 px and 375.2 mm from the bone hand_R, felt and his money between | HELD |
| B as it stood (card.40 at 701.6) | does not show; none | red at 0 of 5; none by my look | HELD |
| B with the floor (card.40 at 741.0) | shows at px (565, 353); all five; a gap | red at 5 of 5; card.40's middle 112.8 px and 385.7 mm from hand_R | HELD |
| D as it stood (card.7 at 701.3) | does not show; none | red at 0 of 5; none by my look | HELD |
| D with the floor (card.7 at 740.7) | shows at px (575, 353); all five; a gap | red at 4 of 5; card.7's middle is the colour (178, 147, 118), not a card back's: by my look the pot's heap of notes is drawn over the right end of the row, card.7 under it; 115.2 px and 390.7 mm from hand_R | MISSED: card.7 does not show at its middle; four show |

- MEASURED: px differing by more than 8 of 255 between the two trees: 1,514, 1,561, 1,275, every one inside the cut (0 outside). HELD.
- MEASURED: Sal's bone hand_R is at (-219.3, 865.1 to 880.3, -383.0) mm on the three ticks, the same on both trees; hand_L at
  (154.1 to 156.5, 861.7 to 862.1, -352.1 to -354.9). The bone is 375.2 to 390.7 mm from the deepest card with the floor (390.1 to
  406.5 as it stood). These are more than 45.79's "to his R hold" (303.0 to 315.5): the hold is not the bone hand_R; my forecast of
  80 to 140 px held (109.1 to 115.2).
- So from the seat, rough, on these three rows: as it stood no folded card is drawn in the picture; with the floor the cards are
  drawn in a row on the felt with felt between them and his hand, and on D the row's right end is under the pot's notes.
- NEW finding (D with the floor): the riding cards' row at x -217.8 to -129.8, z -29.2 mm crosses where the pot's heap lies on that
  tick; the card is drawn at the felt's height inside the heap. As it stood the same row went under the felt there. Not mended.
- UNKNOWN: film tier; any other tick of the ride; the 127 folds not read; what the nearest eye sees. A rough still calls no bar MET.

## 45.82 B7411 (7), by file: the top-up stacks and a make at the hand's hold (zero starts, no line changed, nothing sent to a builder)

Read on 0743e0b4 (money.ts blob 199d4873 and handsteps.ts blob 11d39dd0, the same on the joined top 07307998). The men's points are
as the lead's B7411 (5) carries them: STATED. I have not read his paper itself. Nothing here is run.

### (a) His points, one by one

1. AGREE on the lines: money.ts l.118 (`const hold = holdPointOf(from);`), l.124 (each of the count made at that one point, `where:
   "man"`), handsteps.ts l.284 (`inHold`: as it sat at the touch). His 173.3 to 301.3 mm: his measure, STATED. AGREE that the make
   has to be at the hold, and here I take back half of 45.79 (6): my one line there (`inHold` given [0, 0, 0] for "top_up") would
   draw the stack at his hold but would leave `move.from` at the set point, and the 30 mm at the touch is read from `move.from`
   (his 3). Where my reading differs: the make is the world's (money.ts runs on the tick of the game's event `man_tops_up`,
   index.ts l.121 to l.122). On that tick his action for it is not written (handsteps.ts l.433 to l.437 write it later, `stampMen`),
   so neither the clip's variant nor a giver's answer is there, and the world may not read a drawn bone. A make "at the hand's hold"
   can only be a closed form the world holds: numbers by seat (and by number of the stack), given by him.
2. AGREE by file: l.125 starts stack n after 1 + 4 n ticks (`delayTicks`), a world's way each. What he has NOT READ, read here:
   - the table's own landing sound does NOT read it: moneydrop.ts l.24 sounds only `landed` rows with a speed over 0, and a thing that
     ends a way is said with speed 0 (cards.ts l.368). The sound system's own money sounds (src/sound): NOT READ by me.
   - the player's hand: a stack with `where: "man"` cannot be taken (queries.ts l.223) nor landed on (landing.ts l.519, l.1,020);
     from its start it is on the world's way, and the world's place is what a hand meets. Drawn at rest by count 41 to 44 and at rest
     in the world by count 107, the two are apart for up to 66 counts on the last stacks. Which rows read it: none found by name.
   - draw.ts l.1,968 (`atRest`) reads `where` and the path: the stack is not "at rest" for the draw until the world's way ends.
3. AGREE: `touchMostM: 0.03` is handsteps.ts l.95; it is read by tests/men.reach.test.ts l.109 and tests/table.handsteps.test.ts
   l.194 (`d > STEPS.touchMostM + 1e-9 && !s.far`). With the make left at l.118's point and his giver answering, that is over by his
   143 mm and more. Held only if `move.from` (the stamp's mvFx, mvFy, mvFz, handsteps.ts l.354 to l.356: the thing's place when its
   way is started) is within 30 mm of his hold at the touch.
4. AGREE: handsteps.ts l.438 (the stamp's cut: the first tick he does another action) needs no change; onmove.ts l.80 to l.103
   (`withNamedTouch`) and l.157 (`notOutYet`: hidden while it stands) need none.
   C28: AGREE by file that a namer may give the touch, the let go, the hold and the cut (handsteps.ts l.150 to l.165, `NamedTouch`;
   onmove.ts l.86 to l.101). Two things his way A meets there: onmove.ts l.87 takes a namer's fuller answer only where the seat's
   giver HAS steps for the move (`on && !on.alone`), and men/reach.ts l.58 answers no "top_up" today, so the giver must answer too;
   and the ride is still "as it sits in that hold at the named tick" (l.72 to l.73), so the namer's hold does not bring the stack
   to the hand either: the make's place does.

### (b) What a make at the hand's hold takes on the table's side (a list, not written), in order

1. A closed-form place for a top up's make by seat, beside `holdPointOf` (cards.ts l.546 to l.549): where his pad is at the touch of
   his top-up clip. The numbers are his. OPEN, his to say: how many variants his top up has; the variant is not known on the make's
   tick, so one place a seat must be within 30 mm of his hold at the touch in every variant, or the place must be set later (5).
2. money.ts l.118: that place for `by?.kind === "top_up"` at Vince and Donnie; `holdPointOf(from)` as now for all else. The same line
   serves `breakRoll` (l.139 to l.141) and a push with too few stacks (l.152): both stay on today's point unless ruled.
3. money.ts l.124: each stack at its own place by number (his words): the offsets are his; one point for 20 is today's.
4. money.ts l.125: only if the world's rest is to come with the drawn rest (count 41 to 44, not 107): other delays for a top up.
   This is the one that moves the world's ticks.
5. Only if 1 cannot hold for every variant: `stampMen` (handsteps.ts l.433 to l.437) would set the waiting stack's place and its way's
   start when his action is written, from a closed form by seat, variant and number. More lines, and the world's way moves.
6. No change: handsteps.ts l.284, l.95, l.438; onmove.ts l.80 to l.103, l.157, l.162, l.184.

Sal: his top up can keep its landing tick while Vince's and Donnie's change, IF 2, 3 and 4 are keyed by seat: his `from`
(`holdPointOf("Sal")`), his delays and his giver's steps (sal/built/handsteps.ts l.276 to l.284) are then the same to the last bit,
and `landingTickOf` reads nothing else. RECKONED by file, NOT RUN. Not keyed by seat, Sal's moves.

### (c) The tests: moves or holds (by `grep` of each file for a top up, `bringStacks`, `holdPointOf`; rows NOT READ unless said)

| test | lines naming a top up | with a make keyed to Vince and Donnie (b 1 to 3) | with the delays changed too (b 4) |
|---|---|---|---|
| table.handsteps | 0; l.194 reads the 30 mm in a night | RECKONED holds, and is the row that goes red if his giver answers and the make is NOT moved | RECKONED holds |
| table.dynamics | 6 (l.471, a scripted `man_tops_up`) | RECKONED moves if a row reads the stacks' places; row NOT READ | RECKONED moves |
| table.twonights | 0 | RECKONED holds (a closed form: the same night twice is the same) | RECKONED holds |
| table.touchtick, table.touchlate | 0, 0 | RECKONED hold | RECKONED hold |
| scene.sal.handsteps | 3 (l.109 a made Sal "top_up v0" from its own place; l.186 nights of seeds 2, 5, 9, Sal's top_up 0 over 60) | HOLDS by file if keyed by seat: Sal's is not touched | holds if keyed |
| scene.sal.money-top-landing | 4 (seed 1987, Sal's eight stacks at tick 81,756) | holds if keyed by seat | holds if keyed |
| scene.sal.ended-pace | 21 (Sal's) | holds if keyed by seat | holds if keyed |
| men.moneyhand | 1 (l.438, a comment: he comes into a push from the top up) | RECKONED may move: the stacks of the push after a top up; row NOT READ | RECKONED moves |
| men.reach | l.109 reads the 30 mm of his giver | his; it is the row that says whether (b 1) holds | his |
| the 60 mm list on top-up nights | not a file I can name by grep | RECKONED: the step at the touch is 0 if the make is at the hold; the go from the let go is his hold to the pile | the same |
| table.fansteps, table.turnshort | 0, 0 | RECKONED hold | RECKONED hold |

In 45.79 (6) I named table.touchtick and table.touchlate as tests that could break: by grep they name no top up; RECKONED hold.

### (d) B4436 and B4459

NOT HELD. My papers hold no ruling B4436 or B4459: `git grep` over kit/ on my paper branch finds one line, my own of 45.79 that
names the two commits, and none on agent/blender-table 9b6eac12. The two commits (85da97f3, 26d2d379) are not in 9b6eac12.

Mend of 45.82, my own slips in line numbers, read again by `grep -n`: the stamp's writes are handsteps.ts l.433 to l.437 (I wrote
l.431 to l.435), and the namer's fuller answer is taken at onmove.ts l.87 (I wrote l.86). Mended above; nothing else changed.

## 45.83 B7424 (5), by file: his proposal (f), one plan, the smallest trial, his (d) (zero starts, no line changed, nothing sent to a builder)

Read on 0743e0b4. The men's points are as the lead's B7424 (3) carries them: STATED. I have not read his papers. Nothing here is run.

### (a) His (f), part by part

**f1. A payment taken from stacks that still wait with the man leaves on the push's let go step (money.ts l.154, l.155).**
- AGREE by file with his (a) and (b). `loose()` (money.ts l.150) is `moneyOf` (l.29: the owner and the spot "pile"); it does not read
  `where`, so stacks that wait with the man are in it. l.154 takes the highest first, and the waiting ones stand at `holdPointOf`'s
  height, the felt + 0.2 m (cards.ts l.548, layout.ts l.399). l.155 calls `toPot` (l.252 to l.259): the stack is the pot's at once
  (l.255 to l.257), and `startPath` starts its way from where it is (cards.ts l.121) at tick + 3 n (l.135), and writes the stamp
  anew as the push's (cards.ts l.111; handsteps.ts l.347 to l.360, `mvFromHand` at l.360 since it is still "man").
- Where the table's lines say otherwise: l.155's delay is a number fixed at the call. The call is in `show` (index.ts l.88, called at
  l.348) on the tick of the game's event; `stampMen` runs after it (l.357), and his action for the move is written 0 to `waitTicks`
  later (handsteps.ts l.397 to l.399). So as l.154 and l.155 stand they CANNOT hold a stack until a tick given from outside.
- They can with a wait kept in the world, and the table has one already: the first deal. `things.waitingDeal` (index.ts l.126, l.135)
  and `dealWaiting` (l.221 to l.235) read `world.men[dealer].action` and `.actionSince` each tick and deal when his hands begin
  (l.229), or after `DEAL_WAITS_AT_MOST_STEPS` (l.196, l.231), or at once where the seat has no puppet (l.227, l.231). The world
  reads the man's state there, never a drawn bone.
- Where the table would read the tick: in the world's step, beside index.ts l.349 and before l.357, from `world.men[seat]` (action,
  variant, actionSince) and numbers by seat, action and variant given by him (ticks from his action's start to his let go). His
  namer is not that place today: "nothing in the world reads it" (handsteps.ts l.143); it answers the reader at a drawing
  (onmove.ts l.80) and "Nothing is kept of an answer" (l.140). OPEN, his to say: whether his late steps can be reckoned from
  `world.men` alone. If yes, numbers are enough. If only his namer knows them, the world would have to call a function a scene
  registered: new on the table's side, and the same night twice is the same (table.twonights) only if it reads the world and the tick
  alone.
- What the table does when no tick is named: today's l.155, at once where the seat has no puppet or no numbers (as l.227), and after
  a bound of ticks where his action does not begin (as l.231). The bound is a number to be ruled.
- What must be true on the table's side:
  1. The wait is kept on the thing (`t.data`, plain data). `ThingsSlice` is src/core/world.ts (l.183), not a file of the table's.
  2. The stack's place at the PUSH's touch. The reader rides it "as it sat at the touch" from the stamp's place (handsteps.ts l.284;
     l.354 to l.356: where it lies when the payment's way is started). A waiting stack lies at the make's point, which by 45.82 (b 1)
     is his hold at the TOP UP's touch. The push's hold at the push's touch must be within 30 mm of it (l.95), or the payment's stack
     must be given its own place when it is chosen (`from`, cards.ts l.121, is there; the stamp reads the thing's place and not
     `from`: one more line). His to say: how far apart the two holds are, by seat.
  3. l.154 chooses by height. With the make at his pad and no longer 0.2 m over the felt, the waiting stacks may not be the highest,
     and the payment would be taken from his piles. His y, and a ruling: the payment from the waiting ones first, or highest first.
  4. `toPot` makes the stack the pot's at the choice (l.255). Held, it must still be the pot's on the game's tick (`potOf`, l.30), so
     only the way waits. Then `potTo` (l.285) can choose a held stack (see (d)): `startPath` must drop the hold as it drops the
     other ways (cards.ts l.115 to l.117).
  5. While held it is "man": not to be taken (queries.ts l.223), nothing lands on it (landing.ts l.519), not drawn standing
     (onmove.ts l.157). No change.

**f2. The other stacks' clock starts on a tick the men name (money.ts l.125).**
- By file l.125 fixes each start at the make: tick + 1 + 4 n. Stack 0 leaves on the next tick, before his action can be written. So
  for a named start the make must hold them first (as f1) and write the start when it is named. Writing a way's start later has a
  precedent (queries.ts l.926 to l.927). No tick named: today's 1 + 4 n from the make's tick, by the same bound.
- What must be true: keyed by seat, so Sal's is not moved; and at Vince and Donnie the world's rest no longer comes at count 107,
  so every row of record that reads a night with a top up of theirs can move (RECKONED; rows NOT READ).

**f3. His namer names ticks of the clock and cannot name a drawn step.** AGREE: the table can take ticks only. DIFFER as under f1:
the world must keep what it reads (on the thing), so a tick once read stays read whatever is named later.

**f4. Where a must takes the push's place the men name nothing and today's clock stands.** AGREE: it is the fall back above. The
stack then goes alone from the make's point, with no hand at it, as it does today from the table's point.

**f5. The sound.** src/sound NOT READ by me; not the table's.

### (b) One plan for the place and the clock (a list, not written)

| step | whose | what | needs |
|---|---|---|---|
| 1 | men | numbers: for Vince and Donnie, the place of top-up stack n (x, y, z in the room) at his top-up clip's touch, true within 30 mm in every variant; the push's hold at the push's touch | from the table: read at money.ts l.118 and l.124 |
| 2 | men | numbers: by seat, action and variant, the ticks from the action's start to the let go of top-up stack n, and to the push's let go; whether late steps are in `world.men` | from the table: read in the waiting step (7) from `world.men[seat].action`, `.variant`, `.actionSince` |
| 3 | table | money.ts l.118: the place of 1 for a "top_up" at Vince and Donnie; Sal, `breakRoll` (l.139 to l.141) and a short push (l.152) as today | 1 |
| 4 | table | money.ts l.124: each stack at its own place by number | 1 |
| 5 | table | money.ts l.125: at Vince and Donnie the stacks are made held; the start is written when the top up is seen begun | 2, the bound |
| 6 | table | money.ts l.154: which stacks pay (a ruling); l.155: a payment's stack that waits with the man is held to the push's let go + 3 n | 2, the bound, the ruling |
| 7 | table | index.ts beside l.349: the waiting step (as `dealWaiting`); cards.ts `startPath`: a new way drops the hold | none |
| 8 | men | his giver answers "top_up" (men/reach.ts l.58) and his namer names the same ticks as his numbers of 2, so the drawn and the world agree | the table's lines of 5 and 6 |
| 9 | none | no change: handsteps.ts l.284, l.95, l.438; onmove.ts l.80 to l.103, l.157 | |

Order: 1 and 2 first (numbers), then 3, 4 (the place, the world's ticks unmoved), then 7, 5, 6 (the clock, the world's ticks move), 8.

### (c) The smallest scratch trial of that plan (this asks for none)

- Files: src/scenes/table/money.ts (about 25 lines: a table of numbers by seat, l.118, l.124, l.125, l.154 to l.155);
  src/scenes/table/index.ts (about 20 lines: the waiting step); src/scenes/table/cards.ts (about 3 lines: drop the hold); one new
  row file, scratch, tests/table.topuphold.test.ts (about 90 lines). About 50 lines of src. `new WeakMap` in src/scenes/table stays
  4; no import from src/shop; no line of src/hands, src/shop, the men's or Sal's files; no test of record changed.
- The one row: a made world, Vince's `man_tops_up` of 3 stacks and his ante on one tick (as the game asks: actions.ts l.77 to
  l.82), a made state of the man whose "top up" begins 2 ticks later and his push after it, made-up numbers in his numbers' place.
  It reads: each stack made at its own place by number and none at `holdPointOf("Vince")`; no way started before the named tick; the
  payment's stack "man" until the named let go and started then; with no puppet at the seat every start as today's to the tick;
  Sal's top up as today's to the tick.
- Forecast of its one start: TWO processes in turn (the type check, then the one row file). Type check 5 s (4.860 s MEASURED at
  B7382), the row 2 s (the floor's row file took 1.309 s); whole 8 s, low 6, high 14; bound 17.5 s.
- What it does not show: his hand (the numbers are made up), a night, any test of record that may move (45.82 (c)).

### (d) His (d): take stacks back inside the 24 counts; what the table's lines do today

- The game says `stacks_returned` from `playerIsAllIn` (game.ts l.684 to l.703, l.702). The table: index.ts l.115 to l.116,
  `potTo(things, seat, stacks, tick, clock, take_back)`.
- `potTo` (money.ts l.277 to l.316) chooses from `potOf` (the spot "pot", l.30): rolls first, then by id (l.285). It does not read
  `where` or whether a piece is on a way. The push's stacks are the pot's since l.255, so one that still waits with the man or is
  in the air can be chosen. Its way is started anew from where it is (cards.ts l.121) to his pile (l.297 to l.300), the highest
  first, 3 ticks apart (l.311 to l.312); its stamp is written anew as "take_back" (cards.ts l.111), with `mvFromHand` if it still
  waited (handsteps.ts l.360). So in the world a stack can go from the make's point to his pile and never lie in the pot.
- The top up's other stacks are his pile's, not the pot's: `potTo` does not touch them. Their ways go on by l.125's clock to the
  count they had. Nothing in the world cuts a way when his action is cut.
- The stamps: `stampMen` (handsteps.ts l.438) writes the cut on every stamped stack of his whose action is no longer the one he
  does: the top up's stacks and the push's. Drawn (handsteps.ts l.300 to l.305): cut before the let go, the stack leaves at the
  cut, from his hold if he had touched it, else from where it lay, alone, in 12 ticks or more (l.103); hidden while it stands
  (onmove.ts l.184).
- "Drops the push that waited": his queue's. In the world the push's stacks were sent on the payment's tick (l.155) and reach the
  pot with or without his hand. With f1's hold, a held payment whose push is dropped waits on a tick that is never named: the
  bound is what sends it, so the bound cannot be left out.
- The 24 counts and any row of it: NOT READ, nothing run.

### To 45.82 (d), one line more

By file: money.ts l.63 on 0743e0b4 names "the lead's B4436 (1) and B4459 (1), Dec 8, 2026" as the half turn of the player's
stacks (l.75), and tests/table.stackband.test.ts names them too. Neither is in agent/blender-table 9b6eac12 (`git grep`, 0 lines).
They are rulings on the half turn, not on l.118. No paper of mine holds them as rulings to me: NOT HELD stands.

## 45.84 B7436 (4): the forecast of the smallest trial, pushed before its start

The code: scratch a99544fb5cf515fa479c0715e8cfeafae53e4acf on agent/blender-table-trial-topuphold0743, a branch of its own laid on
0743e0b4 (as the floor's was), NOT run. Nothing is named by it; no bar reads it; no test of record is changed.

Where it differs from 45.83 (c), my own paper: the waiting step is in money.ts (`stepHeldStacks`) with 3 lines in index.ts, not 20
lines in index.ts; the src is 95 lines added and 7 taken off (money.ts 93, cards.ts 5, index.ts 4), not about 50; the row file is
169 lines with seven parts, not about 90. With no numbers for a seat (`TOPUP_TRIAL` is empty in the src) every line does what it
did. The row sets made-up numbers for Vince and takes them off again; it says in its own words that the numbers are made up and
that it shows the table's lines and not a man's hand. The lead's B7436 (3) is in it for the trial alone: a payment after a top up
of the trial is paid from the top up's own stacks that still wait, the lowest number first, then by height.

The start: ONE start of TWO processes in turn (kit/notes/b7436/tools/run.sh.txt): `npx tsc --noEmit`, then, only if it is exit 0,
`npx vitest run tests/table.topuphold.test.ts`. No line is changed inside it.

| | forecast | low | high |
|---|---|---|---|
| the type check | 5 s, exit 0 | 4 | 8 |
| the row file | 3 s, exit 0, 7 of 7 green | 1.5 | 6 |
| the whole | 8 s | 6 | 14 |

Bound: 17.5 s for the whole (the type check ended at 10 s, the row at what is left of 17.5 s). Ended by its bound, or not exit 0:
I stop and mail; no second try. Gates: / free and memory available each at or over 1,640 MB.
What I am least sure of, said before: the code and the row were written without being run, so a type error or a red part is
possible; it would be a red of the trial and not of a test of record.

## 45.85 B7436 (4) the trial's start as read, and (5) by file

### The start (MEASURED; the print is kit/notes/b7436/facts/run.out.txt)

On a99544fb5cf515fa479c0715e8cfeafae53e4acf, 0 changes, / free 1,929 MB, memory available 7,342 MB at the start. ONE start, TWO
processes in turn, no line changed inside it.

| | forecast (low to high) | MEASURED | |
|---|---|---|---|
| the type check | 5 s (4 to 8), exit 0 | 4.316 s, exit 0 | HELD |
| the row file | 3 s (1.5 to 6), exit 0, 7 of 7 | 1.508 s, exit 0, 6 of 6 green | seconds HELD; the count MISSED: the file has six tests (its seven parts are in six, 1 and 2 in one) |
| the whole | 8 s (6 to 14), bound 17.5 s | 5.863 s | MISSED low by 0.14 s |

A second road: the two parts sum to 5.824 s of the whole's 5.863 s; `grep -c '^  it('` on the row file at a99544fb gives 6.

What the row holds, with MADE-UP numbers and a man's state set by hand (it shows the table's lines, not a man's hand, no clip, no
night): each stack of the top up made at its own place by number and none at the table's point; the payment on the top up's tick
is the top up's stack 0 though his piles stand higher (the lead's B7436 (3), for the trial alone); 0 ticks on which a stack had
left the man or its place before its named tick, over 461 ticks; the starts written when his top up and his push are seen begun
are the named ones to the tick; with no puppet every start is today's to the tick; with a man who begins nothing the held stacks
go on today's clock at the bound; Sal with no numbers tops up at the table's point on today's ticks with nothing held; a stack
taken back out of the pot is held no more.

What it does NOT hold (limits of the trial, by file):
- The stamp. The payment's stamp is still written on the payment's tick (cards.ts `startPath`, handsteps.ts `stampMove`), and
  `stampMen` gives it the action he does within `waitTicks` of that tick (handsteps.ts l.431 to l.437), which in a run is the top
  up and not the push. The trial holds the world's way only. For the drawn hand the stamp would have to be written anew when the
  push is seen begun (about 5 lines; not written).
- The place at the push's touch (45.83 (a) f1, must 2): the payment's stack stays where the top up made it.
- No test of record was run on a99544fb. With no numbers in the src every line does what it did: READ, not MEASURED on a night.

### (5) C37, by file and by his counts (STATED through the lead); nothing run

The other stacks' starts are start + 1 + n times the step (money.ts l.125, n from 1 to count - 1). For the last to leave by a
count E, with whole ticks: step = the whole part of (E - start - 1) / (count - 1).

| man, by his counts | start | E | count | step that fits | the last leaves on |
|---|---|---|---|---|---|
| Donnie, call.1, from the push's touch first drawn | 60 | 108 (call.1 ends) | 20 | 2 (2.47 by the sum; 3 gives 118) | 99 |
| Donnie, from step 13 or step 15 of the push | 80 or 84 | 108 | 20 | 1 (1.42 or 1.21) | 100 or 104 |
| Vince, push-a-bet.3, from the push's touch first drawn | 40 | his clip's end: not in the mail, UNKNOWN | 20 | 2 if his end is 80 or later; 4 only if 118 or later | 79 with 2 |

- The count is the game's (index.ts l.122: the dollars by the stack's worth), so no one step fits every top up: it has to be
  reckoned from E, the start and the count where the start is written, 4 at the most as today, 1 at the least. When even 1 does
  not fit (more stacks than ticks left), the rest leave after his hand, or several on one tick: a ruling.
- Where the table would write it: where the start is written when the tick is named (the trial's `stepHeldStacks`: the delay kept
  on the stack is today's 1 + 4 n; it would be 1 + step times n). He would give E by seat, action and variant beside the let go.
  The trial as run names the top up's stacks from his TOP UP's start; C37's way names them from the PUSH: the same line, another key.
- Another rule that does it with no new step: leave the other stacks on today's clock from the top up's first tick (the last on
  count 79 for both, by his count) and hold the payment alone. Then the others still leave while his hand is elsewhere (his (a)).
- With step 2 the stacks leave 30 a second, with 4 as today 15 a second. Rows that read their landing ticks move (RECKONED).

### (5) Stacks whose own tick is past when a must takes the push's place, by file

- Today nothing waits: every way is started on the game's tick (money.ts l.125, l.155) and goes with or without his hand.
- With the trial's lines (a99544fb): a held stack is named only by an action of his that has numbers and began on the hold's tick
  less 1 or later. A must with no numbers names nothing, so the stack waits to the bound (`waitMost`), and then goes on today's
  clock from that tick: the payment at once, the others 1 + 4 n after, each alone from where it was made. A named tick that is
  already past is taken as the tick it is read on (`Math.max(tick, ...)`): the stack leaves at once, never before.
- So the bound is what the table does. It has to be longer than his longest wait from the hold to a let go (by his counts 84 for
  Donnie from the top up's first tick) and is a number to be ruled; made up as 90 in the row. Whether the table can know sooner
  that the push will not come (his queue): NOT READ; his slice holds no word of what waits (his (b), STATED).
- Drawn, such a stack is hidden while it stands (onmove.ts l.157, l.184) and then goes alone, as today from the table's point.

## 45.86 B7447 (5): the stamp's lines typed on scratch, and the forecast of their one start, pushed before the start

Written at 10:36:13 PM MT (clock read by the command that wrote this line). / free 1914 MB, memory available 7364 MB (MEASURED).

- Code: scratch 796aa9b7652f2cbfdad916f7e531ca1cb981db65 on agent/blender-table-trial-topuphold0743, on a99544fb. NOT RUN before
  this forecast. Against a99544fb: src/scenes/table/handsteps.ts 16 lines added (`restampFor`: 6 lines that write, 10 of words and
  frame), src/scenes/table/money.ts 4 added and 1 off (the call, in `stepHeldStacks`, only for a stack held for a push); the row
  file tests/table.topuphold.test.ts 56 added (one more test, the eighth part), 225 lines, 7 tests by grep.
- What the lines do: on the tick his push is seen begun in `world.men`, the payment's stamp gets that tick as its first tick and
  the push's action, variant and start (the six keys `stampMen` writes at l.431 to l.437, and `mvFirst`). Its place, its top, its
  number and its kind stay. Nothing else is written anew: the top up's own stacks keep the top up's stamp; a stack that goes at the
  bound, or at a seat with no puppet or no numbers, keeps the stamp it had.
- Not in them, by file: until the push is seen begun the payment's stamp still has the top up's action (as today); on the push's
  own first tick the stamp is not yet the push's (the table sees the action a tick after: reach.ts l.719 to l.724, READ).
- `new WeakMap` in src/scenes/table: 4 (grep). Imports from src/shop in src/scenes/table: 0 (grep). No test of record changed.

**The start: ONE start of TWO processes in turn** (the type check; then, only if it is exit 0, the one row file), on 796aa9b7 with
0 changes, by kit/notes/b7447/tools/run.sh.txt. Bound of the whole 17.5 s (the type check ended at 10 s, the row at what is left).

| part | forecast | low | high | from |
|---|---|---|---|---|
| type check | 4.5 s, exit 0 | 4 | 8 | 4.316 s and 4.860 s MEASURED |
| the row | 1.6 s, exit 0, 7 of 7 green | 1.3 | 6 | 1.508 s MEASURED with 6 tests |
| whole | 6.1 s | 5.5 | 14 | 5.863 s MEASURED |

**What makes it fall:** the type check not exit 0 (then the row does not run); any of the 7 tests red; fewer or more than 7 tests;
the whole under 5.5 s or over 14 s; the whole ended by its bound (then I stop and mail at once, no second try).
The lines of the new test I am least sure of, none run: that before the push the stamp reads "top up" with the start of the top up
(it rests on `stampMen` waiting 4 ticks, 60 by 15); that the top up's stacks are cut on the push's first tick; that for a man who
begins nothing the stamp is written 4 ticks after the payment with "rest". A red there is a red of the row and is said as one.

## 45.87 B7447 (5) the start as read, and B7447 (4) by file (the two windows)

Written at 10:37:28 PM MT (clock read by the command that wrote this line). / free 1914 MB, memory available 7361 MB (MEASURED).

### (5) The start (MEASURED; the print is kit/notes/b7447/facts/run.out.txt)

ONE start of TWO processes in turn on 796aa9b7652f2cbfdad916f7e531ca1cb981db65, 0 changes, no line changed inside it; started
10:36:24 PM by the print; / free 1,928 MB and memory available 7,374 MB at the start.

| part | forecast (low to high) | MEASURED | |
|---|---|---|---|
| type check | 4.5 s (4 to 8), exit 0 | 4.913 s, exit 0 | HELD |
| the row | 1.6 s (1.3 to 6), exit 0, 7 of 7 | 1.308 s, exit 0, 7 of 7 green | HELD (over the low by 0.008 s) |
| whole | 6.1 s (5.5 to 14); bound 17.5 s | 6.242 s | HELD |

- SECOND ROAD: the parts sum to 6.221 s of 6.242 s; `grep -c '^  it('` on the row file gives 7.
- The three lines of the new test I was least sure of are green with the rest.
- What the new test holds, in made-up numbers and a man's state set by hand (the row says so in its own words): the payment's
  stamp has "top up" and the top up's start until the tick before his push is seen begun; from the tick the push is seen begun
  to its let go (37 ticks) it has "push a bet", variant 3, the push's start, that tick as its first tick and as the tick it was
  written, and no cut; a reader of the stamp (`moveOf`) is given the push, the kind "ante" and the place the top up made it; the
  top up's other stacks keep the top up's stamp, first tick the game's, cut on the push's first tick as today; for a man who
  begins nothing the payment's stamp keeps the payment's tick and is written 4 ticks after it with "rest".
- NOT held by it: his hand; a night; what his giver answers to that stamp; the place at the push's touch; the push's own first
  tick (the stamp is the push's one tick after: the table sees his action a tick late, reach.ts l.719 to l.724, READ).
- No test of record was run or changed. 796aa9b7 is scratch; nothing is named by it; no bar MET.

### (4) (a) Which end my rule means; may a stack leave from under no hand

- My rule in 45.85 took E as the CLIP'S END (count 108 for Donnie's call.1), in C37's words as they reached me ("ends on count
  108 ... after his hand went home"). I had no count for when his hand leaves the place. By his print as B7447 2 (a) carries it
  (STATED) the pads' middle is 65.7 mm off on count 88 and home on 104. So my end is past his hand: with my step of 2 the stacks
  leave on 63, 65, ... 99, and 6 of the 19 leave after 87 (89 to 99), 8 after 83. My end was the wrong one for "under his hand".
- By file, may a stack leave from under no hand: the table's own rule says a thing moves when the hand that moves it is at it
  (handsteps.ts l.1, the lead's B528 and B572), and a giver's touch is "within `STEPS.touchMostM`" (0.03 m) of where the thing
  lay (l.68, l.95). The reader itself does not test the 30 mm: it rides the thing as it sat from the hold at the touch (`inHold`,
  "It does not jump to the hold"). With no steps a thing goes alone and is counted (`noSteps`). So the files let it and count it;
  the rule they are written for says no. A stack of a top up is hidden until it leaves (onmove.ts l.157), so one that leaves from
  under no hand is drawn appearing in the air. Whether that is allowed is a ruling; by the rule at the file's head I read no.
- One thing more by file, to both windows: his distances are of the pads' middle from ITS place at the touch, one place. The plan
  makes stack n at its own place by number (45.83 (b) step 4). A stack is under his hand only if its own place is within 30 mm
  of the hold on the count it leaves: the stack's offset and his drift together. By his counts with a step of 1 the room left for
  the offset is 30.0 mm on count 62, 28.6 to 67, 24.8 to 71, 19.8 to 75, 15.7 to 79 and 7.4 mm on count 80 (RECKONED from his
  numbers). The row's made-up step from stack to stack is 22 mm, which would not fit past the first: his numbers must say it.

### (4) (b) The step for each man by each window (RECKONED; starts are start + 1 + n times the step, n from 1 to 19)

| man | window | from | to | step that fits | the others leave on | under his hand, of 19 |
|---|---|---|---|---|---|---|
| Donnie, call.1 | mine: the touch to the clip's end | 60 | 108 | 2 (2.47) | 63 to 99 | 13 to count 87; 11 to count 83 |
| Donnie, call.1 | his: within about 30 mm | 60 | 87 | 1 (1.37); 2 does not fit | 62 to 80 | 19 |
| Donnie, call.1 | the table's 30 mm with his 30.0 left out | 60 | 83 | 1 (1.16) | 62 to 80 | 19 |
| Vince, push-a-bet.3 | mine: to the print's end (the clip's end NOT READ) | 40 | 108 or later | 3 (3.53); 4 from an end of 117 | 44 to 98 | 4 (on 44, 47, 86, 89) |
| Vince, push-a-bet.3 | his: at the touch's place, two grabs | 40 and 84 | 47 and 91 | none | | at 1 a count: 6 on 42 to 47, then 6 or 7 on 85 or 86 to 91: 12 or 13 of 19 |

- He reckons Donnie's nineteen on 61 to 80; by l.125's own form (start + 1 + n, n from 1) I get 62 to 80. One count's difference
  at the first stack; the last is the same.
- Vince by the hand's window: no whole step from one start fits, since the hand is away on 48 to 83. From one start, a step of 1
  puts 6 under his hand, 2 puts 3, 3 puts 4, 4 puts 3. Split over the two grabs at one a count, 12 or 13 fit and 6 or 7 do not.
  So for Vince the rule cannot be a step alone: it needs the two runs of counts from him, and a ruling for the stacks over (two
  on a count, or after his hand on today's clock, or fewer stacks to a top up). The count is the game's (index.ts l.122).
- His print gives Vince no millimetres by count ("at the touch's place", "moves from 48"); the 30 mm window for Vince is UNKNOWN.

### (4) (c) Counts 0 to 23, when the push is not yet in `world.men` (by the lines of 796aa9b7; with numbers for the seat)

- The top up's own stacks: his top up is in `world.men`, so their starts are written from the top up's start and its let go, and
  they are held no more. (C37 keys them to the push instead: then they wait as the payment does, below.)
- The payment's stack: no action of his names it (`stepHeldStacks` takes only an action that is not the top up and has a let go
  number). It is the pot's from the game's tick (the pot's worth counts it), it is "man" where the top up made it, it is not drawn
  (onmove.ts l.157), it cannot be taken and nothing lands on it; its start is pushed on one tick each tick. Its stamp has the top
  up's action. An action with no numbers between (an idle) names nothing.
- On the tick the push is seen begun (count 24 or 25): the start is written as the push's start and its let go, and the stamp anew.
- If no push comes: at the bound (`waitMost`) it goes on today's clock, alone. The bound counts from the game's tick and must be
  over 24 and the push's let go: by his counts 60 for Vince and 84 for Donnie.
- So for 40 counts (Vince) or 60 and more (Donnie), to his touch by his counts, the pot's worth holds a stack that is not drawn on
  the table. How many counts that is today: NOT READ (mended: this line first said "0 to 4 counts", which I had not read). Which
  rows of record read that: NOT READ.

### B7447 (3), by file

No file of src/scenes/table reads a head's file (grep: 0). One file of the table's imports from src/scenes/men today: draw.ts l.17
(../men/holds). The trial reads numbers only (`TOPUP_TRIAL`, empty). My paper does not differ from (3): where the late steps are
needed the ask would go to src/scenes/men/latestep.ts (it reads `ManState` and tables, no three.js, by its own head: READ l.1 to
l.12); money.ts would then import from ../men, which no file of the world's step of the table does today. No line typed.

## 45.88 B7459 (6), by file and from kept prints: Donnie's plan, Vince's as far as it stands, today's count (zero starts, no line typed)

Written at 10:56:55 PM MT (clock read by the command that wrote this line). / free 1913 MB, memory available 7360 MB (MEASURED).
The men's counts are as B7447 2 and B7459 3 carry them: STATED. Counts are from the top up's first count.

### A MISS OF MINE FIRST: 45.87 (4)(c) said the held payment "is not drawn" on counts 0 to 23. By file that is NOT SO

- draw.ts l.1957 to l.1961 passes over a thing only when it is "away" or the reader says `hidden`; a thing that is "man" is drawn
  where it is. The reader says hidden only while the part is "stands" (onmove.ts l.184).
- With the trial's lines (796aa9b7) the held payment's stamp is written with his top up within 4 ticks, as today. From then the
  reader does not say "stands": his giver answers nothing for a top up (STATED), so the stack is drawn going alone to the pot from
  the tick the action was written and lies there "landed", or (the action written on the stamp's own first tick) is drawn where the
  world has it: in the air at the place it was made. Both are in my kept prints of today's lines, below.
- So on counts 1 or 2 to 23 the trial's lines would draw the payment in the pot, or standing in the air, while the world holds it
  with the man; on the push seen begun the new stamp makes it "stands" and hidden to the touch. That is a fault of the trial's
  lines as they stand, by file; no start has shown it and the row does not read the drawing.
- What would hold "not drawn": `stampMen` passing over a thing that is held (one line), so its stamp stays unwritten and the
  reader says "stands", hidden, at a seat with a giver (onmove.ts l.161, l.162). NOT TYPED: no line under src is granted. His
  reach gives an unwritten stamp of a push's kind to the action he does on that action's first tick (reach.ts l.724): his to say
  what his top up does with it.
- tests/table.twonights.test.ts (the bar "no stack stands drawn in the air", 0) would not count the second case: it passes over
  a stack the reader gives null for (l.90, `!drawn`).

### (c) How many counts the pot's worth holds a stack not drawn TODAY (MEASURED earlier, read now from two kept prints; no start)

| kept print (0743e0b4) | the case | hidden | then drawn |
|---|---|---|---|
| kit/notes/b6759/j.0743e0b4.s1987.Donnie.txt | Donnie, seed 1987, tick 38868: a top up and a call of 4 stacks; top up since 38868, call.0 since 38892 | each of the 4 on 1 tick (38868) | from 38869 where the world has it |
| kit/notes/b6759/n.0743e0b4.s3.Vince.txt | Vince, seed 3, tick 28623: a top up and an ante of 1; top up since 28624, ante.1 since 28648 | 2 ticks (28623, 28624) | goes alone 28625 to 28644, landed from 28645 |

- So TODAY 1 count (Donnie's case) and 2 counts (Vince's case): two cases, not every night; the tier is not in the prints' heads.
  Today the payment is drawn on its way, or landed, before his push begins (24 counts after the top up, in both prints).
- With the plan (the payment held to the DRAWN touch) it would be 40 counts for Vince and 60 for Donnie by his counts, if the
  fault above is mended; as the trial's lines stand it is the 1 or 2 counts and then the wrong drawing above.
- Tests of record that read `hidden` of a drawn thing (grep on 0743e0b4): tests/table.twonights.test.ts (l.89 the drawn line of
  every tick, held equal between two playings; l.90 the bar of 0, hidden passed over), tests/table.touchlate.test.ts (l.253,
  l.381), tests/table.touchtick.test.ts (l.108, l.227), tests/table.handsteps.test.ts (l.163), tests/scene.sal.handsteps.test.ts
  (l.147, l.209). 14 test files read the pot's worth (`potOf`, `stacksWorth`); none of them is among those five. So by grep NO
  test of record reads how long the pot's worth holds a stack that is not drawn. (c) needs no start.

### (a) Donnie's plan by the lead's 2 and 4 (RECKONED from his counts; the second road is a small script, same numbers)

Drawn hand: touch 60, let go 80. His drift from the touch's place: 0.0 mm on 60 to 63, 1.4 to 67, 5.2 to 71, 10.2 to 75, 14.3 to
79, 22.6 to 83, 30.0 to 87, 65.7 from 88. The payment is the top up's stack 0 (B7436 (3)); the others are n = 1 to 19.

| plan | the others leave on | room left for the stack's own offset (30 mm less his drift on its count) |
|---|---|---|
| D1: one a count from the drawn touch (l.125's form, step 1) | 62 to 80 (stack n on 61 + n) | n 1, 2: 30.0; n 3 to 6: 28.6; n 7 to 10: 24.8; n 11 to 14: 19.8; n 15 to 18: 15.7; n 19: 7.4 mm |
| D2: two a count (needs the lead's word: 5 was ruled for Vince) | 62 to 71 | 24.8 mm at the least |
| D3: all in the first step (7, 6, 6 a count; the same word) | 61 to 63 | 30.0 mm each |

- The room is the worst case (offset and drift added whichever way they point): enough, not needed.
- With D1 an even step from stack to stack can be 0.39 mm at the most (7.4 by 19; stack 19 binds). So "each at its own place by
  number" is in effect ONE place, the touch's; or the place of stack n is his hold's place on the count it leaves (offset 0), which
  needs from him the hold's place on the six steps 60 to 83, not the distance alone.
- "Leaves on" is the world's start tick: the stack is first away on the count after (cards.ts l.370). Stack 19 starts on 80, the
  drawn let go's count, and is first away on 81; his drift is 22.6 mm to 83.
- By 4 the key is the DRAWN touch (60), not the giver's (44). The trial's numbers by seat, action and variant would be the giver's
  kind of number: the late count turns on how he came in (latestep.ts l.90 `lateAfterTopUp`, l.100 `lateStepAfterTopUp`, l.136
  `lateDrawn`: names READ, bodies NOT READ). So the table would ask that file (B7447 (3)) on the tick the push is seen begun.
- The clip: his counts are call.1; my kept print's case is call.0. Other variants: his to say.

### (b) Vince's plan as far as it stands without his millimetres

Drawn hand: first touch 40, let go 60; at the touch's place 40 to 47, moves from 48; back at it 84 to 91; second let go 104; the clip
ends on 148; 109 to 147 NOT READ. "At the touch's place" is his word, no millimetres: the room on those counts is UNKNOWN, and so
is how many counts past 47 and around 84 to 91 are inside 30 mm (Donnie's are 28 where 4 are at 0.0).

| plan (by 5: more than one a count inside his runs) | the others leave on | a count | ends |
|---|---|---|---|
| V1: all in the first run | 41 to 47 | 3 (21 places for 19) | 47 |
| V1b: the same by l.125's form (the first on start + 2) | 42 to 46 | 4 | 46 |
| V2: both runs | 42 to 47, then 85 to 88 | 2 (12, then 7) | 88 |

- Today the last leaves on 79. V1 needs no second run and ends before the hand moves; V2 keeps 7 stacks with the man 38 counts
  longer than V1. The fewest a count that fits both runs is 2; the first run alone 3.
- Out by 5: after his hand on today's clock. Not asked: fewer stacks.
- With another count from the game: stacks a count = the count of others by the counts of the run, rounded up.
- Open, his: the millimetres; what the second grab holds when the payment is one stack; his hold's place on each count of a run.

### Guard

Nothing in B7459 differs from my papers in a hash, count or name.

Mended in the commit after 52cee2a6: four line numbers of this section, checked by grep (twonights l.89 and l.90, onmove.ts l.161 and l.162, cards.ts l.370).

## 45.89 B7471 (7), by file: Donnie's rooms on the nearest pad point, Vince's with his millimetres, the reading for the fault, the stack's size (zero starts, no line typed)

Written at 11:12:32 PM MT (clock read by the command that wrote this line). / free 1913 MB, memory available 7368 MB (MEASURED).
The men's numbers are from his print scratch/men_builder/b6036/hand.b7452.txt (blob 282c7f23 at 8e9b0266, READ by file by
the lead's B7471 5): MEASURED by him, RECKONED on by me. One run, rough, seed 1987. Counts are from the top up's first count.
Tools and their prints: kit/notes/b7471/ (commit 0d316864), two small scripts, bound 5 s each, no start.

### A MISS OF MINE FIRST: 45.88 counted 19 others for Donnie; in this case they are 16

- His print's lines read "stacks 19 waiting 16" on count 0, and the waiting count falls by one on 19, 23, ... 79 (16 times).
  My kept print of the same tick (kit/notes/b6759/j.0743e0b4.s1987.Donnie.txt) has the call as 4 stacks (stack.Donnie.20 to 23).
  So here the payment is 4 and the others 16; 45.88's "stack 0 and n = 1 to 19" is the case of a payment of ONE (Vince's ante).
  Which 19 his head counts is NOT READ. Both counts are reckoned below.

### (a) Donnie: the room by the lead's 4 and 5 (hold = the nearest pad point of the drawn hand on the drawn count)

The print gives, by count, the distance from the pads' middle and from the nearest pad point to the SPOT of each pile on the
felt (pile 0 at 0.343, 0.740, 0.007; pile 1 at 0.388, 0.740, 0.070). Room = 30 mm less the nearest pad point's distance.

| counts | drawn step | pads' middle to pile 0, pile 1 | nearest pad point to pile 0, pile 1 | room pile 0, pile 1 |
|---|---|---|---|---|
| 56 to 59 | call.1 step 4 | 68.4, 60.5 | 30.8, 35.1 | none, none |
| 60 to 63 | 5 | 39.1, 41.1 | 10.2, 12.8 | 19.8, 17.2 |
| 64 to 67 | 6 | 38.4, 42.0 | 11.1, 13.9 | 18.9, 16.1 |
| 68 to 71 | 7 | 37.3, 44.1 | 11.3, 17.2 | 18.7, 12.8 |
| 72 to 75 | 8 | 36.5, 47.1 | 12.5, 19.4 | 17.5, 10.6 |
| 76 to 79 | 9 | 36.2, 50.0 | 14.2, 18.3 | 15.8, 11.7 |
| 80 to 83 | 13 | 41.3, 56.0 | 21.9, 22.5 | 8.1, 7.5 |
| 84 to 87 | 15 | 52.5, 56.5 | 26.2, 30.5 | 3.8, none |
| 88 to 91 | 16 | 94.9, 69.3 | 57.6, 65.1 | none, none |

- Within 30 mm by the nearest pad point: pile 0 on 60 to 87 (28 counts), pile 1 on 60 to 83 (24 counts). By the pads' middle:
  on no count (least 36.2 and 41.1).
- The least room of each plan (pile 0, pile 1):

| plan | 16 others (this case) | 19 others (a payment of one) |
|---|---|---|
| D1, one a count from 62 | 62 to 77: 15.8, 10.6 | 62 to 80: 8.1, 7.5 |
| D2, two a count from 62 | 62 to 69: 18.7, 12.8 | 62 to 71: 18.7, 12.8 |
| D3, all on 61 to 63 | 19.8, 17.2 | 19.8, 17.2 |

- 45.88's rooms (30.0, 24.8 and 7.4) were on the pads' middle's travel from its own place; by 5 they are replaced by these.
- The room is from the pile's SPOT ON THE FELT. A stack's own place is not the spot: see (d). No still has shown either point.

### (b) Vince, with his millimetres

| counts (each also on its second pass) | pads' middle to pile 0, pile 1 | nearest pad point to pile 0, pile 1 | room pile 0, pile 1 |
|---|---|---|---|
| 36 to 39 | 80.4, 154.6 | 39.6, 89.1 | none, none |
| 40 to 47, and 84 to 91 | 20.1, 85.1 | 24.3, 34.9 | 5.7, none |
| 48 to 51, and 80 to 83, 92 to 95 | 24.4, 74.5 | 31.6, 20.3 | none, 9.7 |
| 52 to 55, and 76 to 79, 96 to 99 | 60.7, 65.5 | 68.8, 22.2 | none, 7.8 |
| 56 to 59, and 72 to 75, 100 to 103 | 102.0, 82.8 | 74.5, 64.5 | none, none |

- Within 30 mm by the nearest pad point: pile 0 on 40 to 47 and 84 to 91 (16 counts); pile 1 on 48 to 55, 76 to 83 and 92 to 99
  (24 counts), never on a count where pile 0 is. By the pads' middle: pile 0 on 40 to 51 and 80 to 95 (28 counts); pile 1 never.
- V1 (all on 41 to 47, 3 a count), V1b (42 to 46, 4 a count) and V2 (42 to 47, then 85 to 88, 2 a count): each holds for a stack
  whose own place is pile 0's, with 5.7 mm of room; for a stack of pile 1 none of them holds (34.9 mm on those counts).
- Today a top up lays its stacks on the lower of the two piles in turn (money.ts l.54 to l.60, l.120, on 0743e0b4): about half
  are pile 1's.
- What the print would allow, as arithmetic, NOT chosen and not asked: pile 1's stacks on 48 to 55 (2 a count fits 16), where his
  drawn hand is leaving the touch's place for the pot's side. Whether a hand going away is "under his hand" is the lead's to rule.
- His second pile outside the 30 at both touches: found, not mended, his to say (the lead's 6).

### (c) The reading that would see the fault of 45.88 (a reading, not a bar; it needs a start, none is asked here)

- Which thing: each stack the world holds with the man (trial 796aa9b7: `t.data.heldSince` is set; cards.ts l.102, money.ts
  l.137 to l.141). In the kept case: stack.Donnie.20 to 23, seed 1987, top up since tick 38868, rough.
- Which counts: every tick from the top up's first count to the drawn touch (0 to 60 for Donnie, 0 to 40 for Vince).
- What is printed, per thing and tick, in the form of my kept print's lines (ZZW and ZZD of j.0743e0b4.s1987.Donnie.txt): the
  world's place and whether the world holds it; the reader's part ("stands", "air", "landed", as the world) and `hidden`; the
  drawn place and its distance from the world's place.
- What it would show: the count of thing-ticks that are HELD by the world and NOT hidden. By file, with 796aa9b7 as it stands:
  each held stack on counts 1 or 2 to 23, either drawn away from the world's place (toward or in the pot) or drawn at the world's
  place, 200 mm over the felt at (0.497, 0.940, 0.000). With the one line in stampMen it would be 0 only if his reach leaves
  the unwritten stamp alone through the top up (reach.ts l.724: his to say). Today's lines hold nothing, so the count is 0 of 0
  there. No number is forecast beyond that; the tool's own text among my kept tools is NOT CHECKED in this turn.

### (d) The banded stack's size as drawn, and the 30 mm against it

- Size: 134 mm long, 63 mm wide, 6 mm thick (src/scenes/table/kinds.ts l.38, l.39, `[0.134, 0.006, 0.063]`). Drawn as a
  stand-in box of that size (draw.ts l.1285, l.1286; tests/table.draw.test.ts l.101, l.102 read the banded stacks as
  stand-ins; on which tier is NOT READ); layout.ts l.208 says "each stack 0.134 by 0.063 m as drawn". The built model's
  own outline on film is NOT READ.
- A stack's place is its MIDDLE. From its middle its long side is 31.5 mm away and its end 67 mm: a pad point resting on the
  rim of a stack can be more than 30 mm from that stack's own place.
- In a pile: each stack lies within 4 mm of the spot each way across the felt (money.ts l.52, l.78 to l.83), 5.7 mm at the most,
  and its middle is 3 mm over the felt for the lowest and 6 mm more for each one over it (READ in the prints: middles at 749,
  755, 761 over a felt at 740).

| stack in its pile, from the felt | its middle over the spot | farthest from the spot (with the scatter) |
|---|---|---|
| 1st | 3 mm | 6.4 mm |
| 2nd | 9 | 10.6 |
| 3rd | 15 | 16.0 |
| 4th | 21 | 21.7 |
| 8th (16 others, two piles) | 45 | 45.4 |
| 10th (19 others) | 57 | 57.3 |

- So set against the rooms of (a), by the worst case (the two distances added): D3 holds for the three lowest of each pile; D2
  for three of pile 0 and two of pile 1; D1 with 19 others for the lowest only on its last count. For Vince (room 5.7) not even
  the lowest stack is sure with its full scatter (6.4).
- For every stack above those it is UNKNOWN, not "outside": the print measures his hand against the spot on the felt, and
  another pad point may be nearer to a place higher up. No print reads his hand against a place over the spot. His lowest pad
  is 1.0 mm over the felt on counts 48 to 79 (Donnie).
- Today's order lays the lowest first, and the room falls with the count: in D1 the highest stacks leave on the smallest room.
- Whether his piles are empty when the top up begins is NOT READ; if they are not, every height above is more.
- Needed to settle it, his to print: the nearest pad point's distance to a place 3, 9, 15 ... mm over each spot, by count.

### Guard

B7471 3 (b) and 6 match the print as I read it. Nothing differs from my papers in a hash or a name. One count differs from my
own paper 45.88 (19 others for Donnie): mine was the miss, said above.

Mended in the commit after 9d15a079: three lines of this section (the 0 in (c) made to hang on his reach; the tier of the stand-in said NOT READ; the commit of a line number named).

## 45.90 B7487 (5), by file: what the table's point is, where a payment leaves from after a top up, and what "the payment stands in pile 0" would take (zero starts, no line typed)

Written at 11:29:34 PM MT (clock read by the command that wrote this line). / free 1912 MB, memory available 7361 MB (MEASURED).
Read on 0743e0b4. The joined top of the men's print is de06a74e (tip of scratch/men_builder-b7162-top, one fetch of that hash):
the nine table files money.ts, index.ts, cards.ts, layout.ts, onmove.ts, handsteps.ts, draw.ts, queries.ts and kinds.ts are the
SAME blobs there as on 0743e0b4 (MEASURED, by the blobs' hashes). So every line below holds on de06a74e too.

### (a) The table's point, and where a payment's stack leaves from

- The point is `holdPointOf(seat)`: cards.ts l.546 to l.549, "where a seat's hand holds the fan when the men's units have not
  said: in front of his chest, over the rail" (l.545). It is the seat's place moved 0.36 m along the seat's facing, 0.2 m over
  the felt (layout.ts l.399, `MAN_HOLD = { fromSeatM: 0.36, aboveFeltM: 0.2 }`, "stand-in numbers until the men's units give
  their hands", l.398). The men's print's head has it at -0.499, 0.940, 0.000 for Vince and 0.497, 0.940, 0.000 for Donnie;
  0.940 is the felt's 0.740 and 0.2 (second road for the height). The 0.499 from the seats' own numbers is NOT RECKONED.
- A top up: index.ts l.122 calls `bringStacks`; each stack is MADE at that point, `where: "man"` (money.ts l.118, l.124), and
  sent to its pile after 1 + 4n ticks (l.125).
- The payment: index.ts l.113 (a call; l.108 the other pushes) calls `pushToPot` (money.ts l.149). It takes "the highest
  first" by the things' height, then by name (l.153, l.154). The stacks just made stand at 0.940, over every pile, so THEY are
  taken, and `toPot` (l.252 to l.259) starts their way from where they are (cards.ts, `startPath`, l.120, l.121 and l.138 to l.140: the way's from is the
  thing's place): the table's point. The stamp's from is the same place (handsteps.ts l.354 to l.356), and such a stack is marked as
  coming from his hand (l.360), which is what hides it while it "stands" (onmove.ts l.157, l.162, l.184).
- So: YES by file, on 0743e0b4 and on de06a74e. After a top up on the same tick, a payment's stack leaves from the table's
  point, 200 mm over the felt, and from neither pile. My kept print agrees (kit/notes/b6759/j.0743e0b4.s1987.Donnie.txt:
  stack.Donnie.20 to 23, "from 497.0 940.0 0.0" on tick 38868), and the men's print for stack.Vince.20 (fromX -0.499, fromY 0.94).
- The same holds without a top up when he has too few loose stacks: l.152 brings the missing ones at the point and they are
  the highest. A payment from stacks that already lie in his piles leaves from the pile (the highest of BOTH piles: l.154).
- NOT READ: the order of the two events inside the tick in the game's own file; I read only that both are on tick 38868.

### (b) What it would take, on the table's side, for a held payment's stacks to stand in pile 0 alone (a paper; NOT TYPED)

| what | where it would go (0743e0b4 lines; trial 796aa9b7 has the hold) | how much |
|---|---|---|
| 1. The place: a payment taken from a top up that still waits is PUT at pile 0 before its way to the pot is started, so the way's from and the stamp's from are the pile's place | money.ts, in `pushToPot` before l.155; the place across the felt from `pileAt(seat, 0, n)` (l.78 to l.83), the height on what lies there | about 4 lines and one small helper for the height; which helper gives a height today is NOT READ |
| 2. Hidden while held: the reader says "stands", hidden, for a thing the world holds, whatever its stamp says | onmove.ts at l.158, before l.161 | 1 or 2 lines. It replaces the one line in stampMen, which by the lead's 4 is no mend |
| 3. The stamp written as the push's when the push is seen begun | handsteps.ts `restampFor`, as on 796aa9b7 | there already, on scratch |
| 4. The others wait until the payment has left (D1, D2 or D3) | money.ts, the hold's delay | the trial's numbers; none chosen |

What else it changes, by file:
- Nothing in the split of the others: `toPot` makes the payment the pot's at once (spot "pot", pile -1, no owner: l.255 to
  l.257), so `nextPile` (l.54 to l.60) does not count it. The pot's worth holds it from the payment's tick (45.88 (c)).
- Which stacks are taken does not change if 1 is done after the choice of l.154. If instead "pile 0 first" became the rule of
  l.154 for every push, every man's ordinary push would take other stacks than today: NOT proposed.
- Height. A payment of 4 on an empty pile 0 has its middles 3, 9, 15 and 21 mm over the spot. By 45.89 the first three are
  within 30 mm of Donnie's nearest pad point at the touch by the worst case (room 19.8); the 4th (21.7) and anything higher is
  UNKNOWN. For Vince (room 5.7) not even the first is sure with its scatter (6.4); without the scatter of l.52 the first is 3.0.
- What lies in pile 0 meanwhile. If the others do NOT wait (today's clock), pile 0's own share leaves the point on counts 17
  to 77 by l.125 (19 to 79 by the waiting count of his print) and lands some counts later (the way's length NOT READ here), on
  the place the hidden payment holds: either they lie on a thing that is not drawn (a gap under them), or the payment appears at the
  touch inside them. Which of the two the lying rule gives is NOT READ (kinds.ts l.15 names the rule; its file not opened).
  With 4 it does not arise: nothing lands before the payment has gone.
- The giver. For a stack in pile 0 his print has the giver's hold 8.0 mm from the stack at the touch (his G line, a stack at
  0.346, 0.761, 0.010): inside the reader's 30 mm. Today, for the stack at the table's point, the giver's hold is at the point
  too (5.6 mm from it), 200 mm over the felt, while the drawn hand is at the pile.
- `stampTop` gives every thing of one move the place of the highest of them (handsteps.ts, the note at l.363): with the payment
  in pile 0 that place is the top stack in the pile, not the point in the air.
- Other payments stay as they are: a push from stacks that lie in pile 1 (l.154 takes the highest of both piles) still leaves
  from pile 1, where by the lead's 2 Vince's hand does not touch. Found, not mended; not the held payment's case.
- Tests: six test files name a top up by grep (scene.men.holds, scene.sal.ended-pace, scene.sal.handsteps,
  scene.sal.money-top-landing, scene.vince.body, table.dynamics). What each reads of the payment's from is NOT READ. The drawn
  line of tests/table.twonights (l.89) would differ from today's on those ticks; whether a kept line of record is compared is NOT READ.
- Shown by no start: all of (b).

### Guard

B7487 3 (b) (stack.Vince.20 from the table's point) matches my read. Nothing in B7487 differs from my papers in a hash, count or name.

Mended in the commit after 9f7ae6ff: one line of (b) (the others LEAVE the point on 17 to 77; they land later).
Mended in the commit after bd6212ea: one line number of (a) was of another function (cards.ts l.287 is `startHomeWay`); the lines of `startPath` are l.120, l.121, l.138 to l.140, read.

## 45.91 B7500 (5), (6): the paper before the one granted start (the reads, the trial, the forecast)

Written at 11:50:30 PM MT (clock read by the command that wrote this line). / free 1911 MB, memory available 7361 MB (MEASURED). Nothing is started yet.

### Said first: the base, what is typed and what is not, and why

- Base: 0743e0b4, not 796aa9b7. Reasons: (i) my kept print of this very night is of 0743e0b4, so each line of the new print has a
  kept line to stand against; on 796aa9b7 no night was ever run. (ii) 796aa9b7 holds nothing without numbers for a seat, and no
  file has numbers for Donnie (where his stacks are made, his let go counts). (iii) the nine table files of 0743e0b4 are the same
  blobs as on the men's de06a74e.
- Typed: (b) 1 alone, 10 lines in src/scenes/table/money.ts (`pushToPot`). Scratch c1b279eae9cf4f7304e009c31fada4b57b23ffa2 on
  agent/blender-table-trial-payfrom0743, on 0743e0b4. NOT run. A stack of the payment that is not out yet (where "man", on a way,
  its spot "pile": made at the point by the top up or by l.152) is laid on pile 0 by `layAt` before `toPot`, the first to go on
  top, and `where` is set back to "man". `new WeakMap` in src/scenes/table 4; no import from src/shop (MEASURED by grep).
- NOT typed: (b) 2. On 0743e0b4 the world holds nothing (no `heldSince`), so the reader's line would have nothing to read. No
  line in onmove.ts. Fewer lines than granted, none more.
- Without D1, D2 or D3: the others go on today's clock. Reason: a wait needs the hold of 796aa9b7 or a change of l.125, and this
  start asks only where the payment leaves from.
- **What this trial cannot answer, by my kept print, said before the start:** WHEN it leaves. On 0743e0b4 the four stacks
  "stand", hidden, on tick 38868 alone; from 38869 they are drawn as the world has them, with no steps ("steps none" on every
  tick), and the world sends them on counts 0, 3, 6 and 9. The trial changes the place alone. So I forecast: the payment leaves
  FROM PILE 0, on counts 0 to 9, about 50 counts before his drawn hand is there (drawn touch 60), and stacks 21 to 23 are DRAWN
  lying in pile 0 for 3, 6 and 9 counts. It answers where; it does not put the payment under his hand.
  (Found on the way, by the kept print: today those stacks are drawn in the air at the point on counts 1 to 9, not hidden.)

### The NOT READ lines of B7500 1 and 4, read by file on 0743e0b4

- The order inside the tick: READ. src/game/game.ts l.1202 to l.1209, `pay`: "a man who cannot cover it tops up first"; the
  top up's event is sent inside `pay` before the payment's. So he has FEWER loose stacks than the payment (here under 4) then.
- Which helper gives a height: READ. `layAt` (things.ts l.1163): on the ground and on the flat things under its middle (l.1191).
- Whether pile 0 is empty then: NOT READ by file. By the line above he has 0 to 3 stacks; c of them lie in pile 0. The print says c.
- What the six test files read: NOT READ again. By grep: `pushToPot` is called in tests/table.answertaken, table.cards and
  table.potfree; tests/table.twonights reads each move's line and counts `mvFromHand` (l.82).
- Found by file: a stack that lies on the felt itself goes to the pot by a slide, not a flight (cards.ts l.130, `slideOnly`).

### Tests of record I forecast red (NONE is run; by file)

- None forecast red by a read. NOT READ, so UNKNOWN: tests/table.twonights.test.ts (the lines of a payment after a top up change
  their place); the three files that call `pushToPot` if their payer is short; the six files that name a top up.

### The start: ONE start of ONE process, by kit/notes/b7500/run.sh.txt (tools commit 725cc40c174a02d28881fce870f9290e50337a33)

`ZZ_SEED=1987 ZZ_MAN=Donnie ZZ_FROM=38860 ZZ_TO=38980 NO_COLOR=1 timeout 82 npx vitest run tests/zz_holdread.test.ts` on c1b279ea
with the one untracked probe (kit/notes/b6759/zz_holdread.test.ts.txt, sha256 7533fd784e90a05d…, unchanged; no pad line in it).
Seconds: forecast 55; low 48; high 66; bound 82 (25 percent over the high is 82.5). From: 54.79 s (this probe, this night, on
37c5b713) and 56.5 s (the probe with pads on 0743e0b4), MEASURED. Alone, no retry.

What each printed line will read (against the kept print j.0743e0b4.s1987.Donnie.txt):
1. Head: commit c1b279ea…, changes 1, the one probe. End: exit 0, 1 passed, "ZZW END tick 38980".
2. Counts of lines: ZZW 818, ZZD 694, ZZH 694 (the kept print's), no ZZP.
3. ZZW 38868, stack.Donnie.20 to 23: "call nth n of 4 first 38868"; from x 343.0 and z 7.0, each within 4.0 mm; from y
   743.0 + 6.0 (c + 3 - n) with c 0, 1 or 2; no "from 497.0 940.0 0.0". Top is stack 20's from.
4. ZZD 38868: "stands hidden true", dp its from. ZZD 38869 to 38980: "as-the-world hidden false"; stack n lies at its from until
   38868 + 3n, then goes; on 38980 the four lie flat where the kept print has them (86.2 36.3; 0.5 -93.5; -92.2 -15.6;
   89.3 -27.7, within 0.1 mm); their heights there (791, 803, 797, 809) the same if the order of landing is the same: least sure.
5. ZZH: "steps none" on every tick of the four, as kept.
6. If c is 0, stack 23 lies on the felt itself and slides: its height stays 743.0 on its whole way and it lands on another count
   than kept. If c is 1 or 2 none slides.
7. Donnie's own lines (action, since, clip, step, hand_R) the same as kept on every tick: the game is not changed. Least sure of
   hand_R: whether his reach reads the stack's place is the men's file, NOT READ.
8. stack.Donnie.18 and stack.Sal.14: as kept.

What makes it fall: exit not 0; not 1 passed; any of the four with a from higher than 800 mm; a from farther than 4.0 mm from
the spot across the felt; c over 2; any "steps" other than none; any tick hidden other than 38868; a count of lines other than
in 2; seconds under 48 or over 66; ended by the bound (then I stop and mail at once, no second try).

## 45.92 B7500 (6): the one start as read (MEASURED; the print is kit/notes/b7500/k.c1b279ea.s1987.Donnie.txt)

Written at 11:52:44 PM MT (clock read by the command that wrote this line). / free 1911 MB, memory available 7356 MB (MEASURED).

ONE start of ONE process on c1b279eae9cf4f7304e009c31fada4b57b23ffa2, changes 1 (the one untracked probe), status 0 after.
START 11:50:44 PM, END 11:51:38 PM (the script's own lines). Exit 0, 1 passed of 1, 54.63 s against 55 forecast (48 to 66; bound
82, not reached). / free 1,926 MB before and after. Ended by itself; no second start. No test of record was run or changed.

**Outside the forecast, said first:** (1) my line 4 said stack n lies at its from "until 38868 + 3n"; it lies there until
38869 + 3n (first other place on 38870, 38873, 38876, 38879): one count later than I wrote, and the same ticks on which the
kept print's stacks leave the point. A slip of my wording, not a change. (2) Not forecast either way: stack 21 is at its last
place one count earlier than kept (38902 for 38903) and stack 22 four earlier (38905 for 38909); 20 and 23 on the same (38899, 38908).

| forecast line | read | holds |
|---|---|---|
| 1 head, exit, END tick 38980 | as forecast | yes |
| 2 counts ZZW 818, ZZD 694, ZZH 694, no ZZP | 818, 694, 694, 0 | yes |
| 3 from | stack 20: 340.4 773.0 9.4; 21: 345.7 767.0 10.4; 22: 346.5 761.0 10.0; 23: 341.1 755.0 4.1; none at 497.0 940.0 0.0; top is 20's | yes: across the felt 1.9 to 3.5 mm in x and 2.4 to 3.4 in z from the spot (343.0, 7.0); heights 743 + 6 (c + 3 - n) with c = 2 |
| 4 drawn | "stands hidden true" on 38868 alone; "as-the-world hidden false" 38869 to 38980; on 38980 at 86.2 791.0 36.3; 0.5 803.0 -93.5; -92.2 797.0 -15.6; 89.3 809.0 -27.7 | yes, heights too; the count of leaving as said above |
| 5 steps | "steps none" on every tick of the four (0 other) | yes |
| 6 slide | c is 2: none slides (stack 23 rises to 773.5 on 38879) | yes |
| 7 Donnie's own lines | 0 lines differ from the kept print, hand_R with them | yes |
| 8 stack.Donnie.18, stack.Sal.14 | 0 lines differ | yes |

What it shows, and no more:
- WHERE: with the 10 lines the payment after a top up leaves from pile 0 (15, 21, 27 and 33 mm over the spot: two stacks of his
  lay there), and from no point in the air.
- WHEN: as today. The world sends the four on counts 2, 5, 8 and 11 with no steps; his drawn touch is on count 60. All four
  are drawn lying in pile 0, not hidden, for 1, 4, 7 and 10 counts (38869 on; counted on the print), and go to the pot with no hand at them. On 0743e0b4 the same four
  are drawn in the air at the point on those counts. FOUND, NOT MENDED; the when needs the hold and the stamp (796aa9b7's kind).
- RECKONED, not measured: from the spot the four middles are 15.4, 21.5, 27.3 and 33.2 mm (by a small script on the four from lines). Against 45.89's room for Donnie at
  the touch (19.8) the lowest alone is sure within 30 of his nearest pad point; the three above UNKNOWN. Not read on a hand here.
- The hand against the stack is NOT read (B7500 7). The print carries the bone's distance as the probe always did; I read none of it.
- c1b279ea is scratch; nothing is named, offered or laid; no bar MET.

Mended in the commit after e96e89fd: two of the four reckoned numbers (27.3 and 33.2, not 27.4 and 33.3).
Mended in the commit after c20a61e7: the counts the four are drawn lying in pile 0 are 1, 4, 7 and 10 (counted on the print), not 3, 6 and 9 for three of them as 45.91 forecast and 45.92 first said: outside the forecast, a third point.

## 45.93 B7516 (6), by paper alone: the hold and the stamp for Donnie by file and owner; the nine test files; the one start I would name (zero starts, nothing typed)

Written at 12:06:53 AM MT (clock read by the command that wrote this line). / free 1910 MB, memory available 7366 MB (MEASURED).

### (a) What the hold and the stamp for Donnie would need typed, by file and name, and whose each file is

| file (owner) | name | state | what is still to type |
|---|---|---|---|
| src/scenes/table/money.ts (the table's, mine) | `TOPUP_TRIAL`, `holdStack`, `waitingTopUp`, `stepHeldStacks`, the take's order and the hold in `pushToPot` | on scratch 796aa9b7 | c1b279ea's 10 lines carried into that `pushToPot` (the held payment laid on pile 0 before `toPot`); and the numbers for Donnie, below |
| src/scenes/table/handsteps.ts (mine) | `restampFor` (l.448 on 796aa9b7) | on scratch | nothing |
| src/scenes/table/cards.ts (mine) | `dropStackHold` | on scratch | nothing |
| src/scenes/table/index.ts (mine) | the call of `stepHeldStacks` each tick | on scratch | nothing |
| src/scenes/table/onmove.ts (mine) | (b) 2: the reader's line at l.158 | NOT TYPED, not granted | 1 or 2 lines, or none: see the choice below |
| src/scenes/table/draw.ts, layout.ts (mine) | l.1957 to l.1961 obey the reader | as they are | nothing |
| src/scenes/men/reach.ts (the men's builder's) | l.724 (which stamp is this action's), l.762 (`late` from `lateOn` of the top when a stack is on the move, else from `afterTopUp`, l.871) | READ, not mine | nothing by me; his to say what his reach draws |
| src/scenes/men/latestep.ts (the men's builder's) | `lateAfterTopUp` l.90, `lateStepAfterTopUp` l.100 | names READ, bodies NOT READ | nothing by me |
| src/game/game.ts (the game's, not mine) | `pay`, l.1202 to l.1209 | READ | nothing: the pot's worth holds the payment from its tick |
| tests/table.topuphold.test.ts (mine, scratch) | 7 tests with Vince's numbers | on scratch 796aa9b7, 7 of 7 green there (45.87) | a row for Donnie would be new; into vite.config.ts by the joiner, not by me |

The numbers for Donnie (`TOPUP_TRIAL.Donnie`), none of them in any file today:
- `at`, `step`: where his top up's stacks are made. With the point of today (0.497, 0.940, 0.000) and step 0 the place does not change.
- `letGo`: by the key action, dot, variant. By my prints his are "top up.0" and "call.0" (the push begins 24 counts after the
  top up). His other pushes' names: NOT READ. The call's let go by the men's print is count 80, so 56 from the push's start
  (RECKONED). The top up's: NOT READ; D1 to D3 turn on it and none is chosen.
- `waitMost`: over 24 and the let go, so over 80 (45.87 said 84).
- A road with no number typed: the table's own `handStepsOf(moveOf(t, to))` (handsteps.ts l.219, and l.476 on 796aa9b7, l.460 on 0743e0b4) asks the giver his
  reach registered (l.120) for the touch and the let go of the stamped move. Whether the giver answers for a move stamped anew
  on the push's first tick: NOT READ (his file).

What his reach would do with it, by file, read only (reach.ts l.724, l.762): today the push after a top up has no stack on its
move (the payment's stamp is the top up's), so the hand's way is the form of `afterTopUp`; tests/men.reach-aftertopup.test.ts
says so in its head (l.4 to l.6). With the stamp written anew as the push's, the push HAS a stack on its move and the form is
`lateOn` of the top's place: with c1b279ea's lines that is the top of pile 0. How the wrist moves at that change: NOT READ; his.

A choice on paper, none made: after the lines above the held payment lies in pile 0 from count 1.
- If it stays the hand's ("man", as c1b279ea has it) and the reader is not changed: drawn lying there, not hidden, on counts 1
  to 23 (its stamp is the top up's, the reader has no steps), then hidden from the push's first count to the touch.
- With (b) 2: hidden from count 1 to the touch; it is first drawn under his hand at the touch.
- If it is the table's ("table", one line less): drawn lying in pile 0 from count 1 on, with no hand having laid it.

### (b) The nine test files on c1b279ea, read by file (none run)

A miss of mine first: "six" was a narrow grep. A wider one (top up, man_tops_up, bringStacks) finds 20 test files. The nine
below are read; of the other 14 I read the head of tests/men.reach-aftertopup.test.ts alone (clips and a reach; no table money).

The 10 lines act only on a payment's stack that is "man", on a way and of spot "pile": one made in the air on that very tick.
| file | what it reads (lines) | forecast on c1b279ea | why |
|---|---|---|---|
| scene.men.holds | the men's clips by action name (l.236) | green | no table money |
| scene.sal.ended-pace | a made man's state, the top up's clip at 24 ticks (l.36 to l.70) | green | no table money |
| scene.sal.money-top-landing | eight stacks written in the file itself (l.21 to l.31), src/scenes/sal/built/moneyway | green | money.ts is not called |
| scene.vince.body | Vince's clips' names and steps (l.127 to l.146) | green | no table money |
| scene.sal.handsteps | l.109 a move written in the file: green. l.186 on: three whole hands (seeds 2, 5, 9), Sal's moves: 0 without steps, 0 left early, 0 steps over 60 mm | green if Sal tops up in none of the three; whether he does NOT READ | a payment after a top up would lie at pile 0 from its first tick (no step seen) and go as the world has it; the step's size on that way NOT READ |
| table.dynamics | a top up of 3 stacks alone on a step, 90 ticks stepped after (l.464 to l.476) | green | the stacks have landed before a payment; UNKNOWN if a man is short later in the script |
| table.answertaken | l.82: each man pushes 3 | green | he has them: no stack is made in the air; if he were short, UNKNOWN |
| table.cards | l.383: each man's ante | green | the same |
| table.potfree | l.51: each man pushes 5 | green | the same |
How many stacks each of the last three gives a man: NOT READ (no `makeMoney` by grep in those files; the maker's file not opened).
tests/table.twonights.test.ts (not of the nine): the four are "as-the-world" (the reader gives null), which its l.90 passes over,
and its `mvFromHand` count stands inside a move with steps; forecast green, UNKNOWN for any number of record that reads a
landing count (stacks 21 and 22 landed 1 and 4 counts earlier).

### (c) The ONE start I would name next (named, NOT started; it needs lines that are not granted)

- On: a scratch that is 796aa9b7 with c1b279ea's 10 lines carried into its `pushToPot` (NOT TYPED), 0 changes but the one probe.
- The probe: zz_holdread as it is, with ONE line added that writes Donnie's numbers into `TOPUP_TRIAL` (the point of today,
  step 0, "top up.0" 0, "call.0" 56, waitMost 90): numbers in the probe, none under src.
- The command: `ZZ_SEED=1987 ZZ_MAN=Donnie ZZ_FROM=38860 ZZ_TO=38980 NO_COLOR=1 timeout 82 npx vitest run tests/zz_holdread.test.ts`.
  ONE start of ONE process. Forecast 55 s, low 48, high 66, bound 82 (54.63 s and 54.79 s MEASURED with this probe on this night).
- What it reads, a tick: Donnie's action, the clip and step drawn, the bone hand_R and its step from the tick before (so the
  change of form at the new stamp, in millimetres); for stack.Donnie.20 to 23: the stamp (kind, action, since), the from,
  the part drawn and hidden or not, the steps (touch, let go) and the giver's hold against the drawn stack.
- What it would answer: on which count the held payment leaves pile 0 (forecast: the call's let go, count 80, and 3 a stack);
  whether the steps are his push's; how the four are drawn on counts 1 to 23 and 24 to 60; whether the bone jumps on count 24.
- What it does not read: the pads against the stack (the men's print); the 16 others (the probe prints push stamps alone).
- Its forecast by line goes in a paper before it, as before.

### Guard

B7516 5 names a standing word of mine to the second table, "mail me each tip". I find no such word in the papers and mails I have
at hand; whether I gave one earlier is UNKNOWN to me. I send him nothing and ask nothing of him. No hash, count or name differs.
Mended in the commit after aae2b069: one line number of (a) said for which commit it stands (moveOf: l.476 on 796aa9b7, l.460 on 0743e0b4).

## 45.94 B7524 3 (i): the 10 lines do NOT carry into 796aa9b7 as they stand (by file; I stop here; nothing typed, zero starts)

Written at 12:13:54 AM MT (clock read by the command that wrote this line). / free 1910 MB, memory available 7356 MB (MEASURED).

- As text they go in whole between l.231 (the end of `take`) and l.232 (`take.forEach`) of money.ts on 796aa9b7.
- As lines that work they do not. `layAt` writes `t.data.path = false` (things.ts l.1184), and my 10 lines set `where` back
  to "man" but not `path`. On 796aa9b7 the payment is HELD only if `waitingTopUp(t) >= 0` when its turn comes (money.ts l.233),
  and `waitingTopUp` asks `t.data.path === true` (l.146). After the laying it is false, so `waits` is false for each of the
  four, `holdStack` (l.237) is not called, and `toPot`'s `startPath` has taken the top up's hold off (cards.ts l.122).
- So with the 10 lines as they stand on 796aa9b7 the payment is laid on pile 0 and NOT held: it would leave on counts 0 to 9 as
  on c1b279ea, and the start would not read the hold. Shown by no start; by file alone.
- The smallest change I see, NOT TYPED, not granted: what l.233 asks is asked before the laying: one line BEFORE the 10 lines,
  `const waiting = new Set(take.filter((t) => waitingTopUp(t) >= 0));`, and l.233 changed to `const waits = waiting.has(t);`.
  That is one line added and one line of 796aa9b7 changed beyond the 10. Another road: the 10 lines' last line also writes
  `t.data.path = true` (one line of the 10 changed, none of 796aa9b7); then l.233 reads as before.
- By the lead's 3 (i), "no default": I type neither. No scratch branch is made. (ii) and (iii) are not begun.

### B7524 4, as far as it stands without the start

The three counts: the wider grep (top up, man_tops_up, bringStacks) finds 20 test files. My narrow six are six of those 20; the
other 14 are the rest of the 20. The three files that call `pushToPot` (table.answertaken, table.cards, table.potfree) are not
among the 20. So the nine read are 6 + 3, the 20 are 6 + 14, and 23 files are named in all; 9 read, 14 not (one head read).

Donnie's numbers as the one line in the probe would write them (NOT TYPED):
| number | value | mark |
|---|---|---|
| `at` | 0.497, 0.940, 0.000 | MEASURED (my kept print: "from 497.0 940.0 0.0"; the point of cards.ts l.546) |
| `step` | 0, 0, 0 | a choice of mine for the trial, no measurement: the place stays today's |
| `letGo["top up.0"]` | 0 | a choice of mine: the others go on today's clock; the top up's own let go NOT READ |
| `letGo["call.0"]` | 56 | RECKONED: the men's drawn let go, count 80 (MEASURED by him, STATED to me), less 24 (MEASURED on my prints: the call since 38892, the top up since 38868) |
| `waitMost` | 90 | a choice of mine, over 80 (RECKONED) |

Mended in the commit after 593e6958: one sentence of 45.94 made plain (no number or line changed).

## 45.95 B7528 2: the road, by one read of every line that reads data.path on 796aa9b7 (zero starts; written before a line is typed)

Written at 12:28:01 AM MT (clock read by the command that wrote this line). / free 1909 MB, memory available 7354 MB (MEASURED).

THE ROAD: R2. The reason: R2 differs from R1 only inside `pushToPot` itself, between the last of the 10 lines and each
stack's own `startPath` (which writes `path = true` on both roads, cards.ts l.139). In that span four lines that read
`data.path` can run, and none of them moves the stack, draws it, takes a hold off it or stamps it.

The grep: `(data\??|\bd)\.path\b` under src on 796aa9b7: 84 lines in 24 files (MEASURED). 13 write only, 1 writes and reads
(bought.ts l.452), 2 are comments (cards.ts l.246, letgo.ts l.2581): 69 lines read. (My first grep, `data\.path`, gave 58
lines and missed `data?.path` and `d.path`: 26 lines more.)

### In the span where R2 differs (inside pushToPot; no step, no draw and no physics runs there)

| line | reader | what it does with the laid stack (where "man", spot "pile", path true by R2) |
|---|---|---|
| money.ts l.146 | `waitingTopUp` | gives its number in the top up: the answer the hold asks for |
| money.ts l.297 | `freePotPlace`, through `toPot` of a stack before it | not the pot's yet, so `continue`: it holds no heap place and bars none. On R1 (path false) the next line, l.301 `where !== "table"`, passes over it the same |
| money.ts l.292 | `freePotPlace`, the low kinds | a stack is not a low kind: not reached |
| cards.ts l.119 | `startPath`, its own | path true but a stack has no `fanDx`: nothing dropped |

`stampMove`, `dropHomeWay`, `dropStackHold`, `holdStack`, `stampTop` read no `data.path` (handsteps.ts: 0 lines by the grep).
The stamp is written by `startPath` whatever `path` is. So none moves it, draws it as moving, takes its hold off or stamps it: R2.

### On the counts it waits (the SAME stack on both roads: where "man", spot "pot", path true, pathT0 ahead, heldSince set)

| readers | what each does with it |
|---|---|
| cards.ts l.361 `stepPaths` | before pathT0 `pathAt` gives `from` (l.199; `waitX` is deleted by a way with no start point, l.152) and its own q: it writes the place it lies at. Not moved; `where` stays "man" |
| warm.ts l.73 | the warm up's loop of `stepPaths`: not on a night's tick |
| draw.ts l.1968; onmove.ts l.31, l.168 | not "at rest" (where "man"), so drawn by the reader each frame; l.31 and l.168 read where and whether it lands. What is drawn is the stamp's, not `path`'s (see the forecast, 45.96) |
| things.ts l.169, 171, 532, 600, 614, 647, 652, 1504, 1659, 2512; letgo.ts l.2342, 2381, 2434, 2574, 2675; takeoff.ts l.133, 265; peanut.ts l.56, 133; queries.ts l.98, 147; hands/table-port.ts l.71, 209, 227, 296, 389; shop/cap.ts l.112, draw3d.ts l.2443, takeoff.ts l.146; bought.ts l.393 | a thing on a path is no ground, not free, not at rest, not to be taken: each passes over it (or, table-port l.227, l.296 and queries l.147, ask `where === "air"`, which it is not). None moves it |
| landing.ts l.881 `asCounted` | counts it where it WILL stop (its heap place), not on pile 0 |
| landing.ts l.1189 | asks `where === "away"`: not reached |
| money.ts l.297 (another seat's payment) | the pot's and on a way: holds its heap place (`toX`, `toZ`), as any payment on its way |
| sal/built/moneyway.ts l.59 `moneyOnWay` | `tick < pathT0`: passed over while it waits |
| sal/built/serve.ts l.277, sal/puppet/system.ts l.135, men/lookhold.ts l.106, capture/pagewords.ts l.23, ui/system.ts l.685; cards.ts l.513, 753, 766, 1084, 1092, 1120, 1163, 1184, 1229, 1267; draw.ts l.1838; index.ts l.146, 155, 255; letgo.ts l.621, 2421; queries.ts l.153, 218; ahead.ts l.49; table-port.ts l.69, 194; bought.ts l.452 | cards alone, or a way of another kind (`goN`, `homeN`, `takeSince`, `bought`), or a thing in a hand: not reached by this stack. Read by the line's own condition, not each function to its end |

FOUND beside the road, the same on R1 and R2 and on c1b279ea (there for counts 0 to 11, here for the whole wait): the ground
and landing readers pass over the four while they lie on pile 0, so a thing laid or landing on Donnie's pile 0 in those
counts would be laid as if they were not there. Whether anything is on this night: UNKNOWN by file.
Not read: the 26 files under tests that name `data.path`; the functions above past their own condition.

## 45.96 B7528 3 (i) typed and 3 (ii) the forecast, pushed BEFORE the one start

Written at 12:29:47 AM MT (clock read by the command that wrote this line). / free 1909 MB, memory available 7363 MB (MEASURED).

TYPED (i): scratch 9bb19190b35a0f4f191993523e1413cd3897c5dd on agent/blender-table-trial-payheld0743, parent 796aa9b7:
money.ts alone, 10 lines added, 0 taken (MEASURED by git diff --stat). They are c1b279ea's 10 with the last changed to
`for (const t of notOut) { t.where = "man"; t.data.path = true; }`. No test of record touched. Not type checked, no build.
THE PROBE'S ONE LINE (untracked, kit/notes/b7528/probe.oneline.diff.txt at 786648154661ed686657e03a96d2571060c7381b):
`TOPUP_TRIAL.Donnie = { at: [0.497, 0.94, 0], step: [0, 0, 0], letGo: { "top up.0": 0, "call.0": 56 }, waitMost: 90 }`
(at MEASURED on my kept print; step and "top up.0" and waitMost my choices; "call.0" RECKONED 80 less 24).

THE START: ONE start of ONE process (the count of processes: 1), kit/notes/b7528/run.sh.txt at 786648154661ed686657e03a96d2571060c7381b:
`ZZ_SEED=1987 ZZ_MAN=Donnie ZZ_FROM=38860 ZZ_TO=38980 NO_COLOR=1 timeout 82 npx vitest run tests/zz_holdread.test.ts`
on 9bb19190 with the one probe. Seconds: 55, low 48, high 66, bound 82. Alone, no retry.

READ BY FILE BEFORE THE START: is `holdStack` called at the payment's turn? YES, for each of the four, if the top up and
the call come on one tick as on the kept prints (38868): `waitingTopUp` (l.146) asks `topUpN` a number (written by
`bringStacks` l.190 when the seat has numbers: the probe's line), `where === "man"` (the 10th line) and `path === true`
(the 10th line, R2); then l.233 is true and l.247 calls `holdStack(t, seat, tick, n * 3, "push")` after `toPot`.
(Line numbers on 9bb19190: 796aa9b7's l.233 and l.237 are 10 lower there. RECKONED, not opened again.)

FORECAST, each one answer (counts are from 38868):
1. Exit 0, 1 passed. Lines: ZZW 818, ZZD 694, ZZH 694, as on the kept print k (c1b279ea).
2. Before 38868: every line as on k. On 38868: the four laid as on k (from 340.4 773.0 9.4; 345.7 767.0 10.4;
   346.5 761.0 10.0; 341.1 755.0 4.1), "stands hidden true", stamp `call`, since undefined.
3. Counts 1 to 24 (38869 to 38892): the stamp "by top up since 38868", "steps none", drawn "as-the-world hidden false",
   p and dp at the from place, off-from 0.0: the four lie on pile 0 and are drawn there.
4. The stamp is written anew as the push's on 38893 ("by call since 38892 known 38893 cut null", first 38893), not on
   38892: the stamp of 38868 got its action on 38869, so the table reads his action a tick late. If it shows on 38892 I am a tick out.
5. The steps are the push's from that tick: "touch 38928 letGo 38948 alone false" (the men's counts 60 and 80, STATED to me),
   the same for the four. Whether a later stack has later steps: UNKNOWN by file.
6. Counts 25 to 59: drawn "stands hidden true": the four are NOT DRAWN on pile 0 for 35 counts. By file: onmove.ts
   `notOutYet` (l.157) is true for `mvFromHand`, and the last line of `onMoveOf` hides it while it "stands". This is the
   thing (b) 2 would touch; it is NOT TYPED. I forecast it as a fall.
7. Counts 60 to 79: drawn "rides", hidden false, at the giver's hold; ZZH prints a hold.
8. The world's place leaves pile 0 on counts 82, 85, 88, 91 (pathT0 = 38948 + 3n; on k the place left 2 counts after
   pathT0). The DRAWN place leaves pile 0 on count 60 (the touch). "My 80, and 3 a stack" was the pathT0; by the
   print's reading it is 82, 85, 88, 91.
9. The pot places are as on k; each lands 80 counts later than on k, or after 38980 (then not in the print).
10. hand_R on count 24 (38892): step 51.8 mm (parts 0.0 51.8 0.0), as on k: the call's clip begins cut there on both.
    On count 25 (38893), where the new stamp is first read: UNKNOWN by file (reach.ts is the men's, not read); my one
    answer: under 30 mm. Donnie's own lines differ from k from 38893 on; how many: UNKNOWN; my one answer: 56 or more.
11. No stack of Donnie's other than the four changes against k. UNKNOWN by file.

## 45.97 B7528 3 (iii): the ONE start, and the print against the forecast of 45.96 (032a64c6)

Written at 12:32:41 AM MT (clock read by the command that wrote this line). / free 1908 MB, memory available 7357 MB (MEASURED).

THE START (MEASURED): ONE start of ONE process on 9bb19190b35a0f4f191993523e1413cd3897c5dd with the one untracked probe (taken
out after; tree clean). START 12:30:08 AM, END 12:31:02 AM (the script's clock), exit 0, 1 passed, 54.30 s (forecast 55, low 48,
high 66). / free 1,924 MB before and after; memory 7,362 and 7,353 MB. Print: kit/notes/b7528/m.9bb19190.s1987.Donnie.txt.
A read on scratch: no bar MET, nothing named.

### The falls (counts are from 38868; k is the kept print of c1b279ea)

1. THE STEPS (forecast 5): forecast "touch 38928 letGo 38948". MEASURED "touch 38912 letGo 38936 alone false", the same for
   the four: counts 44 and 68, which is 20 and 44 from the call's first tick. So my "call.0" 56 is 12 over the steps' own let
   go, and the counts 60 and 80 STATED to me are not these steps' counts on this tree.
2. DRAWN AND WORLD PART (not forecast; forecast 7 and 8 said rides 60 to 79 and the drawn place leaves on 60): drawn "rides"
   on counts 44 to 68, "goes" from 69, "landed" from 78, 82, 86, 78 (stacks 20, 21, 22, 23), while the world's place lies on
   pile 0 to counts 81, 84, 87, 90. Drawn against world over 1 mm on counts 48 to 108, 111, 112, 112; the most 256.3 mm
   (count 81), 362.2 (84), 440.9 (87), 259.4 (90).
3. NOT DRAWN (forecast 6): "stands hidden true" on counts 25 to 43, 19 counts; forecast 25 to 59, 35 counts. The fall I
   forecast holds in kind, not in length.
4. THE STAMP ANEW (forecast 4): it shows on the line of 38893 as forecast, but reads "first 38892 since 38892 known 38892 by
   call cut null"; forecast first and known 38893. (Cut 38976 from count 109.)
5. hand_R ON COUNT 25 (forecast 10: under 30 mm): 55.2 mm (parts -45.3, -14.4, 28.1) on 38893, where k has 0.0. Then on each
   fourth tick from 38896: 65.0, 65.0, 64.9, 64.8, 64.8, where k has 51.7, 51.7, 45.7, 54.5, 51.6. The most on the span 65.0
   (k 54.5); ticks with a step over 30 mm: 17 (k 19).

### What held

- Exit 0; ZZW 818, ZZD 694, ZZH 694 (forecast 1).
- The hold: the world's place leaves pile 0 on counts 82, 85, 88, 91 (forecast 8), from 340.4 773.0 9.4; 345.7 767.0 10.4;
  346.5 761.0 10.0; 341.1 755.0 4.1 (forecast 2). On k: 2, 5, 8, 11.
- Counts 1 to 24: "as-the-world hidden false", "steps none", at the from place (forecast 3). The drawn place is first off the
  from place on count 48 (10.1, 9.5, 9.5, 9.0 mm).
- hand_R on count 24 (38892): 51.8 mm, parts 0.0 51.8 0.0, the same as k (forecast 10, first half).
- Donnie's own lines: 84 of 121 differ from k, 38893 to 38976 (forecast: 56 or more).
- The other stacks (727 lines): 0 differ from k apart from the fields that read his wrist (332 lines differ in those) (forecast 11).
- The pot: stack 20 is at rest at 86.2 791.0 36.3 as on k; 21, 22, 23 are still on their ways at 38980; their drawn places at
  38980 are k's rest places (0.5 803.0 -93.5; -92.2 797.0 -15.6; 89.3 809.0 -27.7) (forecast 9).

### Also in the print, not forecast and not mine to read further

- The giver's hold against the drawn stack while it rides: 6.9, 8.8, 11.5, 7.6 mm on counts 44 and 68; the hold to the wrist
  129.8 to 138.1 mm. The pads against the stack: the men's print, NOT READ here.

NOT DONE: seeds 2 and 3; any night but this; a number for "call.0" from the steps (44 by this print; NOT TYPED, not run); (b) 2;
the 14 test files; a test of record; a build; film. A stray branch of mine, agent/blender-table-trial-payheld0743-x at
032a64c6, was made by a slip in a push (a copy of the paper branch; not deleted).

## 45.98 B7540 7 and B7541: the lines, by file on 9bb19190 and from the print of 45.97 (zero starts, nothing typed)

Written at 12:45:42 AM MT (clock read by the command that wrote this line). / free 1908 MB, memory available 7354 MB (MEASURED).

Line numbers are of 9bb19190. Its onmove.ts, handsteps.ts, draw.ts, cards.ts and reach.ts are 796aa9b7's (9bb19190 changes
money.ts alone, below l.222, so money.ts l.146 to l.172 are 796aa9b7's too). Each "by file" below is a read, shown by no start.

### (i) Which line draws the held payment off pile 0 from count 48 while the world's place holds

- DRAWN: draw.ts l.1960 asks `drawnOnMove`, l.1963 to l.1964 draw the stack at the reader's place in place of the world's
  (`override ? override.p : t.p`). The reader's place is handsteps.ts `placeOnMove`: l.300, from the touch to the let go
  "it rides at the hold" (`steps.holdAt(tick)` and how it sat in it); l.302 to l.308, after the let go it "goes" from the
  hold to its landing place and is "landed". The touch and the let go are the giver's: reach.ts l.1066, l.1067
  (`move.actionSince + (touchStep + late) * k`): 38912 and 38936 on the print. The hold first moves on count 48.
- WORLD: money.ts l.167, `pathT0 = Math.max(tick, man.actionSince + letGo) + delay`, where `letGo` is l.161, the number
  the probe wrote ("call.0" 56): 38948 and 3 a stack. Until then cards.ts l.199 (`pathAt`, before pathT0) gives the from place.
- So there are two let goes for one payment: the giver's (count 68) draws it, my number (count 80) sends the world's.
  MEASURED on the print: in the ride (44 to 68) drawn is off the world by at most 45.6, 42.7, 42.7, 40.4 mm (count 67);
  on count 69: 61.4, 65.2, 62.2, 60.9; then to the most of 45.97.

### (ii) Which line hides it on counts 25 to 43

- onmove.ts l.184: `hidden: notOutYet(t) && at.part === "stands"`; draw.ts l.1961 (and l.1850) then skip it.
- `notOutYet` (onmove.ts l.157) is true by `mvFromHand`, which handsteps.ts l.360 writes when a stack is stamped with
  `where === "man"`: the 10th line of the trial sets `where` back to "man" before `toPot` stamps it.
- "stands" is handsteps.ts l.299 (before the touch, 38912), once the stamp is the push's (38893 on the print). On counts 1
  to 24 the stamp is the top up's action, `stepsOnMove` gives no steps (onmove.ts l.164 gives null) and it is drawn as the world.
- Count 0: onmove.ts l.162 (the stamp has no action yet; hidden by the same `notOutYet`).

### (iii) Which line moves hand_R by 55.2 mm on count 25 (reach.ts is the men's; read by me, not written)

- reach.ts l.724: a stack's stamp is his action's when `d.mvSince === s.actionSince`. The print: on the line of 38892 the
  four read "since 38868"; on the line of 38893 "since 38892" (handsteps.ts l.453, `restampFor`, called at money.ts l.166).
- reach.ts l.761, l.762: with no stack on his move (38892) the push is drawn as one "come into from his top up" (`afterTopUp`,
  l.871 on); with one (38893 on) by `onMove` and `lateOn`. The change of branch is between the two ticks.
- The print: on 38892 to 38895 the clip's step is 0 on both prints; hand_R is 698.6 691.1 -209.7 on k on all four, and on
  the new print 698.6 691.1 -209.7 on 38892 and 653.3 676.6 -181.6 from 38893. So the bone moves with no step of the clip.
- The line that writes the bone's place from the way: NOT READ (reach.ts has 1,198 lines; read to l.762 and l.1056 to l.1068).
- Why the stamp is a tick late, by the prints alone: the table's step reads his action a tick after it begins (the stamp of
  38868 reads "since 38868 known 38868" on the line of 38869 in the same way).

### (iv) Would one change keep drawn and world together?

By file: NO one change that I can show keeps them together on every count. On a move with a hand's steps the drawn place
is the reader's and the world's place is the path's, two ways by the files (handsteps.ts l.287 to l.295; onmove.ts l.168,
l.169 look for the world done before the drawn lands). What three changes would do, none typed:
- C1, the number: "call.0" 44 in the probe's one line (no line under src), or money.ts l.167 reading the steps' own let
  go (one line under src). The world's place then leaves pile 0 on counts 70, 73, 76, 79 (RECKONED: pathT0 less 38868, and 2).
  The ride stays apart as now (45.6 at most). After the let go the drawn lands in 9 to 17 counts (78, 82, 86, 78) and the
  world's way is its own: how far apart: UNKNOWN; my one answer: over 100 mm.
- C2, `where` left "table" by the trial (it needs road R1's set, two lines of money.ts): no `mvFromHand`, so not hidden on
  counts 0 and 25 to 43. It does nothing for drawn against world.
- C3, the reader gives null for a payment the trial held (a mark kept in money.ts and one line in onmove.ts: two lines, two
  files): drawn IS the world's on every count, so 0 apart; then no hand's steps carry it, and it leaves pile 0 by the
  world's count. On the print the hold is 6.9 to 11.5 mm from the drawn stack at the touch and 20.0 to 32.6 mm from the from
  places on count 68.
THE ONE START I would name (NAMED, NOT GRANTED, nothing typed): C1 by the number alone: 9bb19190 as it is, the probe's one
line with "call.0" 44, the same print (seed 1987, Donnie, 38860 to 38980), ONE process. Seconds 55, low 48, high 66, bound
82 (54.30, 54.63, 54.79 MEASURED with this probe). It would read: the count the world's place leaves; the most apart in the
ride and after the let go; hand_R as now. It would not show them together; it would show by how much they are not.

### B7541: does the limit change an answer here?

No answer of (i) to (iv) rests on B7540 6. My distances are the print's own: drawn place against world's place, and the
giver's hold against the drawn stack; no pad point is read by my print. His lines (draw.ts l.1960 to l.1965; onmove.ts
l.157, l.184) are the same lines on my tree. One thing his limit bears on, by file only: on a tree without the hold the
world sends a payment at once and the reader draws it standing until the touch, so there too drawn and world part, the
world ahead; with the hold the world is behind. A number for the first: none of mine (my prints of a payment with steps
on 0743e0b4: none kept with the drawn place).

### Guard

B7540 6 gives Donnie's four as leaving on counts 0, 5, 8, 11 (the men's, his night and counts). My paper has 2, 5, 8, 11 from
38868 on c1b279ea (45.92). The lead says they are not lined up; my paper stands for my print.

Mended in the commit after 3e12b864: two line numbers of 45.98 (money.ts l.161 for l.162; reach.ts l.871 for l.870).

## 45.99 B7545 5: the forecast for C1 by the number, pushed BEFORE the one start

Written at 12:52:18 AM MT (clock read by the command that wrote this line). / free 1907 MB, memory available 7363 MB (MEASURED).

THE START: ONE start of ONE process (the count of processes: 1), kit/notes/b7545/run.sh.txt at 4a983c55c1c71fa98944bfdab488fb4dae7a8a72: 9bb19190 as it is, no
line under src, the probe's one line with "call.0" 44 in place of 56 (kit/notes/b7545/probe.44.diff.txt), the same print:
`ZZ_SEED=1987 ZZ_MAN=Donnie ZZ_FROM=38860 ZZ_TO=38980 NO_COLOR=1 timeout 82 npx vitest run tests/zz_holdread.test.ts`.
Seconds 55, low 48, high 66, bound 82. Alone (pgrep first), no retry. Before it: / 1,640 MB or more (my standing limit;
B7545 5 says 1,500: I keep the higher) and memory 5,000 MB or more; up to five reads 60 s apart, then mail and wait.

FORECAST, each one answer (counts from 38868; m is the print of 45.97, k the print of 45.92). RECKONED from m's drawn
places and k's world places moved 68 counts (k against m moved 80 counts: 0.00 mm apart on every count they share).

| stack | world's place leaves pile 0 | world at rest from | most apart in the ride (44 to 68) | most apart after the let go |
|---|---|---|---|---|
| 20 | count 70 | 99 | 45.6 mm, count 67 | 154.5 mm, count 75 |
| 21 | count 73 | 102 | 42.6 mm, count 67 | 211.5 mm, count 76 |
| 22 | count 76 | 105 | 42.7 mm, count 67 | 281.0 mm, count 75 |
| 23 | count 79 | 108 | 40.4 mm, count 67 | 259.5 mm, count 78 |

- NOT DRAWN ("stands hidden true"): count 0 and counts 25 to 43, as on m (20 counts with count 0; my "19 counts" of 45.97
  left count 0 out, which k has too).
- Drawn, the four: as-the-world 1 to 24; rides 44 to 68; goes from 69; landed from 78, 82, 86, 78; as-the-world again
  from 99, 102, 105, 108 (the world at rest), at k's rest places. Steps "touch 38912 letGo 38936 alone false".
- Drawn over 1 mm off the world: counts 48 to 96, 100, 103, 106.
- Donnie's own 121 lines: 0 differ from m (the reach reads the stamp, not the world's count). hand_R on 38893: 55.2 mm.
- The other stacks' 727 lines: 0 differ from m. Lines ZZW 818, ZZD 694, ZZH 694. Exit 0, 1 passed.

WHICH PRINT WOULD MAKE IT FALL: a leave count other than 70, 73, 76, 79; a most-apart number more than 0.3 mm from the
table (the print rounds to 0.1 mm) or on another count; a drawn part of the four on another count than above; any of
Donnie's own lines or of the other stacks' lines differing from m; a line count other than 818, 694, 694.
It is a read on scratch: no bar MET whatever it prints. It cannot show drawn and world together; I forecast they are not.

## 45.100 B7545 5 and 6: the ONE start of C1 by the number against the forecast of 45.99 (ebcf7f65); then C1, C2, C3 by what the player sees

Written at 12:55:21 AM MT (clock read by the command that wrote this line). / free 1907 MB, memory available 7356 MB (MEASURED).

THE START (MEASURED): pgrep 0 before it; one read: / free 1,923 MB, memory 7,360 MB. ONE start of ONE process on
9bb19190b35a0f4f191993523e1413cd3897c5dd, no line under src, the probe with "call.0" 44 (taken out after; tree clean).
START 12:52:31 AM, END 12:53:26 AM (the script's clock), exit 0, 1 passed, 55.08 s (forecast 55, low 48, high 66).
/ free 1,923 MB after, memory 7,356 MB. Print: kit/notes/b7545/n.9bb19190.c44.s1987.Donnie.txt. No bar MET, nothing named.

### The print against the forecast

ONE FALL: the last count on which drawn is over 1 mm off the world: 96, 99, 102, 105; forecast 96, 100, 103, 106. Three of
the four are one count out (the count before the world rests, not the count it rests).

HELD (print, forecast):
| stack | world leaves pile 0 | world at rest from | most apart in the ride | most apart after the let go |
|---|---|---|---|---|
| 20 | 70, 70 | 99, 99 | 45.6 on 67, 45.6 on 67 | 154.6 on 75, 154.5 on 75 |
| 21 | 73, 73 | 102, 102 | 42.7 on 67, 42.6 on 67 | 211.5 on 76, 211.5 on 76 |
| 22 | 76, 76 | 105, 105 | 42.7 on 67, 42.7 on 67 | 281.0 on 75, 281.0 on 75 |
| 23 | 79, 79 | 108, 108 | 40.4 on 67, 40.4 on 67 | 259.4 on 78, 259.5 on 78 |
(All inside the 0.3 mm I named.) Not drawn: count 0 and 25 to 43. Drawn parts on the counts forecast (as-the-world 1 to
24; rides 44 to 68; goes from 69; landed from 78, 82, 86, 78; as-the-world from 99, 102, 105, 108). Steps "touch 38912
letGo 38936 alone false". Donnie's own 121 lines: 0 differ from m. hand_R on 38893: 55.2 mm. The other stacks' lines: 0
differ from m (726 by this count, which leaves the list's line out; 45.99 said 727). ZZW 818, ZZD 694, ZZH 694.

### What the player sees (the drawn), by change; none typed

MEASURED on this print against m: C1 changes NOTHING that is drawn. Of the four's 452 drawn lines, the place and whether it
is hidden differ on 0; Donnie's lines differ on 0. C1 moves the world's count alone (leave 82 to 91 becomes 70 to 79; the
most apart 440.9 becomes 281.0 mm).

What is drawn on 9bb19190 with either number (MEASURED): count 0 not drawn; on count 1 the four are on pile 0, all at once,
his wrist 301.5 mm from the top one; they lie there to count 24; counts 25 to 43 not drawn; 44 to 68 at his hold; from 69
on the go; landed from 78, 82, 86, 78. hand_R steps 55.2 mm on count 25.

| change | what the player would see changed (RECKONED by file, no start) | what stays |
|---|---|---|
| C1 | nothing (MEASURED) | all of the above |
| C2 | the four are drawn on count 0 and on 25 to 43: lying on pile 0 from count 0 to 43 with no gap | they show all at once with his wrist 301.5 mm away; hand_R 55.2 mm on 25 |
| C3 | they lie on pile 0 until the world's leave (70 to 79 with 44), then go by the world's way, about 29 counts, with no ride at his hold; his hand comes to the pile by the stamp and goes on with nothing in it | the same two |

WHICH I WOULD NAME FOR A TRIAL: the pair C2 with C1's number. C2 is the only one of the three that changes the drawn, and
it takes the 19 counts away; C1 costs no line and is MEASURED. Not C3: it takes the ride away. What the pair would leave, seen:
the four showing all at once on count 0 with no hand at them, and hand_R's step on 25.
C2 by its lines (my "two lines" of 45.98 was one short): three lines of money.ts on 9bb19190: one added before the 10 (the
set of the take that waits), the forEach's `waits` line changed to read it, the 10th line taken out. Its ONE start, NAMED, NOT
GRANTED: the same print on that scratch with the probe at 44; 55 s, low 48, high 66, bound 82; count of processes 1.

### The bone's line in reach.ts (by file; the men's file, read only)

- 38893 on: `on` is not null (l.985), the way in is paced (l.1016): l.1026 `along = (now.step - came.step + 1) / (first -
  came.step + 1)`, l.1027 `wrist.lerpVectors(cameWrist, wrist, along)`, l.1031 `solveArm(upper, fore, hand, wrist, t0)`,
  which writes the arm's bones (l.327 to l.350). So on the first tick a stack is on his move the wrist is put one share
  of the way in at once. The file's own comment at l.989 to l.994 tells of this step on the tick after an action's first.
- 38892: `on` is null: l.987 `pushAfterTopUp` or l.999 (the wrist held). Which of the two drew it: NOT READ.

NOT DONE: seeds 2 and 3; C2 and C3 typed; the 14 test files; a test of record; a build; film.
Mended in the commit after d7c3f8c2 (45.100, the bone's line): that the way in is PACED on 38893 (l.1016) is my reading of
the file, not shown by the print; if it is not, the bone is written by l.1034 to l.1049, which ends in the same `solveArm`.

## 45.101 B7549 7: C2 typed on ONE scratch commit, and the FORECAST of its ONE start (written and pushed before the start)

Written at 1:03:37 AM MT (clock read by the command that wrote this line). / free 1906 MB, memory available 7356 MB (MEASURED).

TYPED: scratch c3d3f898c1349a176f88651d7aa6dd4604c1ee09, parent 9bb19190b35a0f4f191993523e1413cd3897c5dd, on its own branch
agent/blender-table-trial-payc20743 (9bb19190's branch is not moved). One file, money.ts, 2 lines in and 2 out by git's count:
one line added (`const waiting = new Set(take.filter((t) => waitingTopUp(t) >= 0));` before the 10), one changed (`const
waits = waiting.has(t);`), the 10th taken out. The diff: kit/notes/b7549/c2.three-lines.diff.txt (commit 050b9e50). The
comment of the 10 lines still says "stays his hand's (`where` \"man\" ...)", which the lines no longer do: left, not a fourth
line. `new WeakMap` in src/scenes/table: 4. Nothing named, offered or laid; no bar reads it. No tsc, no test run on it.

THE START: ONE process (count of processes: 1): `ZZ_SEED=1987 ZZ_MAN=Donnie ZZ_FROM=38860 ZZ_TO=38980 NO_COLOR=1 timeout 82
npx vitest run tests/zz_holdread.test.ts` on c3d3f898 with the one untracked probe, the same file as B7545's ("call.0" 44).
Seconds 55, low 48, high 66, bound 82. Alone, pgrep first; / 1,640 MB or more and memory 5,000 MB or more, read and said.
"Drawn" here is what the reader gives (onmove.ts) on each tick; no picture is made.

FORECAST, counts from 38868, the four stacks 20, 21, 22, 23 in order, against the print n of 45.100:
1. Which counts are drawn: EVERY count from 0 on; "hidden true" on 0 lines (n: 80 lines, count 0 and 25 to 43, four stacks).
2. Where the four lie on counts 0 to 43, drawn and world the same: 340.4 773.0 9.4; 345.7 767.0 10.4; 346.5 761.0 10.0;
   341.1 755.0 4.1 (pile 0), part "stands" on 0 and 25 to 43, "as-the-world" on 1 to 24.
3. The four's 452 drawn lines differ from n on 80 lines, in the word after "hidden" alone; the place on 0.
4. Most apart in the ride: 45.6, 42.7, 42.7, 40.4 mm on count 67. After the let go: 154.6, 211.5, 281.0, 259.4 mm on counts
   75, 76, 75, 78. Each within 0.1 mm. The world leaves pile 0 on 70, 73, 76, 79; at rest from 99, 102, 105, 108.
5. The other stacks' lines (726): 0 differ from n. Donnie's 121 lines: 0 differ; hand_R on 38893 55.2 mm; wrist to top 301.5
   on 38868. The four's world lines and hold lines: 0 differ. Line counts 818, 694, 694.

WHY, by file: the one thing the three lines change that outlives `pushToPot` is that the stamp has no `mvFromHand`
(handsteps.ts l.360 asks `where === "man"` and the laid stack is the table's when stamped), and `heldWhere` "table" for
"man" (money.ts l.142; read at l.157 alone, on a road Donnie's stacks do not take). `mvFromHand` is read at onmove.ts
l.157 alone, for `hidden` (l.162, l.184). After `holdStack` `where` is "man" and `path` true as on 9bb19190. Inside
`pushToPot` a stack still lying on pile 0 is now read by `freePotPlace` to l.317 (money.ts): 340 mm from the middle, the line
160 mm, so it is not past the line and bars no heap place (RECKONED).

WHICH PRINT WOULD MAKE IT FALL: "hidden true" on any line of the four; a drawn place of the four that differs from n; a
world line, a hold line, a line of Donnie's or of another stack that differs from n; a to-place of the four that differs
(that would be `freePotPlace`); not exit 0; seconds outside 48 to 66.

## 45.102 B7549 7 and 8: the ONE start on c3d3f898 against the forecast of 45.101 (6f806986); the lines of the two things that stay

Written at 1:06:20 AM MT (clock read by the command that wrote this line). / free 1906 MB, memory available 7354 MB (MEASURED).

THE START (MEASURED): pgrep 0 before it; one read: / free 1,922 MB, memory 7,362 MB. ONE start of ONE process on
c3d3f898c1349a176f88651d7aa6dd4604c1ee09 with the one untracked probe ("call.0" 44; taken out after; tree clean).
START 1:03:47 AM, END 1:04:40 AM (the script's clock), exit 0, 1 passed, 53.47 s (forecast 55, low 48, high 66).
/ free 1,922 MB after, memory 7,355 MB. The forecast's commit is stamped 1:03:37 AM, 10 s before the start.
Print: kit/notes/b7549/c.c3d3f898.c44.s1987.Donnie.txt. No bar MET, nothing named. "Drawn" is the reader's place; no picture.

### The print against the forecast: NO FALL

| forecast | print |
|---|---|
| 1. every count drawn; "hidden true" on 0 lines | 0 lines (n: 80) |
| 2. on counts 0 to 43 the four at 340.4 773.0 9.4; 345.7 767.0 10.4; 346.5 761.0 10.0; 341.1 755.0 4.1; stands on 0 and 25 to 43, as-the-world 1 to 24 | the same places, one place each on all 44 counts; 20 and 24 counts; drawn off the world 0.0 mm |
| 3. the four's 452 drawn lines differ from n on 80, in the word after "hidden" alone | 80, that word alone; counts 0 and 25 to 43 for each of the four |
| 4. ride 45.6, 42.7, 42.7, 40.4 on 67; after the let go 154.6, 211.5, 281.0, 259.4 on 75, 76, 75, 78 | the same numbers and counts |
| 5. the other stacks' 726 lines, Donnie's 121, the four's world and hold lines: 0 differ; 818, 694, 694 | 0, 0, 0 and 0; 818, 694, 694 |
Two lines of the print differ that are no line of the world: its own seconds ("SEATED after 0.8 s" for 0.7, "END ... after
49.9 s" for 51.6). I did not name them in the forecast.

DID ANY LINE OF ANOTHER MAN'S STACKS MOVE: the print reads the stacks stamped with Donnie's seat alone: the four, and two
more in an older move of his (stack.Sal.14, stack.Donnie.18): 0 of their 726 lines differ. A stack in another man's move:
NOT READ by this print. By file the three lines write no thing but the taken stacks of the one payment (RECKONED).

### B7549 8, by file alone (read, not judged; the numbers are 9bb19190's lines unless said)

THE FOUR SHOW ALL AT ONCE (on count 1 on 9bb19190; on count 0 on c3d3f898):
- src/scenes/table/index.ts l.121, l.122: the top up's event makes the stacks (`bringStacks`); l.113: the call's event pays
  (`pushToPot`, kind "call"). Both on tick 38868 (the print: the four are stamped "call ... first 38868"). Which line of
  src/game puts both events on one tick: NOT READ (game.ts l.1208 emits the top up; another unit's file).
- src/scenes/table/money.ts l.237 to l.241 (the 10 lines; l.238 to l.242 on c3d3f898): one loop lays each of the four on
  pile 0 (`layAt` at `pileAt(seat, 0, k)`) on that one tick. No line gives them a tick each.
- src/scenes/table/onmove.ts l.161, l.162: on count 0 his action is not written yet, so the part is "stands" at the stamp's
  place and `hidden` is `notOutYet` (l.157): true on 9bb19190 (`mvFromHand`), false on c3d3f898.
- onmove.ts l.163, l.164: on counts 1 to 24 `stepsOnMove` (l.38 to l.46) gives null, so the stack is drawn where the world
  has it. Which of l.41 and l.43 to l.45 gives the null: NOT READ.
- src/scenes/table/draw.ts l.1961: a hidden one is passed over; else it is drawn.
- Why his wrist is 301.5 mm from them: the line in reach.ts NOT READ. The print: the top up's clip is on step 0 on 38868.

hand_R'S STEP ON 25 (38893), as 45.100 has it:
- money.ts l.166: on the tick the call is seen begun (38892) `restampFor` writes the stamp anew (handsteps.ts l.448 to
  l.456; l.453 `mvSince`).
- src/scenes/men/reach.ts (the men's, read only) l.985 `onMove` (l.708 to l.733; l.724 asks `mvSince` against his
  action's) gives a stack from 38893; l.1016 `paced`; l.1026, l.1027 put the wrist `along` of the way in; l.1031 calls
  `solveArm` (l.327 to l.350), which writes the bones. That it is l.1031 and not l.1034 to l.1049: my reading, not shown.
- On 38892 `on` is null: l.987 or l.999. Which: NOT READ.

NOT DONE: seeds 2 and 3; C3; the 14 test files; a test of record; a build; film; tsc on c3d3f898.

## 45.103 B7554 6: the FORECAST of the ONE start (written and pushed before it): tsc alone; the print on the second play needs a new line

Written at 1:15:09 AM MT (clock read by the command that wrote this line). / free 1905 MB, memory available 7351 MB (MEASURED).

THE SECOND PLAY (seed 2), by file and by my own papers, no start: my probe does NOT find a held payment there with no new line
that I can say beforehand. So by B7554 6 the print is NOT started; tsc alone.
- Its one line gives Donnie the let go of "top up.0" and "call.0" alone. On my older print of seed 2 (section 24) his call
  is "donnie.action.call.3", variant 3. money.ts l.161 reads `letGo["call.3"]`: none, so the hold would end by `waitMost`
  (90 ticks) and not by his let go, and no stamp is written anew (l.166 not reached). His variant on today's tree: UNKNOWN.
- The tick of his top up on seed 2 on this tree is not in my papers: 47,296 on an older print of older code (its night
  140 ticks off today's at the end); a payment of his waited on 47,404 on the trial 993a2475. Where to aim the span: UNKNOWN.
- What it would need, NAMED, NOT GRANTED, nothing typed: the probe's one line with a let go for each variant of his call
  (a changed line of the probe, no line under src), and a span found by one print of the top up's tick.

THE START: ONE process (count of processes: 1): `timeout 12.5 npx tsc --noEmit` on c3d3f898c1349a176f88651d7aa6dd4604c1ee09,
tree clean, nothing untracked. Alone, pgrep first; / 1,640 MB or more and memory 5,000 MB or more, read and said.
FORECAST: exit 0, 0 lines of print. Seconds 6, low 4, high 10, bound 12.5 (25 percent over the high; 5, 5.64 and 6 s
MEASURED on older trial trees). Tree clean after. WHICH PRINT WOULD MAKE IT FALL: any line of an error; an exit not 0;
seconds outside 4 to 10. On which counts the four are drawn and where they lie: no print is started, so none is forecast.

## 45.104 B7554 6, 7 and 5, and B7558: tsc on c3d3f898 against the forecast of 45.103 (e608ee3e); T1 and the stamp by file

Written at 1:16:34 AM MT (clock read by the command that wrote this line). / free 1905 MB, memory available 7349 MB (MEASURED).

THE START (MEASURED): pgrep 0; one read: / free 1,905 MB, memory 7,371 MB. ONE process, `timeout 12.5 npx tsc --noEmit` on
c3d3f898c1349a176f88651d7aa6dd4604c1ee09, tree clean. START 1:15:32 AM, END 1:15:36 AM, exit 0, 0 lines, 4.52 s (forecast 6,
low 4, high 10). / free 1,921 MB after, memory 7,370 MB; tree clean after. NO FALL. The print on the second play: NOT STARTED
(45.103: the probe's line has no let go for his call's variant there, and the tick is not in my papers). No bar MET.

MY SLIPS in 45.102 and the mail of 1:07 AM: (1) the loop that lays the four is money.ts l.237 to l.240 on 9bb19190 (l.241 is
the 10th line) and l.238 to l.241 on c3d3f898; I wrote l.237 to l.241 and l.238 to l.242. (2) I gave index.ts l.113 as the
line that pays the call. l.113 is the keys' match; a move's call is paid at l.108. Which of the two paid on 38868: NOT READ.

### B7554 5 (i): his lines of money.ts on my trees, and T1

His money.ts l.149 to l.158 is `pushToPot` as on 0743e0b4 (the same ten lines there: l.152 `bringStacks` with no `by`, so
no stamp; l.155 `toPot` for each). On 9bb19190 and on c3d3f898 `pushToPot` is l.216 to l.252: l.219 the same `bringStacks`;
l.242 to l.249 the sending (l.244 `toPot`, which stamps: cards.ts l.115, handsteps.ts l.347; l.247 `holdStack`).
T1 as he words it, "a held payment that left from his pile would put a stack on the push's own move":
- For a payment taken from a top up's stacks that still wait, it IS typed on my trial trees and MEASURED on the two prints:
  laid on pile 0 (the loop above), held (l.247), and the stamp written anew as the push's on the tick the push is seen begun
  (money.ts l.166, `restampFor`, handsteps.ts l.448 to l.456: l.450 `mvFirst`, l.453 `mvSince`). The print of 38893 on:
  "first 38892 since 38892 known 38892 by call", his hand goes in (wrist to top 133.8 mm at the touch, 38912), and the
  drawn stack is 6.9 to 11.5 mm from his hold at the touch. So the reach takes a stack on the push's move on my trees.
- For a payment whose stacks l.219 brings (he pulls out more, no top up): they are laid by the same loop (they pass its
  filter) but NOT held: l.243 asks for a top up's stack. To hold them too: money.ts alone, ONE line changed (l.243 on
  c3d3f898, `waits` true for a laid one also). NOT TYPED. Not run.
- Either way the hold works only at a seat with numbers in `TOPUP_TRIAL` (money.ts l.135: empty in src; my probe's one line
  gives Donnie's). With no numbers the stack goes on today's clock at once (l.156 to l.160). A line of src with numbers: not
  typed, not asked.
- No line of reach.ts or of another file of the men's is needed for it, by my reading. src/scenes/men and src/game: 0 lines
  differ between 0743e0b4 and c3d3f898 (git diff --stat, MEASURED).

### (ii) With it, would the four show all at once, and would hand_R's step on 25 stay?

RECKONED: both stay. The four of 38868 are a top up's stacks; the one line does not reach them. A payment it would newly
hold would be laid by the same loop on one tick (all at once), and its stamp written anew by l.166, so the reach would find
a stack one tick into his push by the same lines; how large that step would be: UNKNOWN.

### (iii) The one tick, and the wrist

- src/game/game.ts l.1202 to l.1218, `pay`: "A man who cannot cover it tops up first": l.1204 `while (seat.stacks < stacks)`,
  l.1208 emits the top up, inside the payment itself. Its callers emit the payment after it (l.451 an ante, l.460 the keys'
  match, l.618 a move). So every top up of a man is on the tick of a payment of his (read, not run).
- The wrist, 301.5 mm: the table lays the stacks on the event's tick (index.ts l.348 shows the tick's events) and his "top up"
  begins on that tick (src/scenes/sal/puppet/respond.ts l.55; the print: "top up.0 since 38868", step 0, hand_R where it was
  on 38860). No line of the table's waits for a hand before it lays. The reach's own line for that tick: NOT READ.

### B7558: the stamp, on my trees (handsteps.ts is the same file on 796aa9b7, 9bb19190 and c3d3f898)

- handsteps.ts l.406 to l.439 is `stampMen`; l.432 to l.437 read as he says, with one more word: l.432 waits (at most
  `waitTicks`) only if his action began before `first - 1`; else l.433 to l.437 write at once (l.435 `mvSince`). On 38868 it
  is written at once as the top up (the print of 38869: "since 38868 known 38868 by top up"). The same numbers as his.
- reach.ts on my trees is 0743e0b4's: l.501, l.708 to l.734, l.718, l.724, l.729, l.730 are the lines he names; his 1054,
  1055, 1059 are my 1026, 1027, 1031.
- His (b), "the push from count 24 finds another since, onMove answers null": so on a tree without money.ts l.166. On mine
  l.166 writes the push's own start, and the print has the stacks on his move from 38893. Whether `pushAfterTopUp` is
  drawn on 38892: NOT READ.
- Which line of the table's sets the push's first count: handsteps.ts l.351 (`stampMove`, `mvFirst` = the tick of the
  payment's event), and for a payment the trial held l.450 (`restampFor`, the tick the push is seen begun).
- `waitTicks`: index.ts l.359, `clock.tickHz / clock.puppetStepHz` = 60 / 15 = 4 (config/showcase.json l.640, l.642).
- His (d): on 38868 all four of the top up's stacks are the payment's; none lands on the pile after. Not judged.

NOT DONE: the print on the second play; seeds 2 and 3; C3; T1's line; the 14 test files; a test of record; a build; film.

## 45.105 B7562 5: the probe's diff and the FORECAST of the ONE start on the second play (written and pushed before the start)

Written at 1:24:28 AM MT (clock read by the command that wrote this line). / free 1905 MB, memory available 7358 MB (MEASURED).

MY SLIP in 45.103 and the mail of 1:17 AM: I wrote that his call on seed 2 is "variant 3". My older print
(kit/notes/b6759/wristread.2.out.txt, the trial 993a2475, l.23) has "Donnie call.2 since 47408 ... drawn
donnie.action.call.3": variant 2, the clip named call.3. And its l.11: "top up.0 since 47384 ... waits call 2 since 47384".

THE PROBE'S DIFF (the probe's file alone; no line under src): tests/zz_holdread.test.ts l.36, one line changed:
`letGo: { "top up.0": 0, "call.0": 44 }` becomes `letGo: { "top up.0": 0, "call.0": 44, "call.1": 40, "call.2": 48 }`.
Kept: kit/notes/b7562/probe.diff.txt and the whole probe beside it (commit b99b60fc). The numbers: the let go step of
each of his call clips in src/scenes/men/pushsteps.ts l.23 to l.25 (11, 10, 12; read only), times 4 ticks a step. He has
three call clips and one top up clip (pipeline/blender/donnie/actions.json), so these are all the variants.

THE START: ONE process (count of processes: 1): `ZZ_SEED=2 ZZ_MAN=Donnie ZZ_FROM=47288 ZZ_TO=47530 NO_COLOR=1 timeout 97.5
npx vitest run tests/zz_holdread.test.ts` on c3d3f898c1349a176f88651d7aa6dd4604c1ee09 with the one untracked probe (taken
out after). Seconds 66, low 58, high 78, bound 97.5 (25 percent over the high). RECKONED from 53.5 to 55.1 s for 38,980
ticks and 64 s MEASURED for the older probe to 47,424 on seed 2. Alone, pgrep first; / 1,640 MB or more and memory
5,000 MB or more, read and said. The span is wide (242 ticks) because the tick is not sure.

FORECAST, each with the print that makes it fall:
1. THE TOP UP'S TICK: 47,384 ("top up.0 since 47384"). 8 in 10: it is the trial 993a2475's tick, and src/game does not
   differ. FALLS if his "top up" begins on another tick. If no top up of his is in 47,288 to 47,530, the print shows no
   held payment and all below falls with it.
2. HIS CALL'S VARIANT: 2 (clip donnie.action.call.3), since 47,408. FALLS on another variant or tick.
3. THE PAYMENT: two stacks, stack.Donnie.20 and .21, "call nth 0 of 2" and "nth 1 of 2", first 47,384. This print CAN show
   on which counts they are drawn and where they lie; they are two here, not four. FALLS on other stacks or another count.
4. DRAWN, counts from 47,384: "hidden true" on 0 lines. Count 0 "stands"; 1 to 24 "as-the-world"; 25 to 47 "stands";
   48 to 72 "rides"; from 73 "goes"; then "landed"; then "as-the-world". Steps "touch 47432 letGo 47456 alone false".
   FALLS on any "hidden true", or a part on another count.
5. WHERE THEY LIE on counts 0 to 47, drawn 0.0 mm off the world: .20 at 340.4 761.0 9.4, .21 at 345.7 755.0 10.4. The
   first and third numbers 9 in 10 (pile 0's places); the height 5 in 10 (it is so if pile 0 is empty; 6.0 mm more for
   each stack that lies there). FALLS on another place.
6. THE WORLD: leaves pile 0 on counts 74 and 77; at rest from 103 and 106, each within 6 counts. The stamp "first 47408
   since 47408 known 47408 by call" from the line of 47,409.
7. Most apart in the ride: under 60 mm. After the let go: between 100 and 300 mm. hand_R's step on 47,409: over 30 mm.
   Each 6 in 10; the numbers themselves UNKNOWN before the print.

## 45.106 B7562 5 and 6: the ONE start on the second play against the forecast of 45.105 (a0df9edf); the two files by git log

Written at 1:27:50 AM MT (clock read by the command that wrote this line). / free 1903 MB, memory available 7358 MB (MEASURED).

THE START (MEASURED): pgrep 0; one read: / free 1,921 MB, memory 7,354 MB. ONE start of ONE process on
c3d3f898c1349a176f88651d7aa6dd4604c1ee09 with the one untracked probe (taken out after; tree clean), seed 2, Donnie,
ticks 47,288 to 47,530. START 1:24:40 AM, END 1:25:49 AM (the script's clock), exit 0, 1 passed, 68.03 s (forecast 66,
low 58, high 78). / free 1,921 MB after, memory 7,375 MB. Print: kit/notes/b7562/c.c3d3f898.s2.Donnie.txt (1,026, 780
and 780 lines). No bar MET, nothing named. "Drawn" is the reader's place; no picture.

### The print against the forecast

ONE FALL: 5, the height. The two lie at 340.4 749.0 9.4 (.20) and 345.7 743.0 10.4 (.21); I forecast 761.0 and 755.0. The
first and third numbers are as forecast. (On seed 1987 the lowest of the four lay at 755.0: 12.0 mm higher than here.)

HELD:
| forecast | print |
|---|---|
| 1. top up on 47,384 | "top up.0 since 47384", clip donnie.action.top-up-his-money.1 |
| 2. call variant 2, since 47,408 | "call.2 since 47408", clip donnie.action.call.3; idle from 47,500 |
| 3. stack.Donnie.20 and .21, call nth 0 and 1 of 2, first 47,384 | the same |
| 4. "hidden true" on 0 lines; stands 0; as-the-world 1 to 24; stands 25 to 47; rides 48 to 72; goes from 73; then landed; then as-the-world; "touch 47432 letGo 47456 alone false" | 0 lines; the same counts; landed from 88 (.20) and 85 (.21); as-the-world from 103 and 108 |
| 5. drawn 0.0 mm off the world on counts 0 to 47, one place each | 0.0 mm; one place each on all 48 counts |
| 6. the world leaves pile 0 on 74 and 77; at rest from 103 and 106, within 6; the stamp "first 47408 since 47408 known 47408 by call" from the line of 47,409 | 74 and 77; 103 and 108; the stamp from the line of 47,409 |
| 7. ride under 60 mm; after the let go 100 to 300 mm; hand_R on 47,409 over 30 mm | 38.4 and 38.8 mm on count 71; 140.2 and 209.1 mm on count 80; 51.3 mm (parts -38.8 -23.4 24.1) |
More that the print has: his wrist is 307.1 mm from the top one on 47,384; his hold is 6.9 and 8.8 mm from the drawn
stack at the touch; the last count drawn is over 1 mm off the world: 100 and 106. Two more stacks of an older move of his
are in the print (stack.Donnie.16, .17, "bet"). hand_R on 47,408: 50.4 mm; every step of the span is under 60 mm.

### B7562 6: who has typed in onmove.ts and handsteps.ts since 0743e0b4 (git log on the trees I hold; no start, no fetch)

Every commit's author is Brandon Church by rule, so git log names no builder; I tell by the branch and the commit's own
words. 107 refs here; 48 descend from 0743e0b4. None of the other builders' branches was fetched for this.
- src/scenes/table/handsteps.ts, commits after 0743e0b4, all on scratch branches:
  mine: fe5aba7b (+2 -2; on stamp0743 32281fc9, stampalone0743 741d931e, stampfirst 08915488); f4ea5788 (+10 -2; foldfloor0743,
  its -test 7bbb89c1); af45489e (+12 -4; foldfloorstamp); 993a2475 (+13 -0; payhold0743 and its -tool, and the slip
  payheld0743-x 032a64c6); 6416aa46 over it (+36 -2; came0885); 796aa9b7 (+16 -0; topuphold0743, and with it payheld0743
  9bb19190 and payc20743 c3d3f898); 943759bc (+14 -2; inhand0743 12660568).
  Sal's scene's: 65ae1d7d ("sal2 SCRATCH LAY anew", +3 -1), which lies under my flare91, keysa, keysask, keysplace, listorder.
  the men's builder's scratch branches men_builder-b7000-corner 8ccf9448, -b7025-seed2 8e8ca908, -b7042-rise 6f4e741c hold
  my 993a2475 and 6416aa46 for this file (+36 -2) and no other commit in either file.
- src/scenes/table/onmove.ts, commits after 0743e0b4: three, mine: 3a8ff009, a5830b37, f381d2d7 (+57 -4; B5949 (2), a card
  that waits for its man's action), on fanlate d0f5c5e3, fourth c911e947, seed21 8350a293, stampfirst 08915488,
  fanwords-old 4e56a7c8, fanwords-old2 f2d6ef89. None of my payment trials changes onmove.ts.
- WHICH OF MY BRANCHES HOLD CHANGES TO EITHER THAT ARE NOT ON THAT TOP (0743e0b4): all those named above; and
  payfrom0743 c1b279ea, a99544fb and standing0743-tool fac582d7 hold none. agent/blender-table 9b6eac12 does not descend
  from 0743e0b4 (their fork is c84e3f95): 0 commits of its own in either file since the fork; 0743e0b4 has 1 that it lacks.
- NOT READ: any branch I do not hold here (the men's builder's later papers, Sal's scene's, the hands').

NOT DONE: seed 3; C3; T1's line; the 14 test files; a test of record; a build; film.
Mended in the commit after f902097a (45.106, handsteps.ts, by a second read of git log): fe5aba7b is on stamp0743 32281fc9
alone; stampalone0743's commit in the file is 741d931e itself (+2 -2); stampfirst 08915488's is 3370f4c6 (+2 -2). All mine.

## 45.107 B7574 6: why the two lay 12.0 mm under my forecast, by file; and the forecast for the same print on the third play (seed 3), pushed before its start

Written at 2:24:25 AM MT (clock read by the command that wrote this line). / free 1903 MB, memory available 7347 MB (MEASURED).
Zero starts for this paper. Lines are of c3d3f898c1349a176f88651d7aa6dd4604c1ee09. No bar MET, nothing named.

### (a) The 12.0 mm, by file: NAMED

- THE LINE THAT GIVES A LAID STACK ITS HEIGHT: src/scenes/table/things.ts l.1191, in `layAt` (l.1163):
  `t.p[1] = Math.min(ROOM.ceiling - halfOf(t), ground.y + pileUnder(things.list, t) + halfOf(t));`
  It is called for the payment's stacks by the trial's loop, src/scenes/table/money.ts l.237 to l.240: the last of them first, each at
  `pileAt(seat, 0, k)`.
- ITS THREE TERMS for a stack on the felt:
  ground.y = TABLE.feltY (things.ts l.182) = seat.tableHeightM (layout.ts l.36) = 0.74 (config/showcase.json l.624): 740.0 mm.
  halfOf(t) = half of the kind's second size (things.ts l.155 to l.158); a stack is [0.134, 0.006, 0.063] (kinds.ts l.39): 3.0 mm.
  pileUnder (things.ts l.420, l.628 to l.670): the top of the highest flat thing that lies under its middle, over the ground; 0 on bare felt.
- WHAT MY FORECAST TOOK: the heights of seed 1987's print, 761.0 and 755.0 for the two lowest of four. That is pileUnder = 12.0 mm
  for the first one laid: two stacks of his lying on pile 0 under the payment. I took that number as if it were the pile's own.
- THE TERM THAT MAKES THE 12.0: pileUnder. On seed 2 it is 0.0 for the first one laid: 740.0 + 0.0 + 3.0 = 743.0, and the next
  740.0 + 6.0 + 3.0 = 749.0 (the print's two heights). On seed 1987: 740.0 + 12.0 + 3.0 = 755.0, then 761.0, 767.0, 773.0 (the print's four).
  12.0 = two stacks of 6.0 mm that lay on his pile 0 on seed 1987 and did not on seed 2.
- BY A SECOND ROAD, the prints' own lines of his older bet:
  seed 2 (kit/notes/b7562/c.c3d3f898.s2.Donnie.txt, line of 47,384): stack.Donnie.17 went "from 346.9 743.0 5.8" and stack.Donnie.16
  "from 389.2 743.0 67.3": the bottom stack of each of his two piles. And game.ts l.1204 tops him up only while he has fewer than
  the call's 2. So his piles were bare.
  seed 1987 (kit/notes/b7549/, line of 38,868): his older bet took "from 344.0 755.0 6.4" (the third up on pile 0) and "from 390.1
  749.0 72.0" (the second up on pile 1): two were left on pile 0 and one on pile 1, 3 in all, fewer than the call's 4.
- NOT READ: the things of his piles themselves on those ticks (my probe prints only stacks that carry a push stamp of his).

### (b) The forecast for seed 3 (the third play): the probe, the numbers, each part with the print that makes it fall

THE CASE (MEASURED before, kit/notes/b6759/n.0743e0b4.s3.Vince.txt, on 0743e0b4): Vince, tick 28,623: a top up and an ante of 1,
stack.Vince.20, made at -499.0 940.0 0.0; "top up.0 since 28624"; "ante.1 since 28648", clip vince.action.push-a-bet.2.
THE PROBE'S DIFF (commit 2d3ecf0188471a9c737122712a76f072a6fcd0f8, kit/notes/b7574/probe.diff.txt): ONE line added after l.36 of tests/zz_holdread.test.ts:
  TOPUP_TRIAL.Vince = { at: [-0.499, 0.94, 0], step: [0, 0, 0], letGo: { "top up.0": 0, "ante.1": 60 }, waitMost: 90 }
  -0.499, 0.94, 0: where his stack is made today (the print above). 60: the let go's step 15 of "vince.action.push-a-bet.2"
  (src/scenes/men/pushsteps.ts l.11, read only) times 4 ticks. No line under src. Donnie's line stays as it was.
THE START: ONE start of ONE process (count of processes: 1), on c3d3f898 with the one untracked probe:
  ZZ_SEED=3 ZZ_MAN=Vince ZZ_FROM=28527 ZZ_TO=28790 NO_COLOR=1 timeout 65 npx vitest run tests/zz_holdread.test.ts
  Seconds: forecast 43, low 37, high 52, bound 65 (25 percent over the high). From: 68.03 s to tick 47,530 and 53.47 to 55.08 s to
  38,980 with this probe (1.40 to 1.43 ms a tick), and 42 s and 44.21 s of older probes to 28,740 and 28,700 on this play.
  Alone, pgrep first; no retry. Floors read before it: / 1,640 MB, memory 5,000 MB.

Counts are from 28,623. Each part FALLS if the print says otherwise.
1. The top up: the stack's "first 28623"; his line "top up.0 since 28624" (one tick later than the stack, as on 0743e0b4).
2. His ante: "ante.1 since 28648", clip vince.action.push-a-bet.2.
3. The payment: ONE stack, stack.Vince.20, "ante nth 0 of 1".
4. Drawn: "hidden true" on 0 lines. Stands on counts 0 and 1 (two, where Donnie has one: his top up is written a tick later);
   as-the-world 2 to 25; the stamp "first 28648 since 28648 known 28648 by ante" from the line of 28,649 (count 26); stands 26 to 36;
   "touch 28660 letGo 28708 alone false"; rides 37 to 85; goes from 86; then landed; then as-the-world.
5. WHERE IT LIES on counts 0 to 36, by my reading in (a): -397.6 743.0 28.4, drawn 0.0 mm off the world.
   Height: 740.0 + 0.0 + 3.0: his pile bare, for the game tops him up only when he has fewer than the ante's 1 (game.ts l.1204).
   A second road for the height: on another scratch tree this stack lay at 743.0 on this play (kit/notes/b6759/b7041.c.s3.Vince.film.out.txt).
   First and third: pile 0's spot -395.0, 26.0 (layout.ts l.290) and the scatter of place 0, which is no seat's (money.ts l.78 to l.83):
   Donnie's 340.4, 9.4 less his spot 343.0, 7.0 (layout.ts l.304) = -2.6, 2.4. Each within 0.1.
   FALLS at any other height; then the term is pileUnder again and something lay on his pile 0.
6. The world: leaves pile 0 on count 87 (two after the let go, as Donnie's first); at rest from count 117, within 8.
7. Most apart in the ride: over 38.8 mm (Donnie's), under 250: his clip rides 48 ticks where Donnie's rides 24. After the let go
   100 to 300 mm. hand_R on the line of 28,649: over 20 mm where 0743e0b4 has 0.0 (I hold this 6 in 10). On 28,648: 54.2 mm as on
   0743e0b4, within 5.
The hold stays FOUND, NOT MENDED whatever this print says. NOT DONE: C3; T1's line; the 14 test files; a test of record; a build; film.

## 45.108 B7574 7: the ONE start on the third play (seed 3) against the forecast of 45.107 (3181b714): TWO FALLS

Written at 2:27:13 AM MT (clock read by the command that wrote this line). / free 1903 MB, memory available 7359 MB (MEASURED).
Mended, 45.107: "vince.action.push-a-bet.2" is src/scenes/men/pushsteps.ts l.12, not l.11. The number 60 stands.

THE START (MEASURED): pgrep 0; one read: / free 1,920 MB, memory 7,348 MB. ONE start of ONE process on c3d3f898 with the one
untracked probe (taken out after; tree clean): START 2:24:50 AM, END 2:25:34 AM (the script's clock), exit 0, 1 passed, 44.36 s
(forecast 43, low 37, high 52, bound 65). / free 1,920 MB after, memory 7,359 MB. Print: kit/notes/b7574/c.c3d3f898.s3.Vince.txt
(435, 168 and 168 lines); read by kit/notes/b7574/read.py.txt. No bar MET, nothing named. "Drawn" is the reader's place; no picture.

### The falls (counts from 28,623)

FALL 1, part 4: on counts 2 to 25 I forecast "as-the-world". The print: "goes" on counts 2 to 16 and "landed" on 17 to 25, with
"steps touch 9007199254740991 letGo 9007199254740991 alone true". The stack is drawn going alone to the middle and lying there
(-15.3 749.0 9.5) while the world keeps it on his pile; on count 26 it is drawn on his pile again ("stands").
FALL 2, part 5: "drawn 0.0 mm off the world on counts 0 to 36" holds on counts 0, 1 and 26 to 36 only. On 2 to 25 the drawn place
is up to 382.8 mm off the world (counts 17 to 25).
THE LINE, by file: src/scenes/table/handsteps.ts l.472 to l.473, `aloneSteps`: `known > move.first` gives a move that goes
alone; asked at src/scenes/table/onmove.ts l.44. His top up is written at 28,624, the stack's first is 28,623: later, so alone.
Donnie's top up is written on the stack's own first tick on both of his plays: not alone, "as-the-world". The line is on 0743e0b4
too (l.456 there; the two files differ from it by handsteps.ts +16 -0 only). I did not read it for the forecast: my miss.
NOT READ: what 0743e0b4 or 9bb19190 draw on these counts by this probe (on 0743e0b4 the world itself went to the middle then).

### HELD

| forecast | print |
|---|---|
| 1. stack's "first 28623"; "top up.0 since 28624" | the same; clip vince.action.top-up-his-money.1 |
| 2. "ante.1 since 28648", vince.action.push-a-bet.2 | the same; idle from 28,752 |
| 3. ONE stack, stack.Vince.20, "ante nth 0 of 1" | the same; no other stack in the print |
| 4. the rest: "hidden true" 0 lines; stands 0 and 1; the stamp "first 28648 since 28648 known 28648 by ante" from the line of 28,649; stands 26 to 36; "touch 28660 letGo 28708 alone false"; rides 37 to 85; goes from 86 | the same; landed from 100; as-the-world from 123 |
| 5. the world's place: -397.6 743.0 28.4 | -397.6 743.0 28.4 on all of counts 0 to 36 (and 37 to 86) |
| 6. leaves pile 0 on 87; at rest from 117, within 8 | 87; 123 (end -15.3 749.0 9.5) |
| 7. ride over 38.8 and under 250 mm; after the let go 100 to 300; hand_R on 28,649 over 20 mm; on 28,648 54.2 | 99.0 mm (count 85); 180.7 mm (count 95); 22.4 mm (parts 13.3 -1.5 18.0); 54.2 mm |
So the height by the reading of 45.107 (a) held: 743.0.

### More that the print has
- hand_R steps 72.7 mm on 28,652, 28,656 and 28,660 (counts 29, 33, 37; parts 61.5 -7.9 38.0 on the first). On 0743e0b4 the same
  ticks have 52.1, 53.7 and 52.5 mm (kit/notes/b6759/n.0743e0b4.s3.Vince.txt). The largest step of the span is 72.7 mm.
- His wrist is 289.0 mm from the stack on 28,623. His hold is 5.9 mm from the drawn stack at the touch and at the let go.
- The last count the drawn place is over 1 mm off the world: 121.

The hold stays FOUND, NOT MENDED. NOT DONE: C3; T1's line; the 14 test files; a test of record; a build; film.

## 45.109 B7585 6 and 7: the start NOT SPENT (the probe does not go onto 0743e0b4 as pushed); what 0743e0b4 draws, from a kept print; (i) to (iii) by file

Written at 2:43:16 AM MT (clock read by the command that wrote this line). / free 1903 MB, memory available 7353 MB (MEASURED).
Zero starts. No bar MET, nothing named. Lines are of c3d3f898 unless said.

### (a) B7585 6: NOT STARTED
The probe as pushed (kit/notes/b7574/zz_holdread.test.ts.txt at 2d3ecf01) writes TOPUP_TRIAL.Donnie at its l.36 and
TOPUP_TRIAL.Vince at l.37. src/scenes/table/money.ts on 0743e0b4 has no TOPUP_TRIAL (MEASURED: 0 lines by grep; the name
comes with scratch 796aa9b7). So l.36 would set a field on nothing and the test would stop there before its first print.
BY FILE, NOT RUN. By B7585 6 the start is not spent. What would go on: the same probe with l.36 and l.37 taken out
(two lines of the probe's file; not granted, not done).

MY SLIP in 45.108 and the mail of 2:27:59 AM: "NOT READ: what 0743e0b4 draws on these counts". A kept print of 0743e0b4 on
this play has it for counts 0 to 77: kit/notes/b6759/n.0743e0b4.s3.Vince.txt (ticks 28,600 to 28,700; exit 0, 44.21 s, at
6:05 AM on Dec 12 by its head; an older probe with the same lines ZZW, ZZD, ZZH). Read now with kit/notes/b7574/read.py.txt:
- "stands", "hidden true" on counts 0 and 1 (2 lines), drawn at the hold -499.0 940.0 0.0;
- "goes" on counts 2 to 21, steps "alone true" from count 2; "landed" on 22 to 31; "as-the-world" from 32;
- the world leaves the hold on count 2 and is at rest from count 32 at -15.3 749.0 9.5; the drawn place is most off the
  world 108.1 mm (count 8);
- the stamp stays "by top up" (cut 28,648 from the line of 28,649); hand_R steps 52.1, 53.7, 52.5, 52.5 mm on counts 29 to 41.
So on 0743e0b4 the stack goes alone to the middle ONCE, with the world, and stays; it does not come back. The going alone
is 0743e0b4's; the coming back to his pile on count 26 is the trial's (c3d3f898: the world held on his pile).
NOT READ: 0743e0b4 on counts 78 to 167; 9bb19190 on this play.

### (b) 7 (i): whose line writes Vince's top up one count after the stack's first
- The stack's first is the tick the game tells the top up: src/game/game.ts l.1208 (pay), taken by src/scenes/table/index.ts l.121.
- His action is written by his puppet: src/scenes/sal/puppet/respond.ts l.55 orders "top up"; src/scenes/sal/puppet/system.ts
  l.6: "His state changes only on a puppet step (clock.puppetStepHz)"; l.582, l.600: k = tickHz / puppetStepHz = 60 / 15 = 4
  (config/showcase.json l.640, l.642). The folder is src/scenes/sal/ (Sal's scene's; it steps all three men: CONTRACT.md l.18).
- So an action begins on a tick that is a multiple of 4. 28,623 = 4 x 7,155 + 3: his top up begins on 28,624. Donnie's two
  fall on 47,384 = 4 x 11,846 and 38,868 = 4 x 9,717: the stack's own tick. Every "since" of my three prints is a multiple of 4.
- The table's line that then writes "known": src/scenes/table/handsteps.ts l.433 (the stamp waits for him) and l.437
  (`mvKnown = tick`): 28,624, after the first 28,623; l.472 to l.473 then make it go alone.
- UNKNOWN: whether a call of Donnie's falls on a multiple of 4 by a rule or by chance on these two plays (I did not read
  which line times a man's move in the game).

### (c) 7 (ii): the smallest change I see, as words; nothing typed
ONE line, in src/scenes/table/onmove.ts at l.44 (the table's; mine): a thing the trial holds (its data has "heldSince") is not
asked for the steps of a move that goes alone; it is then drawn where the world has it, on his pile, as Donnie's is, until
the push's own stamp (handsteps.ts l.448 to l.456, which writes first and known as one tick: not alone).
It touches no other folder. It changes nothing on 0743e0b4 or a joined top: "heldSince" is written only by the trial.
Not chosen, not typed. What it leaves: the stack shows on his pile at once on count 0 with no hand at it (FOUND, NOT MENDED).

### (d) 7 (iii): the 72.7 mm steps of hand_R
- FROM: src/scenes/men/reach.ts l.1016 (`paced`) and l.1026 to l.1027 (the men's builder's file, read only): the wrist goes "as far
  along the straight way to it from where it was as the steps drawn are of the steps there are: the same length on every step".
  The way is from where the wrist was before the ante (28,647: -721.8 883.3 -43.1) to the wrist at the touch (28,660: -475.1
  852.3 111.2): 292.6 mm by the print; the touch is the clip's step 3 (pushsteps.ts l.12), so 4 steps: 73.1 mm each. The print:
  72.7 on 28,652, 28,656, 28,660; the first share is 54.2 on 28,648 (the clip alone, the stamp not yet the ante's) and 22.4 on
  28,649 (parts together 62.2 -8.0 40.3: 74.5 mm).
- On 0743e0b4 the stack is at the middle by then and its stamp is the top up's, cut: the hand goes by the clip, 52.1, 53.7, 52.5.
  On c3d3f898 the stack lies on his pile under the ante's stamp, 89.7 mm from where the clip alone has the hand at the touch
  (-528.3 858.1 39.2 on 0743e0b4): the reach takes the hand there.
- A BAR BOUNDS IT: tests/men.wrists60.test.ts l.113 to l.115 (a test of record of the men's): neither wrist of Vince or Donnie
  goes over 60 mm from one tick to the next on the nights of seeds 2, 1987 and 3; BAR_MM = WRIST_PACE_M x 1000 (l.45),
  WRIST_PACE_M = 0.06 (src/scenes/men/drawn.ts l.32). 72.7 mm is over it, on three ticks of seed 3.
- That test was NOT RUN by me. With TOPUP_TRIAL empty in src (as c3d3f898 has it) the test's nights hold no stack: by file it
  would not see these steps. With numbers for Vince in src it would: 72.7 mm on 28,652, 28,656, 28,660 by this print. No bar is called.

NOT DONE: the start of B7585 6; C3; T1's line; the 14 test files; a test of record; a build; film. The hold stays FOUND, NOT MENDED.
Mended in the commit after c8b4f7f7 (45.109): (b) the stamp's lines are handsteps.ts l.432 (the wait) and l.436 (`mvKnown = tick`),
not l.433 and l.437. (d) last point: "by file it would not see these steps" is taken back: what tests/men.wrists60 reads on
c3d3f898 with TOPUP_TRIAL empty is NOT READ by me (the hold needs the numbers; the laying on his pile, money.ts l.237 to l.240, does not).

## 45.110 B7590 7 (i) to (iii): by file, zero starts

Written at 2:55:26 AM MT (clock read by the command that wrote this line). / free 1902 MB, memory available 7346 MB (MEASURED).
Zero starts, zero processes. No bar MET, nothing named. Lines are of c3d3f898 unless said.

### (i) My kept prints of 0743e0b4 on counts 78 to 167 of this play (ticks 28,701 to 28,790): NOTHING
Searched: every kit/notes/*/*.txt whose head names commit 0743e0b4 and seed 3, and every one whose command names seed 3.
On 0743e0b4 itself, this play:
- kit/notes/b6759/n.0743e0b4.s3.Vince.txt: ticks 28,600 to 28,700 (counts -23 to 77). The one print with drawn lines.
- kit/notes/b6759/b6977.padrow.n.s3.Vince.out.txt: rows of that same print, ticks 28,600 to 28,647.
- kit/notes/b6759/b6996.y.0743e0b4.s3.s1987.txt: a read of turns, ticks 28,596 to 28,647.
The other prints of this play are of other trees (37c5b713, 058b0574, dbe7ea21: each differs from 0743e0b4 under src, 4 or 5
files; 8e8ca908, 6f4e741c, f7018a58: scratch; c3d3f898). None is read as 0743e0b4.
What n.0743e0b4 has at its end (count 77): the stack at rest at the middle since count 32, "as-the-world", stamp "by top up" cut.

### (ii) Is src/main.ts read on this play's way? NOT by my probe's way
- I hold both trees. `git diff --stat 0743e0b4 07307998`: src/main.ts, 2 lines added, nothing else (MEASURED now).
- The two lines (main.ts l.295, l.296 on 07307998): a comment and `if (mode === "live") await new Promise<void>((r) => setTimeout(r, 0));`
  in `start`, before the pictures and the files are fetched.
- No file under src or tests imports src/main.ts (grep on 07307998: index.html l.84 loads it; tests/main.cameras.test.ts l.33 reads
  it as text; tests/page.test.ts and tests/tools.page.test.ts serve it). My probe imports src/capture/worldtake and the men's and
  the table's files: main.ts is not on its way. So by file my prints of 0743e0b4 are 07307998's prints on this play.
- On the page: the line waits one turn of the browser before the fetches, in mode "live" only; it names no tick, no seed and no
  thing. Whether it moves what the page draws on a tick is UNKNOWN to me (no page run; not asked).

### (iii) With the one line of 45.109 (c) on the trial
THE LINE, as words (not typed): src/scenes/table/onmove.ts l.44: a thing whose data has a number "heldSince" is not asked for
`aloneSteps`.
WHERE THE STACK IS DRAWN ON COUNTS 2 TO 31, by file: on his pile, -397.6 743.0 28.4, 0.0 mm off the world.
- Counts 2 to 25: "heldSince" is on the stack (money.ts l.138, from the payment's tick until the push is seen, l.166 to l.169).
  `stepsOnMove` gives null; `onMoveOf` (onmove.ts l.163, l.164) gives null: drawn where the world has it, and the world has it
  on his pile (the print of 45.108: one place on counts 0 to 86).
- Counts 26 to 31: the ante's stamp; "stands" at the same place (as the print of 45.108 has it).
- ONE THING I CANNOT RULE OUT BY FILE: onmove.ts l.103: with no steps, a tick NAMED by the men's namer later than the move's first
  still makes it go alone. The namer (src/scenes/men/reach.ts l.1100 to l.1119, read only) answers only when his slice holds late
  steps for the action the stamp names; for his top up: NOT READ to the end. I hold 8 in 10 that it names none.
THE WRIST'S LARGEST STEP: STAYS 72.7 mm, over the 60, by file. The line changes the drawing alone: `stepsOnMove` is read
nowhere under src but onmove.ts (grep), and the men's reach imports the table's handsteps.ts and layout.ts only (reach.ts l.47,
l.48). The reach takes its stacks by their stamps (reach.ts l.724), which the line does not touch. So the line does not mend the wrist.
- Read beside it, not to the end, cause UNKNOWN: reach.ts l.700 stretches a way over more steps so that none is over
  `stepMostM`; l.724 takes a stack for his action on `mvSince === actionSince`, or on the action's first tick with no since. On
  the ante's first tick 28,648 the stack still carries the top up's stamp; the trial writes the ante's on 28,649 (money.ts l.166).

THE ONE START THAT WOULD READ IT (not granted; ruled on this paper):
- A scratch commit over c3d3f898 with that ONE line of src/scenes/table/onmove.ts, on a branch of its own, pushed first with its diff.
- ONE process (count of processes: 1): the probe as pushed at 2d3ecf01, unchanged:
  ZZ_SEED=3 ZZ_MAN=Vince ZZ_FROM=28527 ZZ_TO=28790 NO_COLOR=1 timeout 65 npx vitest run tests/zz_holdread.test.ts
- Seconds: forecast 44, low 37, high 52, bound 65 (from 44.36 s of the same command on c3d3f898). Floors: / 1,640 MB, memory 5,000 MB.
- tsc is not in it (a second process, 4.52 s on c3d3f898, if wanted).
FORECAST, against kit/notes/b7574/c.c3d3f898.s3.Vince.txt, each part with what makes it fall:
 1. The 435 ZZW lines (the world, his action, hand_R) the same, line for line. FALLS at one line that differs.
 2. ZZD on counts 2 to 25: "as-the-world", -397.6 743.0 28.4, off-world 0.0. FALLS at "goes" or "landed" there (then l.103 and the namer).
 3. ZZD differs from that print on counts 2 to 26 only (25 lines: 2 to 25, and the step on 26); the other 143 the same.
 4. ZZH on counts 2 to 25: "steps none" (24 lines differ); the other 144 the same.
 5. "hidden true" and "alone true" on 0 lines.
 6. hand_R: 72.7 mm on 28,652, 28,656, 28,660; 22.4 on 28,649; the largest step 72.7. FALLS at any other number.
 7. Drawn most off the world: 0.0 on counts 0 to 36; 99.0 in the ride (count 85); 180.7 after the let go (count 95).

NOT DONE: any start; C3; T1's line; the one line above; the 14 test files; a test of record; a build; film. The hold stays FOUND, NOT MENDED.

Mended once after the push of 11fa434e (two line numbers I had not checked by grep): onmove.ts l.163, l.164 where I wrote l.165, l.166; onmove.ts l.103 where I wrote l.83 (twice). Nothing else changed.

## 45.111 The one thing 45.110 (iii) did not rule out, read to its end by file: RULED OUT

Written at 2:57:33 AM MT (clock read by the command that wrote this line). Zero starts, zero processes. Lines are of c3d3f898. Read only.
- src/scenes/men/reach.ts l.58: PUSH_KINDS is "ante", "bet", "call", "raise". A top up is not in it.
- reach.ts l.1101 (the namer's first line): a move whose kind is not in PUSH_KINDS is answered null.
- handsteps.ts l.483: the move's kind is the stamp's `mvKind`. On counts 2 to 25 the stack carries the top up's stamp (the print
  of 45.108: the ante's stamp is written on line 28,649, count 26).
- onmove.ts l.85: with null answered, `withNamedTouch` gives back what it was given, which with the one line is null. l.103 is not reached.
So by file the men's namer names no tick on counts 2 to 25, and part 2 of the forecast of 45.110 no longer rests on a guess of mine.
Read beside it, cause still UNKNOWN: reach.ts l.718 takes for the wrist's way only stacks whose stamp's kind is in PUSH_KINDS.
NOT DONE: as 45.110. The hold stays FOUND, NOT MENDED. No bar MET.

## 45.112 B7597 3: the scratch commit and the forecast, pushed before the start

Written at 3:02:36 AM MT (clock read by the command that wrote this line).
- Scratch commit d8ea58d1954d18f86c5b3f5d714d0c3cc4a5cd51 on agent/blender-table-trial-payc30743, over c3d3f898: one line of
  src/scenes/table/onmove.ts (l.44), 1 added, 1 taken out:
  -  const alone = hasGiver(move.seat) ? aloneSteps(move, Number(t.data.mvKnown)) : null;
  +  const alone = hasGiver(move.seat) && typeof t.data.heldSince !== "number" ? aloneSteps(move, Number(t.data.mvKnown)) : null;
  Scratch: not named, not offered, not laid. tsc not run on it (not in the grant: one process).
- THE FORECAST: 45.110 holds all seven parts as they are forecast, against kit/notes/b7574/c.c3d3f898.s3.Vince.txt; nothing is
  added or changed here but that part 2 no longer rests on my 8 in 10 (45.111).
- ONE start, ONE process (count of processes: 1), alone on my machine: the probe as pushed at 2d3ecf01, unchanged (cmp: the same),
  ZZ_SEED=3 ZZ_MAN=Vince ZZ_FROM=28527 ZZ_TO=28790 NO_COLOR=1 timeout 65 npx vitest run tests/zz_holdread.test.ts
  Script: kit/notes/b7597/run.sh.txt. Seconds: forecast 44, low 37, high 52, bound 65. Floors read before the start: / 1,640 MB,
  memory 5,000 MB; under either, no start. No retry, no second start.

## 45.113 B7597 3 and 5: the print on d8ea58d1 against the forecast; one ground of mine taken back; the next read for the wrist

Written at 3:05:47 AM MT (clock read by the command that wrote this line). / free 1901 MB, memory available 7362 MB (MEASURED).
THE START (MEASURED): commit d8ea58d1954d18f86c5b3f5d714d0c3cc4a5cd51, 1 change (the probe, untracked, the same as pushed at 2d3ecf01).
Floors read once before it: / 1,918 MB, memory 7,363 MB. ONE process, alone. START 3:02:46 AM, END 3:03:30 AM, exit 0,
43.90 s (forecast 44, low 37, high 52, bound 65). 1 test passed of 1. No retry, no second start. The probe taken out after; tree clean.
Print: kit/notes/b7597/c.d8ea58d1.s3.Vince.txt, against kit/notes/b7574/c.c3d3f898.s3.Vince.txt. Counts from tick 28,623.
A read on scratch: no bar MET, nothing named.

| part | forecast | print | held or fallen |
| 1 | 435 ZZW lines the same; falls at one that differs | 433 the same, 2 differ: "ZZW SEATED after 1.2 s" (was 1.4) and "ZZW END tick 28790 after 40.0 s" (was 40.3) | FALLEN BY ITS LETTER. The 2 lines are the probe's own seconds; the 433 lines of the world, his action and hand_R are the same. MY SLIP in the forecast: I counted the two lines of seconds among the 435. |
| 2 | drawn on counts 2 to 25 "as-the-world", -397.6 743.0 28.4, 0.0 off | 24 of 24 lines so (ZZD 28625 to 28648) | HELD |
| 3 | drawn lines differ on counts 2 to 26 only, 25 of 168 | 25 differ: 28,625 to 28,649; 143 the same | HELD |
| 4 | steps "none" on counts 2 to 25, 24 of 168 differ | 24 differ: 28,625 to 28,648, each "part as-the-world steps none" | HELD |
| 5 | "hidden true", "alone true": 0 lines | 0 and 0 | HELD |
| 6 | hand_R 72.7 on 28,652, 28,656, 28,660; 22.4 on 28,649; largest 72.7 | the same (54.2 on 28,648; 22.4 on 28,649; 72.7 on counts 29, 33, 37; largest 72.7) | HELD. Over the 60: the wrist stays FOUND, NOT MENDED. |
| 7 | most off the world 0.0 on counts 0 to 36; 99.0 in the ride; 180.7 after the let go | 0.0 on 37 of 37 lines; 99.0 at count 85; 180.7 at count 95 | HELD |
Beside the parts: stands on counts 0, 1; as-the-world 2 to 25; stands 26 to 36; rides 37 to 85; goes 86; landed 100; as-the-world
123. The stack is not drawn going alone to the middle and back on this print. The stack still shows on his pile from count 0 with
no hand at it (wrist to its top 289.0 mm on count 0): that part of the hold is as it was.

### ONE GROUND OF 45.111 TAKEN BACK (my misread; found on this print)
45.111 said: "on counts 2 to 25 the stack carries the top up's stamp", so its kind is not a push kind and reach.ts l.1101 answers null.
WRONG. The print's line 28,625: "stack.Vince.20 ante nth 0 of 1 first 28623 since 28624 known 28624 by top up". The stamp's KIND
is "ante" on every line; what is the top up's is its ACTION and its since (28,624). "ante" is in PUSH_KINDS (reach.ts l.58).
So by file:
- reach.ts l.1101 does NOT answer null for it by kind. The namer goes on and answers null at l.1115 where it holds no late steps
  for the action that began on 28,624. By the print it named none (part 2: 24 of 24). By file alone that was NOT ruled out; my
  8 in 10 of 45.110 was the honest state, and "RULED OUT by file" in 45.111 and in my mail of 2:57:39 AM is taken back.
- reach.ts l.718 does NOT shut this stack out of the wrist's way by kind. l.724 does, on one tick: on 28,648 (the ante's first
  tick) the stamp's since is 28,624, a number, not 28,648, so the stack is not this action's; from 28,649 (since 28,648) it is.
  "The wrist's way takes no top up's stack" (B7597 2, 5, from my line) does not stand as I wrote it.

### 5: the next ONE read for the wrist's cause, by file (not granted; cause UNKNOWN until read)
What the files say (reach.ts, read only):
- l.1065, l.1066: the giver's touch is the action's since + (the clip's touch step + late) x 4 ticks. The print: touch 28,660 =
  28,648 + 12, and the clip's touch step is 3 (pushsteps.ts l.12). So late was 0.
- l.689 to l.700 (and the words at l.37): late is reckoned from the way "from the wrist of the home pose to the wrist at the first
  touch" and 35 mm more, at 60 mm a step. Late 0 says that way was 205 mm or less.
- The print: the ante cut the top up after 24 ticks; on 28,647 the wrist was at -721.8 883.3 -43.1 and went 292.6 mm to where it
  was at the touch. 292.6 + 35 at 60 a step is 6 steps; it had 3 clip steps and the two ticks 28,648, 28,649.
WHAT I HOLD, 7 in 10, NOT READ: the way is measured from the home pose, and on this play the hand does not begin the ante at home
(the top up was cut under it), so the steps are too few for the way it has. UNKNOWN: where the home wrist is; I have not printed it.
THE ONE READ: the same command on the same commit (d8ea58d1 or c3d3f898; the wrist's lines are the same on both), ONE process,
with the probe printing three things more, once: the reach's `homeWrist` for Vince (reach.ts l.1187), `lateOf` of his clip
push-a-bet.2 with the stamp's top (its late and its wayM, l.1122), and the wrist on 28,647. Forecast 44 s, low 37, high 52, bound 65.
- HOLDS if late is 0, wayM is 205 mm or less, and the wrist on 28,647 lies 80 mm or more from the home wrist.
- FALLS if the wrist on 28,647 is within 20 mm of the home wrist (then the cause is not the start's place), or late is not 0.
The probe would be changed (three prints more); that is a new probe and is said as such. It touches no line under src.

NOT DONE: any second start; C3; T1's line; the 14 test files; a test of record; a build; film; tsc on d8ea58d1.
The hold stays FOUND, NOT MENDED. The wrist's 72.7 mm over the 60 stays FOUND, NOT MENDED, cause UNKNOWN. No bar MET.

Mended once after the push of cdbb9238: reach.ts l.1122 (lateOf) where I wrote l.1128. Nothing else changed.

## 45.114 B7604 5: the forecast of the read of the wrist's cause, pushed before the start

Written at 3:12:35 AM MT (clock read by the command that wrote this line). / free 1900 MB, memory available 7354 MB (MEASURED; read again by the script before the start).
- Commit: d8ea58d1954d18f86c5b3f5d714d0c3cc4a5cd51 (scratch), unchanged; no line under src.
- A NEW PROBE (kit/notes/b7604/zz_holdread.test.ts.txt; its diff to the probe of 2d3ecf01: kit/notes/b7604/probe.diff.txt, 13
  lines added, 0 taken out). It prints nothing more in the span; after the last tick it prints three lines "ZZR":
  the reach's homeWrist; lateOf of vince.action.push-a-bet.2 with the top of the stack's stamp when its action is "ante"
  (late, wayM, first, tail); the wrist (hand_R, the bone the reach calls its hand: reach.ts l.378, l.471) on 28,647 and its
  distance to homeWrist.
- ONE start, ONE process (count of processes: 1), alone, no retry: the same command,
  ZZ_SEED=3 ZZ_MAN=Vince ZZ_FROM=28527 ZZ_TO=28790 NO_COLOR=1 timeout 65 npx vitest run tests/zz_holdread.test.ts
  Script: kit/notes/b7604/run.sh.txt. Forecast 44 s, low 37, high 52, bound 65 (then it is stopped by its timeout).
  Floors: / 1,640 MB, memory 5,000 MB; under either, no start.
THE FORECAST, against kit/notes/b7597/c.d8ea58d1.s3.Vince.txt:
 LINES THAT CARRY SECONDS (not forecast the same): "ZZW SEATED after N s", "ZZW END tick 28790 after N s", and vitest's own
 lines (the two with ms, "Start at", "Duration") and my script's lines (commit, exit). 
 A. The other 433 ZZW lines, the 168 ZZD lines and the 168 ZZH lines the same, line for line. FALLS at one that differs.
 B. Three ZZR lines, no "none", no "no track", no "not seen". FALLS at fewer or at one of those words.
 C. lateOf: late 0. FALLS if not 0.
 D. lateOf: wayM 205.0 mm or less. FALLS if over.
 E. The wrist on 28,647 is -721.8 883.3 -43.1 (as the print has it) and lies 80.0 mm or more from homeWrist: HOLDS.
    FALLS if within 20.0 mm. Between 20.0 and 80.0: neither held nor fallen, said as such.
 With C, D and E held, my 7 in 10 of 45.113 (the way is measured from home and the hand does not begin this ante at home) is READ
 as far as these three numbers go; it is a read of a cause, not a mend.

## 45.115 B7604 5: the read of the wrist's cause on d8ea58d1, against the forecast of 45.114

Written at 3:14:18 AM MT (clock read by the command that wrote this line). / free 1900 MB, memory available 7359 MB (MEASURED).
THE START (MEASURED): commit d8ea58d1954d18f86c5b3f5d714d0c3cc4a5cd51, 1 change (the new probe, untracked, as pushed at 1d998ad3's
parent). Floors read once before it: / 1,917 MB, memory 7,361 MB. ONE process, alone. START 3:12:44 AM, END 3:13:27 AM, exit 0,
42.93 s (forecast 44, low 37, high 52, bound 65). 1 test passed of 1. No retry. The probe taken out after; tree clean.
Print: kit/notes/b7604/c.d8ea58d1.s3.Vince.home.txt, against kit/notes/b7597/c.d8ea58d1.s3.Vince.txt.
A read of a cause on scratch: not a mend, no bar MET, nothing named.

The three lines:
  ZZR homeWrist -634.4 810.0 188.7
  ZZR lateOf vince.action.push-a-bet.2 top -397.6 743.0 28.4 | late 0 wayM 182.1 first 3 tail 2
  ZZR wrist 28647 -721.8 883.3 -43.1 | to homeWrist 258.3

| part | forecast | print | held or fallen |
| A | 433 ZZW, 168 ZZD, 168 ZZH lines the same; the two lines of seconds not forecast | 433, 168 and 168 the same; the two lines of seconds read 0.7 s and 39.1 s (were 1.2 and 40.0) | HELD |
| B | three ZZR lines, none of the three empty words | 3 lines, 0 such words | HELD |
| C | late 0 | late 0 | HELD |
| D | wayM 205.0 mm or less | 182.1 mm | HELD |
| E | wrist on 28,647 at -721.8 883.3 -43.1, 80.0 mm or more from homeWrist | that place; 258.3 mm from homeWrist | HELD |

Each number by a second road (my own sum from the printed places, not the probe's):
- wrist on 28,647 to homeWrist: 87.4, 73.3, 231.8 apart by its parts: 258.3 mm. The same.
- homeWrist to the wrist at the touch (ZZW 28660: -475.1 852.3 111.2): 182.1 mm. The same as wayM: so wayM is the way from home
  to the wrist at the first touch, as reach.ts l.699 says.
- wrist on 28,647 to the wrist at the touch: 292.6 mm (the same as 45.108).
- By reach.ts l.700: (182.1 + 35) / 60 is 3.62, so 4 steps, less the clip's 3 + 1: late 0. With 292.6 for 182.1 the same line
  would give 6 less 4: late 2. That second sum is mine; no line under src says it.

WHAT THE READ SAYS: on this play the way the reach reckons its steps by is 182.1 mm, from the home pose; the hand began the
ante 258.3 mm from home (the top up was cut under it) with 292.6 mm to go to the touch; it had the steps of 182.1 mm.
My 7 in 10 of 45.113 is READ as far as these three numbers go.
WHAT IT DOES NOT SAY: that a later touch would bring every step under the 60 (not run); what the same does on other plays or
seeds, or for Donnie (not read); what it does on 0743e0b4 with no trial (there the steps of this ante are 52.1 to 53.7, kept print).
WHERE THE LINES ARE: reach.ts l.689 to l.700 and l.1065, l.1066: src/scenes/men, not mine to change (B7585 6). I name no mend and
type no line. What follows is the lead's to rule.

NOT DONE: a second start; C3; T1's line; the 14 test files; a test of record; a build; film; tsc on d8ea58d1.
The hold stays FOUND, NOT MENDED. The wrist's 72.7 mm over the 60 stays FOUND, NOT MENDED. No bar MET.

## 45.116 B7609 4: the reads named before they are made

Written at 3:44:15 AM MT (clock read by the command that wrote this line). Zero starts, zero processes.
READS NAMED (by file only: git show, git grep, git diff on commits I hold; no start, no fetch of his branch, nothing typed):
- src/scenes/table/onmove.ts: landingOf, underYet (if my tree has it), stepsOnMove, moveOf's caller, placeOnMove's caller, lowerEndOf,
  drawnOnMove, onMoveOf, notOutYet; on 0743e0b4, 07307998, c3d3f898 and d8ea58d1.
- src/scenes/table/handsteps.ts: moveOf, stampMen, waitingForHisAction. src/scenes/table/things.ts: pileUnder, layAt, pathAt, pathEnd.
- src/scenes/table/money.ts: pileAt, bringStacks, stepHeldStacks, pushToPot, and where a top up's stack is made.
- my kept prints under kit/notes/ of the plays named (seed 3; the ticks 62,126 and 62,138 if I hold any).
- One read more, named at 3:45:12 AM MT before it is made: `underYet` is on none of 0743e0b4, 07307998, c3d3f898 in my tree (git grep under src: 0 lines each). origin main reads 9900d199 by ls-remote, a commit I do not hold. I fetch that ONE hash of main (a read; writes nothing) to see whether main holds the lines. His branch is not fetched.

## 45.117 B7609 5 (i) to (iii): by file on my own tree, zero starts, nothing typed

Written at 3:49:07 AM MT (clock read by the command that wrote this line). / free 1898 MB, memory available 7360 MB (MEASURED).
Reads as named in 45.116 (0bb05a63, 9468a426). Zero starts, zero processes. No bar MET, nothing named.

### GUARD, FIRST: the lines of B7609 3 are NOT in any tree I hold
- `underYet`: 0 lines under src on 0743e0b4, 07307998, c3d3f898, d8ea58d1 and on main's 9900d199 (git grep). `lowerEndOf`: 0 lines.
- src/scenes/table/onmove.ts over all 110 refs of my clone: 6 files (blobs 208fdb3b 112 lines, 39f12634 177, 5b23d06a 201,
  b772e872 238, cbdfe46e 185, edc053fa 185); none has either word. On 0743e0b4, 07307998 and c3d3f898 it is cbdfe46e, 185
  lines; on d8ea58d1 edc053fa, 185 lines. His l.239 to l.242 lie past the end of mine.
- handsteps.ts: his `moveOf` l.481 with `to` l.495; mine l.460 and l.474 on 0743e0b4, l.476 and l.490 on c3d3f898. Not the same file.
- things.ts l.416 to l.418 (the pile's highest top, not a sum): the same lines in mine.
- main's 9900d199 is not over 0743e0b4 or 07307998 (neither is its ancestor); it does not hold the lines.
So his onmove.ts and handsteps.ts on 5a950737 carry lines that are in no tree of record I hold. Who typed them and on what base:
UNKNOWN to me (his branch not fetched). "onmove.ts is yours" stands for the file; those lines are not mine and not in the record.
I hold no print of ticks 62,126 or 62,138 and no paper of "9 steps down of 6.000 mm".

### WHERE HIS POINTS SIT IN MINE (c3d3f898; the same lines on 0743e0b4 but for handsteps.ts)
| his | mine | what mine says |
| onmove.ts l.68, l.69 landingOf = end of pathAt + underYet | onmove.ts l.31 | the end of pathAt while the world moves it, else where it lies. NOTHING is added. |
| underYet l.40 to l.58, its sum at l.55 | none | not there |
| l.79, l.154: landingOf given to moveOf as its to | onmove.ts l.40, l.82 | the same, asked anew at each call (each draw) |
| handsteps.ts l.481, l.495 | handsteps.ts l.476, l.490 | moveOf carries `to` as given |
| l.239 to l.242 placeOnMove while the world's way is not done | onmove.ts l.168, l.170 | the same |
| lowerEndOf l.100 | none | not there |
| things.ts l.416 to l.418 | the same | the highest top, not a sum |

### (i) Is his reading right?
- OF HIS OWN LINES: UNKNOWN. I cannot read l.40 to l.69 of his file; they are in no tree I hold.
- BY MY TREE, what holds without those lines: the end of a way is read off the pile as it lies at the tick asked (cards.ts l.207:
  `Math.min(pileAt(list, t, to[0], to[1]), 1)`), and a stack still in the air holds up nothing (things.ts l.652:
  `g.data?.path && !standsYet(g)` is passed over). So on my tree a sooner stack still on its way is NOT under a later one's end
  until it lands; when it lands the later one's end rises by what the highest top rises by. The end can step UP on the way; a step
  DOWN of one thickness (6.0 mm, kinds.ts l.39) is not made by any sum on my tree, for there is none.
- His logic as worded holds together: a sum of one thickness for each sooner stack whose foot holds the place is more than the
  highest top's rise wherever two sooner stacks hold the place side by side or one lands beside the highest; when such a one
  lands, the sum falls by 6.0 and the highest top does not rise: a step down of 6.0. That is my reasoning from his words, NOT A READ.
- So: if his 9 rows were printed on a tree WITH underYet, they are of that tree, not of 0743e0b4 or 07307998. Which tree his
  rows are of: UNKNOWN to me.

### (ii) Is his change sound, what would it break, is there a smaller one? (from his words alone; his lines NOT READ)
SOUND IN ITS RULE: laying the sooner stacks in the order of their ends by the pile's own rule gives what the world itself will
do at each landing (things.ts l.1191: ground + pileUnder + half), so the forecast end and the laid end agree, where:
WHAT IT WOULD BREAK OR MISS, each by a line of mine:
 1. Things that are not "sooner stacks of this place": another man's stack, a card or the player's thing that lands there
    between is not in the forecast (things.ts l.652 counts any flat thing that lies).
 2. A stack that does not land as its way says: one the trial holds (money.ts l.138 heldSince; its let go waits on his action),
    one the player takes (heldBy), one Sal has touched (standsYet).
 3. Ties: two ends on one tick at one height; the pile takes the earlier of the list as the lower (things.ts l.663 to l.666).
    The forecast must take the same order.
 4. The foot is turned: footprintHolds reads the thing's yaw; the forecast must use the yaw it lands with (toYaw), not the one it flies with.
 5. The drawing must write nothing (onmove.ts l.78). The pile's rule writes module state (things.ts l.440 `pileThing`, and
    PILE_TALLY's counts, which a row of record reads: B3211 (3)). Called from a draw it would move those counts. A red there: possible, NOT MEASURED.
 6. Cost: one lay of every sooner stack for every stack on a way on every draw. NOT MEASURED. No new WeakMap (the count stays 4).
 7. move.to moves, so with it: the landing tick and arriveBy (onmove.ts l.98, l.167), the turn's share, the hand's hold at the
    let go. The men's reach reads the stamps (mvT, mvF), not move.to: by file not moved.
A SMALLER ONE:
 a. On MY tree there is nothing to change: no underYet. The record's rule (l.31) has no step down from a sum; it has steps UP of
    one thickness on the way when a sooner stack lands. Whether those steps up are what underYet was typed against: UNKNOWN.
 b. In his words, smaller than a full lay: count a sooner stack only if its own END's foot holds this place's middle AND no
    other counted one's end holds ITS middle beside it; that is still not the pile's rule, and I do not hold it sound. I name none.

### (iii) Where the stack that shows on his pile from count 0 with no hand at it is made (trial trees c3d3f898, d8ea58d1)
- MADE: money.ts l.237 to l.241 (the trial of B7500 (5) in pushToPot): a stack of the payment that is not out yet is laid on his
  first pile, `layAt` at l.240, on the tick the payment is taken (28,623, count 0), before its way starts.
- SHOWN, because: layAt leaves it `where` "table" and `path` false (things.ts l.1184, l.1187; the words at money.ts l.232 say so).
  The stamp marks `mvFromHand` only on a stack `where` "man" (handsteps.ts l.360). So mvFromHand is not set, its kind is "ante",
  `notOutYet` (onmove.ts l.157) is false, and `hidden` is false at onmove.ts l.162 and l.184.
- THE PRINTS: d8ea58d1, ZZD 28623: "drawn stands hidden false | dp -397.6 743.0 28.4 | wrist 289.0". On 0743e0b4 (no trial),
  ZZD 28623: "drawn stands hidden true | dp -499.0 940.0 0.0": there it is not shown on count 0.
- The words at money.ts l.235, l.236 ("stays his hand's (where man), so the stamp marks it mvFromHand as before") do not agree
  with what l.240 does. Which was meant: UNKNOWN; I change nothing.

NOT DONE: any start; any line; his branch not fetched; C3; T1's line; the 14 test files; a test of record; a build; film.
The hold stays FOUND, NOT MENDED. The wrist's 72.7 mm over the 60 stays FOUND, NOT MENDED. No bar MET.

## 45.118 B7616 (7): the reads, named before they are made (3:55:20 AM MT, Dec 13)
Zero starts; processes 0. Reads only, nothing typed under src, config or tests.
- (i) the prints I hold of d8ea58d1: kit/notes/b7604/c.d8ea58d1.s3.Vince.home.txt (ZZR, ZZH, ZZD, ZZW lines on ticks 28,640 to 28,664)
  and kit/notes/b7597/c.d8ea58d1.s3.Vince.txt (the same ticks); the probe kit/notes/b7604/zz_holdread.test.ts.txt (what each ZZR field is);
  by file on d8ea58d1, read only: src/scenes/men/reach.ts l.689 to l.730, l.1050 to l.1125, l.1187 (first, late, the step);
  src/scenes/table/handsteps.ts l.179 (namedTouchOf), l.476 (moveOf).
- (ii) by file on c3d3f898 and d8ea58d1: src/scenes/table/money.ts l.130 to l.170 and l.216 to l.252; things.ts l.1163 to l.1195;
  handsteps.ts l.355 to l.365; git log and git show of the commits that typed money.ts l.235 to l.241 on my scratch trees
  (which commit, its message); my own paper kit/notes/table-payhold.b6759.md, the parts that speak of B7500 (5) and of the trial.

## 45.119 B7616 (7): the two answers on paper, zero starts (reads named first at 7940c33f)

Written at 3:57:57 AM MT (clock read by the command that wrote this line). / free 1898 MB, memory available 7363 MB (MEASURED).
Processes 0. Nothing typed under src, config or tests. Nothing named, offered or laid. No bar MET.

### (i) first, late and the step he came in at on the push of tick 28,647 (prints of d8ea58d1, seed 3, Vince)
Both kept prints (kit/notes/b7597/c.d8ea58d1.s3.Vince.txt, kit/notes/b7604/c.d8ea58d1.s3.Vince.home.txt) give the same hand lines.
- first: 3. Print: "ZZR lateOf vince.action.push-a-bet.2 ... | late 0 wayM 182.1 first 3 tail 2". By file it is the clip's own
  step of the first touch (reach.ts l.1122 to l.1124: track.pairs[0][0]); the way in has first + 1 = 4 steps (l.687).
- late: 0. The same print line. Second road, my sum by reach.ts l.700 with the table's 0.06 (handsteps.ts l.93) and startM 0.035
  (reach.ts l.98): ceil((182.1 + 35) / 60) - 4 = 4 - 4 = 0. The touch: 28,648 + 3 x 4 = 28,660, as the print has it.
- the step he came in at: 0. Print: "ZZW 28648 Vince ante.1 since 28648 cut | drawn vince.action.push-a-bet.2 step 0"; on 28,647
  the drawn clip is vince.action.top-up-his-money.1 step 5. Step 0 is drawn on 28,648 to 28,651, step 1 on 28,652, step 2 on
  28,656, step 3 on 28,660.
- the hand's way by the print (hand_R, mm): 28,647 -721.8 883.3 -43.1; 28,648 -672.9 876.8 -20.7 (step 54.2); 28,649
  -659.6 875.3 -2.7 (step 22.4); 28,652, 28,656, 28,660 step 72.7 each; touch -475.1 852.3 111.2.
- set beside each other (my sums on the print's places): 28,647 to the touch, straight: 292.6; in 4: 73.16 (his 73.2).
  What was drawn: step 0 took 74.6 straight (28,647 to 28,649; two ticks, 54.2 and 22.4), steps 1 to 3 took 72.68 each
  (28,649 to the touch, straight: 218.0, in 3; the print's 72.7). 74.6 + 218.0 = 292.6. So his 73.2 is the mean of the four
  steps as drawn (74.6, 72.7, 72.7, 72.7); the 72.7 is an equal third of what was left after step 0. Both come from the same
  292.6 mm in 4 steps with late 0. By tick the largest is 72.7 (three times); 54.2 and 22.4 are under 60.
- why step 0 is drawn in two ticks: on 28,648 the stack's stamp still reads "since 28624 ... by top up", on 28,649 "since 28648
  ... by ante" (the print's ZZW stack lines). That the 22.4 is the reach taking the stack on 28,649 (reach.ts l.724): my reading
  of 45.113, NOT A READ of this print beyond the two stamps.
- UNKNOWN: what late he would have been given had the way been counted from 28,647's wrist; my sum by l.700 is 2 (6 steps,
  48.8 mm a step if equal). Not run, not his word.

### (ii) money.ts l.233 to l.241 on c3d3f898 and d8ea58d1: which the trial's own paper meant
MY SLIP: 45.117 wrote "Which was meant: UNKNOWN". My own paper 45.101 had it already. It is known.
- THE WORDS (l.233 to l.236, "stays his hand's (where man, so the stamp marks it mvFromHand as before)") are the trial of
  B7500 (5): paper 45.91, scratch c1b279ea ("laid on pile 0 by layAt before toPot ... and where is set back to man"), carried
  into 9bb19190 with a tenth line after the laying: `for (const t of notOut) { t.where = "man"; t.data.path = true; }`
  (MEASURED: git diff 9bb19190 c3d3f898, money.ts, that line out at 9bb19190's l.241). On 9bb19190 words and lines agree.
- L.240 WITH NOTHING AFTER IT is the trial of B7549 (7) (C2): paper 45.101, scratch c3d3f898, whose message is "the payment laid
  on his first pile stays the table's (three lines of money.ts over 9bb19190)": the tenth line taken out, l.232 added, l.243
  changed. 45.101 says: "The comment of the 10 lines still says stays his hand's ..., which the lines no longer do: left, not a
  fourth line." So on c3d3f898 and d8ea58d1 the LINE is what that tree's paper meant; the words are 9bb19190's, left behind.
- The one change each way, in words, nothing typed:
  A. the lines to the words: put the tenth line back after l.241 (where "man", path true). It would move: the stamp marks
     mvFromHand (handsteps.ts l.360), notOutYet true (onmove.ts l.157), hidden true wherever the part is "stands" or it waits
     (l.162, l.184). MEASURED on 9bb19190 by the kept print of seed 1987, Donnie (kit/notes/b7545/n.9bb19190.c44.s1987.Donnie.txt
     against kit/notes/b7549/c.c3d3f898.c44.s1987.Donnie.txt): "hidden true" on 80 lines (count 0 and 25 to 43, four stacks)
     against 0; the places and every other line the same. On seed 3: NOT MEASURED (9bb19190 was not run there); with d8ea58d1's
     line the part is "stands" on counts 0, 1 and 26 to 36, so by file it would be hidden on those and shown on 2 to 25:
     my reasoning, NOT A READ. It is C1 again, which the lead has not chosen.
  B. the words to the lines: l.235, l.236 re-worded to say it stays the table's (where "table", path false, no mvFromHand).
     It would move no number and no drawn place: a comment alone. It is still a line under src.
- Neither puts a hand at the stack on count 0. I choose none and type none.

NOT DONE: any start; any line; C3; T1's line; the 14 test files; a test of record; a build; film; tsc on d8ea58d1; 9bb19190 on
seed 3. The hold stays FOUND, NOT MENDED. The wrist's 72.7 mm over the 60 stays FOUND, NOT MENDED.

## 45.120 B7620 (7): the reads, named before they are made (4:13:17 AM MT, Dec 13)
Zero starts; processes 0. Reads only, nothing typed under src, config or tests.
- (i) the kept prints of d8ea58d1: kit/notes/b7597/c.d8ea58d1.s3.Vince.txt and kit/notes/b7604/c.d8ea58d1.s3.Vince.home.txt, the ZZW
  stack lines (kind, first, since, known, by, way) and ZZD, ZZH lines of every stack of Vince's on ticks 28,640 to 28,664.
- (ii) by file on d8ea58d1, read only: src/scenes/men/reach.ts l.700 to l.1125 (stepOn, onMove, the way's re-timing near l.800 to
  l.930, the drawn step's count, apply, drawnOf, giver, namer); src/scenes/men/drawn.ts where it calls them; src/scenes/table/
  handsteps.ts l.330 to l.460 (the stamps, restampFor); money.ts l.130 to l.170 and l.216 to l.252.
- (iii) every print I hold of 0743e0b4 or 07307998 with Vince on seed 3 (kit/notes/b6759/ and any other under kit/notes, found
  by name): the ZZW hand lines of the same push by tick.

## 45.121 B7620 (7): the three answers on paper, zero starts (reads named first at bed71001)

Written at 4:15:24 AM MT (clock read by the command that wrote this line). / free 1897 MB, memory available 7356 MB (MEASURED).
Processes 0. Nothing typed under src, config or tests. Nothing named, offered or laid. No bar MET.
src/scenes/men is read only here; 0 lines of it differ between 0743e0b4 and d8ea58d1 (MEASURED: git diff --stat, that folder).

### (i) At 28,647 on d8ea58d1: was a stack stamped with the ante's own since on its move
NO on 28,647 and NO on 28,648; YES from 28,649. MEASURED on the kept prints (the one stack the prints show, stack.Vince.20):
- 28,647 (his action is still "top up.0 since 28624"; the ante has no since yet) and 28,648 (the ante's first tick, "ante.1
  since 28648 cut"): "ante nth 0 of 1 first 28623 since 28624 known 28624 by top up ... way true". The since is 28,624.
- 28,649 on: "ante nth 0 of 1 first 28648 since 28648 known 28648 by ante ... way true". The since is the ante's own.
- The same two stamps on c3d3f898 (kit/notes/b7574/c.c3d3f898.s3.Vince.txt). The men's builder's word is right as far as it goes:
  my ZZR lateOf line is the closed form asked with a top after the run, and shows no stamp. The stamp lines above do.

### (ii) Which count the drawn step took on that push, by file (reach.ts, read only), beside the print
- 28,648: the stamp's since (28,624) is not the action's and is a number, so onMove passes the stack by (l.708, l.724) and `on`
  is null; apply goes to pushAfterTopUp (l.986, l.987; l.947), whose count is from where he came (afterTopUp l.871 to l.881,
  wayM from the file's pose of the step he came from, l.878). Print: 54.2 mm to -672.9 876.8 -20.7.
- 28,649 to 28,660: `on` is not null; late is lateOn from HOME (l.1006; l.699, l.700) = 0; first = 3 + 0 (l.1007); the way in
  is paced from where the hand was (l.1011 to l.1027): along = (step - came.step + 1) / (first - came.step + 1) (l.1026), "the
  same length on every step": 4 shares of the straight way. My sum: 292.6 / 4 = 73.15 a share. Print: 74.6 from 28,647 to
  28,649 (share 1; 54.2 of it already drawn on 28,648, 22.4 more), then 72.7 three times.
- So: the count of steps is the HOME count (late 0, touch on step 3, 28,660) from 28,649 on; the count from where he came was
  used on 28,648 alone. The men's 73.2 is the code's equal share (l.1026); the 72.7 is the same share after 28,649.
- Does the 72.7 follow from the code as it stands, or from the trial: BOTH MEET. The men's lines are the same blob on 0743e0b4
  and d8ea58d1. What differs is the stamp: on 0743e0b4 it stays "since 28624 ... by top up" through the whole push (print, (iii)),
  no stack with the ante's since is on its move, and the count is from where he came. On c3d3f898 and d8ea58d1 the trial writes
  the stamp anew to the ante on 28,649 (restampFor, handsteps.ts l.448, called at money.ts l.166; first typed in 796aa9b7), and
  the home count answers late 0 while the hand is 258.3 mm from home. The laid place (money.ts l.240) sets the lengths (182.1
  from home, 292.6 from 28,647).
- UNKNOWN: whether the stamp written anew would give a step over 60 without the laying (796aa9b7 and 9bb19190 were not run on
  seed 3); whether the code as it stands meets a like case on another push of the joined top. Not read.

### (iii) The same push's hand_R steps by tick on 0743e0b4 (kit/notes/b6759/n.0743e0b4.s3.Vince.txt, ticks 28,600 to 28,700)
- 28,648 54.2 (step 0, to -672.9 876.8 -20.7: the same place as on d8ea58d1); 28,652 52.1; 28,656 53.7; 28,660 52.5;
  28,664 52.5 (step 4, to -480.2 852.1 59.1); then 4.5, 8.8, 23.7, 12.7, 9.6. No step on 28,649. The largest is 54.2.
- So on 0743e0b4 this push has NO step over 60 by tick: MEASURED on the kept print. The stack there: "since 28624 ... by top
  up" on every tick I read (28,647 to 28,664), from -499.0 940.0 0.0.
- 07307998: I hold no print of it. UNKNOWN by print. By file it differs from 0743e0b4 in src/main.ts l.295, l.296 alone, which
  45.110 read as not on the probe's way: reasoning, NOT A READ.
- PLACED: the 72.7 mm is on the trial trees c3d3f898 and d8ea58d1 (three prints); not on 0743e0b4; the joined top UNKNOWN.

NOT DONE: any start; any line; C3; T1's line; the 14 test files; a test of record; a build; film; tsc on d8ea58d1; 9bb19190 and
796aa9b7 on seed 3; 07307998 on seed 3. The hold stays FOUND, NOT MENDED. The wrist's 72.7 mm over the 60 stays FOUND, NOT MENDED.

## 45.122 B7624 (8): the reads, named before they are made (4:26:14 AM MT, Dec 13)
Zero starts; processes 0. Reads only, nothing typed under src, config or tests.
- (i) by file on d8ea58d1 (and c3d3f898, the same blobs but onmove.ts): src/scenes/table/handsteps.ts l.330 to l.460 (STAMP_KEYS,
  the stamps' writing, the waits at l.416 to l.438, restampFor l.448 to l.456); money.ts l.130 to l.170 (the hold's steps, where
  restampFor is called); git diff 0743e0b4 d8ea58d1 on handsteps.ts; the ZZW stamp lines of the kept prints on 28,623 to 28,650.
- (ii) by file on 0743e0b4: handsteps.ts, the same part (its own line numbers said), and where the stamp of the payment is laid
  (money.ts pushToPot, toPot; stampTop); src/scenes/men, read only, only where it says when his action begins (the man's
  actionSince) if the table's lines send me there; the kept print kit/notes/b6759/n.0743e0b4.s3.Vince.txt, stamp lines 28,623 to 28,664.
- (iii) my own paper for kept seconds of the SAME print (probe of 2d3ecf01 or of a32d2b38, seed 3, Vince, 28,527 to 28,790);
  git diff --stat among 0743e0b4, 796aa9b7, 9bb19190, c3d3f898, d8ea58d1 on src; one read of df -m / and free -m.
- (named after the first three, before it is read) for (iii): the probe kit/notes/b7604/zz_holdread.test.ts.txt, what it imports and
  writes into TOPUP_TRIAL, against src/scenes/table/money.ts and index.ts of 796aa9b7 and 9bb19190 by git show and grep; index.ts
  of 0743e0b4 where stampMen is called.

## 45.123 B7624 (8): the three answers on paper, zero starts (reads named first at 84c4be3b and 55a138d1)

Written at 4:28:16 AM MT (clock read by the command that wrote this line). / free 1896 MB, memory available 7350 MB (MEASURED).
Processes 0. Nothing typed under src, config or tests. Nothing named, offered or laid. No bar MET. Nothing is asked to be started.

### (i) On the trial trees, is the ante's stamp a second stamp, or the first taken off and laid anew (by file, c3d3f898 = d8ea58d1 here)
NEITHER: it is the ONE stamp with six of its fields written over where it lies.
- restampFor (handsteps.ts l.448 to l.456) writes mvFirst, mvAction, mvVariant, mvSince, mvKnown and mvCut (null) and nothing
  else. It calls neither unstampMove (l.341) nor stampMove (l.347). mvSeat, mvKind, mvNth, mvOf, mvFx, mvFy, mvFz, mvFace and
  mvFromHand stay as the payment's tick wrote them.
- It is called at money.ts l.166, in stepHeldStacks (l.148), for a stack held for a push, on the tick his action is seen to be
  the push's (l.162: man.actionSince >= heldSince - 1, a let go number for that action, not the top up).
- The men's 7 (i) is right of stampMen on my trees too: l.416 writes a since only where none is written; l.438 sets mvCut alone.
  The trial's restampFor is a second writer of mvSince, outside stampMen, and so goes round l.416. That is what the trial added.
- THE PRINT (d8ea58d1): 28,648 "ante nth 0 of 1 first 28623 since 28624 known 28624 by top up cut null | from -397.6 743.0 28.4";
  28,649 "ante nth 0 of 1 first 28648 since 28648 known 28648 by ante cut null | from -397.6 743.0 28.4": the six fields
  turned, kind, nth, of and the place the same.

### (ii) On 0743e0b4, why the stamp of the payment did not wait and take the ante's 28,648 (by file, handsteps.ts of 0743e0b4)
It DID wait, one tick, and took the first action he began: the top up of 28,624.
- stampMen (l.406; called at index.ts l.357 with waitTicks = tickHz / puppetStepHz, its number NOT READ). The payment's stamp
  has mvFirst 28,623 and kind "ante"; only gather and pot are NAMED (l.389 to l.392), so l.432 rules:
  `if (man.actionSince < first - 1 && tick - first < waitTicks) continue;` then l.433 to l.437 write what he is doing.
- 28,623: he is "idle.0 since 28392"; 28,392 < 28,622 and 0 < waitTicks: it waits. 28,624: he is "top up.0 since 28624";
  28,624 is not under 28,622: it is written, mvAction "top up", mvSince 28,624, mvKnown 28,624. L.432 asks only whether he has
  begun AN action since first - 1, not whether it is the move's own.
- After that l.416 writes no since again; when he begins the ante l.438 sets mvCut. Print: "cut 28648" from the 28,649 line.
- The ante began 25 ticks after first. To take it the stamp would have had to pass the top up by and wait those 25.
- THE PRINT (kit/notes/b6759/n.0743e0b4.s3.Vince.txt): 28,623 and 28,624 "first 28623 since undefined"; 28,625 "first 28623
  since 28624 known 28624 by top up cut null"; Vince "idle.0 since 28392" on 28,623, "top up.0 since 28624" on 28,624.
- Why he tops up before the ante: the men's and the game's; NOT READ.

### (iii) FORECAST of ONE start that would settle my first UNKNOWN (nothing granted; not asked for here)
The UNKNOWN: whether the stamp written anew gives a wrist step over 60 on this push WITHOUT the laying of money.ts l.240.
- THE TREE: 796aa9b76 (scratch, on its own branch, not moved): it has the hold and restampFor (money.ts l.166, l.237;
  handsteps.ts l.448) and NOT the laying; 9bb19190 is 796aa9b7 and 10 lines of money.ts (MEASURED: git diff --stat). No line typed.
- THE START: ONE process (count of processes: 1), alone, pgrep first: the probe of a32d2b38 (kit/notes/b7604/
  zz_holdread.test.ts.txt, untracked, taken out after) with `ZZ_SEED=3 ZZ_MAN=Vince ZZ_FROM=28527 ZZ_TO=28790 NO_COLOR=1
  timeout 65 npx vitest run tests/zz_holdread.test.ts` on 796aa9b7. The probe's numbers for Vince: made at -499.0 940.0 0.0.
- SECONDS: 43, low 37, high 52, bound 65. From the kept time of the SAME probe, seed, man and ticks this night: 42.93 s on
  d8ea58d1 (3:12:44 to 3:13:27 AM, 45.115). The two lines that carry seconds ("SEATED after", "END tick ... after") will differ.
- MEMORY: floor 5,000 MB available and 1,640 MB on /, read before. Now 7350 MB and 1896 MB. After the three kept starts of this
  night memory read 7,354 to 7,363 MB. The most the process takes while it runs: NOT MEASURED.
- BY FILE, what the probe needs is on 796aa9b7: TOPUP_TRIAL (money.ts l.135), drawnOnMove and stepsOnMove, the men's reach
  (the same blob). No night was ever run on 796aa9b7: that it runs to exit 0 is forecast, not known.
- WHAT EACH OUTCOME SAYS (read off the ZZW lines of 28,647 to 28,664):
  A. the stamp turns to "by ante since 28648" and a hand_R step is over 60: the stamp anew is enough without the laying.
  B. the stamp turns and no hand_R step is over 60: on this push the over 60 needs the laid place as well.
  C. the stamp does not turn (it stays "by top up"): the hold did not take the stack on that tree; the UNKNOWN stays.
  D. exit not 0, or ended by the bound: nothing is settled; mail at once.
  Which of A and B: I do not forecast it. The wrist at the first touch for a top in the air at the point is not in any print
  I hold, and I cannot reckon it by file. On 28,648 I forecast 54.2 mm to -672.9 876.8 -20.7, as on every tree printed.
- It says nothing of the joined top, which has no restampFor.

NOT DONE: any start; any line; C3; T1's line; the 14 test files; a test of record; a build; film; tsc on d8ea58d1; 796aa9b7,
9bb19190 and 07307998 on seed 3. The hold stays FOUND, NOT MENDED. The wrist's 72.7 mm over the 60 stays FOUND, NOT MENDED.

## 45.124 B7628 (4), (5): pushed BEFORE the one start (4:37:06 AM MT, Dec 13)
- GRANTED by B7628 (4): ONE start, ONE process (count of processes: 1), alone, no retry.
- THE COMMAND: `ZZ_SEED=3 ZZ_MAN=Vince ZZ_FROM=28527 ZZ_TO=28790 NO_COLOR=1 timeout 65 npx vitest run tests/zz_holdread.test.ts`
  on 796aa9b7652f2cbfdad916f7e531ca1cb981db65 (detached; the one untracked probe, the file of a32d2b38, sha256 a66220dc...ff7a9,
  copied in and taken out after). The script: kit/notes/b7628/run.sh.txt at 2b83a3a724b10c67ed2980511e8d04340fa76a32.
- AS READ NOW: / free 1896 MB (floor 1,640); memory available 7359 MB (floor 5,000); pgrep of vitest, still-file, chrome, tsc: 0.
  The script reads them again at the start and refuses under a floor or with a run alive.
- THE FORECAST and A to D stand as pushed at 729dbbfd (45.123 (iii)): seconds 43, low 37, high 52, bound 65. The two lines
  that carry seconds: "SEATED after", "END tick ... after". Which of A and B: not forecast. On 28,648: 54.2 mm.
- A red I do not forecast is mailed first: exit not 0, or the bound, is D.
- (5) THE READ NAMED, made after the start is over: src/scenes/table/index.ts of 0743e0b4 near l.357 (stampMen's call) and where
  `clock` comes from; config (the file that holds tickHz and puppetStepHz), read only.

## 45.125 B7628 (4), (5): the ONE start on 796aa9b7 against the forecast of 45.123 (729dbbfd) and 45.124 (2f5f0475); waitTicks

Written at 4:39:15 AM MT (clock read by the command that wrote this line). / free 1895 MB, memory available 7359 MB (MEASURED).

THE START (MEASURED): pgrep 0 before it; one read: / free 1,913 MB, memory 7,351 MB. ONE start of ONE process on
796aa9b7652f2cbfdad916f7e531ca1cb981db65 with the one untracked probe (taken out after; tree clean; back on the paper branch).
START 4:37:15 AM, END 4:37:59 AM (the script's clock), exit 0, 1 test passed of 1, 44.08 s (forecast 43, low 37, high 52,
bound 65). No retry. / free 1,913 MB after, memory 7,371 MB. The forecast's commit 2f5f0475 was pushed before the start
(its line is stamped 4:37:06 AM). Print: kit/notes/b7628/c.796aa9b7.s3.Vince.home.txt (792 lines; 435 ZZW, 168 ZZD, 168 ZZH,
3 ZZR). A read on scratch: no bar MET, nothing named, offered or laid, no change chosen, no line typed.

### Against the forecast: OUTCOME B. No fall.
- The stamp turns: 28,648 "ante nth 0 of 1 first 28623 since 28624 known 28624 by top up cut null"; 28,649 "first 28648 since
  28648 known 28648 by ante cut null"; from and top -499.0 940.0 0.0 on both (no laying: the stack is at the point in the air).
- hand_R on the push, by tick (the print's "step"): 28,648 54.2 (to -672.9 876.8 -20.7: as forecast); 28,649 48.4; 28,652 33.0;
  28,656 33.1; 28,660 33.2; 28,664 33.3; 28,668 33.4 (the touch, wrist -632.0 1049.3 23.2); then 22.3 to 24.3 to 28,696.
  NONE over 60. The largest hand_R step in the whole print (28,527 to 28,790) is 57.8 on 28,740.
- Second road (my sums on the printed places): 28,648 to 28,649 48.42; 28,649 to 28,652 32.9.
- ZZR: "lateOf vince.action.push-a-bet.2 top -499.0 940.0 0.0 | late 2 wayM 290.9 first 3 tail 2". Second road by reach.ts l.700:
  ceil((290.9 + 35) / 60) - 4 = 6 - 4 = 2; touch 28,648 + (3 + 2) x 4 = 28,668, as the ZZH lines have it (letGo 28,716).
- So B, as worded: the stamp turns and no step is over 60: on this push the over 60 needs the laid place as well. With the top
  in the air the home count is 290.9 mm and gives late 2; with the top laid on the pile it is 182.1 mm and gives late 0
  (45.115) while the hand is 258.3 mm from home. That is the two prints side by side; no cause beyond them.
- Seconds: 44.08, inside 37 to 52. The two lines of seconds: "SEATED after 1.3 s", "END tick 28790 after 40.0 s".

### ALSO PRINTED on 796aa9b7, not forecast (I forecast nothing of the drawn stack on this tree)
- The drawn stack (ZZD): stands hidden true 28,623 to 28,624; GOES, hidden false, 28,625 to 28,644; landed 28,645 to 28,648 at
  -15.3 749.0 9.5, 520.1 mm off the world, which holds it at -499.0 940.0 0.0; stands hidden true 28,649 to 28,667 back at
  -499.0 940.0 0.0 (the drawn place steps 520.1 mm on 28,649, hidden); rides 28,668 to 28,716; goes to 28,726; landed to
  28,739; as-the-world from 28,740. So on this tree the stack is drawn going to the pot alone and lying there 24 ticks while
  the world holds it, then is drawn again from his hand. The one line of d8ea58d1 (onmove.ts l.44) is not on this tree.
- The wrist at the touch is at y 1,049.3 mm (28,668); on d8ea58d1 it is at 852.3.

### (5) waitTicks: its number and where it is passed (by file on 0743e0b4)
- 4. index.ts l.357: `stampMen(things.list, world.men, safeTick, clock.tickHz, clock.tickHz / clock.puppetStepHz)`; clock is
  ctx.clock (l.330); config/showcase.json l.640 "tickHz": 60, l.642 "puppetStepHz": 15 (src/core/config.ts l.14, l.16): 60 / 15.
- Second road: every print of this night steps the hand each 4 ticks (28,624, 28,628, ... ). Whether the night's preset
  changes the clock: NOT READ; the prints agree with 4.
- So on 0743e0b4 the payment's stamp could wait 3 ticks more at most (tick - first < 4); the ante began 25 after.

NOT DONE: a second start; any line; C3; T1's line; the 14 test files; a test of record; a build; film; tsc on d8ea58d1;
9bb19190 and 07307998 on seed 3. The hold stays FOUND, NOT MENDED. The wrist's 72.7 mm over the 60 stays FOUND, NOT MENDED.

MEND of 45.125, my wording: "lying there 24 ticks" is wrong as written. By the print the stack is drawn going 20 ticks
(28,625 to 28,644) and drawn landed 4 ticks (28,645 to 28,648): 24 ticks drawn off the world in all.

## 45.126 B7630 (6): the reads, named before they are made (4:47:15 AM MT, Dec 13)
Zero starts; processes 0. Reads only, nothing typed under src, config or tests.
- (i) by file on 0743e0b4: src/capture/worldtake.ts (startNight, the preset "night.first"), the preset's own file wherever
  worldtake reads it, src/core/config.ts, config/showcase.json near l.640; grep of tickHz and puppetStepHz under src/capture,
  src/core and config; the probe kit/notes/b7604/zz_holdread.test.ts.txt where it starts the night.
- (ii) the prints kit/notes/b7628/c.796aa9b7.s3.Vince.home.txt and kit/notes/b6759/n.0743e0b4.s3.Vince.txt, ZZD, ZZH and ZZW stack
  lines on 28,623 to 28,670; by file on 796aa9b7 and 0743e0b4: src/scenes/table/onmove.ts (whole), handsteps.ts (aloneSteps,
  moveOf, namedTouchOf, waitingForHisAction), money.ts (pushToPot, toPot, stepHeldStacks), cards.ts where a path's start is
  read; git diff --stat 0743e0b4 796aa9b7 and 0743e0b4 07307998 on src.
- (iii) the same two prints and kit/notes/b7604/c.d8ea58d1.s3.Vince.home.txt, the hand lines at the touch; src/scenes/men/reach.ts,
  read only: wristAtFirst, elsewhere, liftedAt and what they read of the top's place.
- (iv) my own paper for kept seconds and memory reads.

## 45.127 B7630 (6): the four answers on paper, zero starts (reads named first at f7a70f2a)

Written at 4:49:32 AM MT (clock read by the command that wrote this line). / free 1894 MB, memory available 7357 MB (MEASURED).
Processes 0. Nothing typed under src, config or tests. Nothing named, offered or laid. No bar MET. Nothing is asked to be started.

### (i) Does the night's preset change tickHz or puppetStepHz: NO, by file on 0743e0b4
- src/capture/presets.ts l.70: "night.first": { what, seconds: 20, autoplay: false }. The preset's shape (GamePreset, l.33) has
  14 fields (what, seconds, memory, reached, seed, autoplay, byHands, ownSeed, decks, moves, picks, record, gag, hands): none is
  a clock, and the file names tickHz or puppetStepHz nowhere.
- src/capture/worldtake.ts l.87, l.88: startNight takes `o.config ?? showcase`; the probe (l.55 of kit/notes/b7604/
  zz_holdread.test.ts.txt) hands it no config. src/core/config.ts l.3 reads config/showcase.json; l.14, l.16 give the clock's
  tickHz and puppetStepHz from it (60 and 15, config/showcase.json l.640, l.642).
- Second road: the prints step the hand each 4 ticks. NOT READ: where ctx.clock is built from the config inside the engine.

### (ii) The stack drawn going to the pot alone from 28,625 and landed 520.1 mm off the world's place
- WHAT DRAWS IT (by file; onmove.ts is the SAME blob cbdfe46ec0a6 on 0743e0b4, 07307998, 796aa9b7 and c3d3f898, MEASURED): the
  stamp is "ante ... first 28623 ... known 28624 by top up". stepsOnMove (onmove.ts l.38 to l.46) gets no steps of a hand for it
  (l.42) and, the seat having a giver, takes aloneSteps (l.44; handsteps.ts l.472, l.473): known 28,624 is after first 28,623,
  so the thing "goes alone from the tick the action was written" to its landing (l.31: the end of its way while path is true).
  Print: "part goes steps touch 9007199254740991 letGo 9007199254740991 alone true" on 28,625 to 28,648, both trees.
  Why the giver gives no steps for a payment stamped with the top up: the men's (reach.ts l.1053 on); NOT READ further.
- THE SAME IS DRAWN ON 0743e0b4: the drawn part, hidden and place are the same on every tick 28,623 to 28,648 in the two prints
  (MEASURED: 0 lines differ of 26, the fields before "step"): stands hidden true 28,623 to 28,624; goes 28,625 to 28,644; landed
  from 28,645 at -15.3 749.0 9.5. The wrist is 274.7 mm (28,625) to 719.9 mm (28,644) from the drawn stack on both.
- WHAT DIFFERS IS THE WORLD: on 0743e0b4 the world sends the stack on the same ticks (p -321.7 934.6 3.5 on 28,630, at rest at
  -15.3 749.0 9.5 by 28,656); drawn is off the world 108.1 mm at most (28,631) and 0.0 from 28,655. On 796aa9b7 the trial holds
  the stack at -499.0 940.0 0.0 (money.ts holdStack, stepHeldStacks) while the reader still takes the alone way off the stamp:
  drawn 520.1 mm off the world, until the stamp is written anew on 28,649. On d8ea58d1 the one line at onmove.ts l.44 shuts
  the alone way for a held stack (0.0 off the world on counts 2 to 25, 45.113).
- SAID PLAINLY:
  (a) drawn 520.1 mm OFF THE WORLD: of my scratch alone (796aa9b7; not on 0743e0b4, not on d8ea58d1).
  (b) the payment's stack going to the pot ALONE, with no hand at it, while he tops up: on the game at 0743e0b4, by the kept
      print, drawn and world both. It is the thing the hold was tried for and is on the NOT MET list (Added 45.109). Whether
      the lead calls it a fault is the lead's; it is not of my scratch.
  (c) 07307998: NOT KNOWN by a print. By git it differs from 0743e0b4 in src/main.ts alone (2 lines), so every file named
      here is the same blob; and the probe opens no src/main.ts (45.110), so a probe on 07307998 would read the same files.

### (iii) The wrist at the touch at y 1,049.3 (796aa9b7) and 852.3 (d8ea58d1): what makes the difference
- The top the stamp carries. 796aa9b7: "top -499.0 940.0 0.0" (in the air at the point). d8ea58d1: "top -397.6 743.0 28.4" (laid
  on pile 0 by money.ts l.240). The tops differ 197.0 mm in height; the wrists differ 197.0 mm in height (my sums).
- By file (reach.ts, read only): the wrist at the first touch is put where the grip is wanted for the move's top (wristAtFirst
  l.677 to l.682, by wantAt and reachAt l.488), given the stamp's height (mvFy) and, for a stack on neither pile, its flat
  place (elsewhere, l.552, l.553).
- Flat, the wrists differ more than the tops do (x 156.9 against 101.4; z 88.0 against 28.4): NOT READ why.
- Wrist to top at the touch: 173.7 mm (28,668) and 157.5 mm (28,660), by the prints.

### (iv) If I would ask one more read
- NOT 07307998: by (ii)(c) a probe there opens the same blobs as on 0743e0b4 and would settle nothing the files do not.
- THE ONE: 0743e0b4 with the probe of a32d2b38, seed 3, Vince, 28,527 to 28,790 (ONE process, alone). It would settle the
  standing NOT DONE "0743e0b4 counts 78 to 167" (my kept print of 0743e0b4 ends at 28,700) and give the base the same lines as
  the three trial prints, the ZZR lines with them.
- Each outcome, worded before it:
  A. no hand_R step over 60 on 28,527 to 28,790 and the stack as-the-world from 28,655 to the end: on this night's span the base
     has nothing beyond (ii)(b).
  B. a hand_R step over 60 after 28,700: a finding on 0743e0b4, said with its tick and number; no cause named.
  C. the stack drawn off the world after 28,700: the same, with tick and number.
  D. exit not 0, or the bound: nothing settled; mail at once.
- Seconds 43, low 37, high 52, bound 65: the same probe, seed, man and ticks took 42.93 s and 44.08 s this night.
- Least memory: I would not start under 5,000 MB available and 1,640 MB on /. Read before and after the four starts of this
  night: 7,351 to 7,371 MB. What the process itself takes: NOT MEASURED.
- I do not ask it now; it changes no ruling I know of.

NOT DONE: a second start; any line; C3; T1's line; the 14 test files; a test of record; a build; film; tsc on d8ea58d1;
9bb19190 and 07307998 on seed 3; 0743e0b4 counts 78 to 167. The hold stays FOUND, NOT MENDED. The wrist's 72.7 mm over the 60
stays FOUND, NOT MENDED.

MEND of 45.127 (ii)(b), my slip in a name: the NOT MET line that says a payment after a top up goes with no hand at it is
"Added 45.92" (seed 1987, Donnie), not "Added 45.109". For seed 3 a line is added now ("Added 45.127").

## 45.128 B7637 (4:53 AM): reads NAMED before they are made (4:54:09 AM MT)

B7637 (4) grants ONE start: 0743e0b4 with the probe of a32d2b38, seed 3, Vince, 28,527 to 28,790, ONE process, alone. Before the forecast, by file and no start:
1. the probe's import lines (/dev/shm/b7604/zz_holdread.test.ts, sha256 a66220dc...) against the files of 0743e0b4 by git show and git ls-tree: does every name it opens stand there;
2. the head of the kept print kit/notes/b6759/n.0743e0b4.s3.Vince.txt: which probe and command made it;
3. / free by df -m /, memory by /proc/meminfo, processes by pgrep.
After the start: the print itself (ZZR, ZZH, ZZW, ZZD lines), by grep and awk; against the kept prints of 0743e0b4 (28,600 to 28,700) and 796aa9b7 by a second road.

## 45.129 B7637 (4): the reads of 45.128, and the FORECAST of the ONE start, written before it (4:55:31 AM MT)

Reads made (MEASURED, by file, no start):
- The probe opens ten files of the tree (l.14 to l.23). All ten stand on 0743e0b4. Nine are the same blobs as on d8ea58d1 (where this probe ended exit 0 tonight): worldtake.ts, config.ts, world.ts, faces/head.ts, donnie/built/man.ts, men/reach.ts, sal/built/testing.ts, vince/built/man.ts, sound/testing/listread.ts. The tenth, src/scenes/table/onmove.ts, is blob cbdfe46ec0, the same as on 796aa9b7 (where this probe ended exit 0 at 4:37 AM). src/scenes/men is one tree (b84acc158d) on both.
- The kept print kit/notes/b6759/n.0743e0b4.s3.Vince.txt was made by ANOTHER probe (tests/zz_padpts.test.ts, 28,600 to 28,700, bound 55). This probe (zz_holdread) has not been run on 0743e0b4: whether it ends exit 0 there is UNKNOWN before the start.
- / free 1894 MB, memory available 7355 MB, processes 0.

FORECAST:
- What: 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5 detached, the one untracked probe tests/zz_holdread.test.ts (sha256 a66220dc..., the probe of a32d2b38) copied in and taken out after; seed 3, Vince, 28,527 to 28,790. Script: kit/notes/b7637/run.sh.txt at 8a85ae01f0cfe8b37044cc32fcb5fb12826d954b.
- Count of processes: 1 (one vitest run, alone). Beside it one shell loop reads /proc/meminfo and df -m / each second for the lows the lead asks (B7637 (7)); it is no run, no render, no node, and ends with the run. Processes 0 before and after.
- Seconds: 43, low 37, high 52. Bound 65 (timeout 65): past it, stopped and mailed. No retry.
- The lines that carry seconds: the script's own line "exit X seconds S" (the whole command by date), and vitest's "Duration" line (the second road).
- Floors: ONE read before the start; under 5,000 MB of memory or 1,640 MB on /: not started, mailed.
- Outcomes, as ruled in B7637 (5): A. no hand_R step over 60 and the stack as the world from 28,655 to the end: nothing beyond (ii)(b). B. a hand_R step over 60 after 28,700: a finding on 0743e0b4, tick and number. C. the stack drawn off the world after 28,700: the same. D. exit not 0 or the bound: mailed at once.
- Not worded by a letter: a step over 60 at or before 28,700, or the stack off the world on 28,655 to 28,700. If printed, it is said as printed, by tick and number.
- How it is read: hand_R steps from the man's lines ("| step S parts"), all 264; the stack from the ZZD lines ("off-world"). Second road: hand_R's places on 28,600 to 28,700 against the kept print of the other probe; steps reckoned again from the places.
- Either way a read: nothing MET, nothing chosen, nothing named, offered or laid.

## 45.130 B7637 (4): the ONE start is SPENT. OUTCOME D: exit 1. A RED, said as a red (4:56:52 AM MT)

MEASURED (print kit/notes/b7637/c.0743e0b4.s3.Vince.txt, 30 lines; lows kit/notes/b7637/c.lows.txt):
- commit 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5, changes 1 (the one probe); START 4:55:40 AM, END 4:55:44 AM; ONE process; processes 0 before and after; the probe out, tree clean.
- exit 1, seconds 3.717 (the script's line); vitest's own "Duration 2.59s". The forecast was 43, low 37: UNDER the low, because it ended at its first line.
- The red, its line and number: "FAIL |unit| tests/zz_holdread.test.ts > zz wrist read > prints the span / TypeError: Cannot set properties of undefined (setting 'Donnie') / tests/zz_holdread.test.ts:36:61". "Test Files 1 failed (1), Tests 1 failed (1)", "tests 11ms".
- Lows in 4 reads a second apart: memory available 7,025 MB, / free 1,899 MB. Before 7,365 and 1,911; after 7,364 and 1,911.
- Not one ZZW, ZZD, ZZH or ZZR line was printed. NOTHING IS SETTLED: no largest hand_R step, no tick. "0743e0b4 counts 78 to 167" stays NOT DONE.

By file (MEASURED, no start): the probe's l.36 and l.37 are "(await import("../src/scenes/table/money")).TOPUP_TRIAL.Donnie = ..." and ".Vince = ...". TOPUP_TRIAL stands 0 times in money.ts on 0743e0b4, 3 times on 796aa9b7 and on d8ea58d1. The probe names TOPUP_TRIAL on those two lines only; every other name it opens stands on 0743e0b4 (45.129).

MY SLIP, owned: read 1 of 45.128 was "does every name the probe opens stand there". I read the ten import lines at the head (l.14 to l.23) and did not read l.36, l.37, which open money.ts inside the test. 45.129 wrote "all ten stand" and the start was made on that. The same slip is in 45.127 (iv), where I named this probe for 0743e0b4. The start of B7637 (4) is spent on my miss. No retry was made.

What a read of 0743e0b4 would take (worded, NOT asked, NOT made): the same probe with l.36 and l.37 left out, as an untracked file under another sha256 (on 0743e0b4 there is no trial to set); ONE process; the forecast and the outcomes A to D of 45.129 unchanged. It needs a start, and none is granted.

NOT MET list: no line added (the red is of my probe on that tree; no finding on the game). Nothing taken off.

## 45.131 B7641 (4:58 AM): reads NAMED before they are made (4:58:29 AM MT)

B7641 (5) grants ONE start: 0743e0b4, the probe with l.36 and l.37 left out, seed 3, Vince, 28,527 to 28,790. Before the forecast, by file and no launch:
1. the whole probe, all its lines (/dev/shm/b7604/zz_holdread.test.ts), read line by line; the new probe made in /dev/shm/b7641 by leaving l.36 and l.37 out; its sha256; its diff against the old (2 lines);
2. for EVERY name the probe reads or sets on a file of the tree, in its import lines and in its body: the file on 0743e0b4 (by git show 0743e0b4:path, and the files those names lead to) and the count of times the name stands there (grep -c, and grep -n for the line where it is made);
3. / free by df -m /, memory by /proc/meminfo, processes by pgrep.
Any count of 0: no start; mailed.
After the start: the print itself (ZZW, ZZD, ZZH, ZZR lines) by grep and awk; against the kept prints of 0743e0b4 (the other probe, 28,600 to 28,700) and of 796aa9b7 by a second road.

## 45.132 B7641 (5): the check of every name. ONE count of 0 (waitingPay). NOT STARTED (5:00:37 AM MT)

The probe: /dev/shm/b7641/zz_holdread.test.ts, 104 lines, sha256 5b900c30e4171bfe758199c6d256f3b106a13304835f63288e19edb62272d131; the old probe (a66220dc...) with l.36 and l.37 left out and nothing else (diff: "36,37d35", 2 lines). Kept as kit/notes/b7641/zz_holdread.test.ts.txt at fb38bdfcd3137773ef12c9e7b9eb04fa3f495fec.

Counts on 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5 (MEASURED: git show 0743e0b4:file | grep -c -w name; a count of LINES that carry the word, not a proof of its meaning). All 104 lines of the probe were read.

Import lines (l.14 to l.23), the name, the file, the count, the line where it is made:
- startNight, src/capture/worldtake.ts, 2 (l.87). config, src/core/config.ts, 8 (l.10). World, src/core/world.ts, 11 (l.835). headOf, src/faces/head.ts, 2 (l.68).
- joinDonnie 1 (l.154), seatDonnie 2 (l.726), reachDonnie 2 (l.738), src/scenes/donnie/built/man.ts.
- registerReach, src/scenes/men/reach.ts, 1 (l.1191).
- stepsOnMove 3 (l.38), drawnOnMove 3 (l.127), src/scenes/table/onmove.ts.
- repoPath 6 (l.16), parseGlb 2 (l.42), lineOnDisk 3 (l.52), src/scenes/sal/built/testing.ts.
- joinVince 1 (l.171), seatVince 3 (l.729), reachVince 2 (l.741), src/scenes/vince/built/man.ts.
- readTheList, src/sound/testing/listread.ts, 4 (l.83).

Body:
- l.30, files of the tree: public/assets/men/vince-body.rough.glb, vince-head.rough.glb, donnie-body.rough.glb, donnie-head.rough.glb: each stands on 0743e0b4 (1 each), the same blobs as on 796aa9b7. public/audio/manifest.json (read by readTheList): 1.
- l.37 said: listread.ts 4.
- l.40 to l.44 scene 3, animations 3 (testing.ts); joinVince's config 5, body 58, animations 4, tier 3, head 53, lines 4 (vince/built/man.ts); joinDonnie's config 6, body 48, animations 4, head 40, lines 4 (donnie/built/man.ts); headOf's "rough" 8 (head.ts), "Vince" 2 and "Donnie" 2 (src/game/events.ts, ManName 10).
- l.49 to l.51, l.66 root 28 and 29, drawAt 4 and 4, now 16 and 16, name 39 and 34, step 98 and 89 (vince, donnie man.ts); the bone "hand_R": 1 in vince-body.rough.glb, 1 in donnie-body.rough.glb.
- l.53, l.54, l.63 preset 48, seed 21, mode 10, autoplay 10, capture 5, engine 22, world 35, step 2 (worldtake.ts); "night.first" 2 (src/capture/presets.ts).
- l.62, l.72 to l.76 (world.ts) game 35, over 21, tick 145, men 19, things 23, action 39, variant 8, actionSince 10, cut 19, list 10, data 4, id 29, p 16.
- l.73 **waitingPay: 0** in src/core/world.ts and 0 in every file under src, config and tests of 0743e0b4.
- l.77 to l.84 (src/scenes/table/handsteps.ts) mvSeat 11, mvKind 5, mvTx 5, mvTy 4, mvTz 4, mvAction 5, mvNth 5, mvOf 4, mvFirst 5, mvSince 9, mvKnown 4, mvCut 7, mvFx 6, mvFy 7, mvFz 6, path 2.
- l.81 to l.87 (onmove.ts) p 5, part 7, hidden 3, steps 33, touch 14, letGo 12, holdAt 7, alone 16.
- l.94 to l.98 (reach.ts) homeWrist 2, lateOf 5, late 51, wayM 10, first 82, tail 5; the clip "vince.action.push-a-bet.2": 1 in vince-body.rough.glb.

ONE COUNT OF 0: waitingPay (l.73). By B7641 (5), "Any count of 0: do not start; mail.": NOT STARTED. The start is NOT spent.

What stands beside it (MEASURED):
- l.73 reads it as "(world.things as unknown as { waitingPay?: ... }).waitingPay ?? []" and the line prints "waits none" when there is none.
- waitingPay stands 0 times under src and tests on 796aa9b7, d8ea58d1, c3d3f898, 9bb19190 and c1b279ea too. On 796aa9b7 and on d8ea58d1 the old probe ended exit 0 tonight and printed "waits none" on 264 of 264 of the man's lines (kept prints kit/notes/b7628, kit/notes/b7604).
- / free 1,892 MB, memory 7,341 MB, processes 0.

Two ways, worded, NEITHER TAKEN: (a) the start as granted with this probe (5b900c30...), on the lead's word that this one count of 0 is let stand; (b) a probe with the waitingPay read left out as well (l.73 and the "| waits" tail of l.74), a third sha256; then no name it reads counts 0. Forecast and outcomes unchanged either way.

MY SLIP, owned: this name should have been found at 45.129 and at 45.130, where I wrote "every other name it opens stands on 0743e0b4". It does not: waitingPay stands nowhere.

## 45.133 B7644 (5:03 AM): way (a) ruled. The FORECAST of the ONE start, written before it (5:04:23 AM MT)

Reads named before they are made: / free, memory, processes before the start; after it the print itself (the man's ZZW lines, the ZZD, ZZH and ZZR lines) by grep and awk; "waits none" counted on the man's lines; against the kept prints of 0743e0b4 (the other probe, 28,600 to 28,700) and of 796aa9b7 by a second road.
- What: 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5 detached; the one untracked probe tests/zz_holdread.test.ts, sha256 5b900c30e4171bfe758199c6d256f3b106a13304835f63288e19edb62272d131 (checked by the script before the start), copied in and taken out after; seed 3, Vince, 28,527 to 28,790. Script: kit/notes/b7644/run.sh.txt at 12d05ad41646637deb5f992a313c05e95b1a1f46.
- Count of processes: 1 (one vitest run, alone). Beside it one shell loop reads /proc/meminfo and df -m / each second for the lows; no run, no render, no node; it ends with the run. Processes 0 before and after.
- Seconds: 43, low 37, high 52. Bound 65 (timeout 65): past it, stopped and mailed. No retry.
- The lines that carry seconds: the script's own line "exit X seconds S" (the whole command by date), and vitest's "Duration" line (the second road).
- Floors: ONE read before the start; under 5,000 MB of memory or 1,640 MB on /: not started, mailed. Now: / free 1892 MB, memory 7343 MB, processes 0.
- Outcomes, B7637 (5), unchanged: A. no hand_R step over 60 and the stack as the world from 28,655 to the end: nothing beyond (ii)(b). B. a hand_R step over 60 after 28,700: a finding on 0743e0b4, tick and number. C. the stack drawn off the world after 28,700: the same. D. exit not 0 or the bound: mailed at once.
- Not worded by a letter: a step over 60 at or before 28,700, or the stack off the world on 28,655 to 28,700; if printed, said as printed, by tick and number. The first of the man's lines (28,527) carries a step from no place before it (the probe's "was" starts at 0 0 0 only if FROM is the first tick; it is copied each tick from the night's start, so it is a true step): read and said as printed.
- waitingPay counts 0 on this tree (45.132), let stand by B7644 (4); forecast: "waits none" on 264 of 264 of the man's lines.
- Either way a read: nothing MET, nothing chosen, nothing named, offered or laid.

## 45.134 B7644 (4): the ONE start is SPENT as granted. Exit 0. OUTCOME A (5:06:40 AM MT)

MEASURED (print kit/notes/b7644/c.0743e0b4.s3.Vince.home.txt, 793 lines; lows kit/notes/b7644/c.lows.txt):
- commit 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5, changes 1 (the one probe, sha256 5b900c30... checked by the script); START 5:04:33 AM, END 5:05:16 AM; ONE process; processes 0 before and after; the probe out, tree clean. No retry.
- exit 0; seconds 43.31 (the script's line; forecast 43, low 37, high 52); vitest's own "Duration 42.30s" ("tests 39.57s"). 1 of 1 test passed.
- Lows in 43 reads a second apart: memory available 6,849 MB, / free 1,895 MB (before 7,359 and 1,909; after 7,357 and 1,909).
- Lines: 264 of the man (28,527 to 28,790, one a tick, in order), 168 of the stack (stack.Vince.20, 28,623 to 28,790), 168 ZZD, 168 ZZH, 3 ZZR.
- "waits none" on 264 of 264 of the man's lines.

hand_R (the man's 264 lines):
- NO step over 60. The largest is 57.8 mm on 28,732 (ante.1, vince.action.push-a-bet.2, step 21). Up to 28,700 the largest is 54.2 on 28,648.
- The push: 54.2 (28,648), 52.1 (28,652), 53.7 (28,656), 52.5 (28,660), 52.5 (28,664).
- His actions: idle.0 28,527 to 28,623; top up.0 28,624 to 28,647; ante.1 28,648 to 28,751; idle.0 28,752 to 28,790.
- Second road: steps reckoned again from the places printed: largest 57.87 on 28,732; 0 of 263 differ from the printed step by more than 0.15.
- Second road: the man's 101 lines of 28,600 to 28,700 against the kept print of the OTHER probe on 0743e0b4 (kit/notes/b6759): 0 lines differ.
- Against 796aa9b7 (kit/notes/b7628): 104 of 264 of the man's lines differ, the first on 28,649, the last on 28,752. There the same 57.8 stood on 28,740.

The stack (ZZD, ZZH, stamp lines):
- drawn "stands", hidden, 28,623 to 28,624; "goes" 28,625 to 28,644; "landed" 28,645 to 28,654; "as-the-world" 28,655 to 28,790.
- off the world: more than 0.05 mm on 30 ticks, 28,625 to 28,654; at most 108.1 mm on 28,631; 0.0 on every tick 28,655 to 28,790.
- ZZH: "steps none" 28,623 to 28,624; "touch 9007199254740991 letGo 9007199254740991 alone true" on all 166 ticks 28,625 to 28,790. No hand's steps on any tick.
- stamp: "since undefined known undefined by undefined" on 28,623 and 28,624; "since 28624 known 28624 by top up" on 28,625 to 28,790; cut null to 28,648, cut 28648 from 28,649; way true to 28,654, false from 28,655. It never reads "by ante".
- ZZR: "homeWrist -634.4 810.0 188.7"; "lateOf vince.action.push-a-bet.2 top none | late 0 wayM 0.0 first 3 tail 2" (the probe's l.79 takes the top only from a stamp "by ante"; none was printed); "wrist 28647 -721.8 883.3 -43.1 | to homeWrist 258.3".

OUTCOME A, as B7637 (5) words it: no hand_R step over 60 and the stack as the world from 28,655 to the end: nothing beyond (ii)(b) of 45.127. (ii)(b) is printed again here: the payment goes to the pot alone, no hand's steps, drawn and world both, while he tops up and through his push.
The standing NOT DONE "0743e0b4 counts 78 to 167" is now READ (28,701 to 28,790).
A read: nothing MET, nothing chosen, nothing named, offered or laid. No cause named beyond the print.
NOT MET list: no line added (nothing found beyond "Added 45.127"). Nothing taken off.

## 45.135 B7646 (5:16 AM): reads NAMED before they are made (5:17:10 AM MT)

B7646 (6) grants ONE start: 07307998cb2eca1b0b812caa47e09c7a6c1c002a, the probe 5b900c30..., seed 3, Vince, 28,527 to 28,790. Before the forecast, by file and no launch:
1. git diff --numstat 0743e0b4 07307998, whole and for the files the probe opens: its ten import files, the files its body's names are made in (src/core/world.ts, src/scenes/table/handsteps.ts, src/capture/presets.ts, src/game/events.ts, config/showcase.json), the four rough .glb of the men and public/audio/manifest.json;
2. every name the probe's body and import lines read or set, counted on 07307998 (git show 07307998:file | grep -c -w name), the same list as 45.132; waitingPay under src, config and tests;
3. / free by df -m /, memory by /proc/meminfo, processes by pgrep.
After the start: the print itself (the man's ZZW lines, the stamp lines, ZZD, ZZH, ZZR) by grep and awk; line by line against the kept print of 0743e0b4 (kit/notes/b7644) as the second road.

## 45.136 B7646 (6): the reads of 45.135, and the FORECAST of the ONE start, written before it (5:18:08 AM MT)

(i) git diff --numstat 0743e0b4 07307998 (MEASURED): one line, "2 0 src/main.ts" (two lines added: a comment and "if (mode === "live") await new Promise<void>((r) => setTimeout(r, 0));"). For the files the probe opens (its ten import files, src/core/world.ts, src/scenes/table/handsteps.ts, src/capture/presets.ts, src/game/events.ts, config/showcase.json, public/assets/men, public/audio/manifest.json): 0 lines of numstat. The trees src/scenes, src/core, src/capture, config, public and tests are each ONE hash on both. 0743e0b4 is an ancestor of 07307998 (2 commits between). No file under src or tests of 07307998 imports main (0 by git grep).

(ii) Every name of the probe's import lines and body, counted on 07307998 (MEASURED, git show 07307998:file | grep -c -w name; the list kept as kit/notes/b7646/counts.07307998.txt at fc3fb9cbf279d0ac0d5505dd7dc38cc71c08a5cc): the same 13 files and 113 counts as 45.132; 0 of the 13 lines differ from the counts on 0743e0b4. The four rough .glb and the manifest stand, the same blobs; "hand_R" 1 and "vince.action.push-a-bet.2" 1 in vince-body.rough.glb.
- ONE count of 0: waitingPay (probe l.73), 0 in src/core/world.ts and 0 files under src, config and tests. It is only READ, behind "?? []" (never set): by B7646 (6)(iii) not a stop.

(iii) FORECAST:
- What: 07307998cb2eca1b0b812caa47e09c7a6c1c002a detached; the one untracked probe tests/zz_holdread.test.ts, sha256 5b900c30e4171bfe758199c6d256f3b106a13304835f63288e19edb62272d131 (checked by the script), copied in and taken out after; seed 3, Vince, 28,527 to 28,790. Script: kit/notes/b7646/run.sh.txt at fc3fb9cbf279d0ac0d5505dd7dc38cc71c08a5cc.
- Count of processes: 1 (one vitest run, alone). Beside it one shell loop reads /proc/meminfo and df -m / each second for the lows; no run, no render, no node; it ends with the run. Processes 0 before and after.
- Seconds: 43, low 37, high 52. Bound 65 (timeout 65): past it, stopped and mailed. No retry.
- The lines that carry seconds: the script's own line "exit X seconds S", and vitest's "Duration" line (the second road).
- Floors: ONE read before the start; under 5,000 MB of memory or 1,640 MB on /: not started, mailed. Now: / free 1891 MB, memory 7353 MB, processes 0.
- Outcomes by letter, B7646 (6)(iii): A. the payment goes alone again (ZZH "alone true", no hand's steps). B. a hand's steps carry it (ZZH with a touch and a let go, not alone). C. the man's top up and ante do not fall in 28,527 to 28,790 on that tree. D. anything else. E. red of the probe.
- My forecast: A, and more: every ZZW, ZZD, ZZH and ZZR line the same as in the kept print of 0743e0b4 (kit/notes/b7644), but the two lines that carry seconds of the clock ("SEATED after", "END tick ... after"). Why I forecast it: by (i) the probe opens no file that differs. If a line differs it is said, by tick.
- Either way a read: nothing MET, nothing chosen, nothing named, offered or laid.

## 45.137 B7646 (6): the ONE start is SPENT as granted. Exit 0. OUTCOME A (5:20:01 AM MT)

MEND of 45.136 (ii), my slip in a count: it wrote "113 counts". The list (kit/notes/b7646/counts.07307998.txt) carries 98 counts in 13 files (9, 1, 15, 2, 3, 13, 7, 10, 5, 14, 2, 1, 16). I wrote 113 without counting.

MEASURED (print kit/notes/b7646/c.07307998.s3.Vince.home.txt, 793 lines; lows kit/notes/b7646/c.lows.txt):
- commit 07307998cb2eca1b0b812caa47e09c7a6c1c002a, changes 1 (the one probe, sha256 5b900c30... checked by the script); START 5:18:18 AM, END 5:19:02 AM; ONE process; processes 0 before and after; the probe out, tree clean. No retry.
- exit 0; seconds 43.90 (the script's line; forecast 43, low 37, high 52); vitest's own "Duration 42.85s" ("tests 40.07s"). 1 of 1 test passed.
- Lows in 44 reads a second apart: memory available 6,833 MB, / free 1,894 MB (before 7,362 and 1,908; after 7,358 and 1,908).
- Lines: 264 of the man (28,527 to 28,790, one a tick, in order), 168 of the stack (stack.Vince.20), 168 ZZD, 168 ZZH, 3 ZZR; 774 ZZ lines in all.
- "waits none" on 264 of 264 of the man's lines.

Against the kept print of 0743e0b4 (kit/notes/b7644, 774 ZZ lines), line by line (diff): ONE line differs, "ZZW END tick 28790 after 40.1 s" (there 39.6 s), a line that carries seconds of the clock. Every other ZZ line is the same. The forecast named two such lines; the other ("SEATED after 1.3 s") reads the same in both.

So on 07307998, seed 3, Vince, as on 0743e0b4:
- The payment goes ALONE: ZZH "touch 9007199254740991 letGo 9007199254740991 alone true" on all 166 ticks 28,625 to 28,790 ("steps none" on 28,623, 28,624). No hand's steps on any tick.
- Drawn "stands", hidden, 28,623 to 28,624; "goes" 28,625 to 28,644; "landed" 28,645 to 28,654; "as-the-world" 28,655 to 28,790. Off the world on 30 ticks, at most 108.1 mm on 28,631; 0.0 from 28,655 to 28,790.
- The stamp: "since undefined known undefined by undefined" on 28,623 and 28,624; "since 28624 known 28624 by top up" on 28,625 to 28,790 (cut null to 28,648, cut 28648 from 28,649). Never "by ante".
- His actions: idle.0 to 28,623; top up.0 28,624 to 28,647; ante.1 28,648 to 28,751; idle.0 28,752 to 28,790 (so not outcome C).
- hand_R: no step over 60 on any of the 264 ticks; largest 57.8 on 28,732 (ante.1, vince.action.push-a-bet.2, step 21); by the second road (from the printed places) 57.87 on 28,732.
- ZZR: "lateOf vince.action.push-a-bet.2 top none | late 0 wayM 0.0 first 3 tail 2"; "wrist 28647 -721.8 883.3 -43.1 | to homeWrist 258.3".

OUTCOME A, as B7646 (6)(iii) words it: the payment goes alone again. (ii)(b) of 45.127 is now printed on the joined top: (ii)(c) "07307998: NOT KNOWN by a print" is now KNOWN by this print, for seed 3, Vince.
A read: nothing MET, nothing chosen, nothing named, offered or laid. No cause named beyond the print. FOUND, NOT MENDED.

## 45.138 B7651 (5:23 AM): reads NAMED before they are made (5:24:21 AM MT). No start.

By file on 07307998cb2eca1b0b812caa47e09c7a6c1c002a (git show 07307998:path; grep -n), each line read THIS TURN unless the paper says CARRIED:
1. src/scenes/table/handsteps.ts: stampMove, unstampMove, stampMen, NAMED, mvFromHand, aloneSteps, handStepsOf and what they call;
2. src/scenes/table/index.ts: where stampMen is called and with what; src/scenes/table/money.ts: where the payment's stack is made and sent (pushToPot and what calls it), where a top up is written;
3. src/scenes/table/onmove.ts l.31 to l.46 and l.127 on; src/scenes/table/letgo.ts if stepsOnMove leads there;
4. src/scenes/men/reach.ts (the men's, READ ONLY, nothing typed, nothing sent): the giver of hand steps and the lines that pass a stack by (l.724, l.871 to l.881, l.1053 on); src/core/world.ts for the man's action, actionSince and cut; src/game (the file that writes "top up" and "ante" on a man) to see the order of the two actions;
5. tests that name these lines (grep only, no test run): tests/men.wrists60.test.ts and any test naming stampMen or "top up";
6. the kept prints of seeds 3 and 1987 (kit/notes/b7644, b7646, b7545, b7549, b6759) for the ticks.

## 45.139 B7651 (5): the cause by file, a forecast, three ways, one start named (5:28:07 AM MT). No start. Nothing typed.

All lines below are on 07307998 (the same blobs as 0743e0b4 but src/main.ts) and were READ THIS TURN unless marked CARRIED.

(i) THE CAUSE, by file and line:
1. src/game/game.ts l.449 to l.454 (manAntes): l.451 pay() first, l.454 emits ante_paid after. l.1202 to l.1208 (pay): a man who cannot cover it tops up first; l.1208 emits man_tops_up. So on one tick of the game: man_tops_up, then ante_paid.
2. src/scenes/table/index.ts l.121, l.122: man_tops_up makes bringStacks(..., kind "top_up"): money.ts l.118, l.124 make each new stack at his hand's hold point, in the air (where "man"), on a way to his pile (l.125).
3. index.ts l.107, l.108: ante_paid makes pushToPot(..., kind "ante"). money.ts l.154 takes "the highest first": a stack still at the hold point (y 940.0) is higher than any lying. l.155 toPot (l.252 to l.258) starts its way to the pot on that tick. cards.ts l.111 stamps it (stampMove, handsteps.ts l.347 to l.361): mvKind "ante", mvFirst the tick, from where it lies, l.360 mvFromHand. Print: stack.Vince.20, "first 28623", "from -499.0 940.0 0.0". That .20 is the top up's own first stack: by these lines and the place; no print line names the top up's stacks (the probe prints push kinds only).
4. src/scenes/sal/puppet/respond.ts l.55 gives him "top up" (must), l.41 gives him "ante" (must). Print: top up.0 28,624 to 28,647, ante.1 from 28,648. NOT READ: the line of system.ts that orders the two.
5. WHERE THE STAMP IS SET BY TOP UP: handsteps.ts stampMen (l.406; called index.ts l.357). l.416: the stamp has no action yet. l.417: NAMED (l.389 to l.392) holds gather and pot only, so an ante is "every other kind". l.432: it waits while his action began before first - 1, at most waitTicks (4, CARRIED 45.125). He begins the top up one tick after first, so l.433 to l.436 write mvAction "top up", mvSince 28624, mvKnown 28624.
6. WHERE A STAMP BY ANTE WOULD BE SET: the same l.433 to l.436, and only if "ante" were the action he is doing on the tick the stamp is written. No line asks that a push's stamp carry a push's action.
7. WHY THE ANTE LEAVES IT STANDING: after the writing l.416 is false for good; l.438 writes mvCut alone (28648, when he begins the ante). stampMove is called from cards.ts l.111 only, at a way's start; the stack starts no new way. No line stamps anew.
8. WHY NO HAND'S STEPS: onmove.ts l.42 asks handStepsOf (handsteps.ts l.219 to l.230), which asks the men's giver. src/scenes/men/reach.ts (READ ONLY) l.1054 to l.1057: the clip of the move's action ("top up") has no track, so null; tracks are made at l.408 to l.465 for the names with PUSH_STEPS (l.410). Then onmove.ts l.44: aloneSteps (handsteps.ts l.456, l.457): known 28624 > first 28623: alone, touch and letGo never.
9. The men's file says the same of itself: reach.ts l.798 to l.800, "THE PUSH AFTER A TOP UP (the lead's B843 (3), B926 (2), B965 (1), B1001 (1)): a push clip with no stack on its own move ... (his stacks went with the top up before it). Nothing rides the hand". STATED by the file; those rulings NOT READ by me.

(ii) FORECAST, NOT A FINDING: nothing in 1 to 8 names a man or a seed. game.ts l.1203 is any man; index.ts l.108 any seat but "You". So: the same for Donnie and Vince on any seed where a man cannot cover a payment (ante, bet, call, raise: l.107). Seed 1987, Donnie, 38,868: CARRIED, "steps none" on 0743e0b4 (Added 45.92). Seed 2: no print; where a man tops up there is UNKNOWN. Sal: registerReach is called for Donnie and Vince only (donnie/built/index.ts l.88, vince/built/index.ts l.85); whether Sal has a giver and whether he pays an ante: NOT READ. With no giver l.44 gives null and the stack is drawn as the world sends it: alone too.

(iii) WAYS TO MEND, worded only; none chosen, none typed:
W1. THE HOLD (what the scratch trees try): the table keeps the payment's stack back while he tops up, then stamps it anew by his payment's action so the giver is asked. Lines: money.ts l.149 to l.157 and a step each tick; handsteps.ts after l.440 (a stamp anew); index.ts by l.357; onmove.ts l.44. Could break: the held payments' rows (the stack reaches the pot about 70 ticks later; tests/table.topuphold.test.ts stands on d8ea58d1 only); the wrist's 60 (72.7 on c3d3f898, d8ea58d1; largest 57.8 on 796aa9b7); the men's rise (wrist at the touch y 1,049.3 on 796aa9b7, 852.3 on d8ea58d1); the piles' places (d8ea58d1 lays it on his pile with no hand at it, Added 45.117). The watcher: nothing leaves during the top up; then his hand takes the stack and pushes it (796aa9b7: rides 28,668 to 28,716).
W2. THE STAMP WAITS FOR A PUSH'S ACTION, the world unchanged: handsteps.ts l.432 (or l.389 to l.392). Could break: tests/table.handsteps.test.ts l.254, l.281, l.297 (the stamp's rows); the wrist's 60; the piles' places are untouched. The world still sends the stack on 28,623, so for about 25 ticks the drawn stack stands in the air while the world's goes (the 520.1 mm of 796aa9b7's print is this), and when the action comes the world's way is over (way false from 28,655): what is drawn then is NOT READ. The watcher: a stack hanging at his hand through the top up. The weakest of the three by my reading.
W3. THE TOP UP'S OWN HAND BRINGS IT (the men's file; I type nothing there and send him nothing): the top up's clip is given steps for the stack it brings out, so the stamp "by top up" finds a track. Lines: reach.ts l.408 to l.465, l.798 on, l.1054 to l.1057. Could break: tests/men.reach-aftertopup.test.ts; the wrist's 60; the men's rise; the held payments' rows untouched (the world unchanged). The watcher: the stack comes out with his hand and goes from it; the push after stays the body's alone.

(iv) THE ONE START I WOULD NAME NEXT (not asked now): 07307998, the probe 5b900c30, seed 1987, Donnie, 38,860 to 38,980 (the span and bound of the kept reads of that seed). ONE process. Bound 82. Seconds 54, low 48, high 62 (kept: 55.08, 53.47). Lows: memory 6,750 MB (6,600 to 6,900), / 1,885 MB (1,870 to 1,900). It tries (ii) on the joined top for another man and seed. A. Donnie's payment after his top up goes alone, stamped by top up. B. a hand's steps carry it. C. no top up of his in the span. D. anything else. E. red of the probe. Forecast: A.

## 45.140 After B7651's mail (5:29:48 AM): the NOT READ lines of 45.139, reads NAMED before they are made (5:31:00 AM MT). No start. Nothing typed.
The mail said "24 lines" of 45.139: counted since by a second road (git diff --stat b24db567 53bcafc4: 24 insertions; wc -l of the draft: 24). It stands.
Reads to be made now, on 07307998, writing nothing, no start, no file of a head, nothing under references/approved:
R1. src/scenes/sal/puppet/system.ts and src/scenes/sal/puppet/respond.ts (and actions.ts if they send me there): the line that orders a man's two actions when man_tops_up and ante_paid fall on one game tick (NOT READ in 45.139 (i)).
R2. src/scenes/sal/built/index.ts, by rg for registerReach, reach and giver alone (no line of a head read); src/game/game.ts and src/game/events.ts for who pays an ante and who can top up (NOT READ in 45.139 (ii): Sal).
R3. src/scenes/table/onmove.ts and handsteps.ts once more for what is drawn when the stamp's action comes after the world's way is over (NOT READ in 45.139 (iii) W2).
The answers go under this heading in a line of their own. No bar MET; nothing named, offered or laid.
R4, NAMED before it is made (5:32:21 AM MT): src/scenes/men/reach.ts on 07307998, l.795 to l.881 and l.1053 to l.1068, READ ONLY, nothing typed there and nothing sent: whether the giver gives a hand's steps to a push ("ante") that follows a top up (for W2). And my own kept print kit/notes/b7628/c.796aa9b7.s3.Vince.home.txt, its ZZD lines.

## 45.141 The NOT READ lines of 45.139, read on 07307998 (5:33:12 AM MT). No start. Nothing typed. One slip of mine in W2, mended here.
R1, READ: THE ORDER OF HIS TWO ACTIONS. src/scenes/sal/puppet/system.ts l.625 to l.627: what happened this tick goes to his inbox in the game's order (man_tops_up, then ante_paid: game.ts l.1208 before l.454). l.699: each "must" answer joins musts in that order (respond.ts l.55 "top up", l.41 "ante", both must). l.735 STATES: "Two of them on one step (he tops up, then he calls) are done one after the other." l.739 the run in that order; l.738 their seconds are squeezed; l.749 to l.751 the first starts and the rest waits in his queue (l.747 if he is inside a built row of the game: all wait); l.754 to l.757 the next starts when the one before is over. The print agrees: top up.0 28,624 to 28,647, ante.1 from 28,648. So by file the ante cannot be his action on the tick the stamp is written.
R2, READ: SAL. src/game/numbers.ts l.67: the men in order are the config's order but "You" (config/showcase.json l.551 on: Donnie, You, Vince, Sal; l.557 dealer Sal); game.ts l.443, l.449: each of them antes; l.1203: any man tops up. So Sal antes and can top up, by file. registerReach( is called under src in three files: donnie/built/index.ts l.88, vince/built/index.ts l.85, men/nightwrists.tool.ts l.75 (a tool); src/scenes/sal/built/index.ts holds 0 lines with registerReach, giver or reach. So by file Sal has no giver: onmove.ts l.162 and l.44 give null and his stack is drawn where the world has it. FORECAST, NOT A FINDING: Sal's payment after a top up goes as the world sends it, with no hand's steps; where his stacks are made and what draws them then NOT READ. No print of Sal.
R3 and R4, READ: W2, WHAT IS DRAWN. MY SLIP: 45.139 and the mail of 5:29:48 AM said of W2 "a stack hanging at his hand". By file it is not drawn: onmove.ts l.161, l.162: a thing whose man's action is not written, at a seat with a giver, is "stands" at its from place and hidden when notOutYet (l.157: kind top_up, or mvFromHand, written by handsteps.ts l.360 for a stack made in the air). When "ante" is then written, the men's giver (reach.ts l.1054 to l.1068, READ ONLY) finds the push clip's track and gives a touch and a let go; onmove.ts l.184 keeps it hidden while it stands; then it rides, goes and lands; l.168, l.169: after its landing, with the world's way over, it is drawn as the world has it. FORECAST for W2, NOT A FINDING: nothing is seen of the stack from the top up's start until his push's hand has it; then it rides his hand to the pot; the world has had that stack in the pot since its own way ended (28,655 on seed 3), so the pot's count runs ahead of the picture by the length of his push. "The weakest of the three by my reading" in 45.139 is WITHDRAWN: no way is ranked.
The nearest print is of scratch and of another way: 796aa9b7 (it holds the stack back and stamps anew), its ZZD lines counted now: stands hidden 28,623 to 28,624; goes 28,625 to 28,644; landed 28,645 to 28,648; stands hidden 28,649 to 28,667; rides 28,668 to 28,716; goes 28,717 to 28,726; landed 28,727 to 28,739; as the world 28,740 to 28,790. MEASURED on scratch; it calls no bar MET and says nothing of W2 but that a stamp "by ante" is given steps (rides from 28,668).
Still NOT READ: where sound or the pot's count is asked on the world's landing; the lead's B843, B926, B965, B1001. No bar MET; nothing named, offered or laid; no way chosen.

## 45.142 B7657 (6:14 AM): the gates and the FORECAST of the ONE start, and the reads NAMED, before any is made (6:15:26 AM MT).
MY MISS: no beat between dc0af90b (5:33:56 AM) and efac7129 (6:14:21 AM): 40 minutes; I had ended my turn after the mail and stood. Said, not mended after the fact.
THE START (B7657 3): ONE start of ONE process (count of processes: 1), no second, no retry. Tree 07307998cb2eca1b0b812caa47e09c7a6c1c002a, detached, clean but the probe's throwaway copy tests/zz_holdread.test.ts (out again after). Command: ZZ_SEED=1987 ZZ_MAN=Donnie ZZ_FROM=38860 ZZ_TO=38980 NO_COLOR=1 timeout 82 npx vitest run tests/zz_holdread.test.ts. The script is kit/notes/b7657/run.sh.txt (the script of B7646 with the seed, the man, the span and the bound changed and no other line). pgrep 0 before and after; floors 1,640 MB on / and 5,000 MB of memory in one read; now / 1,889 MB, memory 7,362 MB.
THE PROBE: /dev/shm/b7641/zz_holdread.test.ts, sha256 re-read now 5b900c30e4171bfe758199c6d256f3b106a13304835f63288e19edb62272d131, 104 lines (kept at fb38bdfc, kit/notes/b7641/zz_holdread.test.ts.txt).
THE NAMES: the tree and the probe are those of B7646 by hash, so the counts of kit/notes/b7646/counts.07307998.txt stand (98 counts in 13 files; one 0: waitingPay in src/core/world.ts, read behind "?? []", let stand by B7644 and B7646). Counted anew now by a second road (git show | rg -o -w | wc -l) for the names this man's branch of the probe takes: joinDonnie 1, seatDonnie 2, reachDonnie 2 (src/scenes/donnie/built/man.ts); Donnie 2 (src/game/events.ts); homeWrist 2, lateOf 5 (src/scenes/men/reach.ts); waitingPay 0 (src/core/world.ts). They agree with the kept file. NOT KNOWN before the start: this probe (5b900c30) has not been run with ZZ_MAN=Donnie; the kept reads of this seed (55.08 s on 9bb19190, 53.47 s on c3d3f898) were of another probe.
FORECAST (the lines that carry seconds: this one). Seconds 54, low 48, high 62; bound 82. Lows: memory 6,750 MB (6,600 to 6,900), / 1,885 MB (1,870 to 1,900). Exit 0.
OUTCOMES: A. Donnie's payment after his top up goes alone (steps none or alone true), its stamp "by top up". B. a hand's steps carry it. C. no top up of his in the span. D. anything else. E. red of the probe. FORECAST: A.
READS NAMED for B7657 5, to be made after the start, writing nothing, no file of a head, nothing in references/approved:
(i) by rg and then by line on 07307998: src/sound (not its sounds' files), src/ui, src/scenes/table (index.ts, money.ts, cards.ts), src/game, src/core/world.ts: where the sound of a stack's landing and the pot's count shown take the world's landing.
(ii) git grep on 07307998 and on this branch under kit/notes and src for B843, B926, B965, B1001.
(iii) tests/ on 07307998 by rg for the names W1 and W2 touch (pushToPot, bringStacks, stampMen, mvAction, mvSince, mvKnown, top up, top_up), then the rows by name; and my own paper for the rows counted red on the trial trees.
(iv) src/scenes/table/money.ts, index.ts, onmove.ts and whatever draws a stack with no steps; src/scenes/sal/puppet/actions.ts and respond.ts for Sal's top up and ante; src/scenes/sal/built/index.ts by rg only for the names found.
No bar MET; nothing named, offered or laid; no way chosen.
THE START IS SPENT (6:19:54 AM MT): exit 0, 58.20 s, lows 6,827 MB and 1,892 MB, pgrep 0 before and after; its read follows in 45.143. One more read NAMED before it is made: src/scenes/sal/built/handsteps.ts on 07307998 (not a head's file; a grep of registerHandSteps under src found it at l.316, which my 45.141 R2 missed) and the lines under src that call what it exports; tests/scene.sal.handsteps.test.ts l.186 and the tests' rows named by the grep of (iii).

## 45.143 B7657: the ONE start's read, and (5)(i) to (iv) by file (6:21:47 AM MT). One start spent, no second. Nothing typed under src, config or tests.
THE START, MEASURED: 07307998, probe 5b900c30, seed 1987, Donnie, 38,860 to 38,980; ONE process; START 6:15:37 AM, exit 0, 58.20 s (forecast 54, 48 to 62; bound 82); lows in 58 reads: memory 6,827 MB (forecast 6,600 to 6,900), / 1,892 MB (1,870 to 1,900); pgrep 0 before and after; the probe out again, status 0. Print kit/notes/b7657/c.07307998.s1987.Donnie.home.txt (2,228 lines, 2,209 ZZ lines; 1 test passed), lows kit/notes/b7657/c.lows.txt, script kit/notes/b7657/run.sh.txt.
OUTCOME A by its words (steps none; the stamp "by top up"), with a difference from seed 3 that I did not forecast:
- His actions: idle.0 to 38,867; top up.0 38,868 to 38,891; call.0 38,892 to 38,975; idle.0 to 38,980. waits none on 121 of 121.
- The payment is a call of FOUR stacks (stack.Donnie.20 to .23, kind call, nth 0 to 3 of 4), first 38,868, all four from 497.0 940.0 0.0 (one place in the air, 222.0 mm from his wrist). Their stamp: unwritten on 38,868; "since 38868 known 38868 by top up" from 38,869 (cut null to 38,892, cut 38892 after); never "by call".
- "steps none" on every ZZH line of the four; "alone true" on 0 lines ("alone false" 242). Drawn: "stands hidden true" on 38,868; "as-the-world hidden false" on 38,869 to 38,980 (112 ticks each); off the world 0.0 on every tick. So here the four are drawn where the world sends them: they show in the air on 38,869 and go to the pot while he tops up; the world's ways end on 38,898, 38,902, 38,907, 38,908; his call begins on 38,892. His wrist is 222.0 to 808.6 mm from them on 38,869 to 38,908. The largest step of a stack drawn 44.0 mm.
- hand_R: no step over 60 (0 of 121); the largest 54.5 on 38,908. A second road for that number, CARRIED, of another tree: kit/notes/b7207/facts/k.men.reach.out.txt l.26 (fe5aba7b): "longest step 54.5 mm (seed 1987 tick 38892 donnie.action.call.1 ...)".
- WHY "as the world" and not "alone", by file (READ in 45.139): his top up began on the move's first tick (38,868 = 38,868), so known is not over first, handsteps.ts l.457 gives null and onmove.ts l.44 with it; on seed 3 Vince's began one tick after (28,624 over 28,623). The print holds no more of the cause than that.
- The print's ZZR lines 2 and 3 are of names fixed for Vince in the probe (l.90, l.98, l.99: his clip, tick 28647): not read as Donnie's. Its line 1: homeWrist 595.2 812.0 -148.2.
(i) SOUND AND THE POT'S COUNT, READ on 07307998. SOUND: it does not take the world's landing. src/sound/system.ts l.216 to l.220 (stepGame): one sound for each of world.game.happenings; l.197, l.198: ante_paid gives money.push at the seat; l.199 to l.202: a move that is no check or fold gives money.push. The world's landing of a pushed stack is a "landed" row of speed 0 (table/cards.ts l.368) and table/moneydrop.ts l.24 passes over speed 0 (its head, l.6 to l.8, STATES so). So the push's sound is on the game's tick of the payment, today and under W1, W2 or W3 alike; no way moves it unless the sound's line is changed (not mine). On seed 3 that tick is 28,623 by the stamp's first (the sound's own tick is NOT PRINTED): today 25 counts before his push's action begins (28,648) and 22 before the drawn stack is landed (28,645). FORECAST under W2 by the scratch print's ticks (796aa9b7: touch 28,668, landed 28,727): 45 counts before his hand has it, 104 before it lands. On seed 1987: 38,868, 24 counts before his call begins. THE POT'S COUNT: I find no line that shows a count from the world's things: potOf( is called at table/money.ts l.253, l.285 and table/index.ts l.170 only; a stack is the pot's from its way's START (money.ts l.255), not from its landing. The game's own count (potStacks, potDollars) is read in game/events.ts, game.ts, referee.ts, transcript.ts, talk/adapter.ts l.118 and capture/pagewords.ts l.41 (6 files by grep under src but src/hands and src/shop, NOT SEARCHED): it is the game's, from the payment's tick. MY WORDS MENDED: "the pot's count runs ahead of the picture" (mail of 5:33) was loosely said: what runs ahead under W2 is the world's stack, the pot's from 28,623 and lying there from 28,655, 72 counts before the drawn landing; and the game's count, from 28,623. Whether pagewords.ts l.41 is shown in the room NOT READ.
(ii) B843 (3), B926 (2), B965 (1), B1001 (1): the rulings' own words are NOT FOUND under kit/notes on 07307998 (0 files for each) nor on this branch but where my own paper quotes reach.ts. What is held: B843 (3): tests/men.reach.test.ts l.124 "A way whose stacks carry another action than his has no reach yet (B843 (3)) and is counted in the log" (l.95 prints it); kept prints on this branch, kit/notes/b7207/facts/k.men.reach.out.txt l.25, l.26 (fe5aba7b): such ways Vince 1, Donnie 2, their steps over 60 mm 0. B926 (2): src/scenes/men/reach.ts l.100 "The way over the table's edge (the lead's B926 (2)), for a hand that comes into a push from under the" (the rest NOT READ). B965 (1): reach.ts l.798 alone. B1001 (1): reach.ts l.107 "Where no stack is under the hand of a push clip come into from a top up, the pads' lowest point rides this far over the table's top, metres (B1001 (1))". So a test of record already counts this very case as "no reach yet", with no bar on it.
(iii) THE ROWS OF RECORD W1 AND W2 WOULD BREAK: UNKNOWN as a count: none was run (the 14 test files stand not granted; on scratch only tests/table.topuphold.test.ts, 7 of 7, 45.87). COUNTED BY READING: 25 files under tests hold one of ten names (top up, top_up, man_tops_up, pushToPot, bringStacks, stampMen, mvAction, mvKnown, aloneSteps, mvFromHand); in 16 of them read by row, 18 rows in 9 files hold a name. MY SLIP: 45.139 said W2 could break tests/table.handsteps.test.ts l.254, l.281, l.297. Read now: l.254 is a gather and l.281 a pot (kinds that wait already): untouched by W2. l.297 "every other kind is written as before: the action he began on the move's first tick or after, or what he is doing when the wait is over": its one case (a raise; idle, then "raise" on 4002) would stand, 2 expects, but its name's last words would no longer be true of a push. For W2 beyond that: tests/men.reach.test.ts l.128 would be asked of ways it now leaves out (l.124), UNKNOWN; tests/men.moneyhand.test.ts l.425 "no stack arrives later than the hand is late ..." UNKNOWN. For W1 (the world changes: the pot has the stack about 70 counts later): the rows that read the world's money by tick: tests/scene.sal.money-top-landing.test.ts l.34, tests/men.moneyhand.test.ts l.425, tests/men.reach.test.ts l.128, tests/table.cards.test.ts l.380, and the helpers of table.twonights, table.potfree, table.dynamics, table.answertaken, table.touchtick, table.touchlate (names outside a row, NOT READ by row): each UNKNOWN until run. tests/men.reach-aftertopup.test.ts l.38 (one row a man, "a push with no stack on its move, begun as a cut over his top up (B1949 (2), B2010 (4))") draws clips, not a night: by reading untouched by W1 and W2, and its ground is gone under W1 (the push then has a stack).
(iv) SAL TODAY, BY FILE. MY SLIP: 45.141 R2 and the mail of 5:33 said "by file Sal has no giver". WRONG: I grepped registerReach and one file. src/scenes/sal/built/handsteps.ts l.314 to l.316 registers a giver for "Sal" (registerHandSteps) and src/scenes/sal/built/index.ts l.83 to l.85 calls it. READ now: his giver gives his top up's stacks (kind top_up) a hand's steps (l.276 to l.284: "stack stays hidden until wallet_out, then rides to chips_grab on Sal's money pile"); for a push kind (ante, bet, call, raise) it gives steps only under a push, call or raise clip (l.246 to l.252: else null). FORECAST, NOT A FINDING, no print of Sal: when Sal cannot cover a payment the game sends man_tops_up, then the payment, on one tick (game.ts l.1203 to l.1208); the payment takes the highest stack, one still in the air (money.ts l.154), and it is stamped anew as the payment's (cards.ts l.111), then written "by top up" (handsteps.ts l.432 to l.436); Sal's giver gives null for it (l.246 to l.252: the clip is his top up's); so it goes with no hand's steps: alone from the tick his action was written if that is after its first tick (as Vince's on seed 3), or as the world sends it (as Donnie's here). The watcher: his other top up stacks come out with his hand and ride to his pile; the payment's stack shows in the air by his hand and goes to the pot by itself while he tops up; then his push plays with nothing in the hand; money.push sounds on the payment's tick. tests/scene.sal.handsteps.test.ts l.186 ("hand.whole ... seeds 2, 5, 9: Sal's ante, bet, call, raise, fold, top_up have 0 noSteps ...") is of three seeds of a hand: whether Sal tops up before a payment in them NOT READ.
THE LEAD'S LEAN ("the top up land whole and then his hand push the payment, with sound and count not ahead of the picture"), said against the files, no way chosen: it is not wrong by anything I read. It asks three things at once: (1) the payment's stacks do not leave the air (W1 holds them back; W3 lets the top up's hand bring them; W2 alone does not, the world's stack still goes); (2) his push finds them and carries them (the stamp anew, on scratch 796aa9b7 "by ante" rides from 28,668); (3) the sound: today it is on the game's tick, 24 or 25 counts before his push begins on these two prints, and under any of the three ways it stays there unless src/sound/system.ts l.197 to l.202 is changed or the game sends the payment later: neither is mine. On Donnie four stacks are in it, not one.
No bar MET; nothing named, offered or laid; no way chosen.

## 45.144 B7663 (6:27 AM): reads NAMED before they are made (6:28:16 AM MT). No start. Nothing typed.
A loop on my machine (/dev/shm/b7657/beat.sh, started 6:23 AM) keeps the beat while I stand: nine beats at most, 15 minutes apart, each saying it is the loop's; not yet said to the lead; it goes in this turn's mail.
Reads to be made now, on 07307998 unless said, writing nothing, no file of a head, nothing in references/approved, nothing fetched of another builder's branch:
(i) T2: src/scenes/table/index.ts l.100 to l.130, money.ts l.100 to l.160 and what they call (cards.ts startPath and its path's ticks; layout or config numbers they read, by rg); config/showcase.json by rg for those numbers (read only); tests/ by rg for bringStacks, top_up, man_tops_up and the rows' titles.
(ii) my own paper and prints (45.87 on, kit/notes/b7628, b7604, b7549) for what W1 holds on scratch.
(iii) src/scenes/sal/built/handsteps.ts whole (not a head's file) and the names it sends me to under src/scenes/sal/puppet (keys of a clip: by rg); src/scenes/men/reach.ts by rg for top up alone, READ ONLY.
(iv) my own paper for "the 14 test files" and the kept seconds of each; package.json and vite.config.ts by rg (read only) for how a list of files is run.

## 45.145 B7663 (7) answered on paper: T2 by file; W1 with T2; Sal's way; the ONE start named (not granted). No start. Nothing typed.
All READ on 07307998 unless said; every "would" is a FORECAST by file, none run. No bar MET. Nothing named, offered or laid.
(i) T2 BY FILE. What the men's builder names is there: table/index.ts l.121, l.122 (man_tops_up calls bringStacks with kind "top_up", count = dollars / stackValue: 200 / 10 = 20 stacks by config/showcase.json l.542, l.604 and game/numbers.ts l.59, l.94); money.ts l.125 (each stack's way: delay 1 + n * 4, waits with the man, stamped by the top up). With them: l.118 and l.124 (each stack is made at his hand's hold, where "man"); the last delay is 1 + 19 * 4 = 77 and a way was 30 counts on the kept print (38,869 to 38,898), so 107 to 108: the men's "count 108" agrees. bringStacks is also breakRoll's (l.141) and pushToPot's (l.152), so T2 cannot be a change of l.124, l.125 for all: it takes the kind (by.kind top_up) or a call of its own. TWO FORMS. T2a, made at rest: as makeMoney does at the night's start (l.92 made on the felt at its spot, l.94 layAt): no way, so no stamp (cards.ts l.111) and nothing for onmove.ts l.157 to hide. T2b, ways kept but ended: all begin on delay 1 and each way no longer than the top up's counts less one; the way's seconds are the shared PATH numbers (cards.ts l.76 to l.92), so a number of its own would be new, and 20 stacks are then in the air at once with his hand not at the piles (CARRIED: steps 0 to 5). WHAT A WATCHER SEES under T2a: on the top up's first count 20 stacks are on his piles at once, no way drawn, no hand at them: they do not land, they are there. Under T2b: 20 stacks fly together and are down before his next action. T2 ALONE DOES NOT KEEP THE PAYMENT BACK: the game pays on the top up's own tick (kept print: first 38,868 for all four), pushToPot l.154 takes the highest and l.155 sends them at once, stamped by the top up; so under T2 alone the hold stays as it is (Donnie as the world, Vince alone), only from the pile and not from the air. "Moves no count": by file true of the game's and the pot's count (l.255 unchanged). SAL: his giver brings his top up's stacks by hand (sal/built/handsteps.ts l.276 to l.284), so T2 for all would take his top up's moves away; T2 for Donnie and Vince only leaves his rows alone.
ROWS T2 WOULD BREAK, by title, BY READING, none run. If laid for Donnie and Vince only: none found that must break; UNKNOWN until run: tests/table.twonights.test.ts l.130 "night two ... has the steps and the drawn places of night two played alone; 0 stacks stand drawn over N mm up" (reads every stamped thing on every tick; both nights change alike); tests/men.moneyhand.test.ts l.425 "no stack arrives later than the hand is late ..."; tests/table.dynamics.test.ts l.460 to l.476 (a top up of 3 stacks; its row's title NOT FOUND by my grep); tests/table.perf-and-culling.test.ts l.271 (a top up for Sal; title NOT FOUND). If laid for Sal too: tests/scene.sal.money-top-landing.test.ts l.34 "row 1, the eight stacks of seed 1987's top up at tick 81,756: the top moves in no tick by more than the tallest's height over its path's ticks, and never goes down" (its ground is stacks on ways); the money's rows of tests/scene.sal.body-wholestep (5 mm, STATED by that file's head, NOT READ); tests/scene.sal.handsteps.test.ts l.186 "hand.whole TIER seeds 2, 5, 9: Sal's ante, bet, call, raise, fold, top_up have 0 noSteps, 0 leftEarly, 0 over60" (UNKNOWN: whether it asks for a top_up move was not read). Untouched by reading: tests/men.reach.test.ts l.218 in the row l.199 (asks the giver only); tests/men.reach-aftertopup.test.ts l.38 (draws clips); tests/game.rules.test.ts l.1168, tests/game.sim.test.ts l.249 (the game's); tests/scene.sal.ended-pace.test.ts l.70, l.79 (the body's clip); the case at tests/scene.sal.handsteps.test.ts l.109 (a made move, no night).
(ii) W1 AND T2 AGAINST THE LEAN'S FIRST HALF ("the top up land whole and then his hand push the payment"). T2 gives "whole before the push"; under T2a it does not land, it is there. W1 gives "then his hand push the payment" (scratch 796aa9b7, seed 3 Vince: hidden 28,649 to 28,667, rides 28,668 to 28,716, landed 28,727 to 28,739). Neither alone gives both. Together: W1's held stacks lie at rest on the pile where the world has them, so W1 needs no place in the air and no laying of its own (d8ea58d1's laying falls away; how many of W1's 340 added lines in 5 files go is NOT COUNTED). THE WRIST: 57.8 mm largest step on 796aa9b7 (no laying), 72.7 mm on d8ea58d1 (laid place); with T2 the stack is on a pile 20 stacks fuller, which is nearer the laid case: the men's "larger lift"; UNKNOWN in mm, the 60 stands, FOUND, NOT MENDED. ORDER I WOULD LAY, nothing chosen: 1. T2a for Donnie and Vince (alone it mends nothing and should be said so); 2. W1's hold and the stamp anew over it; 3. the wrist measured against 60 on seed 3 Vince and seed 1987 Donnie before any word of MET; 4. the sound, by its owners. W1 is typed only on the base 0743e0b4 (796aa9b7, d8ea58d1), not on the joined top 07307998.
(iii) SAL'S WAY FOR A TOP UP, from sal/built/handsteps.ts (317 lines, read whole), and what of it could serve Vince and Donnie. (a) His holds' places are baked ahead for every step of every tracked clip (l.47 to l.60 the list, with "sal.action.top-up-his-money."; l.108 on). (b) The clip's own keys give touch and let go: wallet_out and chips_grab (l.276 to l.284); the keys come from his record (l.14, l.73, l.193; that file NOT OPENED). (c) THE SQUEEZE (l.165 to l.172): where the keys lie past the action's 0.9 s, the clip is read faster (kEff = least of k and squeezeTicks / letGoStep) so touch and let go fall inside the action's own counts, "in lockstep with" his body's pace (STATED by the comment; top-up-his-money.1: 16 and 24). (d) touch = the later of the move's first and the keyed tick, let go = the later of touch and its keyed tick: a stack whose way begins after the let go is let go on its first tick, so his way too does not carry 20 stacks that leave 4 counts apart to count 77. Kept print (fe5aba7b, a made move of 1 stack): top_up v0 longest 52.7 mm, 0.93 s. WHAT COULD SERVE: the squeeze is a FIFTH thing beside his four: read the men's top-up clip faster so the step where the hand is at the pile (14; 16 to 19) falls inside the 24 counts, in place of an action of 60 to 68 counts; it moves no count of the night. Its cost: the hand goes those steps in 24 counts; the wrist's step against 60 is UNKNOWN. And one thing in my lines: with a hand that brings the top up, money.ts l.125's 1 + n * 4 could be one delay for all, so all 20 are one move in the hand and none leaves after the let go. The giver's answer for a top_up and the body's pace are the men's (reach.ts l.1053 to l.1068; tests/men.reach.test.ts l.218 pins null today): not mine, nothing sent. Where the men's clips keep keys: NOT READ (not named in 45.144).
(iv) THE ONE START THAT WOULD COUNT THE ROWS UNDER W1: NAMED, NOT GRANTED, NOT RUN. Tree: 796aa9b7652f2cbfdad916f7e531ca1cb981db65 (W1 on 0743e0b4: 5 files, 340 lines added, 8 taken, by git diff --stat). Command, ONE process tree (vitest's main and one worker at a time; no browser, no render, no build): timeout 2400 env NO_COLOR=1 npx vitest run --no-file-parallelism --maxWorkers=1 and 14 files: tests/men.moneyhand, men.reach, table.twonights, table.touchlate, scene.sal.handsteps, table.touchtick, table.handsteps, scene.sal.money-top-landing, table.cards, table.potfree, table.dynamics, table.answertaken, men.reach-aftertopup, table.topuphold (.test.ts each; all 14 on the tree, none in the browser list, by rg). By vite.config.ts l.283 to l.291 a night file named on the line (scene.sal.handsteps, l.266) puts all in the project unit, which runs files side by side: hence the two flags; vite.config.ts is not touched and no timeout is changed. GATE: the two flags read in npx vitest --help first; if either is absent, no start, mail. Also pgrep 0, / at 1,640 MB or more, memory 5,000 MB or more, tree clean. FORECAST: seconds: the first seven carry kept seconds (fe5aba7b, one file a process): 479.59, 328.61, 201.18, 103.64, 78.953, 46.539, 43.940 = 1,282.452 (summed twice: by hand and by bc); the other seven carry NO seconds (no kept print): UNKNOWN. Bound 2,400 s: the kept sum and 37 it lines x 30 s for the seven unknown (1,110); a guess, not a ceiling, since an it line in a loop is more than one row. Lows: memory no lower than 6,800 MB (kept: 6,827 and 6,911); / no lower than 1,860 MB (now 1,888). Rows: UNKNOWN; I forecast no number. OUTCOMES: A exit 0: no red in the 14 files on 796aa9b7. B exit 1: the reds by file, line and number; none is called W1's, since the same list has no print on 0743e0b4 (a second start, not named here). C exit 124: the bound; stop and mail. D anything else. WHAT IT CANNOT SAY: W1 on 07307998 (not typed there); T2 (not typed anywhere).
MY SLIP in 45.145 (i), mended here, said in the mail: "a way was 30 counts on the kept print (38,869 to 38,898)" is not a top up's way to a pile: the four stacks on that print are the payment's, on their way to the pot. The length of a top up's way to his pile is NOT MEASURED by me. What stands: the last delay 77 by file; 30 ticks a way is STATED for Sal's top up by the head of tests/scene.sal.money-top-landing.test.ts (l.4, l.5); 77 + 30 = 107, beside the men's CARRIED 108.

## 45.146 B7668 (6:43 AM): the reads NAMED and the ONE start's FORECAST, before either. Nothing typed under src, config or tests.
THE START (granted at B7668 6, as named in 45.145 (iv)): script kit/notes/b7668/run.sh.txt (run from /dev/shm/b7668/run.sh). Tree 796aa9b7652f2cbfdad916f7e531ca1cb981db65, clean, no probe (so no probe's sha256 and no names of a probe). COUNT OF PROCESSES: ONE start; vitest's main and one worker at a time; beside it one shell loop that reads memory, df -m / and the count of vitest processes each second (no node); no browser, no render, no build. Command: timeout 2400 env NO_COLOR=1 npx vitest run --no-file-parallelism --maxWorkers=1 and the 14 files of 45.145 (iv). GATES in the script: HEAD is 796aa9b7 and status empty; pgrep 0 for vitest, still-file, chrome, tsc --noEmit, vite build, playwright; / 1,640 MB or more and memory 5,000 MB or more; vitest's help holds fileParallelism and maxWorkers. Any gate not held: NOT STARTED, mail. Under 1,600 MB on / the loop ends the run (the stop). No retry.
READ BEFORE THE START (named here): npx vitest --help (writes nothing) and node_modules/vitest by rg for fileParallelism, to know that --no-file-parallelism is that flag's "no" form; if it is not, no start, mail.
FORECAST. LINES THAT CARRY SECONDS (kept, fe5aba7b, one file a process): men.moneyhand 479.59, men.reach 328.61, table.twonights 201.18, table.touchlate 103.64, scene.sal.handsteps 78.953, table.touchtick 46.539, table.handsteps 43.940; sum 1,282.452. LINES THAT CARRY NONE: scene.sal.money-top-landing, table.cards, table.potfree, table.dynamics, table.answertaken, men.reach-aftertopup, table.topuphold: UNKNOWN. The whole: between 1,283 and 2,400 s is all I forecast; the bound 2,400 is a guess. Lows: memory no lower than 6,800 MB; / no lower than 1,860 MB. Vitest processes at once: 2 at the most by the flags (main and one worker); with npx's and timeout's own lines the pgrep count may read higher: NOT KNOWN ahead, it will be printed. Rows red: no number forecast. OUTCOMES: A exit 0; B exit 1, reds by file, line, number, none called W1's; C exit 124, the bound; D anything else, with THE STOP said if it was that.
READS NAMED for B7668 5, on 07307998 unless said, writing nothing, no head's file, nothing in references/approved, no fetch of another builder's branch: (i) src/scenes/table/onmove.ts whole (mine) and what landingOf calls in handsteps.ts, money.ts, cards.ts; tests by rg for landingOf and for the rows of table.handsteps, table.fansteps, table.touchlate, table.touchtick, table.turnshort, table.twonights (counts of it lines). (ii) src/scenes/men/reach.ts by rg for PUSH_STEPS and its branch for a top up, READ ONLY; table/handsteps.ts l.117 to l.230, l.389 to l.460; money.ts l.116 to l.130. (iii) src/game/game.ts l.440 to l.456 and l.1195 to l.1210, the game's event types by rg for man_tops_up and the payment's kinds; src/sound/system.ts l.190 to l.220 (read before, 45.143).

## 45.147 B7668 5 answered on paper, by file, while the ONE start runs (begun 6:45:08 AM on 796aa9b7; this commit is made by plumbing, the working tree is not touched). Nothing typed under src, config or tests.
All READ on 07307998 by git show; every "would" is a FORECAST, none run. No bar MET. Nothing named, offered or laid.
BEFORE THE START, READ: vitest 4.1.12's help l.53 "--fileParallelism ... Use --no-file-parallelism to disable (default: true)" and l.54 "--maxWorkers <workers>": both flags are in the help by its own words; the gate held. (The rg in node_modules printed nothing and was not needed.)
(i) THE HEIGHT LAID AHEAD, as onmove.ts's owner. WHAT IS THERE: l.31 landingOf: a thing on a way has its landing place from pathAt(list, t, pathEnd(t)) (cards.ts l.171, l.179), and pathAt reads the pile under its end FROM THE WORLD AS IT IS ON THAT TICK (cards.ts l.198 to l.203; things.ts l.446 pileAt), so a stack bound for a place another stack will reach first has a landing place one stack too low until that other lands. landingOf is called at l.40 (stepsOnMove) and l.82; it is in no other file under src or tests (git grep: 3 lines, all onmove.ts). Its place is the move's `to` (handsteps.ts l.460 on, moveOf), and `to` is in the key the givers' answers are kept by (handsteps.ts l.205, keyOf) and is where the drawn thing goes after the let go (l.305 to l.316). So today, on the tick the earlier stack lands, `to` changes, the key changes, the giver is asked anew and the drawn way's end steps up by a stack's height. WHAT IT WOULD MOVE IN MY ROWS: the `to` of every stamped stack that lands on one not yet there, from its first tick; the giver's answer then has one key for the whole move. His counts of rows agree with mine by it lines on 07307998: table.handsteps 14, table.fansteps 6, table.touchlate 6, table.touchtick 3, table.turnshort 1, table.twonights 1 (31). Which of the 31 would go red: UNKNOWN, none run; by reading only rows that hold a landing height in a number or draw several stacks to one place can. AGAINST T2a AND W1: it stands against neither. No line is shared: W1 on 796aa9b7 is in cards.ts, handsteps.ts, index.ts, money.ts and a test, not in onmove.ts. T2a takes the top up's 20 ways away for Donnie and Vince, so for them nothing is left to lay ahead at a top up; Sal's top up keeps its ways (one stack every 4 counts to two piles) and is the case it serves most. A stack W1 holds back has no way while held, so l.31's second arm gives where it lies: untouched. WHAT I WOULD WANT MEASURED FIRST, in this order: 1. THE COST: landingOf runs for every stamped thing on every drawing (l.40, l.82), and onmove.ts keeps nothing between two drawings (its head, l.9); a copy of the list and a laying of every stack on a way, for each stamped thing, each tick; keeping it would want a store, and the count of `new WeakMap` in src/scenes/table stays 4 (B1768). Measured by tests/table.perf-and-culling's own measure on the heaviest tick (a pot pulled in; Sal's top up). 2. THAT IT IS THE WORLD'S OWN RULE: "the highest top under its middle" must give, for each of his 200 and 388, the height layAt gives on arrival (things.ts l.1163; cards.ts l.365), or the stack steps on the tick it lands; his 197 of 200 leaves 3 that do not: which 3, and by how many mm. 3. The order: by the way's end tick (pathEnd), ties in the list's order as stepPaths goes (cards.ts l.354 on), not by the list alone. 4. The largest step of a drawn stack and of a hand on the tick an earlier stack lands, today and with it, in mm.
(ii) A TOP UP'S OWN TABLE AND BRANCH, with B7668 3 in hand. WHERE: PUSH_STEPS is the men's own file (reach.ts l.51, l.55: "./pushsteps"); the giver refuses every kind but ante, bet, call, raise at l.58 and l.1054 (also l.718, l.1101). So the table would sit beside pushsteps in the men's folder and the branch before l.1054's refusal: his files, none of mine. ON MY SIDE NOTHING NEW IS NEEDED TO ASK HIM: a top up's stack is stamped with kind top_up already (money.ts l.125 by way of cards.ts l.111) and handStepsOf (handsteps.ts l.219 to l.230) asks the seat's giver for any kind; Sal's answers it today. DOES T2a WITH THE SQUEEZE LEAVE ANY STACK ON A WAY: no, none; and for that very reason they do not go together: under T2a there is no way and no stamp, so no move is asked of his giver and the squeezed hand comes to piles that have been full since the first count, carrying nothing. They are two answers to one question. With the squeeze the form on my side is the other one: all 20 on one delay (money.ts l.125), one move in his hand, hidden until the hand is out (onmove.ts l.157), let go at the pile inside the 24 counts and down before the next action; that meets T2's words by another road. NOT READ: how 20 stacks at one hold would be drawn (Sal's leave 4 counts apart). Under T2a his piles rise by the whole top up on ONE count, so whatever reads the piles' top (his lift: 74.3 and 70.7 CARRIED, at count 24) steps on that count; a ramp is his.
(iii) THE EARLY PAYMENT, ONE LINE for the sound's and the engine's owners: "On the tick a man cannot cover what he owes, the game's pay (src/game/game.ts l.1202 to l.1208) sends man_tops_up and returns, and the caller sends the payment's own happening on that same tick (ante_paid, l.454; a call, bet or raise likewise): two happenings on one count, the top up first, nothing between them; so the push's sound (src/sound/system.ts l.197 to l.202) and the pot's count fall on the top up's first count, 24 and 25 counts before his push's action begins on the two kept prints (seed 1987 Donnie, seed 3 Vince)."

## 45.148 B7668 6: THE ONE START, ENDED. OUTCOME A. A read on scratch: no bar MET; nothing named, offered or laid.
MEASURED, print kit/notes/b7668/t.796aa9b7.14files.out.txt (519 lines), lows kit/notes/b7668/t.lows.txt (1,282 reads): commit 796aa9b7652f2cbfdad916f7e531ca1cb981db65, changes 0; START 6:45:08 AM, END 7:06:50 AM; exit 0; 1,301.87 s of 2,400 (vitest's own Duration 1,300.83 s, tests 1,291.32 s). Test Files 14 passed (14); Tests 112 passed (112); 0 red. After: status 0, processes 0, the tree back on the paper branch. No retry.
SECONDS BY FILE (vitest's own, the rows' time; tests): men.moneyhand 462.814 (15); men.reach 314.631 (10); table.twonights 195.118 (2); table.touchlate 101.019 (6); scene.sal.handsteps 74.058 (10); table.touchtick 41.699 (5); table.handsteps 37.906 (16); table.dynamics 37.850 (9); table.cards 20.234 (16); table.answertaken 4.137 (4); men.reach-aftertopup 1.434 (2); table.potfree 0.392 (8); table.topuphold 0.028 (7); scene.sal.money-top-landing 0.006 (2). Sum 1,291.326 s (by hand and by bc; vitest prints 1,291.32) and 112 tests (summed by hand; vitest prints 112). The sum is under the wall's 1,301.87: the files ran one after another, by that reckoning.
LOWS: memory available 6,386 MB; / free 1,888 MB. The count of vitest lines by pgrep: 5 on 1,281 reads, 2 on 1; which processes the 5 are was NOT READ.
AGAINST THE FORECAST (45.146, not re-worded): seconds "between 1,283 and 2,400": 1,301.87, held. The seven lines that carried seconds, kept against now (the kept are a whole process's wall, now the rows' time: not one measure): 479.59 / 462.814; 328.61 / 314.631; 201.18 / 195.118; 103.64 / 101.019; 78.953 / 74.058; 46.539 / 41.699; 43.940 / 37.906. The seven that carried none: 64.081 s together. MY MISS: memory "no lower than 6,800 MB" did not hold: 6,386 MB, under 6,800 on 177 of 1,282 reads (reads 746 to 1,179), over the floor of 5,000 by 1,386. / "no lower than 1,860": 1,888, held. Rows red: none forecast, 0 found.
WHAT IT SAYS: with W1 as typed on 796aa9b7 (the hold on the base 0743e0b4) no row of these 14 files is red. WHAT IT DOES NOT SAY: anything of W1 on the joined top 07307998 (not typed there); anything of T2 or the height laid ahead (typed nowhere); anything of the rows outside the 14 files; the wrist against 60 (72.7 mm on d8ea58d1 stays FOUND, NOT MENDED).

## 45.149 B7677 (7:17 AM): reads NAMED before they are made. No start. Nothing typed.
On 07307998 by git show, writing nothing, no head's file, nothing in references/approved, no fetch of another builder's branch:
(i) src/scenes/table/things.ts (mine): l.430 to l.460 (pileAt), l.630 to l.690 (pileUnderAt and what it calls), l.1,150 to l.1,190 (layAt), l.2,300 to l.2,350 (stepOne), l.2,650 to l.2,700 (the wake pass), and each name those lines send me to in things.ts, by rg; cards.ts l.354 to l.372 (read before).
(ii) tests by rg for pileUnderAt, pileAt, pileUnder, layAt, asleep or sleep and the rows' titles that hold them (counts by file); my own kept prints for a tie of two stacks at one height, by rg.
(iii) src/scenes/table/handsteps.ts by rg for ride, rides, nth and placeOnMove (l.280 to l.320); onmove.ts l.157 to l.185 (read before); the table's drawing of a stamped stack by rg for drawnOnMove under src/scenes/table and src/render (file names and counts only outside my folder).
(iv) my own paper for the starts and seconds kept; tests by rg for seed 2 and ticks 52,500.
45.149, more reads NAMED before they are made (same terms): src/scenes/table/money.ts l.80 to l.110 and l.186 to l.300 (the pot's places, potTo) and index.ts by rg for makeMoney and the order the seats' money is made in (the list's order); src/scenes/table/kinds.ts by rg for the stack's shape and size; things.ts by rg for where a tick's steps are counted (stepOne's callers).

## 45.150 B7677 6 answered on paper, by file on 07307998. MY SLIP on the 14 files' start first. No start. Nothing typed.
MY SLIP, FOUND NOW BY FILE (I had not read 796aa9b7's money.ts before I named the start in 45.145 (iv)): on 796aa9b7 the hold is a SCRATCH TRIAL behind a switch that is EMPTY unless a test sets it: money.ts l.135 `TOPUP_TRIAL = {}`, read at l.153 and l.180; index.ts l.350 "with no numbers it holds none". Of the 14 files only tests/table.topuphold.test.ts sets it (l.42; 7 tests, 0.028 s). So the start of 45.148 did NOT count the rows under W1 in force: it says that with the trial's lines on the tree and the switch empty, 105 tests in 13 files are not red, and the trial's own 7 are not red. 45.148's "WHAT IT SAYS" is true to the letter and says less than I let it seem; 45.145 (iv)'s name for it, "the ONE start that would count the rows under W1", was wrong. THE ROWS UNDER W1 IN FORCE: UNKNOWN, and no start on a tree I hold can count them: the switch takes numbers a man and a clip (the probe a66220dc sets Vince's "top up.0" and "ante.1" alone at its l.37), and to set it for a whole run takes a line under src or in the tests' setup: not granted, not typed.
(i) B7677 5, LINE BY LINE (things.ts, 2,844 lines; the stack is a box 134 x 6 x 63 mm, kinds.ts l.39). HOLD AS READ: l.649 (`gy > y` passes one at the same height); l.668 (it counts when ITS outline holds the sleeper's middle: footprintHolds, l.393; a box turned, so one of two may cover the other's middle and not the other way); the wake pass l.2,674 to l.2,692 (l.2,691: a sleeper whose underside is more than 1e-6 off restOf wakes); stepOne l.2,333 to l.2,336 (top plus half); twice a tick (l.2,625, l.2,626; config/showcase.json l.641 physicsSubsteps 2); 6 mm a rise, so 827, 833, 839, 845, 851 in four steps of two ticks: the sum agrees. Flat things are not pushed apart (l.2,401: "Things that are not flat push each other apart"), so two stacks may lie through each other at one height. WHERE NOT: l.663 to l.667. The words are as he says ("the earlier of the list is the lower"; l.666 `if (i > selfAt) continue`). But by the list as it is made, Donnie.18 is the EARLIER: setup.ts l.35 makes the money seat by seat in config.game.order (layout.ts l.76; showcase.json l.551 to l.556: Donnie, You, Vince, Sal), index.ts l.315 empties the list once, and I found no line that re-orders it (grep of splice, sort, unshift, reverse, list = in src/scenes/table, src/core, src/game: that one line). With Donnie.18 the earlier, the tie makes Donnie.18 the lower and Vince.2 is passed over at l.666: by these lines the top under Donnie.18 does NOT turn 830. So one of two is so, UNKNOWN which: (a) the list's order on tick 52,500 is not the making order (not found by my grep); or (b) the two heights are not the very same: l.663 is `gy === y`, to the last bit; with Vince.2 a hair LOWER the tie is never asked and l.649 lets it through as the lower, whatever the list says. WHAT SETTLES IT: on ticks 52,499 to 52,501, the two stacks' places in the list and their heights to the last bit (and baseY).
(ii) WHAT WOULD END THE RISING, each a FORECAST, none run. HIS W1 (laid one stack higher): by file it does not stay laid: the lander's rest is still read under its own middle (restOf, pileUnder l.420), so the wake pass (l.2,691) finds it 6 mm off and stepOne lets it down to the same height again; to hold, the rule of what holds a flat thing up (pileUnderAt, both arms) would have to change for every pile, fan and heap. Rows it would move: UNKNOWN count; 33 lines in 8 test files name the pile's rule (table.letgo 13, table.sim 5, table.dynamics 4, table.takeoff 4, table.audit 2, table.layout 2, table.physics 2, table.rankingput 1). HIS W2 (who lay first stays the lower): l.663 to l.667 alone, with a mark of when a thing came to lie (a new field) or "a sleeper is the lower"; it ends the rising in case (a) only; in case (b) l.663 is never reached and W2 changes nothing. It leaves the two lying through each other. No row's title holds the tie by its words (grep). ANOTHER, MINE, M1, for case (b): l.663 asks the tie within a hair (1e-6, the wake pass's own, l.2,691) in place of `===`; then the list (or W2) decides and Donnie.18, the earlier, stays; one line. ANOTHER, M2, the place: the lander is given no place where its outline covers the middle of a lying stack at its landing height (the pot's places, money.ts l.109, l.193 on; tests/table.potfree, 8 tests); it alone ends the lying through each other, which W2 and M1 leave; which mover laid Vince.2 there is UNKNOWN.
(iii) HOW 20 STACKS AT ONE HOLD ARE DRAWN, by file: at ONE place. A thing that rides is at holdAt(tick) + (from - holdAt(touch)) (handsteps.ts l.284, l.300); `from` is where it was made, and a top up's stacks are all made at one hold point read once (money.ts l.118, l.124); nth is on the move (l.40, l.352, l.471) and is in no line of the place; the turn is one (onmove.ts, fromYaw). So 20 on one delay would be drawn as one stack 6 mm high in his hand, hidden before the touch (onmove.ts l.157), and 20 would go out of it at the let go. Today's top up for Sal: stacks whose first tick is at or before his touch share it and ride at one place by the same lines (FORECAST, not measured). For a bundle 20 high each would need its own height at making (money.ts l.124). The squeeze form is closed by B7677 3; this is said for the record.
(iv) THE ONE START I WOULD NAME NEXT, NOT GRANTED, and only if the second table's trace does not print them: on 07307998, ONE process, one untracked probe (not written yet; it would read the world and set nothing; its sha256 and every name's count on the tree pushed before a start), his night and command as the lead carries them (seed 2; preset, tier and mode UNKNOWN to me), ticks 52,495 to 52,502: for stack.Donnie.18, stack.Vince.2 and each stack within FAR (0.13 m, l.391) of Donnie.18: its place in the list, its height and baseY to 17 digits, asleep, where, path, its turn, and footprintHolds each way. F LINES: F1 exit 0. F2 seconds 60 to 95, bound 120 (the one line that carries seconds: 58.20 s kept for a print to tick 38,980 on this tree, scaled to 52,500: a guess). F3 Donnie.18's place in the list is before Vince.2's. F4 on 52,499 the two heights are not the same to the last bit, Vince.2's the lower. F5 memory no lower than 6,300 MB, / no lower than 1,860 MB. OUTCOMES: A a hair, Vince.2 lower (M1's case). B the very same height and Vince.2 before Donnie.18 in the list (his reading whole; W2's case). C the very same height and Donnie.18 before: neither reading; the rise has another line. D no rise on those ticks (not his night). E exit not 0 or the bound.

## 45.151 B7677 mail sent 7:25:09 AM MT (3,9xx characters by wc -m, under 4,000). Reads named before they are made. No start.
Reads I make next, on 07307998 by `git show`, no start, nothing typed: for case (b) of 45.150 (i), the sums by which a stack's height is written when it lands and when it rests: cards.ts pathAt (l.179 to l.230) and stepPaths (l.354 to l.372); things.ts layAt (l.1,163 on), restOf, baseY, halfOf, pileAt (l.446), stepOne (l.2,314 to l.2,340), the sleeping lines after it; money.ts potPlace and freePotPlace (l.109, l.193 on), toPot (l.252 to l.259). The question: can two stacks laid on the same pile top by two roads differ in the last bit, by file.
More reads named (same question, 07307998, no start): things.ts groundYAt (l.189 on), groundAt, halfOf (l.155), liftOverCard, dropUp (l.1,880), the lines that set asleep; money.ts makeMoney (l.86 to l.94) and every line that makes, pushes or names a stack (ids, the list's order); layout.ts TABLE.feltY; git grep of `list.push`, `.id =` under src/scenes/table, src/core, src/game. MY SLIP in 45.151's title: "3,9xx" is no count; the mail as sent was 3,968 characters (wc -m of the file with a ten-character clock in it).

## 45.152 MY SLIP in 45.150 (i) and in the 7:25:09 AM mail: the "WHERE NOT" falls. By file, point 5 holds at l.663 to l.667 too. No start.
WHAT I GOT WRONG: I took the men's 20 stacks (menStartMoney 200 by stackValue 10) for 20 stacks made at the setup, and did not read the count the setup makes. BY FILE on 07307998: setup.ts l.35 makes `game.startStacks` stacks and `game.startRolls` rolls a seat; config/showcase.json l.545 startStacks 15, l.544 startRolls 1, l.543 rollValue 50. So the setup makes stack.<seat>.0 to .14 for each seat, Donnie's first. A stack's number is the count made for that seat so far (money.ts l.89, l.90 at the setup; l.121, l.122 in bringStacks), and every thing made is put at the END of the list (things.ts l.1,157 `things.list.push(thing)`; no other push or unshift of the list in things.ts or money.ts). So stack.Donnie.18 was made after the setup by bringStacks (money.ts l.124: a roll broken, a top up or a pot given), and stack.Vince.2 at the setup: Vince.2 is the EARLIER of the list. For self = Donnie.18 and g = Vince.2, l.666 (`i > selfAt`) does not pass Vince.2 over; with the heights the very same it is counted the lower (l.668, if its outline holds Donnie.18's middle) and the top under Donnie.18 turns 830, as the second table's builder reads it. 45.150 (i)'s "(a) the list's order is not the making order" was the wrong question: the making order itself has Vince.2 first.
CASE (b), the hair, BY FILE: unlikely to be it. Both roads write the same sum: layAt l.1,191 `ground.y + pileUnder + half`; stepOne l.2,333 to l.2,336 and settlePiles l.678 `restOf + half`, restOf (l.685) = `groundYAt + pileUnder`; pileUnderAt returns `max(0, top - groundYAt)` (l.670), top = `gy + size/2` (l.657); groundAt (l.182) and groundYAt (l.191) give the one number TABLE.feltY on the felt (layout.ts l.36; showcase.json l.624: 0.74). So two stacks that lie on like piles of stacks on the felt carry heights the same to the last bit, whichever road laid them (FORECAST by file, not run). 0.740 + 14 x 0.006 + 0.003 = 0.827: Donnie.18 at 827 mm is the fifteenth of a pile, by arithmetic.
(ii) ANEW, each a FORECAST, none run. HIS W2 (who lay first stays the lower) is the one that meets the case as read: a true tie, the sleeper the later of the list. By file it needs what the list does not hold: when a thing came to lie; or the wording "of two at the very same height, a sleeper is the lower of one that is not" at l.663 to l.667. What it leaves: Vince.2, the lander, is then asked the same of Donnie.18; if Donnie.18's outline holds Vince.2's middle Vince.2 goes up one stack (6 mm, once) and lies on it; if not, the two lie through each other at one height. MY M1 (the hair) FALLS with case (b): it would change nothing in a true tie. HIS W1 as 45.150 words it. MY M2 (the place) as 45.150 words it: it is the one that leaves no two stacks through each other.
(iv) ANEW: 45.150 (iv)'s F3 and F4 stand on paper as written, unrun, and I would not write them so today: F3 would be "Vince.2 before Donnie.18 in the list", F4 "the two heights the same to the last bit", the outcome forecast B. With his trace ruled, I NAME NO START.
MENDED in 45.152: "(money.ts l.124: a roll broken, a top up or a pot given)" named one caller I had not read. The callers of bringStacks on 07307998, by git grep: index.ts l.122 (a top up), money.ts l.141 (breakRoll), money.ts l.152 (pushToPot, when the loose stacks are too few). "A pot given" is none of them. Which of the three made stack.Donnie.18 on seed 2: UNKNOWN.

## 45.153 B7683 in (7:28 AM; it crossed my slip mail of 7:28:28 AM). Reads named before they are made. No start yet.
GUARD, for my next mail: B7683 2 takes "Donnie.18 is the earlier" from my 7:25:09 AM mail; my paper 45.152 (24ab1608) says the other: Vince.2 is the earlier, point 5 holds at l.663 to l.667. My paper stands.
Reads I make now for B7683 6 (i), on 796aa9b7 by `git show` and in node_modules by file, no start: money.ts l.125 to l.190 (the trial's switch, its type, what it does with a clip it holds no number for), index.ts l.340 to l.360, cards.ts l.95 to l.115, handsteps.ts where the trial is read; tests/table.topuphold.test.ts whole; the old probe /dev/shm/b7604/zz_holdread.test.ts l.30 to l.40; vite.config.ts whole (setupFiles, projects, include); the head of each of the 14 files (imports, vi.mock, environment lines, hooks); node_modules/vitest's list of command-line flags (setupFiles); kit/notes/b7668/run.sh.txt.
One more read named, no start, no test run, no vitest process: vite's own loader (node, `loadConfigFromFile`) asked to load a copy of the throwaway config kept under /dev/shm/b7683 (it imports /home/user/wt/vite.config by its whole path; the worktree's vite.config.ts is the same blob as 796aa9b7's, checked by git rev-parse), to print whether the merged config holds `test.setupFiles` and the projects as they stand. Nothing is written in the worktree. Also read by file: node_modules/vitest/dist/chunks/cli-api.B0Pz1_R7.js l.11,180 (what `extends: true` loads).

## 45.154 B7683 6 (i): THE FORECAST for the ONE start with the hold in force, pushed before the start. ONE process.
THE THROWAWAY, under tests alone, TWO untracked files (I found no way with one; said so the lead can call it): kept to the letter as kit/notes/b7683/zz_holdall.setup.ts.txt (11 lines, sha256 724824873c2c4f7aae30d4f322bcf74f9e8414553882bccb992dbe4b3d39a660) and kit/notes/b7683/zz_holdall.config.ts.txt (6 lines, sha256 99acfc66689b73b37f379e436e90a20a486e525a307927fb185f382e30311a5c). WHY TWO, by file: vite.config.ts on 796aa9b7 names no setup file (grep setupFiles: 0 lines); vitest 4.1.12 has no command-line flag for one (node_modules/vitest/dist/chunks/cac.DzDtg8hz.js l.1,263 `setupFiles: null`; `vitest --help`, 95 lines: none); it has `-c, --config <path>` (help l.32). So tests/zz_holdall.config.ts is vite.config.ts as it stands (imported, not touched) merged with one line, `test.setupFiles`, and tests/zz_holdall.setup.ts sets the switch in a `beforeAll`, by an import made after the test file's own imports (no file's order of imports changes). Each project has `extends: true` (vite.config.ts l.324, l.336, l.349), which loads the config file the run was given (cli-api.B0Pz1_R7.js l.11,180), so the setup file is each project's too. MEASURED without a test run (vite's loader in node, 0 vitest processes, nothing written in the worktree): the merged config holds setupFiles ["/home/user/wt/tests/zz_holdall.setup.ts"], 3 projects (unit, nights, browser), 2 plugins. No line under src or config. vite.config.ts is not edited.
THE NUMBERS the switch is set with: the old probe's (a66220dc, l.36 and l.37), to the letter: Donnie at [0.497, 0.94, 0], step 0, let go "top up.0" 0, "call.0" 44, "call.1" 40, "call.2" 48, wait most 90; Vince at [-0.499, 0.94, 0], step 0, let go "top up.0" 0, "ante.1" 60, wait most 90. They are a trial's numbers, STATED by no owner. A push whose clip has no number here waits 90 ticks and then goes on today's clock (money.ts l.169 to l.171). So "the hold in force" means: in force BY THESE NUMBERS.
THE NAMES the throwaway reads or sets, and their count on 796aa9b7 (B7641 (5)): TOPUP_TRIAL, src/scenes/table/money.ts, 3 lines (l.135, l.153, l.180); its fields at, step, letGo, waitMost, money.ts l.127, l.129, l.131, l.133, 1 each; the action name "top up", money.ts l.136 (17 lines in 13 files under src); "call" (43 lines in 23 files under src) and "ante" (46 lines in 19 files), read at money.ts l.161 as action, a dot, variant; beforeAll of vitest (326 lines in 155 files under tests); mergeConfig of vite (1 line in node_modules/vite/dist/node/index.d.ts; it ran in the load above); the default of vite.config.ts (l.306). No count of 0.
WHAT, HOW: 796aa9b7652f2cbfdad916f7e531ca1cb981db65 detached, clean, then the two files copied in (sha256 checked by the script), the run, the two taken out, tree clean after. The script: kit/notes/b7683/run.sh.txt (35 lines, sha256 e7286144297bdc4d100a1ce8f783a9f7fda78961776d53add274465445e5e38c). COMMAND: `timeout 2400 env NO_COLOR=1 npx vitest run --config=tests/zz_holdall.config.ts --no-file-parallelism --maxWorkers=1` and the same 14 files as 45.146 (checked by diff against /dev/shm/b7668/run.sh: the same). ONE vitest run, one worker at a time; pgrep 0 before and after; no retry. Floors: / 1,640 MB and memory 5,000 MB for the start; the stop at 1,600 MB on /.
F LINES. F1 exit 1 (some red). F2 seconds 1,150 to 1,600, bound 2,400 (THE LINE THAT CARRIES SECONDS; ground: 1,301.87 s for the same 14 files with the switch empty, 45.148). F3 memory no lower than 6,200 MB (the last start read 6,386 against my 6,800; I take that low less a margin), / no lower than 1,860 MB (last 1,888). F4 14 files, 112 tests collected. F5 the line "zz_holdall: the switch is set for Donnie, Vince" is printed 14 times, once a file (if not 14, the run says nothing of the hold). F6 vitest processes at once the most 5 (as last time).
WHICH ROWS I SAY GO RED (a weak forecast; by file, not by a run). The lead's "31 rows" is not a count on my paper: it is the sum the lead carried in B7668 (table.handsteps 14, fansteps 6, touchlate 6, touchtick 3, turnshort 1, twonights 1; I count the same `it(` lines on 796aa9b7). 24 of them lie in the 14 files; table.fansteps (6) and table.turnshort (1) are not among the 14 and this start does not count them: UNKNOWN. Of the 24: I say NONE red. Ground: where no puppet stands at the seat (the table's own nights with a made-up giver) the hold is dropped on its first tick (money.ts l.156 to l.158) and the ways run on today's ticks; only the place a top up's stacks are made at differs (l.186); table.twonights plays both its nights under the one switch. Outside the 24, I say red: tests/men.moneyhand.test.ts at l.419 and l.425 (the rows that hold a stack's arrival to the clock's tick and to the hand's lateness: a held payment leaves later than today's clock) and tests/men.reach.test.ts at l.183 and l.191 (counts held to 0 and the way's first share drawn on the action's first tick), for a man or tier each; how many of each: UNKNOWN. Not red, I say: table.topuphold 7 (each test sets Vince's numbers itself), scene.sal.handsteps, scene.sal.money-top-landing (Sal has no numbers), table.cards, table.potfree, table.answertaken, table.dynamics, men.reach-aftertopup.
OUTCOMES BY LETTER. A: exit 0, 0 red, 14 switch lines. B: red only in men.moneyhand or men.reach, 14 switch lines (MY FORECAST). C: a red in one of the 24 rows (table.handsteps, table.touchlate, table.touchtick, table.twonights), 14 switch lines. D: a red elsewhere (another file of the 14), 14 switch lines. E: the switch lines are not 14: the run says nothing of the hold. G: the bound, the stop, or an exit that is neither 0 nor 1. B, C and D may stand together; I name each that does. Whatever the letter: a read on scratch, no bar MET, nothing named, offered or laid; a red is said with its line and number and no cause beyond the print.

## 45.155 The start of 45.154 began 7:35:33 AM MT (796aa9b7, the two throwaways alone, / 1,901 MB, memory 7,335 MB at the start; mail 7:35:12 AM named it, ONE process). B7689 in. Reads named before they are made.
While it runs, for B7689 5 (i) to (iv), on 07307998 by the copies under /dev/shm (no start, nothing typed, the worktree not touched): things.ts: where `asleep` is set true or false (every line), the wake pass (l.2,674 to l.2,692), stepOne (l.2,314 to l.2,400), layAt (l.1,163 to l.1,193), liftOverCard, pileAhead and its `coverSelfAt` (l.470 to l.627), footprintHolds (l.393 to l.415); money.ts whole for the places a way may end: pileAt (the seat's spots), nextPile, potPlace (l.109 to l.113), freePotPlace (l.193 on), toPot (l.252 to l.259), potTo (l.277 on), pushToPot (l.149 to l.158), breakRoll (l.133 to l.142), the pot's pull to a winner; layout.ts moneySpots, LINE, REST_CLEAR_M; landing.ts footprintOf, gapBetween; index.ts l.100 to l.130 and every line that calls breakRoll, pushToPot, potTo, toPot; src/game/game.ts where man_tops_up, a roll's breaking and a pot's giving are sent; the tests' lines that name the pile's rule (the 33 lines of 45.150) and tests/table.potfree.test.ts's titles.

## 45.156 B7689 5 (i) to (iv), on paper, by file on 07307998 (the copies under /dev/shm). FORECASTS; nothing run, nothing typed. Written while the start of 45.154 runs.
WHAT THE PAIR IS, by file (it frames all four): a way's end lays the lander by layAt (cards.ts l.365), which asks the pile with the lander at a height of 1e9 (things.ts l.1,180, l.1,191), so at its landing EVERY lying flat thing whose outline holds the LANDER'S middle is under it and no tie is asked. A lander that comes to rest at the very height of a lying stack is therefore one whose middle that stack's outline does NOT hold. The tie comes after, when the sleeper is asked (the wake pass, l.2,691): the lander's outline holds the SLEEPER'S middle (one way only: a box turned, l.393), and the list says which is the lower (l.663 to l.667). layAt also puts the lander to sleep at once (l.1,185 `t.asleep = true`).
(i) W2 BY FILE. (1) "A sleeper is the lower" DOES NOT TELL THE TWO APART: both are asleep when the tie is asked (l.1,185), so that wording changes nothing. (2) The mark of when a thing came to lie: layAt takes no tick (l.1,163; 12 lines under src call it, in 4 files), so the mark that touches no caller is a running number in the things' slice, written where a thing is put to sleep: things.ts l.1,185 (layAt), l.2,649 (a thing come to rest in stepOne's pass), and read at the tie: l.663 to l.667, and its twin in the fall played ahead, l.588 to l.592 with l.621 (`gy === y && k >= coverSelfAt`), which would have to order by the mark too; l.2,715 is a copy's sleep (the fall played ahead) and writes nothing to the world. Things with no mark (laid at the setup) keep the list's order. So: 3 places written or read anew, 1 new number on the slice, 1 new field in a thing's data; no line of money.ts, cards.ts, onmove.ts, handsteps.ts. (3) A wording that needs NO mark (mine, W2c): at the very same height a thing is the lower only when EACH holds the other's middle (then the list decides, as today: two cards slid to one spot); held one way only, neither is the lower. One more footprintHolds in a tie alone, at l.663 to l.668 and at l.621. WHERE THE LANDER THEN GOES, under (2) and (3) alike: NOWHERE. It stays at the height it landed at; the sleeper's outline does not hold its middle (else layAt had laid it on top), so it is not raised "in its stead"; the two lie THROUGH EACH OTHER at one height for as long as both lie there. Today the pair ends one on the other (the sleeper goes up 6 mm in one step of the world); under W2 the rise ends and the lying through each other stays. WHICH OF THE 33 LINES MOVE: I say none (weak): 9 of the 33 are tests/table.letgo's PILE_TALLY lines (l.32, l.372, l.375, l.766 to l.847), which count walks and things read, and W2 by a mark adds no walk (W2c adds to `holds` in a tie alone; no test line reads `holds`: grep of PILE_TALLY under tests, 9 lines, all `things`, `edgeThings` or the whole copied); the other 24 I have NOT read row by row: UNKNOWN.
(ii) M2 BY FILE. Where a lander's place is chosen for the middle: toPot (money.ts l.252 to l.259) by freePotPlace (l.193 to l.250) from potPlace (l.108 to l.112). The heap is laid THROUGH ITSELF by its own rule: place n is 18 mm times the root of n from the middle (l.110), a stack is 134 by 63 mm, so every piece's outline lies over its neighbours'; freePotPlace bars a place only against what the heap did NOT lay and against the two low cards (l.203 to l.221), never against the heap's own pieces. So in the heap M2 is no small change: (a) the test "this place puts my outline over the middle of a lying piece at my landing height" needs the landing height, which is known only when the pieces on their way before it have landed (toPot picks the place at the way's START, l.254; the ways of one push start 3 ticks apart, l.155): it needs the heap laid ahead in the order of the ways' ends, the same reckoning as the second table's sentence for landingOf (45.148); (b) a place refused sends the piece on to the next free place (l.234 to l.237, up to 96 tries), which moves where pieces of the pot lie on every night with a tie. Lines: money.ts l.193 to l.250 and l.252 to l.259; things.ts's pileAt and footprintHolds read from money.ts (both are exported). For the seats' piles (potTo, nextPile, pileAt of money.ts) each stack of a pile is laid at one place and one turn (l.91, l.92), so each holds the other's middle and the lander lies on top: no tie by file. WHERE THE LANDER GOES under M2: to another heap place, at most 96 on. ROWS: tests/table.potfree.test.ts (8 tests; it holds freePotPlace's answers), and the two rows freePotPlace's own words name (tests/table.rideover, tests/hands.betpile-men); warm.ts l.71 and setup.ts l.69 lay a pot by the same road. Which go red: UNKNOWN.
(iii) WHICH CALLER MADE Donnie.18: BY FILE, RECKONED, not traced: his roll, broken. A man starts with 15 stacks and 1 roll (showcase.json l.545, l.544); a roll is worth 5 stacks (rollValue 50 by stackValue 10, l.543, l.542; stacksWorth); pushToPot breaks his roll FIRST when his loose stacks are too few (money.ts l.151, before l.152), and breakRoll makes its stacks by bringStacks (l.141, l.121 to l.124) numbered from the count so far, 15: stack.Donnie.15 to .19. A top up (index.ts l.122) makes 20 and comes only when the game says he is out. So if his roll was broken before his first top up, Donnie.18 is the fourth stack of his roll. If the game sent a top up while he still held his roll, it is the fourth of that top up: I cannot rule that out by file. The second table's "7 numbered 15 or more" does not tell the two apart. So: breakRoll by l.151 as read, UNKNOWN until a print names the tick stack.Donnie.15 was made on and what the game sent on it.
(iv) THE 21 AT THE MIDDLE: NOT READ on his print; by file, what CAN end a way in the middle with no hand's row: (1) the PLAYER'S OWN payments: index.ts l.108 gives pushToPot no `by` for the seat "You", so no move is stamped and no row is written, and the stacks go to the same heap places (money.ts l.155, l.254); (2) the player's keys staked (index.ts l.176; a thing of another kind, and his 17 are stacks); (3) a stack the player's hand laid past the line, taken where it lies (takeWhereItLies, money.ts l.261 on): it lies at no heap place. The pot's giving (index.ts l.171, potTo, kind "pot") and a take back (l.109, l.116) go AWAY from the middle to a seat's piles. So by file I say: the player's own payments into the heap, each tie as in the frame above (a heap piece landed at a lying piece's height, its outline over that piece's middle, and earlier in the list). That fits his "5 flat places near the middle" only as far as heap places are near the middle (place n lies 18 mm times the root of n out): FORECAST, not read on his print.

## 45.157 B7690 in (7:37 AM): the two files are taken as the throwaway; the start stands. Reads named before they are made.
For B7690 5, on 796aa9b7 by `git show`, while the start runs, the worktree not touched: tests/men.moneyhand.test.ts and tests/men.reach.test.ts whole (what each row asks, where it reads a stack's first tick, its arrival and the hand's lateness); tests/table.fansteps.test.ts and tests/table.turnshort.test.ts (heads, imports, titles, whether they play a night with a man who tops up); my own paper 45.145 and 45.146 (how the 14 files were chosen); the kept seconds of those two files in kit/notes (b7207/facts and others); src/scenes/men/reach.ts READ ONLY where it reads a move's first tick or stamp (no line typed there).

## 45.158 THE ONE START OF B7683 6 (ii), with the hold in force by the trial's numbers: OUTCOME B. A read on scratch; no bar MET; nothing named, offered or laid.
MEASURED (the print kept whole: kit/notes/b7683/t.796aa9b7.14files.hold.out.txt, 613 lines; the lows: kit/notes/b7683/t.lows.txt): tree 796aa9b7652f2cbfdad916f7e531ca1cb981db65, clean before, the two throwaways alone (sha256 checked by the script), START 7:35:33 AM, END 7:57:11 AM MT; exit 1; 1,297.23 s of 2,400; 14 files, 1 with reds, 13 with none; 112 tests, 108 not red, 4 red; no retry. The line "zz_holdall: the switch is set for Donnie, Vince": 14, once a file. Lows in 1,277 reads a second apart: memory 6,309 MB, / 1,884 MB; vitest processes at once the most 5. AFTER: the two files out, tests/zz_* 0, tree clean (status 0), pgrep 0, approved 0 lines and 15 OK.
THE F LINES: F1 exit 1: HELD. F2 1,150 to 1,600 s: HELD (1,297.23). F3 memory not under 6,200 MB: HELD (6,309); / not under 1,860: HELD (1,884). F4 14 files, 112 tests: HELD. F5 14 switch lines: HELD. F6 5 processes at the most: HELD. THE ROWS: of the 24, none red: HELD (table.handsteps 16 of 16 by the runner's count, table.touchlate 6 of 6, table.touchtick 5 of 5, table.twonights 2 of 2). men.reach l.183 and l.191 red: HELD (each at rough and at film: 4). men.moneyhand l.419 and l.425 red: FELL: men.moneyhand is 15 of 15 not red. Outcome B, as forecast, with half of my red rows fallen.
THE REDS, each with its file, line and what the line asks (4, all tests/men.reach.test.ts, the print's l.572 to l.596):
1, 2. The row at l.183, rough and film ("the first tick's read of the three whole nights is made, and its counts are ... Vince 0, 0, 0; Donnie 0, 0, 0"), red at its l.186: it asks that the count of pushes whose first share is drawn a tick after the action's first tick be 0 for each man on each of seeds 2, 1987, 3. Expected "Vince 0, 0, 0; Donnie 0, 0, 0", received "Vince 0, 0, 1; Donnie 1, 1, 0".
3, 4. The row at l.191, rough and film ("on every push of the three whole nights the way's first share is drawn on the action's first tick (B3307 (3) ...)"), red at its l.196: the same counts asked to be 0. The same expected and received.
The file's own print, rough (film says the same numbers): Vince: pushes with stacks of their own 129 (27, 52, 50 by seed); the stamp on the action's first tick in 128; no stamp on the first tick in 1 (0, 0, 1), the first share a tick later in 1 of them. Donnie: 176 (40, 74, 62); on the first tick in 174; no stamp on the first tick in 2 (1, 1, 0), a tick later in 2 of them. With the switch empty (45.148's print): Vince 128 (27, 52, 49), Donnie 174 (39, 73, 62), none later. So the three more pushes with stacks of their own (seed 3 Vince; seeds 2 and 1987 Donnie) are the three counted red.
THE HOLD ITSELF OR THE PROBE'S NUMBERS (B7690 5), BY FILE on 796aa9b7 and by the print: THE HOLD ITSELF, for every push the numbers name. (1) A payment the trial holds is stamped anew as the push's on the tick the push is SEEN begun (money.ts l.162 to l.166; handsteps.ts l.448 restampFor: mvFirst = that tick, mvSince = the action's own start); the print says that in each of the three the stamp is not on the action's first tick and the first share is drawn a tick later. Which line makes it one tick and not none: NOT READ. (2) The numbers' values (Donnie 44, 40, 48; Vince 60) stand in one line, l.167 (the tick the way starts), and by file enter nothing these two rows count. (3) What the numbers DO decide is which pushes are held at all: a push whose clip has no number is never stamped anew (l.161, l.162), waits 90 ticks at the most and goes with the top up's stamp, is no push "with stacks of its own", and these rows do not count it (as with the switch empty). So: other values for the same clips, the same 4 reds (FORECAST by file, not run); more clips named, more pushes counted so (UNKNOWN how many).
WHAT ELSE MOVED, by the prints laid beside 45.148's (the switch empty), a second road: both hold 88 printed lines (MEASURED or THE FIRST TICK); they differ in men.moneyhand 13 of 16, men.reach 6 of 10, table.twonights 4 of 8, and in NONE of the other files that print (table.touchlate 6, scene.sal.handsteps 35, table.touchtick 5, table.cards 2, table.answertaken 4, men.reach-aftertopup 2). That agrees with the file: where no puppet stands the hold is dropped on its first tick (money.ts l.156 to l.158). In men.moneyhand the pushes laid over a sip with a stack on their own move go 127 to 128 (Vince) and 173 to 175 (Donnie); its wrist rows print 0 steps over 60 mm and the same largest as before (Vince 54.7 and 57.1 mm, Donnie 51.5 and 52.6 mm): those rows read pushes laid over a sip; they say nothing of the wrist's 72.7 mm, which stays FOUND, NOT MENDED.
SECONDS BY FILE (the runner's): men.moneyhand 465.195, men.reach 313.672, table.twonights 193.870, table.touchlate 97.317, scene.sal.handsteps 73.376, table.touchtick 41.647, table.handsteps 37.687, table.dynamics 36.998, table.cards 20.373, table.answertaken 4.246, men.reach-aftertopup 1.370, table.potfree 0.436, table.topuphold 0.030, scene.sal.money-top-landing 0.016; summed by awk 1,286.233, the runner's "tests 1286.23s"; tests summed by file 112, the runner's 112.
table.fansteps (6) AND table.turnshort (1): WHY OUTSIDE THE 14. My list of 45.145 (iv) did not hold them. table.fansteps reads cards alone (787 lines, 0 name a stack, a top up or a push to the pot). table.turnshort (201 lines, 1 it line, 2 tests by the runner) reads the turn of stacks and cards on their ways through night.first with the made-up giver at the three seats; it names no top up; it should have been on my list: MY MISS. By file both play with no puppet at a seat, where the hold is dropped on its first tick; I say neither goes red (FORECAST, weak). THE ONE START THAT WOULD COUNT THEM, NOT GRANTED: 796aa9b7, the same two throwaways, ONE process: timeout 600 env NO_COLOR=1 npx vitest run --config=tests/zz_holdall.config.ts --no-file-parallelism --maxWorkers=1 tests/table.fansteps.test.ts tests/table.turnshort.test.ts; seconds 300 to 360 (kept: fansteps 287.3 and 289.8 s, turnshort 31.7 to 34.7 s), bound 600.
WHAT THIS START SAYS, and no more: on scratch tree 796aa9b7, with the trial's switch set for Donnie and Vince by the old probe's numbers before the tests of each of the 14 files, 108 of 112 tests are not red and 4 are, all four in men.reach at l.186 and l.196. It names nothing; the numbers are a trial's; the hold stays FOUND, NOT MENDED.

## 45.159 The mail of 45.158 SENT 8:00:04 AM MT (the clock read alone right before); 3,978 characters by wc -m on the kept text (kit/notes/b7683/mail.0800.txt, the clock's place held by a mark of the same length). READS NAMED, before they are made, on paper only, nothing run, nothing typed.
What is NOT READ in 45.158: which line makes the held payment's push SEEN one tick after the action's first tick. The reads, by git show on 796aa9b7652f2cbfdad916f7e531ca1cb981db65 and by rg, writing nothing: src/scenes/table/index.ts (the order of the step: where stepHeldStacks stands at l.350 beside the step of the men's actions), src/scenes/table/money.ts l.135 to l.180, src/scenes/table/handsteps.ts round l.448 (restampFor and who reads mvFirst), tests/men.reach.test.ts l.100 to l.200 (how "the action's first tick" and "the first share" are counted), and, by rg alone, which file outside src/scenes/table calls the table's step and the men's step and in what order (the lines read, none changed; no head's file opened). No start, no build, no test run.

## 45.160 THE ONE TICK of 45.158's reds, BY FILE on 796aa9b7 (the reads named in 45.159; nothing run, nothing typed). A read on scratch; no bar MET.
TWO SLIPS OF MINE, said first. (a) 45.153 to 45.158 and my mails say stepHeldStacks is called at index.ts "l.350": l.350 is its comment; the call is l.351 (git grep: one call in src/scenes/table). (b) 45.159 said "no head's file opened": my first rg ran over all of src and printed 3 lines of src/faces (face.ts l.50, l.71; live.ts l.269) and 4 of src/capture. No file of src/faces was opened beyond those printed lines; the reads after were narrowed to src/scenes/table, src/scenes/sal/puppet/system.ts, src/core/world.ts and tests/men.reach.test.ts.
BY FILE:
1. src/core/world.ts l.867: SYSTEM_ORDER is inputs, hands, things, moves, game, men, room, shop, talk, sound, ui. The table's step stands in "things", before "game" and "men".
2. src/scenes/sal/puppet/system.ts l.601 (T = tick + 1), l.521 (s.actionSince = T): the men's step of tick t lays an action whose first tick is t + 1.
3. src/scenes/table/index.ts l.288 to l.290: showsSystem, the table's second system, slot "game": it shows a man's push (manPush l.283 to l.287) on the game's own tick with next = tick + 1 (l.298, l.300), so its stamp lies in the world before the men's step of that tick. This is the mend the test's own words tell of (tests/men.reach.test.ts l.141 to l.154).
4. src/scenes/table/index.ts l.351: stepHeldStacks is called in the "things" step alone; showsSystem does not call it. money.ts l.161, l.162: a held payment is "his" when the man's action is the clip named and began no earlier than a tick before the hold; l.166 with handsteps.ts l.448 to l.456: mvFirst = that tick. So the earliest tick the table can see the push begun is the "things" step of tick t + 1, the action's first tick itself, after the men's step of tick t laid it.
5. tests/men.reach.test.ts l.141 to l.149 names this very order as the old cause: "the table's stamp said mvFirst = the action's first tick, and it was written by the table's step OF that tick ... the world drawn on the action's first tick carried no stamp yet, and the way's first share was drawn on the tick after". Then it struck 1 push in 4 (where the next tick was a whole step of his body). Here it is 3 of the 3 more pushes (MEASURED, the print): by file a held payment's stamp is ALWAYS written by the table's step of the action's first tick.
SO, by file and print: the one tick is the table's order of steps (things before men) met by the trial's restamp at l.166; no line of the men's is read as its cause. What reach.ts does with a stamp that comes on the first tick: NOT READ by me (the men's file; I typed nothing there and opened it not at all in this read).
WHAT WOULD END IT, FORECASTS, none typed, none chosen, each a table's line or none:
E1. No restamp for a held payment (strike l.166): the payment keeps the top up's stamp, is no push "with stacks of its own", and these rows count it not (as with the switch empty: 0 red); the hand then has no reach to those stacks on the push (the gap of 45.14x that the restamp was typed for). The rows of men.moneyhand that count pushes "with a stack on their own move" go back to 127 and 173: FORECAST.
E2. The hold let go by the game's word and not by the man's action seen: not possible as the trial stands; the game says the payment on the top up's tick, and the push's clip begins when the men's step picks it.
E3. A third system of the table in a slot after "men" that restamps on tick t, before tick t + 1 is drawn: the stamp would then lie in the world a tick sooner. Whether the reach reads it then: UNKNOWN (the men's file). It is a line under src and a new system: not granted, not asked.
E4. The lean of 45.14x ("the top up lands whole, then the hand pushes the payment"): the payment is then a push the game... no: the game says both on one tick; UNKNOWN without a read of src/game, which is not mine.
None of E1 to E4 is offered. The hold stays FOUND, NOT MENDED.

## 45.161 The mail of 45.160 SENT 8:03:07 AM MT (the clock read alone right before); 2,282 characters by wc -m on the kept text (kit/notes/b7683/mail.0803.txt; the clock and the beat held there by marks). E4 of 45.160 is badly worded by me; it says only: UNKNOWN, src/game not read. READS NAMED, before they are made, on paper only.
The 24 of the 33 lines in 8 test files that name the pile's rule and that 45.156 left "not read row by row": by rg on 07307998cb2eca1b0b812caa47e09c7a6c1c002a over tests/table.*.test.ts alone (the words pileUnder, pileUnderAt, PILE_TALLY, settlePiles), then the rows those lines stand in, read by git show; for each row: does it lay two flat things at ONE height with neither holding the other's middle, the only case W2 with a mark or W2c would change. Nothing run, nothing typed; no file outside tests/table.* and src/scenes/table opened.

## 45.162 The "33 lines in 8 test files": NOT RECOUNTABLE BY ME. A slip of mine, said. Nothing run, nothing typed.
45.153 (ii) and 45.156 carry "33 lines in 8 test files name the pile's rule (table.letgo 13, table.sim 5, table.dynamics 4, table.takeoff 4, table.audit 2, table.layout 2, table.physics 2, table.rankingput 1)", and the lead's B7689 5 (i) took the 33 up. Recounted now by git grep on 07307998 over tests: the words 45.153 (ii) names (pileUnderAt, pileAt, pileUnder, layAt, asleep, sleep) give hundreds of lines in 37 of the table's test files; the pile's own names alone (pileUnderAt, pileAt, pileUnder, settlePiles, PILE_TALLY) give 17 lines in 3 files (table.letgo 13, table.cards 3, table.rankingput 1), and the 3 of table.cards are a name of that file's own (the discards' place), not the rule. Four other word lists tried give 8, 31, 14 and 18 lines: none gives 33 in those 8 files. The word list behind the 33 was not kept on paper: MY SLIP; the 33 and its split by file are WITHDRAWN as a count. What stands, MEASURED now: 13 lines of tests/table.letgo.test.ts and 1 of tests/table.rankingput.test.ts name the pile's rule.
WHAT THE ONE LINE OF table.rankingput SAYS (l.394 to l.399, the row's own words above its it): a stack that steps 0.8 mm up onto a card "then lies higher than the lowest stack of the pile beside it, whose outline covers its middle (stack.Donnie.2 and stack.Donnie.3 lie at one height in two piles 81 mm apart), so by the pile rule (pileUnder) it comes to rest on that one, 6 mm up, and every stack over it with it ... So the heights of stacks are read and printed here, not held". So a seat's own two piles already lie with the one's outline over the other's middle, and a pile climbing onto its neighbour by the rule is a thing a test of record has printed before, not held. It bears on W2 and W2c: where two neighbours each hold the other's middle, W2c changes nothing and the list decides as today; W2 with a mark gives the one that lay first. Which tests move under either: no grep says it; only a count on a scratch tree would, and none is asked.

## 45.163 THE BEAT. The first loop's beat 8: 029656fd67eadccc43abf32d3eab5d60df9adb90, 8:08:54 AM MT; its ninth and last is due by 8:23:54 AM. A second loop is started on my machine (kit/notes/b7683/beat2.sh.txt, the first loop's script with its count and words changed): it waits until the first loop has ended, then beats nine more, 15 minutes apart, to agent/blender-table-beat alone, never forced, one named branch fetched; it stops at the file /dev/shm/b7657/beat.stop. It is no start of a test, a build or a film draw. Before 45.162's commit I did not run the approved check; run right after: 0 lines, 15 OK (MEASURED); run again before this one.

## 45.164 B7699 5: THE FORECAST for the ONE start of table.fansteps and table.turnshort with the hold in force by the trial's numbers, pushed before the start. ONE process (one vitest run, one worker at a time).
THE BEAT, said first: the first loop's ninth beat is bffebcd78cbf05f038650b5af8a121f27c88d02d, 8:23:57 AM MT; the second loop's first (beat 10) is 017d1f78f1239ce1909b9816d5c3e2fe376d7f88, 9:10:09 AM: 46 minutes with no beat of mine between, where 15 were meant. Why the loop stood still: UNKNOWN (the log holds no line between the two).
THE THROWAWAYS: the same two, to the letter (tests/zz_holdall.setup.ts sha256 724824873c2c4f7aae30d4f322bcf74f9e8414553882bccb992dbe4b3d39a660, tests/zz_holdall.config.ts sha256 99acfc66689b73b37f379e436e90a20a486e525a307927fb185f382e30311a5c; kept as kit/notes/b7683/*.txt), copied in by the script, sha256 checked there, taken out after. No third file under tests; no line under src or config; vite.config.ts not edited.
THE SCRIPT: kit/notes/b7699/run2.sh.txt (35 lines, sha256 8694b530de6f151cab34c8fb14a817da2da609935ac67f928333d45bdce489e2): the script of 45.154 with 8 lines changed (the two files in place of the 14, the bound 600 in place of 2,400, its own folder for the prints). COMMAND: timeout 600 env NO_COLOR=1 npx vitest run --config=tests/zz_holdall.config.ts --no-file-parallelism --maxWorkers=1 tests/table.fansteps.test.ts tests/table.turnshort.test.ts. Tree 796aa9b7652f2cbfdad916f7e531ca1cb981db65 detached, clean. Floors: / 1,640 MB and memory 5,000 MB for the start (read now: 1,880 and 7,350); the stop at 1,600 MB on /. pgrep 0 before and after. No retry.
THE NAMES the throwaway reads or sets, counted again now on 796aa9b7 (B7641 (5)): TOPUP_TRIAL, src/scenes/table/money.ts, 3 lines; its fields at, step, letGo, waitMost, money.ts l.125 to l.134, 1 each; "top up", 17 lines in 13 files under src; beforeAll, 326 lines under tests; export default in vite.config.ts, 2 lines. The two test files stand on the tree: tests/table.fansteps.test.ts 787 lines, 6 it lines; tests/table.turnshort.test.ts 201 lines, 1 it line in a loop over seeds 2 and 1987 (2 tests by the runner). No count of 0.
GUARD: B7699 5 says "7 of 7 not red"; 7 is the count of it lines; the runner will count 8 tests (turnshort's one line runs for two seeds). My paper's 8 stands for the runner's count.
F LINES. F1 exit 0. F2 seconds 300 to 400, bound 600 (THE LINE THAT CARRIES SECONDS; ground: kept prints with the switch empty, table.fansteps 287.3 and 289.8 s, table.turnshort 31.7 to 34.7 s). F3 memory no lower than 6,200 MB; / no lower than 1,850 MB. F4 2 files, 8 tests collected. F5 the line "zz_holdall: the switch is set for Donnie, Vince" printed 2 times, once a file. F6 vitest processes at once the most 5.
WHICH ROWS I SAY GO RED: none (WEAK, by file, not by a run). Ground: table.fansteps reads cards alone. table.turnshort reads the turns of stacks and cards on their ways with the made-up giver; it names no top up; but with the switch set a top up's stacks are made at the numbers' place (money.ts l.186) and a held stack's way may start on another tick, so the count of ways it reads may move and its printed numbers with it; whether its bar (no way off the shorter arc; no way that asks a whole turn) turns red by that: I say no, UNKNOWN until the print.
OUTCOMES BY LETTER. A: exit 0, 8 of 8 not red, 2 switch lines (MY FORECAST). B: a red in table.fansteps. C: a red in table.turnshort. E: the switch lines are not 2: the run says nothing of the hold. G: the bound, the stop, or an exit that is neither 0 nor 1. B and C may stand together. Whatever the letter: a read on scratch, no bar MET, nothing named, offered or laid; a red is said with its file, line and what the line asks, no cause beyond the print.

## 45.165 The start of 45.164 BEGUN 9:11:51 AM MT on 796aa9b7 (/ 1,897 MB, memory 7,330 MB; the two throwaways alone; pgrep 0 before). READS NAMED, before they are made, for the ONE PAGE of B7699 6 (forecasts only, nothing typed, the worktree not touched while the run holds it).
By git show on 07307998cb2eca1b0b812caa47e09c7a6c1c002a, writing nothing: src/scenes/table/things.ts l.580 to l.680 (pileAhead's tie, pileUnderAt, settlePiles), l.1,160 to l.1,195 (layAt), l.2,640 to l.2,695 (asleep, the wake pass); src/scenes/table/money.ts l.100 to l.130 (potPlace, bringStacks), l.145 to l.160 (pushToPot), l.190 to l.262 (freePotPlace, toPot); tests/table.potfree.test.ts (its 8 rows' titles and what each holds); my own paper 45.153 to 45.156; the second table's numbers as the lead carried them in B7689 (I fetch nothing of his). No file of the men's, of src/hands, src/shop or a head's is opened.

## 45.166 AFTER B7700 (9:12 AM) AND B7702 (9:14 AM): WHAT STANDS, MEASURED 9:15 AM MT, and READS NAMED before they are made.
A turn of mine ended at about 9:13 AM by a notice (the lead's B7702 1 gives its letter); what it held beyond the commits is lost to me. MEASURED after it: the worktree is on 796aa9b7652f2cbfdad916f7e531ca1cb981db65 detached; status 2 lines, the two throwaways alone (tests/zz_holdall.config.ts, tests/zz_holdall.setup.ts): IN; the ONE start of B7699 5 HAD BEGUN, 9:11:51 AM (45.165), and RUNS: one vitest run, 5 processes by pgrep as forecast F6, its print /dev/shm/b7699/t.out.txt holds the first switch line; / 1,882 MB, memory 6,872 MB. Nothing is started again. The paper's tip was b1ec881645b2c12cba5e14919b069a95d2da632d. B7699's own letter is NOT BEFORE ME: I hold of it only what 45.164 and 45.165 kept (its 5: the start; its 6: one page of forecasts).
READS NAMED for B7700 6 (i) to (iii), by git show on 07307998cb2eca1b0b812caa47e09c7a6c1c002a, writing nothing, nothing typed, while the run holds the worktree: src/scenes/table/draw.ts l.1,900 to l.2,000 and what it calls to place a stack that is with a man; src/scenes/table/onmove.ts whole (it is mine by B7574 (4); l.161, l.162 stay NOT TYPED); src/scenes/table/handsteps.ts: stampMen, the steps a move is given and where a top up is left without; src/scenes/table/money.ts l.116 to l.130 (bringStacks) and l.252 to l.262; src/scenes/table/index.ts l.100 to l.125 (the top up shown); by rg under tests/ alone, the rows that read where a stack with a man is drawn. No file of the men's folder, of src/hands, src/shop or a head's is opened; I fetch nothing.

## 45.167 ONE MORE READ NAMED, before it is made, and a slip said. Nothing typed.
SLIP, mine, the same as 45.160 (b): an rg for the word "hidden" ran over all of tests/ and printed 6 lines of tests/faces.* (and 4 of tests/page.*, 2 of tests/men.pace*); none was opened further. From here the reads under tests are named by file.
THE READ: 45.166 said no file of the men's folder is opened. By the table's file (handsteps.ts l.120, l.121 on 07307998) the steps of Vince's and Donnie's hands are given by a giver their scene registers, and git grep -l names its caller: src/scenes/men/reach.ts. B7700 6 (ii) asks why the night's top up has no steps: that is in the giver. So ONE read of the men's file, by git show on 07307998, writing nothing: src/scenes/men/reach.ts, the lines where registerHandSteps is called and the giver's own lines down to where it answers null, and its lines that hold "top up" or top_up. I type no line there and send its owner nothing.

## 45.168 THE ONE START OF B7699 5 (table.fansteps, table.turnshort, the hold in force by the trial's numbers): OUTCOME A. A read on scratch; no bar MET; nothing named, offered or laid.
MEASURED (the print kept whole: kit/notes/b7699/t.796aa9b7.fansteps.turnshort.hold.out.txt, 329 lines; lows kit/notes/b7699/t.lows.txt): tree 796aa9b7652f2cbfdad916f7e531ca1cb981db65, clean before, the two throwaways alone, ONE process; START 9:11:51 AM, END 9:17:17 AM MT; exit 0; 325.805 s of 600; 2 files, 8 tests, 8 not red (table.fansteps 6, table.turnshort 2); the switch's line 2 times, once a file. Lows in 321 reads: memory 6,751 MB, / 1,881 MB; vitest processes at once the most 5. No retry. AFTER: the two files out, tests/zz_* 0, status 0, pgrep 0, the worktree back on scratch/payhold0743, approved 0 lines and 15 OK.
THE F LINES of 45.164: F1 exit 0 HELD. F2 300 to 400 s HELD (325.805). F3 memory not under 6,200 HELD (6,751); / not under 1,850 HELD (1,881). F4 2 files, 8 tests HELD. F5 2 switch lines HELD. F6 5 processes HELD. Rows red: none, as forecast. Nothing fell.
SECOND ROAD: the runner's seconds by file, 287.286 and 33.243, sum 320.529; its own "tests 320.53s". And that the switch took: table.turnshort's 12 printed lines (stack: / card:) laid beside the kept print kit/notes/b7207/facts/k.table.turnshort.out.txt: 2 of 12 differ, the stacks' first line of each seed: seed 2 "366 ways by a man's hand ... (365 drawn going" against 364 (364); seed 1987 "489 ... (485 drawn going" against 485 (485); the other 10 lines the same; (a), (b), (c) each 0 as before. THE KEPT PRINT IS OF ANOTHER TREE (fe5aba7b), so whether the 2 and 4 more ways are the hold's or the tree's is not parted by this: UNKNOWN. I hold no print of these two files on 796aa9b7 with the switch empty.
So, with 45.158: on scratch 796aa9b7 with the trial's switch set, 16 files, 120 tests by the runner, 116 not red, 4 red, all four tests/men.reach.test.ts l.186 and l.196.

## 45.169 B7700 6 (i) to (iii), BY FILE on 07307998cb2eca1b0b812caa47e09c7a6c1c002a (the switch is not in that tree at all: no TOPUP_TRIAL there). Nothing typed, nothing run. FORECASTS where so marked.
GUARD, said first: B7700 5 carries the men's lines as "onmove.ts l.38 to l.46, l.162 to l.184" on de06a74e; on 07307998 the same lines stand at l.38 to l.46 (stepsOnMove) and l.158 to l.185 (onMoveOf): l.161 `const waits`, l.162 `if (waits) return`, l.163 `const on =`, l.164 `if (!on) return null`. de06a74e is not on my machine and I fetch nothing; my numbers are 07307998's.
(i) IS IT SO, AND WHAT IS DRAWN: YES, by file. A man's top up: index.ts l.121, l.122 calls bringStacks with by { seat, kind "top_up" }. money.ts l.116 to l.130: every stack of it is made at holdPointOf(the man) (cards.ts l.546 to l.549: his seat's place plus his facing times MAN_HOLD.fromSeatM, the felt plus MAN_HOLD.aboveFeltM), where "man", and its way waits 1 + 4 n ticks (l.125; the 20th waits 77). While it waits the world has it AT THAT POINT (cards.ts pathAt l.193 to l.196: before the way's first tick the place is the way's start); it turns to "air" when the way starts (cards.ts l.370). The drawer (draw.ts l.1,956 to l.1,964) leaves out only a thing that is "away" or whose answer from onmove says hidden; with no answer it draws the thing where the world has it. onmove.ts answers hidden in two places only: l.162, while his action is not yet written, at a seat with a giver; l.184, when the move HAS steps and the thing still stands. With no steps l.164 answers null. So from the tick his action is written until each stack's way starts, every waiting stack of the top up is drawn at the hold point, all at one place and one turn: one stack seen in the air, then each leaves it in turn, 4 ticks apart, on the world's way to his pile. Sal's top up is not so: his giver gives steps for a top_up (tests/scene.sal.handsteps.test.ts l.186: 0 noSteps), so l.184 hides his. The numbers the lead carries (-0.499, 0.940, 0.000 and 0.497, 0.940, 0.000; 197 mm over the felt; counts 1 to 78) I have not printed; 1 + 4 x 19 = 77 agrees with "to 78" by file. Those two points are the points my throwaway sets (45.154): they were the old probe's, and by this read they are holdPointOf of the two seats (RECKONED, not printed by me).
(ii) WHY THE NIGHT'S TOP UP HAS NO STEPS: the table asks the seat's giver and takes what it gives (handsteps.ts l.219 to l.226); Vince's and Donnie's giver is registered by src/scenes/men/reach.ts l.1,192, and its first line, l.1,054, answers null for every move whose kind is not in PUSH_KINDS; l.58: PUSH_KINDS is ante, bet, call, raise. top_up is not among them. So: by the men's file, as written, on purpose or not UNKNOWN to me; tests/men.reach.test.ts l.116, l.117 holds it as allowed ("A stack with no steps: only where his action at the move was not a push (he was topping up)"). It is the men's line; I type nothing there.
(iii) THE ONE LINE that would keep a waiting stack unseen until it leaves, FORECAST, NOT TYPED, not asked for a grant: src/scenes/table/draw.ts l.1,961, in place of `if (onMove?.hidden) continue;`:
`if (onMove?.hidden || (!onMove && t.where === "man" && t.data?.path === true && (t.data.mvKind === "top_up" || t.data.mvFromHand === true))) continue;`
that is: a stamped stack not out yet (onmove.ts l.157's own two cases) that still waits with the man and has no answer from onmove is not drawn. Why in draw.ts and not at onmove.ts l.164: drawnOnMove is read in src by cards.ts (2 lines) and draw.ts (3) and by 11 test files; an answer where null stood would be read by all of them; the drawer's line is read by the drawer alone. It does NOT touch onmove.ts l.161, l.162, which stay NOT TYPED. WHAT IT DOES NOT DO: from the tick a stack's way starts it is drawn again, in the air at the hold point with no hand at it (the men's reading: 123.6 to 371.8 mm from the nearest pad), and goes to the pile on the world's way; the line ends the standing lump alone, not the hold. THE ROWS I SAY IT TURNS: none red (WEAK, by file, no run). No test line reads `hidden` of a thing on a move (rg under tests: 0 lines in tests/table.*, tests/men.reach*, tests/men.moneyhand*, tests/scene.sal.*). The rows that read what the drawer put (userData.rows: table.draw 4 lines, table.dynamics 7, table.fansteps 4, table.heldcards 3, table.built 2, table.loosesteps 2 and others) would see fewer stacks drawn during a man's top up; whether any counts stacks drawn on such ticks: NOT READ row by row, UNKNOWN. The stack's shape is also left out of the shadow's two sets (draw.ts l.1,969 to l.1,970) on those ticks: a still stack in the air casts no shadow then; none of mine reads it.
THE LEAD'S RECKONING OF B7700 3, by another road (mine, by hand from money.ts l.109 to l.113 on 07307998: place n lies at 0.018 x root n from the middle, its angle n x 2.399963 plus up to 0.6 of the seed's own): -15.29, 9.50 lies 18.00 mm out (n 1); 10.72, 29.28 lies 31.18 (18 x root 3 = 31.18); 45.17, -34.63 lies 56.92 (18 x root 10 = 56.92); 64.44, -7.72 lies 64.90 (18 x root 13 = 64.90). Place 3 from place 1: 32.68 mm (his 32.67); 13 from 10: 33.10 (his 33.10). AGREES. So by file the heap's own rule lays place 3 with its outline over the middle of place 1's stack, and 13 over 10: M2's ground (45.156 (ii)) stands by his numbers as carried; I have not seen his print.
B7699: its own letter is not before me (45.166). Its 5 is done above. Its 6, "one page", I hold only as 45.165 kept it (forecasts on the pile's rule and the pot's places); I write it when its gist is before me, or from 45.165's reads if the lead says that is the whole of it.

## 45.170 45.169 (iii) MENDED: TWO SLIPS OF MINE in it, found by counting again before the mail. Nothing typed, nothing run.
SLIP 1: 45.169 says "No test line reads `hidden` of a thing on a move (rg ...: 0 lines)". WRONG: my first rg was cut at 14 printed lines and I read the cut as none. Counted now by git grep -c on 07307998, by file: tests/table.handsteps.test.ts 1 (l.163), tests/table.touchlate.test.ts 2 (l.253, l.381), tests/table.touchtick.test.ts 2 (l.108, l.227), tests/table.twonights.test.ts 3 (l.89, l.90, l.98), tests/table.fansteps.test.ts 1 (l.561), tests/scene.sal.handsteps.test.ts 2 (l.147, l.209): 11 lines in 6 files (and 14 more in 4 other scene.sal files, not opened). Six of them say the drawer's rule over in the test's own words: `drawn ? (drawn.hidden ? null : drawn.p) : [t.p...]`, that is, no answer from onmove means drawn where the world has it.
SLIP 2: the shadow's two sets stand at draw.ts l.1,971, l.1,972, not l.1,969, l.1,970. And draw.ts holds a second `if (onMove?.hidden) continue;` at l.1,850: it is the loop of the cards that left a fan, not of stacks; untouched by either line below.
SO THE ONE LINE HAS TWO PLACES, each a FORECAST, neither typed, neither chosen:
D, the drawer's (draw.ts l.1,961, as written in 45.169): the drawer alone leaves the waiting stack out. Rows red: none (WEAK). But the six lines above would go on saying the stack is drawn at the hold point where the drawer no longer draws it: the tests' reckoning of what is seen and the drawer would part, with no row red to say so.
O, onmove's (onmove.ts l.164, in place of `if (!on) return null;`):
`if (!on) return notOutYet(t) && t.where === "man" && t.data.path === true ? { p: [t.p[0], t.p[1], t.p[2]], q: t.q, part: "stands", hidden: true } : null;`
the drawer (l.1,961) and the six test lines then agree without a line of theirs changed: the stack is not drawn while it waits. It is NOT l.161 or l.162, which stay NOT TYPED. What reads the new answer besides: cards.ts (2 lines that call drawnOnMove), table.twonights l.89 to l.98 (prints "not drawn" for it and skips it), table.touchtick l.108 (prints it), and the rows that take a stack's steps from tick to tick out of those six lines: a stack that goes from no place to its place on the way. Which of those rows turn red: UNKNOWN; I say table.twonights' and table.touchtick's printed numbers move and men.reach's list of stacks with no steps (l.116, l.117) stays as it is (it reads the giver's answer, not the drawing). Only a count on a scratch tree would say; none is asked.
Under D and under O alike the stack is drawn again from the tick its way starts, in the air at the hold point with no hand at it. Neither ends the hold, which stays FOUND, NOT MENDED.

## 45.171 The mail for B7702 3 and B7700 6 SENT 9:21:37 AM MT (the clock read alone right before); 3,841 characters by wc -m on the kept text (kit/notes/b7700/mail.0921.txt, the clock's place held by a mark of the same length).
THE BEAT: the log's last line now: 11 0fba04564f4cfefa56af6aa3af4c76bad9306408 9:25:12 AM. On the gap of 45.164 (none between 8:23:57 and 9:10:09 AM): MEASURED only this: my turn before it ended at about 8:10 AM; beat 9 came 14 minutes after that; the next was due 8:38:57 and did not come; beat 10 came at 9:10:09, within about a minute of the lead's next letter reaching me. The log holds no line between. Whether my machine stands still some while after I stand: UNKNOWN; if so, a loop on it cannot keep the beat through a long stand of mine, and I say so here that the lead may know it.

## 45.172 AFTER B7706 (9:27 AM): READS NAMED before they are made, for the ONE PAGE of its 4 and 5 and the lines of its 6. Forecasts only; nothing typed, nothing run, no start, no fetch.
By git show on 07307998cb2eca1b0b812caa47e09c7a6c1c002a, writing nothing: src/scenes/table/things.ts l.385 to l.420 (footprintHolds, the outline), l.580 to l.680 (pileAhead's tie, pileUnderAt, settlePiles), l.1,155 to l.1,195 (layAt), l.2,640 to l.2,695 (asleep, the wake pass); src/scenes/table/money.ts l.100 to l.130, l.145 to l.160, l.190 to l.262 (potPlace, bringStacks, pushToPot, freePotPlace, toPot) and where a way's end turn is set; src/scenes/table/cards.ts l.100 to l.170 (startPath) and l.536 to l.549 (MAN_HOLD); the stack's size where STACK is made; tests/table.potfree.test.ts (titles and what each of its 8 holds), by rg the test files under tests/table.* that name potPlace, freePotPlace or toPot. My own papers 45.153 to 45.170. The second table's numbers as the lead carried them. No file of the men's, of src/hands, src/shop, src/game or a head's is opened.

## 45.173 B7706 4 and 5: THE ONE PAGE is kit/notes/b7706/PAGE.pot.md (23 lines). B7706 6: THE LINES BESIDE IT. Forecasts only, by file on 07307998; nothing typed, nothing run.
READS, said: besides those named in 45.172 I read by grep, in the table's own folder, src/scenes/table/layout.ts l.54 (potDiscRadius 0.125), l.188 (REST_CLEAR_M 0.003), l.399 (MAN_HOLD) and kinds.ts l.39 (the stack's box); 45.172 named MAN_HOLD under cards.ts. One name printed by git grep -l and not opened: tests/hands.betpile-men.test.ts.
GUARD on B7706 3 ("by file his hold point is 200 mm over the felt, not 197"): by file BOTH stand, each of its own thing: layout.ts l.399 MAN_HOLD.aboveFeltM 0.2 and the felt at 0.74 put the stack's MIDDLE at 0.940, 200 mm over the felt; the stack is 6 mm thick (kinds.ts l.39), so its underside is 197 mm over the felt. RECKONED by file, printed by me nowhere.
B7706 6, WHAT WOULD HAVE TO BE SO for a top up's stack to be seen ONLY in a hand or on the felt:
(A) "A HAND AT THE PILE". The stack must be hidden until his hand has it, ride at his hold, and be let go at the pile. The table's side is written already and Sal's top up goes by it: with steps from the seat's giver, onmove.ts l.184 hides the stack while it stands, then it rides at the giver's hold from the touch to the let go and goes on to its place. WHOSE FILES: the men's: the giver must give steps for a top_up (src/scenes/men/reach.ts l.1,054, l.58 leave it out today) and the top up's clip must bring the hand to the pile; one clip for up to 20 stacks let go 4 ticks apart (money.ts l.125), or the table lets them go together: that would be a table's line in bringStacks. WHICH ROWS: tests/men.reach.test.ts l.116, l.117 (stacks with no steps: the list would be empty; not red by it); the men's bars of the hand at its stacks (30 mm at the touch, no step over 60 mm) would then be asked of top ups too, if their rows take top_up in (today they read PUSH_KINDS, reach.ts l.718): the men's. WHAT STAYS SEEN: nothing in the air with no hand, IF his hand is at the stacks from the touch to the let go; how near: the men's to measure.
(B) "HANDS KEEP OFF". No hand has it, so it may be seen on the felt alone: it must not be drawn while it waits NOR on its way through the air, and is first drawn when it lies on his pile. WHOSE FILES: the table's alone, one line: O of 45.170 without its `t.where === "man"`: at onmove.ts l.164 a stamped stack not out yet with no steps is "hidden" while its way is on (`t.data.path === true`). WHICH ROWS: the six test lines of 45.170 agree with it unchanged; table.twonights and table.touchtick print it; red UNKNOWN. WHAT STAYS SEEN: each stack comes to be on his pile from nothing, 4 ticks after the last, up to 20 of them, no hand near; nothing is seen in the air. Whether a stack that appears is wanted is not mine to say.
Under both, a stack he pulls out for a push with too few (pushToPot l.152, bringStacks with no stamp) is not covered: it has no stamp until toPot gives it the push's: NOT READ further.
WHICH OF D AND O FIRST, for the wait alone: O. Ground: with O the drawer and the six test lines that say the drawer's rule go on saying one thing; with D they part and no row turns red to show it. O is one line in onmove.ts, the table's (B7574 (4)); it is l.164, not l.161 or l.162. It would want one start on scratch to count the rows that print it (table.twonights, table.touchtick, table.handsteps, table.touchlate, scene.sal.handsteps): not asked now.

## 45.174 The mail for B7706 4 to 6 SENT 9:34:07 AM MT (the clock read alone right before); 3,909 characters by wc -m on the kept text (kit/notes/b7706/mail.0934.txt, the clock's place held by a mark of the same length). I stand on the lead's next word; the beat is the second loop's (beat 11: 0fba04564f4cfefa56af6aa3af4c76bad9306408, 9:25:12 AM; the next due 9:40:12 AM).

## 45.175 AFTER B7710 (9:38 AM): READS NAMED before they are made, for the third way H on the same page (its 3, 4, 6). Forecasts only; nothing typed, nothing run, no start, no fetch.
By git show and git grep on 07307998cb2eca1b0b812caa47e09c7a6c1c002a, writing nothing, in the table's own folder and the table's tests alone: src/scenes/table/things.ts: pileUnder (l.420 on), pileAhead (l.470 to l.627), restOf (l.685), heldUpStill, liftOverCard and what it calls (the ride over the low cards), the wake pass (l.2,674 to l.2,692), where a way's end lays its thing; src/scenes/table/cards.ts: pathAt after l.196 and the step of a way (the height on a slide, the landing); src/scenes/table/layout.ts or queries.ts: footprintOf, gapBetween; tests/table.potfree.test.ts l.97 to l.180; tests/table.rideover.test.ts, tests/table.namedplace.test.ts, tests/scene.sal.money-top-landing.test.ts and, by git grep under tests/table.* alone, the lines that hold a height of a thing of the pot. No file of the men's, of src/hands, src/shop, src/game or a head's is opened; names printed by a grep and not opened are said.

## 45.176 THE PAGE FOR B7710 3, 4, 6 (way H) appended to kit/notes/b7706/PAGE.pot.md. Forecasts by file on 07307998; nothing typed under src, config or tests; nothing run; no start; no fetch.
Reads made (all by git show / git grep on 07307998, writing nothing): things.ts l.612 to l.671, l.1,186 to l.1,192, l.1,904 to l.1,950, l.2,674 to l.2,692; cards.ts l.197 to l.232, l.252 to l.268, l.360 to l.384; tests/table.potfree expects; tests/table.dynamics l.522 to l.532; tests/table.slideback l.84 to l.117, l.428 to l.448; titles of tests/table.rideover and tests/scene.sal.money-top-landing.
SLIPS SAID: (a) 45.175 named footprintOf and gapBetween in "layout.ts or queries.ts"; they are in src/scenes/table/landing.ts (l.318, l.215), and I read l.208 to l.218 there: the functions were named, the file was not. (b) my first grep for the pot's readers also caught "spotOf(" and gave 14 files; the grep with a word's edge gives 8 files of tests/table.*; the first count is withdrawn.
FOUND, new: tests/table.slideback.test.ts l.449 holds the tops [6, 12, 12, 18] mm of a pot of four stacks of which two lie in one another at one height (its own note l.104 to l.105: by 61.5 mm). It is the row of record that pins today's lay; H turns it red by its words (FORECAST).

## 45.177 The mail for B7710 3, 4, 6 SENT 9:45:36 AM MT (the clock read alone right before); 3,982 characters by wc -m on the kept text (kit/notes/b7710/mail.0945.txt, the clock's place held by a mark of the same length). Paper named in it: 972ca0d9b8acd4ad579bb6dae43ea2a93f158545. I stand on the lead's next word; the beat is the loop's (beat 12 d3075b6a 9:40:15 AM; next due 9:55:15 AM).

## 45.178 AFTER B7714 (9:49 AM): the ONE trial of H GRANTED (things.ts alone on a scratch tree off 07307998; 4 files; bound 300 s; ONE start, ONE process, one worker). READS NAMED before they are made, by git show / git grep on 07307998, writing nothing: src/scenes/table/things.ts l.1 to l.40 (its imports), l.380 to l.470, l.470 to l.627 (pileAhead and its list), every line that names FAR, nearOf, coverList; src/scenes/table/landing.ts l.1 to l.30 (its imports), l.300 to l.345 (footprintOf), `inside` and gapBetween l.215 to l.260; vite.config.ts (its lists, read only); package.json scripts; my own run scripts under /dev/shm and kit/notes/b7699/run2.sh.txt. Then for B7714 6: src/scenes/table/money.ts l.100 to l.160 and by git grep under tests/table.* and tests/men.* the lines that name bringStacks, holdPointOf, MAN_HOLD or a top up's hold point (lines read, no file of the men's opened beyond the grep's own lines).

## 45.179 THE FORECAST BEFORE THE ONE START OF H (B7714 4). Pushed before the start.
TREE: scratch/h0950 = agent/blender-table-trial-h0950 135994577fd929f61d2dcb374ff86ceed16774d0, one commit on 07307998cb2eca1b0b812caa47e09c7a6c1c002a; git diff --name-only gives src/scenes/table/things.ts alone, 28 lines in, 3 out. Three places: (1) FAR l.391 0.13 to 0.15, with the two small functions of the test beside it (bothOfPot, outlinesCross: the two boxes' outlines cross or touch, by their four sides' directions; self at the asked place in the turn it HAS, not the turn it will lie in: on its way the turn still changes, at layAt it is the end's); (2) pileAhead's list, the line that was l.603; (3) pileUnderAt, the line that was l.668. `new WeakMap` in src/scenes/table: 4. Not type-checked (no tsc run: one start alone is granted).
SLIP SAID: my page and mail named pileUnderAt's line as l.669; on the file it is l.668 (grep -n). The twin's line is l.603, inside the l.580 to l.627 I named.
THE START: ONE start, ONE vitest with one worker (--no-file-parallelism --maxWorkers=1), vite.config.ts as it stands, no file added under tests or config, no timeout changed, bound 300 s (timeout 300), no retry. Script /dev/shm/b7714/run.sh, sha256 73467772d002978aa3739c2dc41a0725f5ef5f47c45b16684393d616f3f12c44, kept as kit/notes/b7714/run.sh.txt.
EVERY NAME THE SCRIPT READS OR SETS, with its count on the tree (MEASURED by ls / grep now): tests/table.slideback.test.ts 1; tests/table.potfree.test.ts 1; tests/table.cards.test.ts 1; tests/table.dynamics.test.ts 1; vite.config.ts 1; node_modules/.bin/vitest 1; `fileParallelism` in vitest's help 1 line; `maxWorkers` 1 line (kept help text of this morning; the script reads the help again and does not start if either is missing); bc 1. It sets nothing on the tree; it writes t.out.txt, t.lows.txt, t.done under /dev/shm/b7714 alone.
FLOORS read now: / free 1,893 MB (floor 1,640; the stop 1,600); memory available 7,337 MB (floor 5,000); pgrep of vitest, still-file, chrome, tsc, vite build, playwright: 0.
FORECAST LINES:
F1. exit 1.
F2. RED, one row: tests/table.slideback.test.ts l.449; it gets [6, 12, 18, 24] where it asks [6, 12, 12, 18]. RECKONED outside the tree by a sum of my own (python, the four places and turns of l.431 to l.436): the same sum with today's rule gives [6, 12, 12, 18], with the outlines' rule [6, 12, 18, 24].
F3. No other row of tests/table.slideback red.
F4. tests/table.potfree, tests/table.cards, tests/table.dynamics: no row red. Least sure: table.dynamics (its nights lay pots under the new rule; I have not read every row of it).
F5. SECONDS (the lines that carry seconds): table.potfree near 0.4 s; table.cards near 20 s; table.dynamics near 37 to 38 s; table.slideback UNKNOWN (none kept); the whole under the bound of 300 s.
F6. PROCESSES: one vitest, one worker; by the loop's pgrep of "vitest" at most 5 lines at once (the start of 9:11:51 AM read 5 at the most).
F7. LOWS: memory never under 5,000 MB; / never under 1,640 MB.
A red I did not forecast: mailed first, with its file, line and what the line asks. l.449 stays as written; no test of record is changed.

## 45.180 THE ONE START OF H, MEASURED (B7714 4). Tree 135994577fd929f61d2dcb374ff86ceed16774d0, changes 0. START 9:52:45 AM, END 9:53:51 AM MT; exit 1; 66.1175 s (bound 300 s not reached); no retry. Kept whole: kit/notes/b7714/t.13599457.4files.out.txt, t.lows.txt.
COUNTS: 4 files, 45 tests, 44 not red, 1 red (in tests/table.slideback.test.ts, 11 of its 12 not red). pgrep before 0, after 0; tree status 0 after.
RED 1, FORECAST (F2 held): tests/table.slideback.test.ts l.449, "the pile's tops over the felt, mm": it asks [6, 12, 12, 18], it got [6, 12, 18, 24].
RED 2, NOT FORECAST (F3 fell by a line; no other ROW is red): the same file's afterEach, l.118, "pairs at rest with their outlines in one another at their own height (B1461, 2)": it asks [], it got ["stack.Donnie.14 in card.11 by 25.71 mm"]. The print shows it after the same row, which threw at l.449; the row's lines after l.449 did not run. Whether l.118 is red when l.449 holds: UNKNOWN; no cause named beyond that.
The file's own print (l.121): "0 pairs ... but these, counted apart: 3402 of a man's own two piles as the table lays them, 0 of the pot's own stacks as a night laid them".
SECONDS by file (vitest's own): table.dynamics 36.662 s (9 tests); table.cards 21.472 s (16); table.slideback 2.611 s (12, 1 red); table.potfree 0.478 s (8). Vitest's duration 64.72 s.
FORECAST AGAINST PRINT: F1 held (exit 1). F2 held to the four numbers. F3 fell by one line (l.118). F4 held (potfree, cards, dynamics: no row red). F5 held (0.478; 21.472; 36.662 s); slideback now 2.611 s. F6 held (5 at the most by the loop's pgrep). F7 held (lows in 65 reads: memory 6,837 MB, / 1,879 MB).
l.449 and l.118 stay as written. No test of record changed. Nothing named, offered or laid; no bar MET. A read on scratch calls no bar MET.

## 45.181 The red mail of the start SENT 9:54:54 AM MT (clock read alone right before); 2,962 characters before the beat line was put in (kept: kit/notes/b7714/mail.0954.txt, the clock's place and the beat line held by marks). READS NAMED for B7714 6 beyond 45.178: the lines the grep of bringStacks, holdPointOf, MAN_HOLD, man_tops_up, top_up, waitsWith, breakRoll gives in tests/scene.sal.handsteps.test.ts (a count of 3 there came with the grep's file list before this line was pushed: a slip, said) and in tests/table.* and tests/men.* as named; src/scenes/table/index.ts l.117 to l.124; cards.ts l.100 to l.170 (startPath) and l.544 to l.549; money.ts l.160 to l.192 (stampTop and what follows). Nothing typed.
BEAT: the loop's log last names beat 12 d3075b6a 9:40:15 AM; ls-remote of agent/blender-table-beat reads 86f0170e963a89d884ee0ff7bef6a23c57d4d77e; the difference not read yet.

## 45.182 THE PAGE FOR B7714 6 ((A), a hand carries a top up's stacks): kit/notes/b7714/PAGE.A.md. Forecasts by file; nothing typed; nothing run. Reads made: money.ts l.114 to l.170; index.ts l.117 to l.124; cards.ts l.544 to l.549; the grep's 18 lines in 8 files; tests/table.cards l.438 to l.446; tests/table.dynamics l.462 to l.498 (its expects); tests/scene.sal.money-top-landing l.14 to l.47.
BEAT: beat 13 686b32b89a2eaeec75c0ae20fe5e5621e34d8376 9:55:17 AM, the loop's; ls-remote now reads the same. What 86f0170e (read on the beat branch at about 9:54 AM) was: UNKNOWN, not fetched.

## 45.183 AFTER B7719 (9:56 AM): one mail for its 6 and 7 by 10:29 AM; the mail for B7714 6 alone (written, 3,604 characters) is NOT sent, it goes into that one mail. READS NAMED before they are made, reading only, nothing typed, nothing run: tests/table.slideback.test.ts l.1 to l.84 (its helpers and makeWorld), l.84 to l.125, l.428 to l.500 (the row and what follows l.449); in src/scenes/table/things.ts the lines that name lyingCards, liftBy, isLow, LOW_KINDS (their heads and bodies); src/scenes/table/letgo.ts the function the row calls after l.449 (its head and the lines the row's words name); my kept outputs under kit/notes for any run of tests/table.slideback before today's; tests/table.rideover.test.ts l.560 to l.600 (the night row on cards); by git grep in tests/table.* the lines that name pairsInOneAnother or "in one another".

## 45.184 THE PAGE FOR B7719 6 (the stack in the card): kit/notes/b7719/PAGE.card.md. Reading only; nothing typed; no start. Reads made: tests/table.slideback.test.ts l.50 to l.72, l.449 to l.506; landing.ts l.318 to l.336; kinds.ts l.37. A SUM OF MY OWN outside the tree (python): the file's overlapOf rule on the two outlines of l.431 and l.442 gives 25.71 mm for card.11 at its start lay in stack.Donnie.14 (and 12.46 mm in stack.Vince.14, 50.74 mm in stack.Sal.14, 0 in stack.You.0, seen from above); the print of l.118 says 25.71 mm.

## 45.185 The ONE mail for B7719 6 and 7 SENT 10:00:56 AM MT (the clock read alone right before); 3,921 characters with the clock in (kept: kit/notes/b7719/mail.1000.txt, the clock's place held by a mark one character shorter). Paper named in it: 24a16a24e0253a1fc2231724e1ef3e752fa7f956. The mail written for B7714 6 alone was not sent (kept: kit/notes/b7714/mail.A.notsent.txt). The worktree stands on scratch/h0950 13599457, clean; that branch is not moved. I stand on the lead's next word; the beat is the loop's (beat 13 686b32b8 9:55:17 AM; next due 10:10:17 AM).

## 45.186 AFTER B7723 (10:02 AM): its 5, the forecast by line of the row after l.449 under H: kit/notes/b7723/PAGE.row.md. Then THE FORECAST BEFORE THE ONE START of its 6. Both pushed before the start.
Reads made for the page: things.ts l.1,881 to l.1,890 (lyingCards: the ranking card and the house card alone); vite.config.ts lines naming include and exclude (l.327: tests/**/*.test.ts); letgo.ts l.2,591 to l.2,700 by its lines that name a height, l.2,596 to l.2,610, l.2,641 to l.2,656.
TREE: scratch/h0950 135994577fd929f61d2dcb374ff86ceed16774d0, clean, not changed.
THE THROWAWAY, ONE, untracked, taken out after: tests/zz_h_slideback.test.ts, sha256 77e642128c3fe47f471eef1be8e35a40b6d23f2cb157ad76532efe5a4bcd7a92; diff against tests/table.slideback.test.ts: one line, 449c449 (the expect ... toEqual([6, 12, 12, 18]) is a console.log of the same four numbers). Kept: kit/notes/b7723/zz_h_slideback.test.ts.txt. The test of record is not changed.
THE START: ONE start, ONE vitest, one worker (--no-file-parallelism --maxWorkers=1), vite.config.ts as it stands, the one row by -t "asked back past the pile", bound 60 s (timeout 60), no retry. Script /dev/shm/b7723/run.sh, sha256 bd78080b3523448d545efc447287857102910f58e85d7bdf65cc967cbaea8a47, kept as kit/notes/b7723/run.sh.txt.
EVERY NAME THE SCRIPT READS OR SETS, with its count (MEASURED now): /dev/shm/b7723/zz_h_slideback.test.ts 1; tests/zz_h_slideback.test.ts on the tree 0 before (the script sets it, 1, and takes it out, 0); "asked back past the pile" in tests/table.slideback.test.ts 1 line, 1 row; vite.config.ts 1 (its include at l.327 reads tests/**/*.test.ts); node_modules/.bin/vitest 1; `fileParallelism`, `maxWorkers`, `testNamePattern` in vitest's help 1 line each; bc 1.
FLOORS read now: / free 1,891 MB (floor 1,640; the stop 1,600); memory 7,332 MB (floor 5,000); pgrep 0.
FORECAST LINES:
G1. exit 0.
G2. The one row NOT RED: every line of kit/notes/b7723/PAGE.row.md as forecast there (l.450 to l.500). Least sure: l.474, l.499 (heights on the way), l.461, l.496 (a stack named).
G3. The afterEach l.118 NOT RED (asks [], gets []).
G4. The print in place of l.449: [6,12,18,24].
G5. 1 test not red, 11 skipped, of 12.
G6. SECONDS (the lines that carry seconds): the row under 1 s; the whole start under 15 s; bound 60 s.
G7. PROCESSES: one vitest, one worker; at most 5 lines by the loop's pgrep.
G8. LOWS: memory never under 5,000 MB; / never under 1,640 MB.
A red I did not forecast is mailed first.

## 45.187 THE ONE START OF B7723 6, MEASURED. Tree 135994577fd929f61d2dcb374ff86ceed16774d0 with the one throwaway (status "?? tests/zz_h_slideback.test.ts", sha256 checked by the script); START 10:05:13 AM, END 10:05:17 AM MT; exit 0; 3.05226 s (bound 60 s); no retry; pgrep 0 before, 0 after; the throwaway taken out, tree status 0 after. Kept whole: kit/notes/b7723/t.13599457.throwaway.out.txt, t.lows.txt.
PRINTS: "H TRIAL (throwaway, B7723 6): the pile's tops over the felt, mm: [6,12,18,24]". The row's own: "MEASURED a card with its edge over the pot's pile (stack.Donnie.14, stack.Vince.14, stack.Sal.14), asked back past it: stopped by stack.Donnie.14, 28.7 mm from where it lay, 1 ticks; highest over the felt 0.00 mm; its middle nearer a stack it lay over by 0.000 mm; the pile moved 0.000 mm; ...". The file's: "0 pairs at rest in one another at their own height but these, counted apart: 0 of a man's own two piles as the table lays them, 0 of the pot's own stacks as a night laid them".
COUNTS: 1 file, 12 tests, 1 not red, 11 skipped, 0 red. The row 381 ms; the file 384 ms; vitest's duration 1.24 s.
FORECAST AGAINST PRINT: G1 STOOD (exit 0). G2 STOOD (the row not red: every line l.450 to l.500). G3 STOOD (l.118 not red). G4 STOOD ([6,12,18,24]). G5 STOOD (1 and 11 of 12). G6 STOOD (0.381 s; 3.05 s). G7 STOOD (5 at the most). G8 STOOD (lows in 3 reads: memory 7,073 MB, / 1,887 MB).
So: the red of l.118 in the first start came with the throw at l.449 and not with H. MEASURED now, where 45.184 had it RECKONED.
THEN, B7723 7, on paper: kit/notes/b7723/PAGE.cost.md. Read for it: money.ts l.29 to l.31; onmove.ts l.155 to l.165.
A DIFFERENCE SAID (the Guard): B7714 6 carried the men's counts "Vince's 19 on counts 5 to 77, Donnie's 16 on 17 to 77"; by money.ts l.125 the waits are 1 to 73 and 1 to 61 ticks from the tick of making. My paper stands on the file; which count 0 his sum uses: UNKNOWN.

## 45.188 The mail for B7723 5, 6, 7 SENT 10:07:09 AM MT (the clock read alone right before); 3,869 characters by wc -m on the kept text (kit/notes/b7723/mail.1007.txt, the clock's place held by a mark of the same length). Paper named in it: f66aecbd30d70e53b989ac77a9b326fd043db34d.
SLIP SAID in the mail: kit/notes/b7723/PAGE.cost.md says pushToPot takes the highest first at money.ts l.155 and names l.151 to l.156; on the file pushToPot is l.149 to l.158 and the line that sorts by height is l.154.
The worktree stands on scratch/h0950 13599457, clean; the throwaway is gone from the tree (status 0). I stand on the lead's next word; the beat is the loop's (beat 13 686b32b8 9:55:17 AM; next due 10:10:17 AM).

## 45.189 B7726 (10:15 AM MT) received: 5 (i) to (iv) on paper, reading only, no start, nothing typed; mail by 10:48 AM. READS NAMED BEFORE THEY ARE MADE (all on trees I hold; no fetch of another's branch; no run of the engine):
- git diff 07307998..13599457 -- src/scenes/table/things.ts (H's 28 lines in, 3 out).
- src/scenes/table/things.ts on 13599457: footprintHolds, bothOfPot, outlinesCross, pileAhead, pileUnderAt, settlePiles, restOf, layAt, the wake pass.
- src/scenes/table/money.ts (potPlace, bringStacks, pushToPot, toPot, potTo), cards.ts (pathAt, the way's end, holdPointOf), layout.ts (the pot's place, MAN_HOLD, the seat, the eye), kinds.ts (stack), landing.ts (footprintOf, gapBetween), queries.ts.
- grep by word only (no opening of a head's file, no line of src/hands or src/shop read beyond a grep of a name's count) for the hand's height on its way to the pot and the seat's eye: src/scenes/table, config (not look.json's values changed; read only), tests.
- tests/table.{letgo,rankingput,sim,physics,rideover,namedplace,twonights,fansteps,turnshort,tier-and-engine,answertaken,layout}*.test.ts and the hands' and men's night tests: grep -n for the lines that ask a pot's heights, tops, levels or pairs.
- a python sum of my own over numbers read from those files (no engine, no vitest, no node of the repo's code).

## 45.190 B7726 5 (i) to (iv) ON PAPER: kit/notes/b7726/PAGE.h.md, with the sum (sum.py.txt) and its print (sum.out.txt). No start; nothing typed; no line of the repo run. FOUND: H's height is set at things.ts l.693 from every lying pot stack whose outline the lander's crosses; BY SUM one fill of 34 (config seed 1987) gives 21 levels, 863.00 mm, 3 at one level (the second table's carried three), and 21 of 33 with no stack one level under holding the middle. FORECAST RED under H: tests/table.twonights.test.ts l.181. The form H2 by sum: 22 levels, 132 mm.

## 45.191 The mail for B7726 5 SENT 10:27:51 AM MT (the clock read alone right before); 3,979 characters by wc -m on the kept text (kit/notes/b7726/mail.1027.txt, the clock's place held by a mark of the same length). Paper named in it: 642f62bffd24c9b32b95b2bc192bf6ec27c4e9e6.
SLIPS SAID in the mail: (1) kit/notes/b7726/PAGE.h.md says tests/table.slideback lays its four by layAt at l.440; by grep it is l.442. (2) src/core/random.ts l.87 to l.98 was read for the sum and was not among the reads named at 45.189.
THE BEAT: the loop's beat 15 (due 10:25:20 AM) wrote no line to the log; the loop lives (its sleep of 900 s began about 10:25:28 AM). Cause UNKNOWN. The beat branch's tip was then 86fb1910f7e9dfc79969886bf90576d06e2af477, "Table: heartbeat of the second builder, 10:17:06 AM MT" (read by one fetch of my own named branch agent/blender-table-beat): the branch carries his beats too; the tip 86f0170e I called UNKNOWN at about 9:54 AM may have been one of his (not read: UNKNOWN). I pushed a beat BY HAND, not forced: c27610f7193f0efcafed8e5465566a4dcea8a9b3, 10:27:07 AM MT, 16 min 47 s after beat 14 (10:10:20 AM). The loop's next is due about 10:40:28 AM.
The worktree stands on scratch/h0950 13599457, clean. I stand on the lead's next word.

## 45.192 B7736 (10:40 AM MT) received. It says one line reached the lead in place of a mail of mine ("This agent's turn failed: Response blocked by safety filter"), about two minutes after B7731 reached me (10:37 AM). B7731 IS NOT BEFORE ME: I hold no word of it, and no folder, file or commit of mine names it. What stands, MEASURED at 10:40:44 to 10:40:53 AM MT:
- Home tree /home/user/wt: HEAD 135994577fd929f61d2dcb374ff86ceed16774d0 (scratch/h0950), status 0 lines; no tests/zz_* file. Remote agent/blender-table-trial-h0950 135994577fd9: as I left it.
- pgrep: vitest 0, node 0, blender 0, vite 0.
- Paper: local and remote tip 7a423491b331f1d44fe15d9eb93f4f9985677fa2 (my 45.191, 10:28 AM): no commit since. No file under tests, src or config newer than 10:28:30 AM; under /dev/shm only the beat loop's own beat2.out. So nothing typed and nothing started since my mail of 10:27:51 AM: MEASURED.
- agent/blender-table 9b6eac125347, not moved. Approved 0 lines, 15 OK. / 1,889 MB free; memory 7,345 MB.
- THE BEAT: the loop's beats 15 and 16 wrote no line; the loop's own print (beat2.out) says, four times at its end: "fatal: unable to access 'https://github.com/BrandonChurch93/VR-Poker.git/': CONNECT tunnel failed, response 407". The loop lives and sleeps; a git call from my own shell goes through. The beat branch's tip is a70ccd4709a423bdce5ba90a682f5094e7955215 (ls-remote; whose: UNKNOWN, not read). A beat by hand on that branch needs one fetch of it, and B7736 grants no fetch: so THIS COMMIT IS MY BEAT, on the paper branch, 13 to 14 minutes after c27610f7 (10:27:07 AM), and so are the next paper commits until the lead says otherwise.
Nothing named, offered or laid. No bar MET.

## 45.193 The mail for B7736 SENT 10:41:41 AM MT (the clock read alone right before); 2,285 characters by wc -m on the kept text (kit/notes/b7736/mail.1041.txt, the clock's place held by a mark of the same length). It says: B7731 is not before me, its gist asked; what stands (45.192); the beat loop's red by its own print; the ask for one fetch a beat or the beat on the paper branch. Paper named in it: 795a0878a1a1906e3c6c89ec3458f9dfaac39bc3.
This commit is a beat too. The next is owed by 11:00 AM MT. I stand on the lead's word of B7731's gist; nothing is typed and nothing started meanwhile.

## 45.194 B7737 (10:43 AM MT) received: the gist of B7731; 3 (i) to (iii) on paper, each pushed as done; then 4, the form typed on ONE new scratch tree off 07307998 (money.ts alone, 24 lines at most) and ONE start of the 12 files of tests/table.*; the beat by hand on this branch, no fetch. Mail by 11:16 AM. READS NAMED BEFORE THEY ARE MADE (trees I hold; no fetch):
- src/scenes/table/index.ts l.95 to l.130 and l.160 to l.175; money.ts l.20 to l.35, l.60 to l.160, l.190 to l.300; cards.ts startPath (l.95 to l.160) for delayTicks and waitsWith.
- tests/table.potfree.test.ts whole; in every tests/table.*.test.ts a grep -n for toPot, pushToPot, potPlace, freePotPlace, potOf, "pot" in an expect, and the lines about them.
- my own papers on this branch for the kept seconds of the 12 files (grep in kit/notes).
- /dev/shm/b7723/run.sh (my own script) to make the next from; package.json and vite.config.ts read only, for the test command.
- a python sum of my own (kit/notes/b7726/sum.py.txt widened); no line of the repo run before the granted start.

## 45.195 B7737 3 (i) ON PAPER: kit/notes/b7737/PAGE.i.md. The 1 and the 4 are made by the top up's own bringStacks (index.ts l.122) and taken by pushToPot l.154 as the highest; they go by toPot with delay 3 n. MY 1 to 73 and 1 to 61 FALL: by money.ts l.125 with 20 made they are 5 to 77 and 17 to 77, the men's. My 136 and 120 fall: 140 and 136.

## 45.196 B7737 3 (ii) and (iii) ON PAPER: kit/notes/b7737/PAGE.ii-iii.md, sum2.py.txt, sum2.out.txt. FORECAST RED under the form: tests/table.potfree.test.ts l.91 (holds a rule; 13 of 15 places differ by sum, seed 7). BY SUM the form's heap: 22 levels, 132 mm at the bound of 125 mm; 25 levels, 150 mm at 145 mm; 33 levels, 198 mm at 165 mm: a wider bound makes it taller. The deck's middle is hidden from the seat's eye under H and under the form, not today.

## 45.197 B7737 4, THE START'S LIMIT, said before anything is typed: NO START. The kept seconds on my papers for the 12 files of tests/table.* (letgo, rankingput, sim, physics, rideover, namedplace, twonights, fansteps, turnshort, tier-and-engine, answertaken, layout): only four are kept. table.fansteps 289.777 s, table.twonights 197.480 s, table.turnshort 33.647 s (kit/notes/b7317/facts/c.summary.txt); table.answertaken 4.137 s (kit/notes/b7668/t.796aa9b7.14files.out.txt). Those four alone: 525.041 s; plus a quarter 656.30 s. That passes 600 s, so by B7737 4's own word there is no start; and the other eight have no kept seconds on my papers: UNKNOWN. Processes of mine now: 0 vitest, 0 node; the beat loop alone.
What is still done under 4: the form typed on ONE new scratch tree off 07307998, money.ts alone, 24 lines at most, pushed with its hash, called scratch. No start, no tsc, no build on it. So no forecast STOOD or FELL: the forecasts of 45.196 stay forecasts.

## 45.198 B7737 4, THE FORM TYPED ON SCRATCH: tree bad9bef0d00b440633fa4e9b9d23d6988ac245a7 (local scratch/form1048, remote agent/blender-table-trial-form1048), off 07307998cb2eca1b0b812caa47e09c7a6c1c002a; src/scenes/table/money.ts alone, 19 lines in, 2 out (git diff --numstat), all in freePotPlace and its one import line; the diff kept at kit/notes/b7737/form.diff.txt. Not run: no vitest, no tsc, no build; no start (45.197). `new WeakMap` in src/scenes/table still 4; no import from src/shop. Thirteen scratch trees now; none named, offered or laid; no bar MET.
WHAT IT DOES, by its lines: before the early return it lists the heap's stacks (kind stack, spot "pot", in no hand; lying on the table, or on a way, taken at the place and turn they go to), each with a level: a lying one from its height over the felt, one on its way as one over the highest listed stack that holds its middle (footprintHolds). A place is free only if, at the level the piece would rest there (one over the highest that holds its middle), its outline crosses no listed stack at that level or higher (gapBetween 0). The early return now also asks that the heap is empty. The last loop (none free: the first no piece holds that is clear of the cards) is as it was.
KNOWN LIMITS, by reading, not by a run: (1) a piece on its way gets its level from the stacks listed before it in the world's list, which is the order of making, not the order sent; (2) the search still ends after 96 places and then falls back to a place that may cross; (3) things.ts lays as before, so what is laid by layAt at a given place (tests/table.slideback l.442) is not touched.

## 45.199 The mail for B7737 SENT 10:49:32 AM MT (the clock read alone right before); 3,968 characters by wc -m on the kept text (kit/notes/b7737/mail.1049.txt, the clock's place held by a mark of the same length). Paper named in it: ad5306635dcb8391096d62b7563af870fc5ebbb1. It carries: 3 (i) to (iii); the form typed on scratch bad9bef0; NO START (the limit passes 600 s); the ask for one start of seven files under 400 s (the kept seconds of six: potfree 0.392, slideback 2.611, cards 21.472, dynamics 36.662, answertaken 4.137, twonights 197.480: 262.754 s; namedplace UNKNOWN).
The worktree stands on scratch/form1048 bad9bef0, clean; scratch/h0950 13599457 not moved. This commit is a beat; the next is owed by 11:09 AM MT. I stand on the lead's next word; nothing is typed and nothing started meanwhile.

## 45.200 (10:55:30 AM MT, Dec 13) B7741 received; THE FORECAST for the one start, pushed before it; the reads named
RECEIVED: B7741 (10:54 AM): 1 taken, the event order to read by file; 2 the form taken as typed, not run; 3 ONE start granted on bad9bef0, seven files, bound 400 s, forecast first; 4 on paper by sum, the lowest-rest rule for 34 and 37 at bounds 125, 145, 165.
GUARD: the ruling names my paper ad530663; that is 45.198; the paper's tip at my mail was ee908782959f1df63a5fb3543119a0148a9e5f27 (45.199). My paper stands. The ruling's "your 136 and 120 fall": my paper holds 140 and 136 as the mended numbers; I do not find 136 and 120 as a pair on my paper; UNKNOWN which line of mine they are.
THE START (not yet made): script /dev/shm/b7741/run.sh, sha256 da69c58343a030f3bd9db750f59a9c961e14f61d21e015b4d4b90574f8e3cfb3, kept as kit/notes/b7741/run.sh.txt. Tree bad9bef0d00b440633fa4e9b9d23d6988ac245a7, clean (status 0 lines); against 07307998 one file changed, 19 in, 2 out (MEASURED now). No probe, no throwaway, no name set: the seven files as they stand, each there and the same as on 07307998 (the script counts 7 or does not start). Their blobs: potfree 470b257a, slideback 3c467ab9, cards c7c423d2, dynamics 91a909ce, answertaken 4cff5028, twonights 79a34b20, namedplace 7b08f25b.
COMMAND: timeout 400 env NO_COLOR=1 npx vitest run --no-file-parallelism --maxWorkers=1 (the seven files). PROCESSES: 1 start (one vitest, one worker); alive before, MEASURED now: 0; no render process. FLOORS read now: / 1,886 MB free (floor 1,640; the stop 1,600); memory 7,342 MB (floor 5,000). LIMIT: 400 s as granted; kept seconds of six 262.754 s, namedplace UNKNOWN; whether the run ends inside 400 s: UNKNOWN. If the bound ends it (exit 124): I stop and mail at once; no retry.
FORECAST BY LINE (as worded in kit/notes/b7737/PAGE.ii-iii.md, not re-worded; line numbers read again now by sed on bad9bef0):
- F1 tests/table.potfree.test.ts l.91: RED (holds a rule, pins no found fault).
- F2 potfree, every other line (l.54, l.81, l.94, l.113, l.114, l.124, l.125, l.159, l.160, l.169 to l.185): NOT RED.
- F3 tests/table.slideback.test.ts l.449 and l.118, and the rest of the file: NOT RED.
- F4 tests/table.cards.test.ts l.386 to l.391, and the rest of the file: NOT RED.
- F5 tests/table.dynamics.test.ts l.525, and the rest of the file: NOT RED.
- F6 tests/table.answertaken.test.ts l.124, l.154: NOT RED, WEAK.
- F7 tests/table.twonights.test.ts l.181: NOT RED, WEAK; the rest of the file NOT RED.
- F8 tests/table.namedplace.test.ts l.110 NOT RED; l.376 NOT RED, WEAK.
- F9 the form was never run or type-read: a line of it that does not load would red all seven; forecast: it loads.
- F10 exit 1 (by F1), not 0.
READS NAMED before they are made (item 1's NOT READ): src/scenes/table/index.ts; and ONE grep of names only, rg -l "man_tops_up" over src and tests, to find the file that sends the top up's event and the payment's; the files it finds are named in a pushed line before any is opened; no head's file is opened. Item 4: my own sum (kit/notes/b7737/sum2.py.txt) and money.ts, layout.ts as already named.
Nothing named, offered or laid. No bar MET.

## 45.201 (10:55:52 AM MT, Dec 13) the start made; the files of item 1's read named before any is opened
THE START MADE: /dev/shm/b7741/run.sh, its head line: commit bad9bef0d00b440633fa4e9b9d23d6988ac245a7 changes 0; / free 1885 MB; START 10:55:37 AM; available 7345 MB; processes before 0. It runs; nothing else is started beside it.
THE GREP MADE (names only, as named in 45.200): rg -l "man_tops_up" src tests finds 14 files: src/game/{referee.ts, transcript.ts, game.ts, events.ts}, src/talk/adapter.ts, src/scenes/sal/puppet/respond.ts, src/scenes/table/index.ts, and 7 files of tests.
READS NAMED NOW, to be made after this line is pushed, reading only, no line touched: src/game/game.ts, src/game/referee.ts, src/game/events.ts (which sends man_tops_up and the payment's event, and in what order on one count); src/scenes/table/index.ts (how the events of one count reach l.108 and l.121). Not opened: src/talk, src/scenes/sal, src/hands, src/shop, any head's file.
Nothing named, offered or laid. No bar MET.

## 45.202 (10:56:46 AM MT, Dec 13) B7741 1, BY FILE: the top up's event comes before the payment's on that count
READ (as named in 45.201; no line touched): src/game/game.ts, src/scenes/table/index.ts. src/game/referee.ts and events.ts were grepped for the name only, not read further.
- src/game/game.ts l.1202 pay: for a man short of the sum, the loop of l.1204 adds the top up and SENDS man_tops_up at l.1208, inside pay, before pay returns.
- Each payment's own event is sent AFTER its call of pay, by line: the ante, pay l.451 then ante_paid l.454; the keys matched, pay l.460 then keys_matched l.463; a move, pay l.618 then noteMove l.643, which sends "move" at l.662 to l.663.
- emit (l.1254 to l.1259) gives the event the game's tick (l.1255) and pushes it on the list (l.1257) in the order sent. So both events carry one tick and the top up's stands first on the list.
- The table shows the list in its order: index.ts l.300 (the head of the list, the men's pushes, l.283 to l.287) and l.348 (the rest), each i from the low end. So the top up's bringStacks (l.122) runs before the payment's pushToPot (l.108 or l.113) on that count.
SO BY FILE: the top up's event comes before the payment's on that count, and 45.195's account (the payment finds all 20 made and takes the highest waiting) stands on this order.
NOT READ: where world.game.happenings is filled from the game's list (not in src/core or src/game by a grep of the name; src/capture has it; not opened). That it keeps the order: UNKNOWN by file; STATED by index.ts l.281 to l.282 ("the order shown is the game's").
Nothing named, offered or laid. No bar MET.

## 45.203 (10:58:04 AM MT, Dec 13) B7741 4 by sum: kit/notes/b7741/PAGE.4.md (sum3.py.txt, sum3.out.txt)
Lowest of the free, seed 1987, one fill: 34 stacks 90 mm (bound 125), 66 (145), 72 (165); 37 stacks 96, 72, 78 mm; today's rule 66 mm in each; the form 132, 150, 198 and 144, 168, 216. The deck's middle seen in 5 of 6 (hidden for 37 at 125). Check by cut area: 0 crossing pairs, 0 landers unheld, 12 rows. Lines: money.ts alone, 8 in, 5 out by my count; not typed. The run of 45.201 still goes as this is pushed.
Nothing named, offered or laid. No bar MET.

## 45.204 (11:01:33 AM MT, Dec 13) THE ONE START ENDED: exit 1, 307.529 s; A RED I DID NOT FORECAST: tests/table.potfree.test.ts l.180, two rows
THE PRINT (kit/notes/b7741/t.bad9bef0.7files.out.txt, 455 lines, sha256 a003bc19b9a54e5e…): commit bad9bef0d00b440633fa4e9b9d23d6988ac245a7 changes 0; START 10:55:37 AM, END 11:00:46 AM; exit 1, 307.529 s of the 400; Test Files 1 failed, 6 passed (7); Tests 3 failed, 78 passed (81). LOWS in 303 reads: memory 6,643 MB, / 1,869 MB free; processes matching "vitest" at once the most 5 (ONE start, one worker; the wrapper, npx and node's own are among the 5; none a render). After: status 0 lines, processes 0, / 1,884 MB free.
BY FILE: slideback 12 tests 2.508 s; twonights 2 tests 198.300 s; namedplace 30 tests 36.246 s (its seconds were UNKNOWN before); dynamics 9 tests 37.138 s; cards 16 tests 21.669 s; answertaken 4 tests 4.106 s; potfree 8 tests, 3 failed, 0.425 s.
THE REDS, each with its line and number, no cause named beyond the print:
- R1 tests/table.potfree.test.ts l.91 (row "with nothing of the player's in the ring each piece goes to potPlace(n) ..."): piece 4 (stack.Donnie.11) from potPlace(4): 0.03629091841339233, the bar under 1e-9.
- R2 tests/table.potfree.test.ts l.180 (row "no man's stack comes to lie into a stack of the player's that lies in the ring at (0.11, 0.045)"): the least gap 0, the bar 0.003 less 1e-9 at the least; the print's list has stack.Vince.14 0.0 and stack.Vince.10 0.0 mm.
- R3 tests/table.potfree.test.ts l.180 (the same place, "... and is the pot's where it lies"): the least gap 0; the print's list has stack.Vince.12 0.0 mm.
The two rows of l.180 at (0, 0.09) are not red. Lines after l.91 and l.180 in the three red rows (l.94; l.181 to l.185): NOT REACHED.
EACH FORECAST (45.200, not re-worded):
- F1 potfree l.91 RED: STOOD. Its detail from my sum (the first to differ is piece 2, seed 7) FELL: the print's first is piece 4.
- F2 potfree every other line NOT RED: FELL at l.180, in 2 of its 4 rows. The line HOLDS A RULE (B1829 (1): no man's stack into the player's stack in the ring, 3 mm); it pins no found fault. 5 of potfree's 8 rows are not red.
- F3 slideback NOT RED (l.449, l.118): STOOD. F4 cards: STOOD. F5 dynamics (l.525): STOOD.
- F6 answertaken l.124, l.154 NOT RED, WEAK: STOOD. F7 twonights l.181 NOT RED, WEAK: STOOD. F8 namedplace l.110, l.376 NOT RED: STOOD.
- F9 it loads: STOOD. F10 exit 1: STOOD (by two lines, not the one forecast).
So 9 of 10 STOOD and F2 FELL. The form as typed on bad9bef0 breaks a rule the tree of record keeps (l.180 is not red on 07307998: STATED by the kept runs, not run again now). What in the 19 lines lets a piece lie at gap 0 to his stack: NOT READ; no cause named.
A read on scratch calls no bar MET. No retry, no second start. Nothing named, offered or laid. No bar MET.

## 45.205 (11:02:49 AM MT, Dec 13) the mail for B7741 sent 11:02:26 AM MT, 3961 characters: kit/notes/b7741/mail.1102.txt
Red first (potfree l.180, two rows, not forecast); the start's print; each forecast STOOD or FELL; item 1 by file; item 4 by sum. I stand: nothing typed, nothing started. The beat is kept by hand on this branch; the loop's own beat has not gone again (its log's last line is 15, 10:27:07 AM, by hand).
Nothing named, offered or laid. No bar MET.
SLIP SAID: commit 2e319853 carried the mail's file alone; this entry's text was not appended there (a path of mine was not absolute). It is appended here; nothing was moved back or forced.

## 45.206 (11:16:08 AM MT, Dec 13) B7746 received; the reads named before they are made
RECEIVED: B7746 (11:12 AM): the start taken; 4 (i) what in the form's 19 lines gives l.180's two reds and why (0, 0.09) stays green; (ii) why l.91 reads piece 4 where my sum said piece 2; (iii) the least change that keeps l.180's rule, with a forecast for the seven files; (iv) where world.game.happenings is filled; 5 that change typed on ONE scratch tree off bad9bef0, 12 lines at most; 6 ONE start of potfree alone; 7 one mail; 8 after it, on paper, the hold and the wrist.
GUARD: none; the ruling's hashes and counts agree with my paper (bad9bef0, 307.529 s, 3 of 81, tip 001eb803 at the mail; the tip is now 19847bd6ce0b716fc00919e25026abd581ecc470, 45.205).
READS NAMED NOW, reading only: src/scenes/table/money.ts on bad9bef0 (freePotPlace whole, potPlace, pushToPot, toPot, takeWhereItLies); src/scenes/table/things.ts (footprintOf, footprintHolds, gapBetween, outlinesCross); tests/table.potfree.test.ts (whole); the print kit/notes/b7741/t.bad9bef0.7files.out.txt; my sums sum2.py, sum3.py. For (iv): ONE grep of names only, rg -l "happenings" over src; the files it finds are named in a pushed line before any is opened; no file of src/hands, src/shop or a head's is opened.
Nothing named, offered or laid. No bar MET.

## 45.207 (11:19:45 AM MT, Dec 13) B7746 4 (i) and (ii), by file and by sum (kit/notes/b7746/sum4.py.txt, sum4.out.txt)
THE SUM: a port of freePotPlace AS TYPED on bad9bef0 for the test's own push (15 pieces sent on one tick, each on its way when the next is sent; n the count of the pot's pieces, toPot l.270; potPlace reads config.seed 1987, money.ts l.110, not the test's seed 7; the world's list in the order made, setup.ts l.35 by a grep of the name: Donnie, You, Vince, Sal, each seat's stacks by number). THE CHECK of the port against the print of the start (another road): row 1's number 0.03629091841339233 m for piece 4 is reproduced to all 17 places; all 15 gaps of each red l.180 row are reproduced to the 0.1 mm the print gives (30 of 30).
(i) BY FILE: the only returns of freePotPlace that do not pass `free` are the fall-back's (money.ts l.261 to l.265); it reads held and offTheCards (l.263) and NOT notTheHeaps, where his stack in the ring is kept (l.224). The form's line in `free` (l.249, crossesAtItsLevel) is what leaves no place free. BY SUM, his stack at (0.11, 0.045): for piece 5 (stack.Vince.14) of the 97 places 5 to 101, 94 cross a heap stack at their level or higher (48 for that alone), 33 are nearer than 3 mm to his stack, 27 to a card, 2 held: none free. The fall-back takes place 5 (his own row; pieces 5, 8, 9 go by the fall-back to places 5, 8, 9: Vince.14 and Vince.10 at 0.0 mm, Vince.11 at 33.0) and places 7, 8, 9 (taken row; pieces 5, 6, 7: Vince.12 at 0.0 mm).
WHY (0, 0.09) STAYS GREEN, by sum: there the same piece has 82 (his own) and 84 (taken) of 97 crossing at their level, and a free place is found for all 15 pieces; no piece goes by the fall-back, so l.250's 3 mm is kept by `free` itself. Under today's rule no piece goes by the fall-back in any of the four rows.
(ii) WHY PIECE 4, two things, both mine: (a) my page reckoned row 1 with seed 7; potPlace reads config.seed (1987) whatever the test's seed; with 1987 my sum2 said piece 3. (b) my sum2 gave each heap stack its level in the order sent; the form as typed gives a stack on its way its level from the stacks before it in the world's LIST (money.ts l.229 to l.236, levelAt at l.235), and the test sends .14, .12, .13, .10, .11 while the list holds .10 to .14: so a stack sent first can be given the higher level. By sum with the list's order: places 0, 1, 2, 3, 6, 7, 9, 12, 15, 17, 23, 28, 36, 44, 49; the first to differ is piece 4 (stack.Donnie.11), place 6 for 4, 0.03629091841339233 m: the print's number. (This is the limit said on 45.198: on-way levels use the world's list order.)
SLIP SAID: 45.206 named things.ts for footprintOf and gapBetween; a grep of names finds them in landing.ts (l.318, l.215); landing.ts and setup.ts were not opened, only that grep line read.
Nothing named, offered or laid. No bar MET.

## 45.208 (11:20:20 AM MT, Dec 13) B7746 4 (iii): the least change that keeps l.180's rule; its forecast by test; NO START under 6, said before typing
THE CHANGE (to be typed after this line is pushed, on ONE scratch tree off bad9bef0, money.ts alone): when no place is free under the form, ONE pass by the rule before the form (the same 97 places; 3 mm from what lies in the ring and from the two cards; one piece to a place; no level asked) before the fall-back as it is. In lines: `free` takes a second word, level, true unless said (l.247, l.249: 2 in, 2 out); after l.259 a comment and a loop of 4 lines (5 in). 7 in, 2 out by my count; under the 12. No other file.
WHY THIS AND NOT A LINE IN THE FALL-BACK: one line at l.263 that asks the 3 mm of the ring there too is smaller (1 in, 1 out), and by sum keeps l.180 (least gaps 6.7, 6.7, 3.7, 3.7 mm); but the fall-back is what potfree's row "with the keys staked in the heap's middle and no place free of them" stands on (l.34 of its block; the keys lie in the ring), and with that line no place would pass it there and l.265 returns the first place unread: FORECAST RED at that row's lines for the cards. So the pass is the least that keeps both.
BY SUM (sum4, "VARIANT B"): row 1 the same 15 places as the form as typed; l.180's four rows: least gap 6.7, 6.7 (0, 0.09) and 3.7, 3.7 mm (0.11, 0.045), the bar 3; no two pieces at one place; by the pass of today go piece 5 (his own row) and pieces 5, 6 (taken row); no piece by the fall-back.
FORECAST BY TEST for the seven files on that tree:
- G1 potfree row 1 (l.91): RED, the same number, piece 4 (stack.Donnie.11), 0.03629091841339233 m.
- G2 potfree l.180, all four rows: NOT RED.
- G3 potfree's other three rows (the 60 places asked; the fifteen pushed; the keys staked, 45 stacks): NOT RED; the keys' row WEAK (not summed).
- G4 so potfree: 1 failed of 8, exit 1.
- G5 slideback, cards, dynamics, answertaken, twonights, namedplace: NOT RED each, WEAK: the pass moves only a piece for which the form found no free place while a thing lay in the ring; how often that falls in those files: UNKNOWN. NOT GRANTED to run; not run.
- G6 it loads.
WHAT IT DOES NOT MEND: a piece that goes by the pass lies as today's rule lays it, so it can cross a heap stack at its level (the fault the form was typed against) for that piece. Row 1's red stays: it holds the heap's order, which the form changes.
6, NO START, SAID NOW: the ruling's bound is potfree's seconds in my print plus a quarter. My print: potfree 8 tests, 0.425 s; plus a quarter 0.531 s. That is the tests' own time; a whole vitest start of one row took 3.05 s on this machine (the start of B7723, kept). A start bound at 0.531 s would be ended by its bound. So I make NO start, and ask: ONE start of tests/table.potfree.test.ts alone on the new tree, bound 60 s (the bound of B7723's start), one vitest, one worker, 1 process.
READS NAMED for (iv), after this line: the grep rg -l "happenings" over src is made (names only); of what it finds, to be opened: src/core/world.ts, src/core/CONTRACT.md; and src/game/system.ts or src/main.ts if the grep's tail names one. Not opened: src/sound, src/capture, src/ui, src/scenes/sal.
Nothing named, offered or laid. No bar MET.

## 45.209 (11:21:11 AM MT, Dec 13) B7746 5 the change TYPED on scratch 7892833d; 4 (iv) by file; no start
5. TYPED: scratch tree 7892833d6be308f4a148ed5e99f41e8cb4474b76 (local scratch/pass1121; remote agent/blender-table-trial-pass1121), off bad9bef0d00b440633fa4e9b9d23d6988ac245a7; src/scenes/table/money.ts alone; 7 lines in, 2 out (MEASURED by git diff --shortstat); the diff kit/notes/b7746/pass.diff.txt. Approved 0 lines, 15 OK before the commit; status 0 after; new WeakMap in src/scenes/table 4. NOT RUN, not type-read, no build. FOURTEEN scratch trees now. Not named, not offered, not laid.
6. NO START (as said on 45.208 before the typing): the bound by the ruling's rule is 0.531 s; asked: ONE start of potfree alone on 7892833d, bound 60 s.
4 (iv) BY FILE: src/game/system.ts l.38: world.game.happenings = n.events.slice(shown), n the night (l.37), shown the count already shown (l.35, set l.40); l.109 empties it as the night sits down. A slice keeps the list's order. src/core/world.ts l.99 to l.100: "The happenings of THIS tick, in order. Emptied at the start of the game's step." So the table's list (index.ts l.300, l.348) is the night's events from the last shown on, in the order they were pushed. NOT READ: that the night's events (src/game/night.ts l.51, l.71, a name only) are the game's own list of game.ts l.1257.
SLIP SAID: one grep of src/game/night.ts for the name "events" was made without that file named first; two lines of names read, nothing more.
Nothing named, offered or laid. No bar MET.

## 45.210 (11:22:52 AM MT, Dec 13) the mail for B7746 sent 11:22:26 AM MT, 3985 characters: kit/notes/b7746/mail.1122.txt
The loop's own beat did not go at 11:21 AM (its out file last written 11:10:29 AM, a 407; its log ends at beat 15). Asked: ONE start of potfree alone on 7892833d, bound 60 s; not granted yet; nothing started.
NEXT, B7746 8, on paper, no start: the hold and the wrist's 72.7 mm. READS NAMED NOW: my own paper (kit/notes/table-payhold.b6759.md and kit/notes/NOTMET.table.md on this branch) for where each was found; then src/scenes/table/ files alone (index.ts, things.ts, money.ts, cards.ts, layout.ts, onmove.ts) and the tests/table.* rows that ask them; any file outside src/scenes/table is named in a pushed line before it is opened; no file of src/hands, src/shop or a head's.
Nothing named, offered or laid. No bar MET.

## 45.211 (11:25:46 AM MT, Dec 13) B7746 8 on paper: kit/notes/b7746/PAGE.8.md (the hold; the wrist's 72.7 mm). No start; nothing typed.
The hold: the least mend I hold typed and run is W1 (796aa9b7): 115 lines in, 8 out, 4 files of src/scenes/table (MEASURED now by numstat), with numbers that are the men's to give; its forecast by test is what was measured on scratch (0 red of 112 with the switch empty; 4 red of 112, all men.reach l.186, l.196, with the trial's numbers). The wrist's 72.7 mm: on the trial trees c3d3f898 and d8ea58d1 alone by print (0743e0b4: 54.2); its least mend is one line of the men's by my paper's reading, or no restamp; none in the table's files. Reads made: my own paper; git diff --numstat between commits here; no file of the men's opened.
Nothing named, offered or laid. No bar MET.

## 45.212 (11:26:36 AM MT, Dec 13) B7754 received; THE FORECAST for the one start of potfree alone, before it
RECEIVED: B7754 (11:26 AM): 1 ONE start granted, tests/table.potfree.test.ts alone on 7892833d, bound 60 s; 5 after it, on paper: (i) l.91 written out, why the form with the pass still turns it red, whether a laying by levels can keep it; (ii) item 4's cause by file (the second table's: l.235 reads a stack on its way too low), and the least change to l.228 to l.236; (iii) item 8 of B7746; 6 one mail, with what the loop's 407 was to.
GUARD: none in its hashes. SAID: item 8 of B7746 is already on paper (45.211, 8407de8e, kit/notes/b7746/PAGE.8.md), written before B7754 reached me; a mail of it was written and NOT sent (kit/notes/b7754/mail.notsent.txt); it goes in the one mail.
THE FORECAST stands as pushed on 45.208 (b3c63b37), not re-worded: G1 potfree l.91 RED, piece 4 (stack.Donnie.11), 0.03629091841339233 m. G2 l.180, all four rows NOT RED. G3 the other three rows NOT RED (the keys' row WEAK). G4 potfree 1 failed of 8, exit 1. (G5, G6 stay forecasts: G6, it loads, is read by this start all the same.) Added now, seconds: under 10 s whole.
THE START (not yet made): script /dev/shm/b7754/run.sh, sha256 f647a801b35629f0c2c1ba58c743c99b77aef21ce6c6b6b6ee8205a5e6e9385d, kept as kit/notes/b7754/run.sh.txt. Tree 7892833d6be308f4a148ed5e99f41e8cb4474b76, status 0 lines (MEASURED now). No probe, no throwaway, no name set; the one file as it stands, blob 470b257a, the same as on 07307998 (the script checks or does not start). COMMAND: timeout 60 env NO_COLOR=1 npx vitest run --no-file-parallelism --maxWorkers=1 tests/table.potfree.test.ts. PROCESSES: 1 start (one vitest, one worker); alive before 0. FLOORS now: / 1,882 MB (1,640), memory 7,342 MB (5,000). If the bound ends it: I stop and mail; no retry.
Nothing named, offered or laid. No bar MET.

## 45.213 (11:27:04 AM MT, Dec 13) THE ONE START OF B7754 1, MEASURED: exit 1, 3.045 s; potfree 1 failed of 8 (l.91); G1 to G4 STOOD
THE PRINT (kit/notes/b7754/t.7892833d.potfree.out.txt, 59 lines, sha256 0368b59fbb6aec71…): commit 7892833d6be308f4a148ed5e99f41e8cb4474b76 changes 0; START 11:26:39 AM, END 11:26:42 AM; exit 1, 3.045 s of the 60; Test Files 1 failed (1); Tests 1 failed, 7 passed (8). LOWS in 3 reads: memory 7,083 MB, / 1,878 MB; processes matching "vitest" at once the most 5 (ONE start, one worker). After: status 0 lines, processes 0, / 1,881 MB.
THE RED, its line and number, no cause named beyond the print: tests/table.potfree.test.ts l.91, row 1: piece 4 (stack.Donnie.11) from potPlace(4): 0.03629091841339233, the bar under 1e-9.
NOT RED: l.180's four rows; the 60 places asked; the fifteen pushed; the keys staked, 45 stacks.
EACH FORECAST (45.208, not re-worded): G1 l.91 RED, piece 4, that number: STOOD, to the last place. G2 l.180 four rows NOT RED: STOOD. G3 the other three rows NOT RED: STOOD. G4 1 failed of 8, exit 1: STOOD. G6 it loads: STOOD. G5 (the other six files): not run, stays a forecast. Seconds under 10: STOOD (3.045).
THE SUM AGAINST THE PRINT, another road: the print's 15 gaps of each of the four l.180 rows are the sum's VARIANT B lists to the 0.1 mm (60 of 60); the least 6.7, 6.7, 3.7, 3.7 mm.
A read on scratch calls no bar MET. No retry, no second start. Nothing named, offered or laid.
READS NAMED NOW for B7754 5 (i), (ii), reading only: tests/table.potfree.test.ts l.76 to l.95; src/scenes/table/money.ts on 7892833d (l.193 to l.270, freePotPlace; toPot); src/scenes/table/cards.ts (startPath: what a stack on its way holds of where it goes, toX, toZ, toYaw, and the height it comes to lie at); src/scenes/table/things.ts (pileUnderAt, restOf: the height a lander is given); my sums. For 6: the loop's own files /dev/shm/b7683/beat2.sh, beat2.out and /dev/shm/b7657/beat.log.

## 45.214 (11:31:03 AM MT, Dec 13) B7754 5 (i), (ii), (iii) and 6 on paper: kit/notes/b7754/PAGE.5.md
(i) l.91 reads x and z alone and gives all 15 places in the flat; the pass is never reached at piece 4 (the form's loop returns place 6 first); a laying that moves a piece for its level cannot keep it; one that gives the height alone keeps it by sum (0 pairs; 15: 12 levels, 72 mm; 34: 21 levels, 126 mm) but leaves 7 of 14 (21 of 33) with no stack one level under holding the middle; not typed, not a way.
(ii) the second table's cause FOUND by file as he says (l.229, l.235, l.239), and the holder not counted can be a LAIN stack too; least change 6 in, 2 out in money.ts alone (lain first, then those on their way by pathEnd, cards.ts l.171); NOT typed; forecast l.91 RED still (piece 3 by sum, WEAK), l.180 NOT RED. My own fill of 34 in the order laid: 22 levels, 132 mm, 0 pairs (his 22, 132, 0); the night's 34 NOT CAST by me.
(iii) item 8 stands at 45.211.
6 the 407 was to the loop's fetch of agent/blender-table-beat (beat2.sh l.9); 8 lines, beats 15 to 18 twice each; the loop has ENDED by its own count, processes 0.
SLIP SAID: none found in this entry's reads; each was named on 45.213 first.
Nothing named, offered or laid. No bar MET.

## 45.215 (11:32:38 AM MT, Dec 13) the one mail of B7754 6, sent 11:32:14 AM MT (clock read alone, immediately before the send)
The text as sent: kit/notes/b7754/mail.1132.txt (3,897 characters by wc -m, under 4,000). Before it, a read of the remote that writes nothing (ls-remote of two refs): agent/blender-table 9b6eac1253478aabeca12e761f7d7dbb54582aef, not moved; the paper branch at 0f8837e460d4514bf47bd623b3a622385c291dfc.
SLIP SAID: the mail's 5 (i) leaves out PAGE.5's line (c) (turning a piece at its place: NOT CAST), cut for length; it stands on the page.
STATE: no start in hand; processes 0; fourteen scratch trees, none named, offered or laid; the hold and the wrist's 72.7 mm FOUND, NOT MENDED; onmove.ts 161, 162 NOT TYPED. The loop has ended; the beat is by hand on this branch; next by 11:51 AM.
Nothing named, offered or laid. No bar MET.

## 45.216 (11:35:13 AM MT, Dec 13) B7760 received (11:34 AM); the reads named before they are made
RECEIVED: B7760: 3 on paper (i) the order inside one tick, by file, and whether my least change rests on it; (ii) the least change line by line with a forecast for potfree row by row, pushed BEFORE it is typed; (iii) in words, what l.91 would have to read. 4 then ONE start, a new scratch tree from bad9bef0 with those lines and nothing else, potfree alone, bound 60 s; a typecheck only if I hold a measured time under 120 s. 5 one mail; after it my own fill of 34 under the lowest free place with levels read true.
GUARD: none found in its hashes or counts.
READS NAMED NOW, reading only: src/scenes/table/cards.ts (the loop that steps the ways, about l.330 to l.372; PATH's numbers; startPath l.100 to l.170); src/scenes/table/things.ts (layAt and what it reads under a place); src/scenes/table/money.ts (pushToPot l.149 to l.158, toPot l.268 to l.280, freePotPlace); tests/table.potfree.test.ts l.20 to l.66 (how the 15 are sent, their ticks); my own paper, a grep for a measured time of a typecheck; package.json's scripts (the typecheck's command).
Nothing named, offered or laid. No bar MET.

## 45.217 (11:37:47 AM MT, Dec 13) B7760 3 (i), (ii), (iii) on paper BEFORE a line is typed: kit/notes/b7760/PAGE.3.md; THE FORECAST H1 to H10
(i) the file does say it: stepPaths goes by things.list and lays a stack at once (cards.ts l.354, l.365), so of two ending on one count the one earlier in the list is laid first; my change rests on it (the sort keeps the list's order among equal pathEnd). A LIMIT: the piece being placed has no way yet, so heap stacks that end after it are read without it under them.
(ii) the lines: 6 in, 2 out, money.ts alone. FORECAST on bad9bef0 with them (by sum6, WEAK: every fly assumed the same count of ticks): H1 row 1 l.91 RED, piece 3 (stack.Donnie.10), 0.05870226826344990 m. H2, H3 NOT RED. H4 (the keys) NOT RED, the weakest. H5 to H8 (l.180's four rows) NOT RED, least gaps 6.7, 6.7, 3.7, 3.7 mm. H9 1 failed of 8, exit 1, under 10 s. H10 the typecheck exit 0, under 10 s.
By the same sum, read by no test of potfree: as the 15 come to lie, pairs crossing at one level 13 today, 7 with the form as typed, 11 with the change: NOT 0.
(iii) in words: where (some place not before its own), why it passed, no crossing pair as they lie, held from below.
NEXT, named now: the lines typed on ONE new scratch tree off bad9bef0 (the fifteenth), pushed to a branch of my own; then one typecheck (1 process, bound 120 s) and the ONE start (1 process, bound 60 s), each named with its script's hash in the next entry before it runs.
Nothing named, offered or laid. No bar MET.

## 45.218 (11:38:43 AM MT, Dec 13) the lines TYPED on the fifteenth scratch tree, 944c0163dcbc9c8f228ad8a20e1ec834005c8366; the typecheck and the ONE start named before they run
TYPED: scratch/end1141 = 944c0163dcbc9c8f228ad8a20e1ec834005c8366, off bad9bef0d00b440633fa4e9b9d23d6988ac245a7; money.ts alone, 6 in, 2 out by git's numstat (MEASURED), the lines of 45.217 and nothing else; on GitHub as agent/blender-table-trial-end1141 (read back). Approved 0 lines, 15 OK; new WeakMap 4; status 0 lines. FIFTEEN scratch trees now; none named, offered or laid. 13599457, bad9bef0, 7892833d not moved.
THE FORECAST is H1 to H10 of 45.217 (d0e2e07fb4615b920184286b735fb3cbf66bb848), not re-worded.
FIRST, ONE TYPECHECK: script /dev/shm/b7760/tc.sh, sha256 730eb8d7e7f2a37173614e8193435d2f96b7e92a94e571a25770c3fc80f00c95 (kit/notes/b7760/tc.sh.txt): timeout 120 env NO_COLOR=1 npx tsc --noEmit; 1 process; bound 120 s; no retry. If it is not exit 0 I make no start and mail.
THEN THE ONE START: script /dev/shm/b7760/run.sh, sha256 5ad808e585d70b0dd5fb8378f422daa85766688d6565f3f12a0b3ec771b49011 (kit/notes/b7760/run.sh.txt; the script of 45.212 with the tree's hash and the folder changed, 2 lines): timeout 60 env NO_COLOR=1 npx vitest run --no-file-parallelism --maxWorkers=1 tests/table.potfree.test.ts; the file as it stands, the same as on 07307998 (0 lines of difference, MEASURED); no probe, no throwaway, no name set. PROCESSES: 1 at a time (the typecheck ended before the start; one vitest, one worker); alive now 0. FLOORS now: / 1,877 MB (1,640), memory 7,345 MB (5,000). Bound 60 s; if the bound ends it I stop and mail; no retry.
Nothing named, offered or laid. No bar MET.

## 45.219 (11:39:25 AM MT, Dec 13) THE TYPECHECK AND THE ONE START OF B7760 4, MEASURED on 944c0163: tsc exit 0, 5.729 s; potfree exit 1, 3.054 s, 1 failed of 8 (l.91, piece 3); H1 to H10 STOOD
THE TYPECHECK (kit/notes/b7760/tc.944c0163.out.txt): commit 944c0163dcbc9c8f228ad8a20e1ec834005c8366 changes 0; 11:38:46 to 11:38:52 AM; exit 0, 5.729 s of the 120; no line printed by tsc.
THE START (kit/notes/b7760/t.944c0163.potfree.out.txt, sha256 0b2de83b8c5bf1b6…): the same commit, changes 0; 11:38:57 to 11:39:01 AM; exit 1, 3.054 s of the 60; Test Files 1 failed (1); Tests 1 failed, 7 passed (8). LOWS in 3 reads: memory 7,079 MB, / 1,874 MB; processes matching "vitest" at once the most 5 (ONE start, one worker). After: status 0 lines, processes 0, / 1,877 MB.
THE RED, its line and number, no cause named beyond the print: tests/table.potfree.test.ts l.91, row 1: piece 3 (stack.Donnie.10) from potPlace(3): 0.0587022682634499, the bar under 1e-9.
NOT RED: rows 2 to 8. The print: 0 of the 60 answers nearer than 3 mm to a card, least 5.5 mm; the keys, 45 stacks, 0 nearer than 3 mm, least 5.5 mm; l.180's four rows least 6.7, 6.7, 3.7, 3.7 mm.
EACH FORECAST (45.217, not re-worded): H1 l.91 RED, piece 3, 0.05870226826344990: STOOD (the print drops the last 0). H2 STOOD. H3 STOOD. H4 (the keys) STOOD. H5 6.7: STOOD. H6 6.7: STOOD. H7 3.7, not red where bad9bef0 was red at 0.0: STOOD. H8 3.7: STOOD. H9 1 of 8, exit 1, under 10 s: STOOD. H10 tsc exit 0, under 10 s: STOOD.
THE SUM AGAINST THE PRINT, another road: the print's 15 gaps of each of l.180's four rows are sum6's to the 0.1 mm, 60 of 60. So for these rows the order the sum assumed (the n-th of each man, then the list) gives the places the table gave.
NOT READ BY THIS START: the pairs crossing as the 15 come to lie (by sum6 11 with the change, 7 as typed, 13 today): no test of potfree reads it; it stays a sum, WEAK.
A read on scratch calls no bar MET. No retry, no further start. Nothing named, offered or laid.
READS NAMED NOW for B7760 5 (after the mail): my own sums only (sum3, sum5, sum6 and kit/notes/b7741/PAGE.4.md); no file under src.

## 45.220 (11:40:52 AM MT, Dec 13) the mail of B7760 5, sent 11:40:00 AM MT (clock read alone, immediately before); then B7760 5 by sum: my own fill of 34, first free and lowest free, levels read true
THE MAIL as sent: kit/notes/b7760/mail.1140.txt (3,965 characters by wc -m). Before it a read of the remote that writes nothing: agent/blender-table 9b6eac12, not moved.
B7760 5, BY SUM (my sum3, kit/notes/b7741/sum3.py.txt and sum3.out.txt, pushed at 45.203, a0a30eab895d255a21fea90b695d6d83fd6ef3ef, 10:5x AM, before his mail of 11:33 AM; run again now, the print the same by sha256). ONE fill of 34, seed 1987, one stack at a time in the order sent, each laid at the level it comes to lie at (one over the highest laid stack whose footprint holds its middle), so the levels are read true by the way the sum is made; no stack is on its way when the next is placed. The three settings are the pot's bound at 125, 145, 165 mm.
  setting | rule        | levels | top mm | pairs crossing at one level | on the felt (level 1) | with no place | highest place
  125     | first free  | 22     | 132    | 0                           | 1                     | 0             | 75
  145     | first free  | 25     | 150    | 0                           | 2                     | 0             | 68
  165     | first free  | 33     | 198    | 0                           | 2                     | 0             | 96
  125     | lowest free | 15     | 90     | 0                           | 3                     | 0             | 124
  145     | lowest free | 11     | 66     | 0                           | 4                     | 0             | 104
  165     | lowest free | 12     | 72     | 0                           | 4                     | 0             | 97
  (today's rule, for the side: 11 levels, 66 mm at all three; pairs 35, 32, 32 by cut area.)
ANOTHER ROAD in the same sum: the pairs are counted a second time by the area one outline cuts from the other (0 in all six), and the landers with no stack one level under the middle (0 in all six).
SET BESIDE HIS (carried in B7760 2; his paper 16e44384 NOT OPENED by me, NOT CAST as his): his 22, 25, 33 under the first free; 15, 11, 12 under the lowest free; 0 pairs in all six; 3 or 4 on the felt under the lowest. Mine: 22, 25, 33; 15, 11, 12; 0 in all six; 3, 4, 4. The two agree in every number carried. UNKNOWN: whether his settings are my three bounds, and whether his fill is the night's or one like mine.
NOT IN THIS SUM: stacks on their way when the next is placed (the night sends up to 4 on one count; the limit of 45.217 (i)); the lowest-free rule under that is NOT CAST.
Nothing typed, nothing started. Nothing named, offered or laid. No bar MET.

## 45.221 (11:42:05 AM MT, Dec 13) the mail on B7760 5, sent 11:41:24 AM MT; a slip said; the next sum named
THE MAIL as sent: kit/notes/b7760/mail.1141.txt (2399 characters by wc -m).
SLIP SAID: my first read of the clock for it (11:41:20 AM) stood in one tool block with another call (a sed of the mail's file), not alone as the ruling asks. I did not use it: I read the clock again, alone in its block (11:41:24 AM), and sent at once with that time. Also 45.220's "10:5x AM" is 10:58:04 AM (said in the mail).
NEXT, on paper only, no start, no line typed; reads: my own sums only (sum6 and a new sum7 made from it). The question: for the 15 of potfree sent on one tick, what reading of the levels brings the pairs crossing at one level, as the stacks come to lie, to 0; and what that costs in levels and places.
Nothing named, offered or laid. No bar MET.

## 45.222 (11:42:31 AM MT, Dec 13) BY SUM (sum7, WEAK): the levels read true AGAINST THE PIECE BEING PLACED bring the pairs as they lie to 0 in row 1 and in three of l.180's four rows; one row runs out of places
THE SUM: kit/notes/b7760/sum7.py.txt, sum7.out.txt. For each place asked, the heap's stacks AND the piece itself are levelled in the order they end, and the place is free only where no two of them at one level cross (and 3 mm from his stack and the cards, as now). ASSUMED, as in sum6: every fly the same count of ticks, so the 15 end in the order (the n-th of each man, then the list); a lander lies one level over the highest lying stack whose footprint holds its middle. sum6's places under the same assumption were the table's in 60 of 60 gaps (45.219); this reading itself is checked against no run.
ROW 1 (nothing in the ring): places 0, 1, 2, 4, 6, 31, 43, 7, 9, 14, 47, 89, 28, 15, 18; none by the fall-back; as they come to lie 8 levels, 48 mm, pairs crossing at one level 0 (today 13; the form as typed 7; the change of 944c0163 11). l.91 would be RED at piece 3 (stack.Donnie.10), 0.05870226826344990 m, as on 944c0163.
HIS STACK at (0, 0.09), his own and taken: least gap 6.7 mm, none by the fall-back, highest place 67; 11 levels, 66 mm, pairs 0.
HIS STACK at (0.11, 0.045), taken: least gap 3.7 mm, none by the fall-back, highest place 62; 10 levels, 60 mm, pairs 0.
HIS STACK at (0.11, 0.045), his own: pieces 6 to 14 find none of the 97 free and go by the fall-back; least gap 0.0 mm (l.180 would be RED); 7 levels, pairs 10. (The pass of 7892833d is not in this sum.)
WHAT THE FILE WOULD NEED, in words, NOT TYPED, lines NOT COUNTED: freePotPlace would have to know, for each place it asks, the tick the piece itself would end there: toPot's tick and delay and the ticks of the way to that place. cards.ts reckons those inside startPath (l.127 to l.137) and gives no call that names them without starting the way. And for each place asked the whole heap is levelled again (97 places by the heap's count, each piece).
NOT CAST: a way over 0.47 m (a longer fly, another order); the night's four on one count; 34 stacks.
Nothing typed, nothing started. Nothing named, offered or laid. No bar MET.

## 45.223 (11:43:06 AM MT, Dec 13) the mail on 45.222, sent 11:42:49 AM MT (clock read alone, immediately before)
THE MAIL as sent: kit/notes/b7760/mail.1142.txt (2366 characters by wc -m).
STATE: B7760 3, 4, 5 done and mailed (11:40:00, 11:41:24, 11:42:49 AM). No start in hand; processes 0; fifteen scratch trees (944c0163 the newest), none named, offered or laid; the worktree on scratch/end1141, clean. The hold and the wrist's 72.7 mm FOUND, NOT MENDED; onmove.ts 161, 162 NOT TYPED. The loop has ended; the beat is by hand on this branch; next by 12:02 PM.
Nothing named, offered or laid. No bar MET.

## 45.224 (11:49:15 AM MT, Dec 13) B7763 received (11:49 AM); the reads named before they are made
RECEIVED: B7763: 3 on paper before a line is typed (i) the fewest lines by which freePotPlace knows the count the piece itself would end at each place it asks, without starting the way; forecast for potfree row by row; (ii) one new test file of no record, scratch alone, counting the pairs crossing at one level as the fifteen come to lie and after all lie, row 1 and l.180's four rows; a forecast for each count; (iii) the fourth row of l.180, by sum: what the fall-back would need. 4 then the sixteenth scratch tree; ONE typecheck (120 s), potfree alone (60 s), the new file alone (60 s). 5 one mail; after it the night's fill of 34 by sum.
GUARD: B7763 writes "your sum of 11:43"; my mail of it was sent 11:42:49 AM (45.223). No other difference found.
READS NAMED NOW, reading only: src/scenes/table/cards.ts (startPath whole, l.95 to l.172; pathAt l.179 to l.260; PATH l.78 to l.92); src/scenes/table/money.ts (freePotPlace l.193 to l.266 with its first loop l.203 to l.225; toPot l.268 to l.290; pushToPot; potOf, moneySpotOf); src/scenes/table/landing.ts (footprintOf, gapBetween, footprintHolds: their lines and what they take); tests/table.potfree.test.ts whole (to make the new file of no record after it); vite.config.ts (reading only: by what pattern a unit file under tests/ is taken; I do not edit it); my own sums.
Nothing named, offered or laid. No bar MET.

## 45.225 (11:54:11 AM MT, Dec 13) B7763 3 (i), (ii), (iii) on paper BEFORE a line is typed: kit/notes/b7763/PAGE.md; THE FORECAST K1 to K10 and P1 to P6
(i) money.ts alone on 944c0163, 21 in, 7 out (lines.diff.txt): toPot gives freePotPlace a call that starts the way on a COPY of the piece and reads pathEnd of the copy; crossesAtItsLevel levels the piece and the stacks that end after it in the order of their ends. FORECAST potfree: K1 l.91 RED, piece 3 (stack.Donnie.10), 0.05870226826344990 m. K2, K3 NOT RED. K4 (the keys) NOT RED, weakest. K5, K6 NOT RED, 6.7 mm. K7 the row at (0.11, 0.045), his own: RED at l.180, least gap 0.0 mm. K8 NOT RED, 3.7 mm. K9 2 failed of 8, exit 1, under 10 s. K10 tsc exit 0, under 10 s.
(ii) tests/table.potpairs.test.ts, 79 lines, of no record (potpairs.test.ts.txt). FORECAST of the counts, as they come / after all lie: P1 0 / 0; P2 0 / 0; P3 0 / 0; P4 (0.11, 0.045), his own: 3 / 3 (not sum7's 10: said on the page); P5 0 / 0; P6 5 passed of 5, exit 0, under 10 s.
(iii) by sum: the 97 hold 51 places clear of the cards and his stack; with places to 400 on none goes by the fall-back (highest 277), 0 pairs, 3.7 mm; the fall-back as it stands reads held and the cards alone.
SLIP SAID: tsconfig.json read by a grep before it was named (on the page).
NEXT, named now: the sixteenth scratch tree off 944c0163 with those lines and that file alone, pushed to a branch of my own; then ONE typecheck (bound 120 s), potfree alone (60 s), the new file alone (60 s), 1 process at a time, each named with its script's hash in the next entry before it runs.
Nothing named, offered or laid. No bar MET.

## 45.226 (11:54:57 AM MT, Dec 13) the lines TYPED on the sixteenth scratch tree, 1cf878053843543e3d3cf2034477f03e08552551; the typecheck and the two starts named before they run
TYPED: scratch/pairs1155 = 1cf878053843543e3d3cf2034477f03e08552551, off 944c0163dcbc9c8f228ad8a20e1ec834005c8366; by git's numstat money.ts 21 in, 7 out, tests/table.potpairs.test.ts 79 in (new); money.ts the same byte for byte as the copy the diff of 45.225 was made from (cmp); nothing else. On GitHub as agent/blender-table-trial-pairs1155 (read back). Approved 0 lines, 15 OK; new WeakMap 4; status 0 lines. SIXTEEN scratch trees now; none named, offered or laid. 13599457, bad9bef0, 7892833d, 944c0163 not moved.
SLIP SAID: 45.225's page says layHis is potfree's "l.57 to l.65"; the new file holds l.58 to l.65 (the comment line 57 is not in it).
THE FORECAST is K1 to K10 and P1 to P6 of 45.225 (7cf7486d0b7961d18b1b7d038968845bcd870911), not re-worded.
1. ONE TYPECHECK: /dev/shm/b7763/tc.sh, sha256 35ae3b8946362da1bcb68937f2bf0b26c717d192d951c51aa2dfb6f600e38f6a (kit/notes/b7763/tc.sh.txt): timeout 120 env NO_COLOR=1 npx tsc --noEmit. If it is not exit 0 I make no start and mail.
2. POTFREE ALONE: /dev/shm/b7763/run.sh, sha256 d5654647b25d0f703c3c3fa90b09cc63418d7dd0e972e4da2188e7a8456d69ff (kit/notes/b7763/run.sh.txt): timeout 60 env NO_COLOR=1 npx vitest run --no-file-parallelism --maxWorkers=1 tests/table.potfree.test.ts; the file as it stands, the same as on 07307998 (the script checks or does not start).
3. THE NEW FILE ALONE: /dev/shm/b7763/run2.sh, sha256 11a66b444fd8b95292b5706f13fd886b4bd33b6bbe088723c9f9356222f7bf02 (kit/notes/b7763/run2.sh.txt): the same command with tests/table.potpairs.test.ts, the file as committed.
No probe, no throwaway, no name set. PROCESSES: 1 at a time, each ended before the next (one tsc; one vitest, one worker); alive now 0. FLOORS now: / 1,874 MB (1,640), memory 7,356 MB (5,000); each script reads them again or does not start. Bounds 120 s, 60 s, 60 s; if a bound ends one I stop and mail; no retry.
Nothing named, offered or laid. No bar MET.

## 45.227 (11:55:48 AM MT, Dec 13) THE TYPECHECK AND THE TWO STARTS OF B7763 4, MEASURED on 1cf87805: tsc exit 0, 4.812 s; potfree exit 1, 3.046 s, 2 failed of 8 (l.91, l.180); the new file exit 0, 2.047 s, 5 of 5; K1 to K10 and P1 to P6 STOOD
All three: commit 1cf878053843543e3d3cf2034477f03e08552551 changes 0; processes before and after 0; status 0 lines after.
THE TYPECHECK (kit/notes/b7763/tc.1cf87805.out.txt): 11:55:00 to 11:55:05 AM; exit 0, 4.812 s of the 120.
POTFREE (kit/notes/b7763/t.1cf87805.potfree.out.txt): 11:55:13 to 11:55:16 AM; exit 1, 3.046 s of the 60; Tests 2 failed, 6 passed (8). Lows: memory 7,093 MB, / 1,870 MB; "vitest" processes at once the most 5 (ONE start, one worker).
THE REDS, each with its line and number, no cause named beyond the print:
  tests/table.potfree.test.ts l.91, row 1: piece 3 (stack.Donnie.10) from potPlace(3): 0.0587022682634499, the bar under 1e-9.
  tests/table.potfree.test.ts l.180, row 7 (his stack at (0.11, 0.045), his own): the least gap 0.0 mm, stack.Sal.14; the bar 3 mm.
NOT RED: rows 2 to 6 and 8. The print: 60 places least 5.5 mm; the keys, 45 stacks, least 5.5 mm; l.180's other rows least 6.7, 6.7, 3.7 mm.
THE NEW FILE (kit/notes/b7763/t.1cf87805.potpairs.out.txt): 11:55:25 to 11:55:27 AM; exit 0, 2.047 s of the 60; Tests 5 passed (5). Lows: memory 7,181 MB, / 1,874 MB. The counts printed, as the fifteen come to lie / after all lie; levels:
  nothing in the ring 0 / 0; 8 levels, 48 mm.
  (0, 0.09), his own 0 / 0; 11 levels, 66 mm.
  (0, 0.09), taken 0 / 0; 11 levels, 66 mm.
  (0.11, 0.045), his own 3 / 3; 9 levels, 54 mm.
  (0.11, 0.045), taken 0 / 0; 10 levels, 60 mm.
EACH FORECAST (45.225, not re-worded): K1 STOOD (piece 3, the number; the print drops the last 0). K2 STOOD (5.5 mm). K3 STOOD. K4 STOOD. K5, K6 STOOD (6.7). K7 STOOD (RED at l.180, 0.0 mm, stack.Sal.14). K8 STOOD (3.7). K9 STOOD (2 of 8, exit 1, 3.046 s). K10 STOOD (exit 0, 4.812 s). P1 STOOD. P2 STOOD. P3 STOOD. P4 STOOD (3 / 3, 9 levels). P5 STOOD. P6 STOOD (5 of 5, exit 0, 2.047 s). The levels forecast (8, 11, 11, 9, 10) are the print's.
THE SUM AGAINST THE PRINT, another road: the 60 gaps of l.180's four rows are sum9's to 0.1 mm, 60 of 60.
NOT READ BY THESE STARTS: the other files of the table (none run); a row with a lain heap and stacks on their way at once; the night.
A read on scratch calls no bar MET. No retry, no further start. Nothing named, offered or laid.
READS NAMED NOW for B7763 5 (after the mail), reading only: my own sums; and to know how the night sends up to four on one count: src/scenes/table/money.ts pushToPot l.149 to l.158 (read already) and the callers of pushToPot and toPot in src/scenes/table/*.ts (a grep of their lines).

## 45.228 (11:56:40 AM MT, Dec 13) the ONE mail of B7763 5 SENT 11:56:16 AM, delivered; the clock read alone in its own block before the send
The mail as sent: kit/notes/b7763/mail.1156.txt (3,941 characters by wc -m). No answer waited on. Next, no start: B7763 5's sum of the night's fill of 34, the reads as named in 45.227.
Nothing named, offered or laid. No bar MET.

## 45.229 (11:58:48 AM MT, Dec 13) B7763 5 BY SUM: the fill of 34 with four on one count under the reading of 3 (i), beside today's rule and the lowest free place. No start; no line of the repo run; nothing typed
THE SUM: kit/notes/b7763/sum10.py.txt (sha256 c3806e85b2026a7655382bf6554b9c767d16a3124537081340d545d8d4b9ba1e), its print sum10.out.txt (ddfaf064bdd051e5589ba619a1c27b395e6df439301c9a0fc0a02d6efb68d6f8). The functions are sum9's.
READ BY FILE (named at 45.227): pushToPot is called at src/scenes/table/index.ts l.108 and l.113 and warm.ts l.71; toPot at money.ts l.155 (delay n * 3 counts) and index.ts l.176 (the keys). The night's sends, their sizes, their order and the counts between them: UNKNOWN to me (not read, no run).
ASSUMED in the sum, NOT the night: 34 stacks, seed 1987, 8 sends of 4 and one of 2; each send finds every earlier send lain; n is the piece's number in the fill; inside a send the ends come either "A" in the order sent or "B" turned round (the last sent ends first). The fall-back is today's.
BY SUM. Levels, mm | pairs at one level as they come to lie / after all lie | on the felt | with no place | highest place:
  bound 125 mm (as it is)
    today's rule, A:   11, 66 mm  | 32 / 32 | 1 | 0 | 42
    today's rule, B:   12, 72 mm  | 28 / 28 | 1 | 0 | 42
    (i) first free, A: 20, 120 mm | 0 / 0   | 1 | 0 | 68
    (i) first free, B: 19, 114 mm | 1 / 1   | 3 | 1 | 77
    lowest free, A:    15, 90 mm  | 0 / 0   | 3 | 0 | 124
    lowest free, B:    12, 72 mm  | 1 / 1   | 3 | 1 | 111
  bound 145 mm
    today's rule, A 11, 66 mm, 29 / 29, 1, 0; B 12, 72 mm, 26 / 26, 1, 0
    (i) first free, A 17, 102 mm, 0 / 0, 3, 0; B 15, 90 mm, 4 / 4, 4, 3
    lowest free, A 11, 66 mm, 0 / 0, 4, 0; B 13, 78 mm, 0 / 0, 4, 0
  bound 165 mm
    today's rule, A 11, 66 mm, 29 / 29, 1, 0; B 12, 72 mm, 26 / 26, 1, 0
    (i) first free, A 19, 114 mm, 0 / 0, 3, 0; B 16, 96 mm, 3 / 3, 4, 2
    lowest free, A 12, 72 mm, 0 / 0, 4, 0; B 9, 54 mm, 6 / 6, 4, 4
FOUND BY SUM: (a) with the ends in the order sent, four on one count gives the same rows as one on a count (each piece ends after all sent before it), 0 pairs, no piece without a place, at each bound. (b) with the ends turned round, some pieces find none of 97 places free under the reading (1, 3, 2 with first free; 1, 0, 4 with lowest free) and go by today's fall-back; every pair counted is in those rows (1, 4, 3; 1, 0, 6). (c) the reading alone is 20 levels, 120 mm at the bound as it is; the lowest free 15 levels, 90 mm; today's rule 11 levels, 66 mm with 32 pairs.
ANOTHER ROAD in the same sum: the pairs after all lie counted a second time by the area one outline cuts from the other: the same in all 27 rows. One on a count, today's rule, is sum3's own report (11 levels, 32, 29, 29 pairs, highest place 42), run again now.
SLIP SAID, a number of mine: 45.220 and my mail of 11:40:00 AM give for today's rule "pairs 35, 32, 32". Those count a stack crossing an earlier one at its level OR HIGHER (sum3's check, l.143). At ONE level alone they are 32, 29, 29. Likewise 45.220's "first free" rows (22, 25, 33 levels) are the form as typed on bad9bef0 (a place is not free where the piece crosses a stack at its level or higher); under 3 (i)'s reading (one level alone) they are 20, 17, 19 levels. The "lowest free" rows at 125 and 145 are the same in both (15 and 11 levels); at 165 the highest place is 117 here, 97 there.
NOT CAST: the night's own sends; ends in any order but A and B; a send that finds an earlier one still on its way; the keys; his stack in the ring; 37 stacks.
A sum calls no bar MET. Nothing named, offered or laid.

## 45.230 (11:59:42 AM MT, Dec 13) the mail of B7763 5 SENT 11:59:15 AM, delivered; B7766 RECEIVED (11:59 AM); the reads for its 3 named before they are made
The mail as sent: kit/notes/b7763/mail.1159.txt (2,708 characters). SLIP SAID: the first clock read (11:59:12 AM) shared a tool block with an edit of the mail's file; I read the clock again ALONE (11:59:15 AM) and sent with that.
RECEIVED: B7766: 1cf87805 stays scratch; l.91's and l.180's words stay. 3 on paper before a line is typed: (i) the fewest lines by which the place-seeking asks on by the full rule past place 96 and the fall-back keeps 3 mm from what lies in the ring; the limit on places asked with its reason; (ii) forecast for potfree row by row and the new file's five counts and levels; (iii) the keys' row by sum. 4 the seventeenth scratch tree from 1cf87805, one typecheck (120 s), potfree alone (60 s), the new file alone (60 s), each one, no retry. 5 one mail; after it, by file, what l.91's bar reads. Mail by 12:31 PM.
GUARD: no hash, count or name in B7766 differs from my paper.
READS NAMED NOW, reading only, on 1cf87805: src/scenes/table/money.ts (potPlace, notTheHeaps, freePotPlace, toPot, pushToPot); src/scenes/table/things.ts and kinds.ts for the keys' footprint and where the keys lie when staked (grep of "keys" lines); tests/table.potfree.test.ts (the rows' set-up, l.85 to l.91, the keys' row, l.150 to l.185; read, not changed); tests/table.potpairs.test.ts (mine); src/scenes/table/layout.ts for the pot's bound and the ring; my own sums (sum9, sum10).
Nothing named, offered or laid. No bar MET.

## 45.231 (12:00:39 PM MT, Dec 13) one more read named before it is made; a slip said
SLIP SAID: a grep for "footprintOf" over src/scenes/table/*.ts printed line numbers of landing.ts (l.318, l.393) and draw.ts (l.1205) before those files were named; nothing more of them was read.
READ NAMED NOW, reading only, on 1cf87805: src/scenes/table/landing.ts footprintOf (l.318 on) and roundPoly, for the outline of the keys (kinds.ts l.51: a disc, 0.09 by 0.008 by 0.09).
FOUND BY FILE so far (tests/table.potfree.test.ts, read, not changed): l.181 reads the heap's places 0 to 139 alone and l.183 asks that each piece "was sent to a place of the heap" among those 140; so a piece sent to a place past 139 would be RED at l.183 in l.180's rows.
Nothing named, offered or laid. No bar MET.

## 45.232 (12:03:56 PM MT, Dec 13) B7766 3 (i), (ii), (iii) ON PAPER, pushed BEFORE a line is typed: kit/notes/b7766/PAGE.md
The lines: money.ts alone, 4 in, 3 out (kit/notes/b7766/lines.diff.txt): HEAP_TRIES 96 to 400; the fall-back walked twice, first 3 mm off what lies in the ring. The limit 400 with its reason. The forecast J1 to J10, Q1 to Q6. The keys' row by sum. Sums: kit/notes/b7766/sum11.py.txt (dc2ddc0d7535b4b984b1f117db284e9099b5b855409e0d853eec599821cf7bb7), sum11.out.txt (c5339592ccc2834c320ade0583601b24440f627f1370e036f333644ef91f5f18), sum12.py.txt (fddd424b50740d92f12558dda0a4e168b2f3b879745f1dd3b207a1fc184eeb9d), sum12.out.txt (63abcd946722d21352771faf51c16a59701a23e32648a967d0ac853869f3f4bf).
NOT TYPED yet: the worktree is 1cf87805, status 0 lines.
Nothing named, offered or laid. No bar MET.

## 45.233 (12:04:42 PM MT, Dec 13) the lines of 45.232 TYPED on the seventeenth scratch tree, 8f1ae74424488a8ab1e6cb10cb2056ceaf8edd8b; the typecheck and the two starts named before they run
TYPED: scratch/ask1205 = 8f1ae74424488a8ab1e6cb10cb2056ceaf8edd8b, off 1cf878053843543e3d3cf2034477f03e08552551; by git's numstat money.ts 4 in, 3 out, nothing else; money.ts the same byte for byte as the copy the diff of 45.232 was made from (cmp). On GitHub as agent/blender-table-trial-ask1205 (read back). Approved 0 lines, 15 OK; new WeakMap 4; status 0 lines; the trailer once. SEVENTEEN scratch trees now; none named, offered or laid. The sixteen are not moved.
THE FORECAST is J1 to J10 and Q1 to Q6 of 45.232 (bae3c9d32c2c9b9a1a98702d5d03ac328ddb70d3), not re-worded.
1. ONE TYPECHECK: /dev/shm/b7766/tc.sh, sha256 a6881c949a3edb1244cb48f65705a0522e4a0d711785f70f47c475115bd786ff (kit/notes/b7766/tc.sh.txt): timeout 120 env NO_COLOR=1 npx tsc --noEmit. If it is not exit 0 I make no start and mail.
2. POTFREE ALONE: /dev/shm/b7766/run.sh, sha256 63ab38c1c7ddb1fc7e767c1c172e2641b9105ed0117dcc86626ec85c3785df81 (kit/notes/b7766/run.sh.txt): timeout 60 env NO_COLOR=1 npx vitest run --no-file-parallelism --maxWorkers=1 tests/table.potfree.test.ts; the file as it stands, the same as on 07307998 (the script checks or does not start).
3. THE NEW FILE ALONE: /dev/shm/b7766/run2.sh, sha256 0ab6061d87a7a8861ac16e5aa1c4beba1afe00d8cf21ec748b392355bfdaf9ec (kit/notes/b7766/run2.sh.txt): the same command with tests/table.potpairs.test.ts, the file as committed.
The three scripts are those of 45.226 with the tree's hash, the folder and the ruling's number changed, nothing else. No probe, no throwaway. PROCESSES: 1 at a time, each ended before the next; alive now 0. FLOORS now: / 1,872 MB (1,640), memory 7,352 MB (5,000); each script reads them again or does not start. Bounds 120 s, 60 s, 60 s; if a bound ends one I stop and mail; no retry.
Nothing named, offered or laid. No bar MET.

## 45.234 (12:05:36 PM MT, Dec 13) THE TYPECHECK AND THE TWO STARTS OF B7766 4, MEASURED on 8f1ae744: tsc exit 0, 4.714 s; potfree exit 1, 3.077 s, 2 failed of 8 (l.91, l.184); the new file exit 0, 3.060 s, 5 of 5; J1 to J10 and Q1 to Q6 STOOD
All three: commit 8f1ae74424488a8ab1e6cb10cb2056ceaf8edd8b changes 0; processes before and after 0; status 0 lines after.
THE TYPECHECK (kit/notes/b7766/tc.8f1ae744.out.txt): 12:04:45 to 12:04:50 PM; exit 0, 4.714 s of the 120.
POTFREE (kit/notes/b7766/t.8f1ae744.potfree.out.txt): 12:04:57 to 12:05:01 PM; exit 1, 3.077 s of the 60; Tests 2 failed, 6 passed (8). Lows: memory 7,096 MB, / 1,868 MB; "vitest" processes at once the most 5 (ONE start, one worker). The file's own time 834 ms (587 ms on 1cf87805); the keys' row 290 ms (182 ms).
THE REDS, each with its line and number, no cause named beyond the print:
  tests/table.potfree.test.ts l.91, row 1: piece 3 (stack.Donnie.10) from potPlace(3): 0.0587022682634499, the bar under 1e-9.
  tests/table.potfree.test.ts l.184, row 7 (his stack at (0.11, 0.045), his own): "stack.Sal.14 was sent to a place of the heap: expected false to be true".
NOT RED: rows 2 to 6 and 8; l.180 in row 7 (the print's least gap 3.7 mm). The print: 60 places least 5.5 mm; the keys, 45 stacks, 0 nearer than 3 mm to a card, least gap 6.4 mm (5.5 mm on 1cf87805); l.180's four rows least 6.7, 6.7, 3.7, 3.7 mm.
THE NEW FILE (kit/notes/b7766/t.8f1ae744.potpairs.out.txt): 12:05:08 to 12:05:12 PM; exit 0, 3.060 s of the 60; Tests 5 passed (5). Lows: memory 7,077 MB, / 1,868 MB. The counts printed, as the fifteen come to lie / after all lie; levels:
  nothing in the ring 0 / 0; 8 levels, 48 mm.
  (0, 0.09), his own 0 / 0; 11 levels, 66 mm.
  (0, 0.09), taken 0 / 0; 11 levels, 66 mm.
  (0.11, 0.045), his own 0 / 0; 11 levels, 66 mm (3 / 3, 9 levels on 1cf87805).
  (0.11, 0.045), taken 0 / 0; 10 levels, 60 mm.
EACH FORECAST (45.232, not re-worded): J1 STOOD. J2 STOOD (5.5 mm). J3 STOOD. J4 STOOD (NOT RED). J5, J6 STOOD (6.7). J7 STOOD (NOT RED at l.180, 3.7 mm; RED at l.184, stack.Sal.14). J8 STOOD (3.7). J9 STOOD (2 of 8, exit 1, 3.077 s). J10 STOOD (exit 0, 4.714 s). Q1 STOOD. Q2 STOOD. Q3 STOOD. Q4 STOOD (0 / 0, 11 levels). Q5 STOOD. Q6 STOOD (5 of 5, exit 0, 3.060 s).
THE SUM AGAINST THE PRINT, another road: the 60 gaps of l.180's four rows are sum11's at 400 to 0.1 mm, 60 of 60.
NOT READ BY THESE STARTS: the fall-back's new line (no row reaches it, by sum); the keys' row's pairs, levels and gap to the keys (no row prints them; the sum's 35 levels, 210 mm stay a sum); the place stack.Sal.14 went to (the print does not say; 277 by sum); the other files of the table (none run); the night.
A read on scratch calls no bar MET. No retry, no further start. Nothing named, offered or laid.
READS NAMED NOW for B7766 5 (after the mail), reading only: tests/table.potfree.test.ts l.67 to l.95 (row 1 and its comment) and its header l.1 to l.25; src/scenes/table/money.ts potPlace and freePotPlace; my own papers and sums.

## 45.235 (12:06:25 PM MT, Dec 13) the ONE mail of B7766 5 SENT 12:06:03 PM, delivered; the clock read alone in its own block before the send
The mail as sent: kit/notes/b7766/mail.1206.txt (3965 characters by wc -m). No answer waited on. Next, no start: B7766 5, l.91 by file, the reads as named in 45.234.
Nothing named, offered or laid. No bar MET.

## 45.236 (12:07:47 PM MT, Dec 13) B7766 5 BY FILE, with a sum beside it: what l.91's bar reads, and whether a place-seeking that parts the stacks can meet it as worded. A FINDING; the words stay; no start; nothing typed
BY FILE (tests/table.potfree.test.ts, read, not changed; the lines as on 07307998):
 WHICH ROW: row 1 (l.76), a table set up (seed 7), nothing of the player's in the ring, the three men push five stacks each on one count (push, l.49 to l.56).
 WHICH PIECES: all 15, in the order sent (l.82, to.forEach); the first that fails ends the row, so the print names one piece only (piece 3 on the three trees read).
 WHICH NUMBER: the distance across the felt, metres, from where the piece WAS SENT (data.toX, data.toZ, read at l.52 right after pushToPot, before the table steps) to potPlace(at0).at (l.89, l.91); the bar: under 1e-9. It reads x and z alone: no height, no level, no count of ticks, no turn.
 SET BY WHICH RULE: the test's own loop, l.83 to l.88: at0 is the greater of the piece's own place n0 + k and one past the place the piece before took; while a stack laid at potPlace(at0) lies nearer than REST_CLEAR_M (3 mm) to the ranking card or the house card, at0 goes one on. The header says the same (l.59 to l.61: "each piece goes to the first place of the heap, from its own on, that is that clear of the two cards and that no piece before it took"). A second bar in the row: l.94, at least one piece went to its own place.
 SO THE BAR NAMES ONE PLACE FOR EACH PIECE, and the cards are the only thing that may move a piece on. By sum (kit/notes/b7766/sum13.py.txt, 241cebc66bccceea0c57aae9f76b42361083d1e4ad0f03c73ad2fb7266461199; sum13.out.txt, 04c5ed2d61d532d378d8630f803951359e1f00085547d0e7ba42f0822ac47420) the 15 places are 0 to 10 and 12 to 15.
THE FINDING:
 1. A place-seeking meets l.91 as worded only if it sends each of the 15 to exactly that place. Any place-seeking that sends even one piece on for another stack (not for a card) is RED at l.91. So no place-seeking that parts the stacks BY PLACE can meet it. MEASURED on three trees: 7892833d (piece 4), 944c0163 and 1cf87805 and 8f1ae744 (piece 3, 0.0587022682634499); by sum the reading typed on 8f1ae744 sends 11 of the 15 elsewhere (pieces 3, 4, 5, 6, 8 to 14), and the sum's number for piece 3 is the print's to the last figure.
 2. At the bar's 15 places the stacks cannot be parted across the felt: by sum 92 of the 105 pairs of outlines cross (the farthest middle 69.7 mm from the pot's; a stack is 134 by 63 mm), and in 45 of those neither holds the other's middle.
 3. They can then be parted only by LEVEL, and that is not the place-seeking's to set: it is the order in which they come to lie. By sum, each laid one level over the highest lain stack that holds its middle: in the order sent 12 pairs cross at one level (7 levels); in the order of the ends assumed 13 pairs (6 levels); of 200,000 orders drawn, the most 26, the fewest 0 (2 of the 200,000; 11 levels, 66 mm).
 4. So, as worded, l.91 can be met with no pair crossing at one level only by a rule that leaves the places as today and sets the ORDER the fifteen come to lie in (the counts they are sent on); by sum such orders exist and are few. NOT CAST: whether the engine's own laying gives those levels in such an order; whether the ways allow that order; any heap but these 15; his stack or the keys in the ring.
 5. What l.91 does not read: whether any two stacks cross. On 07307998's rule, which meets it, the sum counts 13 pairs for these 15.
A sum calls no bar MET. The words of l.91 stay. Nothing named, offered or laid.

## 45.237 (12:08:03 PM MT, Dec 13) SLIP SAID: three line numbers of 45.236 set right, read again from the file
In 45.236: "l.82, to.forEach" is l.85; "potPlace(at0).at (l.89, l.91)" is l.90 and l.91; the header's words "each piece goes to the first place of the heap, from its own on, that is that clear of the two cards and that no piece before it took" are at l.23 to l.24, not l.59 to l.61. The loop that sets the place is l.83 to l.88 as written (next and own at l.83, l.84; at0 at l.86; the while at l.87; next at l.88); push is l.49 to l.56; the bar l.91; the second bar l.94. The finding does not change.
Nothing named, offered or laid. No bar MET.

## 45.238 (12:08:45 PM MT, Dec 13) the mail of B7766 5's finding SENT 12:08:25 PM, delivered; the clock read alone in its own block before the send
The mail as sent: kit/notes/b7766/mail.1208.txt (3059 characters by wc -m). B7766 is answered whole: 3 (45.232), 4 (45.233, 45.234), the mail (45.235), 5 (45.236, 45.237). No start is open; no line is typed beyond the seventeen scratch trees; the worktree is 8f1ae744, status 0 lines. I wait on nothing; the beat is kept by hand on this branch, the next by 12:27 PM.
STATE: agent/blender-table 9b6eac12 not moved (read 12:05 PM). Seventeen scratch trees, none named, offered or laid. Approved 0 lines, 15 OK. The hold and the wrist's 72.7 mm stay FOUND, NOT MENDED. onmove.ts 161, 162 NOT TYPED. NOT MET list: kit/notes/NOTMET.table.md, nothing taken off, none added since 45.176.
Nothing named, offered or laid. No bar MET.

## 45.239 (12:12:59 PM MT, Dec 13) B7769 RECEIVED (12:12 PM); the reads for its 3 named before they are made
RECEIVED: B7769: no start granted, no line typed, no eighteenth tree. 3 on paper, by file and by sum: FORM B cast: (i) what sets the level a stack comes to lie at, whether the order of lying can be set without moving where a piece is sent, whether the ways allow it; (ii) by sum for the fifteen, the 34 (both orders of ends) and the keys' 45: fewest pairs, levels, mm under FORM B beside FORM A at 400 and today's rule; (iii) the fewest lines as a diff on paper, NOT TYPED, with a forecast; (iv) what FORM B cannot do. 4 one mail; after it the drawn heights of the things beside a heap, and whether a test of record reads a heap's height. Mail by 12:45 PM.
GUARD: no hash, count or name in B7769 differs from my paper. On the lead's read (item 2), to be said in the mail: FORM A's 0 pairs is MEASURED for the counting file's five rows of fifteen alone; FORM B's 11 levels is a sum, in 2 orders of 200,000, not an order the table makes today.
READS NAMED NOW, reading only, on 8f1ae744 (the lines the same as on 07307998 where not money.ts): src/scenes/table/things.ts layAt (l.1150 to l.1200) and pileUnderAt (l.640 to l.700); src/scenes/table/cards.ts startPath (l.100 to l.175), pathEnd, stepPaths (l.340 to l.375); src/scenes/table/money.ts toPot, pushToPot; a grep of "delayTicks" and "pathEnd" over src/scenes/table/*.ts (it will print lines of whichever of the table's files hold them); src/scenes/table/index.ts l.100 to l.115; my own sums.
Nothing named, offered or laid. No bar MET.

## 45.240 (12:18:27 PM MT, Dec 13) B7769 3 (i) to (iv) ON PAPER: FORM B cast by file and by sum: kit/notes/b7769/PAGE.md. No start; no line typed; no eighteenth tree
The sum: kit/notes/b7769/sum14.py.txt (82e2a0fbab75ae40f0c6dcf223d44dc82d604ec108b9db4462d391333402b80e), sum14.out.txt (37ccad3def05d581ca22c44fffe019596f8e41c161017926b05574e9a088a7bc). The diff ON PAPER, NOT TYPED, NOT TYPE-CHECKED: kit/notes/b7769/formB.diff.txt (money.ts as on 07307998, 40 in, 2 out). The worktree is 8f1ae744, status 0 lines; no file under src, tests, config or pipeline is changed.
IN SHORT, by sum: pairs at one level, levels, mm: the fifteen: today 13, 6, 36; FORM A at 400 0, 8, 48; FORM B's lines 4, 9, 54; the best order found 0, 11, 66. The 34: today 32, 11, 66 (28, 12, 72 with the ends turned round); FORM A 0, 20, 120 (0, 18, 108); FORM B 25, 13, 78 (25, 12, 72). The keys' 45: today 29, 13, 78; FORM A 0, 35, 210; FORM B 16, 17, 102; the best found 7, 19, 114; under today's rule and FORM B 30 of the 45 go by the fall-back, 0.0 mm from the keys.
Nothing named, offered or laid. No bar MET.

## 45.241 (12:19:34 PM MT, Dec 13) the mail of 12:19:03 PM as sent: kit/notes/b7769/mail.1219.txt. B7769 4 begun, on paper, no start. THE READS NAMED BEFORE THEY ARE MADE
Clock read alone in its own block, then the send. The mail's text is the file, under 4,000 characters.
READS NOW TO BE MADE, reading only, no line typed, no start, no fetch:
 a. a grep of "bottle", "glass", "ashtray", "whiskey", "tumbler" (any case) over src/scenes/table/*.ts and config/*.json, file names and line numbers first; it will print lines of whichever of those files hold the words.
 b. src/scenes/table/kinds.ts: the lines that give the sizes of the bottle, a glass, the ashtray, a chip and a stack; and, where a through-line of a names them, the lines of layout.ts, draw.ts, things.ts or a config file that set a drawn size or scale for those three.
 c. for a man's resting hand: a grep of "hand" with "height", "thick", "rest" over src/scenes/table/*.ts and config/*.json alone. No file of the men's, the hands', the shop's or the heads' is opened; if the height stands only there, it is said UNKNOWN, NOT OPENED.
 d. a grep over tests/*.ts (file names and line numbers, then the lines) of reads of a stack's height: "p[1]", ".p\[1\]", "levels", "level", "height", "tall", "over the felt", joined with "pot", "heap", "stack"; then the lines found, in whichever test files hold them.
Nothing named, offered or laid. No bar MET.

## 45.242 (12:21:06 PM MT, Dec 13) B7769 4, the reads so far and THE NEXT READS NAMED BEFORE THEY ARE MADE. No start, no line typed
MADE (named at 45.241 a, c, d): kinds.ts l.37, l.39, l.44 to l.47, l.51 (sizes); a grep of "scale", "kind.size", ".glb" over draw.ts (it printed l.195, l.741, l.742, l.1019, l.1020, l.1073, l.1285, l.1286 and others); the grep c (it printed lines of landing.ts, money.ts, letgo.ts, serve-list.ts and others); the grep d over tests/*.ts, which printed lines of 30 and more test files, the hands' and the men's tests among them (by line, not opened further).
SLIP SAID: grep d was too wide; a second, narrower grep over tests/*.ts ("pot" or "heap" on one line with "p[1]", ".y", "feltY", "level", "highest", "height", "tall") was made as a part of d: 7 files hold such a line.
NEXT, reading only:
 e. src/scenes/table/landing.ts l.48 to l.66 (the resting hands as boxes).
 f. src/scenes/table/draw.ts l.441 to l.490 (part to mesh names), l.1060 to l.1080 (the scale the loaded props are drawn at), l.735 to l.745.
 g. public/models/table/table_props.rough.glb and table_props.film.glb: the JSON chunk alone, by kit/notes/b7769/glbsize.py.txt (sha256 db764ac38451e1b08e341ab99819c042610fdc5ae706b412a3c41743f4483e4a; python, writes nothing; no node, no test, no build): the y, x, z extent of the meshes named glass, bottle, ashtray, stack, keys, cigar, lighter. If the files are not in the tree (a partial clone), said so and not fetched.
 h. tests/men.reach.helpers.ts l.165 to l.180 and a grep of that function's name over tests/*.ts (a line of d: "how far over the felt the highest of the stacks stands"); reading only.
 i. a grep over tests/table.*.ts and tests/scene.*.ts of 'spot === "pot"', 'spot !== "pot"', "inPot", "potStacks" (file names and counts), then in those files the lines with "p[1]".
 j. src/scenes/table/money.ts on 8f1ae744 l.338 to l.350 (a line grep c printed).
 k. a grep of "palm", "knuckle", "HAND\.", "handTall", "handHigh" over src/scenes/table/*.ts and config/*.json for a hand's height.
Nothing named, offered or laid. No bar MET.

## 45.243 (12:22:34 PM MT, Dec 13) B7769 4 ON PAPER: kit/notes/b7769/PAGE4.md, glbsize.out.txt. No start; no line typed
Drawn, MEASURED from the models' bounds, scale 1: whiskey bottle 280.0 mm, beer bottle 230.0, whiskey glass 85.0, ashtray 30.0, one stack 6.3. A man's resting hand: UNKNOWN (not in the table's files or config; the hands' and the men's NOT OPENED). No bar found in tests/*.ts on a heap's height (by grep, weak); six lines that read a height in or about a heap are in the page.
Nothing named, offered or laid. No bar MET.

## 45.244 (12:23:19 PM MT, Dec 13) the mail of 12:22:56 PM as sent: kit/notes/b7769/mail.1222.txt (clock read alone in its own block, then the send). B7769 3 and 4 are both mailed
NEXT, on paper, no start, no line typed, A READ NAMED BEFORE IT IS MADE: whether the diff on paper (kit/notes/b7769/formB.diff.txt, made against money.ts as on 07307998, 316 lines) lies the same on money.ts as on 8f1ae744 (352 lines): a diff of the two files' line counts by block (git diff --stat and the hunk headers alone between the copy held at /dev/shm/b7769/money.top.ts and src/scenes/table/money.ts), and "git apply --check" of the paper diff against a COPY of the 352-line file under /dev/shm (nothing in the tree is touched; no typecheck, no test).
Nothing named, offered or laid. No bar MET.

## 45.245 (12:24:05 PM MT, Dec 13) THE 352 AND THE 316, by file (the read named at 45.244): MEASURED
money.ts on 8f1ae744 (352 lines) against money.ts on 07307998 (316 lines): 44 lines in, 8 out, in 7 blocks (at l.11, l.160, l.190, l.222, l.230, l.241, l.251 of the 316). The 352 is the 316 with FORM A's scratch lines alone (the imports of footprintHolds and pathEnd, HEAP_TRIES 400, freePotPlace's levels, the fall-back). So my mail of 12:22:56 PM said too little: "NOT CAST on the 352" is now cast. The rule "the heap is taken from its top down" stands in both: l.307 to l.311 of the 316, l.343 to l.347 of the 352.
FORM B's diff on paper (formB.diff.txt) is against the 316, FORM A not in it. Tried against a COPY of the 352 under /dev/shm (patch --dry-run, nothing in the tree touched): exit 1, the first of its 3 hunks (the two imports) is already there, the 3 hunks not laid. A FORM A + B together would be another diff: NOT MADE.
SLIP SAID: "git diff --stat 07307998 8f1ae744 -- src/scenes/table/money.ts" was run without GIT_NO_LAZY_FETCH=1 and was not named at 45.244 in those words. Both files had been read under the guard before, so nothing it needs was missing; whether git asked the remote for anything: no line of its print says so.
Tree status 0 lines. No start, no typecheck, no line typed.
Nothing named, offered or laid. No bar MET.

## 45.246 (12:24:36 PM MT, Dec 13) the mail of 12:24:21 PM as sent: kit/notes/b7769/mail.1224.txt (clock read alone in its own block, then the send). B7769 3 and 4 answered; nothing more is asked. The beat is kept by hand
Standing: worktree 8f1ae744, status 0 lines; approved 0 lines, 15 OK; agent/blender-table 9b6eac12 as last read at 12:18 PM; no start, no line typed, no eighteenth tree.
Nothing named, offered or laid. No bar MET.

## 45.247 (9:23:18 AM MT, Dec 14) B7777 RECEIVED (9:22 AM MT, Dec 14). THE BEAT WAS NOT KEPT from 12:24:36 PM Dec 13 (45.246, 1b7492df) to this line: my turn had ended and no loop runs; said as a miss of mine
B7777 4: FORM A and FORM B together, on paper, no start, no line typed; then 5, the cigar box by file. Mail owed by 9:55 AM.
GUARD: no hash, count or name in B7777 differs from my paper. One word: B7777 3 reads 120 mm as "1.4 glasses" and 210 mm as "2.47 glasses": by 85.0 mm these are 1.41 and 2.47.
READS NAMED BEFORE THEY ARE MADE, reading only: src/scenes/table/money.ts on 8f1ae744 (the 352), whole; my own kit/notes/b7769/formB.diff.txt, sum14.py.txt, sum14.out.txt; tests/table.potfree.test.ts and tests/table.potpairs.test.ts (the bars' lines, for the forecasts); src/scenes/table/layout.ts where the pot's ring and the heap's places are set (a grep of "heap", "potPlace", "HEAP" over src/scenes/table/*.ts first). A sum in python under /dev/shm (sum15), its sha256 on paper before its numbers are mailed. No file of the men's, the hands', the shop's or the heads' is opened.
THE FORECAST, BEFORE THE SUM IS MADE (a guess from sum14's numbers, weak):
 a. FORM A's finder with FORM B's ordering laid on it as they are: B's rule takes the fewest pairs and FORM A already gives 0 in the order as sent, so B changes NOTHING unless its rule is given a second aim (the fewest levels at equal pairs). With that aim and the places kept: pairs 0 in all four rows; levels the fifteen 8 or 7 (48 or 42 mm), the 34 20 to 18 (120 to 108), the keys' 45 35 to 32 (210 to 192). The height is NOT brought near the glass's 85.0 mm for the 34 or the 45.
 b. potfree's eight under the two together: l.91 and l.184 RED as under FORM A alone (the places are FORM A's), the other six not red. The counting file's five: 5 of 5 pass, pairs 0 in all five, levels 8, 11, 11, 11, 10 or one less.
Tree 8f1ae744, status 0 lines. Approved 0 lines, 15 OK.
Nothing named, offered or laid. No bar MET.

## 45.248 (9:27:17 AM MT, Dec 14) B7777 4 (i) to (iv) ON PAPER: kit/notes/b7777/PAGE.md. No start; no line typed; no eighteenth tree
The sum: kit/notes/b7777/sum15.py.txt (0a4da3a9595b6bdd7f6b74e7bffe347bf19581b35856eb141f2e5895e998c1ba), sum15.out.txt (dafb32f9679511602bc4a0970ec74fa3c720700a489d5769f6c2249be12839a0), 7 s of python, no engine. The diffs ON PAPER, NOT TYPED, NOT TYPE-CHECKED: formAB.on352.diff.txt (38 in, 0 out), formAB.on316.diff.txt (82 in, 8 out).
IN SHORT: FORM A and FORM B together are FORM A to the number: 0 pairs; 8, 20 (18), 35 levels; 48, 120 (108), 210 mm. FORM B's lines change the order of 0 pushes, since FORM A's order as sent already leaves 0 pairs.
Nothing named, offered or laid. No bar MET.

## 45.249 (9:28:29 AM MT, Dec 14) the mail of 9:27:46 AM as sent: kit/notes/b7777/mail.0927.txt (clock read alone in its own block, then the send). B7777 5 begun: the cigar box, by file. THE READS NAMED BEFORE THEY ARE MADE
Reading only, no start, no line typed, no fetch:
 a. public/models/table/table_props.rough.glb and table_props.film.glb, the JSON chunk alone, by kit/notes/b7777/glbbox.py.txt (sha256 eb5d18fb9ca97df5cc3217e9c3a85ff065a38be033e0ab4bfae3fd04d8954ea8; python, writes nothing): the cigar box's node, its children, and each primitive's material name and bounds.
 b. a grep of "cigar_box", "cigar-box", "cigarBox", "cigar box" (file names and counts first) over src/scenes/table/*.ts, config/*.json, pipeline/ and kit/ (not kit/notes), then the lines in the table's files and in the pipeline's script that builds the box (its lid's angle).
 c. src/scenes/table/kinds.ts l.50 to l.70 and the helper k(...); things.ts: halfOf and footprintOf (by grep, then their lines), pileUnderAt l.628 to l.700, and the lines by which a thing let fall or set down meets a thing that is not flat (a grep of "flat", "standsOn", "tips", "blocker" over things.ts, landing.ts, letgo.ts: counts first, then the lines that bear on a box). landing.ts blockersOf.
 d. a grep of "cigar_box" over tests/table.*.ts (names and counts, then the lines that read its size, top or place).
No file of the men's, the hands', the shop's or the heads' is opened. FOUND or not, NOT MENDED.
Nothing named, offered or laid. No bar MET.

## 45.250 (9:30:14 AM MT, Dec 14) B7777 5 ON PAPER: the cigar box by file: kit/notes/b7777/PAGE5.md, glbbox.out.txt. FOUND, NOT MENDED. No start; no line typed
The lid stands open by its builder's lines (build_props.py l.1232, l.1257, l.1267, 102 degrees) and by the plan (layout.ts l.310). The body is the 50 mm of kinds.ts l.54; the lid is 145.5 mm more and leans 38.3 mm out behind. The rule reads the body alone (halfOf 25 mm, a circle of 71 mm, the top at 25 mm); no line read by me reads the lid.
Nothing named, offered or laid. No bar MET.

## 45.251 (9:30:49 AM MT, Dec 14) kit/notes/NOTMET.table.md: one line Added 45.250 (the cigar box's lid, read by no rule). Nothing taken off: 122 lines before, 123 after
Nothing named, offered or laid. No bar MET.

## 45.252 (9:31:20 AM MT, Dec 14) the mail of 9:31:01 AM as sent: kit/notes/b7777/mail.0931.txt (clock read alone in its own block, then the send). B7777 4 and 5 are both mailed; nothing more is asked
Standing: worktree 8f1ae744, status 0 lines; approved 0 lines, 15 OK; agent/blender-table 9b6eac12 as read at 9:27 AM; seventeen scratch trees, none moved; no start, no line typed, no eighteenth tree. The beat is by hand and lasts only while my turn lasts; no loop runs.
Nothing named, offered or laid. No bar MET.

## 45.253 (9:37:32 AM MT, Dec 14) B7782 RECEIVED (9:36 AM MT). Item 4 (i) to (iii) on paper, by file and by sum; no start, no line typed. Mail owed by 10:09 AM
GUARD: no hash, count or name in B7782 differs from my paper. The second table's papers (16e44384, 0f4dd3d9, 5608c462) are NOT OPENED by me; what B7782 3 says of them is STATED.
READS NAMED BEFORE THEY ARE MADE, reading only, no fetch:
 a. money.ts as on bad9bef0 (git show of my own scratch commit, held here), the form's lines about l.215 to l.245; money.ts as on 8f1ae744 l.222 to l.262 (read before) and l.296 to l.352 (the taking of the heap); money.ts as on 07307998 (my copy) l.225 to l.240 and l.296 to l.316.
 b. cards.ts l.100 to l.175 (startPath, pathEnd, ticks) and l.350 to l.368 (stepPaths), for whether an end is a whole count and in what order one count's stacks are laid; a grep of "const ticks" over src/scenes/table/*.ts.
 c. things.ts l.628 to l.670 and l.1163 to l.1195 (read before) against the form's level lines.
 d. my own paper: a grep of "bad9bef0" in kit/notes/table-payhold.b6759.md for what was MEASURED on it.
 e. a sum in python under /dev/shm (sum16: sum15 with the levels read as typed on bad9bef0 and as true, and a count of places read and pair-tests for a piece and a pot), its sha256 on paper.
 f. for (iii): a grep of "drawn", "pathPose", "posOnPath" over cards.ts and money.ts (counts first), then the lines that say where a stack on its way is drawn. handsteps.ts is the hands' or the men's: NOT OPENED.
THE FORECAST, BEFORE THE SUM (weak): on 8f1ae744 the form sorts the coming by end before it levels them, so its levels are true wherever ends differ: as typed = as true, the numbers of 43906084 unchanged. On bad9bef0 (list order): the fifteen as typed leave pairs (2 to 4), as true 0. LOWEST's cost: 401 places read for each piece that finds none at level 1, about 10 of the fifteen and 28 of the 34.
Tree 8f1ae744, status 0 lines. Approved 0 lines, 15 OK.
Nothing named, offered or laid. No bar MET.

## 45.254 (9:39:34 AM MT, Dec 14) A WORD OF 45.253 PUT RIGHT, AND A SLIP: handsteps.ts stands in src/scenes/table (the table's own folder), not the hands' or the men's. Its l.1 to l.12 were read by me before this line named them
READS NAMED NOW, reading only: src/scenes/table/handsteps.ts l.1 to l.40 (its head), l.430 to l.475 (about the l.456, l.457 the lead carries from the second table), and by grep its "placeOnMove" and "stampTop" (the lines found); money.ts on 8f1ae744 l.312 to l.352 (potTo). The sum made: sum16 (kit/notes/b7782, pushed with the page). The LOWEST diff is made on a copy under /dev/shm, the tree not touched.
Nothing named, offered or laid. No bar MET.

## 45.255 (9:40:48 AM MT, Dec 14) B7782 4 (i) to (iii) ON PAPER: kit/notes/b7782/PAGE.md. No start; no line typed; no eighteenth tree
The sum: kit/notes/b7782/sum16.py.txt (16953eaf24804a54dae943a77c1393fa52c1606d122fb7388b9ec07f4da48e79), sum16.out.txt (ccd5c837ff361378391dd1496f9e50fa2c27c8b5945491208da7b8ea4c574ffa), 5 s of python, no engine. The diff ON PAPER, NOT TYPED: lowest.on352.diff.txt (16 in, 5 out).
SLIP SAID: "git show 07307998:src/scenes/table/handsteps.ts" was run for a compare without GIT_NO_LAZY_FETCH=1 and was not named in those words; it is the same file as in my tree (cmp: same), so nothing it needs was missing.
Nothing named, offered or laid. No bar MET.

## 45.256 (9:42:04 AM MT, Dec 14) THE MAIL OF 9:41:36 AM AS SENT (kit/notes/b7782/mail.0941.txt, under 4,000 characters), and B7782 5 BEGUN: reads named
SLIP SAID: the clock was first read in one block with a print of the mail (9:41:31 AM); it was read again ALONE (9:41:36 AM) and that time is the mail's.
READS NAMED NOW for item 5, reading only, src/scenes/table alone, no file of src/hands, src/shop, the men's or a head's: by grep in src/scenes/table/*.ts the words "side|SIDE|cigar|lid|sideTable" (the lines found, with their files); then by line what the grep names in layout.ts, things.ts, kinds.ts, landing.ts, letgo.ts, takeoff.ts, onmove.ts (read only; l.161, l.162 NOT TYPED), cards.ts, index.ts, and any other file of src/scenes/table the grep names. kit/blender/build_props.py l.1225 to l.1270 again (the lid). No start, no build, no fetch, no line typed.
FORECAST, before the reads: no way of the table's sets a thing down on or behind the box; the rule sends home what would lie on the box's body (things.ts l.1462) and reads nothing of the lid; the fewest lines for the rule to read the lid are 3 to 6, in kinds.ts or things.ts.
Nothing named, offered or laid. No bar MET.

## 45.257 (9:45:21 AM MT, Dec 14) B7782 5 ON PAPER: kit/notes/b7782/PAGE5.md. By file; no start; no line typed
FOUND: no computed way ends on the side table; a FALL can lay a thing on the box's body (50 mm) or on the strip behind it, in or under the drawn lid; letgo.ts l.177 reads no thing more than 0.8 m from the middle, so the home way of a thing let go over the side table reads nothing of the box. The fewest lines for the rule to read the lid as drawn: about 14 in four files (weak). The forecast of 45.256 fell in two of its three parts.
ADDED to my list at the next NOTMET commit: "letgo.ts l.177: the side table's things are not standing things for a home way" and "the box's circle of 71 mm leaves 38 mm of the body at each end unread by a fall". FOUND, NOT MENDED, NOT CAST.
Nothing named, offered or laid. No bar MET.

## 45.258 (9:45:55 AM MT, Dec 14) NOT MET: one line Added (45.257), nothing taken off; kit/notes/NOTMET.table.md, 124 lines
Nothing named, offered or laid. No bar MET.

## 45.259 (9:46:30 AM MT, Dec 14) THE MAIL OF 9:46:08 AM AS SENT (kit/notes/b7782/mail.0946.txt, under 4,000 characters). B7782 4 and 5 both mailed
Nothing more is asked. No start, no build, no fetch, no line typed, no eighteenth tree. The beat is kept by hand on this branch while my turn lasts; it lapses when the turn ends, and I say so.
Nothing named, offered or laid. No bar MET.

## 45.260 (9:59:48 AM MT, Dec 14) B7790 RECEIVED (the lead's, 9:58 AM). No start, no line typed. Reads named and forecasts, before any read or sum
STOOD: from the mail of 9:46:08 AM to now no paper commit was made by me (my turn had ended; no loop). Said as it is.
READS NAMED NOW, reading only, src/scenes/table alone (no file of src/hands, src/shop, the men's or a head's): kinds.ts whole; things.ts by grep of "radiusOf|standsYet|heldBy = null|throw|rankLift|ranking" and the lines found with 30 about each, l.640 to l.670, l.1175 to l.1200, l.1486 to l.1515, l.2402 to l.2440; landing.ts l.318 to l.360, l.940 to l.972; letgo.ts l.140 to l.200 and by grep "KINDS_LET_GO|heldBy"; money.ts on 8f1ae744 l.95 to l.215 and l.284 to l.296; cards.ts by grep "startPath|delayTicks|list.push"; onmove.ts l.150 to l.170 (read only); handsteps.ts by grep "aloneSteps|placeOnMove|cutAt"; every file of src/scenes/table by grep "heldBy|list.push\(|aloneSteps|placeOnMove"; tests/ by grep, FILE NAMES ONLY, of "cigar_box|SIDE_TABLE|standingOf|letGo|pushApart|footprintOf|arcOver". My own papers under kit/notes. Sums: sum17 under /dev/shm/b7790 (python, no engine), off sum16.
FORECASTS, before the reads:
 (i) the diff NOT TYPED comes to 12 to 18 lines in, 2 to 4 out, four files. A thing let go over the lid: its home way begins over the lid and is lifted over 195.5 mm. A thing that falls on the 46 mm strip: pushed off the lid's solid; with a radius over 4 mm it has no room left on the top and goes over the side table's far edge. A thing sent home from the side table: lifted only where its way crosses the lid.
 (ii) 8 to 14 kinds can fall there; every one from the player's hand; no throw by a man reaches it.
 (iii) a holder that is no stack of the pot: A CASE FOUND, levels +1, pairs 0 to 1 or more. A stack that stands yet: A CASE FOUND. The ranking card's lift: NO CASE FOUND that changes a pair of stacks.
 (v) the list's order is the order the stacks were MADE, not the order sent; inside one man's push the two agree; the assumption does not hold whole.
Nothing named, offered or laid. No bar MET.

## 45.261 (10:01:39 AM MT, Dec 14) BEAT, by hand. Read so far for B7790 (i): letgo.ts l.1805 to l.1850 (liftedWay), l.2121 to l.2135, l.2186 to l.2232 (sendTo); these lines of letgo.ts were read past what 45.260 named (l.140 to l.200 and greps): SLIP, said
SEEN: the home way of a thing let go is goHomeUnlet (l.2121) to liftedWay (l.1805), which reads standingOf's list (l.2146, l.177): my word of 9:46 AM stands for it. sendTo (l.2185) is another way: it reads every thing on the table (l.2214 to l.2222), the box as top 50 mm in a circle of 71 mm, not the lid.
READS NAMED NOW: letgo.ts whole, by line as needed; queries.ts by grep "release|letGo\(|sendTo\(|heldBy" and the lines found.
Nothing named, offered or laid. No bar MET.

## 45.262 (10:04:25 AM MT, Dec 14) B7790 4 (i) to (v) ON PAPER: kit/notes/b7790/PAGE.md, lid.diff.txt (28 in, 7 out, four files; NOT TYPED, NOT TYPE-CHECKED), lowest.on352.diff.txt. No start; no line typed under src
PUT RIGHT: my "about 14 lines" and "about 10" of 9:46 AM FELL: written out they are 28 in, 7 out, and 18 in, 4 out for the fall and the home way.
PUT RIGHT: my sum's "as typed" column for bad9bef0 rested on the list's order being the order sent; money.ts l.156 sends the highest first: it is not.
No sum17 was made: (iii) is by line and by arithmetic.
Nothing named, offered or laid. No bar MET.

## 45.263 (10:06:00 AM MT, Dec 14) THE MAIL OF 10:05:26 AM AS SENT (kit/notes/b7790/mail.1005.txt, under 4,000 characters). B7790 5 (vi), (vii), (viii) BEGUN: reads named, forecasts
READS NAMED NOW, reading only: my own papers on this branch (kit/notes/table-payhold.b6759.md by grep "onmove.ts" and "161", the lines found; kit/notes/NOTMET.table.md whole, with line numbers); src/scenes/table/onmove.ts l.140 to l.175; every file of src/scenes/table by grep "aloneSteps|placeOnMove|handStepsOf|delayTicks: k|cutAt" (the lines found); handsteps.ts l.380 to l.460; cards.ts the lines the grep names with 12 about each; tests/ by grep -l, FILE NAMES ONLY and counts, of "cigar_box", "standingOf|standingFor", "footprintOf", "arcOver", "sendTo", "pushApart", "KINDS"; no test file's lines are printed and none is changed.
FORECASTS: (vi) the two lines of onmove.ts would take off 1 to 3 lines of the NOT MET list (the hold's, the wrist's). (vii) 3 to 8 test files name the cigar box together with a reader the diff changes; which would go red cannot be said without a start: said by file name as "names it", not as "turns". (viii) 4 to 7 places by file and line bear on pieces drawn through pieces, in handsteps.ts, money.ts, cards.ts and onmove.ts.
Nothing named, offered or laid. No bar MET.

## 45.264 (10:07:31 AM MT, Dec 14) B7790 5 (vi), (vii), (viii) ON PAPER: kit/notes/b7790/PAGE2.md. By file and from my own papers; no start; no line typed
GUARD: by my paper no line was ever written out for onmove.ts l.161 or l.162; the lines forecast beside them are O (l.164), D (draw.ts l.1,961) and the unwritten "hidden while held" (at l.158). None would take a NOT MET line off wholly; O or D l.121 in part.
All three forecasts of 45.263 fell as worded (said on the page).
Nothing named, offered or laid. No bar MET.

## 45.265 (10:08:31 AM MT, Dec 14) THE MAIL OF 10:08:08 AM AS SENT (kit/notes/b7790/mail.1008.txt, under 4,000 characters). B7790 4 and 5 both mailed (10:05:26 AM, 10:08:08 AM)
Nothing more is asked. No start, no build, no fetch, no line typed under src, tests or config, no eighteenth tree. The beat is by hand on this branch while my turn lasts; it lapses when the turn ends, and I say so.
Nothing named, offered or laid. No bar MET.

## 45.266 (10:14:31 AM MT, Dec 14) B7798 RECEIVED (the lead's, 10:13 AM). No start, no line typed. Reads named and forecasts, before any read or sum
ITS (d): after the word NEXT my 10:05:26 AM mail held only "(vi), (vii), (viii) on paper. Nothing named, offered or laid. No bar MET.": nothing asked, nothing guarded.
READS NAMED NOW, reading only: my own sum /dev/shm/b7782/sum16.py whole; money.ts on 8f1ae744 l.56 to l.130 (pileAt, nextPile, bringStacks) and on bad9bef0 (my copy) l.225 to l.240; tests/table.potfree.test.ts and the counting file BY GREP of "toPot|pushToPot|delayTicks" (lines printed, none changed), to know how their pieces are sent; onmove.ts l.150 to l.190; handsteps.ts l.340 to l.450; my paper log by grep "hidden while held|held" near its l.5600 to l.5850; kit/notes/NOTMET.table.md l.113; letgo.ts l.1805 to l.2000 and l.2137 to l.2185; things.ts l.1495 to l.1512. By git alone, writing nothing, with GIT_NO_LAZY_FETCH=1: cat-file -t of 1679c4e3 and cea4e0a2 (whether they are on my machine); if they are, git show of their src/scenes/table/money.ts and git diff against 07307998 and 8f1ae744; git diff --shortstat 07307998 8f1ae744. NO FETCH: if they are not on my machine (xi) is said as NOT TO BE HAD without a fetch.
FORECASTS: (ix) in the true order bad9bef0 as typed gives: the fifteen 7 (unchanged); the 34 as sent 3 to 8; the 34 turned 15 to 22; the keys' 45 24 to 28. None 0.
 (x) hidden while held: 2 lines in, 0 out at onmove.ts l.158; it moves NO row on 8f1ae744 or 07307998 (nothing is held by the world's hold there); on the trial tree 796aa9b7 it would move prints of table.twonights and men.moneyhand; NOT MET l.113 taken off IN PART at the most.
 (xi) 1679c4e3 and cea4e0a2 are NOT on my machine. If they are: the lines that meet are in freePotPlace, l.225 to l.283 of the 352.
 (xii) by my paper the lid's diff names ONE case NOT MENDED (let go inside the lid); I take the second to be the body's last 38 mm at each end (NOT MET 45.257). Case 1: 3 to 6 lines in letgo.ts, the five kinds. Case 2: 2 to 4 lines in things.ts, the cigar box alone.
Nothing named, offered or laid. No bar MET.

## 45.267 (10:15:44 AM MT, Dec 14) (xi): 1679c4e3 and cea4e0a2 are NOT ON MY MACHINE (git cat-file, no lazy fetch: "Not a valid object name" for both). No fetch is granted to me: (xi) is NOT TO BE HAD by me as asked. The forecast of 45.266 stood
The joiner's "8f1ae744 (123 in, 8 out)" AGREES with my tree: git diff --shortstat 07307998 8f1ae744 = 2 files, 123 in, 8 out (money.ts 44 in, 8 out; tests/table.potpairs.test.ts 79 in, a file of scratch, not of record).
SLIP: a grep of "makeMoney(" over src/scenes/table/*.ts and of "const MEN" in the two test files was made before a pushed line named it (it printed setup.ts l.35 and layout.ts l.393, l.395).
READS NAMED NOW: src/scenes/table/setup.ts l.25 to l.40; layout.ts l.381 to l.400 and by grep "kind: \"stack\"" (count for each seat); config/*.json by grep "startStacks|startRolls" (the lines found); src/scenes/table by grep "SEAT_NAMES =" (the line found, any file under src/scenes/table or src/core named by its import).
SEEN for (ix): the tests send by pushToPot, man by man, 5 each on one count (tests/table.potfree.test.ts l.51; MEN = SEAT_NAMES without You, l.34). The sum's true order is then: for each man the five HIGHEST of his piles, then by id (money.ts l.156); the list holds them in the order made (setup.ts l.35: seat by seat).
Nothing named, offered or laid. No bar MET.

## 45.268 (10:17:45 AM MT, Dec 14) (ix) SUMMED, by sum, weak: bad9bef0's pairs in the TRUE order of sending are 7, 4, 14, 21. Two forecasts of 45.266 FELL
The sum: kit/notes/b7798/sum17.py (sum16.py with one rule more, "TRUE ORDER"), its print kit/notes/b7798/sum17.out.txt. No start, no build, no line typed under src, config or tests.
| case | as sent (was mailed) | list turned (was mailed) | TRUE ORDER | forecast 45.266 |
|---|---|---|---|---|
| the test's fifteen, one count | 7 pairs, 6 levels | 7 pairs, 7 levels | 7 pairs, 7 levels, 42 mm | 7: STOOD |
| the pot of 34 in fours, ends as sent | 0, 22 | 5, 28 | 4 pairs, 27 levels, 162 mm | 3 to 8: STOOD |
| the pot of 34 in fours, ends turned | 20, 16 | 20, 16 | 14 pairs, 19 levels, 114 mm | 15 to 22: FELL by 1 |
| the keys' row, 45 in three fifteens | 26, 12 | 26, 13 | 21 pairs, 15 levels, 90 mm | 24 to 28: FELL by 3 |
"None 0": STOOD.
THE TRUE ORDER AS SUMMED: a man's 15 stacks are made 0 to 14 (config/showcase.json l.545; setup.ts l.35), made m on pile m mod 2 (money.ts nextPile l.55 to l.61), so level m div 2 + 1. A push takes the highest first, then by id as a string (money.ts l.154), 3 counts apart (l.155): by sum 14, 12, 13, 10, 11, then 8, 9, 6, 7, 4, then 5, 2, 3, 0, 1. The list holds them in the order made, seat by seat, and bad9bef0's form levels the heap in the list's order.
WEAK, three points: (1) which man sends which four of the pot of 34 is MY TAKING (the three men in turn); (2) the men are taken to push in the order the seats were made; with the men turned round the four numbers are 10, 4, 14, 26; (3) a man who has sent his 15 pulls out more, not modelled past the count (the keys' 45 is 15 a man: none).
The counting file's five rows in the TRUE ORDER: 7; 4; 4; 14; 9 pairs (as sent 7; 8; 8; 7; 7).
SLIP of mine, said: the sort and the 3 counts stand at money.ts l.154 and l.155 on bad9bef0 (333 lines), 07307998 (316) and 8f1ae744 (352), by grep on the three copies. My mail of 10:05:26 AM said l.156, l.157, and B7798 took it from me.
SLIP: a grep of "heldSince" over src/scenes/table of the worktree (8f1ae744) was made before a pushed line named it: 0 lines.
READS NAMED NOW for (x): my paper's log l.5610 to l.5630, l.5755 to l.5770, l.5840 to l.5850, l.5890 to l.5896; by git grep with no lazy fetch, "heldSince" in 796aa9b7 under src/scenes/table alone (the lines found); handsteps.ts l.355 to l.365; things.ts l.1180 to l.1192.
Nothing named, offered or laid. No bar MET.

## 45.269 (10:18:18 AM MT, Dec 14) (x) WRITTEN OUT, NOT TYPED: kit/notes/b7798/hidden.held.diff.txt, 2 in, 0 out, onmove.ts after l.159 and before l.160's comment and l.161
- It reads `t.data.heldSince`. By grep that word stands in 0 lines of src/scenes/table on 8f1ae744 (MEASURED) and in 4 lines on the trial tree 796aa9b7 (cards.ts l.102; money.ts l.138, l.150, l.151: MEASURED by git grep). So on 8f1ae744 the two lines read nothing and move no row: the forecast of 45.266 STOOD so far as a grep can say; no start.
- On 796aa9b7 they would have the drawer pass over each stack the world holds (draw.ts l.1,961 reads `hidden`) from the count the hold is set to the count cards.ts l.102 takes the word off. What my log l.5,622 found ("on counts 1 or 2 to 23 the trial's lines would draw the payment in the pot, or standing in the air, while the world holds it") would not be drawn. Rows: NOT CAST beyond the forecast of 45.266 (prints of table.twonights and of the men's money file); UNKNOWN which turn red.
- NOT MET l.113: NOT YET SAID; it names the trial trees c3d3f898 and d8ea58d1, and whether the word is set on them I have not read.
READS NAMED NOW: by git grep with no lazy fetch, "heldSince" in c3d3f898 and in d8ea58d1 under src/scenes/table alone (the lines found, or none); my paper's log by grep "c3d3f898" (the first six lines found). For (xii): letgo.ts l.1795 to l.1815, l.1940 to l.1960, l.2110 to l.2130, l.2210 to l.2222; things.ts l.1495 to l.1512; my paper's kit/notes/b7790/lid.diff.txt and PAGE.md by grep "NOT MENDED".
Nothing named, offered or laid. No bar MET.

## 45.270 (10:19:39 AM MT, Dec 14) (x) against NOT MET l.113; (xii) the least lines, NOT TYPED: kit/notes/b7798/lid.two.diff.txt
(x) and l.113, MEASURED by git grep: "heldSince" IS set on both trees l.113 names: c3d3f898 (cards.ts 1 line, money.ts 3) and d8ea58d1 (cards.ts l.102; money.ts l.138, l.150, l.151; onmove.ts l.44, where it bars aloneSteps). So the two lines of 45.269 would read there. By file, no start: the payment's stack that l.113 says "shows on his pile from count 0 with no hand at it" would not be drawn while the word is on it; from the count cards.ts l.102 takes the word off it is drawn where the world has it. Whether a hand is at it on that count: UNKNOWN without a start. Whether the two lines sit at the same line numbers on those trees: NOT READ.
l.113 then: IN PART at most, and NOT TAKEN OFF: the trees are not laid and nothing is run. The forecast of 45.266 STOOD. Nothing is taken off NOTMET.
(xii) GUARD: my paper and my mail of 10:05:26 AM name ONE case "NOT MENDED" in the lid's lines (let go inside the lid). For the second I give both readings: 2a the body's ends (NOT MET Added 45.257), 2b the thing that goes to the floor behind the lid.
| case | file, lines | in, out | kinds | forecast 45.266 |
|---|---|---|---|---|
| 1 let go inside the lid | letgo.ts l.2128 (goHomeUnlet) | 3, 1 | the five | 3 to 6 lines: STOOD |
| 2a the body's last 38 mm at each end | things.ts l.1507, l.1508 | 3, 2 | the cigar box; what falls on it | 2 to 4 lines: STOOD by lines in |
| 2b to the floor behind the lid | the lid's own line in things.ts | 1, 1 | what falls there | none made |
LEFT by case 1: a step of up to 19.2 mm + reach + clear in one count; no look aside for a head on that way (letgo.ts l.1876). LEFT by 2a: put off along the line from the middle (l.1511), yaw 0 or a half turn alone. All by file, weak; nothing run.
SLIP: letgo.ts l.2124 to l.2136 and a grep of "start" in letgo.ts were read beyond the lines named in 45.269 (l.2110 to l.2130 named).
Nothing named, offered or laid. No bar MET.

## 45.271 (10:20:57 AM MT, Dec 14) the mail of 10:20:22 AM as sent (kit/notes/b7798/mail.1020.txt, 3,972 characters by wc -m with the mark, the clock one more or none); reads named for (xiii), (xiv)
SLIP: its STATE line 1 says "read after the beat below" where a clock time belongs: the ls-remote was made in the call that pushed 45.270 (10:19:40 AM), no clock read beside it.
READS NAMED NOW, for (xiii) and (xiv), before any forecast or sum: my paper's kit/notes/b7790/PAGE2.md whole (its (viii), the eight places); my paper's log by grep "drawn through|through pieces|through a piece" (the lines found, the first twenty) and kit/notes/b7782/PAGE.md, PAGE5.md by the same grep; sum16.py and sum11.py by grep "def |through|cross" (the lines found); on 8f1ae744: money.ts l.150 to l.156 and l.330 to l.352; onmove.ts l.25 to l.47; handsteps.ts l.290 to l.315, l.420 to l.460; cards.ts l.350 to l.366; things.ts l.1178 to l.1194. No file of the men, of src/hands, of src/shop or of a head.
The forecast for (xiii) and (xiv) is pushed after these reads and before any sum.
Nothing named, offered or laid. No bar MET.

## 45.272 (10:21:35 AM MT, Dec 14) (xiii): what is read so far, and reads named before more
READ (as named in 45.271): PAGE2's (viii); handsteps.ts l.290 to l.315 (placeOnMove) and l.440 to l.460. My own PAGE of B7782 4 (l.43) says my sum "has no drawn ways in it": so (xiii)'s "by sum what it leaves" needs a sum of drawn ways that I do not have yet.
SEEN, by file: a piece is drawn on one of three ways: (a) no giver or no stamp: where the WORLD has it (cards.ts, its path); (b) alone (aloneSteps, a cut before the touch): from where it lay to its landing place by goAt; (c) with the hand: at the hand's hold place (the men's giver: NOT OPENED, not mine) and from the let go to its landing place by goAt. My sum can hold (a) and (b) alone; (c) from the let go only with a let-go place TAKEN by me, which I say where I take it.
READS NAMED NOW: handsteps.ts, the functions goAt, goTicksBy, goPower, firstStepOf and inHold, each whole, found by grep of its name; STEPS' lines in handsteps.ts or config by grep "aloneLeastSeconds|goFirstStepM"; cards.ts l.160 to l.215 (pathAt, pathEnd) and l.340 to l.370 (stepPaths), and the way's lift by grep "arc|lift|liftM" in cards.ts (the lines found); money.ts l.284 to l.300 (toPot); sum11.py by grep "^def |^[A-Z_]+ ?=" (the lines found).
Nothing named, offered or laid. No bar MET.

## 45.273 (10:22:22 AM MT, Dec 14) (xiii), (xiv): FORECASTS, pushed before any sum; reads named
SEEN by file (8f1ae744): toPot (money.ts l.284 to l.295) starts a path that slides only. pathAt's slide (cards.ts l.215 to l.226) draws the piece at the felt's height along a straight line and has it climb to its end's pile "over the second half of its way" (l.224): on its way it reads the pile under its END alone (l.203), never what lies under it where it is. goAt (handsteps.ts l.253 to l.257) is a straight line from the let go to the landing place, x, y, z by one share: it reads no other piece.
SLIP: cards.ts l.215 to l.232 was read under a naming that ended at l.215.
FORECAST (xiii), by sum, weak, the world's way (a) alone, the test's fifteen on one count, the places of 8f1ae744:
- pairs (a piece on its way, a piece lying in the pot) that are in one another on some count, as the lines stand: 20 to 60.
- with the least change at place 8 (ONE line in pathAt's slide: its height no lower than the top under its middle on that count): 5 to 25 left.
- pairs of two pieces both on their way: 0 to 6, the same with and without the line.
- places 1, 2 (the order, the 3 counts), 3, 4, 5 (which steps, which tick): NO change there has a piece read the levels: 0 lines; a change of order there changes the count and leaves some.
- place 6 (placeOnMove) reads no list: it cannot without a new argument (2 files); place 7 (onMoveOf has the list): 1 to 3 lines lift the DRAWN place on ways (b) and (c); not summed for (c), whose hold places are the men's.
FORECAST (xiv): O first, as my paper 45.173 said; O agrees with 11 test lines in 6 files, D parts from 6 of them with no row to show it.
READS NAMED NOW: cards.ts l.95 to l.160 (startPath); things.ts l.440 to l.470 (pileAt) and l.1178 to l.1194 (layAt); layout.ts l.200 to l.310 (the seats' spots) and by grep "feltY|radius" its TABLE lines; money.ts by grep "PILE_SCATTER_M|POT_" (the lines found) and l.184 to l.283 as needed for the places (my copy /dev/shm/b7782/money.352.ts); config/showcase.json by grep "tickHz|slideSeconds|slide" (the lines found); kinds.ts by grep "stack:" (the line); sum11.py and sum16.py whole (mine); my paper's log by grep "45.173" and "45.170" (the entries' lines).
Nothing named, offered or laid. No bar MET.

## 45.274 (10:25:47 AM MT, Dec 14) (xiii) SUMMED on the world's way alone: kit/notes/b7798/PAGE3.md, sum18.py, sum18.out.txt, sum18.first.out.txt. By sum, weak. No start, no line typed
8f1ae744's places, the test's fifteen: a piece on its way in a piece that lies: 19 pairs (46 piece-counts, all in the slide); two pieces both on their way: 81 of 105 pairs (25 of the 30 of one man's push). bad9bef0 as typed 12 and 88; LOWEST 12 and 58.
FORECASTS of 45.273: 20 to 60: 19: FELL by 1 (my first print said 21; a mend of mine in the sum between, said on the page). 5 to 25 left by the one line: 19 left, STOOD; the line takes off no pair. Both on their way 0 to 6: 81: FELL by 75.
The eight places: 1 to 5 none (they order and time); 6 needs the list as a new argument; 7 one line at onmove.ts l.170 (ways b and c: NOT SUMMED, the hold places are the men's); 8 one line at cards.ts l.224: leaves 19 of 19; a reader by outline there leaves 0 of the 19 and all 81.
WEAK, said: the sum holds way (a) alone, which is DRAWN only where no giver stands; with the men's givers the drawn way is the hand's.
SLIP: the sum's first print read a piece's place before what came to lie on that count was laid; mended and both prints kept. The forecast was not re-worded.
READS NAMED NOW for (xiv): the test files tests/table.handsteps.test.ts, table.touchlate, table.touchtick, table.twonights, table.fansteps and scene.sal.handsteps by grep "hidden" (the lines found, cut to 200 characters), on 8f1ae744's tree. No test line changed.
Nothing named, offered or laid. No bar MET.

## 45.275 (10:26:08 AM MT, Dec 14) (xiv) O AGAINST D, by file on 8f1ae744; nothing typed, nothing run, neither offered
THE SIX test lines that say the drawer's rule in their own words (`drawn ? (drawn.hidden ? null : drawn.p) : [t.p...]`: no answer from onmove means drawn where the world has it), MEASURED by grep: tests/table.handsteps.test.ts l.163; tests/table.touchlate.test.ts l.253, l.381; tests/table.touchtick.test.ts l.227; tests/scene.sal.handsteps.test.ts l.147, l.209.
THE OTHER FIVE that read `hidden`: tests/table.twonights.test.ts l.89 (prints "not drawn"), l.90, l.98 (pass it over); tests/table.touchtick.test.ts l.108 (prints the answer or "as the world has it"); tests/table.fansteps.test.ts l.561 (the cards of a fan: neither line touches it).
D (draw.ts l.1,961) PARTS FROM the six: for a waiting stack they go on reckoning it drawn at the hold point where the drawer no longer draws it. No row red by that (weak): nothing shows the parting.
O (onmove.ts l.164) PARTS FROM NONE of the eleven by word: the six reckon it not drawn, as the drawer then does. It MOVES what two lines print: table.twonights l.89 ("not drawn" for the waiting stack, and l.90 passes it over) and table.touchtick l.108 (an answer where "as the world has it" stood). Whether a row holds those prints against kept ones: UNKNOWN without a start.
WHICH FIRST, were one ever asked: O. Why: the reader, the drawer and the tests' own reckoning go on saying one thing, and what moves is printed where a row can see it; with D they part unseen. O is one line in a file of the table's; it is l.164, not l.161 or l.162. Neither ends the hold: from the tick its way starts the stack is drawn in the air with no hand at it under both.
FORECAST of 45.273 for (xiv): STOOD by file (11 lines in 6 files; D parts from 6).
Nothing named, offered or laid. No bar MET.

## 45.276 (10:26:45 AM MT, Dec 14) NOT MET: one line Added (45.276) for (xiii)'s finding by sum; kit/notes/NOTMET.table.md is 125 lines; nothing taken off
Nothing named, offered or laid. No bar MET.

## 45.277 (10:27:33 AM MT, Dec 14) the mail of 10:26:58 AM as sent (kit/notes/b7798/mail.1026.txt, 3,980 characters by wc -m with the mark, the clock one more); the next line a paper can move: NOT MET's own last, Added 45.276
WHY THIS LINE: it stands on one sum of mine with no second road, and it says "a longer gap: NOT SUMMED". A paper can move both. No start, no line typed.
FORECASTS, pushed before the sums (8f1ae744's places, the test's fifteen, the world's way alone, by sum, weak):
- THE SECOND ROAD for the 81 and the 19: the ways written again from cards.ts by another hand of mine (no line of sum18's "at" or "run" used), the meeting of two outlines by the clipped area (sum11's clip, over 1 square mm) instead of sat, the heights sharing over 1 mm: both on their way 77 to 81; a piece in a piece that lies 17 to 19.
- THE GAP between a man's pieces (money.ts l.155, today 3 counts), the places and the order unchanged: at 6 counts, of one man's push 12 to 20 of 30 and 55 to 75 of 105 in all; at 12 counts 0 to 8 and 35 to 60; at 20 counts 0 and 30 to 55. The pairs of pieces of two men do not go under 30 at any gap to 20.
- the piece in a piece that lies rises with the gap (more lie when a later piece comes): at 12 counts 25 to 45 pairs.
READS NAMED NOW: sum11.py by grep "def clip" and the function whole (mine); no file of the repo beyond those read today.
Nothing named, offered or laid. No bar MET.

## 45.278 (10:28:44 AM MT, Dec 14) THE SECOND ROAD and THE GAP, summed: kit/notes/b7798/sum19.py, sum19.out.txt. By sum, weak. No start, no line typed. NOT MET: one line Added (45.278), 126 lines, nothing taken off
THE SECOND ROAD (the ways written again, the outlines' meeting by a clipped area over 1 square mm, what lies on one count laid in the list's order):
| places of | sum18: in a piece that lies (pairs; piece-counts); both on their way | sum19: the same |
|---|---|---|
| bad9bef0 as typed | 12; 23; 88 | 12; 23; 88 |
| 8f1ae744 | 19; 46; 81 | 19; 46; 79 |
| LOWEST | 12; 26; 58 | 11; 25; 57 |
The two roads AGREE in 5 of 9 numbers and part by 1 or 2 in 4. Which is nearer the file: UNKNOWN; I name no cause.
THE GAP (8f1ae744's places; the places and the order unchanged, which a true gap would not leave so):
| gap, counts | in a piece that lies, pairs (piece-counts) | both on their way (one man's; two men's) |
|---|---|---|
| 3 | 19 (46) | 79 (25; 54) |
| 6 | 20 (75) | 41 (11; 30) |
| 9 | 17 (92) | 20 (5; 15) |
| 12 | 16 (83) | 20 (5; 15) |
| 16 | 14 (72) | 17 (5; 12) |
| 20 | 7 (71) | 7 (0; 7) |
| 30 | 7 (71) | 7 (0; 7) |
LOWEST's places: 57, 33, 12, 12, 9, 3, 3 both on their way; 11, 12, 12, 12, 8, 4, 4 pairs in a piece that lies.
With the reader by outline (place 8) the first column is 0 at every gap; the second is then 79, 54, 34, 32, 23, 12, 12 (a lifted piece meets others on their way).
FORECASTS of 45.277: second road 77 to 81: 79 STOOD; 17 to 19: 19 STOOD. Gap 6: one man's 12 to 20: 11 FELL by 1; all 55 to 75: 41 FELL by 14. Gap 12: 0 to 8: 5 STOOD; 35 to 60: 20 FELL by 15. Gap 20: 0: STOOD; 30 to 55: 7 FELL by 23. "Two men's not under 30": FELL (15 at 9 counts, 7 at 20). "In a piece that lies rises to 25 to 45 pairs at 12": 16: FELL by 9 (the piece-counts rise, 46 to 83; the pairs do not).
SO, by sum, weak: the gap is the one thing found that takes pairs off the pieces both on their way (79 to 7 at 20 counts); it brings neither number to 0; a push of five would then last 80 counts and more where today 12 (its length in film: 1.3 s where 0.2 s). Not offered.
Nothing named, offered or laid. No bar MET.

## 45.279 (10:29:42 AM MT, Dec 14) the mail of 10:29:09 AM as sent (kit/notes/b7798/mail.1029.txt, 2,776 characters by wc -m with the mark, the clock one more); the next line a paper can move: 45.276's "the way out is NOT SUMMED" (place 1, potTo)
READS NAMED NOW, before the forecast's sum: money.ts l.296 to l.352 on 8f1ae744 (takeWhereItLies to potTo, whole) and l.40 to l.61 (nextPile, moneySpots' use); things.ts by grep "const pileUnderAt" and 30 lines from it (what counts as under a place); cards.ts l.340 to l.372 (stepPaths: what is done on the count a way ends). No file of the men, of src/hands, of src/shop or of a head.
FORECAST, pushed before the sum (by sum, weak; the world's way alone; the pot of the test's fifteen as it lies on 8f1ae744's places, all fifteen taken by ONE man, Donnie, the highest first, 3 counts apart, if potTo is as PAGE2 says):
- a piece on its way in a piece that lies (in the pot or on his piles): 5 to 20 pairs.
- two pieces both on their way: 60 to 95 of 105.
- pieces that go by the slide alone (they lie on the felt at level 1, cards.ts l.130): 3 to 8 of the fifteen, and they account for over half of the first number.
If potTo is not as taken, I say what it is and forecast again before the sum.
Nothing named, offered or laid. No bar MET.

## 45.280 (10:31:51 AM MT, Dec 14) THE WAY OUT (place 1, potTo), summed: kit/notes/b7798/sum20.py, sum20.out.txt. By sum, weak. No start, no line typed. NOT MET: one line Added (45.280), 127 lines, nothing taken off
BY FILE FIRST (money.ts l.313 to l.351): the pot's pieces are chosen by id as a string (l.321), each given the pile of his that holds fewer (l.333), and sent the highest first (l.347), 3 counts apart, by startPath with NO slideOnly (l.348): every piece FLIES, the lowest too. So the forecast's third line ("3 to 8 go by the slide alone") FELL BY FILE before the sum: 0.
SEEN besides, by sum on layout.ts's spots (l.210, l.211; l.271, l.272; l.290, l.291; l.304, l.305) and the stack's box (kinds.ts l.39): the outlines of a seat's two piles MEET from above: You 959 square mm, Sal 77, Vince 1,759, Donnie 1,711. NOT NEW: the counting file prints it apart ("3402 of a man's own two piles as the table lays them", my log l.7954). No line Added for it.
THE SUM (the pot of the test's fifteen as the way in laid it; all fifteen to ONE man who holds ten):
| places of | to | in a piece that lies in the pot | in a stack of his other pile (pairs; piece-counts) | both on their way, of 105 |
|---|---|---|---|---|
| 8f1ae744 | Donnie | 0 | 20; 84 | 37 |
| 8f1ae744 | Vince | 0 | 22; 104 | 47 |
| 8f1ae744 | Sal | 0 | 21; 101 | 44 |
| bad9bef0 as typed | Donnie, Vince, Sal | 0, 0, 0 | 15, 22, 21 | 50, 52, 46 |
| LOWEST | Donnie, Vince, Sal | 0, 0, 0 | 17, 22, 22 | 47, 51, 43 |
None is in a stack of the pile it goes to. THE GAP, 8f1ae744 to Donnie, at 3, 6, 12, 20 counts: both on their way 37, 19, 8, 0; in his other pile 20, 13, 8, 7; the last piece lands on count 72, 114, 198, 310.
FORECASTS of 45.279: "5 to 20 pairs in a piece that lies (pot or piles)": 20 for Donnie: STOOD at its edge (Vince 22, Sal 21 lie over it); all of them in his other pile, none in the pot. "Both on their way 60 to 95": 37: FELL by 23. "3 to 8 by the slide alone, over half of the first number": FELL (0).
NO SECOND ROAD yet for sum20's numbers: they stand on one sum.
Nothing named, offered or laid. No bar MET.

## 45.281 (10:32:54 AM MT, Dec 14) the mail of 10:32:16 AM as sent (kit/notes/b7798/mail.1032.txt, 2,796 characters by wc -m with the mark, the clock one more); FORECAST for a second road for the way out
THE SECOND ROAD: sum18's own way ("at", written before sum19 and apart from it), sum11's corners, sat and holds (no clipped area), his piles laid stack by stack (not counted as a number), the pot's levels as sum18 lays them. No line of sum20 used but the picks.
FORECAST, pushed before the sum (8f1ae744's places): to Donnie: in the pot 0; in a stack of his other pile 18 to 22; both on their way 35 to 39. To Vince 0; 20 to 24; 45 to 49. To Sal 0; 19 to 23; 42 to 46.
No read of the repo is needed for it.
Nothing named, offered or laid. No bar MET.

## 45.282 (10:33:20 AM MT, Dec 14) THE SECOND ROAD for the way out: kit/notes/b7798/sum21.py, sum21.out.txt. By sum, weak. It AGREES with sum20 in 26 of 27 numbers
8f1ae744's places: to Donnie 0; 20; 37. To Vince 0; 22; 47. To Sal 0; 21; 44. The same as sum20 in all nine.
bad9bef0 as typed: 0, 0, 0; 15, 22, 21; 50, 52, 46: the same in all nine. LOWEST: 0, 0, 0; 17, 22, 22; 48, 51, 43: one parts, both on their way to Donnie 48 where sum20 says 47.
FORECASTS of 45.281: all nine STOOD (0; 20 in 18 to 22; 37 in 35 to 39; 0; 22 in 20 to 24; 47 in 45 to 49; 0; 21 in 19 to 23; 44 in 42 to 46).
SLIP: the sum's first run ended on a fault of its own writing (a list of four where three were read); mended in the sum; no number came of the first run.
NOT MET: no line Added: the second road finds nothing new; 45.280's line stands as written. 127 lines.
Nothing named, offered or laid. No bar MET.

## 45.283 (10:34:23 AM MT, Dec 14) B7802 RECEIVED (10:33 AM). The mail written for 45.282 (the second road for the way out) was NOT SENT: B7802 came before it and asks ONE mail after (xv) and (xvi); it is folded into that one (kept as kit/notes/b7798/mail.notsent.txt)
B7802 (b): (xi) closed by the joiner's reading (STATED by him: one block each at money.ts line 14, the import lines). (c): my paper's ONE case stands. Nothing differs from my paper: no guard.
THE SECOND ROAD for the way out is DONE (45.282): 26 of 27 numbers agree.
READS NAMED NOW for (xv): my own /dev/shm/b7760/sum9.py by grep "def place|0.018|def offcards|def holds|def corners" and those functions whole; money.ts on 8f1ae744 l.100 to l.116 (the pot's place n) and by grep "potDiscRadius|POT_|0\.018" in money.ts and layout.ts (the lines found).
FORECAST for (xv), pushed before any sum (by sum, weak; the world's way in; the test's fifteen, three men on one count; FORM A at 400 choosing its places anew for each gap and spread; "spread" = the step of the pot's places, 18 mm x root n today):
- gap 3, spread 18 (today), places as today: 79 or 81 both on their way, as mailed.
- the spread alone at gap 3: at 27 mm 60 to 78; at 36 mm 45 to 70; at 54 mm 30 to 60. No spread to 54 mm brings it to 0.
- the true places at gaps 6, 9, 12 with spread 18: 35 to 47; 14 to 26; 14 to 26 (the unchanged places gave 41, 20, 20).
- gap and spread together: on a grid of gaps to 30 counts and spreads to 54 mm, 0 is NOT reached while three men push on one count; the least left is 1 to 4. With the men pushing one after another (each man's push begun when the last man's has landed) 0 is reached at a gap of 12 to 20 counts with today's spread or one step wider.
- at a spread of 36 mm the farthest of fifteen ends lies over 125 mm from the middle (the pot's disc, layout.ts l.54).
Nothing named, offered or laid. No bar MET.

## 45.284 (10:36:18 AM MT, Dec 14) (xv) SUMMED: kit/notes/b7798/PAGE4.md, sum22.py, sum22.out.txt, sum23.py, sum23.out.txt. By sum, weak. No start, no line typed
- The form's places do not change with the gap (the same fifteen picks at 3, 6, 9, 12 counts): the gap's numbers of 10:29 AM stand as the true places' (41, 20, 20).
- The spread alone at today's gap, three men on one count: 79 at 18 mm; 77 at 27; 70 at 36; 68 at 54. The ring's cap (money.ts l.111, 93.5 mm) is kept.
- Gap and spread together, three men on one count: 0 NOT reached to 30 counts and 54 mm; the least left 6.
- The men one after another: 0 from a gap of 18 counts at today's spread (+60 counts to a push of five); with a spread of 36 mm besides, 0 of both kinds.
- A second road agrees at 7 of 8 points (the eighth is the 79 against 81 mailed before).
- Forecasts: 6 STOOD, 3 FELL (54 mm by 8; the least left by 2; the farthest end, by file).
READS NAMED NOW for (xvi), in the table's own file alone: handsteps.ts l.110 to l.235 on 8f1ae744 (the types HandMove, HandSteps, the giver's shape and how the table asks it). No file of the men is opened: the men's lines are named only as my paper 45.169 holds them.
Nothing named, offered or laid. No bar MET.

## 45.285 (10:36:58 AM MT, Dec 14) (xvi) THE LIST for the lead to carry: kit/notes/b7798/PAGE5.md. No mail to the men's builder; no file of the men opened
Files: src/scenes/men/reach.ts (as 45.169 holds its lines, STATED); the namer's file and Sal's giver's file UNKNOWN to me by name. Numbers, for one push of five by each of the three men, each piece: touch, letGo, arriveBy; holdAt on every count from touch to let go; whether the five ride one hold; move.ride; one from and to a seat; mvKnown where no steps are given; whether three men ever push on one count. Or instead one kept print in the form of tests/table.touchtick.test.ts l.108 with the pot's lying stacks.
Nothing named, offered or laid. No bar MET.

## 45.286 (10:38:52 AM MT, Dec 14) the mail of 10:38:13 AM as sent (kit/notes/b7798/mail.1038.txt, 3,981 characters by wc -m with the mark, the clock one more); (xvii) the next line a paper can move
SLIP: the clock for that mail was first read in one tool block with a print of the mail's text (10:38:09 AM); read again ALONE (10:38:13 AM) and sent at once with that.
(xvii) THE LINE TAKEN: NOT MET Added 45.276 and 45.278 and (xv) all stand on "three men on one count", which is the test's case; whether a night has it is NOT READ. A paper can move it by file, in the table's own folder.
READS NAMED NOW: under src/scenes/table alone (and src/core where a line found names it), by grep "pushToPot\(|potTo\(" (the lines found), each caller's 15 lines before and after; by grep "ante" in the files so found (the lines found); config/showcase.json by grep "ante|actSeconds|turnSeconds|thinkSeconds" (the lines found). No file of the men, of src/hands, of src/shop or of a head.
FORECAST, pushed before the reads:
- the antes: each seat's ante is pushed in ONE call on ONE tick for all seats (a loop over the seats in one function): YES, three men push on one count in a night, but one or two stacks each, not five.
- a bet, call or raise: one man on a count; the next man's push comes no sooner than 30 counts after (his turn begins after the last action is done). So "the men one after another" of (xv) is the night's case for pushes of more than the ante.
- the pot to the winner (potTo): one call, all its pieces to one man: the way out as summed (one man), unless the pot is split.
Nothing named, offered or laid. No bar MET.

## 45.287 (10:39:10 AM MT, Dec 14) (xvii) read so far; one more read named
READ (index.ts l.94 to l.117, l.160 to l.172 on 8f1ae744): the table pushes on the game's events, each on the tick the event comes: "ante_paid" and "move" (l.107, l.108: one seat an event, pushToPot of e.stacks), "keys_matched" (l.113), "pot_pushed" (l.168 to l.171: potTo for EACH winner in one loop on one tick, an even share each). warm.ts l.71 pushes POT_STACKS_A_MAN for each seat at tick 0 (a warming of its own).
So whether three men push on one count turns on whether the game sends three "ante_paid" events on one tick: the game's file, not yet read.
READS NAMED NOW: by grep "ante_paid" under src/core and src/scenes/table (the lines found; no file of the men, of src/hands, of src/shop or of a head), and 25 lines about the line that makes the event; config/showcase.json by grep "\"ante\"" (the lines found).
Nothing named, offered or laid. No bar MET.

## 45.288 (10:39:24 AM MT, Dec 14) (xvii): "ante_paid" is made in no file under src/core or src/scenes/table (grep: index.ts l.92, l.107, l.284 alone read it). One more read named
READS NAMED NOW: by grep -l "ante_paid" under src (the NAMES of the files alone); then, ONLY in a file that is not under src/scenes/men, src/hands, src/shop or a head's folder: the lines that make the event (grep -n "ante_paid") and 25 lines about the first of them, and by grep "ante" the lines that say on which tick each seat's ante is paid. If the maker is one of those folders': NOT READ, and I say so.
Nothing named, offered or laid. No bar MET.

## 45.289 (10:40:13 AM MT, Dec 14) (xvii) BY FILE: three men on one count is the TEST's case, not the game's. NOT MET: one line Added (45.289), 128 lines, nothing taken off
READ: grep -l "ante_paid" under src named 12 files; of them src/game/game.ts makes the event (l.454 a man's, l.1046 the player's). Opened: src/game/game.ts l.430 to l.458 and its "anteStacks" lines; config/showcase.json l.546. NOT opened: src/scenes/sal/*, src/capture, src/ui, src/sound, src/talk, src/game/referee.ts, transcript.ts, events.ts.
- game.ts l.442 to l.447 (nextAnte): the next actor is the first man in order who has not anted, then the player, then the dealer's shuffle. l.449 to l.456 (manAntes): ONE man pays anteStacks and the event is sent; then nextAnte. So each man's ante is an action of his own. anteStacks is 1 (config/showcase.json l.546).
- index.ts l.92 to l.110: one pushToPot for one seat on the tick its event comes. l.113: keys_matched, one man. l.168 to l.171: pot_pushed, potTo for each winner in one loop on one tick (a split pot: two men's ways out on one count).
- WHEN the next man's action comes after the last (the least counts between two men's pushes): NOT READ; it is the driver's (who calls the game's acts), not in the table's folder.
FORECASTS of 45.286: "the antes on ONE tick for all seats": FELL BY FILE (one man an action). "A bet, call or raise one man on a count": STOOD; "no sooner than 30 counts after": NOT READ. "potTo one call to one man unless the pot is split": STOOD.
WHAT IT DOES TO MY NUMBERS: the 81 (or 79) of 105 and the grid "three men on one count" of (xv) are the test's case. For the game's case, one man after another, (xv)'s second table holds: at today's gap 24 pairs in three pushes of five, all within a man's own push; 0 from a gap of 18 counts. An ante of 1 stack has no second piece on its way from the same man.
Nothing named, offered or laid. No bar MET.

## 45.290 (10:41:21 AM MT, Dec 14) the mail of 10:40:35 AM as sent (kit/notes/b7798/mail.1040.txt, 2,977 characters by wc -m with the mark, the clock one more); the next line a paper can move: 45.280's way out for a SPLIT pot (index.ts l.168 to l.171: two winners' ways out begin on one count)
BY FILE, said before the sum: potTo's "highest first, so none is taken from under one that still lies there" (money.ts l.343 to l.347) holds INSIDE one call. With two winners the second call orders its own pieces alone: a piece of the second winner's may go while a piece of the first winner's still lies over it.
FORECAST, pushed before the sum (by sum, weak; the world's way; the pot of the test's fifteen on 8f1ae744's places; two winners, 7 each, 1 stays; the three pairs of men, both orders):
- a piece on its way in a piece that still lies in the pot: 2 to 8 pairs for each pair of winners (where one winner alone has 0).
- two pieces both on their way: 10 to 25 of the 91 pairs of fourteen.
- in a stack of his other pile: 12 to 24 in all.
No read of the repo is needed beyond those made.
Nothing named, offered or laid. No bar MET.

## 45.291 (10:41:45 AM MT, Dec 14) THE WAY OUT OF A SPLIT POT, summed: kit/notes/b7798/sum24.py, sum24.out.txt. By sum, weak. No start, no line typed. NOT MET: one line Added (45.291), 129 lines, nothing taken off
8f1ae744's places, two winners, 7 each, stack.Vince.14 stays (the six orders of two men):
| to | in a piece that still lies in the pot | taken from under one that still lies over its middle | both on their way of 91 (two men's) | in a stack of a winner's other pile |
|---|---|---|---|---|
| Donnie and Vince | 0 | 0 | 41 (5) | 13 |
| Vince and Donnie | 0 | 0 | 37 (1) | 16 |
| Donnie and Sal | 0 | 0 | 38 (3) | 13 |
| Sal and Donnie | 0 | 0 | 37 (2) | 16 |
| Vince and Sal | 0 | 0 | 40 (4) | 15 |
| Sal and Vince | 0 | 0 | 40 (4) | 15 |
Three winners, 5 each: 0; 0; 35 of 105 (7); 15. bad9bef0 as typed, to Donnie and Vince: 0; 0; 42 (6); 14. LOWEST, to Donnie and Vince: 0; 2; 38 (2); 16.
The 2 of LOWEST: a piece begins its way from under a piece that still lies over its middle; no count sees it IN that piece (its first step up is over a stack's height), so the first column stays 0.
FORECASTS of 45.290: "2 to 8 in a piece that still lies": FELL by 2 (0). "10 to 25 both on their way": FELL by 12 (37 at the least). "12 to 24 in his other pile": STOOD (13 to 16).
NO SECOND ROAD for sum24's numbers: one sum.
Nothing named, offered or laid. No bar MET.

## 45.292 (10:42:37 AM MT, Dec 14) the mail of 10:42:05 AM as sent (kit/notes/b7798/mail.1042.txt, 2,542 characters by wc -m with the mark, the clock one more); FORECAST for a second road for the split pot
THE SECOND ROAD: sum21's (sum18's way, sat, the piles laid stack by stack); of sum24 the picks and the rule of shares alone.
FORECAST, pushed before the sum (8f1ae744's places, the six orders of two men): in a piece that still lies in the pot 0 in all six; both on their way within 1 of 41, 37, 38, 37, 40, 40; in a stack of a winner's other pile within 1 of 13, 16, 13, 16, 15, 15.
Nothing named, offered or laid. No bar MET.

## 45.293 (10:42:52 AM MT, Dec 14) THE SECOND ROAD for the split pot: kit/notes/b7798/sum25.py, sum25.out.txt. It AGREES with sum24 in all 27 numbers (the six orders of two men, three winners, bad9bef0's and LOWEST's places: in the pot; both on their way; in a stack of a winner's pile). The forecast of 45.292 STOOD in all 18. No line Added: nothing new; NOT MET 129 lines.
READS NAMED NOW, for choosing the next line: my own kit/notes/NOTMET.table.md by grep "3402|own two piles|piles as the table lays" and its lines 1 to 40 cut to 170 characters; my log l.7950 to l.7958.
Nothing named, offered or laid. No bar MET.

## 45.294 (10:43:17 AM MT, Dec 14) THE NEXT LINE a paper can move: NOT MET holds NO line for a seat's two piles lying in one another (grep of "3402|own two piles|piles as the table lays" in NOTMET.table.md: 0 lines), though 45.280 and 45.291 count "a stack of his other pile" and my log l.7954 holds a test's print of it. A paper can say it by file and by sum
READS NAMED NOW: my log l.7950 to l.7958; under tests by grep "own two piles" (the lines found, cut to 240 characters) and 12 lines about the first; config/showcase.json by grep "\"seed\"" (the lines found); layout.ts l.205 to l.213, l.268 to l.274, l.288 to l.293, l.302 to l.307 (the four seats' spots); money.ts l.40 to l.52 (the scatter's numbers).
FORECAST, pushed before the reads and the sum (by sum, weak; the night's first lay, 15 stacks a seat, makeMoney's rule and scatter, the seed the config's):
- pairs of stacks at one height whose outlines meet, one of each pile: 7 at each of the four seats, 28 in all (pile 0 holds 8, pile 1 holds 7).
- the area shared by a pair, with the scatter: Donnie 1,400 to 2,000 square mm; Vince 1,450 to 2,050; You 700 to 1,250; Sal 0 to 300 (some of Sal's pairs may not meet at all: then fewer than 7 for him).
- the widest strip one stack is in the other: Donnie and Vince 15 to 22 mm; You 12 to 20 mm; Sal 0 to 6 mm.
- the test's "3402" is a count over the ticks of whole nights, not of pairs at one moment.
Nothing named, offered or laid. No bar MET.

## 45.295 (10:44:46 AM MT, Dec 14) A SEAT'S TWO PILES LIE IN ONE ANOTHER as the first lay sets them: kit/notes/b7798/sum26.py, sum26.out.txt (and the first print, sum26.first.out.txt). By file and by sum, weak. No start, no line typed. NOT MET: one line Added (45.295), 130 lines, nothing taken off
BY FILE: layout.ts gives each seat two spots for stacks (You l.210, l.211; Sal l.271, l.272; Vince l.290, l.291; Donnie l.304, l.305), 68 to 79 mm apart middle to middle; a stack's box is 134 by 63 mm (kinds.ts l.39); makeMoney (money.ts l.86 to l.96) lays each on what lies under its MIDDLE, and no stack's middle lies over the other pile's stack. So the two piles rise side by side at the same heights with their outlines met.
BY SUM (the scatter of money.ts l.52, l.78 to l.83, seed 1987 as config/showcase.json l.7; 15 stacks a seat, 8 and 7):
| seat | pairs at one height whose outlines meet | the area shared, square mm (no scatter) | one in the other by, mm (no scatter) |
|---|---|---|---|
| Donnie | 7 | 1,398 to 2,258 (1,711) | 28.4 to 38.3 (33.3) |
| You | 7 | 430 to 1,866 (959) | 12.8 to 31.0 (21.9) |
| Vince | 7 | 1,444 to 2,312 (1,759) | 29.4 to 39.3 (34.3) |
| Sal | 6 | 23 to 480 (77) | 3.5 to 14.8 (6.0) |
27 in all. A SECOND ROAD for "meet": sat says the same 27. The area (a clipped outline) and the depth (the least overlap over the sides' normals) stand on one road each.
THE TEST OF RECORD KNOWS IT: tests/table.slideback.test.ts l.121 prints such pairs "counted apart ... of a man's own two piles as the table lays them" (3402 over every world of that file at its row's end, my log l.7954). No row is red by it.
NOT READ: the drawn model's own bounds (the box is the kind's); whether the approved top view T shows one pile lying ON the other.
THE FIRST PRINT took each stack at the level of its pile's count and said "middles held by the other pile's stack 1" for Donnie and Vince by a test of its own; laid by the rule, no stack is raised (the second print). Both kept.
FORECASTS of 45.294: "7 a seat, 28; fewer for Sal if some do not meet": STOOD (27, Sal 6). The areas: all four FELL (Donnie over by 258, Vince by 262, You by 616, Sal by 180). The strip: all four FELL (Donnie by 16.3, Vince by 17.3, You by 11.0, Sal by 8.8 mm). "3402 is a count over the ticks of whole nights": FELL in its words: it is over every world of the file at its row's end.
Nothing named, offered or laid. No bar MET.

## 45.296 (10:45:39 AM MT, Dec 14) the mail of 10:45:10 AM as sent (kit/notes/b7798/mail.1045.txt, 3,196 characters by wc -m with the mark, the clock one more); the next paper: 45.295's two NOT READ
READS NAMED NOW: layout.ts l.195 to l.215 and l.262 to l.310 (the seats' parts with their own words on how T was read; l.205 to l.213 and the rest were named in 45.294 and not yet made); under src/scenes/table by grep "banded-stack" (the lines found) and the line that names the model's file; that file's bounds by a read that writes nothing (its own numbers of least and most, or a kept record beside it), if it lies outside references/approved; nothing inside references/approved is opened.
FORECAST, pushed before the reads: layout.ts's words give each stack spot as a pixel of T and say nothing of one pile lying on the other; the drawn stack's bounds are within 2 mm of the kind's 134 by 6 by 63 mm.
Nothing named, offered or laid. No bar MET.

## 45.297 (10:47:26 AM MT, Dec 14) layout.ts's words read (l.195 to l.213 and, of l.262 to l.310, the lines "read:", "id: money" and "kind: stack"); the model's file named for a read
READ: each of the four money parts says "two banded stacks, middles at pixels (a, b) and (c, d), the second turned 14 (or 15) degrees; one roll at pixel ...": You l.208 (608, 977.5) and (633, 1012.5), with "each stack 0.134 by 0.063 m as drawn (Pass 10: nudged inward ...)"; Sal l.269 (635.5, 619) and (661.5, 654); Vince l.288 (568.5, 815) and (594, 850), "standing lengthways"; Donnie l.302 (983, 804.5) and (1008.5, 840), "standing lengthways". No word in them of one pile lying on the other.
FORECAST of 45.296, first half ("each stack spot a pixel of T, nothing of one pile on the other"): STOOD by the words.
BY SUM from the words alone (weak): the two middles are 25 or 26 pixels and 35 pixels apart; Sal's spots are 0.046 and 0.063 m apart, so a pixel is 1.8 mm by the 35 and 1.77 mm by the 26; middle to middle 43.0 to 43.6 pixels, 77 to 78.5 mm, where a stack is 134 by 63 mm. So by the words' own pixels the two outlines meet in T's plan as well, if T draws a stack at that size: the layout follows T, and T is NOT OPENED.
READS NAMED NOW: draw.ts by grep "standIn" (the lines found) and 20 lines from the line that makes it; then the file or list that line names for "table.thing.banded-stack" (by grep of that name under parts, config, kit and public, the NAMES of the files first, cut to 12), and of the one it loads the bounds by a read that writes nothing. Nothing inside references/approved; no file of the men, of src/hands, of src/shop or of a head.
Nothing named, offered or laid. No bar MET.

## 45.298 (10:47:37 AM MT, Dec 14) draw.ts makes no "standIn" of its own (grep: l.323, l.324, l.331, l.332, l.336 call s.standIn); one more read named
READS NAMED NOW: by grep -l "standIn" under src (the NAMES of the files alone, cut to 12); then, ONLY in a file not under src/scenes/men, src/hands, src/shop or a head's folder: the line that makes standIn (grep -n "standIn") and 25 lines from it. If the maker is one of those folders': NOT READ, and I say so.
Nothing named, offered or laid. No bar MET.

## 45.299 (10:47:52 AM MT, Dec 14) the names read, cut to 12: "standIn" under src in src/capture (5 files), src/world (HANDOVER.md, bench/still.mjs, men.mjs, heads.mjs), src/sound/testing/listread.ts, src/shop/draw3d.ts, src/shop/PARTS-LIST.md (the cut hid the rest); "table.thing.banded-stack" in kit/PROGRESS.md, parts/PARTS.json, kit/notes/whole_game_join.md. None opened yet. src/shop's two and bench/heads.mjs, men.mjs are NOT OPENED and stay so.
READS NAMED NOW: by grep -n "standIn" under src/scenes/table, src/world (but not bench/heads.mjs or bench/men.mjs), src/core and src/render where they are (the lines found, cut to 200 characters and to 14 lines), and 25 lines from the line that makes it; parts/PARTS.json by grep -n "table.thing.banded-stack" and 14 lines from the first (a read; the joiner alone edits it); the file those lines name for the model, its size by ls and its bounds by a read that writes nothing, if outside references/approved.
Nothing named, offered or laid. No bar MET.

## 45.300 (10:48:07 AM MT, Dec 14) standIn is a MARK, not a model: src/core/parts.ts l.11, l.16, l.25 to l.27 ("Flags a shape, and everything under it, as the stand-in of a part"); draw.ts l.323 marks the stack's object so. parts/PARTS.json l.999 holds the part "table.thing.banded-stack" (unit table, group thing; the line cut at 160 characters). So the drawn stack is a shape made in draw.ts, and the read turns to the lines that make it
READS NAMED NOW: draw.ts by grep -n "BoxGeometry|RoundedBox|\.size|sizeOf|bandOf|band" (the lines found, cut to 190 characters and to 30 lines), l.436 to l.450, and 30 lines about the line that makes the shape for a kind whose form is "box"; parts/PARTS.json l.999 whole (a read).
Nothing named, offered or laid. No bar MET.

## 45.301 (10:48:25 AM MT, Dec 14) READ: parts/PARTS.json l.999: "table.thing.banded-stack" state "stand-in", files [] (no model's file named). draw.ts l.1278 to l.1290: a kind's shape is the loaded model's prop of that kind's name if there is one (l.1279 to l.1281: glb?.props.get(kindName)), else a box of the kind's own size (l.1286: BoxGeometry(kind.size[0], tall, kind.size[2])). One more read named: does the loaded model hold a prop named "stack"
READS NAMED NOW: under src/scenes/table by grep -n "props\.set|props\.get|props:|PROP_NAMES|propNames" (the lines found, cut to 200 characters and to 16 lines) and 25 lines about the line that fills props; then by grep of the word stack in the lines that list the props' names; if a kept record beside the model lists its props, that record by grep "stack" (a read; nothing inside references/approved).
Nothing named, offered or laid. No bar MET.

## 45.302 (10:48:43 AM MT, Dec 14) READ: draw.ts l.441 to l.444 (PROP_GLB_NAME: "Part name -> GLB mesh name mapping for table_props.{film,rough}.glb"; stack: "table.thing.banded-stack"), l.1047 to l.1067 (for each name, the model's node of that name, if there, is the kind's shape). So the drawn stack is the model's mesh "table.thing.banded-stack" if table_props holds one, else the kind's box. One more read named: the model's own numbers
READS NAMED NOW: under src/scenes/table by grep -n "table_props" (the lines found, cut to 200 characters and to 8 lines); the two files' places and sizes by ls -l (git ls-files "*table_props*"); if they lie outside references/approved: of each, the JSON part of the .glb alone (its first chunk), by a python read that opens the file for reading and writes nothing: the node named "table.thing.banded-stack" (with or without its points), its scale and turn, its mesh's POSITION least and most, and so its bounds in mm. No picture made; nothing inside references/approved.
The forecast of 45.296 stands as pushed: within 2 mm of 134 by 6 by 63 mm.
Nothing named, offered or laid. No bar MET.

## 45.303 (10:49:07 AM MT, Dec 14) THE DRAWN STACK'S BOUNDS, read from the model's own numbers (the JSON part of public/models/table/table_props.film.glb, 5,885,952 bytes, and table_props.rough.glb, 2,355,900 bytes; opened for reading, nothing written; tree status 0 after)
| model | node | least x, y, z mm | most x, y, z mm | size mm | points |
|---|---|---|---|---|---|
| film | "table.thing.banded-stack" (node 1, no scale, turn or shift, 1 primitive) | -67.50, -3.00, -31.53 | 67.47, 3.35, 31.75 | 134.97 by 6.35 by 63.28 | 172 |
| rough | the same name (node 1, the same) | -67.50, -3.00, -31.75 | 67.07, 3.35, 31.75 | 134.57 by 6.35 by 63.50 | 95 |
The kind's box (kinds.ts l.39): 134 by 6 by 63 mm, about its middle (-3 to +3 in height).
A SECOND ROAD NAMED NOW, before it is made: pipeline/blender/table/table_props.film.stats.json and table_props.rough.stats.json (kept records beside the build) by grep -n "banded" and 12 lines from the first, cut to 200 characters.
Nothing named, offered or laid. No bar MET.

## 45.304 (10:49:20 AM MT, Dec 14) the second road read as named (stats.json l.38 to l.50 of each): the least of both agree with the model's own numbers in all 3 (film -67.5, -3, -31.53; rough -67.5, -3, -31.75 mm); the record counts 56 vertices and 108 triangles (film), 30 and 56 (rough), where the model's POSITION holds 172 and 95 points (split points; not the same count). The 12 lines ended before "max". Named now: l.52 to l.57 of each of the two stats.json.
Nothing named, offered or laid. No bar MET.

## 45.305 (10:49:50 AM MT, Dec 14) 45.295's two NOT READ, read by file. NOT MET: one line Added (45.305), 131 lines, nothing taken off
THE SECOND ROAD (pipeline/blender/table/table_props.film.stats.json, table_props.rough.stats.json, l.38 to l.57): boundsYUp min and max agree with the model's own numbers in all 12 (film -67.5, -3, -31.53 to 67.47, 3.35, 31.75; rough -67.5, -3, -31.75 to 67.07, 3.35, 31.75 mm).
THE DRAWN STACK against the kind's box (134 by 6 by 63 mm): film over by 0.97, 0.35, 0.28 mm; rough over by 0.57, 0.35, 0.50 mm. The 0.35 is all on top (+3.35 against +3.00); the foot is at -3.00 in both.
BY SUM, WEAK, by bounds alone (the mesh's outline within its bounds NOT READ): my sums lay a pile at 6 mm a stack (the box's height); so each drawn stack's top is 0.35 mm in the drawn stack over it: 7 pairs in a pile of 8, 6 in a pile of 7, 13 a seat, 52 at four seats as first laid. Side by side, 45.295's depths grow by under 1 mm.
NOT READ: whether a line of draw.ts other than l.1278 to l.1290 scales the mesh to the box; the mesh's outline; T.
FORECAST of 45.296: "the words give each spot as a pixel of T and nothing of one pile on the other": STOOD. "The drawn stack's bounds within 2 mm of 134 by 6 by 63": STOOD (0.97 at the most).
SLIPS: the 12 lines named for the record ended before "max" (named again, 45.304); 45.299's grep -l was cut at 12 and hid names (a narrower grep named, 45.299).
Files opened outside the table's folder: src/core/parts.ts (grep lines), parts/PARTS.json l.999 (read, not edited), public/models/table/table_props.film.glb and .rough.glb (the JSON part), the two stats.json. None of the men, of src/hands, of src/shop or of a head; nothing inside references/approved.
Nothing named, offered or laid. No bar MET.

## 45.306 (10:50:39 AM MT, Dec 14) the mail of 10:50:14 AM as sent (kit/notes/b7798/mail.1050.txt, 3,637 characters by wc -m with the mark, the clock one more); the next paper: does a line scale the stack's mesh, and is a pile's step the box's 6 mm by file
READS NAMED NOW: draw.ts by grep -n "\.scale|setScalar|makeScale|compose\(|scaleOf|SCALE" (the lines found, cut to 200 characters and to 30 lines) and 12 lines about each that touches a thing of the kind's instance; things.ts l.1178 to l.1192 (layAt) and by grep -n "size\[1\]" in things.ts and money.ts (the lines found, cut to 180 characters and to 16 lines).
FORECAST, pushed before the reads: no line of draw.ts scales the stack's mesh (an instance's matrix is place and turn, scale 1); a pile's step is the kind's size[1], 6 mm, by things.ts's lines. So the 0.35 mm stands by file.
Nothing named, offered or laid. No bar MET.

## 45.307 (10:51:01 AM MT, Dec 14) READ: draw.ts holds two lines with ".scale" (grep of 45.306's words: l.195, l.1073; none of setScalar, makeScale, compose(, scaleOf, SCALE). l.195 copies a node's own scale in a copy of a node (l.189 to l.196); l.1073 sets a kept group's scale to 1, 1, 1 (the many-material props; the stack is a mesh, l.1055 to l.1067). things.ts l.157: a thing's half is size[1] / 2; l.1191 (layAt): its height is the ground's + what lies under it + its half; l.618, l.657: a lying thing's top is its middle + size[1] / 2. money.ts l.237: a pot stack's level is (height - felt) / STACK.size[1] + 0.5, rounded. So a pile's step is the box's 6 mm by file.
ONE MORE READ NAMED, with its forecast pushed before it: draw.ts by grep -n "\.translate\(|\.center\(|setMatrixAt|ensureBounds = |applyMatrix4" (the lines found, cut to 200 characters and to 24 lines) and 10 lines about the line that writes a kind's instance. FORECAST: no line shifts or centres the stack's mesh; an instance is written from the thing's place and turn alone.
Nothing named, offered or laid. No bar MET.

## 45.308 (10:51:14 AM MT, Dec 14) READ: draw.ts holds none of ".translate(", ".center(", "setMatrixAt", "applyMatrix4"; "ensureBounds = " at l.180 alone. The line that writes a kind's instance was not found by those words. Named now: draw.ts by grep -n "instanceMatrix|writeMat|matOf|\.matrix\b|\.elements|writeInstance" (the lines found, cut to 200 characters and to 24 lines), l.180 to l.186, and 14 lines about the first line found that writes an instance's sixteen numbers.
Nothing named, offered or laid. No bar MET.

## 45.309 (10:51:29 AM MT, Dec 14) READ: in draw.ts "instanceMatrix" stands in shader text alone (l.384, l.796, l.817, l.824); ensureBounds (l.180 to l.183) reckons a shape's box and ball and moves nothing. The writer of an instance is not in draw.ts by these words. Named now: under src/scenes/table and src/core by grep -n "setMatrixAt" (the lines found, cut to 200 characters and to 12 lines) and 14 lines before the first found in the table's folder.
Nothing named, offered or laid. No bar MET.

## 45.310 (10:51:47 AM MT, Dec 14) the scale's read ENDS here: "setMatrixAt" stands in no file under src/scenes/table or src/core (grep: 0 lines). No line Added: nothing new; NOT MET 131 lines
WHAT STANDS BY FILE: draw.ts holds no ".scale" line that touches the stack's mesh (l.195 a node's copy, l.1073 a kept group's 1, 1, 1), no ".translate(", ".center(", "applyMatrix4", "compose(", "makeScale", "setScalar"; a pile's step is the box's 6 mm (things.ts l.157, l.618, l.657, l.1191; money.ts l.237).
NOT FOUND, NOT READ: the line that writes an instance's sixteen numbers (three greps did not find it). So "scale 1 at the draw" is NOT READ, and the 0.35 mm stays by bounds, by sum, weak.
FORECASTS: 45.306 "no line of draw.ts scales the stack's mesh": STOOD as far as the greps reach; its "(an instance's matrix is place and turn, scale 1)": NOT READ. "A pile's step is the kind's size[1], 6 mm": STOOD. 45.307 "no line shifts or centres the stack's mesh": STOOD by grep; "an instance is written from the thing's place and turn alone": NOT READ.
READS NAMED NOW, for choosing the next line: my own kit/notes/NOTMET.table.md by grep -n "NOT READ|UNKNOWN" (the lines found, each cut from its first to its 150th character and its last 170 characters, the last 16 found).
Nothing named, offered or laid. No bar MET.

## 45.311 (10:52:14 AM MT, Dec 14) THE NEXT LINE a paper can move: NOT MET Added 45.289's "the least counts between two men's actions: NOT READ". By file, outside the men's, src/hands, src/shop and the heads' folders
READS NAMED NOW: config/showcase.json by grep -n "Seconds\"" (the lines found, cut to 110 characters and to 40 lines); under src/game by grep -n "Seconds" (the lines found, cut to 190 characters and to 30 lines); then 20 lines about the line that sets when a man's action comes. If that line is in a folder of the men, of src/hands, of src/shop or of a head: NOT READ, and I say so.
FORECAST, pushed before the reads:
- config/showcase.json holds a number of seconds for a man's wait before his action, and the game (src/game) uses it: the least wait between two men's actions is 60 counts (1 s) or more.
- by sum from my kept numbers (weak): a push of five at today's gap lasts 40 to 60 counts from its first piece's start to its last piece's rest. So with a wait of 60 counts or more no two men's pieces are both on their way in a night; under it some are.
Nothing named, offered or laid. No bar MET.

## 45.312 (10:52:31 AM MT, Dec 14) READ so far: config/showcase.json's "Seconds" lines hold no man's wait by that name (l.558 commitSeconds 1.2 is the player's; l.654 gapSeconds is of the talk). src/game/night.ts l.184 to l.209 waits seconds(paceSeconds.X) before each step (beforeAnteCall, manAnte, manMatchesKeys, beforeShuffle, shuffle, deal, beforeBetting), and l.16 takes paceSeconds from src/game/gaps.ts. Named now: src/game/gaps.ts by grep -n "paceSeconds" and 34 lines from the line that makes it (cut to 170 characters); src/game/night.ts l.176 to l.183 and l.209 to l.236 (cut to 200 characters).
Nothing named, offered or laid. No bar MET.

## 45.313 (10:53:47 AM MT, Dec 14) READ BY FILE: when a man's action comes
- src/game/gaps.ts l.14 to l.45 (paceSeconds, numbers in the file, not in config): l.18 manAnte 0.5; l.27 manMove [1, 3.5]; l.39 potPush 2.5; l.43 manMatchesKeys 1.5 (seconds).
- src/game/night.ts l.179: seconds(value) is the number, or pace.range(least, most) of a pair; l.181 to l.206 waitBefore(step): l.186 an ante waits manAnte, l.188 manMatchesKeys, l.185 to l.186 of the second read: "turn" waits manMove; "push_pot" potPush; l.208 to l.211: "the step being waited on, when it came up, and when its doer is ready" (stepCameTick, dueTick).
- so at tickHz 60: a man's ante comes 30 counts after its step came up; a man's bet, call or raise 60 to 210 counts after; a match of the keys 90; the pot's push 150. By game.ts l.449 to l.456 the next man's step comes up in the same call as the last man's ante.
A SUM NAMED, its forecast pushed in 45.311 ("a push of five lasts 40 to 60 counts"): kit/notes/b7798/sum27.py: by my kept way in (sum19.py l.39, l.40: fly = the whole of 60 * max(0.22, (far - slide) * 0.55), then 17 counts of slide), from each man's two spots to the pot's nearest and farthest place (radius 0 to 93.5 mm, the scatter's 4 mm each way added): the counts one piece is on its way, a push of n pieces at today's gap, and the least n whose last piece is still on its way 30 and 60 counts after the first began.
ONE MORE READ NAMED: config/showcase.json l.540 to l.557 (the game's numbers of stacks: what the most a man can push at once is), cut to 100 characters.
ADDED FORECAST for that read, pushed before it: the config holds a cap on a raise in stacks, under 11.
Nothing named, offered or laid. No bar MET.

## 45.314 (10:54:31 AM MT, Dec 14) THE LEAST COUNTS BETWEEN TWO MEN'S ACTIONS, by file and by sum: kit/notes/b7798/sum27.py, sum27.out.txt. No start, no line typed. NOT MET: one line Added (45.314), 132 lines, nothing taken off
SLIP in 45.313's line numbers of night.ts: "turn" waits manMove at l.210, l.211 (not "l.185 to l.186 of the second read"); "push_pot" l.222, l.223; "the step being waited on ..." l.233 to l.236 (not l.208 to l.211). 45.313's numbers of seconds stand.
READ: config/showcase.json l.547 betStacksBeforeDraw 1; l.548 betStacksAfterDraw 2; l.549 maxRaisesPerRound 2. By sum from these (weak; the game's rule lines NOT READ): the most a man pushes in one action is 2 * (1 + 2) = 6 stacks.
BY SUM (sum27.out.txt; 60 counts a second; today's gap of 3 counts):
| man | far, mm | one piece on its way, counts | a push of five | of ten | of fourteen |
|---|---|---|---|---|---|
| Donnie | 244 to 493 | 30 to 31 | 42 to 43 | 57 to 58 | 69 to 70 |
| Vince | 262 to 495 | 30 to 31 | 42 to 43 | 57 to 58 | 69 to 70 |
| Sal | 248 to 524 | 30 to 32 | 42 to 44 | 57 to 59 | 69 to 71 |
A push of six: 45 to 47 counts. The least pieces whose last is still on its way 60 counts after the first began: 11 to 12.
SO, IN A NIGHT (the world's way; with a hand NOT SUMMED):
- a turn (60 counts at the least after the last action): no two men's pieces are both on their way, for any push of 10 or fewer; by the config's bets at most 6.
- the antes (30 counts apart, one stack each; the men ante Donnie, Vince, Sal by game.ts l.443, the player after): by my sums' counting (a piece is on its way from the count after it began to the count before it rests) Donnie's 30 to 31 and Vince's 30 to 31 end before the next man's begins: 0 counts with both on their way, by a margin of 0 to 1 count. sum27's own "after 30 counts 1 to 2" is a looser reckoning (rest at the count itself) and is kept as printed.
- the pairs of two pieces both on their way that a night has are those within one man's own push: (xv)'s 8 of a push of five's 10 at today's gap, 0 from a gap of 18 counts.
FORECASTS of 45.311: "config holds a number of seconds for a man's wait": FELL (the numbers are in src/game/gaps.ts). "The least wait between two men's actions is 60 counts or more": FELL for the antes (30), STOOD for a turn (60). "A push of five lasts 40 to 60 counts": STOOD (42 to 44). Of 45.313: "the config holds a cap on a raise in stacks, under 11": STOOD (bets of 1 and 2, 2 raises a round).
NO SECOND ROAD for sum27's numbers beyond (xv)'s "4 * gap + 31" for a push of five (43), which lies within 42 to 44.
Files opened outside the table's folder: src/game/gaps.ts l.14 to l.48, src/game/night.ts l.176 to l.183 and l.209 to l.236 and its "Seconds" lines, src/game/player.ts and numbers.ts, transcript.ts, events.ts by their "Seconds" lines alone, config/showcase.json. None of the men, of src/hands, of src/shop or of a head.
Nothing named, offered or laid. No bar MET.

## 45.315 (10:55:29 AM MT, Dec 14) the mail of 10:54:58 AM as sent (kit/notes/b7798/mail.1054.txt, 3,918 characters by wc -m with the mark, the clock one more); the next paper: EVERY drawn kind against its kind's box (45.305 read the stack alone; 45.250 the cigar box's lid), and menInOrder's order
READS NAMED NOW: src/game/numbers.ts by grep -n "menInOrder" (the lines found, cut to 200 characters); draw.ts l.440 to l.462 (PROP_GLB_NAME whole); kinds.ts by grep -n "k\(\"" (each kind's line, cut to 150 characters); pipeline/blender/table/table_props.film.stats.json and .rough.stats.json: of each entry its name, kind and boundsYUp min and max (a python read that writes nothing); the JSON part of public/models/table/table_props.film.glb and .rough.glb: of each node named in PROP_GLB_NAME that holds one mesh and no scale, turn or shift, its POSITION least and most (a second road). Nothing inside references/approved.
FORECAST, pushed before the reads:
- menInOrder is the config's order without the player: Donnie, Vince, Sal.
- of the kinds drawn from table_props, 3 or more have drawn bounds over the kind's box by more than 1 mm on some axis (film); the card is within 0.5 mm on all three; the roll within 2 mm; no kind is drawn under its box by more than 2 mm on any axis.
- the two roads agree to 0.01 mm for every node read by both.
Nothing named, offered or laid. No bar MET.

## 45.316 (10:56:25 AM MT, Dec 14) EVERY DRAWN KIND OF table_props AGAINST ITS BOX, by file: kit/notes/b7798/sum28.py, sum28.out.txt (a read that writes nothing; tree status 0 after). No start, no line typed. NOT MET: one line Added (45.316), 133 lines, nothing taken off
READ: src/game/numbers.ts l.67: menInOrder is the config's order without "You": Donnie, Vince, Sal. draw.ts l.442 to l.462: 20 names; kinds.ts l.37 to l.62: the boxes; the record holds 20 entries, the model 20 plain one-mesh nodes; 19 kinds read by both ("liquid" is no kind of kinds.ts).
FILM, drawn size less the box's, mm (long, high, across); top and foot against the box's:
| kind | over the box by | top | foot |
|---|---|---|---|
| cigar_box | 0.00, +145.45, +44.63 | +145.45 | 0.00 |
| beer_case | -27.00, +18.00, -34.00 | +18.00 | 0.00 |
| peanut_bowl | 0.00, +9.84, 0.00 | +9.84 | 0.00 |
| cigar_cutter | +8.80, 0.00, +1.00 | 0.00 | 0.00 |
| bottle_opener | +3.20, +4.60, -0.40 | +4.40 | -0.20 |
| matchbook | 0.00, +3.06, 0.00 | +3.06 | 0.00 |
| stack | +0.97, +0.35, +0.28 | +0.35 | 0.00 |
| lighter | -0.70, +0.96, 0.00 | +0.96 | 0.00 |
| card | 0.00, +0.90, 0.00 | +0.45 | -0.45 |
| cap | +0.61, 0.00, +0.68 | 0.00 | 0.00 |
| keys | -9.32, -2.60, -30.08 | -2.60 | 0.00 |
| peanut | 0.00, -0.40, -4.40 | -0.20 | +0.20 |
| whiskey_bottle | -1.84, 0.00, -1.84 | 0.00 | 0.00 |
roll, glass, beer_bottle, ashtray, die, cigar: 0.00 in all three (film).
ROUGH differs from film in: stack (+0.57, +0.35, +0.50), roll (across -1.36), glass (across -1.18), beer_bottle (across -1.50), lighter (long -0.44), keys (high -2.84, foot +0.24), peanut_bowl (across -1.94), peanut (across -4.96), cigar (high -0.88).
THE TWO ROADS: the record (pipeline/blender/table/table_props.*.stats.json, boundsYUp) and the model's own numbers (the .glb's JSON part): 19 nodes each, the worst difference 0.005 mm.
BY BOUNDS ALONE. NOT READ: whether draw.ts fits, lifts or scales a kind at the draw (the card: draw.ts has a way of its own for cards); the meshes' outlines; what each difference shows from the seat (no picture made).
FORECASTS of 45.315: "menInOrder is Donnie, Vince, Sal": STOOD. "3 or more over the box by more than 1 mm (film)": STOOD (6). "The card within 0.5 mm on all three": FELL (+0.90 high). "The roll within 2 mm": STOOD. "No kind under its box by more than 2 mm": FELL (keys, beer_case, peanut). "The two roads agree to 0.01 mm": STOOD (0.005).
Nothing named, offered or laid. No bar MET.
