# PAPER.B7371.1: how the money travels on a top up, by file (men's builder)

Clock 7:40 PM Mountain Time, Dec 12 (by script). Root 1726 MB free, memory 6932 MB available (by script). Zero starts. Files read on the checkout de06a74e; no line changed; git status 0 lines.

## Misses first
1. C26, a correction to RUN.B7360.2: "2 on 68,316 and 68,320, 3 on 68,324" was a count of what is seen apart inside the box. By file a top up makes 20 stacks at one point on its first tick; those not yet gone lie in one another there. What reads as one stack at his chest is up to 20.
2. (a) asks how far each stack is from his right hand's hold on each step. In mm that is NOT READ: no print of mine holds his right hand's place on the top up's steps, and reading it is a start. I give the stack's way by form and its distance from the table's own point and from his left hand.
3. (c) is answered by seat for seed 1987 only, from an older paper of mine made on an older tree.
4. One sum by script on numbers typed from this read (no repo file, no repo process), not forecast.

## (a) How the stacks travel (STATED by file; sums mine)
- The game says man_tops_up with game.menTopUp 200 dollars (config/showcase.json l.604); game.stackValue is 10 (l.542): 20 stacks a top up (numbers.ts l.94; index.ts l.122).
- bringStacks (money.ts l.116 to l.130) makes all 20 on that tick at holdPointOf(seat) (cards.ts l.546): 0.36 m before his seat's middle and 0.20 m over the felt (layout.ts l.399, "Stand-in numbers until the men's units give their hands"). For Vince [-0.499, 0.94, 0].
- Stack n waits there 1 + 4n ticks (l.125), then goes by the world's own way (cards.ts l.100 to l.170): 13 ticks in the air on an arc, then a slide of 17 ticks, to the lower of his two piles.
- To the pile at [-0.395, 0.026]: 107 mm across, arc 33 mm, 4.9 mm a tick across in the air. To the pile at [-0.35, 0.088]: 173 mm across, arc 41 mm, 8.0 mm a tick. Down about 200 mm less the pile's height. Which pile comes first: NOT READ.
- The last stack leaves 77 ticks after the first tick and rests at 107. His top up is 24 ticks (MEASURED, my row: 68,312 to 68,335), 6 steps of 4. One stack leaves on each step of his. By the end of his top up 6 have left; 14 leave after it, while he does his next action.
- No hand has them: the men's giver answers pushes only (src/scenes/men/reach.ts l.1081 to l.1082, PUSH_KINDS l.58: ante, bet, call, raise). A top_up move gets no steps, so the stack is drawn where the world has it (onmove.ts l.160 to l.165). It is hid only until his action is written (l.162).
- If his action is written late, the 20 stand hid and then go alone, together, straight to the piles (handsteps.ts l.456). The six stills fit the first way, by eye, not this one.
- Distance, by sum: a stack that waits is 0 mm from the table's point and 180 mm from his left hand (hand_L at [-0.579, 0.860, -0.140], my FORECAST.B7350.1). From his right hand: NOT READ. Stack 0 on his steps 1, 2, 3: 15, 34, 54 mm across from the table's point (first pile) or 24, 56, 88 mm (second); landed on step 4.

## (b) The ONE change I would make
The giver answers Vince's top_up as Sal's does: hid until a touch step, rides his right hand, let go over his piles.
- Mine: src/scenes/men/reach.ts, the guard at l.1081 to l.1082 and one new branch beside it, about 15 to 25 lines, for Vince alone as RISES is. The touch and let go are steps of the top up's clip; the hold is his right hand's pad on that step.
- What that alone does NOT do: the stack rides "as it sat in the hold at the touch" (handsteps.ts l.293, inHold): its gap to the hand at the touch is kept for the whole ride. The stack is made at the table's point, not at his hand, so it would ride beside the hand at that gap. Closing the gap in my own file would be a jump of the gap in one tick.
- So the money is IN the hand only with one line of the table's too: money.ts l.118, the point the stacks are made at, given by the men's unit for a top up. That file is not mine. It stays paper and comes to you.
- Forecast as numbers. Now: gap to his right hand NOT READ in mm; by eye on the seat stills a hand's length or more (a guess, no number to rule by). After, reach.ts alone: not drawn before the touch, then a constant gap equal to that same unread number. After, with the table's line: 0 mm from the touch to the let go, by form.
- I cannot give the mm honestly without one read first. That read changes no line: his right hand's pad on each of the 6 steps of 68,312 to 68,335, seed 1987, rough, against the table's point and the two piles. Forecast 40 to 80 s, bound 100 s, nothing written on root. It is named, not asked.
- The first start after a change: a scratch row of the same read, 40 to 80 s.
- What it could break: (1) the 60 mm a tick rule at the touch and the let go; (2) 20 stacks leave one hand on one tick and land together, where now they land 4 ticks apart: the look and the landing's sound change; (3) any row that counts moves with no steps (handsteps.ts l.230 to l.236 counts "Vince top_up"): names NOT READ, no search made; (4) the push after his top up (the late steps' table, Vince's two red rows of tests/men.pacestep.test.ts); (5) drawn pins and stills of any night past a top up of his; the world's own places do not change, the giver only draws; (6) the clip's 6 steps of 7: his hand never reaches his pocket, so the money would come to a hand that never went for it; (7) Donnie, if the guard were not for Vince alone.

## (c) Top ups on a night, by seat
- Seed 1987, the whole night to its end 122,309: five. Donnie 1 (38,868), Sal 2 (63,132 and 81,753), Vince 2 (68,312 and 93,679). STATED by my paper of B6831, from prints of an older tree. On de06a74e Vince's two are MEASURED by my row (68,312 and 93,680).
- Seed 3: Vince once by tick 28,663 (MEASURED, the row's stop, not the night's end). The night's count: NOT READ.
- Seed 2: Donnie's first near 47,296 on an older print. The night's count: NOT READ.

## (d) Sal's and Donnie's
- Donnie's goes as Vince's: the same giver (reach.ts l.1082), the same stand-in clip kind (donnie/parts.ts l.14), 20 stacks from the table's point [0.497, 0.94, 0], 4 ticks apart, in no hand. Not seen in a still: NOT READ by eye.
- Sal's does not: his giver answers top_up (sal/built/handsteps.ts l.276 to l.284). The stacks are hid until his step wallet_out (16), ride his right hand to chips_grab (24), squeezed into 52 ticks, and go on to his piles. They are made at the table's point all the same, so they ride at the gap they had at the touch: NOT READ in mm, not seen in a still.

## Guard
No hash, count or name in B7371 differs from my paper.

## NOT DONE by name
His right hand's place on the top up's steps; the gap in mm, now and after; which pile comes first; top ups by seat on seeds 2 and 3; Sal's and Donnie's top ups by eye; film; A4 to A8; any body file; any line under src.

Nothing named, offered, laid or joined. Nothing called MET. Next correction is C27.
