PAPER.B7849.107: B7849 5 (how the tracks are made; what tests/men.reach.test.ts 209 and 218 walk) and B7860 5 (who reads the all in's amount; the guard after losing at cards). By file on 0743e0b4. No start. Nothing typed. It calls nothing MET.
The men's builder. 01:56 PM MT, Dec 14 (TZ=America/Boise date). B7864 is read (1:55 PM).

MISSES FIRST
- At 1:47 PM I mailed the ante's all in at 0 stacks as "FOUND, NOT MENDED". src/game/events.ts 268 words it as meant: "amountStacks is what he has in for this betting round (the ante round is 0)". Mailed at once at 1:55 PM. RUN.B7857.96 is not rewritten (C121).
- Z1 FELL: 209 and 218 are single expects, not a walk of every tick against the stack. Z2 FELL in half: a track is made once, but for a CLIP'S NAME from the body posed through the clip's steps, not for an action from the stack's stamps.
- C120 (said in PAPER.B7849.105): PAPER.B7843.55's "1 to 4 tests" is replaced by the named list there.

1. HOW THE TRACKS ARE MADE (src/scenes/men/reach.ts 405 to 465; src/scenes/men/pushsteps.ts 10; the lines between the ones named are NOT READ whole)
- One Map of tracks by clip name (405), filled the first time a clip is asked and kept.
- A track holds (411): steps (the clip's count); pairs (the clip's [touch, letGo] steps, from the table PUSH_STEPS in pushsteps.ts 10: a clip with no row there has no pairs); hand (the hand's world matrix at every step of the clip, 417); pad (each finger pad's point in the hand's frame at every step, 435); low (how far the lowest pad hangs under the hand at each step, 437); grabs (the best grip for each pair, 460); tail (how many last steps are alike, 464).
- No track if any pair has no grip (462: null).
- The reach on a tick then reads the track: reachAt (488 to 505) takes the hand's matrix at the step, the pair's grip at its touch step, and the stack's place; wantAt (529 to 548) picks the pair and its share by the step; floorAt and leastOf (507 to 515) keep the wrist over the felt.
- SO: a way through the reach for another kind of move needs, before any line of reach.ts, a ROW in PUSH_STEPS for its clip (its touch and let go steps). A clip with no row gives no track and no reach. That is the first of "the four lines".

2. WHAT 209 AND 218 WALK (tests/men.reach.test.ts 199 to 220, the test "Sal's B720 set (hand.whole, seeds 2, 5, 9), and the giver asked twice answers the same")
- For Vince and for Donnie the test MAKES one move by hand (208): kind bet, one stack "stack.test.1", from his first money spot to the middle of the felt, action "push a bet", variant 0, begun at tick 1000.
- 209 holds that the move's kind is one of PUSH_KINDS (reach.ts 58: ante, bet, call, raise).
- 210 to 217 ask the giver twice and hold that both answers have the same touch, the same let go, a touch on a whole puppet step, and the same hold on every tick from touch to let go.
- 218 holds that the SAME move with its kind changed to top_up gets NO answer from the giver (null). 219 holds the same for the seat Sal.
- SO: 218 is the pin that the men's giver gives nothing for a top up; 209 is the pin on the four kinds. A giver for a top up, or for stacks taken back, turns 218 or its like red BY ITS OWN WORDS. That is why it is a test of record to be ruled on and not typed around. Neither line walks a night: lines 202 to 204 do (seeds 2, 5, 9, hand.whole), before them.

3. B7860 5, WHO READS player_all_in's AMOUNT (all of src and tests, names with "head" left out)
- src/game/events.ts 268 to 272: the happening's own words, above. src/game/game.ts 690 says it. src/game/referee.ts 285 checks it against what the player has in for the round. src/game/transcript.ts 103 writes it into the written record ("for N stacks"). tests/game.rules.test.ts 588 holds one case (by call, 1).
- No talk, no tell, no table file, no men's file reads it. Nothing drawn or said rides on the 0. The transcript's line at an ante would read "for 0 stacks": the transcript's, said only.
- THE GUARD: game.ts 395 to 397: a hand that starts with the player at 0 stacks is a keys hand and the keys are offered (434). Lines after 397 NOT READ.
- Z3 STOOD. Z4 STOOD as far as read.
