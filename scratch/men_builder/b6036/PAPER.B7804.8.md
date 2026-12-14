# PAPER.B7804.8 (men_builder, 10:43 AM MT, Dec 14): the look at his cards and the row taken up, tested by file

The next FOUND, NOT MENDED of my own papers: the one line added in PAPER.B7804.4. Forecast pushed first: FORECAST.B7804.7 (45adbc2d). By file, no start, NOT TYPED, nothing drawn.

## MISSES FIRST
1. Reads the forecast did not name: sed of src/game/night.ts 198-211; rg for tickHz and puppetStepHz in config/showcase.json.
2. F2 (src/core/world.ts) was NOT READ: the answer came without it.

GUARD: nothing in B7804 differs from my papers beyond its own (b).

## WHAT THE FILES SAY
- Sal has a second taker. src/scenes/table/index.ts 243-259, syncSalFan: "Keeps Sal's cards in a fan while his puppet holds them (e.g. look at his cards)"; it reads world.men.Sal.cards === "held" and takes his row up (line 253-256).
- Vince and Donnie have none. rg over src/scenes/table for holdL, "held", world.men, takeRowUp: the only taker for them is index.ts 144-146, on turn_started, with the comment "A snap for now: his reach is the men's units' acting".
- The puppet keeps the look until his cards have landed (src/scenes/sal/puppet/system.ts 674-679) and writes his cards "held" in his slice when it starts (lines 753-793). The table does not read that for Vince or Donnie.
- The clock: gaps.ts 25 beforeBetting 1.5 s; the look is fixed at 0.9 of it (actions.ts 407). SUM: 1.35 s, 81 ticks at 60 a second (config/showcase.json 640); my one kept print reads 80. The night opens the betting "deal + beforeBetting less one tick" after deal_done (src/game/night.ts 199-207), and turn_started comes with the round's first turn (game.ts 546-548).
- RECKONED, NOT RUN: his fifth card lands inside the deal's time, so his look ends 1.35 s after that at the latest, and the first turn_started of the hand comes 1.5 s less one tick after the deal's time. SUM: 9 ticks less one, 8 ticks, between the end of the latest look and the first row taken up. A look begun late (he was busy) could cross it: NOT READ.

## SO
FOUND BY FILE, NOT READ ON A DRAWN FRAME, NOT MENDED: on every hand of cards Vince and Donnie play "look at his cards" with the left hand raised and no card in it; his five cards lie in his row through the whole look. At his first turn the row goes up to his left hold (the fan's way, a card a tick toward the hand), and by PAPER.B7804.4 that hold is then at the low rest, 80 mm over the felt for Donnie. Sal's cards do come up with his look.
The approved pictures V1 and V2 show the left hand raised with the fan in it (my copies out/work/men/V1.png, V2.png, looked at before today). The drawn game by file shows the raise without the fan, and the fan without the raise.
Whose it is: the taker is the table's (src/scenes/table/index.ts); the word it would read is the puppet's (cards "held"). Neither is my folder. NOT RULED. One way on paper, NOT TYPED and not mine to type: the table's syncSalFan read for the three men. What it would move in pinned nights: NOT COUNTED.

## FORECASTS
L1 FELL for Vince and Donnie (a second taker exists for Sal alone). L2 STOOD by file, RECKONED: 8 ticks.

## PROCESSES AND FILES
rg, sed, cut, head, ls; python3 once for a sum on typed numbers; git plumbing and push; df, free, pgrep, date. Written: FORECAST.B7804.7 and this paper under out/work/men/b6036.

## NOT DONE
A drawn frame of a look of Vince's or Donnie's. A look begun late. Whether a test of record already holds this. src/core/world.ts.

## WHERE THE LIST STANDS
Every FOUND, NOT MENDED of my papers now has a paper read by file as far as file reads go: (a), (b), (c) nine cells, (d) with its depth, B7537 (4), the dip, the table's form (PAPER.B7755.9), the sheen (PAPER.B7712.3), the neck (PAPER.B7767.9, two lines for the lead's ruling), Donnie's rest names (PAPER.B7797.9), and this one. Each next step needs a start, a line typed or a ruling, none granted. I stop here and say so at once.

## STANDING
Nothing named, offered, laid or joined; no bar MET; a read by file calls nothing MET. No way and no road chosen (Road M NOT GRANTED; every part of Road P stays paper); the sheen NOT CHOSEN; U1 and onmove.ts 161, 162 NOT TYPED; T5, T7 and the rail on the held payments NOT MET by name; 47016648 stays the named hash; every scratch hash stays scratch. Headset: UNKNOWN by name; the emulator is not a headset. Film, an eye that leans, Vince's lean back after his raise, the drawn look of the ride and the landing's sound: NOT READ by name. The browser files beyond tests/table.wholehand.browser and tests/scene.sal.collar.browser stay UNKNOWN by name until the third reader's next whole read after a laying; the tree is not read. I sent nothing to any builder, owner, joiner, reader or the clerk.
