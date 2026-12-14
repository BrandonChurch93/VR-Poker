PAPER.B7818.10 (men_builder, 11:42 AM MT, Dec 14): B7822 (ii-b), whether the game's rules can give a man's push of five. BY FILE on de06a74e, by reading only; one sum on my own print. No start. NOT TYPED. A read by file calls nothing MET.

## Misses first
- F2b FELL: the ladder is not 1, 2, 4, 6 with a bet of 2. A bet is 1 stack before the draw and 2 after (config/showcase.json 547, 548).
- F7b FELL: the pushes of 3 need no player; a 3 is a raise over a raise before the draw (SUM on my print: "raise of 3" twice, seed 1987).
- My first rg spent its 90 lines on src/game/referee.ts, a file I had not forecast by name; widened in FORECAST.B7818.9 before the rest.
- F1b STOOD. F3b FELL in its words (a man is never short: src/game/referee.ts 240 "a man is never all in"). F4b STOOD in half. F5b and F6b STOOD, but F6b (1) FELL: game.keysMatchStacks IS 5.
- NOT READ by name: the case label above src/scenes/table/index.ts 113; who acts first in a betting round; how the made-up player of a test night is told to lay his keys down; src/game/men.ts; whether a top up of 20 is drawn as one push.
- Reads: about 300 lines over FORECAST.B7818.8 and .9 (260 and 170 forecast).

## Where a push's count of stacks is made
- In the game, not at the table. src/game/game.ts 596-620: bet: stacks = round.bet (602); call: stacks = toCall (606), toCall = round.level less what he has in this round (590); raise: stacks = toCall + round.bet (610). Then this.pay(seat, stacks) (618).
- The round's bet: game.ts 500, before_draw gives betStacksBeforeDraw, else betStacksAfterDraw. A raise is open while round.raises is under maxRaisesPerRound (591).
- The ante: game.ts 451-454, anteStacks. The keys: game.ts 458-463, manMatchesKeys pays keysMatchStacks and says keys_matched with that count.
- The numbers, config/showcase.json 542-569: stackValue 10; anteStacks 1; betStacksBeforeDraw 1; betStacksAfterDraw 2; maxRaisesPerRound 2; keysMatchStacks 5.
- The table draws what the game says: src/scenes/table/index.ts 108 pushToPot(things, e.seat, e.stacks less what lies there, ...) for an ante or a move; 113 pushToPot(things, e.man, e.stacks, tick, clock, { seat: e.man, kind: "call" }).

## For which sums it gives five
1. THE KEYS: YES, always five. When the player lays his keys in, each man who matches pays game.keysMatchStacks = 5 in one payment (game.ts 460, 463; referee.ts 177 holds it to that number). By line 113's words (e.man, e.stacks) the table pushes those 5 for the man and stamps them as a call; the case label NOT READ.
2. THE MEN'S OWN BETTING: NO, never. Before the draw (bet 1, two raises): a payment is 1, 2 or 3. After the draw (bet 2, two raises): every man's count in the round is even, so a payment is 2, 4 or 6. No sum of these is 5.
3. THE PLAYER ALL IN SHORT: on paper, in one corner. When the player goes all in, round.level becomes what he has in for the round (game.ts 689-693) and what a man has over it goes back to him (694-702). After the draw the player's count can be 5 (a call of 4 and his last 1). A man who then has nothing in the round would call 5. That needs two men to bet and raise before the player and a third man still to act after him; whether a round's order can stand so: NOT READ.

## SUM, my own print (seed 1987, 68,460 counts, 108 PU lines)
- ante of 1: 39. bet of 1: 9; of 2: 10. call of 1: 15; of 2: 16; of 4: 3; of 6: 1. raise of 2: 5; of 3: 2; of 4: 3; of 6: 2. top_up of 20: 3.
- Every count is one of 1, 2, 3, 4, 6, as (2) says. No keys line in the print (0 lines with the word keys): my night's player lays no keys.
- CORRECTION C100 to PAPER.B7818.3 and my mail of 11:37 AM: "332 pushes" counted the top ups among them where the tag was top_up; in seed 1987's 68,460 counts 105 are payments into the middle and 3 are top ups of 20. The split of the 332 over 1, 2, 3, 4, 6 stands; the top ups were not in it (a top up is "of 20").

## What this means for the five
- A man's push of five is the keys hand and (perhaps) the one corner in (3). 332 pushes over four seeds could not meet it: a night with no keys cannot.
- To meet it: a night whose player lays his keys down (or the corner in (3)). How a test tells the player to do that: NOT READ; no start is granted and none is asked.
- FOUND, NOT MENDED, on paper: under F1 nothing changes here; under the look and the ride nothing either. This is only where the five is.
