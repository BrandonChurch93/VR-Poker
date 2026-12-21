# B16030 — Showdown correction

The isolated product change is `e2bf5641ed6298a768ec80d7e810ad980e3369e6`, a direct child of `3aac0ae8f17139aab6d6deba5c8840052cbc8451`. Only the turned-show condition in `src/hands/moves.ts` changed. The first run's test and failure report remain unchanged at `026dabd099df039687476c77b25b0bf7f017fcd0`.

Second run: clean `6a8f2d08017d99c3dd66a1ded6e43a567573dd76`, combining those changes with four new controls. The verified copy was supplied through VRPOKER_REFERENCE_COPY. Preflight free: 17,988,321,280 bytes. Estimate 90 s, hard time limit 180 s. Wall 26.467 s; Vitest 24.27 s. Exit 0, 43/43 passed, 4/4 files, no skips or expected failures.

```sh
timeout -s KILL 180s node_modules/.bin/vitest run tests/B16030/loose-show.test.ts tests/B16030/turned-controls.test.ts tests/hands.moves.test.ts tests/hands.show-retry.test.ts --maxWorkers=2 --reporter=default
```

Unchanged replay, second run:

```json
{"release":4553,"id":"card.24","origin":[-0.3,1.1675000029150249,0.550000002915025],"velocity":[-0.9801,5.186499999999999,0],"peak":2.59985,"loose":79,"beyond":79,"first":-1,"commit":72,"moves":[],"shown":[]}
```

The player still had the same prompt, game step and five cards when the loose flight ended. The original accepted show at tick 4625 disappeared. No show timer started during the flight. Both cases in the original file passed, including the normal five-card fan.

All four additional controls passed: five held across two hands, four turned with one loose card settled on the player's side, all five laid face up, and a new full commit interval after withdrawal. The existing move tests passed 36/36 and early-show retry passed 1/1. No animation, game scoring, shortcut, exposure, face-up laydown or commit timing logic changed. This is scoped game/reader evidence, not a release gate or hardware result.
