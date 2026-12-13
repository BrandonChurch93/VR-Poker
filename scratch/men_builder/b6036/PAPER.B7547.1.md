# PAPER.B7547.1 — the men's builder, Dec 13, 2026, 12:57:56 AM MT (clock read as this is written), on the lead's B7547 (5)

Paper alone: zero starts; by file (rg and sed over the tree, read and not touched) and by sums on numbers of my own
print holdstep.b7542.txt. No line typed anywhere; no file of the tree changed; git status 0 lines. Root 1719 MB,
memory 6934 MB. Nothing named, offered, laid or joined; nothing called MET. Headset: UNKNOWN by name; the emulator is
not a headset.

GUARD: nothing in B7547 differs from my paper.

## Misses first

- C49 (owed, B7547 (5)(i)): RUN.B7542.2 says of the counts with skin inside a stack at rest "These are the steps
  where the hand goes down to his pile." Not measured; struck. What stands: skin is inside a stack at rest on
  Vince's steps 4 to 7 and 13 to 27 of push-a-bet.3 and Donnie's steps 8 to 15 of call.1 (a step is 4 counts, the
  push from count 24). The clips' own touch and let go (src/scenes/men/pushsteps.ts 13 and 23) are Vince [3, 9]
  and [15, 20], Donnie [5, 11]: the counts run past the let go by 7 steps (Vince) and 4 (Donnie).
- C50, on my mail of 12:51 AM and RUN.B7542.2: I wrote that PAPER.B7537.1 "read one nearest pad point". I did not
  re-read that paper; the line is STATED from my own summary, and in RUN.B7542.2 it stands without that label.
- This paper's reads by file owe no forecast (B7435). The sums of (v) are on numbers typed from my own print.
- By file I found nothing that sends the hand to "his pile" after a top up at all: see (ii). That makes C49 more
  than a wording: the hand is not going to the piles; the piles are growing where the clip's own hand rides.

## (ii) Which line starts the grab, and which the top up's stacks on their way (READ by file, de06a74e)

The top up's stacks, the table's files (src/scenes/table/) and the game's (src/game/):
- src/game/game.ts 1203 to 1208: a man who cannot cover a payment tops up first; the game emits man_tops_up, in
  the same tick as the payment.
- src/scenes/table/index.ts 121, 122: on man_tops_up, bringStacks(..., { seat, kind: "top_up" }).
- src/scenes/table/money.ts 116 to 130, the line 125: each stack is made at the man's hold point and sent to its
  pile's spot by startPath with delayTicks 1 + n * 4 and waitsWith "man". Sixteen stacks: out on counts 1, 5, ...
  61. On my print Vince's stacks on a move fall by one every 4 counts from count 32 to count 108 (MEASURED, DH
  lines; four of the twenty are the payment's).
- The pile is picked by nextPile (money.ts 55 to 61, the pile with fewer) and the place by pileAt (78 to 83).

The hand, the men's file (src/scenes/men/reach.ts):
- apply, 1005: for a push clip it asks onMove (1013) for his stacks on THIS action's move. After a top up there is
  none (the payment's stack carries the top up as its action: my B7435 G lines), so it goes to pushAfterTopUp
  (1015; the function at 975 to 1003; its rule in the comment at 800 to 811: "a push clip with no stack on its own
  move ... Nothing rides the hand, so this is the body's alone").
- There the wrist goes to the CLIP'S OWN wrist of its first touch's step (liftedAt, 851 to 861; called at 984 and
  993), lifted only so that the pads' lowest point is padOverM (108: 1 mm) over "the table's top under the pads".
- "The table's top" is topUnder, 819 to 822: the felt's level inside the felt's ring, the rail's top over the
  rail. It reads no thing of the world. The last lift, padsShort (934 to 947, used at 997), asks the same topUnder.
- So after a top up no line aims the hand at a pile and no line knows a stack stands under it: the pads ride 1 mm
  over the FELT on the clip's own way, and his piles (a stack every 6 mm, middles up to y 0.779 on Vince's print
  at count 92, 39 mm over the felt at 0.740) stand and land in that way. This agrees with finding (a) as ruled.
- With a stack on its move (no top up before), another road is drawn: reachAt, 488 to 505, line 501: the pads'
  lowest point clearM (65: 0.5 mm) over the top stack's upper face. That road is not taken here.
- What begins the push on count 24 (the action's first tick, 68,336 and 38,892, MEASURED earlier): whose line
  sets the action's start is NOT READ in this paper.

## (iii) What would keep skin out of a drawn stack (on paper; none typed, none chosen)

On the men's side, src/scenes/men/reach.ts:
- M1: let the top under a pad be the highest stack of his own lying or landing under it, not the felt alone:
  topUnder 819 to 822, as used by liftedAt 851 to 861 and padsShort 934 to 947. apply has the world (1005) and
  onMove (708) already reads his stacks; pushAfterTopUp (975) is not handed the world today.
  Weak place: afterTopUp (873 to 881) counts the way's steps from liftedAt at the first touch, and the giver and
  the namer must count the same from the move alone; a height read from the world there would part them. The lift
  at draw time alone (997) leaves the count as it is, but then a pile that grows under the hand lifts the wrist by
  6 mm steps, and by up to 39 mm in one step where a pad first comes over a pile.
- M2: a fixed height after a top up: where padOverM (108) is used at 860, a height over the most a top up can pile
  (16 stacks on two piles, 48 mm, and what lay there). No world read; the hand rides high over an empty felt too.
- Rows of record either would move, found by title (rg), not by a start: tests/men.reach-aftertopup.test.ts 38
  (every push clip from every step of every top-up clip: the way home whole, no step over the reach's most);
  tests/men.topuprise.test.ts 252 (no wrist of his steps over 60 mm in one tick, to the fourth step of the push
  after); Vince's two rows of tests/men.pacestep.test.ts (red by name already). Which others: NOT READ.
- Neither mends finding (b): the payment's stack would still leave from the table's point.

On the table's side, src/scenes/table/ (not mine; read, not touched):
- T1: money.ts 149 to 158 (pushToPot; 152 brings the payment's stacks with no stamp, 155 sends them): if a held
  payment left from his pile after the top up's stacks lay there, the push would have a stack on its own move and
  the men's reach would take the road of reachAt 501 (0.5 mm over the top stack). This is the question that waits
  on the first table's word (B7486 (3)); his tree c1b279ea is NOT READ by me. Rows: NOT READ.
- T2: money.ts 125 (1 + n * 4): all the top up's stacks out at once would end the flying sooner. It does NOT keep
  skin out of the stacks at rest: the piles stand where the clip's hand rides. Rows: tests that hold a top up's
  timing, NOT READ; by rg the files that name a top up are tests/table.dynamics.test.ts, table.perf-and-culling,
  scene.sal.handsteps, men.reach, game.sim, game.rules and three of the shop's.
- T3: the piles' spots (layout.ts 393, moneySpots) away from the clip's way: T's own places; I name it and no more.
- My reading, not a ruling: the men's side alone can keep skin out (M1 or M2) but leaves (b); T1 with no line of
  mine may mend both if the reach's own road then holds; that is NOT READ and would need a start on his tree.

## (iv) ONE start NAMED, not granted: four stills, rough, one walk

- The runner: NOT WRITTEN. It would be out/work/men/b7335/side.mjs (ran in B7335, exit 0) with about 12 lines
  changed: one dev server over the tree as it is (de06a74e), one browser, the page in capture mode, preset
  night.first, seed 1987, rough, 2720 by 1530; stepped from tick 0 to 38,936 (Donnie's count 68), then to 68,404
  (Vince's count 92). On each: a still from the seat's eye ("eyes"), then setCamera(place, aim, fov) and a still
  close, then setCamera() back to the eyes (src/capture/api.ts 811 to 815). Nothing under src; no test of record;
  no build (the dev server serves the tree; cache in /dev/shm).
- Close cameras, mine and untried, from the piles' places of my print: Donnie place [0.25, 0.90, 0.31] aim
  [0.366, 0.765, 0.039]; Vince place [-0.25, 0.90, 0.33] aim [-0.373, 0.765, 0.057]; 35 degrees; 0.33 m off.
- Seconds: low 70, high 105, bound 131.25 (25 percent over the high). Ground, STATED by my RUN.B7360.2: two
  walks to 68,324 with six stills took 139.70 s in one process.
- Floors: root 1,700 MB or more and memory 6,200 MB or more before it; stop under 1,600 MB of either. Lowest
  memory forecast 4,600 MB or more (STATED: 4,733 on the two walks). On root 0 MB; in /dev/shm about 25 MB of
  stills and under 60 MB of dev cache. Alone, pgrep first, no retry.
- Its forecast, if granted, is pushed first with the runner's blob. What it would read: whether the player sees
  fingers in his pile from the seat, and from close how deep. What it would not: film, a headset, seeds 2 and 3.

## (v) One line: 270 beside 242

270 is not a count of points: it is the SUM over the 8 stacks of the pad points inside each (4 + 53 + 79 + 58 +
35 + 27 + 6 + 8, count 68), and a point inside two stacks is counted twice; his two piles' boxes cross in plan (by
a sum on the print's places and turns: middles 45 mm apart across a width of 63.5 mm; and src/scenes/table/layout.ts
208 reads T's picture as two stacks with middles 25 and 35 px apart, the second turned 15 degrees), so one point
of skin can lie inside a stack of each pile at the same height (173 in one pile, 97 in the other); how many
DIFFERENT points are inside: UNKNOWN from this print, at most 242 and at least 79.

## NOT DONE by name

Any start; the start of (iv) and its runner; any line under src; the line at onmove.ts 161, 162; a file of the
table's written; a test of record; a build; film; a fetch; a word to another builder; whose line sets the push's
first tick; the rows that M1, M2, T1, T2 would move beyond those found by title; the first table's tree; the count
of different points inside; seeds 2 and 3; a headset; a picture.

## Standing

47016648 stays the named hash. de06a74e is closed and scratch with 186b70d5 and every other scratch hash; c1b279ea
is the first table's scratch and is called nothing by me. T5, T7 and the rail on the held payments stay NOT MET by
name; the words of tests/men.test.ts 418 stay. No bar, pin, limit, tick, seed or test of record changed; no clip,
body file, line under src or file of the table's changed by me; no rebase; no fetch. FOUND, NOT MENDED (a), (b),
(c) as ruled, (c) with nine cells, and the finding of B7537 (4) as B7547 (4) words it, with its limits. The one
line at onmove.ts 161, 162 NOT TYPED. An eye that leans and film stay NOT READ. Vince's lean back after his raise,
the drawn look of the ride, and the landing's sound stay NOT READ by name. The browser files beyond
tests/table.wholehand.browser and tests/scene.sal.collar.browser stay UNKNOWN by name until the third reader's next
whole read after a laying; the tree is not read. C49 and C50 are in this paper; the next correction is C51.
