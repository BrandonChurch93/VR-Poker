# B5906: the words before the build (sal2; written 9:09 AM MT, Dec 10, 2026, before any line of the build)

Labels: MEASURED (I ran it; the command stands by it), STATED (another's word, or my read of a file with no run), UNKNOWN.

## (3) The nights on the lay 8c675a58 (MEASURED)

Probe: kit/notes/sal2/scratch/b5866.zz.keysaway.test.ts.txt (unchanged). Command, tree on 8c675a58: `KM_MODE=abs KABSN=0 KM_SEEDS=12,14,7 KM_TIERS=rough,film bash kit/notes/sal2/scratch/b5906.away.sh l06a`
and the same with `KM_SEEDS=3,11,13` (tag l06b). Print: prints/b5906/print.lay.six-nights.txt. Each run once.

(f) bone-ticks / (g) point-ticks, ages 0 to 84, rough (film); ages 0 to 28 = the whole less the two bands the probe prints.

| night | the lay, whole | the lay, ages 0-28 | the build 45814ad0, whole (its ages) | whose |
|---|---|---|---|---|
| 7 | 30/665 (30/1730) | 0/1 (0/1) | 0/1 (0/1), age 5 | the lay's own: the same count before the touch |
| 12 | 120/3211 (120/8057) | 0/2 (0/11) | 0/2 (0/11), ages 14-16 | the lay's own: the same counts before the touch |
| 14 | 28/643 (28/1567) | 0/0 (0/0) | 0/0 (0/0) | - |
| 3 | 34/770 (34/2011) | 0/0 (0/0) | 0/0 (0/0) | - |
| 11 | 109/3148 (109/7766) | 0/0 (0/0) | 0/0 (0/0) | - |
| 13 | 0/4 (0/9), age 64 | 0/0 (0/0) | 0/0 (0/0) | - |

The build adds no point-tick on any of the six nights; what it leaves on nights 7 and 12 stands on the lay before the
touch, where no landing place changes the hand. The AGES of the lay's ages-0-28 points are not printed by the probe: UNKNOWN
by the print, the counts alone are read.

## (4) The 12 red rows of tests/scene.sal.keys-part.test.ts on 45814ad0, worst first

Worst = the row's number over its bar: (h) 106.4 and 98.1 mm against 60 (1.77, 1.64); (c) 41.8 mm against 30 and 12, 13
of 29 ticks; (g) 1 point against 0; (i) 1 tick, 3.9 mm.

Age by age, MEASURED on 45814ad0, rough, nights 7 and 3 (`KM_DIAG=1 KM_MODE=abs KABSN=0 KM_SEEDS=7,3 KM_TIERS=rough bash
kit/notes/sal2/scratch/b5906.away.sh d06`; print prints/b5906/print.build.ages0-30.nights7-3.txt, ages 0 to 30 only).

### (h), 4 rows: the elbow's step, 98.1 mm (night 3), 106.4 mm (night 7), bar 60

Steps over 60 by the print: night 3: age 2 (98.1). Night 7: age 2 (106.3), age 3 (71.7), age 9 (76.8). Ages 31 to 84: not printed, UNKNOWN.

CAUSE NAMED for ages 2 and 3 (STATED by the read; two MEASURED numbers agree): src/scenes/sal/built/serve.ts, the end of
solveArm: `if (w < 0.15) { qBlend = w / 0.15; upper/fore/hand slerp(saved, solved, qBlend) }`. The keys' weight is
smooth(age/10): 0.028, 0.104, 0.216 at ages 1, 2, 3, so the rig's whole solve of the arm (its elbow down, out and back by
its pole, far from where the clip holds it) comes in by shares 0.19, 0.69, 1.00: half of the elbow's whole way in the one
tick of age 2. On bb5e3602 the same three lines handed the receiver to slerpQuaternions as its second argument, which gives
back the start at every share under 1 (the joined line's own comment there), so the whole way came at age 3: 210.0 mm
(night 7), 186.9 (night 3). 106.4 / 210.0 = 0.51; 98.1 / 186.9 = 0.52.
Age 9 on night 7 (76.8 mm, weight 0.896 to 0.972, lean 18.85 to 22.74 degrees): UNKNOWN. Named but not read to an end:
the pole's lift in solveTwoBone where the elbow is inside the table's radius + 20 mm and under the rail's clear height.
A mend of the named cause alone (the share brought in over the part's ten ticks) is forecast, by a sum on the printed
places (straight lines, no turn read), to leave night 7 red at age 9 (about 83 mm) and night 3 near its bar (about 56 mm).
DEFAULT: NOT BUILT.

### (c), 4 rows: the hold over 30 mm from the moving keys on 12 (night 3) and 13 (night 7) of 29 ticks; furthest 41.8 and 40.5 mm

MEASURED by the print: from age 23 (night 7) and 24 (night 3) the hold stops coming down: 29.3 and 29.2 mm over the place
asked at the touch (age 29), and stays so. Before that the hold is on the place asked to 0.1 mm.
CAUSE NAMED (STATED by the read; MEASURED in B5876 (2): with serve.ts as bb5e3602 has it, on the lay, night 7 reads 0 ticks
and 8.0 mm): two lines together.
 (1) src/scenes/sal/built/serve.ts solveArm no longer sets the finger chains to the pose the rig was built in (its comment:
     B3714 (2), "The finger chains are NOT set to their bind pose here"); they stay as the clip curls them.
 (2) src/scenes/sal/built/man.ts, after the keys' own hand (keysHandOver): `liftBlendClearance(servePlan.side)` turns his
     upper arm up until the hold, the hand and every finger probe and tip (35 mm beyond each last finger bone) stand 2 mm
     over the felt. With the fingers curled under a level palm the tips hang about 39 mm under the hold, so the hold can
     come no nearer the felt than about 41 mm; the keys lie 4 mm over it and the place asked is 8 mm over them.
The 3 mm more at the let go on the build (40.3, 40.5 against 37.8, 37.4 on the lay): UNKNOWN.
The leftover on night 3 with serve.ts as bb5e3602 (B5876 (2): 1 tick, 30.7 mm; at the touch 31.9 mm): UNKNOWN.

### (g), 2 rows: night 7, 1 point-tick, 0.4 mm inside stack.You.5 at age 5

CAUSE NAMED, MEASURED in B5840 (kit/notes/sal2/NOTES.b5840.md) and seen again in this print: the dip. The lean comes in with
the arm's weight (keys.ts: `leanRad: need * armWeight`) and carries the clip's hold down while the weight is under 1: the
hold stands at 831.4 mm at age 5 against 871.7 at age 0 and 869.6 at age 10. Its mend (the lean's change) is NOT BUILT by
the lead's B5845 (2). Not built here.

### (i), 2 rows: night 7, 1 tick, the elbow 3.9 mm under the felt inside the table's edge at age 7

MEASURED by the print: the elbow goes 905.9 (age 0), 750.1 (4), 736.2 (5), 729.6 (6), 736.1 (7), 755.9 (8), 840.4 (10); it is
inside the edge (600 mm) from age 7 (585.3 mm from the middle), so one tick counts. CAUSE: UNKNOWN between two named: the
rig's own elbow (serve.ts solveTwoBone: the pole down, out and back; its one guard lifts the pole, it does not hold the
elbow over the felt) and the turn of the whole arm about the shoulder in keys.ts keysHandOver, which has no guard of the
elbow. B5840 read 4 ticks as it stood and 3 with the lean's change on bb5e3602. Not built.

## The ONE scratch build (B5906 (4)): the mend of (c)'s named cause, over 45814ad0

DEFAULT TAKEN: "ONE scratch build" is read as one in all, holding one cause's mend. (h) is the worst row, but its named
cause covers two of three steps and its mend is forecast to leave the row red; (c)'s is the one with a MEASURED number
behind its forecast.

WHAT IT CHANGES: src/scenes/sal/built/man.ts alone. In the keys' own branch, before the arm's rig: each finger bone of his
RIGHT hand (thumb, index, middle, ring, little; joints 1 to 3) is turned from the clip's curl to the pose the body was
built in, by the arm's weight of the part (0 at its first and last tick, whole from age 10 to 74). That is the pose the
fingers had through the part on bb5e3602, where the old serve.ts set them whole from the first tick. No table file, no
serve.ts, no keys.ts, no test line, no bar, pin or limit; no row reworded. Nothing placed, named or offered.

BARS, said before the build. Nights 7, 3, 11, 13, 12, 14 where a probe reads; rough and film.
- (M1) npx tsc --noEmit exit 0.
- (M2) row (c) by the file itself on night 7, rough and film: green. FORECAST: MET (0 ticks; about 8 to 11 mm at the let go).
- (M3) row (c) by the file itself on night 3, rough and film: green. FORECAST: NOT MET by under 3 mm (1 tick near 30.7 mm; at
  the touch near 31.9 mm), the leftover of B5876 (2), cause UNKNOWN.
- (M4) (f)/(g) by the probe on six nights: no count above 45814ad0's (0/0 on 3, 11, 13, 14; 0/1 (0/1) on 7; 0/2 (0/11) on 12).
- (M5) the keys file whole: the 4 rows green on 45814ad0 stay green; (h) not above 98.1 and 106.4 mm; (i) on night 7 not above 1 tick.
- (M6) the hold's largest step by the probe: at or under 60 mm on six nights (56.3 at the most on 45814ad0).
- (M7) each of my own test files alone (tests/scene.sal.* and tests/world.sal.*, 107 by `git ls-tree`: 90 unit, 17 browser),
  each file's count written: no red that is not red on 45814ad0 by the same row; a red file is run alone on 45814ad0 too.
- (M8) tests/table.keysend.test.ts alone: as on 45814ad0 (K2 red; no other red).
A bar not met: the build is NOT MET by name and stays where it is. No second build.
WHAT I CANNOT FORECAST: the step of his fingertips while they open (no row of mine is known to me to read it): UNKNOWN.
Disk floor 1,200 MB; MB before and after each run.
