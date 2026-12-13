# FORECAST.B7503.1 — the men's builder, Dec 12, 2026, 11:48:05 PM MT (clock read as this is written), on the lead's B7503 (5)

Scratch paper, by file alone, zero starts. Nothing named, offered, laid or joined; nothing called MET. No start is
granted and none is made; this paper says what ONE start of my hand-against-stack print would need on another tree.
MEASURED = read by me by file or from my own prints; STATED = someone says so; UNKNOWN is said by name.
Headset: UNKNOWN by name; the emulator is not a headset.

## Misses first

- C44: my mail of 11:32 PM said "eight cells" over 30 mm for a stack taken from a pile. RUN.B7486.2 lists them and
  they are NINE: Vince pile 0 on counts 44 to 47 (47.2), 88 to 91 (40.7), 92 to 95 (33.7); Vince pile 1 on 40 to 43
  (37.6), 56 to 59 (30.9), 84 to 87 (37.6), 88 to 91 (31.0), 100 to 103 (31.1); Donnie pile 0 on 76 to 79 (31.5).
  Three are of the first grab, five of the second grab's made stacks, one is Donnie's. The paper stands; the mail's
  count was wrong. The next correction is C45.
- Guard, B7503 (1) and (3)(c): "eight cells" is my mail's wrong count; my paper's nine stands.
- Guard, B7503 (3)(b): "over 100 mm from the giver's drawn hand until the last grab step drawn" is not my number. My
  paper: a stack taken from the table's point is over 30 mm until the last grab step drawn. It is over 100 mm on the
  first two grab steps drawn for Vince (182.7, 107.1; second grab 182.7, 133.1) and the first three for Donnie
  (212.7, 168.7, 123.5); after that it reads 79.5, 53.7, 30.9 (Vince), 94.1, 64.4, 31.1 (Vince, second grab), 76.7
  (Donnie), then 4.8, 4.8 and 29.8 on the last grab step drawn.
- B7503 (3), "if an earlier ruling already holds (c), say which": none that my record holds. Nearest by name: B7473
  (2) rules the measure (the nearest pad point); the standing "way A's second pile slide (about 85 mm), a found limit,
  not mended" is another finding (the pile's slide, not the giver's hold on the drawn step). My record of rulings
  before 11:06 PM is a summary, so beyond it this is UNKNOWN.
- run.sh was kept under /dev/shm and never pushed; it is pushed with this paper (run.b7272.sh.txt).

## The print's own files (mine; none is in any tree)

- The words: zz_men.b7473.test.ts.txt, blob eba1652b9ccf9945d2e0dbcbc163a77a61261084, 364 lines, pushed at 8f943043.
  Copied to tests/zz_men.b7473.test.ts for the one start and removed at once (the throwaway rule of B6248).
- The runner: run.b7272.sh.txt, blob bdd6acac153c449b6dcbe38a5b70b60be6b40809 (kept as /dev/shm/men_builder-b6106/b7272/run.sh):
  gates of 1,640 MB on root and memory before, stop under 1,600 MB, print to /dev/shm.
- The print to set it beside: holdstep.b7473.txt, blob cc43e31c, 1,437 lines, pushed at 94765221.
- The check of the words alone (exit 0, 1.0217 s) reads no file of a tree; it stands for the same blob.

## What the words need of the tree (MEASURED by file from the words)

Files imported by name:

- src/capture/worldtake (startNight), src/core/config (config), src/core/world (type only), src/faces/head (headOf).
- src/scenes/vince/built/man (joinVince, reachVince, seatVince), src/scenes/donnie/built/man (joinDonnie,
  reachDonnie, seatDonnie), src/scenes/men/reach (PUSH_STEPS, registerReach).
- src/scenes/sal/built/testing (lineOnDisk, parseGlb, repoPath), src/scenes/table/cards (holdPointOf),
  src/scenes/table/layout (TABLE, moneySpots), src/sound/testing/listread (readTheList).
- three and vitest from node_modules as installed; vite.config.ts with its project unit.
- What startNight and the men's files pull in after that is not listed here by name: UNKNOWN by name.

Body files opened (read only): public/assets/men/vince-body.rough.glb, vince-head.rough.glb, donnie-body.rough.glb,
donnie-head.rough.glb (blobs on de06a74e: 7f999dd3, b8de1b3f, 1d932e15, f233a81f).

Members asked of what those give:

- Of a man's reach: giver(move) with touch, letGo and holdAt(tick); lateOf(clip, at).late; clipStepOf(clip, t, late);
  lateTable.
- Of a seated man: root, drawAt(world, tick) answering now and drawn with name and step, pose(...).
- Of the night: engine.step(1), engine.world, world.tick, world.game.over, world.men.Vince and world.men.Donnie with
  action, variant, actionSince, actionUntil; the stacks of the table with id, owner and data (spot, pile, path).
- Of the bodies: the right hand's skin points by the bones thumb/index/middle/ring/little_3_R, hand_R, and the
  nodes vince_hold_R and donnie_hold_R.
- PUSH_STEPS with keys vince.action.push-a-bet.3 and donnie.action.call.1.

Pins inside the words (the print is of these counts and of nothing else):

- startNight preset night.first, seed 1987, mode capture, autoplay; walked to tick 68,460.
- Donnie's top up on 38,868 and his call (variant 0, call.1) since 38,892; Vince's top up on 68,312 and his ante
  (variant 2, push-a-bet.3) since 68,336; the giver asked on 38,928 and 68,352.
- The words' own check: expect "the night's ticks (Vince's top up on 68,312, Donnie's on 38,868)". If either top up
  stands on another tick, the lines still print, the END line names the tick, and the one row goes RED.

## The trees my store holds (MEASURED by file; no start)

- de06a74e is 186b70d5 with one file added and nothing else: tests/men.topuprise.test.ts, 268 lines.
- On de06a74e, 186b70d5, 47016648 and 6e61bdeb the names clipStepOf, lateOf, lateTable, giver, PUSH_STEPS and
  registerReach stand in src/scenes/men/reach.ts, holdPointOf in src/scenes/table/cards.ts, moneySpots in
  src/scenes/table/layout.ts, readTheList in src/sound/testing/listread.ts, startNight in src/capture/worldtake.ts,
  and src/scenes/men/latestep.ts is there. By name only: no start was made on 186b70d5, 47016648 or 6e61bdeb.
- 07307998 and 796aa9b7 are not in my store. The first table's scratch trial: its hash, its base and its lines are
  NOT READ.

## What a start on the first table's scratch would need beyond the files above

1. His hash, by the lead's word.
2. My store holding that hash. Today that is a fetch, and no fetch is granted (B6354, B7486 (7)). Its MB is UNKNOWN: if
   his trial sits on a line my store holds, it is his changed files only; if it sits on a line my store does not hold
   (07307998 is not in it), it is every commit between. Root reads 1,724 MB free, 84 MB over the 1,640 MB floor.
3. By file, zero starts, after the store holds it: git diff --stat de06a74e against his hash; whether package.json and
   the lock file are the same blobs (else node_modules as installed is not his tree's: no start); whether each file
   and name listed above is there; whether the four body files are the same blobs. A need that is missing is mailed
   and there is no start.
4. A checkout of his hash, detached, in my one working tree (git status 0 lines before); after the start a checkout
   back to scratch/men_builder-b7162-top at de06a74e (git status 0 lines after). The checkout changes the working
   tree's files and is not a read: it needs the lead's word with the start. No line under src is typed by me.
5. Root and memory said before; the throwaway copy; ONE start; the copy removed at once.

## Forecast for that ONE start (not granted; no hash named)

run.sh 83.75 holdstep.b7503.txt npx vitest run tests/zz_men.b7473.test.ts; one process tree.

- Time: low 42 s, high 67 s, bound 83.75 s, for a tree that holds 186b70d5's line and differs from it in files of the
  table's only. MEASURED on de06a74e, the same walk: 48.72 s, 51.69 s, 50.699 s. For a tree on another line (the laid
  top or after it) I make no forecast of time: UNKNOWN until step 3 above is read.
- MB: root lowest 1,700 MB or more from 1,724 before (MEASURED drop 14 MB, back after); memory lowest 6,200 MB or
  more (MEASURED lowest 6,457 MB); the print about 0.6 MB in /dev/shm (the last is 569,594 bytes). The fetch and the
  checkout are not in these numbers.
- Reds: none forecast, 1 of 1 green, exit 0. The one red the words can make by their own check is named above (the
  row "rough, seed 1987, to tick 68,460: a read", on the night's ticks); I do not forecast it, because a trial of
  where a stack leaves from is not, by its name, a change of an action's tick. His lines are NOT READ, so that is a
  forecast on a name and not on a file. If it comes, the lines by count are said NOT READ and nothing is retried.
- Lines: the same kinds and, if the ticks stand, the same counts of lines (925 kept, GH 9, GS 208, TP 282). Lines GH
  the same as holdstep.b7473.txt if src/scenes/men/reach.ts, latestep.ts, the men's built files, cards.ts and
  layout.ts are the same blobs as de06a74e's; otherwise not forecast. Every other line is NOT forecast line for line:
  the lines of the night's own stack (B7409 VS, 31 lines on de06a74e: place, spot, pile, path, its distance from the
  pads' middle and flat from each pile) are the ones his trial is made to move. I would print the count of lines that
  differ, by kind, and the lines VS whole.

## What this print would NOT read on his tree, said before any ruling

- The night's own stack against the nearest pad point by count. Lines VS give it against the pads' middle and only
  on the ticks where the stack changes; lines GS and GH are of stacks made by hand, asked of the giver on one tick a
  man, and set beside the pads by the step drawn.
- To read the night's own stack by the ruled hold on every count would take lines added to the words: a new blob, its
  own check of the words, its own forecast. Not typed.
- By tick against by step (RUN.B7486.2): the nearest pad point at the giver's touch by tick stays NOT READ with these
  words.

## NOT DONE by name

A start; a fetch; a checkout; any line under src; any word to another builder; the lines of 796aa9b7 and of the first
table's trial; the files startNight pulls in, by name; the added lines for the night's own stack.

STANDING: de06a74e closed and scratch; 47016648 stays the named hash; T5, T7 and the rail on the held payments stay
NOT MET by name; the words of tests/men.test.ts 418 stay; nothing MET.
