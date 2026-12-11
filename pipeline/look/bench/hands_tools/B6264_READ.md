# B6264: the reads and the papers. Written 08:03 MT Dec 11. Tree ad2d9f1e, 0 changed. Nothing mended, no bar called.

Forecast pushed first: B6264_FORECAST.md (60c8a021, 07:56). One process at a time. BY FILE is not MEASURED. What
a tracked hand in a headset does: UNKNOWN.

## 0. MISSES FIRST (mine)
- The ms row: I forecast it RED on both runs on ad2d9f1e, on its own header (line 3, "it is committed failing").
  MEASURED: GREEN on both runs. I took the header's word for the row's state and did not run it before I wrote.
- I forecast its times to differ run to run by more than 20 in 100. MEASURED: the binding numbers (the least of 3
  reads, four runs) are 0.78, 0.77, 0.80, 0.82 ms and 0.79, 0.78, 0.77, 0.80 ms: within 4 in 100.
- 3 mm white, the palm slow by its way over 1 tick: forecast 70 to 90 in 100; MEASURED 68.8 (the first four
  lengths, still) and 67.9 (the grown): under my band by 1.2 and 2.1.
- White 11 mm, slow over 3 ticks: forecast 55 to 75. MEASURED 55.4 (first four) and 54.9 (grown): the grown hands
  alone are 0.1 under the band; all still runs together 55.2.
- FROM_OVER_ONCE_PAGE.md (75967257) went up before I had checked its line numbers again. Checked after: one is
  off by one (scripted.ts, why not the roll and the keys: lines 391 to 393, the page says 390 to 393). The others
  hold (scripted 193, 380 to 397, 690 to 721, 730 to 737; mouse 634 to 652, 703, 706, 774 to 785, 819; system 619
  to 648, 623; cardhands 53, 180, 196). The page's first draft said seven rows name the roll and the keys; a
  count before the push found three (hands.bet, hands.table, hands.playthrough) and the page says three.

## 1. (5) The palm's speed over 3 ticks beside the present measure, the same runs. No bar called by it.
How: scratch c8e13802831c73ed79600d8ab910589bf81cb74e (the row's file alone, over the control 235a603e; no line of
src). One more print line a run: of the shut ticks, on how many the palm reads under 0.4 m/s by its way over 1
tick (the present measure, system.ts lines 410 to 412) and by its way over 3 ticks (the palm 3 ticks before to the
palm now, over 3 ticks' time), and by both. MEASURED: 24 tests, 13 pass, 11 fail, as the control; the 403 run
lines are byte for byte the control's.

| cell (shut ticks) | slow by 1 tick | slow by 3 ticks | by both | forecast by 3 |
|---|---|---|---|---|
| white 11 mm, 9.6 deg, still, first four lengths (7,680) | 323 = 4.2 | 4,252 = 55.4 | 206 | 55 to 75 HELD |
| white 11 mm, still, grown x 1.17, 1.24, 1.33 (5,760) | 218 = 3.8 | 3,164 = 54.9 | 141 | 55 to 75 FELL by 0.1 |
| white 11 mm, carried (7,680) | 302 = 3.9 | 3,787 = 49.3 | 197 | 45 to 70 HELD |
| white 3 mm, 3 deg, still, first four (7,680) | 5,281 = 68.8 | 7,680 = 100.0 | 5,281 | 99 to 100 HELD; by 1 tick FELL |
| white 3 mm, still, grown (5,760) | 3,912 = 67.9 | 5,760 = 100.0 | 3,912 | 99 to 100 HELD; by 1 tick FELL |
| white 3 mm, carried (7,680) | 4,543 = 59.2 | 6,615 = 86.1 | 4,391 | not forecast |
| white 1 mm, still (13,440) | 100.0 | 100.0 | all | 100 HELD |
| white 1 mm, carried (7,680) | 6,595 = 85.9 | 6,616 = 86.1 | 6,518 | not forecast |
| no noise, carried (1,920) | 1,664 = 86.7 | 1,664 = 86.7 | 1,648 | not forecast |
| no noise, still and shut in one tick (8,379) | 100.0 | 100.0 | all | 100 HELD |
| drift 11 mm, 9.6 deg, still (7,680) | 7,401 = 96.4 | 7,679 = 100.0 | 7,400 | 95 to 100 HELD |
| drift 1 mm and 3 mm, still (15,360) | 100.0 | 100.0 | all | 100 HELD |

What it says and what it does not:
- At white 11 mm a still hand reads fast (over 0.4 m/s) on 44.6 in 100 shut ticks by 3 ticks, against 95.8 by 1
  tick. Over 3 ticks it is still wrong on near half. It is not a measure that tells a still hand from a carried
  one at that noise: carried reads slow on 49.3, still on 55.4.
- At white 3 mm the 3-tick way reads a still hand slow on 100.0 (the 1-tick way: 68.8), and reads the carry as it
  reads with no noise (86.1 against 86.7).
- The two ways part both ways: at white 11 mm still, 117 of 323 ticks slow by 1 tick are fast by 3.
- Not read: what a hold built on it would do (my sum of 7:30 said a drop in 2 to 6 of 32 runs: still a sum).
  No build (B6264 (2)).

## 2. (6) The one ms row that changed state: the read on my tree
- Which row: not named to me. BY FILE one row of my group binds in milliseconds: tests/hands.stroke-calls.test.ts
  (TICK_MS 2.0 at line 57; binds at lines 437 and 444 on the LEAST of 3 reads). It is the one file of
  tests/hands.* that reads a clock (performance.now: 10 lines there, 0 in the others). I read "the ms row" as
  stroke-calls; if it is another, this read is of the wrong row.
- On which tree: ad2d9f1e, the row alone, twice, nothing else running. The shop's tree and his stand-in's commit
  are not known to me: on his tree, UNKNOWN.
- State, MEASURED: run 1 passed (1 of 1 test, 58.2 s), run 2 passed (1 of 1, 56.6 s). The header's line 3 says
  the row is committed failing: it does not fail here today. Why the header says so: not read.
- By how much, MEASURED, the hands' own step, worst tick of each of 3 reads, ms, bar 2.0 on the least:
  run 1: stack to (0.44, 0): 2.76, 0.83, 0.78 | keys to (0.44, 0): 0.97, 0.89, 0.77 | keys to (0.3, -0.33): 0.90,
  1.37, 0.80 | stack to (0, -0.3): 0.82, 0.86, 0.96. Leasts 0.78, 0.77, 0.80, 0.82.
  run 2: 0.79, 0.88, 0.88 | 0.86, 1.42, 0.78 | 1.28, 0.89, 0.77 | 0.93, 0.80, 0.83. Leasts 0.79, 0.78, 0.77, 0.80.
  So 1 of 24 reads is over the bar (2.76 ms at tick 3937, a minor collection of 1.98 ms inside it, 0.78 without)
  and 23 of 24 are 0.77 to 1.42. The least stands 1.18 ms under the bar; to turn red, all 3 reads of one run
  must go over 2.0.
  The port's calls inside a tick, the greatest least of 3: 0.68 (run 1), 0.75 (run 2); restOf and letGoAhead
  called by no run in both; freePlace 0 in every read. The control beside each read: middle 0.242 to 0.244 ms.
- The counts of calls: equal over the 3 reads of a run in 10 of 10 functions, both runs. Between the two runs the
  print names only the run whose least is greatest, and that run differed for 2 of 10 functions (near 199 and
  153; layout 744 and 734, of different runs): run against run not comparable by this print. My forecast line
  "the counts the same in both runs" is neither held nor fallen: UNKNOWN.
- What I can say of "changed state" from here: on my tree the row is green with 1.18 ms to spare, so under his
  stand-in it went RED if it is this row, or it is another row. BY FILE the timed steps in it are the mouse
  hand's; the made-up player's step is not timed (header line 24), its calls are counted. A stand-in in the
  scripted source alone changes no timed line BY FILE; a machine that runs 900 starts beside the row can lift all
  3 reads. Which of the two it was: UNKNOWN; I need the row's name, his tree and his printed numbers.

## 3. (5) The grown hand re-shaped: ON PAPER, no build
- What my grown hands are: every bone x 1.17, 1.24, 1.33 (the palm with them). What people's hands are against
  the model, STATED (sums mine, MODEL_HAND_SIZE_READ.md): the index's three bones 75.7 / 83.0 / 90.4 mm at the
  5th / mean / 95th against the model's 62.0: x 1.22 / 1.34 / 1.46. The model's clay is 92 mm across the knuckles
  (STATED in its README) against men's 81 / 88 / 96. So the model is a broad palm with short fingers, and a hand
  grown in every bone is a palm too broad by the same factor.
- The re-shaped hand: palm x 1.00; fingers x 1.22, 1.34, 1.46; the thumb at x 1.00 and at the fingers' factor
  (no STATED thumb bones in my notes: UNKNOWN, so both, to bracket it). Six lengths. BY SUM the wrist joint to
  the middle's tip is then 170.6, 179.3, 188.1 mm (women's 165 / 180 / 199, men's 177 / 193 / 210 STATED).
  The row's file takes them as they are (its lengths are three factors: palm, thumb, finger); no line of src.
- What moves with it BY FILE: the pinch read (tracked.ts line 42, the gap of thumb end and index end in metres)
  and the index end's distance from the palm's middle (system.ts line 166, 41.7 mm). The curls are angles
  (tracked.ts line 44) and do not move.
- Forecast, the cells as (TM11) to (TM15) are made, six lengths:
  - no noise, both grips, shut over 6 ticks ((TM11)'s like): 0 falls of 12.
  - 1 mm and 3 mm white ((TM12)'s like): falls in 0 to 3 of 96 runs.
  - a whole fist at the card, one tick ((TM13)'s like): the card taken by 0 to 2 of 6 lengths. The fist's pinch
    read fell 0.91, 0.83, 0.76, 0.69 as every bone grew x 0.88 to x 1.24 (MEASURED); with the palm kept and the
    fingers longer I forecast it under 0.7 at x 1.34 and x 1.46 (line 451 then refuses), and 0.65 to 0.80 at
    x 1.22. The index end's distance in a fist with a kept palm: 30 to 45 mm, a guess; I have no sum for it.
  - white 11 mm ((TM14)'s like): a drop in 20 to 28 of 48 runs (the grown now: 12 of 24).
  - shut in one tick, both grips ((TM15)'s like): the pinch takes on tick 1 in 6 of 6; the fist at the glass
    takes in 6 of 6.
- What it would settle: whether (TF7) is a fault of people's hands or of a hand grown in every bone. What it
  would not: anything a headset gives. Cost: the row's file alone on scratch, one run (the row now: 18.1 s).
  Not built before the lead's word.

## 4. (5) The two red rows: one way each ON PAPER, the cheapest first. No bar moved or reworded, no row skipped.
I read "the two red rows" as (TF4), which (TM6) finds, and (TF5), which (TM10) finds: found faults on the scratch
row, not standing rows.

(a) (TF4), a small hand's quick pinch takes no card. THE CHEAPEST: one line of system.ts.
- The cause, MEASURED: the x 0.88 hand's index end stands 38.2 mm from the palm's middle at its shut pinch; line
  166 reads under 41.7 mm as a fist and line 451 refuses the card on every tick.
- The way: hold the 41.7 mm to the hand's own size. system.ts lines 167 to 168: the bar times (the index's three
  bones as the joints give them, summed) / 62.0 mm. On the model's hand the factor is 1.
- Forecast on the scratch row: x 0.88 pinch 38.2 against 36.7: read as a pinch by 1.5 mm, taken on tick 1:
  (TF4) green with no noise. The x 0.88 fist 29.5 against 36.7: still refused. The x 1.17 fist: about 44 mm BY
  SLOPE against 48.8: refused, so (TF7) green too at x 1.17; at x 1.24 and x 1.33 no change (the pinch read
  refuses there already). With 3 mm of white the small hand's 1.5 mm is inside the noise: a flicker of takes in
  some runs, forecast 2 to 8 of 32.
- On a re-shaped hand (section 3) the factor over-grows the bar (the palm does not grow, the fingers do): its
  fist could then read as a pinch. UNKNOWN until section 3 is run; it is why section 3 goes first.
- Standing rows it touches: tests/hands.fan-pinch and the 12 tracked files (115 tests): forecast 115 of 115 and
  fan-pinch green, the model's fist 34.6 and pinch 48.9 standing 7 mm from the bar either side; a factor of
  1 by sum may differ from 1 in the last digits: no state forecast to move. Line ticks, seeds 1987, 2, 5, 9: the
  same byte for byte (the scripted hands give no joints, line 168). Controllers: no joints, not asked.

(b) (TF5), under a drifting error a dropped pinch stays dropped. DEARER: a rule with a memory, in system.ts.
- The cause, MEASURED: the shut pinch read falls to 0.21 to 0.36 (let go at 0.4) and then stands between 0.4 and
  0.7, where nothing is given again: 4 of 32 runs, 17 to 99 ticks.
- The way: a hand that let a thing go and has not since read WHOLE open (a pinch read at or under 0.2, a number
  of mine: the open hand reads 0.00 on the model and 0.15 at x 0.88, MEASURED in the row) takes that same thing
  again when its pinch reads over the let-go bar again,
  if the thing still lies in its reach (42 mm) and its palm reads slow. The two bars 0.4 and 0.7 stand for every
  other take. One field on the hand's memory, cleared by a whole open, by the thing leaving reach or by another
  hand's take.
- Forecast on the scratch row: drift 11 mm, a dropped stretch of 17 to 99 ticks in 4 of 32 runs becomes 0 to 2
  of 32, each stretch under 10 ticks. White 11 mm: the dropped ticks fewer, the count of takes and let-goes in
  a run MORE ((TF1)'s flicker is counted by changes of hold): (TM5) and (TM14) stay red, forecast worse by count.
  The palm's read is fast on 96 in 100 ticks there (section 1), so at white 11 mm the rule would seldom act.
- What it risks: a player who lets go by opening part way (to 0.3) and whose hand then eases to 0.5 takes the
  thing again unasked. How far a tracked hand opens when a person lets go: UNKNOWN. This is the same doubt as
  the hold-over build's and I do not offer it as a mend; it is the one way I see that moves no bar.
- Standing rows it touches: the 12 tracked files (forecast 113 to 115 of 115: a let-go row whose made hand opens
  to between the bars and shuts again would change), hands.fan-pinch, hands.twohand; line ticks the same BY FILE
  (a scripted let-go opens whole in its first leg, scripted.ts line 735).

## 5. B6264 (1): where the lead misread, one line each
- The palm's speed over 3 steps: not misread. The 55 to 75 was my sum for white 11 mm with the hand still; it is
  now MEASURED, 55.4 and 54.9.
- The grown hand re-shaped: not misread. Section 3.
- Ways for the two red rows: not misread if they are (TF4) and (TF5); those are found faults on the scratch row
  (cells (TM6) and (TM10)), not standing rows of my group, and no standing row of mine is red by them.

## 6. What I ask of the lead (not of the shop's builder)
- The name of the ms row that changed state, and the tree; his printed numbers for it.
- His stand-in's full commit, or its lines in scripted.ts.
- The prints the lead has asked him for (each start's leg, its least clearance and against what, the glass's
  place and kind, whether taken from over), when they come.
