PAPER.B7826.7 (men_builder, 12:05 PM MT, Dec 14): B7826 4 (ix): A GIVER FOR TAKE_BACK (SLID BACK AND RETURNED) AT DONNIE'S AND VINCE'S SEATS, on paper, BY FILE on de06a74e. No start. NOT TYPED. A read by file calls nothing MET.

## Misses first
- A read outside the forecast: one rg for the word "applyMove(" in src/game/game.ts (6 lines); FORECAST.B7826.6 named the word slidBack only. Nothing written.
- T4 FELL in its first half: neither man's played list has a row for "take stacks back" (below). T3's choice between two ways falls away with S1: a slid back never happens at a man's seat.
- T5 UNKNOWN: my print holds no line of kind take_back or pot (its PS lines are pushes and top ups), so whether a return happened in seed 1987 is NOT READ.
- S2 half read: an action with no row is played as kind "NONE", name null (src/scenes/vince/built/played.ts 75-76); what the body is then drawn as (his idle or his home pose) is NOT READ.
- NOT READ by name: the body files' own lists of clips (whether a take-stacks-back clip lies in either file unnamed by PART_OF); src/scenes/donnie/parts.ts; what tests/men.test.ts and tests/scene.vince.body.test.ts hold for an action of a man's with no part; tests/table.handsteps.test.ts and tests/scene.men.holds.test.ts gave no line for the two words.
- T1, T2, P1, S1 STOOD. Reads: .4 about 150 lines of 330; .5 133 of 150; .6 about 75 of 110.

## SLID BACK: never at a man's seat, by the rules
- src/game/game.ts 587: applyMove(name, move, why, slidBack = 0). A man's move is made at 583 with no fourth word: 0. The only calls with one are the player's: 1080 (bet), 1084 (raise), 1085 (call): what he pushed past the line beyond what his move takes.
- So src/scenes/table/index.ts 109 fires only at the player's seat, and there the hand is the dealer's (52): Sal's "slide stacks back" (respond.ts 71; actions.ts 307-316). It is Sal's giver's, not the men's: tests/scene.sal.handsteps.test.ts 93 names it.
- For Donnie and Vince: NOTHING to give. No change.

## RETURNED: one place makes it
- src/game/game.ts 679-703: the player is all in: "what a man put in beyond the player's amount in this round goes back to him": stacks_returned for each man who is over.
- The table: index.ts 115-116: the stacks go from the pot to his piles, stamped with his own seat and kind take_back.
- The stamp: take_back is no NAMED move (table/handsteps.ts 389-392), so it takes the action he begins within the wait. By src/scenes/sal/puppet/respond.ts 71 that is "take stacks back", must: one grab at the line, one release at his money (actions.ts 395-404).
- The built men: PART_OF of Vince (src/scenes/vince/built/played.ts 14-40) and of Donnie (src/scenes/donnie/built/played.ts 14-40) have NO row for "take stacks back"; Vince's parts.ts 8-30 none. So he is played as "NONE" while his stacks come back alone. tests/men.test.ts 47-48: the action left the list of actions with no part of their own on Dec 5, because Sal's built performances name it; the two men's do not.

## What it needs of the table's stamp: NOTHING MORE (the action is written by what he begins).

## The least change, in words (NOT TYPED; three folders)
1. A clip to play: none is named. The nearest in each body file is ONE RAKE of his pull-in-the-pot (line to money, the puppet's own shape for both). So: a row "take stacks back" -> "<man>.action.pull-in-the-pot" in the two played.ts and the two parts.ts (src/scenes/vince, src/scenes/donnie: by B6419 changed only by the builder you name). Or a clip of its own: a body file's and pipeline's.
2. In src/scenes/men/reach.ts: the pot's branch of PAPER.B7826.3 taken for kind take_back as well, on the first rake's rows.
3. Without 1 there is no hand to give: a giver alone changes nothing, for he has no clip (reach.ts 1083-1085 answers null where no track is found).

## Tests of record, by reading
- Red by a row in played.ts WITHOUT the same in parts.ts: tests/scene.vince.body.test.ts (played.ts 13: PART_OF "matching src/scenes/vince/parts.ts (verified by tests/scene.vince.body.test.ts)"); Donnie's like test is NOT READ by name.
- tests/scene.vince.body.test.ts 156 holds a list of nine actions with a part; whether a tenth turns it red is NOT READ.
- tests/men.reach.test.ts 218, 219: unmoved. The 16 that take in src/scenes/men/reach: none names take_back.
- The typed sums over a night: a row in PART_OF changes what is DRAWN, not the game or the talk; by reading none moves. A test that counts drawn steps of a night at a player all in is NOT READ.

## An addition to PAPER.B7818.29 (the lean back), from the same lines
- Vince's business list is shoot his cuffs 3, smooth his jacket 2, sip 2, lean back 1. By played.ts 34-35 the first two are played by his idle clip. So of 8 picks, 5 draw as his idle; the picks that show are sip 2 and lean back 1. "1 in 8" stands as the pick's chance; of the business that SHOWS, the lean back is 1 in 3.

FOUND, NOT MENDED, as worded. I add one line to that list, worded: "On stacks_returned Donnie and Vince have no part to play ('take stacks back' has no row in their played lists); their stacks come back alone." Whose mend: NOT RULED.
