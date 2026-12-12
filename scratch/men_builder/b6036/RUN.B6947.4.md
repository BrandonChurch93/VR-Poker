RUN.B6947.4 — W as a scratch trial on the lift: built, type checked, the probe read; STOPPED before the rail count
Written 4:58 AM MT, Dec 12. Root 1795 MB free now; lowest any run of (4) read: 1,795 MB. Paper: PAPER.B6947.3 at c94b55c6 (not rewritten).

MISSES FIRST
1. (W2) the wrist at 47,432 reads 100.2 mm over the felt; my forecast was between 102 and 112. Outside by 1.8 mm, on the LOW side: the hand comes down off the rail by 14.6 mm in that one clock step (114.8 to 100.2), and the step is 53.8 mm long (on the lift 51.9). I cannot call that the better side, so by B6891 and B6947 (4) I STOP. It is none of the five stops my paper names (no type error, no red, no tick under the drawn face, no plain line read, longest step 54.5 mm against 57). MEASURED.
   Cause, by the print (MEASURED) and by file (STATED by my reading of reach.ts): at 47,432 only 95 of 242 pad points are over the rail's ring and the lowest point is 1.0 mm over the felt at 476 mm out, so the felt, not the rail, sets the height there. My paper took the rail to set it for one step more.
2. (W1) 5 s against a forecast of 8 s; exit 0 as forecast. Better side.
3. The diff the paper gave as about 12 lines added, 1 changed is 17 added, 1 removed (5 of the 17 are comment lines). MEASURED by git diff --stat.

WHAT WAS DONE (MEASURED unless marked)
- W: d44115570bf5edc7a14d1d6ca1ccc3812bb97e38 on scratch/men_builder-b6947-W, parent 6e61bdeb (the lift). src/scenes/men/reach.ts alone. No new number. Pushed, read back by ls-remote.
- W with the readers: 7c19b4e425edeba5e1ec352f541ebe786496b79e on scratch/men_builder-b6947-W-readers = W + picks of 9fa14845, 1f97403f, da1d50ed, 8e1ccd60. Pushed, read back.
- (W1) 4:54:58 AM, 1,795 MB free at start and end: timeout 10 npx tsc --noEmit -p . : exit 0, 0 lines, 5 s. Type checked on d4411557 before the picks; NOT type checked on 7c19b4e4.
- (W2) 4:55:24 to 4:56:31 AM, 1,795 MB free at start and end: tests/men.heldpush.test.ts on 7c19b4e4: 1 passed, exit 0, 67 s (forecast 67 s).

(W2) READINGS, seed 2, Donnie's held call since 47,408, rough files
  tick      47,416  47,420  47,424  47,428  47,432  47,436  47,440  47,444
  forecast    58.0    99.8   117.3   114.8  102-112  97-104   94.5    91.9
  read        58.0    99.8   117.3   114.8   100.2    97.3    94.5    91.9     wrist, mm over the felt
  step read   50.5    42.7    54.5    51.8    53.8    52.0    52.1    52.2     mm in the clock step
- Donnie's longest step 54.5 mm at 47,424 (forecast 54.5, 53.5 to 55.5): as forecast. Bar of the row: 60 mm; it passed.
- Lowest pad point 13.0 mm over the felt's height on 47,424 to 47,431 (on the lift -5.8 and 0.5); 1.0 mm on 47,432 to 47,443 (on the lift 0.5).
- Pad points under the felt inside the rail: 0 of 242 on every tick printed. The two sum lines 0 of 25 and 0 of 38 of my forecast: the lines beginning HELD MORE are the same as on the lift (diff empty); I did not read them apart beyond that.
- Against the rail as drawn: 0 of 63 ticks, rough and film (on the lift 8 of 63, 47,424 to 47,431, 15.1 | 15.7 mm, 83 | 84 points): as forecast.
- All other lines of the print are the same as the lift's print of 10:51 (diff, clock lines aside).

NOT DONE by name
- (W3) the rail count on W (tests/men.padsin.test.ts, about 290 s): NOT STARTED. So on W: seeds 1987 and 3, Vince's held payments, every plain push, Vince's going home, the top ups: NOT READ.
- tests/men.reach and tests/men.wrists60 on W: not in (4), NOT READ.
- Film tier of my row on W; what is seen from a seat: NOT READ.

Scratch: not named, not offered, not laid. No bar, pin, limit, tick, seed or test of record changed. I call no bar MET.
