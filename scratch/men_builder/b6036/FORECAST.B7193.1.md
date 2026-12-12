# FORECAST.B7193.1 — the men's builder, on the lead's B7193 (1) to (4)

Written 1:46 PM MT, Dec 12, 2026, before any start. Root read 1,793 MB free at 1:44:28 PM (MEASURED). Checkout scratch/men_builder-b7162-top at 186b70d5, tree clean (MEASURED 1:43:05 PM).

C13, one correction line: RUN.B7162.2's "The top up before his call on seed 1987: its ticks are not in my prints" is wrong; my own print of Dec 12 under /dev/shm (b7056, probe.call.txt, an older trial base, rough) has them: his top up from tick 93,680 to 93,703, his call from 93,704. They are carried from that print into start 3, not read again before it.

## The starts, one process of the tree at a time, in this order
No start under 1,640 MB free on root; stop at 1,600 MB. Kept on root: 0 MB (prints go to /dev/shm; each throwaway copy under tests/ is removed at once). A dip of about 15 MB in a run, lowest about 1,778 MB. Bounds are my seconds + 60 s unless said. A start that ends by its bound alone goes once more at 1.5 times the bound (B6891 (6)).
Beside a run: the script's own read of root's free MB every 2 s; my drafting of the row's file under /dev/shm from a copy made before the first start. No git read and no other repo process beside a run.

1. (1) rough, seed 3, ticks 28,600 to 28,700, pads 28,620 to 28,652: throwaway copy tests/zz_men_b7193_r3.test.ts (my row of f7018a58, one line changed, its title). About 27 s, bound 60.
   Forecast: exit 0; 0 pad points under the rail's drawn face on 33 of 33 ticks on both rails; 0 under the felt; risen on steps 1 to 3; longest step of the right wrist 53 to 58 mm.
2. (1) rough, seed 1987 before his ante, ticks 68,290 to 68,350, pads 68,300 to 68,340: tests/zz_men_b7193_r1987.test.ts (six lines changed). About 56 s, bound 118.
   Forecast: exit 0; 0 points under on the top up's 24 of 24 ticks (68,312 to 68,335) and on the push's 5; in the idle (68,300 to 68,311) 1 to 3 points under by at most 2 mm on some or all of its 12 ticks (STATED by the first table's builder: 2 of 229), which is the idle the lead closed as found (B7182) and is no red of this list; longest step 53 to 58 mm.
3. (2) film, seed 1987 before his call, ticks 93,656 to 93,756, pads 93,668 to 93,708: tests/zz_men_b7193_call.test.ts (nine lines changed). About 76 s, bound 136.
   Forecast: exit 0; his top up on 93,680 to 93,703; 0 of 450 on its 24 of 24 ticks on both rails and on the call's 5; idle (93,668 to 93,679) 1 to 2 of 450 under by at most 0.3 mm; longest step 55 to 58 mm.
4. (3) only if 1 to 3 read 0 points under on every tick of the top ups: tests/men.topuprise.test.ts written as one commit over 186b70d5 on scratch/men_builder-b7162-top (my folder: tests/men*.test.ts), five rows, bars 0 points and the standing 60 mm, the idle left out by name. ONE start, the lead's bound 300 s. About 190 s (seed 3 film 26, seed 3 rough 26, seed 1987 film to tick 93,720 about 76, seed 1987 rough to 68,352 about 55, imports 5).
   Forecast: exit 0, 5 passed. No type check of the new file is granted; it is NOT DONE by name.
5 to 17. (4) once 4 is done: the thirteen other tests on the tip of the scratch branch (186b70d5 with the row's commit over it), shortest first, each one start: reach-aftertopup (5 s, bound 65), laughover (11, 71), reachjoins (26, 86), walk (48, 108), pacejoin (61, 121), breathact (71, 131), actlaugh (71, 132), laughbuild (137, 197), rowswhole (156, 216), sipcuts (246, 307), pacebefore (262, 323), joinread (414, 475), headdrawn (885, 946). Sum of my seconds on beff21c1: 2,392.72 s, about 40 minutes.
   Forecast: thirteen exit 0. Counts as on beff21c1 (2, 9, 2, 5, 3, 6, 2, 30, 3, 41 and 1 expected fail, 21, 3, 11 and 3 expected fail) or, where a test file of 0743e0b4's line has more or fewer rows than 47016648's, that file's own count: a differing count with exit 0 is printed as a miss of the forecast and the list goes on.

## Reds
None forecast. A pad point under on a tick of a top up (not the idle), a wrist over 60 mm, or an exit that is not 0 stops the list and is mailed at once with its line and number; nothing is mended.

## Standing
186b70d5 and the row's commit stay on scratch: not named, offered or laid; nothing called MET; 47016648 stays the named hash. No bar, pin, limit, tick, seed or test of record changed; no clip or body file changed.
