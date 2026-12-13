# PAPER.B7672.4 — B7672 (4) the three reads, (5) NO START: the squeeze is answered by file, (6) the four answers on paper

Clock read 7:04:45 AM MT, Sunday December 13, by the men's builder. Checkout de06a74e, tree clean. Root 1716 MB free, memory's available column 6854 MB, pgrep 0. NO start, no parse, no throwaway copy under tests. Forecasts pushed first: FORECAST.B7672.1 (16648e3a), .2 (2315d40a), .3 (6db117ef).
Labels: BY FILE (read, not typed), MEASURED (my kept print of B7662's one start), SUM (python3 over that print; sums.b7672.txt beside this), STATED, RECKONED, NOT READ. Nothing MET, nothing chosen. Headset: UNKNOWN by name; the emulator is not a headset.

## Misses first

- Forecast miss, the one that rules the start: FORECAST.B7672.1 said the reads would NOT show a pose held four counts under a squeeze. They show it (point 5). So by B7672 (5) there is NO start and I made none.
- Forecast misses beside it: the rg of (b2) found 2 lines (I said 3 to 30). My two played.ts hold no kEff and no squeeze. The 24 is not a number on system.ts l.460 to l.560: it is the ticks a caller hands in. actions.ts l.70 to l.110 hold the run's rule and the pushes' least ticks, not each action's length.
- A reckoning of mine falls by the read: PAPER.B7667.1 (3) said a rounder back takes "a change in the pack's script". By rough_pack.mjs it takes a change in the PLAN's json the script is handed, and no line of the script (point 13). B7672 (2) carries my old words; my paper of today stands.
- C67, on PAPER.B7667.1 (not rewritten): its processes line says python3 "three times on my own print and paper"; it was twice, on my print. Its "2.25 ticks a step" for Sal in (10) is RECKONED and was not labelled; by l.174 it is the squeeze's ticks over the let-go step (52 over 24, 2.17, RECKONED from handsteps.ts l.276 to l.284).
- Lines cut by width on my screen (cut -c): system.ts and actions.ts at 330, rough_pack.mjs at 260 and its rg at 240; rough_pack.mjs l.386 and l.436 were longer and their ends are NOT READ.
- Guard: no hash, count or name of B7672 differs from my paper but the one above.

## The reads (BY FILE)

1. (b1) Sal, handsteps.ts l.173 to l.183: kEff = the smaller of k and squeezeTicks / letGoStep (a part number of ticks a clip step); touch and let go = the action's start + floor(step x kEff); holdAt samples the hand's track by tick with kEff (sampleTrack, NOT READ). It moves the MARKS and the held thing's track. No line here draws a pose.
2. (b2) Mine: performanceAt(s, tick, k, names) hands k to drawnAt(BOOK, s, tick, k, names), which is made in src/scenes/men/drawn.ts (Vince's played.ts l.5, l.176; Donnie's l.5, l.165). That file is not in my three folders and not in the grant: NOT READ. BOOK.ownStepOf reads PUSH_STEPS, push clips only.
3. (c) system.ts l.519: engineTicks = the larger of k and floor(ticks / k) x k, where ticks is what the caller gave, else the action's own seconds. l.521 to l.524: squeezed = ticks given and fewer than the action's own; then actionUntil = T + engineTicks. l.541: busyUntil = T + busyTicks for a game action. l.546 to l.550 (B520 (2)): for a man with clipSteps the action lasts steps x k, "busyUntil is not moved". l.508 to l.510: "a man with clipSteps draws his performance at its own length".
4. (c) actions.ts l.76 to l.82: a run of the game's actions on one tick takes the seconds of the LAST of them; "the run is squeezed to fit, each action by its share". l.84 to l.96 (B752): "The pose is drawn on puppet steps; a release's mark stands on the tick its key is reached. In few ticks the toss's lift and drop fall between two drawn steps", MEASURED there for Donnie's raise "squeezed with a top up to 28 ticks"; the cure ruled was another variant (PUSH_LEAST_TICKS, pushVariantFor), "MEASURED over the three men by tests/men.squeeze.test.ts".

## (5) NO START: the squeeze is answered by file

5. The reads show that under a squeeze a pose is still held from puppet step to puppet step: the words of actions.ts l.85 to l.87; every length floored to whole puppet steps (system.ts l.519, l.549); my men's clips not squeezed at all but drawn at their own pace and cut (l.508 to l.510, l.546 to l.550); Sal's squeeze moving marks, not poses (point 1). A puppet step is 4 ticks (MEASURED, line K) and my print has the wrist moving on one count in four.
6. So my kept sums of PAPER.B7667.1 (14) are the answer: a top-up clip squeezed as Sal's is, drawn on puppet steps, moves the wrist 129.7 mm in one count for Vince (four counts over 60) and 137.6 for Donnie (four over 60) under reading A, 194.0 and 178.5 under B, against the STATED 60. The squeeze falls as a cure by itself on my two men.
7. Its limit: this is shown by a comment's words, by the sums of system.ts and by my print, NOT by the drawer's own lines. drawnAt, its mix and sampleTrack are NOT READ.

## (6) (i) The rule of the 24

8. BY FILE: the 24 is the top up's share of a run of two, floored to whole puppet steps (system.ts l.519), and it is the tick the PAYMENT begins on. The top up's own action runs on to steps x 4 (l.549: 104 ticks Vince, 84 Donnie, SUM) and is cut where the payment starts. The share's own sum, where the caller reckons 24, is not on the lines read: NOT READ.
9. Whose: src/scenes/sal/puppet/system.ts and actions.ts lie under src/scenes/sal, one of my three folders, and by B6419 are changed only by the one builder the lead names. system.ts l.473 names "Sal's scene's second builder" for its line.
10. Rows of tests, by name only, no body read: tests/scene.sal.ended-pace (system.ts l.475); tests/men.squeeze.test.ts (actions.ts l.92); and the seven titles of RUN.B7662.3: tests/men.reach-aftertopup.test.ts 34, 38; tests/men.topuprise.test.ts 238, 239, 243, 247, 265 (three carry 24-count spans). Which row pins the number 24: NOT READ.

## (6) (ii) menTopUp 200

11. NOT READ. It is on none of the granted lines; I opened nothing for it. The read is asked in (16 e).

## (6) (iii) Ways to bring a man's hand to his pile inside a top up before a payment (each a FORECAST; SUM over the posed lines P; none typed, none chosen)

12. The posed wrist's path: home to the pocket step 256.5 mm (Vince) and 229.9 (Donnie); on to the let go 301.5 and 378.3; home STRAIGHT to the let-go pose 195.3 and 194.2.
- S1, the squeeze on puppet steps: falls (point 6). Touches both played.ts, src/scenes/men/drawn.ts, the top up's own table (B7667 (5)).
- S2, the squeeze with a pose on every count: 34.9 and 34.8 mm (reading A). Touches the puppet's step or the drawer's mix (system.ts, drawn.ts), and whatever reads puppet steps in src/faces and src/talk (NOT READ; by B6323 it then stays paper). Rows: tests/men.pacestep (Vince's two red), men.squeeze, scene.sal.ended-pace and every row that reads a pose inside a top up; count UNKNOWN. The largest change of the six.
- S3, the run not squeezed (the top up whole, 104 and 84 ticks): as posed 49.9 and 56.4, pocket and pile both drawn. It moves every tick of the night after 38,868, against the standing rule that no tick is changed.
- S4, the front cut (the last six steps to the let go on the six puppet steps): after the entry 50.0 and 56.1 at most; the entry itself 182.0 and 132.1 in one count unless the drawer's mix spreads it (NOT READ); Donnie's pads lie 154.3 to 34.0 mm under the felt's level on all six (he comes up at the table's edge). Touches both played.ts and drawn.ts.
- S5, a short clip of its own, six poses, home straight to the pile, no pocket, played only when the top up is squeezed in a run: 39.1 mm a pose (Vince) and 38.8 (Donnie) over five moves, under the STATED 60 with a pose held four counts as now; no tick moved. Touches each man's actions file and built tables (a body file made again, time UNKNOWN), both played.ts (to pick it; whether his slice holds the ticks given for the action he is in is NOT READ), the top up's own table. The stacks are then made at rest as the first table's forecast has it (B7667 (6)). The pose at the pile must stand over the felt: as posed today the pads are 37.3 and 34.0 mm under its level there. Rows: the seven titles, and rows pinning the body files' clip counts (UNKNOWN).
- S6, nothing in the top up: the hand is at his pile only at the payment's grab, as the lead's lean of B7662 (8) has it. Touches nothing of mine. Findings (a) and (b) stand as they are.
- Which I would take: S5 if a hand at the pile inside the top up is wanted; S6 if it is not. That is Brandon's and the lead's, and not made.

## (6) (iv) A rounder back of Donnie's rough hand (BY FILE, rough_pack.mjs 466 lines; 150 read)

13. The pack (l.12 to l.17, l.265 to l.300) thins each part to the count the PLAN gives it with meshoptimizer; "corners are never moved, each kept corner keeps its own place, normal, UV, joints and weights". No normal is made anew. Parts going into a painted mesh are welded by place and normal before the thinning (l.287 to l.293). Normals weigh 0.5 in what a collapse costs (plan.normalWeight, l.267), "so a fold (a lapel, a collar, a knuckle) is given up last"; the error allowed is own.greatestError, else the plan's, else 0.05 (l.300).
14. So a flat back is few kept triangles on the hand's part, RECKONED: the count the plan gives Donnie's hands. A rounder one takes, in the plan's json and in no line of the script: a larger count for the hand's part (l.350, m.parts), or a smaller greatestError or larger normalWeight for it. The plan's file, its name and the hand's count: NOT READ (asked, 16 g).
15. What it is held by: the share, l.6 to l.10: 2 draws in the main pass, 1 in the shadow pass, under 10,000 triangles with both passes counted (config/showcase.json budgets.rough.shares.eachMan.body, counted by pipeline/look/bench/whole_game_join1/drawlines.mjs); the tool exits 1 over the limit, so triangles given to the hand come off another part. 65,535 corners a mesh (l.361). Which rows of tests pin these: NOT READ. Of my own counts, Donnie's 242 pad points move if the hand's kept corners change (RECKONED). Bound for a body file made again: only the pack runs (the Blender build's file stays as it is, l.4 and l.13); its time is UNKNOWN, never run by me; I would bound it at 84 s, one process. Not a make. The light's builder's one flat tone at red 168 to 170 is STATED to me.

## ASKED, reads only, each named with every line it prints

16. (d) src/scenes/men/drawn.ts: wc -l (1 line); one rg -n for drawnAt|mix|floor (its matching lines with numbers, cut at 220 characters); then up to 120 lines named in a pushed line first. It settles point 7 and S4's entry. (e) config/showcase.json l.596 to l.612, and one rg -n for menTopUp over src, tests and config (matching lines with numbers, cut at 220). (f) one rg -n for runMostSeconds over src (matching lines with numbers), then up to 60 lines named first: where the 24 is reckoned. (g) ls pipeline/blender (names alone), then Donnie's plan json whole if 150 lines or fewer, else one rg -n for hand in it.
17. No start is asked. If the lead wants one: S5 posed on paper needs none; the squeeze start of PAPER.B7667.1 (19) to (23) is WITHDRAWN by me as answered.

## Processes named

date, df, free, pgrep, git status, rev-parse, branch, ls-remote, hash-object and the plumbing for four pushes; cat of my own paper; sed five times on the named lines (handsteps.ts; Vince's and Donnie's played.ts, two ranges each in one command; system.ts; actions.ts) and three ranges of rough_pack.mjs; wc -l on the two played.ts and on rough_pack.mjs; rg twice (b2; a), each to a print in /dev/shm; tee, cut, grep, head on my prints; python3 once on my own print (sum.b7672.txt). No start, no parse, no browser, no fetch.

## NOT DONE by name

Any start; the squeeze start; src/scenes/men/drawn.ts, sampleTrack and Sal's played.ts; where a run's share is reckoned and which row pins 24; menTopUp 200; the plan's json, the hand's count in it and the body's .glb; the ends of rough_pack.mjs l.386 and l.436; which rows pin the rough body's counts; the pack's time; the bodies of the seven titles' tests; the last 3 lines of B7667's search (ii); whether the table asks my giver for a top up's stacks; the reach drawn again against full piles; a start with the ramp; what stands 162 mm high in Vince's list; any of the ways typed; any line under src, config or tests; a body file made; a picture; a build; film; a browser; any fetch; any word to another builder, a reader or the clerk; anything inside references/approved; a headset.

Nothing named, offered or laid. No bar MET. A read on scratch calls nothing MET. None of the ways is chosen. The 60 mm bar stays STATED.
