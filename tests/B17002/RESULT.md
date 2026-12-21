# B17002 — preserve the start under a temporary ride

Test-only on ce5f45b927d01733d6383bd640b6dacedbd092fe. On seed 2 Sal was idle from 4692. His turn to a man (4700) rode that idle. At 4844 the turn ended and the same idle was restored, including its history: look at his cards 4612, idle 4600, deal 4312. The old assertion treated a return to 4692 as a forward start, inserting a second look and idle ahead of the original three starts. At 4888 a real sip began.

Project the expected history from start events, not the long list. While an action rides a rest, retain that rest’s independent projection. Reuse it only for the exact restored action, variant and start, also comparing the full history bytes. Unexpected rewinds and altered saved lists are rejected by explicit negative controls. The original 43-step rule, short-list prefix check, pose reconstructions and timeouts remain.

| Seed | Sal starts | Restored | Wrong before | Wrong now | Head mismatches |
| --- | ---: | ---: | ---: | ---: | ---: |
| 2 | 600 | 36 | 29 | 0 | 0 |
| 1987 | 1,061 | 74 | 63 | 0 | 0 |
| 3 | 885 | 51 | 42 | 0 | 0 |

Baseline counts from the operator’s original men.pacebefore log. No history or head mismatches for Vince or Donnie. Start 1 (90/180 s) stopped before loading the game because the sparse checkout lacked audio/FORMAT.json; history.log. Start 2 (90/180 s), after restoring the pinned input: history.ts, first real divergence and following 500 ticks in history2.log. Start 3 (180/360 s), history3.log: strict TS pass; two controls and the original seed 2 and 1987 rows pass. The original seed 3 pose assertion still fails at Donnie 94508, a separate failure preserved for B17008. These are unrendered stock games. Logs omit terminal color.

    node_modules/.bin/tsc -p tests/B17002/tsconfig.json --noEmit
    node_modules/.bin/vitest run tests/men.pacebefore.test.ts tests/B17002/rest.test.ts -t 'B17002:|beforesLong by its rule for the three men'
