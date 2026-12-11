# READ.B6248: the reads on feff06f0 against f0ce806f. men_builder, Dec 11, 2026 (Mountain Time)

All numbers MEASURED by the emulator's unit rows in Node. Headset: UNKNOWN by name. No drawing.
Disk 1,876 MB at every sample of every run; floor 1,800 not touched. One process at a time.
Every run's whole line is in b6248/done.txt; the prints in b6248/<tag>.<file>.raw.txt
(road = feff06f0, base = f0ce806f). "Lines that differ" is b6248/diff.sh: every line of the two prints laid
side by side with the time words struck (ms, s, Start at, Duration). No throwaway copy under tests/ was made.
git status read 0 lines after every run. No src line changed; no bar moved or reworded; no row skipped;
none pinned again; no mark struck.

## Misses of mine

- 7:28:18 AM: a run that read no row (33 skipped); the name filter's brackets were read as a pattern.
- 7:53 AM mail: I wrote that men.joinread reads Donnie. It reads Vince alone (his body against his sum, seven
  nights). Corrected in the 8:13 AM mail.
- The cost forecast (20 to 40 min for 22 runs) was wrong: the 25 runs took 76 min, 7:28:18 to 8:44:18 AM.
- The forecast's row counts were wrong: men.pacebefore 23 (I wrote 12), men.sipcuts 42 (15), men.secondturn 6
  (2), men.joinread 8 (3), men.wrists60 6 (4), men.facereads 10 (2), men.walk 5 (3), men.startcost 5 (1).
- The order was changed by me at 7:35 AM: the build first for the nine files left, then f0ce806f.
- The eleven files were not all read by 8:00 AM; the build's side was whole at 8:12:07 AM.

## The twelve reads, both trees

| File | feff06f0 | f0ce806f | Lines that differ |
|---|---|---|---|
| men.moneyfar, the 2 rows | 2 expected fail (31 skipped), 21 s | 2 expected fail (31 skipped), 19 s | 2 rows' lines |
| men.pacestep | 5 failed, 9 passed, 7 expected fail (21), 12 s | 2 failed, 12 passed, 7 expected fail (21), 15 s | 5 rows' lines, 3 results |
| men.pacebefore | 23 passed, 303 s | 23 passed, 300 s | 0 |
| men.pacejoin | 3 passed, 63 s | 3 passed, 65 s | 0 |
| men.secondturn | 6 passed, 83 s | 6 passed, 81 s | 5 rows' lines (where the most stands; no count) |
| men.sipcuts | 42 passed, 237 s | 42 passed, 238 s | 0 |
| men.joinread | 8 passed, 990 s | 8 passed, 1,002 s | 0 |
| men.wrists60 | 6 passed, 403 s | 6 passed, 411 s | 0 |
| men.facereads | 5 passed, 5 expected fail (10), 37 s | 5 passed, 5 expected fail (10), 38 s | 5 rows' lines, clock words alone |
| scene.men.heads | 12 passed (12 of 12), 6 s | 12 passed (12 of 12), 6 s | 0 |
| men.walk | 5 passed, 51 s | 5 passed, 51 s | 2 lines, "mean ms a draw" alone |
| men.startcost | 5 passed, 37 s | 5 passed, 37 s | 5 rows' lines, clock words alone |

The second side (f0ce806f) was whole at 8:44:18 AM. Reds: 5 on feff06f0, 2 on f0ce806f, all in
tests/men.pacestep. No red in the build's six files; no throw; no line names joinBandAt in any print.

## Every row whose number moves between the two trees (f0ce806f, then feff06f0)

### tests/men.moneyfar (both rows NOT MET on both trees; bar 0 cuts)

- "NOT MET (B3155 (3)): Vince, rough, yaw 0: 0 money cuts with the glass not in his hand draw a wrist step
  over 60 mm (or, where the clip's own step from rest is over 60 mm, over that step plus 1.0 mm: B2756 (C))":
  cuts with a right-wrist step over 138 of 468, then 12 of 468. In the going-over 236 of 1,728 steps over,
  then 0 of 1,728; its longest 84.3 mm against 83.0 from rest, then 60.0 against 59.9. In the clip itself
  22 of 7,398 steps over on both; its longest 62.2 mm, then 61.2, against 60.2 from rest (sip.1 cut after step
  35 by raise.2, drawn step 9 after the cut, raise.3 step 1). Left wrist 0 cuts, longest 51.1 mm, on both.
- The same row for film: the same numbers, 138 of 468, then 12 of 468.

### tests/men.pacestep (rows 1 and 2 RED on both trees; three more red on feff06f0)

- Row 1, "Vince, cutting sip.1: the read is made, and its count is the one the row below says (64 of 549 drawn
  steps of the count)": reads 27 of 551, then 24 of 551. RED, then RED.
- Row 2, "Vince, cutting sip.2: the read is made, and its count is the one the row below says (63 of 550 drawn
  steps of the count)": reads 27 of 551, then 24 of 551. RED, then RED.
  On both of Vince's lines: THE HOLD, the turn moved on 72 of 72 first drawings, then 48 of 72; the most 0.250,
  then 0.179 degrees; starts with a step over 15 of 36, then 12 of 36; the most over 0.580, then 0.577 degrees;
  "more than 1.5 degrees" 3, then 0.
- "Donnie, cutting sip.1: the read is made, and its count is the one the row below says (68 of 606 drawn steps
  of the count; before the faces' c1c16b694 and 2bad8517: 68 of 595)": 68 of 606, then 40 of 606. GREEN, then
  RED. THE HOLD 48 of 48, then 36 of 48. The most over 0.235, then 0.195 degrees.
- "Donnie, cutting sip.2: ... (65 of 609 drawn steps of the count; before the faces' c1c16b694 and 2bad8517:
  65 of 597)": 65 of 609, then 41 of 609. GREEN, then RED. THE HOLD 48 of 48, then 32 of 48. The most over
  0.239 degrees on both.
- "Donnie, cutting sip.3: ... (68 of 606 drawn steps of the count; before the faces' c1c16b694 and 2bad8517:
  68 of 595)": 68 of 606, then 40 of 606. GREEN, then RED. THE HOLD 48 of 48, then 36 of 48. The most over
  0.235, then 0.195 degrees.
- Unmoved: Vince from his rest 9 of 122; Donnie from his rest 17 of 151; the seven "start by start, the one
  pinned" rows green on both; the seven rows marked NOT MET print expected-fail on both.
The three are red because their titles hold the old counts and the counts fell. None is pinned again.

### tests/men.secondturn (6 green on both; no count and no most moves; where the most stands moves)

- 'Vince, sip.1 cut by "call" then "raise": the turn steps no more than 1.50 degrees onto the second start's
  clip, and on the other 7 of its first 8 drawn steps no more than 0.25 degrees and the look's own turn on that
  step': THE JOIN over 1.50 degrees in 0 of 1,416 second starts on both, the most 0.25 degrees on both. The
  start that prints as the most: sip.1 cut after step 19 by call.1, raise.1 28 drawn steps later, the turn
  -5.55 to -5.80 degrees; then sip.1 cut after step 28, raise.1 24 drawn steps later, -5.39 to -5.64.
- The same row for Vince's sip.2: the same two places, the same numbers.
- The same row for Donnie's sip.1, sip.2 and sip.3: over 1.50 in 0 on both, the most 0.25 on both. The start
  that prints as the most: cut after step 1 by call.1, raise.1 8 drawn steps later, 3.90 to 4.15 degrees; then
  raise.1 9 drawn steps later, 3.89 to 4.14.

### No line differs but for time words

tests/men.pacebefore (23 rows), tests/men.pacejoin (3), tests/men.sipcuts (42), tests/men.joinread (8).
Also none: tests/men.wrists60 (6), tests/scene.men.heads (12).

### Clock words alone differ (no count, no step, no degree moves)

- tests/men.facereads, five lines: the seconds a row took and the ms and shares of ms inside faceAt. The
  counts stand on both: Vince 7.80 against 2.00 (sip.1, sip.2); Donnie 16.24, 16.54, 16.14 against 4.00.
  The bars stay NOT MET on both trees (5 expected fail on each).
- tests/men.walk, two lines (WALK Vince, WALK Donnie): "mean ms a draw" alone. The walks stand: Vince's list
  6 at most, 0 draws at 16; Donnie's 16 at most, 310 draws at 16.
- tests/men.startcost, five lines: seconds and "ms a drawing" alone. Whole writes a drawing 5.38 and 4.38
  (Vince), 5.00 and 4.00 (Donnie); over 1 more in 0 drawings, on both.

## Donnie and the sum

- tests/men.pacejoin, 3 green on both, no line differs: both joins of each man draw the same shoulders' yaw
  on every tick.
- tests/men.joinread, 8 green on both, no line differs: Vince's body and his sum ask his face for the same
  ticks on every tick of seven nights; the join's read made by his body on 92 (seed 2), 112 (seed 1),
  376 (seed 5), 124 (seed 7), 420 (seed 1988), 0 (seeds 3 and 1987) ticks.
- tests/scene.men.heads, 12 of 12 on both, no line differs.
- Donnie's numbers that move: his three count rows in tests/men.pacestep, and where the most stands in his
  three rows of tests/men.secondturn. Nothing else of his moves in these prints.

## Forecast (WORDS.B6248.md), marked

RIGHT: money-far 0 to 40 (12), left 0, film as rough. men.pacestep rows 1 and 2 stay red and fall to between
15 and 40 (24); the hold falls from 72 (48); up to 3 of Donnie's count rows red (3). men.pacebefore,
men.pacejoin, men.secondturn, men.joinread, men.wrists60, men.walk green. scene.men.heads 12 of 12.
men.facereads bars stay NOT MET. men.startcost as on f0ce806f. No throw out of joinBandAt.
WRONG OR WIDE: up to 5 pinned rows of men.pacestep red (0; named by me the most likely wrong). men.sipcuts
"up to 4 rows' numbers move" (0 lines differ). men.wrists60 "may move in the first decimal" (0 lines differ).
men.facereads "move by under 0.5" (they do not move). The row counts and the cost, as under misses.

## UNKNOWN by name

Whether the 22 steps left over in the clip itself (12 cuts) share the shoulders' cause. The build's time cost
as a sum. The strip in the game's own frame and in a headset. The two holes of the build (a start on the
clock's end of a late clip that is also a cut sip; a push whose touch the reach draws later): NOT READ.
