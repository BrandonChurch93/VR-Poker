# B6166 (3): the hold BEFORE and AFTER the lift at the touch, and whether the home pose stands alone. Words and forecast, pushed before the run
Tree: the join as it stands (6a6963ec with the table owner's keysend.ts of 7ed25e2f laid over in the working tree alone), and ONE
line of src/scenes/sal/built/man.ts changed in the working tree alone, put back after the run, in no commit of code and offered to
no one. Line 2387, `liftBlendClearance(servePlan.side);`, becomes on the same line: a call of a hook the test sets
(`globalThis.__b6166?.("before")`), the lift as it is, the hook again ("after"). With no hook set the line does what it did. The
hook reads the right hold's place and the lift's tips; reading a place brings the bones' world matrices up to date and writes no
bone's turn or place. THE CHECK THAT NO POSE CHANGES, named before the run: the eight runs' (m1) and (p1) numbers come again the
same as the B6159 print's to 0.1 mm.
Command: `PL_SEED=<n> PL_TIER=<rough|film> npx vitest run tests/zz.b6166.l.test.ts --project unit`; nights 3, 7, 11, 12; rough, then
film; one process at a time; no draw. Scratch test, runner and the one line as a patch: agent/sal2-scratch-b6135-print.
WHAT IS PRINTED at the touch (age 28): the hold before the lift, after the lift, and as drawn at the end of drawAt, each less its
aim; THE LIFT'S SIZE = the hold after less the hold before, in height, flat, and in all; the lowest tip over the felt before and
after; whether the line was run at all on that tick. And from drawAt's own answer: the performance he is posed from (`now`), and
`mix` (null: that pose alone; else the pose under and each pose laid over with its weight).
THE NUMBER I HOLD AGAINST B6166 (4)'s 20 mm, named before the run: THE LIFT'S SIZE IN HEIGHT (the smaller of height and in all).
FORECAST (mm), the same for rough and film to 0.1 (the bones do not know the tier):
| night | the lift in height | in all | the hold before the lift, over its aim in height | flat from the aim before |
|---|---|---|---|---|
| 3 | 17 to 24 (reckoned 20.3) | 18 to 26 | 5 to 12 | 24 to 30 short |
| 7 | 28.3 to 30.3 | 29.9 to 31.9 | 0.0 to 1.0 | 0.0 to 1.0 |
| 11 | UNKNOWN: he is "idle" at the touch; the line may not be run on that tick. If run, 30 to 38 | | | |
| 12 | 27.2 to 29.2 | 29.1 to 31.1 | 0.0 to 1.0 | 0.0 to 1.0 |
Why night 3 is less: the keys are beyond his arm there (section 21), so before the lift the hold stops short on the line from his
shoulder down to the aim and stands over the aim already; reckoned from the kept shoulder (-356.2, 954.6, -572.6), the drawn hold
(-13.0, 781.2, -86.3) and the lift keeping the hold's distance from the shoulder. So I FORECAST THAT (3) MAY READ UNDER 20 mm ON
NIGHT 3 and that night 11 may not be read: either way I stop at (3) and mail, as B6166 (4) says.
- The lowest tip before the lift: 21 to 30 mm UNDER the felt on nights 7, 12; after: 5.3, 7.0, 6.8 over (3, 7, 12), as printed.
- The hold as drawn the same as after the lift to 0.1 mm (nothing after the lift moves it).
- The home pose: `now` is sal.action.idle-at-the-table.1 on all four nights at the touch; `mix` null on nights 7 and 12; on nights
  3 and 11 UNKNOWN (what he did just before is not known to me).
- Every run exit 0; (m1) and (p1) the same as B6159's to 0.1 mm.
- Disk: 1,631 MB before; no lower than 1,610 in any run; read before every run, each run's low printed (read every 2 s).
