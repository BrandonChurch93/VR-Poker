# PAPER.B7420.1: the reads by file of B7420 (2) and the proposal of (3) (men's builder)

Clock 9:57 PM Mountain Time, Dec 12 (by script). Root 1726 MB free, memory 6939 MB available (by script). By file, zero starts, no script: the one allowed on the kept print was not needed and not run. Checkout de06a74e, git status 0 lines. Proposed and not made. Nothing named, offered or laid; nothing called MET.

## Misses and corrections first
1. C32, against RUN.B7409.2 (not rewritten): six of Donnie's stacks have left the table's point by count 39, not five.
2. C33, against RUN.B7409.2 (3)(i): I wrote that by the pace no later must of his falls inside the 24 counts. That holds for the pot pushed and not for stacks returned: see (ii). A must can be ordered of him inside the 24 counts by the player's hand.
3. C34, against RUN.B7409.2 item 9 and its line "39 pile stacks of Vince's": by file 20 of the 39 are not his. They are stacks first made for him that lie in another seat's piles: see (iv). His own are 19.
4. Reads made by sed and by word search of the tree's files, with no forecast, as the grant by file has it: pushsteps.ts; moneydrop.ts; sound/system.ts; livesound.played.test.ts; PLAYED.md by word; night.ts l.176 to l.232, l.255 to l.300, l.322 to l.376; game.ts l.640 to l.645, l.684 to l.704, l.1108 to l.1116, l.1168 to l.1178; money.ts l.108 to l.156, l.228 to l.296; the top up's line in each man's actions.json under pipeline/blender. No file changed.

## (i) The touch and the let go, by clip name, as the files have them (READ)
Counts are the step times 4, from the clip's own first tick (4 counts a step is MEASURED in both men's prints, not read by file). After a top up drawn in 24 counts add 24, and 4 more for each late step.
| Clip | Touch step | Count | Let go step | Count |
|---|---|---|---|---|
| vince.action.push-a-bet.1 | 3 | 12 | 10 | 40 |
| vince.action.push-a-bet.2 | 3 | 12 | 15 | 60 |
| vince.action.push-a-bet.3 | 3, then 15 | 12, then 60 | 9, then 20 | 36, then 80 |
| vince.action.call.1 | 3 | 12 | 10 | 40 |
| vince.action.call.2 | 3 | 12 | 15 | 60 |
| vince.action.call.3 | 4 | 16 | 12 | 48 |
| vince.action.raise.1 | 3, then 17 | 12, then 68 | 10, then 23 | 40, then 92 |
| vince.action.raise.2 | 3 | 12 | 16 | 64 |
| vince.action.raise.3 | 9 | 36 | 16 | 64 |
| donnie.action.push-a-bet.1 | 5 | 20 | 12 | 48 |
| donnie.action.push-a-bet.2 | 4 | 16 | 10 | 40 |
| donnie.action.push-a-bet.3 | 6 | 24 | 13 | 52 |
| donnie.action.call.1 | 5 | 20 | 11 | 44 |
| donnie.action.call.2 | 4 | 16 | 10 | 40 |
| donnie.action.call.3 | 6 | 24 | 12 | 48 |
| donnie.action.raise.1 | 5 | 20 | 12 | 48 |
| donnie.action.raise.2 | 5 | 20 | 11 | 44 |
| donnie.action.raise.3 | 4 | 16 | 10 | 40 |
Source: src/scenes/men/pushsteps.ts l.11 to l.28.
The top-up clips have no row there and no let go named. By the builders' own keys (pipeline/blender, READ):
- vince.action.top-up-his-money.1 (vince/actions.json l.821), 26 steps: the pocket on step 6 (count 24), held to step 9; the money (bet_grab) on step 16 (count 64), held to step 19 (count 76); home on step 25 (count 100).
- donnie.action.top-up-his-money.1 (donnie/actions.json l.287), 21 steps: the pocket on step 6 (count 24); the money (money_reach) on step 14 (count 56); home on step 20 (count 80).
- These agree with the sum of PAPER.B7404.1. Drawn on the 1987 night each top up shows steps 0 to 5 only, in 24 counts (MEASURED): the hand is not yet at the pocket when the push begins.

## (ii) Whether stacks returned and the pot pushed ride the pace (READ)
- The pot pushed rides it. It is written in the dealer's step push_pot (game.ts l.886, l.897), and that step waits 2.5 s from when it comes up (night.ts l.222, l.223, l.283).
- Stacks returned does not. It is written when the player is all in (game.ts l.684 to l.703), called from his move (l.644, l.1115), his ante (l.1047) and his spending (l.1175). With a player at the table his inputs are taken on the tick they come, on his own step (night.ts l.329, l.330) and while a man's step is waited on (l.343 to l.345).
- So "take stacks back" (respond.ts l.71) can be ordered of a man on any tick the player's hand chooses, inside the 24 counts too. Then it cuts his top up and the push that waited is dropped (system.ts l.749, l.750).
- With the made-up player of the nights I read, his input waits the plan's own seconds (night.ts l.265); how short they can be: NOT READ.

## (iii) Whether a way's end written with speed 0 sounds (READ)
- It does not sound as a landing: moneydrop.ts l.6 to l.8 says a thing that comes to rest at the end of a way is said with speed 0 and is not a landing of this kind, and l.24 passes over a row with no speed.
- src/sound/system.ts: its money sounds are of the game's events and sound on the event, not on a landing: the ante paid and a bet, call or raise give money.push (l.197 to l.202), the pot pushed gives money.rake (l.207, l.208). It holds no word of a top up.
- tests/livesound.played.test.ts: one line, l.417, a note that the count was 69 until the table played money.drop. Nothing on a way's end.

## (iv) From the kept print and no new run
- Which 20 the name adds: the print holds no line for a pile stack, only counts, so by the print NOT READ. By file (READ, money.ts l.253 to l.260 and l.279 to l.292): a stack paid to the pot loses its owner, and a stack of the pot pushed to a seat takes that seat as owner and keeps its name. So the 20 are stacks first made for Vince that now lie in another seat's piles. Whose piles: NOT READ.
- The tick his ante's stack turned: the print holds no line of the turn. It holds the stack's own clock, pathT0 68,312. By file the turn and the way's start are one call (money.ts l.253 to l.260). So 68,312 is a reckoning, not a print line.
- Why it is that stack (READ, money.ts l.149 to l.156): a payment takes his loose stacks "the highest first" (l.154). The top up's stacks wait at the table's point, 0.940 high, above every stack on the felt. So after a top up the payment is always taken from the waiting ones, and it leaves that point on the payment's own tick (delay 0, then 3 ticks a stack, l.155). This agrees with the print: stack.Vince.20 is the first of the 20 made, and of the other 19 five were on a way by count 24.

## (3) Proposal, on paper only: what way A would have to say
1. The table's (money.ts l.154, l.155): a payment taken from stacks that still wait with the man leaves his hand on the push's let go step, not on the payment's tick. Today it leaves the table's point at once.
2. The men's: for such a stack the namer names the push clip's touch and let go steps from PUSH_STEPS, as a tick of the clock with the late steps counted in.
3. The men's: it must name a tick and not a drawn step. Donnie's let go step 11 was left out of the drawing when he was 4 late.
4. The table's (money.ts l.125): the other stacks' clock, 1 tick and then 4 a stack, starts on a tick the men name and not on the top up's first tick.
5. The men's: that tick is the push's touch (count 40 for Vince, 60 for Donnie on the 1987 night). The top-up clip's own money step (16 and 14) is never drawn while the top up has 24 counts.
6. The men's, found and not mended: the top up has 24 counts because the run is squeezed to the push's own seconds (actions.ts l.82).
7. The table's: where a must takes the push's place the men name nothing and today's clock stands.
8. The sound's owner's, found and not asked: money.push sounds on the game's tick. If the stack leaves later the sound comes before the hand.
9. Limits as found: Vince's second pile about 85 mm from his pads on the touch; Donnie's pads about 40 mm from each pile.
10. Not in this proposal: any row of record. Which rows would move: NOT READ beyond their names.

## Guard
No hash, count or name in B7420 differs from my paper.

## NOT DONE by name
Whose piles hold the 20; the made-up player's shortest wait; the puppet's system.ts for (c); 4 counts a step by file; which rows of record would move.

Next correction is C35.
