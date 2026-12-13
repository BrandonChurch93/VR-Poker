# PAPER.B7404.1: the second paper on way A (men's builder)

Clock 9:29 PM Mountain Time, Dec 12 (by script). Root 1726 MB free, memory 6944 MB available (by script). By file, zero starts of the tree; ONE script of my own, granted by B7405, run once. Checkout de06a74e, git status 0 lines. Proposed and not made: no line under src, no test, no clip and no body file is changed.

A sum of bone turns is a reckoning, not a measure of the drawn hand. Every number below marked sum is that.

## Misses and corrections first
1. C29, owed from PAPER.B7399.1 (that file is not rewritten): respond.ts, the ante's answer is l.41 (not l.42) and the move's answer is l.65 (not l.66); actions.ts, the top up's "money" key is l.391 (not l.390); handsteps.ts, the stack's seat in the hold is l.284 (not l.293, here and in my earlier papers); onmove.ts, hidden while it stands is l.184 (not l.185); the slide of a stack that goes alone from his hand to the second pile is 15 ticks after the second top up (372.8 mm) and 16 after the first (377.9 mm), not 16 for both.
2. C30, against PAPER.B7399.1 (a) 3: I said the giver's touch would be the step on which his hand is out of his jacket. By the sum there is no such drawn step. The drawn top up showed the clip's steps 0 to 5 only (MEASURED, B7379), and on those the file's wrist only goes away from his piles, 285.4 to 332.5 mm flat from the first (sum). The file's clip is 26 steps long and its wrist is back at the money on steps 16 to 19 (sum). So in way A the touch would be the top up's last drawn step, at his jacket, and the carry is the push's own way in from there to his piles.
3. The test I fixed before the run passed, but for a thin reason, and it is not loosened: in the file the three steps of the test hold one and the same wrist, so T1 to T3 try my offset and not the adding-up. The adding-up's own check is the six drawn steps of his top up: the file's wrist stands 7.0 to 17.6 mm off the MEASURED drawn wrist (flat 6.1 to 14.7 mm), and the six offs are 26.4 mm apart at the most. Step 0 is over 15 mm. Take the sums as good to about 15 mm flat, no better.
4. Not forecast: a three-line count by script of the pattern's matches in pushsteps.ts (18) and a compile of the script, both before the run.
5. My line of 9:24 PM said the script would read my two prints. It does not: the MEASURED numbers are typed into it, so that a reader can run it again from the repo alone.
6. Forecasts of the script: under 10 s, it took 0.11 s; under 300 MB, it took 17.2 MB. Both on the better side.
7. The hand's own turn and the fingers are not in arms.json. The pads are reckoned from the wrist by one offset taken from my MEASURED print. For Donnie no print of his pads exists: his pads are NOT READ, and the number given beside is a guess with Vince's offset.
8. Donnie's seat is taken from layout.ts l.74; picture.ts, which the puppet reads it from, is NOT READ. Vince's seat is borne out by the wrist check above.

## The script (B7405)
armsum.b7404.py, in this commit beside the paper. Run from the repo's top: python3 armsum.b7404.py. It reads src/scenes/vince/built/arms.json, src/scenes/donnie/built/arms.json and src/scenes/men/pushsteps.ts, and writes nothing. ONE run: exit 0, 0.11 s by the shell, 17.2 MB at the most, against bounds of 12.5 s and 375 MB. Before it root 1,726 MB, memory 6,940 MB; after it root 1,726 MB, memory 6,934 MB. Its print (0.01 MB under /dev/shm) is removed now that this paper holds its numbers.

The test, as fixed in the script's head before the run (variant H: the offset's flat part turned with the forearm's flat heading):
| Test | Offset taken on | Laid on | Reckoned gap to the first pile | MEASURED | Off by |
|---|---|---|---|---|---|
| T1 | push-a-bet.3 step 3 | call.3 step 4 | 20.1 mm | 21.2 mm | 1.1 mm |
| T2 | push-a-bet.3 step 3 | call.3 step 5 | 20.1 mm | 20.1 mm | 0.0 mm |
| T3 | call.3 step 4 | push-a-bet.3 step 3 | 21.4 mm | 20.1 mm | 1.3 mm |
The worst is 1.3 mm against 15.0 mm: within. Variant R, a reading only, gave the same numbers.

## (a) The push clips after a top up
Vince, all nine (first touch steps READ, pushsteps.ts l.11 to l.19; the rest sum):
- On its first touch step every one of his nine push clips holds one and the same wrist in the file: (-0.480, 0.814, 0.060) in the room, 0.0 mm apart from clip to clip, and the same on the step after.
- Wrist to the first pile 91.6 mm flat, to the second 132.9 mm flat.
- Pads' middle reckoned: 20.1 mm from the first pile (9.1 mm flat), 85.4 mm from the second (83.5 mm flat). For the two MEASURED clips this is their own number given back.
| Clip | Steps in the file | First touch step | Pads to first pile | Pads to second pile |
|---|---|---|---|---|
| push-a-bet.1 | 22 | 3 | 20.1 mm, sum | 85.4 mm, sum |
| push-a-bet.2 | 26 | 3 | 20.1 mm, sum | 85.4 mm, sum |
| push-a-bet.3 | 31 | 3 | 20.1 mm, MEASURED | 85.1 mm, MEASURED |
| call.1 | 22 | 3 | 20.1 mm, sum | 85.4 mm, sum |
| call.2 | 26 | 3 | 20.1 mm, sum | 85.4 mm, sum |
| call.3 | 24 | 4 | 20.1 mm, MEASURED (step 5; 21.2 on step 4) | 85.1 mm, MEASURED |
| raise.1 | 35 | 3 | 20.1 mm, sum | 85.4 mm, sum |
| raise.2 | 28 | 3 | 20.1 mm, sum | 85.4 mm, sum |
| raise.3 | 28 | 9 | 20.1 mm, sum | 85.4 mm, sum |
- The count of the let go is the first touch step and the late steps of the way in, times 4: MEASURED count 40 after his ante (step 3, one late) and count 44 after his call. For the other seven the late steps are NOT READ; raise.3 is 6 steps, 24 counts, later than the rest by file.

Donnie, all nine (first touch steps READ, pushsteps.ts l.20 to l.28; the wrist sum; the pads NOT READ):
- On its first touch step every one of his nine push clips holds one and the same wrist in the file: (0.436, 0.797, -0.038) in the room. On the step after it stands 2 to 4 mm higher.
- Wrist to his first pile 103.5 mm flat, to his second 118.2 mm flat (sum).
- His pads: NOT READ. With Vince's offset laid on his forearm, a guess: 8.7 mm from his first pile, 72.0 mm from his second.
- First touch steps: push-a-bet.1, .2, .3: 5, 4, 6; call.1, .2, .3: 5, 4, 6; raise.1, .2, .3: 5, 5, 4. Steps in the file: 23, 21, 24; 21, 19, 23; 25, 23, 22.
- His late steps after a top up: NOT READ (the file's note has five on call.2 at tick 38,888: STATED, reach.ts l.895 to l.897).

The top-up clips themselves, by the same sum (beyond the words of (4)(a), cheap in the same run):
- Vince's is 26 steps in the file. Its wrist goes from 285.4 mm flat from his first pile (step 0) to 344.9 mm (steps 6 to 9), and is at the push clips' own touch wrist, 91.6 mm, on steps 16 to 19. Drawn on the 1987 night: steps 0 to 5 only, in 24 counts (MEASURED).
- Donnie's is 21 steps. Its wrist goes from 297.0 mm (step 0) to 430.6 mm (step 6) and is at his push clips' touch wrist, 103.5 mm, on step 14.
- So each built top up lays the money at his piles by itself, later than the 24 counts show: step 16 is count 64 for Vince, step 14 is count 56 for Donnie, at 4 counts a step. This is way B's ground; way B is not taken.

## (b) The queue between a top up and its push (READ: src/scenes/sal/puppet/system.ts l.734 to l.757; config/showcase.json l.617)
- The musts of one puppet step are one run in their order: top up, then the push (l.737 to l.739). The first starts at once and the rest is his queue (l.749 to l.751). When the first is over the queue's first starts (l.754 to l.757). So with nothing new ordered, no order stands between the two.
- orderedRowsWhole is false in the config (l.617). So a must of his ordered on a later step while the top up plays does not wait: it starts at once, cuts the top up, and takes the queue's place: the push that waited is dropped from his queue (l.749 to l.750, "all" is the new run alone).
- So by file another order cannot stand between the two, but one can take the push's place. Then no hand goes to his piles by the push, and the stacks go alone from his hand on the cut, as (c) of PAPER.B7399.1 has it.
- Which must of his own the engine can order inside the 24 counts after his own payment, and whether it ever does: NOT READ.

## (c) What reads the world and not the drawing at money.ts l.125: names only
- The landing's sound: src/scenes/table/moneydrop.ts (called at src/scenes/table/index.ts l.428); the world's "landed" row, src/scenes/table/cards.ts l.368; src/sound/system.ts; rows tests/livesound.played.test.ts, tests/livesound.loader.test.ts.
- A hand of the player's on a stack: src/hands/table-port.ts; src/scenes/table/letgo.ts, takeoff.ts, things.ts, queries.ts, landing.ts.
- Others that hold a thing's way or its place with a man: src/scenes/table/bought.ts, peanut.ts, warm.ts, draw.ts; src/shop/takeoff.ts, cap.ts, draw3d.ts; src/ui/system.ts; src/capture/pagewords.ts; src/scenes/sal/built/moneyway.ts, serve.ts; src/scenes/sal/puppet/system.ts; src/scenes/men/lookhold.ts.
- Rows of record that hold a top up's words: tests/table.dynamics.test.ts, tests/table.perf-and-culling.test.ts, tests/scene.sal.handsteps.test.ts, tests/scene.sal.ended-pace.test.ts, tests/scene.sal.money-top-landing.test.ts, tests/game.sim.test.ts, tests/game.rules.test.ts, tests/shop.takeoff-table.test.ts, tests/shop.heldback.test.ts, tests/shop.economy-stress.test.ts, tests/men.squeeze.test.ts, tests/men.reach.test.ts, tests/men.reach-aftertopup.test.ts, tests/men.moneyhand.test.ts, tests/scene.men.holds.test.ts, tests/scene.vince.body.test.ts.
- These are names found by the words they hold. What each does with the world's landing: NOT READ.

## (d) The ONE start that would read the most of what stays NOT READ: a forecast only, not asked for
- What: the read of B7388 again on rough, seed 1987, night.first, to tick 68,420, changing no line. Donnie's right hand's pads on his top up (38,868) and on the 108 counts after it, against the table's point and his two piles, with his drawn wrist and the late steps of his push. And on Vince's ante after his top up (68,336 to 68,420): where the ante's own stack is drawn and what it is doing on each count.
- Seconds: 48 to 72 (from my two reads: 55.90 s to tick 68,336 and 76.23 s to tick 93,790).
- Root at its lowest: 1,700 MB, a guess (the last start dipped to 1,712). Memory at its lowest: 6,300 MB, a guess, and no lower than 5,500.
- What it would not read: the late steps of Vince's seven other clips and of Donnie's other eight (they do not come after a top up on that night); the match of the keys; a must that takes the push's place; seeds 2 and 3; film; a headset.

## Guard
No hash or count in B7404 or B7405 differs from my paper. One word: B7405 has the script reading kept files of my own; it reads three files of the repo in my folders and no print.

## NOT DONE by name
Donnie's pads; the late steps of the sixteen clips not seen after a top up; picture.ts for Donnie's seat; which must can take the push's place; what each file of (c) does with the landing; how the ante's own stack is drawn today; the match of the keys after a top up; Sal's gap at his wallet step; the gap on a line without the rise.

Nothing named, offered, laid or joined. Nothing called MET. Next correction is C31.
