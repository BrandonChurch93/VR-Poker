# B16674 — guide pickup clock isolation

The timing regression and the table WeakMap guard pass on the candidate.
The combined run is **not green**: 144/145 assertions by test case, one
floor-return failure, full TypeScript exit 0. No original tests changed.

Base 69c2a0fae54dd918232a278d1af074b9fcb45fd3, tree
1236b7395af886b1c90f57b404e9944ee8427c38. New test frozen at
7bf8476e1962bc974e06a40e182510330d70ed0d before changing production.

## What changed

B16145 introduced the post detour. Its guards cover fixed-clock routes,
not different minima on the same object at the same endpoints. The old
WeakMap returned the first result including ticks and mutable points.
On both guide kinds, requests 80/131/80 yielded 80/80/80, and the reverse
yielded 131/131/131. Mutating a returned point contaminated another call.
Priming with a deliberately longer clock changed the table's scheduled
throw tick from 57 to 94. This establishes an API defect, not a naturally
observed 37-tick delay in a played night.

Only src/scenes/table/guide-lift.ts changes. It now returns a fresh result
for each request. The tangent path, length, speed floor, easing and throw
remain unchanged. There is no replacement cache. queries.ts:1515–1517
sets the guide's departure via cards.ts:233–236. In pathAt the call is
inside the pre-departure branch for house/ranking guides with a waiting
point (cards.ts:257–266). Both requests calculate the ordinary minimum
from the same endpoints. No new work on unrelated ticks. Geometry is
recomputed on pickup samples; performance impact was not benchmarked.

## Verification

- Setup: 7.14 s, estimate/timeout 180/360 s, 15/15 detached checks.
- Red: 5.52 s, 45/90 s, new test only, 8/8 failed.
- Candidate: 63.25 s, 500/1000 s. Original npm test file selection in
  candidate.log; 8/8 new checks passed, including minimum changes, fresh
  arrays, speed bound, changed and coincident endpoints, reverse seeks,
  and stepPaths through landing. Both left at 57, ending at 98 (house)
  and 93 (ranking). B16145 14/14, B15339 2/2, table.audio-and-events
  5/5 including the line 416 allowlist, table.freeplace 62/62,
  table.letgo 37/37, table.hand-arrives 16/17. Typecheck ran even with
  Vitest exit 1; combined exit 1. No fourth start.

At tests/table.hand-arrives.test.ts:459–476 the house card left but did
not return asleep on the table in 3,600 steps (back = −1 at line 474).
The test uses stillInputs. A distant floor guide may wait before a pickup
is scheduled (queries.ts:1576–1619,1684–1685). That is a possible cause,
not a measured branch trace. The same guard was not run on the base here;
neither a pre-existing failure nor a causal change is claimed.

## SHA-256

Logs remove ANSI color and trailing horizontal whitespace. Disk checks
reserved 5 GiB plus projected growth (2, 1 and 2 GiB respectively).

- clock.test.ts: 33e198212e7cccec4aea525d45dd9b4aaf2982606c05854250b166701a8890b3
- guide-lift.ts before: 25fc64855c2b48e92dd918294307db75346d3e5d08fea8a694414a9e84d5db62
- guide-lift.ts after: 1b133370a3777e19bb376ad574af85fe93b755631f0a308a1cd06c39424b9992
- setup.log: 3364af5d5397d6cea4ae591b262940f051851692269e6a4bac56024d47ed1be4
- red.log: 02c588fe578dceaa170b9a0fcc66f08aad76ab4ad70d9b40edcfd6b181754a3c
- candidate.log: e352881636f4eab802cc61070b623f1cc81bf31c5da5f96035442c777cd3c47d
