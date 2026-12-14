PAPER.B7833.20: B7833 4 (v) and 2 (b): the men's part on stacks_returned: the least part in words, its lines, what it needs of the table, the tests by reading
The men's builder. 12:46 PM MT, Dec 14 (TZ=America/Boise date). BY FILE on de06a74e, read only. Forecasts FORECAST.B7833.16 (0b7db6b1), .18 (4d72a973), .19 (eef1d1e4), each pushed and read back first. It stands on PAPER.B7826.7 (12:05 PM) and adds the lines and the tests. No start. NOT TYPED. Nothing chosen. It calls nothing MET.

MISSES, MINE, FIRST
1. C112 (in FORECAST.B7833.18): PAPER.B7833.15 said the look is 81 ticks and its steps 0 to 20 are drawn. It is 80 ticks (the engine floors to a whole step, system.ts 525) and steps 0 to 19; the paper's answer stands (the built clip is drawn, cut; the cards lie flat), and its cause is now given: Sal's system is made without clipSteps, so his actions keep the engine's length.
2. "By reading" is thin for four tests below: I read where they take PART_OF, not what each does with a row. Said NOT READ by name, not guessed.
3. Whether a return happens in any of the three nights of record is still NOT READ (PAPER.B7826.7 6): the nights are played by name, and a return needs the player all in for less.

WHAT HAPPENS TODAY (BY FILE)
- The game: src/game/game.ts 679 to 703: when the player is all in, what a man put in beyond the player's amount goes back: stacks_returned, once for each such man.
- The table: src/scenes/table/index.ts 115 to 116: the stacks go from the pot to his piles, stamped with his seat and kind take_back. That is all the table does, and it does it already.
- The puppet: src/scenes/sal/puppet/respond.ts 71: the man must "take stacks back" (puppet/actions.ts 395 to 404: one grab at the line at 0.35, one release at his money at 0.75, his right hand).
- The built men: src/scenes/vince/built/played.ts 14 to 40 and src/scenes/donnie/built/played.ts 13 to 40 have no row for it; nor have src/scenes/vince/parts.ts 7 to 33 and src/scenes/donnie/parts.ts 7 to 34. So playedFor answers NONE (vince played.ts 75 to 76) and his body is not drawn taking them. The stacks come back alone.
- And by PAPER.B7826.30: that same must, arriving while a call or a raise waits behind a top up, drops the waiting action (system.ts 749).

THE LEAST PART, IN WORDS (NOT TYPED)
A. FOUR LINES IN FOUR FILES OF THE TWO SCENES (B6419: changed only by the builder you name):
   - src/scenes/vince/built/played.ts after 27 and src/scenes/donnie/built/played.ts after 26: "take stacks back" plays his pull-in-the-pot.
   - src/scenes/vince/parts.ts after 20 and src/scenes/donnie/parts.ts after 20: the same action flags the same part.
   No clip is made: each body file holds a pull-in-the-pot already (pipeline/blender/donnie/actions.json 283 to 285: .1, .2, .3; pipeline/blender/vince/actions.json 820: .1; whether Vince has a .2 or .3 is NOT READ). The puppet has one variant, so number 1 plays.
B. ONE BRANCH IN src/scenes/men/reach.ts (mine by B7826 3; a giver is NOT granted yet): the hand's steps for a move of kind take_back, from the rake's own rows. "take_back" is in no file of src/scenes/men today (rg: 0 lines). Without A there is no clip to give from; without B the hand is drawn raking while the stacks travel on the table's own clock, not in the hand.
C. NOTHING IS TYPED BY ME ON EITHER.
WEAK, said plain: his pull-in-the-pot is a whole pot's rake (Donnie's keys: home, rail_way, pot_reach, pot_pull, rail_way, home over 22 steps). For a few stacks returned it may read as too much. A clip of its own would be a pose, keys and a body file in pipeline: not my folders. Not judged; no draw.

WHAT IT NEEDS OF THE TABLE (BY FILE; the table's, not typed, not asked of anyone by me)
- For the stamp: nothing. index.ts 116 writes it with his seat today.
- One thing that is the table's to choose: src/scenes/table/handsteps.ts 389 to 392 names two kinds that have one action whatever he is doing (gather, pot). take_back is not named, so the stamp takes the action he begins within the wait. If the dropped action of PAPER.B7826.30 were mended so that the call goes first, he would begin "take stacks back" later than the stamp: then either take_back is named there (one row, the table's) or the stamp waits. That is the one place where the men's part and the table's meet.
- The stacks' landing spots on his piles are the table's (potTo); the rake's release is over his money by the clip. Whether they agree in mm is NOT READ.

TESTS OF RECORD, BY READING
- RED if A is half done: tests/scene.vince.body.test.ts 114 ("played.ts parity with src/scenes/vince/parts.ts"): a row in one file and not the other. With both rows: its row 158 to 181 takes every row of PART_OF, wants a clip of the part in the file (165) and the clip's step 2 at tick 48 (172): pull-in-the-pot.1 is there; green by reading.
- tests/scene.donnie.body.test.ts 207 wants PART_OF defined for a list of actions: a row added does not break it by reading; the list itself NOT READ.
- tests/men.test.ts 49 and 569: the list of the puppet's actions with no part of their own must equal those unflagged. "take stacks back" left that list on Dec 5 (line 47 to 48: Sal's flags name it). How "unflagged" is gathered (above 569) is NOT READ; if it is over all three men's flags, two more flags move nothing.
- FOUR that walk every row of PART_OF and so would take the new row into their loops: tests/men.pacedmix.test.ts 210, tests/men.sipcuts.test.ts 120, tests/men.cutclock.test.ts 80, tests/men.lean.test.ts 61. What each holds for a row is NOT READ; any count pinned over the rows would move by one a man.
- tests/men.reach.test.ts 218, 219: unmoved by A; B is a giver and that file is a test of record (B7826 3): its rows for a new kind are NOT READ.
- The pinned nights: a row in PART_OF changes what is drawn, not the game's ticks or the talk; but for Donnie, whose system is made with clipSteps (src/scenes/donnie/index.ts 20), the action would then last the clip's length (system.ts 548 to 552) with busyUntil unmoved: a later idle business of his could begin later. Whether any night of record holds a return: NOT READ (miss 3).
M4 (2 to 4 files): by reading, 1 red if half done, 0 red if whole, 4 NOT READ.

WHAT OF IT IS WHOSE (B7833 2 (b))
- The game's event and the money's way: the game's and the table's; done already; nothing asked.
- The four lines of A: the two scenes'; a named builder's.
- The branch B: src/scenes/men, mine when a giver is granted.
- Whether take_back is a named move: the table's.
- Whether the waiting call is kept (system.ts 749): yours, as PAGE.B7833.6 row 6 has it.

EACH FORECAST: L1 OPEN, then closed by .17: L3 STOOD in what it says, by another cause; L4 FELL. L2 STOOD. M1 STOOD in part. M2 STOOD. M3 STOOD. M4 as above. M5 STOOD in part (the list is of actions with no row in parts/PARTS.json; the rest NOT READ). M6 STOOD. M7 STOOD (tests/scene.donnie.body.test.ts).
PROCESSES, BY NAME: git (ls-remote, hash-object, read-tree, update-index, write-tree, commit-tree, push, grep once), rg, awk, cut, head, date. No python, node, vitest, tsc, chrome, build or fetch. Files of the table, the game and the tests read, not touched.
NOT DONE, BY NAME: the four loops; the list at scene.donnie.body 207; "unflagged" in men.test.ts; Vince's other pull-in-the-pot clips; the rake's release against the piles in mm; a night with a return; anything drawn; a headset.
STANDING: nothing named, offered, laid, joined or mended; no bar MET; a read by file calls nothing MET; no giver typed; nothing typed under src, config, kit or pipeline; no test of record changed; 47016648 the named hash; de06a74e closed, scratch, not moved. Headset: UNKNOWN by name; the emulator is not a headset. The browser files beyond tests/table.wholehand.browser and tests/scene.sal.collar.browser stay UNKNOWN by name until the third reader's next whole read after a laying; the tree is not read. I sent nothing to any builder, owner, joiner, reader or the clerk.
