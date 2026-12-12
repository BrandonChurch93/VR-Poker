RUN.B6914.2: the lift L-b as a scratch trial, what its six starts read
The men's builder. Clock read 3:18 AM MT, Dec 12 (TZ=America/Boise date). Root read 1796 MB free on /; 1,796 MB before each of the six starts, lowest 1,796. Forecast first: FORECAST.B6914.2 (holds 5e7c2d0b), pushed before the first start.

MISSES FIRST
1. No red. No start ended by its bound; B6914 (4) was not used.
2. A miss of my forecast's words, not of a reading: for (L3) I wrote "about 52.5 mm" as the longest step of a way in. That is my row's number. tests/men.reach prints 53.9 / 53.7 mm (Vince) and 55.5 / 55.5 mm (Donnie), and they read the same as on way one. MEASURED.
3. A thing my forecast did not say: (L3) to (L6) ran on the readers' branch 9fa14845 (the lift and my print's 45 lines over it), not on the lift's commit alone. src/scenes/men/reach.ts is the same file on both; tests/men.reach.test.ts and tests/men.wrists60.test.ts are not touched by either. MEASURED by git.
4. tests/men.reach does not see the lift at all: every line of its print but the three of the clock is the same as on way one (diff 0 lines of 187). So its 10 passed says the lift broke nothing it reads; it does not say the lift works. Only my print says that, and on one payment. MEASURED.
5. The count over the three nights on the lift is NOT DONE (not in the granted list). So Vince's six plain dips and five of the six held payments are NOT READ on the lift.

WHAT IS BUILT (MEASURED by git)
The lift: 6e61bdebb30922e6add178f85b6ef83b15e3b484, branch scratch/men_builder-b6914-lift, parent 37c5b713 (my side of way one). src/scenes/men/reach.ts alone, 29 added, 2 removed. Trailer once. references/approved 0 lines.
Its reader: 9fa148456ec028dbccc3a879505fdab203e32fab, branch scratch/men_builder-b6914-lift-readers, parent 6e61bdeb. tests/men.heldpush.test.ts alone (the PADS lines of 66377daf).
Both pushed, read back by ls-remote. Tree clean (git status 0 lines).

WHAT EACH START READ (all MEASURED; one process at a time)
(L1) 3:03:03 AM, type check: exit 0, 0 lines, 5 s (forecast 8).
(L2) 3:03:28 AM, my row with the print, seed 2: 1 passed, 69 s (forecast 68). The giver's touch 47,444, let go 47,468, as forecast. Ticks with a pad point under the felt inside the rail: 0 of 25 inside the window, 0 of 38 outside (was 16 of 38). On 47,428 to 47,443 the lowest pad point reads 0.5 mm over the felt (was 4.7, 3.4, 1.8, 0.3 mm under). The wrist is higher by 5.2, 3.9, 2.3, 0.8 mm on those four steps, as forecast; every other tick of the print reads the same as at 2:39 AM (17 lines differ: 16 ticks and the sum). Donnie R's longest step 52.2 mm (was 52.1), no OVER line. HELD MORE more 0 twice.
(L3) 3:04:57 AM, tests/men.reach.test.ts: 10 passed, 327 s (forecast 324). The same print as on way one, line for line: pads under while the hand has a stack 0 and 0; wrist steps over 60 mm on ways in 0 of 619 and 0 of 1,070; nearest pad at the touch 28.0 / 27.7 and 18.9 / 19.0 mm; HELD MORE more 0 on 28 of 28 lines.
(L4) 3:10:42 AM, men.wrists60 seed 2: 1 passed, 5 skipped, 103 s (forecast 100); last tick 71,492; 58.6, 57.8, 58.5, 55.6 mm; no OVER; same print as at 2:28 AM.
(L5) 3:12:30 AM, seed 3: 1 passed, 5 skipped, 145 s (forecast 145); last tick 101,814; 59.1, 57.8, 59.2, 57.7 mm; no OVER; same print.
(L6) 3:15:00 AM, seed 1987: 1 passed, 5 skipped, 170 s (forecast 172); last tick 122,309; 59.2, 57.8, 58.4, 55.6 mm; no OVER; same print.
819 s of starts in all (forecast 792). 0 MB on root.

FOUND, NOT MENDED
(a) The wrist's height over the felt on Donnie's way in of seed 2 now reads, step by step from 47,420: 99.8, 98.5, 102.3, 99.7, 96.8, 94.0, 91.9 mm. On way one it read 99.8, 98.5, 97.1, 95.8, 94.5, 93.2, 91.9: an even fall. The lift puts a rise of 3.8 mm in one step at 47,428 and then a fall. MEASURED. Whether that is seen as a bump is NOT READ (no drawn look read).
(b) The rail's ring. On 47,420 to 47,423 the lowest pad point is 6.6 mm under the felt's height at 632 mm out, and on 47,424 to 47,427 5.8 mm under at 579 mm out. The lift does not change them (they are outside the 529 mm the helper and the lift read). MEASURED. By the reach's own model of the table (reach.ts topUnder: the top is 12 mm over the felt from 517 to 600 mm out) the point at 579 mm is about 17.8 mm under the rail's top: STATED by the file. The rail's drawn shape is NOT READ; what is seen there is UNKNOWN. A wider lift by the reach's own padsShort (the ring included) stays on paper for your word.
(c) Vince's six plain dips: cause NOT READ; on the lift NOT READ.

WHAT I WOULD ASK, in the order I would take it
1. The count on the lift: tests/men.padsin.test.ts over 6e61bdeb on a scratch branch (the two files of fe7fa5a5, nothing else), one start, forecast 271 s, bound 339 s. My forecast: a pad under the felt before the first touch on 0 of 308 pushes (was 12), 0 ticks for Vince and Donnie (were 52 and 28); 7 in 10, the doubt being Vince's six, whose cause I have not read.
2. Your word on (b): wider lift on paper only, or a trial.
3. Your word on (a): leave, or ease the rise over the step before (paper first).

GUARD: B6914 against my papers: no hash, count or name differs.

NOT DONE by name: the count on the lift; the cause of Vince's six plain dips; the count on 993a2475 and on 0743e0b4; the rail's drawn shape against the pads; my print tick by tick on the other five held payments; men.wrists60 whole in one start; men.rowswhole on the lift; the film tier of my row; standing way one on 0743e0b4 with the print lines out (971 s by PAPER.B6914, not started); the five counts on any way-one commit or on the lift.

THE FIVE COUNTS (carried, not read again; not read on any trial hash of mine nor on 993a2475): feff06f0 and 4c45e1e9: 24, 24, 40, 41, 40; fc51f11b: 27, 27, 40, 41, 40; c6abe358 and f0ce806f: 27, 27, 68, 65, 68.

STANDING: the lift (6e61bdeb) and its reader (9fa14845) are scratch trials: not named, not offered, not laid. Way one is a scratch trial on both sides (his 6416aa46, my 37c5b713). R2 stays on scratch (e9a41626, 058b0574). 02c9d4bd, 66377daf, fe7fa5a5 are scratch prints and a count; d4656fd4, c54c2f83, bb594215 scratch trials. Nothing is offered, joined or laid. I call no bar MET. The scratch print lines (HELD MORE in reach.ts; PADS in my row) come out before anything is offered. Way two and R1 on paper; R3 put aside; L1, the wider line and L-a on paper. The words of tests/men.test.ts 418 stay as they are, yours to rule. Trial 0c1b8ec2: no more runs. One mail went to the first table's builder at 2:11 AM as granted and nothing since; nothing to the joiner or to Sal's scene's builder; nothing written to his branch. No bar, pin, limit, tick, seed, helper or test of record is changed. T5 and T7 stay NOT MET by name. Headset: UNKNOWN by name. The browser files beyond tests/table.wholehand.browser and tests/scene.sal.collar.browser stay UNKNOWN by name until the third reader's next whole read after a laying; the tree is not read. Vince's lean back after his raise, the drawn look of the ride, and the landing's sound stay NOT READ by name. The joined line reads 0743e0b4 by ls-remote at 3:17 AM.
