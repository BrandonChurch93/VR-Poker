# B16030 — Showdown with one card still in flight

First run: unchanged product at `3aac0ae8f17139aab6d6deba5c8840052cbc8451`, tree `d3a34ff4f60c0de48e1e2493ddf4e00e2af204e2`. Only the new test was present. Independent reference copy under out/ verified 15/15; 17,988,554,752 bytes free before the test. No renderer or full-night run.

`timeout -s KILL 180s node_modules/.bin/vitest run tests/B16030/loose-show.test.ts --reporter=verbose` (estimate 90 s, wall 13.730 s). Exit 1: 1 pass, 1 fail, 0 skipped. A full fan facing the men showed normally. In the second case the game accepted the hand while only four cards were held and the fifth was airborne. The report below records the position before release, the velocity after the first tick and the accepted event tick.

```json
{"release":4553,"id":"card.24","origin":[-0.3,1.1675000029150249,0.550000002915025],"velocity":[-0.9801,5.186499999999999,0],"peak":2.59985,"loose":79,"beyond":79,"first":4553,"commit":72,"moves":[4625],"shown":[4625]}
```

The real hands, table, move reader and game ran on the non-rendering hands bench. The scripted player reached the human showdown prompt on seed 2. The split, turn and toss used wrist and finger samples without named holds, presses or named destinations. No card pose, game phase, game input event, or flight state was written by the test. This is not a headset or audio playback result.
