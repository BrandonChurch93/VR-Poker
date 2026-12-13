# PAPER.B7399.1: way A on paper, the stacks of a top up in his hand to count 40 (men's builder)

Clock 9:18 PM Mountain Time, Dec 12 (by script). Root 1726 MB free, memory 6954 MB available (by script). By file, zero starts. Checkout de06a74e, git status 0 lines. Proposed and not made: no line under src, no test, no clip and no body file is changed by this paper.

Each line is MEASURED (my own prints of B7379 and B7388), READ (a file's own words, read today), or NOT READ. Sums are arithmetic on those.

## Misses and corrections first
- C28, a correction of RUN.B7388.2 (5) lines 2 and 3 and of my mail on B7388: I said the table's rule at handsteps.ts l.438 would have to change for a carry. By file it need not. The table already takes the cut, the let go and the hold from the men's namer at a seat whose giver has steps for the move (READ: src/scenes/table/onmove.ts l.86 to l.103; src/scenes/table/handsteps.ts l.150 to l.165, "The cut is the namer's when it says one (null: not cut)"). The namer is in reach.ts, mine.
- What is the table's all the same is where the stacks are made and when the world lands them (b 1, b 2 below). Without those the carry is drawn 173 to 301 mm off his hand.
- Reads beyond the files B7399 names, by file only: onmove.ts, game.ts, respond.ts, actions.ts, pushsteps.ts, both men's played.ts, config/showcase.json, and the tests' titles.
- Line numbers of reach.ts are given twice: on de06a74e (my checkout, the closed rise trial) and on 47016648 (the named hash, by git show).

## (a) reach.ts: what would change, and what the giver would answer
1. PUSH_KINDS (l.58 on both) stays as it is: the men's rows read pushes by it (READ: tests/men.moneyhand.test.ts l.146, tests/men.reach.helpers.ts l.239).
2. The giver's first line (l.1082 on de06a74e, l.914 on 47016648) answers null for a top up today (READ). New, before it: a branch for kind top_up of this seat.
3. What it would answer, a closed form of the move alone: touch = the tick of the top-up clip's step on which his hand is out of his jacket (which step of the built clip: NOT READ; the puppet's own key "money" stands at 0.55 of the action, READ actions.ts l.390); let go = the clip's last step at its own length; hold = the middle of his right hand's pads on the drawn step. Until the touch the stacks stand hidden (READ: onmove.ts l.157, l.185).
4. It cannot say count 40 itself: the move carries his top up only, not the action after it nor the squeezed length (READ: HandMove, handsteps.ts l.30 to l.63; the giver must answer the same whenever asked, l.20 to l.21). So the namer says it.
5. The namer's first line (l.1129 on de06a74e, l.961 on 47016648) answers null for a top up today (READ). New, before it: for a top up's stack, when his action after it is a push of his, it names the same touch, the let go on the push clip's first touch step as drawn after a top up, the hold through both clips, and no cut. Kept by the top up's start as the map of l.1126 (l.958) keeps a push's, so that it names the same tick after.
6. The top-up clips have no track today (READ: l.373 builds tracks for push clips only; l.951). New: the hand and the pads on every step of each top-up clip, as l.405 to l.465 has them for push clips.
7. The hold on the way in after the top up would be the closed form of the way that is drawn (READ: l.873 to l.884, l.1040 to l.1060). The drawn hand also carries the breath and the shoulders' turn, which no giver knows: up to 32.0 mm for Vince by the file's own note (STATED, reach.ts l.93 to l.99). So the stacks could stand that far off the drawn hand on those steps: NOT READ.
8. Size: about 60 to 90 lines, a guess, not counted. No line of it is written.

## (b) The table's files, named only, none written
1. src/scenes/table/money.ts l.118 and l.124: the 20 stacks are all made on one point, the seat's hold point in the air (READ; Vince's is [-0.499, 0.94, 0] by my paper). A stack rides as it sat at the touch (READ: handsteps.ts l.293). His pads are 173.3 to 301.3 mm from that point on his six steps (MEASURED, B7379). So for a hold in the hand the make must be at the hand's hold, each stack at its own place by its number. This is the line the lead carries.
2. src/scenes/table/money.ts l.125: the world starts stack n on tick 1 + 4n and lands the last on count 107 (READ; MEASURED 107 and 108). With way A the drawn stacks are all at rest by counts 41 to 44. What reads the world and not the drawing (the landing's sound, a hand of the player's on a stack) would be up to 66 counts behind the drawing: NOT READ which rows or sounds.
3. src/scenes/table/handsteps.ts l.95, the 30 mm at the touch: held if 1 is made; broken by 143 mm and more if it is not.
4. src/scenes/table/handsteps.ts l.438 (the cut): no change (C28).
5. src/scenes/table/onmove.ts l.80 to l.103 and l.157: no change.

## (c) Each next action after a top up, by the engine's rule
- A man tops up only inside his payment, on the payment's own tick (READ: src/game/game.ts l.1201 to l.1209). A man pays in three places: his ante, his match of the keys, and his bet, call or raise (READ: l.451, l.460, l.618). A check and a fold pay nothing.
- One top up a payment: the most a man pays at once is 6 stacks against 20 made (sum on config/showcase.json l.546 to l.549, l.569, l.604).
- So the action after a top up is one of five, each ordered as a must: ante, match the keys, push a bet, call, raise (READ: src/scenes/sal/puppet/respond.ts l.42, l.55, l.66, l.101). No other kind by the engine's rule.
- Each is drawn by a push clip (READ: played.ts of Vince l.16 to l.20 and of Donnie l.14 to l.18), and all 18 push clips have a touch step (READ: src/scenes/men/pushsteps.ts l.11 to l.28). After a top up the hand goes to the clip's own wrist of its first touch step, the pads 1 mm over the table's top (READ: reach.ts l.799 to l.809).

| After the top up | Clip | Does the hand go to his piles | Where the stacks would be let go |
|---|---|---|---|
| Vince, ante | push-a-bet.3 | MEASURED: 20.1 mm from the first pile on count 40 | count 40 |
| Vince, call | call.3 | MEASURED: 21.2 mm on count 40, 20.1 mm on count 44 | count 40 or 44 |
| Vince, ante or bet | push-a-bet.1, .2 | NOT READ; touch step 3 by file | NOT READ |
| Vince, call | call.1, .2 | NOT READ; touch step 3 by file | NOT READ |
| Vince, raise | raise.1, .2, .3 | NOT READ; touch steps 3, 3, 9 by file | NOT READ; raise.3 is 6 steps later |
| Vince, match the keys | push-a-bet, one variant | NOT READ on any night | NOT READ |
| Donnie, all five | his nine clips | NOT READ; his hand comes from under the table's top, over the edge (READ: reach.ts l.100 to l.104) | NOT READ; his top up is found, not mended |

- Where the hand does not go to his piles (no kind by the engine's rule; a clip with no row, or another order between the two in his queue, which is NOT READ past system.ts l.725 to l.745): the namer names nothing, the table's own cut stands, and the stacks go alone from his hand on the top up's last count. On the 1987 night that is 301.1 to 305.8 mm from the first pile and 372.8 to 377.9 mm from the second (MEASURED): a slide of 13 and 16 ticks by the table's form (sum). The toss of today, but out of the hand.
- A push squeezed into the run may be drawn as another variant (READ: actions.ts l.84 to l.92). Which clips are drawn after a top up beyond the two measured: NOT READ.

## (d) The second pile from 85.1 mm on count 40
- The stacks are dealt to the lower of his two piles one by one, so about half of the 20 are the second pile's (READ: money.ts l.55 to l.61).
- A thing let go goes on slowing, in ceil(2 x way / 50) ticks, its first step its longest (READ: handsteps.ts l.244, l.253 to l.257).
- From 85.1 mm (MEASURED gap, pads' middle to the pile's spot): 4 ticks, steps of 37.2, 26.6, 16.0 and 5.3 mm, at rest on count 44 (sum). If the let go is the namer's and later than the giver's, the late road shortens it to 3 ticks with a first step of 47.3 mm (READ: onmove.ts l.94 to l.97, handsteps.ts l.263 to l.267; sum).
- Both are under the 50 mm first step (l.97) and the 60 mm most (l.93). By the form no first step is over 50 mm for any way.
- The first pile's from 20.1 mm: one tick.
- So the second pile's stacks are not laid, they slide 85 mm from a hand at the first pile. Waiting for the hand's nearest to the second pile gains little: 65.5 mm on count 52 after the first top up, 66.7 mm on count 60 after the second (MEASURED), and by then the hand is on its way to the pot.
- A stack's own way hangs on where it sits in the hand and how high its pile stands: NOT READ.

## (e) The tests of record that would move, by name (by file; none run)
1. tests/men.reach.test.ts, the row "Sal's B720 set (hand.whole, seeds 2, 5, 9), and the giver asked twice answers the same" (l.199, both tiers): its l.218 expects the men's giver to answer null for a top up. RED by its own line (READ, the same on 47016648).
2. tests/men.reach.test.ts, "three whole nights of the page": its printed line of moves with no steps (l.101) loses the top ups. No expect stands on that line (READ); whether a kept print pins it: NOT READ.
3. Not moved by file: tests/men.moneyhand.test.ts and tests/men.reach-aftertopup.test.ts read pushes only, and no step of his body changes (READ). tests/men.pacestep.test.ts, tests/men.test.ts and the night's ticks: way A moves no tick of the engine or the puppet (READ of the design; not run).
4. If the table's make changes (b 1, b 2), the table's and Sal's rows that read a top up or every drawn move may move: tests/table.dynamics.test.ts (l.476), tests/table.handsteps.test.ts, tests/table.twonights.test.ts, tests/table.touchtick.test.ts, tests/table.touchlate.test.ts, tests/scene.sal.handsteps.test.ts (l.109, l.186), tests/scene.sal.money-top-landing.test.ts, tests/scene.sal.ended-pace.test.ts. Row by row: NOT READ. They are not mine.
5. The ante's own stack after a top up is one of the made ones, stamped again as the ante's from his hand (READ: money.ts l.152 to l.156, handsteps.ts l.360). With the make moved its start moves too; how the row "Vince's and Donnie's hands are at the stacks they put in the pot" reads it: NOT READ.
6. No row of record reads the carry itself. None is written.
7. The browser files beyond tests/table.wholehand.browser and tests/scene.sal.collar.browser: UNKNOWN by name.

## Guard
No hash or count in B7399 differs from my paper. One name: B7388 (6) said the second table, B7399 (4) and (5) say the first table; my paper holds neither and I send neither anything.

## NOT DONE by name
The built top-up clip's step out of the jacket; the top up's own length in counts; Vince's seven other push clips and Donnie's nine after a top up; the match of the keys after a top up; the queue between a top up and its push; how the ante's own stack is drawn today; Donnie's hand on his top up; Sal's gap at his wallet step; the gap on a line without the rise.

Nothing named, offered, laid or joined. Nothing called MET. Next correction is C29.
