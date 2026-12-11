# B6429 (2), (3): the collars kept over the measure, at the keys' lines of man.ts alone. Bars in words and forecast, pushed BEFORE the build

Stamped 12:36 PM MT, Dec 11 (the clock read in the command that wrote this line). The lead's word: B6429 (2) YES, I am the one builder named for
this change (STATED). A scratch commit on a branch of my own (parent 6a6963ec), not offered, not laid, named to no one but the lead.
Free disk 1,576 MB; logs under /dev/shm; nothing new on root but the commit.

## The change, in words

src/scenes/sal/built/man.ts, the keys' lines alone (1993, 1994 on 6a6963ec): the turns of the two collars (shoulder_L, shoulder_R) are kept
before `serveRig.measureRestShoulders()` and put back after it (with their own matrices), so the measure leaves the body as it was posed.
keysPlanAt is given the same measured shoulders as today. serve.ts is not touched; no other line of man.ts; no test's line.
Read by files before the build (MEASURED, grep): the arm's rig itself puts the collar to its rest turn where it works (serve.ts 2215, in
applyArm). So on ticks where a plan follows, the collar is at rest again inside the rig, as today; what changes there is the place the keys'
part starts from (man.ts 2364 reads the hold before the rig: today with the collar at rest, after the change as posed).

## Bars (B6173 (7))

B1. On the action's first tick on nights 11, 14, 16, 27 the hold's step is 30 mm or less (today 356.2, 385.1, 261.4, 297.1 mm).
B2. No move over 1 mm lies between man.ts:1993 and the measure's return on any tick probed, on all six nights.
B3. Nights 21 and 13 (72 ticks): every figure of the probe at ages 16, 24, 28, 44, 56 and on the five ticks about the start within 0.1 mm of today's.
B4. No row green today turns red: (i) on 11, 14, 16, 27; (f), (g) and (j) on 14 (the other (f), (g), (j) on the short nights are red today:
    their counts are printed beside today's). Row (d) (the hold's largest step) printed beside today's.
B5. Of the 12 test files not mine that read Sal's body, those that read a tick of the keys' part: the same passes and fails before and after.
The trial is MET only if all five hold. A red where green was: mail at once and change nothing more.

## Forecast

1. B1 MET: 5 to 30 mm on each of the four nights.
2. B2 MET.
3. B3 MET: 0.0 mm everywhere (on night 21 the move was under 1 mm today; night 13 not probed at its start: least sure there).
4. Short nights, ages 4 and 8: the hold's step from 110.5 to 177.0 mm down to 20 to 90 mm. Row (d)'s largest step on the short nights
   40 to 110 mm (today 261.4 to 385.1): red against 60 on night 11 at least; the others unsure.
5. The elbow: its step on the first tick under 30 mm; at age 4 100 to 300 mm (the rig puts the collar to rest there, the first tick has it
   posed), so row (h) stays red on all four (today 375.9 to 466.1 mm at ages 8 and 12; forecast its largest 150 to 470 mm).
6. B4: (i) stays green on the four nights (least sure: the elbow's way in changes); (f), (g), (j) on night 14 stay green; the red counts of
   (j) on 11, 16, 27 (16, 4, 16 point-ticks today) may move either way by up to 16.
7. At the touch (age 28) on the short nights: the hold at END 12.0 mm over the felt (within 0.5); the little finger's tip 47 to 53 mm under
   the hold (today 49.5 to 51.8); the lift +36 to +42 mm (today +38.0 to +40.4). The collars' change does not mend the lift.
8. B5: of the 12 files I forecast 0 to 2 read a tick of the keys' part (table.twonights the likeliest); the same passes and fails after.
9. tsc --noEmit exit 0. Runs: the probe 12 to 45 s each; rows 60 to 120 s a night; disk low 1,555 MB or more.
