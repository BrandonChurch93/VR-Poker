# RUN.B7310.2 — the men's builder, on the lead's B7310 (1): tests/men.test.ts on de06a74e, ONE start

Clock read 6:32:01 PM MT, Dec 12, 2026 (taken from the clock by the script that wrote this line). Root 1792 MB free, memory's available column 7028 MB (MEASURED by the same script). Checkout scratch/men_builder-b7162-top at de06a74e, git status 0 lines. No process of the tree is on. Forecast: FORECAST.B7310.1 (05a272f7), pushed 6:28:20 PM, before the start at 6:28:25 PM.

## Misses first
1. No red and no forecast line fell. Lowest root read 1,780 MB for a forecast of 1,778 (better side).
2. The forecast named no number for the nights' ticks, the face's row changes and the looks; each reads the same as my Dec 11 print on d4656fd4, to the letter.
3. For item 3 I made a view copy of f7018a58's probe row under /dev/shm (heldpush.f701.view.txt, 19,637 bytes, not under the tree); it is kept, nothing removed.

## By file before the start (B7310 (2); MEASURED 6:27 PM)
tests/men.test.ts on de06a74e: 799 lines, 5 groups, 27 rows, 0 marked to fail, 0 skipped; the same bytes as on 0743e0b4, 47016648 and d4656fd4. Rows red by name in its own words: none. Line 418: it("every action of the game a happening asks for starts on the next puppet step", …).

## The start (MEASURED)
NO_COLOR=1 timeout 350 npx vitest run --project unit tests/men.test.ts, 6:28:25 to 6:31:25 PM, 180.74 s (the runner's own line 178.88 s), exit 0. Gate read before: root 1,792 MB, memory 7,022 MB. Lowest root 1,780 MB, lowest memory 6,578 MB; after 1,792 and 7,039 MB. Print /dev/shm/men_builder-b6106/b7272/mentest.txt.
27 passed, 0 failed, 0 marked to fail (27). No failed row.
Printed counts:
- night 1987: 114,162 ticks; changes of state between two puppet steps, his inbox and his face's row left out, 0; changes of his face's row between two puppet steps 507.
- night 2: 67,300 ticks; 0; 292.
- night 3: 96,654 ticks; 0; 383.
- Acts (seeds 1987, 2, 3, silent lengths): 10 lines with an act begun; done on the step read in 7; not done in 3, each with an action of the game on that step (seed 2 tick 55,544 Donnie D2.78; seed 3 ticks 55,520 and 78,420 Sal D2.10 and D2.38); with no action of the game on that step 0.
- Looks at the seat on puppet steps in 40 s, the hand still / moving: 572 / 807 over all steps, 261 / 496 outside his own rows.
Set beside my print of the same file on d4656fd4 (Dec 11), outside seconds and ms: the "Start at" line alone differs.

## What it tells and what it does not, in my words
The trial breaks none of the file's 27 rows, and no printed count of the three nights moved from an older line's without the rise. It does not say the rise is right: no row of this file reads a pad or the rail. T5 and T7 are not told by it and stay NOT MET by name.

## Item 3, the two UNKNOWN, by file (B7310 (4))
- f7018a58's probe row, tests/men.heldpush.test.ts (256 lines), seats both men and reads the pads of "const WHO: Man" ("Vince" | "Donnie"): it takes Donnie by that name, with SEED, FROM, TO, PADS_FROM, PADS_TO beside it (6 lines and the title).
- The first tick of his top up on seed 2: 47,384, STATED in that file's head (the first table's builder's, on 993a2475, carried by the lead); his call since 47,408 is MEASURED by my rail count on 8ccf9448. On de06a74e's line: NOT READ.
- Still UNKNOWN: how my copies of today printed the risen mark (it is in those copies' changed lines, which are gone with the copies; the word "risen" is not in f7018a58's row).

## NOT DONE, by name
Items 2 and 3 of PAPER.B7294.1 (not granted); A4 to A8; any forecast for the 855; any start on 186b70d5 or 07307998.

## Standing
Nothing called MET; nothing named, offered or laid. de06a74e and 186b70d5 stay scratch; 47016648 stays the named hash. Vince's two rows of tests/men.pacestep.test.ts stay red by name. No bar, pin, limit, tick, seed or test of record changed; the words at line 418 stay; no clip or body file changed; no rebase; no fetch; nothing sent to another builder. Headset: UNKNOWN.
