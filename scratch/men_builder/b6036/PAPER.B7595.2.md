# PAPER.B7595.2 — B7595 (3), (5), (6): finding (d), Donnie's two hands, the piles' tops, the line that lays the hand, and the ONE start (not granted)

Clock read 3:05 AM MT, Sunday December 13, by men_builder, from the clock before this file was written. Checkout scratch/men_builder-b7162-top at de06a74e, tree clean. Root 1718 MB free, memory 6888 MB available. Zero starts.
Labels: MEASURED (I ran it and saw it; "by eye" where it is my eye), READ (by file, not run), SUM, STATED, UNKNOWN / NOT READ. Headset: UNKNOWN by name; the emulator is not a headset. A read on scratch calls nothing MET.
The forecast line FORECAST.B7595.1 was pushed first at 93d39aba, before any line below was read.

## Misses first

- Forecast fall, (6)(ii), the forecast's own side wrong: I wrote "no line reads a pile's top for the hand; it falls if a line of reach.ts takes a pile's top". reach.ts l.501 does take one height: the top stack of THIS push, at the touch. See 4. No red, no limit nearer, no start.
- Forecast line not kept in three places. (a) I named reach.ts "whole" and read l.1 to 140, 486 to 520, 707 to 730, 800 to 870, 933 to 962 and the lines of one rg; the rest is NOT READ in this turn. (b) Named and NOT READ: onmove.ts l.120 to 190, layout.ts l.70 to 80, lights.ts l.860 to 865. (c) Read by an rg whose words I had not named: lights.ts l.1343 and l.1610; and in src/scenes/donnie and src/scenes/men the rg's words were donnie_painted, donnie_clay_skin, hand_L, hand_R, not material, skin, grade.
- Forecast (5)(i): inside. Left over right in sRGB means 1.61, 1.89, 2.32 (named 1.5 to 3.5).
- Forecast (5)(ii): stands as far as read; whether the two hands' painted colours are the same is UNKNOWN (no body file opened).
- Forecast (6)(i): stands: no file fixes the count at a tick.
- Processes named: sed, rg, cat on the files below (read, not touched); python with PIL once on my own still in /dev/shm (the means; it also wrote two small copies of the boxes there, 3 KB and 2 KB). No repo process, no start, no node.
- Guard: no hash, count or name in B7595 differs from my paper. No miss of the lead's seen beyond the wait.
- No correction line is owed by this paper. C54 is in RUN.B7581.2; the next is C55.

## 1. FOUND, NOT MENDED (d), as B7595 (3) words it

(d): at tick 38,936, seed 1987, rough, Donnie's four finger ends go into his pile's top stack; and at 68,404 Vince's two fingers on the nearer pile's top end at straight lines at its top stack, entering a little by my eye. Depth UNKNOWN for both; one tick each, my eye. It stands beside (a), (b), (c) and the finding of B7537 (4). None of M1, M2, T1, T2, T3 is chosen or typed. The line at onmove.ts 161, 162 stays NOT TYPED.

## 2. (5)(i) The two hands' colour in the over still of Donnie (MEASURED, python with PIL, the 2720 by 1530 PNG)

- Right hand (at the pile), back: box (1080, 300) to (1380, 560), 78,000 px. sRGB mean (148.9, 81.5, 53.8); linear mean (0.300, 0.083, 0.037); least (145, 77, 50), most (171, 111, 82). The box is flat brown all over (by eye).
- Left hand (with the fan), back: box (2360, 330) to (2600, 450), 28,800 px. sRGB mean (239.1, 154.3, 124.8); linear mean (0.866, 0.333, 0.216); least (50, 18, 10), most (253, 222, 211). By eye the box holds the back and the first joints of two fingers and a dark corner at its lower right; it is not one flat face.
- Left over right: sRGB (1.61, 1.89, 2.32); linear (2.88, 4.00, 5.88). The left's red is near the top of the scale, so its red ratio is pressed.
- Limits: one still, one tick, drawn values after the page's tone curve, not light; boxes set by my eye.

## 3. (5)(ii) Which material and grade each hand takes, and which light terms could split them (READ, src/world/lights.ts; nothing run)

- Material: on rough the men's painted body is one material, `donnie_painted` (l.189 to 191, l.233; src/scenes/donnie/built/wear.ts l.37 names it). Its skin is told from its clothes by a mask on the painted colour (l.1633 to 1634). No line read gives a hand a material of its own. Whether both hands are one mesh and carry the same painted colour is UNKNOWN: no body file was opened.
- Grade: one, MEN_BODY_SKIN_GRADE.donnie (l.214 to 223): grade (0.65, 0.72, 0.76), shadowBounce (0.45, 0.30, 0.36), shadowLo 0.01, shadowHi 0.28, capStart 0.04, capKnee 0.068, roughComp (0.88, 0.86, 0.82). For the painted body the grade is multiplied by (1.16, 1.02, 1.02) under room y 0.94 (l.1638 to 1640; l.1610). Both hands at the table are under 0.94: the same for both.
- The men's hand light, MEN_HAND_SPECS.donnie_painted (l.877 to 880): scale (0.760, 0.675, 0.605) with a mask on the painted colour; one for the material, off with `menhands=0` (l.867). It splits the hands only if their painted colours differ: UNKNOWN.
- Term 1, the split by room z (l.1641 to 1644): `bsUp = smoothstep(0.24, 0.04, z) * bsNearFelt`. Skin at z of 0.04 or less has bsUp 1; at 0.24 or more, 0. The right hand's wrist and pads' middle stand at z -0.039 and 0.040 (my print): bsUp 1. The left hand's z is NOT READ in numbers; by eye it is on the +z side.
- Term 2, the lift (l.1650 to 1652): where bsUp is 0 the skin's direct and indirect light is multiplied by (2.08, 1.26, 1.58); where bsUp is 1, by 1.
- Term 3, the cap (l.1646 to 1648): where bsUp is over 0.001 the light's brightness over 0.04 is pressed under a knee of 0.068, so it cannot pass 0.108. The right hand is under it; skin with bsUp 0 is not.
- Term 4, the bounce (l.1645, l.1683 on): the shadow bounce is multiplied by (1 - bsUp): none on the right hand, whole where bsUp is 0.
- Term 5, the lamps themselves (man-top-donnie, man-fill-donnie, l.957 to 959) and what shades each hand: NOT READ at that place.
- SUM: the lift alone is (2.08, 1.26, 1.58); the measured linear ratio is (2.88, 4.00, 5.88). They do not reconcile by sum; what the cap, the bounce, the lamps and the tone curve each add is UNKNOWN. A still with the split off was not made and no word of the address that turns it off was found.
- This is the light's builder's, carried by the lead (B7578 (3)(i), B7581 (4)). Nothing in it is mine to change.

## 4. (6)(i) How many stacks, and the tops over the felt

- READ: no file fixes the count at a tick. A stack is 6 mm (src/scenes/table/kinds.ts l.39; reach.ts l.63). A seat's stacks go to the lower of his two piles (money.ts l.55 to 61, l.86 to 95, l.116 to 130) and a push takes the highest first (l.154). So a pile of n stacks at rest tops at n times 6 mm over the felt (SUM).
- Donnie, nearer pile (pile 0), 38,936. MEASURED by eye, low still: four stacks seen: top 24 mm (SUM). My print of 12:18 AM (holds.b7435, same seed): the stack this call takes from pile 0 lay at y 0.761, 21 mm over the felt: the fourth stack's middle, its top at 24 mm; from pile 1 at 0.755, the third, top 18 mm. Another print of mine reads "stacks 19 waiting 3 onway 7" at this tick; what that count takes in per pile is NOT READ in this turn.
- Vince, nearer pile, 68,404. MEASURED by eye, low still: about five stacks seen: top about 30 mm (SUM). My print reads "pile stacks 39 waiting 0 onway 4" at this tick; that does not agree with five by my eye, and what the count takes in is NOT READ in this turn. The count is UNKNOWN beyond my eye.
- My sums of PAPER.B7581.1 typed 9 and 6 high; I can name no print behind those two numbers in this turn (fall 3 of RUN.B7581.2).

## 5. (6)(ii) Which line lays the right hand at his pile, and which number it takes for the pile's top (READ, src/scenes/men/reach.ts)

- l.488 to 505 (reachAt), the line l.501: `off.y = top + REACH.stackM / 2 + REACH.clearM + grab.underM - _a.y`. At the touch of a grab the pads' lowest point is laid 0.5 mm (clearM, l.65) over the upper face of the top stack OF THIS PUSH. `top` is that stack's own height, read off the stacks on his move (l.708 to 730, the stamp's mvFy) or, for the giver, off the move (l.1091).
- That is the one number taken for a pile. Every stack that is not of this push (one that stays, one landing from a top up) is read by no line.
- On every other step the floor is the FELT: l.506 to 515 (floorAt, leastOf): the wrist at least feltY + max(0.015, 0.0005 - low); and for a push clip with no stack on its move, come into from a top up, l.819 to 822 (topUnder: the felt's level, or the rail's top) and l.851 to 861 (liftedAt): the pads' lowest point 1 mm (padOverM, l.108) over the table's top.
- Where the hand lies flat between the touch and the let go is the clip's own pose and the reach's share of the way (l.502 to 503). This is finding (a) as B7551 (5) words it, read from the hand's side.
- Beside it, my prints (MEASURED before, same seed): at both ticks the pads' lowest point stood 1.0 mm over the FELT. At 68,404 Vince is at the touch of his second grab and the stack that grab takes lay "at the table's point" (-0.499, 0.940, 0.000), not on a pile. At 38,936 Donnie's drawn step is 7 of a grab of steps 5 to 11. So the hand is down at the felt's level where a pile of 24 to 30 mm stands: (d) by the numbers' side, not a new finding.

## 6. (6)(iii) The ONE start that would print the ends' heights and the piles' tops. NOT GRANTED; nothing of it is made.

- What: a words file tests/zz_men.b7595.test.ts, a throwaway copy under tests/ by B6248, removed at once after, git status 0 lines; my blob of the B7542 words with about 25 lines more. On de06a74e alone, night.first, seed 1987, rough, stepped by ticks, no browser.
- It prints at 38,936 (Donnie) and 68,404 (Vince): for each of the five fingers of the right hand, the lowest pad point's place and its height over the felt in mm; which of his two pile spots that point lies over, by the stack's own box and the pile's turn; that pile's stacks at rest and its top over the felt; the top of the highest DRAWN stack over that point (by the table's own drawnOnMove, read and not touched); and the end's height less that top (negative: inside). One closing line a man: how many ends are inside and the deepest.
- Seconds: LOW 42, HIGH 67, bound 83.75. Ground: the 12:5x AM start of B7542, the same words but for the lines above, 51.655 s. Root lowest 1,700 to 1,718 MB; memory lowest 6,300 to 6,900 MB. Reds: none forecast; the file holds no expectation.
- Forecast of the print. Donnie: pile 0 four at rest or drawn, top 24 mm (falls under 3 or over 6 stacks); the lowest pad point 1.0 mm over the felt; three or four ends inside, the deepest 15 to 29 mm under the top. Vince: the nearer pile five, top 30 mm (falls under 4 or over 9); two ends over no stack, 1 to 8 mm over the felt; two ends inside by 1 to 12 mm.
- Limits it would keep: pad points are the skin's points on each finger's last bone, not the whole finger; one seed; no picture; nothing MET.

## NOT DONE by name

Any start; the start of 6 and its words file; a still with the split off; Donnie's left hand's place in numbers; a body file opened; the lamps' fall on each hand; reach.ts read whole; onmove.ts l.120 to 190, layout.ts l.70 to 80, lights.ts l.860 to 865; what my two counts "stacks 19" and "pile stacks 39" take in; a pair of nights compared; any of M1, M2, T1, T2, T3 typed; any fetch; any line under src; the line at onmove.ts 161, 162; a file of the table's written; a test of record; a build; film; the four PNG pushed; a word to another builder, a reader or the clerk; anything inside references/approved; any start on c1b279ea, 9bb19190 or c3d3f898 and the weak place of PAPER.B7519.1 (6)(b); the clock's two numbers behind waitTicks; whose line sets the push's first tick; how many rolls a man has at a tick; the pads' own side seen; how deep a finger's end lies in a stack; seeds 2 and 3; a headset; A4 to A8; any forecast for the 855; the held payments' rows.

## Standing

- Nothing named, offered, laid or joined. Nothing called MET; a read on scratch calls nothing MET. The four stills are scratch stills, not a proof.
- de06a74e is closed and scratch, with 186b70d5 and every other scratch hash. c1b279ea, 9bb19190 and c3d3f898 are the first table's scratch and are called nothing by me. 47016648 stays the named hash.
- Vince's two rows of tests/men.pacestep.test.ts stay red by name until a lay. No title re-worded, no count pinned again. T5, T7 and the rail on the held payments stay NOT MET by name. The words of tests/men.test.ts 418 stay.
- No bar, pin, limit, tick, seed or test of record changed. No clip, body file, line under src or file of the table's changed by me. No rebase, no fetch. Nothing sent to another builder, the joiner, a reader or the clerk.
- FOUND, NOT MENDED: (a) as B7551 (5) words it; (b); (c) with nine cells; (d) as B7595 (3) words it; and the finding of B7537 (4) as B7547 (4) words it, with its limits and B7556 (2). None of M1, M2, T1, T2, T3 is chosen or typed. The one line at onmove.ts 161, 162 is NOT TYPED.
- An eye that leans and film stay NOT READ. Vince's lean back after his raise, the drawn look of the ride, and the landing's sound stay NOT READ by name.
- The browser files beyond tests/table.wholehand.browser and tests/scene.sal.collar.browser stay UNKNOWN by name until the third reader's next whole read after a laying; the tree is not read.
- C54 is in RUN.B7581.2; the next correction is C55.
- I start nothing more without your word.
