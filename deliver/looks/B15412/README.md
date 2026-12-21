# B15412 — silent Vince frost

Base AC f6fdca817b6a8c29deebf067d539de736fc5ca35, checks d6f134a776967785eedf5ca13e9a934d09b4220c, product bd058c941d5f33c9c51c5f5eac2b0373a860e710 (tree 5c8809c123e89ee8630ef44f4bd66726cae11e4c). Identical tests/B15412/quiet.test.ts SHA256 7db498f0b58cea98b2facacaede9443977279e5cf294d1cbd89937de7e667b36.

Live night.later, seed 1987, fingers only. Menu purchase, ante and open turn. Two bare fists before pickup caused Vince to dodge. One held nozzle moved off him and returned only after both the mechanical and the drawn marks had cleared. The test waits for actual clearance, so the return moves earlier on the candidate.

|Case|Contact|Mechanical end|Visible end|
|---|---:|---:|---:|
|Baseline silent|2708|3008|4808|
|Baseline silent return|4851|5151|6951|
|Candidate silent|2708|3008|3008|
|Candidate silent return|3051|3351|3351|
|Ordinary control on both|2432|2732|2903|

Control G4.m15 started at 2552 and ended at 2603, one event, +1 temper. Neither silent exposure raised a blast event or spoke; temper stayed at 3. Both cases retained one loop per discharge, $150 cash, $40 pot and the player's turn. Observations are simulation ticks and published state, not a headset image or a payout test.

Kit/13-SHOP.md:16,79,104. In src/shop/temper.ts:227–267 a registered blast that dodge suppressed makes no reservation. An accepted one claims G4.m15 before dispatch, including while deferred. The check reads that existing reservation and dodge status only when applying a fresh frost base; no recording of invented speech. No separate new-night, delayed queue, cut or other-man test launched here.

Two starts (40s estimate, 80s limit each; >11 GiB free): `timeout 80s node_modules/.bin/vitest run tests/B15412/quiet.test.ts --reporter=verbose`. Raw base.log exit 1 (expected deadlines only, 30.91s); candidate.log exit 0 (2/2, 20.98s). Third reserved for integration.
