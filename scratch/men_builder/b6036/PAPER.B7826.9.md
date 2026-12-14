PAPER.B7826.9 (men_builder, 12:07 PM MT, Dec 14): B7826 4 (x): A GIVER FOR TOP_UP AT DONNIE'S AND VINCE'S SEATS, with what tests/men.reach.test.ts 218 holds and the commit, date and words that wrote it; on paper, BY FILE on de06a74e (the rise trial, scratch, CLOSED: reach.ts's line numbers here are its own, not main's). No start. NOT TYPED. Brandon's answer on the hands at a top up is not waited on by me. A read by file calls nothing MET.

## Misses first
- X1 FELL in its second half: I forecast a giver for top_up turns line 218 red by reading. By its letter 218 need NOT turn red (below): it asks a move whose action is "push a bet" with the kind changed to top_up.
- X4: tests/men.topuprise.test.ts and tests/men.reach-aftertopup.test.ts name top_up in no line (0 of 0); what they hold of the BODY in a top-up clip is NOT READ.
- NOT READ by name: holdPointOf (where the table reckons a man's hand; src/scenes/table); the two top-up clips in the body files and their keys (whether there is a pocket-out step and a set-down step, and whether one hand or two); the length of "top up" in counts; tests/table.dynamics.test.ts's lines that name top_up; Donnie's parts.ts.
- X1's first half, X2 and X3 STOOD. Reads: about 170 lines of 380.

## Line 218: what it holds, and who wrote it
- tests/men.reach.test.ts 199-220 (the test "Sal's B720 set (hand.whole, seeds 2, 5, 9), and the giver asked twice answers the same", on both tiers): a move is made by hand at 208: seat the man, kind "bet", one stack on his first pile's spot, action "push a bet", variant 0. 210-217 hold the giver answers the same twice. Then 218: the SAME move with kind "top_up" answers null; 219: the same move with seat "Sal" answers null.
- So 218 holds, by its letter: a move of kind top_up WHOSE ACTION IS "push a bet" finds no giver at Donnie's and at Vince's seat. It does not ask a move whose action is "top up".
- The commit: 920940b7bae74651b0d26ff3ac72b59cdd5d9cac, Dec 5, 2026, 9:21 AM MT (git blame 214-219: all six lines; it is also the commit that first added the file). Title: "Vince and Donnie: the right hand reaches the stacks it puts in the pot, and gives the table its steps (B795 (1))". Its words on this: "The giver (registerHandSteps) answers the same places from the move alone: the foot of the pad over the stack's pile on whole puppet steps from the touch to the let go." and, last line: "Not in it: stacks moved while his action is 'top up' (B607 (3), B843 (3)); the wrist's own step in a tick (B843 (2))."
- Reading: 218 was written as the edge of that commit's giver ("not in it"), not as a ruling that a top up must never have a hand.

## What is there today, by file
- The game: man_tops_up. The man: "top up", must (src/scenes/sal/puppet/respond.ts 55); the puppet's own shape: a grab at his jacket, a release at his money, a release at the line (actions.ts 384-394). Clips: vince.action.top-up-his-money, donnie.action.top-up-his-money (played.ts 21, 20).
- The table: src/scenes/table/index.ts 122 -> money.ts 116-130 bringStacks: every new stack is MADE at the table's own hold point for the seat (118, 124: holdPointOf, in the air), each on a way to its pile's spot, the n-th beginning 1 + 4n ticks on (125), stamped seat, kind top_up, nth, of. It is hidden while it stands (onmove.ts 157, 184; handsteps.ts 358-360).
- The men's side: reach.ts 812-816 knows the top-up clips' names (for the push that follows one, 799-811; and on de06a74e for Vince's rise, 949-958); "His top-up clip has no track" (950-951). The giver turns top_up back by kind (1082).
- So today each stack comes out of the air at the table's hold point and goes alone to its pile, one every 4 ticks (my print: 16 at Donnie's, 19 at Vince's, none with steps).
- Sal's built giver does it by his clip's keys: hidden until "wallet_out", rides to "chips_grab" over his pile, squeezed (src/scenes/sal/built/handsteps.ts 276-284).

## What it needs of the table's stamp: NOTHING MORE to begin
- The stamp takes the action he begins ("top up"), its variant and start; from is the table's hold point; to the pile's spot; nth, of.
- One thing the table holds that a giver cannot change: the stacks begin 4 ticks apart (the 19th 73 ticks after the first). A giver's touch is never before a thing's own first tick (HandMove.first, handsteps.ts 37-38), so late stacks of a long top up touch after the hand has set down: they come out at the hand at rest. Whether that is wanted is the pot's and the top up's FORM: the lead's and Brandon's.

## The least change in src/scenes/men, in words (NOT TYPED)
1. Rows of steps for the two top-up clips (out of the pocket = the touch; over his piles = the let go), in a table of their own.
2. reach.ts 1081-1082: a branch for kind top_up WHERE THE STAMPED ACTION'S CLIP IS A TOP-UP CLIP (topUps.has(name), 812-816): touch and let go on whole steps, the hold = the clip's own drawn pad on that step, no solve.
3. The stack then shows from the touch on, riding as it sat: the table's hold point less the drawn pad at the touch is kept as a gap for the ride. How large: NOT READ (holdPointOf and the clip).
4. With Vince's rise (de06a74e, scratch, not laid) the drawn pad is the risen one; on main there is no rise. The two are not joined by this paper.

## Tests of record, by reading
- tests/men.reach.test.ts 218: STAYS as it is under the least change as worded (its move's action is "push a bet": no top-up clip, the branch answers null). It turns RED only if top_up were let into PUSH_KINDS or the branch took any clip. 219 unmoved.
- tests/men.headdrawn.test.ts 457 and the four filters by PUSH_KINDS: unmoved (the set is not widened).
- tests/scene.sal.handsteps.test.ts names top_up for Sal: not the men's giver, unmoved.
- tests/table.dynamics.test.ts names top_up: its lines NOT READ.
- The typed sums over a night: a giver changes where a thing is drawn; by reading none moves.

FOUND, NOT MENDED, as worded. Nothing typed.
