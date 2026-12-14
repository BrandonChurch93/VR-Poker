PAPER.B7826.11 (men_builder, 12:09 PM MT, Dec 14): B7826 4 (xi): THE BODY OF inHold, THE STEP'S LENGTH IN reach.ts, AND SAL'S BUILT HOLD, on paper, BY FILE on de06a74e, with a SUM on my own print (rough, a test process). No start. NOT TYPED. A read by file calls nothing MET.

## Misses first
- Over a cap: I read src/scenes/sal/built/handsteps.ts 120-185 (66 lines) where FORECAST.B7826.10 said "the body of makeSteps, 60 lines at most"; 120-158 are the lines before it (the baking of his tracks). The whole read is 145 lines of 200.
- NOT READ by name: the two numbers of the config's clock (tickHz, puppetStepHz) that make the step; sampleTrack's body (whether Sal's hold is read on whole steps or between them); goTicksBy's body (263-275); the body of the men's stepOn.
- I1, I2, I3 STOOD.

## inHold (src/scenes/table/handsteps.ts 283-284)
- "const inHold = (move, steps) => sub(move.from, steps.holdAt(steps.touch))": where the thing LAY, less the hold on the touch's tick. One line; it is reckoned from the move and the steps alone, the same on every tick.
- The reader (296-300): on a ride the place is holdAt(tick) + inHold. So on the touch's tick the thing is exactly where it lay; from there it moves by what the hold moves; the gap between hold and thing never closes and never opens. It is as large as the hold stood from the thing at the touch, in all three axes (so a hold 5 mm over the stack's top keeps 5 mm; a hold beside it keeps that to the side).
- After the let go (301-308): from holdAt(letGo) + inHold to its landing, its first step the longest (253-256: eased by 1 - (1 - u)^2, or a gentler power when the let go was late).
- The table takes a giver's answer only if touch is no earlier than the thing's first tick, the let go no earlier than the touch and both holds are finite numbers (219-227); else it counts "no steps" for that seat and kind (231-235).

## The step's length in src/scenes/men/reach.ts
- 372: "const k = Math.max(1, Math.round(clock.tickHz / clock.puppetStepHz))": the clock's ticks in one puppet step, a whole number, 1 at the least. Sal's built giver makes the same number the same way (src/scenes/sal/built/handsteps.ts 156).
- The men's touch and let go are since + step x k (reach.ts 1094-1095) and the hold is read on floor((tick - since) / k) (1117): whole steps. SUM, my print: every ride of Donnie's and Vince's is a whole number of fours (117 of 117), so k read 4 in that run; the config's two numbers themselves are NOT READ.

## Sal's built hold (src/scenes/sal/built/handsteps.ts 120-183)
- His hold is a NODE of his body: man.body.holds.L and .R, their world places baked for every step of every clip (120-127); the side is the hand whose hold is nearer the thing (138-151). It is not a pad point. (B7473 (2) rules the men's read: the nearest pad point, the node is not the hold. I say only that Sal's giver, by file, gives the node.)
- 172-177: touch = the later of the thing's first tick and since + floor(touchStep x kEff); let go likewise; kEff is k, or less where a clip is SQUEEZED into the action's 0.9 s: squeezeTicks / letGoStep.
- Squeezed by file: sal.action.call.2 (263) and his top up (282): "call.2 chips_grab@20 / call_set@25".
- SUM, my print: Sal's 16 rides that are not whole fours are ALL "call" variant 1 (that clip): touch 41 counts from the action, let go 52: with 52 ticks over 25 steps, floor(20 x 2.08) = 41 and floor(25 x 2.08) = 52: the file and the print agree to the count. His other 34 rides are whole fours. So that ride lasts 11 counts where his others last 20 to 48.

## What this adds to the ride's paper (PAPER.B7818.26)
- "The kept gap" is now by the line: from - holdAt(touch). For the men it is the stack's place less the pad's foot at the touch; the giver puts that foot over the pile at the top stack's height (reach.ts 1091, 1104-1106), so by file the gap is small and mostly level. For Sal it is the stack less a body node: how large is NOT READ.
- The drawn look of the ride stays NOT READ as a picture.

FOUND, NOT MENDED, as worded. Nothing typed.
