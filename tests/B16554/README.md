# B16554 — active pour at Vince's take: not triggered

The isolated probe failed its required precondition (stream.test.ts:89). This is not evidence of audio leakage or proof of active interruption. Vince named the paid bottle after its stream had already stopped. Custody, return, glass placement and a second pour were not reached.

## Observed timeline

Live engine, night.later seed 1987, byHands on, autoplay off. Scripted inputs for Buy and a fist to prime Vince, scripted left and right grips with a sustained wrist tilt, real liquid and game sound events. No edits to world state. This is an event log, not audible playback. The later planned poker shortcuts were never reached.

- Ticks 31 and 912: two $20 charges. Full bottles served at 849 and 1444. The right hand held bought.1 idle; bought.2 was in the left from 1732.
- 1905: one liquid.poured at Vince, one pour.stream play from thing:bought.2. Last physical flow 1941. At 1942 the neck was empty and 734.4843674158552 mL remained.
- 1956: one stop keyed pour.stream (fade 3 ticks) and one pour.end from thing:bought.2. No SET or spare stream. This is the normal 15-tick tail, not a confiscation stop.
- 2111: taken names bought.2; held true, running false, neck 0. The take followed the last flow by 170 ticks. The required overlap was absent. No assertions after that precondition ran.

## Receipt

Parent 99852cea494cc8643517859340c9c6b13539765f; tested commit 6d90e9a7e55236976b9b5058c776534678b1ef19; blob 69c0cb876ca4a2f6577a28d6c5ee8aabc6cd9f44. No prior active-confiscation audio run found. B16540 concerned physical return from a short tilt; B15689 measured a single bottle's liquid, not audio.

Dec 21 2026 UTC: setup 15:09:50, estimate/cap 60/120 s, 17229901824 bytes free before copy verification and branch creation, 512 MiB projected. Isolated probe 15:10:16–26, 120/240 s, 17229815808 bytes free, 256 MiB projected. Both required 5 GiB free plus projection. Two starts used, no overrun, no retry. Exit 1, 0/1 passed, 8.73 s.

```sh
timeout -s KILL 240 node_modules/.bin/vitest run --project unit tests/B16554/stream.test.ts --maxWorkers=1 --retry=0 --no-color
```

SHA-256:

```
627f5118788dbbf43d99d4a2aaa7f4b7c6196c84dd81c45834b23ea0e66d774d  probe.log
7bd604125db8c9a70372200328630db30b0016a76974de020f937d23245fcc0c  stream.test.ts
```
