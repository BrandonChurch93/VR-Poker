# PAPER.B7425.1: the reads by file of B7425 (1) to (4) (men's builder)

Clock 10:09 PM Mountain Time, Dec 12 (by script). Root 1726 MB free, memory 6945 MB available (by script). By file, zero starts, no script, no line changed. Checkout de06a74e, git status 0 lines. On paper only. Nothing named, offered or laid; nothing called MET. Counts are ticks from the top up's first tick.

## Misses and corrections first
1. C35, against PAPER.B7420.1 (ii) (not rewritten): the player's input lines are night.ts l.325 to l.327 and l.351 to l.353, not l.329, l.330 and l.343 to l.345. toPot is money.ts l.252 to l.259, not l.253 to l.260.
2. C36, against PAPER.B7420.1 (i) and proposal item 3: "4 more for each late step" holds for the touch only. After a top up the late steps are taken back out of the clip's steps after the first touch (reach.ts l.884 to l.931). So the let go is not drawn that many steps later, and it may be a step that is left out.
3. C37, against my own proposal items 4 and 5: the other stacks' clock, started on the push's touch, runs past the push's end. See (3) below. That part does not fit as I wrote it.
4. I searched the two rough body files by word (public/assets/men/vince-body.rough.glb, donnie-body.rough.glb) for the hold's lines and for names of money. A word search and no script, nothing written. If a body file is beyond "by file", this is a miss.
5. Files of others read and not touched: the table's money.ts, cards.ts, layout.ts, handsteps.ts, onmove.ts, queries.ts, index.ts; the game's game.ts, night.ts, player.ts, gaps.ts, numbers.ts; src/talk/madeplay.ts; src/core/world.ts; config/showcase.json; src/scenes/sal/puppet/actions.ts. No forecast for these reads.

## (1) The place of each top up stack in the hand's hold
The files hold no such place. It would have to be made.
- The hold itself is in the body files (READ, rough): vince_hold_R at (0.0, 68.0, 28.0) mm under its parent, turn (-0.70707, -0.00702, -0.70537, 0.04957); donnie_hold_R at (0.0, 65.0, 25.0) mm, turn (-0.77197, -0.29655, -0.07449, 0.55729). Its parent by name: NOT READ. The film bodies: NOT READ.
- No node in either rough body is named for money, a stack, a roll, a bill, cash, a wallet or a chip. The only hit is the top-up clip's own name.
- The keys pose the body and place no thing: Vince's beats top_up_pocket, top_up_way, bet_grab, home (pipeline/blender/vince/actions.json l.821); Donnie's keys home, pocket_reach, money_reach, home (donnie/actions.json l.287).
- The men's props place no money: Vince's props.ts l.82 only puts his cards away in a top up; Donnie's props.ts has no word of one.
- Today the table makes the stacks at a point of the room, not of the hand (READ): the seat's place and 0.36 m along its facing, 0.200 m over the felt (cards.ts l.546 to l.549, layout.ts l.399), and does not draw them while they wait (onmove.ts l.152 to l.157).
- What I can give in the room's axes, MEASURED on the kept print (rough, seed 1987, de06a74e, one push each): the middle of the two pads on the push's touch is (-0.394, 0.758, 0.017) for Vince (push-a-bet.3, count 40) and (0.362, 0.750, 0.039) for Donnie (call.1, count 60). By the sum of PAPER.B7404.1 the nine push clips of each man share one wrist on the touch: RECKONED the same place for all nine, not drawn.
- The giver's own hold is a pad's foot, not the pads' middle (reach.ts l.1098 to l.1107). Its number, and any number by stack: NOT READ; they need a start.
- In the 24 counts of a top up the hand is not at the table: Donnie's pads are 211.3 mm under the felt's height on count 20 (MEASURED). Vince's in his 24 counts: NOT READ in the kept print.

## (2) What it would take on the men's side, as a list, not written
1. reach.ts l.58, l.1082, l.1129: the giver and the namer pass over every kind but ante, bet, call, raise. "top_up" would be let through there. l.718 stays on the four.
2. reach.ts l.1083, l.1084: the giver finds its clip by the move's action. A top_up move names the top-up clip (handsteps.ts l.58 to l.61), which has no row in pushsteps.ts and no track (reach.ts l.405 to l.465). The push that follows is not in the move.
3. So from the move alone the giver can answer a top_up only with a stand-in: the place by seat of (1), held still. That is a new branch in the giver (l.1081 to l.1121). It is needed because onmove.ts l.87 takes the fuller answer only where the giver has steps.
4. reach.ts l.1128 to l.1148, the namer: a new branch that reads his slice. While his action is the top up it cannot know the push: his slice holds no word of what waits (world.ts l.268 to l.310). Once a push began where the top up ended, it names that push clip's touch, let go and hold.
5. New in reach.ts: the tick a clip's step is first drawn after a top up, the other way round of l.900 to l.931, because the let go may be a step left out.
6. reach.ts l.872 to l.887 and l.1008: today a push after a top up has "no stack on its move" and steps between its touch and let go are left out freely. With a stack riding there, that rule would have to be read again. Its numbers go into each head.json through lateTable (l.1159 to l.1206): a head's file, so this part stays paper and comes to you.
7. No change seen in registerReach (l.1219 to l.1226) or in either man.ts. Which tests of mine would move: NOT READ.

## (3) The ticks the namer would name
From the kept print (MEASURED, rough, seed 1987, de06a74e) and pushsteps.ts.
| | Vince, push-a-bet.3, 1 late | Donnie, call.1, 4 late |
|---|---|---|
| Push begins | count 24 (tick 68,336) | count 24 (tick 38,892) |
| Touch first drawn | step 3, count 40 (68,352) | step 5, count 60 (38,928) |
| Let go | step 9 drawn, count 60 (68,372) | step 11 not drawn; step 9 on count 76, step 13 on count 80 (38,948), step 15 on count 84 |
| By "let go step plus late" | count 64 | count 84 |
- Part 1 (the payment's stack leaves the hand): Vince count 60. Donnie count 80, the first drawn step at or past the let go, or 84 by the closed form. Which of the two: not chosen here.
- Part 4 (the other stacks' clock starts): Vince count 40, Donnie count 60.
- C37 in numbers, RECKONED from money.ts l.125: the 19 other stacks leave 5 to 77 ticks after the start, so counts 45 to 117 for Vince and 65 to 137 for Donnie. Donnie's call.1 ends on count 108 (MEASURED). His last stacks would leave about 29 counts after his hand went home. Today the last leaves on count 79 (MEASURED, both men).
- The pads' middle moves at most 43.7 mm in one drawn step between touch and let go for Vince and 12.7 mm for Donnie (sums on the print's lines). No line reads over 60 mm.
- Vince's second grab (touch 15, let go 20) is drawn on counts 84 and 104. One stack of an ante rides the first grab (reach.ts l.275).
- For the other sixteen clips: touch on count 24 + 4 x (touch step + late), READ as a form; the late count and the let go's drawn tick by clip: NOT READ, they need the after-top-up table or a start.
- When a must takes the push's place: the namer names nothing. Before that tick it can only say "cannot say yet" (handsteps.ts l.154), because the push is not in his slice. What the table then does with stacks whose own tick is already past is the table's to say.

## (4) Of the NOT DONE list, by file
- 4 counts a step: READ. config/showcase.json l.640 tickHz 60, l.642 puppetStepHz 15; reach.ts l.372 takes the two as 60 / 15 = 4 ticks a puppet step.
- The made-up player's shortest wait: READ. His waits are in src/game/gaps.ts with 1.2 s of commitSeconds on top (showcase.json l.558), turned to ticks by numbers.ts l.105.

| His step | Shortest | Ticks | Where |
|---|---|---|---|
| Ante | 1 + 1.2 s | 132 | gaps.ts l.51, player.ts l.172 |
| Move | 1.5 + 1.2 s | 162 | gaps.ts l.55, player.ts l.93 |
| After a wrong try | 1.5 + 1.2 s | 162 | gaps.ts l.77, player.ts l.182 |
| Show | 1 s | 60 | gaps.ts l.59, player.ts l.179 |
| Keys | 3 + 1.2 s | 252 | gaps.ts l.81, player.ts l.177 |

- Every one is over 24 counts. So this player's own turn does not fall inside a top up that began on or after the tick his step came up: RECKONED. Which tick his step comes up against the top up's first: NOT READ.
- His tries out of turn (player.ts l.204 to l.223, chance 0.03 at gaps.ts l.66): whether one can leave him all in, and on which tick: NOT READ.
- A test's made play can wait 1 tick (src/talk/madeplay.ts l.120, l.130). A visitor's hand: any tick.

## Guard
No hash, count or name in B7425 differs from my paper.

## NOT DONE by name
Any number by stack in the hold's axes; the giver's hold as a number; the hold's parent by name; the film bodies; Vince's hand in his top up's 24 counts; the late count and let go tick of the other sixteen clips; which let go tick for Donnie; the made-up player's out of turn tries; which tests would move.

Next correction is C38.
