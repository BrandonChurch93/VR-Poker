# PAPER.B7694.7 (men_builder, 7:58 AM MT, Dec 13): B7694 5 (i), (ii)

Labels: MEASURED (I ran it and saw it; here always an earlier start's kept print), BY FILE, SUM, STATED, RECKONED, NOT READ, UNKNOWN. Headset: UNKNOWN by name; the emulator is not a headset. A read on scratch calls nothing MET. No start was made for this paper.

## Misses first

1. 07307998 is NOT in my store: git answered "invalid object name" (five lines of fatal, nothing read). ls-remote prints it as the head of agent/whole-game-upper, agent/whole-game-upper-unread-2 and agent/whole-game-local-not-offered-3. B6354 bars a fetch. So the read ON 07307998 is NOT DONE by name. I decided, without waiting: the same reads on my checkout de06a74e (0743e0b4 joined, then my two scratch commits). Whether these files differ on 07307998: NOT READ. FORECAST.B7694.1 named the tree wrongly; FORECAST.B7694.2 says so.
2. Forecast numbers missed, each said in the next pushed line: the name search printed 12 lines, not 3 to 6; 24 stands inside no expect as a number (forecast 1 to 4); draw.ts is 2,169 lines (forecast 150 to 700); 58.0 stands on 13 lines of my papers (forecast 2 to 12); S6 is worded in none of my papers (forecast 1 to 3): it stands only in two NOT DONE lists, so I do not word S6 here.
3. My lean in FORECAST.B7694.4 FELL: I forecast that a stack waiting at the man's point is not drawn. By file it is (point 7).
4. C70 (FORECAST.B7694.5 is not rewritten): the rg over draw.ts printed 54 lines, not 44.
5. C71 (PAPER.B7691.4 is not rewritten): its l.32 and l.35 said Vince's first stack leaves on count 7 and Donnie's on count 19. Those are the first that go to the PILE. The first of each man's 20 leaves on count 1 as a payment (point 6).
6. Reads wider than their forecast line, said here: lines 196 to 224 of my own words file (the block that prints B7542 DR), beyond the block mix91 I named; the git plumbing that found miss 1; one ls of my own folder. FORECAST.B7694.3 F4 (an rg) was NOT RUN; the sed answered it.
7. C72 (FORECAST.B7694.4 is not rewritten): it said the lines carried in B7684 (6) as handsteps.ts l.284, l.300 are not those lines in my tree. WRONG, mine: here l.284 is inHold and l.300 is the line that lets a thing ride at the hold, inside placeOnMove (l.296 to l.309); money.ts l.118 and l.124 are the hold point and the making at it. The carried lines match my tree.
8. Guard. "BY FILE on 07307998": my paper stands, the reads are on de06a74e. No other difference found.

## (i) The body of tests/scene.sal.ended-pace.test.ts: BY FILE (de06a74e; the same file on 0743e0b4, diff 0 lines)

- 149 lines, one describe (l.55), five rows, Sal's only.
- 24 stands as a number on ONE line: l.38, const GIVEN = 24, "the ticks the run gave the top up on those begins". The other six lines holding 24 are comments (l.6, 7, 9, 13, 14) and the describe's title (l.55).
- It is a number GIVEN TO the rows, not one read from the game. Rows 1 to 4 build Sal's state by hand with actionUntil = T0 + GIVEN (l.50, l.52) and pin what is drawn and read back: step 21 (l.76, l.87, l.106 to l.107) and step 9 for an entry without the ticks (l.116).
- Row 5 (l.119 to l.148) runs the puppet with a top up and a call asked on one step. It expects that a top up began (l.146) and that the entry holds the ticks the action was given (l.139, l.140, l.147). It prints what was given (l.145) and compares it with no number.
- So: no row in this file pins that the game gives 24. It pins the drawing AT 24. What row 5 prints: NOT READ (no start).

## (i) What the column "a payment's" counted

- By my words file (l.848 to l.853 of zz_men.b7691.test.ts.txt): every kept thing whose owner is the man or whose id begins stack.<man>., that the table's drawnOnMove does not hide, and whose data.spot is not "pile". Each was measured as one stack's box.
- By name, from the kept print's B7542 DR lines (sums.b7694.txt beside this paper), MEASURED: stack.Vince.20; stack.Donnie.20, 21, 22, 23. They are the first one (Vince) and first four (Donnie) of each man's own 20 top-up stacks. From count 1 they are in the air from the man's point toward the middle (Vince's at x -0.035 m on count 23). So 19 of Vince's and 16 of Donnie's top-up stacks go to his pile, not 20.
- The other 2 (Vince) and 15 (Donnie) that stood in the column on count 0 are on no move and no line of the print names them: NOT READ by name. Donnie's 11 pad points "inside" on pose 0 are in one or more of those.

## (i) Whether a stack waiting at the man's point is drawn: BY FILE yes; NOT SEEN

- BY FILE, src/scenes/table/draw.ts l.1956 to l.1982: each thing of the list is drawn unless its where is "away" or it has no kind (l.1957), the shop draws it (l.1958), or drawnOnMove says hidden (l.1960, l.1961). No line skips where "man". With no answer from drawnOnMove it is drawn at the world's place (l.1963 to l.1965).
- BY FILE, src/scenes/table/onmove.ts: hidden is said in two places only: l.162, while his action is not yet written, and l.184, while a thing on a move WITH steps still stands. notOutYet is l.157. drawnOnMove gives null where there are no steps (l.38 to l.46, l.163 to l.164).
- BY FILE, src/scenes/table/money.ts l.116 to l.130 (bringStacks): each stack is made at holdPointOf(from) with where "man" and sent on a path with delayTicks 1 + n x 4.
- MEASURED in the kept print (the night as drawn, not my mix): on count 0 all 20 are hidden. From count 1 drawnOnMove answers null for every one of them on every count kept (Vince 1,864 lines, Donnie 1,595: none "on a move"). The waiting ones stand in the world at where "man", all at one place and one turn: -0.499, 0.940, 0.000 (Vince) and 0.497, 0.940, 0.000 (Donnie), on counts 1 to 78.
- RECKONED: that is 197 mm over the felt (a stack at rest on the felt has its middle at 0.743). Several at one place and turn would draw as one stack.
- MEASURED: the nearest pad point of his drawn hand is 123.6 to 208.8 mm from that box (Vince) and 143.6 to 371.8 mm (Donnie) over counts 1 to 78.
- So by file and print a stack is drawn in the air at the man's point, away from his hand, for 78 counts. Limits: no picture, so NOT SEEN; draw.ts read only at l.1950 to l.1982 and the 54 lines of one rg; de06a74e only; the first table's trees NOT READ. What the first table states (B7684 6: all at the hold, one stack in the hand, out at the let go) is what these lines do for a move WITH steps; in the night's print the top up has none, so those lines are not reached: RECKONED from onmove.ts l.38 to l.46 and the print; why no steps are given is NOT READ. Whether this is already inside a finding you hold I cannot say from my papers; I call it nothing new.

## (ii) ONE PAGE for Brandon's two answers

### A. If a hand at the pile is wanted

- What is left of mine for Vince's counts 18 to 23 is small. MEASURED: his let-go pose stands over bare felt (0 of 229 points over a stack at rest on any pose), and that bare felt is where his new stacks land: stack 21 lies on the felt from count 19 near -0.41, 0.05 and stack 22 on count 23 near -0.44, 0.02; his wrist on pose 5 is at -0.480, 0.059.
- The hand beside where they land, in mm: UNKNOWN from the kept prints (no line gives the pad points' places against a moving stack's box). RECKONED 40 to 140 mm: a box is 134.6 by 63.5 mm and 128 of 229 points lie under one on count 23.
- Poses: 4 and 5 for S5 (counts 16 to 23); pose 5 alone for S5h (from count 16).
- Against the 58.0 mm aim, SUM from the ways raised (53.7, 49.4, 41.5, 32.9, 24.9): the room is 4.3, 8.6, 16.5, 25.1, 33.1 mm. On the last two moves alone a shift of 58.2 mm fits if it lies along the way and 100.1 mm if square to it; over all five moves 87.6 and 193.0 mm.
- It ends counts 18 to 23 only. 17 more stacks land after count 23, one every 4 counts to count 107 in the air (MEASURED), into the hand of whatever he does next.
- Or nothing of mine and the table's form, which is my lean, binding nothing. The stacks are sent by the world from a point in the air whatever the hand does. If they leave from the hand at its let go (what the first table states for a move with steps, B7684 6; the top up has none in the night's print), none falls on a hand that is at the pile. Of mine then stays the raise (37.8 mm Vince, 46.9 Donnie at the pile pose) and S5h's schedule (whole on count 16).
- Whose files: src/scenes/table/money.ts, handsteps.ts, onmove.ts are the first table's. S5h: src/scenes/vince/built/played.ts and src/scenes/donnie/built/played.ts are mine by folder (B6419) and one hook in src/scenes/men/drawn.ts has no agent named (B7684 5). S5's clip: pipeline/blender/<man>/actions.json and the body files, the build team's by the kit.
- The ONE start that would read the mm, NOT granted: my words file with one block; prints only, seed 1987, rough. Lines beyond the 10,506 that stay: B7694 A, 48 lines: per man, S5 and S5h, counts 12 to 23: the least shift of the raised hand in the felt's plane, tried in 16 directions by whole mm to 200, that leaves 0 points inside a stack at rest, on its way or waiting, with the need taken anew there; B7694 AE, 2 lines: per man the largest shift by pose and the five wrist ways with it laid on, and a letter (G every way at or under 58.0; H over 58.0, none over 60; J over 60 or no shift to 200 clears).
- Forecast: Vince 60 to 140 mm on poses 4 and 5, letter H or J (J 55 in 100); Donnie 0 mm, G. 50 to 62 s, bound 90 s; lowest memory 6,250 to 6,420 MB, root 1,701; 1 row green, 0 red; print 10,556 lines.

### B. If hands keep off the piles

- As the night is drawn now both hands already keep off through the top up's 24 counts. MEASURED in the kept print: 0 pad points inside any stack of his on counts 0 to 23, both men. Each hand goes from home toward his pocket (posed steps 0 to 5) and is cut there by the call or ante (B7667 4).
- Where the hand could wait, as posed, MEASURED: at home, step 0: pads' middle -0.502, 0.763, 0.097, lowest pad point 8.8 mm over the felt (Vince); 0.536, 0.775, -0.031, 18.6 mm over (Donnie). Or at the pocket, posed step 6 (for Donnie taken as his lowest step, RECKONED): Vince's pads 34.6 mm over the felt's level, Donnie's 231.6 mm under it.
- What it does to the steps: none of S5 or S5h's five poses is drawn; no rise is needed; the 24 counts stay as they are. A hold at home is RECKONED one line each in the two played.ts (mine by folder, B6419; not read for this); the going to the pocket is as it stands and costs nothing of mine.
- What it does to the let go: there is none drawn. The clip's let go (step 16 Vince, 14 Donnie) is not reached in 24 counts and nothing reads it. The stacks then come with no hand, and where they come from is the table's form: today the point in the air (above).
- Not answered by it: the hand over his own pile in the push that follows (the grab steps of findings (b), (c), (d)). That is in the push clips' poses: pipeline/blender/<man>/actions.json and the body files, the build team's by the kit.
- UNKNOWN: whether a hand held at home stays clear of his stacks as they land on counts 4 to 135. Vince's nearest landing place is RECKONED 105 mm flat from his home pads' middle, and the hand is longer than that.
- The ONE start that would read it, NOT granted: my words file with one block; prints only, seed 1987, rough. Lines beyond the 10,506: B7694 H, 272 lines: per man, counts 0 to 135: with the hand held on posed step 0, pad points inside a stack at rest, on its way or waiting, and the least flat way from a pad point to a stack on the felt; B7694 HE, 2 lines: per man the counts with a point inside and a letter (G none; J any).
- Forecast: Vince J (60 in 100), first on counts 19 to 45; Donnie G to count 23 and UNKNOWN after. 50 to 62 s, bound 90 s; lowest memory 6,250 to 6,420 MB, root 1,701; 1 row green, 0 red; print 10,780 lines.
- Both starts fit one process of one words file if you want one start and not two: 322 lines more, 55 to 70 s, bound 90 s.

## NOT DONE by name

The read on 07307998; row 5's print; the names of the 2 (Vince) and 15 (Donnie) things in the column on count 0; a picture of the stack at the man's point; draw.ts beyond l.1950 to l.1982; handsteps.ts beyond l.255 to l.320; the first table's trees; the mm of a hand beside the landing; a hand held at home against the landing stacks; S6's wording; a row of the men's that pins 24; Donnie's stacks against a hand after count 23; the pack's record of actual triangles; any start; seeds 2 and 3; Sal's played.ts; any other test's body; the body's .glb; the reach drawn by the drawer against full piles; layOf's later ways for S5h; what stands 162 mm high in Vince's list; any of M1, M2, T1 to T3, S1 to S6 or S5h typed; any line under src, config or tests; a body file; the pack run; Blender; the six settings; a build; film; a browser; any fetch; any word to another builder, an owner, a reader or the clerk; anything inside references/approved; a headset; A4 to A8; any forecast for the 855; the held payments' rows; the line at onmove.ts 161, 162.

## Processes

date, df, free, pgrep, git status, rev-parse, log, merge-base, cat-file, diff --stat, ls-files, ls-remote, hash-object and the plumbing of seven pushes; git show three times, git diff --stat once and git ls-tree once on 07307998 (each failed, miss 1); cat, wc, rg, sed, awk, sort, uniq, cut, head, tail, ls on the named files and on my own prints, papers and words file. No start, no vitest, no esbuild, no python3, no throwaway copy under tests, no browser, no fetch. Printed lines were cut at 200 to 1,500 characters.
