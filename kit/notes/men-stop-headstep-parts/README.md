# What turns Sal's head on the step his laugh is stopped, by part (the lead's B4560 (3))

Written Tue Dec  8 21:32:02 MST 2026 (Mountain Time). A print: no mend, no bar moved, no game file changed.

HOW (MEASURED unless marked):
- Tree: a local merge (never pushed) of agent/men-breath-act cf314303 with agent/whole-game-upper cacd6ae6 as fetched
  at 9:11 PM; the rough man; the probe is zz_stopparts.test.ts.txt beside this note (run as tests/zz_stopparts.test.ts,
  285 s, not committed as a test).
- Rows: the harness of tests/scene.sal.laugh-stop-headstep.test.ts (a night at rest, the row said, the puppet itself
  begins and stops the laugh), drawn on every tick. Nights: night.first, the list read, autoplay, drawn on puppet steps.
- The head is body.mount in the room; a turn is the angle between two puppet steps (4 ticks).
- Each event is walked anew five times: W whole; C whole with W's own faces handed back (control, the same as W on
  every event); A with laughOver false (no laugh laid over); H with the face's head and shoulders held as on the step
  before the stop; AH both.
- "the clip's step": the stopped clip posed alone (man.pose), its step on the stop to the next.

THE STOP'S STEP BY PART (rad):

| event | W whole | A: no overlay (what the face's head lets go) | H: face held (what the overlay turns) | AH: neither (the mix out of the stopped clip) | the face's pitch moves | the clip's own next step |
|---|---|---|---|---|---|---|
| B2.r01, rows seed 5, tick 4,252 | 0.3927 | 0.1670 | 0.2360 | 0.0016 | 0.1681 | laugh.2 11 to 12: 0.2360 |
| B2.r01, night seed 1987, tick 40,956 | 0.4256 | 0.1833 | 0.2411 | 0.0016 | 0.1832 | laugh.2 11 to 12: 0.2360 |
| F1.04, rows seed 1987, tick 4,372 | 0.3030 | 0.1160 | 0.1885 | 0.0015 | 0.1145 | laugh.2 18 to 19: 0.1885 |
| D2.106, rows seed 5, tick 4,220 | 0.1987 | 0.1987 | 0.0047 | 0.0047 | 0.1746 | laugh.2 6 to 7: 0.0175 (nothing laid) |
| D2.106, night seed 5, tick 56,204 | 0.3030 | 0.3030 | 0.0047 | 0.0047 | 0.3030 | laugh.2 6 to 7: 0.0175 (nothing laid) |
| G5.r01, rows seed 1987, tick 4,352 | 0.2468 | 0.2414 | 0.0005 | 0.0055 | 0.2468 | laugh.2 13 to 14: 0.0000 |
| D2.38, rows seed 1987, tick 4,252 | 0.2031 | 0.2669 | 0.0751 | 0.0042 | 0.2712 | act.D2.38.1 14 to 15: 0.0754 |

WHAT THE TABLE READS:
1. The mix out of the stopped clip turns the head 0.0015 to 0.0055 rad on the stop's step (the next action is laid
   over the stopped pose by 0.022 on that step, 0.090, 0.200, 0.342, 0.500 on the next). It is not the mover.
2. The face's head: the pitch the face player gives (src/faces/face.ts, faceAt) stands at -0.1396 to -0.4534 rad on the step before the stop, while
   he laughs and is 0.1145 to 0.3030 rad nearer level on the stop's step, in ONE puppet step; after it, it moves by
   0.002 to 0.062 a step (the series by tick is in parts.rough.txt). With the face's head held (H) G5.r01 turns 0.0005, D2.106 0.0047, D2.38 0.0751. This is the
   whole of G5.r01 and D2.106 (with and without the overlay), and 0.12 to 0.18 of B2.r01 and F1.04.
3. The overlay: on the stop's step the laugh is laid over in full (size 1.000) at the clip's NEXT step, so the head
   rides the clip's own step: H equals the clip's own step to 4 places on B2.r01 (0.2360) and F1.04 (0.1885). The
   same clip step would have turned the head by as much had the laugh gone on. On D2.38 W (0.2031) is smaller than A
   (0.2669): there the overlay's turn (H 0.0751) takes from the face's, it does not add.
4. Over 0.30 rad are the events where 2 and 3 fall on the same step (B2.r01: 0.1670 and 0.2360; F1.04: 0.1160 and
   0.1885), and one where 2 alone is 0.3030 (D2.106 in the night seed 5).

MY READING OF 2 (STATED from the code, not isolated by a probe; the file is the faces' owner's): src/faces/face.ts
lines 163 to 215 hold the head's whole downward pitch under a cap while he laughs (LAUGH_DOWN_HEAD_PITCH_CAP_BY_MAN,
Sal -2.0 degrees), eased in and out over 16 ticks at the two ends of the laugh's window (actionSince to actionUntil).
A laugh the puppet stops before its run's end leaves the window before the ease out begins: the cap goes from full
to none between two steps.

Against the first print (kit/notes/men-stop-headstep): D2.106 rows reads 0.1987 here on the stop's step; the 0.2487
there is the largest step in the 20 ticks after (the third step of the window here). D2.38 rows 0.2031 here, 0.2043
there (another tree: the merge with bacbade6).
