# PAPER.B7808.7 (men_builder, 10:57 AM MT, Dec 14): which tests of record already hold a man's look at his cards (B7808 item 4)

Forecast pushed first: FORECAST.B7808.6 (a3d25f88). By git grep at 0743e0b4 (the line I hold) and by sed on my checkout de06a74e (the same test files but one scratch test). Files with "browser" in the name were left out and not opened. No start, nothing typed. Nothing here was run: every line is BY FILE.

## MISSES FIRST
1. R3 FELL: I forecast 12 test files or fewer naming the look. 34 do.
2. R2 FELL as I worded it: I said NO test of record asserts where Vince's or Donnie's cards are while he plays the look. Two do (A1, A2 below), with the cards put in his fan by the test's own hand.
3. Six files (tests/scene.donnie.mouth-inside, -neck, -reach, -rim, -rows, -tongue-width) name the look on one line each; their lines NOT READ.
4. tests/men.test.ts: git log -1 printed nothing for it; its last commit NOT READ.
5. tests/faces.card-eye-convergence.test.ts: read to line 16 only; what it takes as the cards' place NOT READ.

GUARD: nothing in B7808 differs from my papers.

## A. WHERE his cards are while Vince or Donnie plays the look
- A1. tests/table.carryfan.test.ts (last commit 15f93118). Line 83: the test sets each of his cards' spot to "fan". Line 142: "look at his cards" is in the list of actions, each of three variants, every fourth step and the last. Line 136: each card drawn within 0.01 mm of its place in the fan at his left hold; line 157: the farthest card's middle under 0.15 m from the hold. Both tiers, Vince and Donnie.
- A2. tests/table.heldcards.test.ts (cfcd4037). Lines 160-162: spot "fan" set by the test. Line 176: the same list with the look. Lines 185-195: a card in his hand reads his seat's code and stands within 0.01 mm of its place in the fan at his left hold. Rough.
- A3. tests/scene.vince.actions.test.ts (0c520711). Lines 38-41: propStateFor("vince.action.look-at-his-cards.1", 8, true) is showCards true, glassMode "table". Lines 122-133: at step 10 he has NO fan of his own (cardFan null; its note: "the table's cards are his hand", B505, B651 (4)), showCards true, his left hold higher than the felt less 0.02 m. Lines 148-155: a bench with ownFan draws a fan, child of his left hold.
- A4. tests/scene.donnie.actions.test.ts (c78ce687). Line 112: props.cards reads "hand" at step 2 of look-at-his-cards.1. Lines 130-141: mid clip, cards "hand", glass "table", the cards' parent donnie_hold_L, the cards clear of the rail and of the head.

## B. WHEN the look is played
- B1. tests/table.dealjoin.test.ts (b46de63e). Lines 151-160: each dealt man's look begins not before his own fifth card lies still (Sal: nor before his deal ends) and within K ticks of it. Lines 176-200: no man's look ends after the round opens, in every hand of three whole nights (the config's seed, 2, 3).
- B2. tests/men.test.ts 474: the look's seconds are not more than low(beforeBetting).

## C. Sal's look
- tests/scene.sal.actions-props.test.ts (954016bc): 355, 419-460 (clearances of the lifted fan), 504-565 (drawn by the table: lifted in .1, flat on the felt in .2, back in hand at rest).
- tests/scene.sal.sync-fan.test.ts (37957c0e): 67-82, a scripted night reads the same hands, bets and pots with and without syncSalFan.
- tests/scene.sal.transitions.test.ts 199-257, 699-836; tests/scene.sal.b798-holdsteps.test.ts 25-27, 49-144 (hold steps of 60 mm or less); tests/faces.sal-card-look.test.ts 1, 267; tests/scene.sal.pitch30-clearance.test.ts 310-311.
- Lists that carry the look as one row: scene.sal.idle-start 116-118, plainchange 76-78, idle-sipcut 75-77, smoke-stress 163, 239, 267, lifecycle 207, b1000-rest-hand 205, walkhome-cutters 91, walkhome-seeds 52, sip-glass 522.
- FORECAST R1 STOOD.

## D. Others that name it
tests/faces.card-eye-convergence.test.ts 1-2 (the three men's eyes meet at the cards' distance; 5264c163); tests/men.sipcuts.test.ts 430, 570, 573 (the look as a second cutter of a sip); tests/men.laughover.test.ts 102 and tests/men.actlaugh.test.ts 22 (Donnie's laugh under his look); tests/men.salholdstands.test.ts 63, 79, 80 and tests/hands.bet.test.ts 176 (notes); tests/scene.vince.body.test.ts 156 (a list of nine).

## WHAT THEY HOLD TOGETHER, AND WHAT NONE HOLDS
- HELD: if the game has his cards in the spot "fan", the table draws them at his left hold on every step of the look (A1, A2). His own scene says the cards are in his hand through the look and that he has no fan of his own (A3, A4). The look begins when his fifth card lies and ends by the round's opening (B1).
- NOT HELD by any test of record I read: that the game HAS Vince's or Donnie's cards in the fan while he plays the look in a night. A1 and A2 put them there by hand; A3, A4 and B1 read no card.
- With my finding (PAPER.B7804.8, FOUND, NOT MENDED): B1 pins the look to END by the round's opening, and the table takes Vince's and Donnie's row up only on turn_started (src/scenes/table/index.ts 144-146), which comes after. So the two rules of record, each green by its own words, leave the raised hand empty for the whole look. BY FILE; nothing run; the drawn look NOT READ.
- A row that would hold it: in a night, on each count of Vince's and Donnie's look with his left hold over 0.90 m, his five cards read "fan" and stand at the hold. By my reading it would be RED today. NOT TYPED, not asked; whose change is NOT RULED.

## STANDING
Nothing named, offered, laid or joined; no bar MET; a read by file calls nothing MET; 47016648 stays the named hash. Headset: UNKNOWN by name; the emulator is not a headset. Film, an eye that leans, Vince's lean back after his raise, the drawn look of the ride and the landing's sound: NOT READ by name. The browser files beyond tests/table.wholehand.browser and tests/scene.sal.collar.browser stay UNKNOWN by name until the third reader's next whole read after a laying; the tree is not read. I sent nothing to any builder, owner, joiner, reader or the clerk.
