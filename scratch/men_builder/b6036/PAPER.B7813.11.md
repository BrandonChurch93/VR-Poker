PAPER.B7813.11 (men_builder, 11:15 AM MT, Dec 14): F1 of PAPER.B7813.4, a payment on the count of the man's top up. On paper, BY FILE on de06a74e, NOT TYPED, no start. FOUND, NOT MENDED; whose it is NOT RULED; I name no owner. A read by file calls nothing MET.

GUARD: nothing in B7813 differs from my papers.

## Misses first
- W5 FELL: three tests of record name a payment on a top up's count (below). I forecast none.
- Reads beyond FORECAST.B7813.10: src/scenes/table/handsteps.ts 435-448; src/scenes/sal/puppet/system.ts 692-762 (71 lines against "at most 70"); src/game/game.ts 1194-1210 (pointed at by the rg) and one rg for topUp's callers there; src/scenes/sal/built/handsteps.ts 154-172 and 274-282 and src/scenes/men/reach.ts 1081-1096 and its PUSH_KINDS lines (the givers, not named in the forecast). Said here.

## How it comes about (BY FILE; the print beside)
1. src/game/game.ts 1202-1209: pay(): a man who cannot cover a payment tops up first; man_tops_up is sent, then the payment, on ONE tick. W1 STOOD. The print: Donnie's call of 4 and his top up both first 38868; Sal's ante and top up 63132; Vince's ante and top up 68312.
2. src/scenes/sal/puppet/respond.ts 41 and 55: both are asked as must ("ante" or the move; "top up"). src/scenes/sal/puppet/system.ts 734-752: "Two of them on one step (he tops up, then he calls) are done one after the other": the top up starts, the payment waits in his queue. W2 STOOD.
3. src/scenes/table/index.ts 104-108 and 121-122: the table starts both ways on that tick: the payment's stacks (kind ante or call) and the top up's stacks (kind top_up).
4. src/scenes/table/handsteps.ts 432-436: the stamp takes the action he is doing when it began on first - 1 or later: here "top up". So the payment's stacks are written mvAction "top up". 416 and 438: written once; when he begins the payment itself only mvCut is set. W3 STOOD.
5. The givers: Vince's and Donnie's (src/scenes/men/reach.ts 1082-1085) find no track for "top up" and give none; Sal's (src/scenes/sal/built/handsteps.ts 277-278) gives the top up's steps to kind top_up only. W4 STOOD by the print (no steps on all 6 such stacks); Sal's branch for kind ante NOT READ.
6. What is then drawn (a SUM from the print, not seen): the payment's stacks go as the world has them, leaving on first (Vince's ante: T0 68312, 14 fly, 17 slide, down by 68343), while his hand does the top up; his own ante or call begins after the top up, with its stack gone before him.

How often (MEASURED, the print, seed 1987 to tick 68,460): 3 of 3 top ups; 6 stacks of 3 payments.

## Tests of record that name it (BY FILE, their titles and comments only)
- tests/men.topuprise.test.ts 239, 243, 265: "film, seed 3, his top up before his ante (ticks 28,624 to 28,647)", "seed 1987, his top up before his ante (ticks 68,312 to 68,335)", "his top up before his call (ticks 93,680 to 93,703)": the pads over the rail and the felt during the top up. They hold the top up, not the payment's stacks.
- tests/scene.sal.ended-pace.test.ts 5 and 145: "the game asks a top up and a call (an ante) on one step, the puppet runs them", seed 1987, ticks 63,156 and 81,780: the puppet's starts.
- tests/men.reach-aftertopup.test.ts 22-23: the reach of a call that begins from his top up's steps.
- tests/scene.sal.handsteps.test.ts 186-188: Sal's ante, bet, call, raise, fold, top_up have 0 noSteps on hand.whole seeds 2, 5, 9; seed 1987 is not among them.
- None by its title holds that the payment's stacks carry the payment's steps. 14 test files name a top up; the other 10 NOT READ.

## The least change, on paper, NOT TYPED, not chosen
ONE file, src/scenes/table/handsteps.ts, 3 lines before 433: if the stamp's kind is ante, bet, call or raise and the action he is doing is "top up", the stamp waits (continue) for his next action, up to a bound of its own. W6 STOOD (3 lines against 6).
- The stack then lies where it lay until he begins the payment (waitingForHisAction, 443-446) and takes the payment's steps from its own start.
- The bound must be longer than waitTicks: the top up ran 24 counts in tests/men.topuprise.test.ts's titles. Its number NOT READ and not chosen.
- By reading titles, none of the four tests above turns red; that is a title's read, not the rows'. Only a start can say (not granted, not asked).
- The other side: the men's step cannot pay before it tops up (game.ts 1202). No way found there.
