PAPER.B7826.3 (men_builder, 12:02 PM MT, Dec 14): B7826 4 (viii): A GIVER FOR A POT'S SHARE AT DONNIE'S AND VINCE'S SEATS, on paper, BY FILE on de06a74e. No start. NOT TYPED: typing a giver in src/scenes/men is not granted (B7826 3); the pot's form is the lead's to rule. A read by file calls nothing MET.

## Misses first
- G3 FELL: I forecast the pot's share is Sal's one way. By file it is the WINNER's own: src/scenes/table/index.ts 168-171 gives each winner his share by byOf(seat, "pot"), and byOf (52) is the man himself (the player's seat alone goes by the dealer).
- G4 FELL in its words: tests/men.reach.test.ts 218 holds a null for top_up and 219 for another seat; no line of it holds a null for a pot.
- G1, G2, H1, H2 STOOD. H3 STOOD as far as read.
- NOT READ by name: reach.ts 380-465 (how a track is made of a clip: I say "a track" below without having read its making); src/scenes/men/latestep.ts; the pull-in clips themselves in the two body files and their keys in pipeline/blender/<man>/actions.json (whether they carry a grab and a let go, and how many rakes); whether Donnie's and Vince's pull-in has variants (played.ts 26, 27 name one clip each, with no .1 .2 .3); every test outside the 16 that take in src/scenes/men/reach (a table's test that holds a pot's share at a man's seat going alone would be one: NOT READ).
- Reads: .1 316 lines of 420; .2 149 of 190.

## What is there today, by file
- The game: pot_pushed. The table: each winner's share goes from the middle to his piles, stamped seat = the winner, kind "pot" (index.ts 168-171).
- The stamp (src/scenes/table/handsteps.ts 383-431): a pot is a NAMED move: "the pot is pulled in by 'pull in the pot', whatever he is doing on the tick the stamp is written" (385, 391). If he is doing it, the stamp takes its variant and start; if he has not begun it within the wait, it is written with no hand (mvAlone) and no giver is asked (420-429).
- The man: src/scenes/sal/puppet/respond.ts 95: on pot_pushed a man the pot goes to does "pull in the pot", must. The puppet's own pose has two rakes, each a grab at the line and a release at his money (actions.ts 538-552).
- The clips: vince.action.pull-in-the-pot, donnie.action.pull-in-the-pot (their played.ts 27, 26).
- The men's giver: reach.ts 1082 turns back every kind outside PUSH_KINDS (58: ante, bet, call, raise); the namer the same (1129). The push's steps are typed rows for push-a-bet, call and raise clips only (src/scenes/men/pushsteps.ts 10-29). So a pot's share at these two seats has no steps and goes alone (my print: PAPER.B7818.18).
- Sal's built giver does it by his clip's own keys: the touch where "handsMeetThePile", the let go at the first "pot_pull" pose (src/scenes/sal/built/handsteps.ts 230-243).

## What it needs of the table's stamp: NOTHING MORE
- The stamp already carries the move's own action, variant and start for a pot (H2), the share's place (from), its landing (to), nth and of. No line of the table's is asked.

## The least change in src/scenes/men, in words (NOT TYPED)
1. Two rows of steps for the two pull-in clips, touch and let go for each rake, beside PUSH_STEPS (pushsteps.ts) or in a table of their own: from the builders' keys, as the push rows are (pushsteps.ts 4-8).
2. reach.ts 1081-1082: before the turn-back, a branch for kind "pot" at this seat: find the clip (1083), the rake by pairOf(nth, of, rakes) (1086), the touch and the let go on whole steps from the action's start (as 1094-1095, with no "late" of a top stack), and the hold = the clip's own drawn pad on that step, as it is drawn, with NO solve.
3. reach.ts 1129: the namer lets kind "pot" through as well, or a pull-in that cuts a sip (its steps home are drawn before the clip) touches early by the walk's steps.
4. PUSH_KINDS itself is NOT widened: tests/men.headdrawn.test.ts 457 holds LATE_PUSH_KINDS equal to it, and four tests filter the stamped things by it (tests/men.reachlook 87, 215; men.reach.helpers 239; men.moneyhand 146).

## Why the least change may not be enough (a reading)
- The push's reach SOLVES the arm to the stack (1036-1078, 1099-1107): the pad is put over the pile. A branch with no solve leaves the hand where the clip has it; the share then rides "as it sat in the hold at the touch" (table/handsteps.ts 283): if the clip's hand is a hand's width from the share at the touch, it is carried at that distance the whole way. Whether it is, is the body file's and a drawn count's: NOT READ.
- The fuller change is a solve to the share's place in the middle (the reach turned round: the touch out at the pot, the let go at his piles). It is many lines, not one branch.

## Tests of record that read these lines, and which turn red BY READING
- The 16 that take in src/scenes/men/reach: tests/men.topuprise, men.moneyhand, men.wrists60, scene.donnie.body-wholestep, men.reachjoins, men.reachlook, scene.vince.body-wholestep, men.pacejoin, men.sipcuts, men.reach, men.headdrawn, men.reach.helpers (a helper), men.pacebefore, men.followhand, men.joinread, men.reach-aftertopup. None of them names "pot" in a line.
- Red by reading under the least change (PUSH_KINDS not widened): NONE of the lines I read. tests/men.reach.test.ts 218, 219 stay as they are (top_up, another seat).
- Red by reading if PUSH_KINDS were widened instead: tests/men.headdrawn.test.ts 457, unless latestep's set follows; the four filters above would take pot shares in: whether they then turn red is NOT READ.
- pushsteps.ts 8: "tests/men.reach.test.ts holds every push clip of both files to a row here": whether it also holds that every ROW is a push clip (a pull-in row laid in PUSH_STEPS would then be red) is NOT READ; a table of its own avoids the question.
- The typed sums over a whole night (PAPER.B7818.7): a giver changes where a thing is DRAWN on its way, not the world's game or talk; by reading none moves. The landing's sound stays NOT READ by name.

FOUND, NOT MENDED, as worded. Nothing typed.
