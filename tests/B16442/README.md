# Sal’s empty right hand after the toss

Base 72260aa3c8b92227dbc9514806fcb7747ade8ad6. The stack already left before the answer's key 29 jump. The fix leads part of that key's stroke over keys 25–28 only for the matching airborne stack, ahead of the existing solve and guards. It neither follows the departing bill nor reschedules launch or any action.

The six red cases failed before the change. After it, the new exit test passed 6/6, unchanged B16433 guard 6/6 and unchanged men.salcash 12/12. From the repository root:

    node_modules/.bin/vitest run tests/B16442/exit.test.ts tests/B16433/guard.test.ts tests/men.salcash.test.ts --no-file-parallelism
    (cd tests/B16442 && node compare.mjs)

The comparator pairs raw red.log and trial.log; paired.log gives peaks with their ticks. Maximum adjacent-tick right-side distance in mm during the outgoing answer (tick > keptLeaves + 1), rough and film identical:

| History | Recorded ticks | Changed ticks | Pad before → after | Joint before → after | Tip before → after | Wrist before → after |
|---|---|---|---:|---:|---:|---:|
| MOUSE | 645–819 | 748–763 | 102.648 → 36.949 | 104.105 → 37.081 | 113.826 → 39.295 | 39.593 → 26.454 |
| ALONE | 723–983 | 824–839 | 102.656 → 36.954 | 104.112 → 45.180 | 113.832 → 52.589 | 39.615 → 26.475 |
| RUNNING | 191–475 | 292–307 | 102.935 → 37.035 | 104.324 → 37.159 | 114.041 → 39.056 | 39.932 → 26.591 |

Across 1,442 paired frames through idle, the recorded stack, launch ticks (735/809/279), actions, share and left hand matched. Right-hand positions matched outside those 16 ticks per case, including every held frame and key 29 onward. Full-contact samples numbered 56/56/40 per tier with gap below 0.00016 mm and zero reported seek difference. Across answers the left/right wrists stayed below 58.75/40.12 mm per tick. Film glass clearance reached a minimum of 2.27 mm; maximum flexion/radial/ulnar measures were 21.72/9.61/32.50 degrees (rounded).

The 60 mm target is for the outgoing right pad, not the entire history. Unchanged later pad peaks include ALONE lean back 145.811 mm at 908 and RUNNING ante 118.484 mm at 364. ALONE's unchanged left joint/tip also reached 82.144/79.882 mm at 812. MOUSE goes directly to idle with a 4.586 mm idle pad peak.

Free bytes before red, trial and comparison respectively: 9715060736, 9713590272 and 9712050176. Two starts used, no reserve, installation, browser or render.
