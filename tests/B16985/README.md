# B16985 — Sal's vertical borders

Base fec3d08d4b55ddc8fb1b095ec72073ad2c838ea3. Setup 140s estimate,
280s cap; detached manifest 15/15. No changes to stock tests. All commands
below use NO_COLOR=1 and node_modules/.bin/vitest from the repository root.

- Start 2: 100s estimate, 200s cap, 36.46s observed. `run --config tests/B16985/trace.config.mjs tests/shop.clip-borders.test.ts -t 'the (left|right) hand, (down|up) from'` on the base.
  before.log: four left passes, four right failures; the other 26 were not selected.
  The config inserts logging only during transformation. ZONE is pre-dispatch,
  ACTION is after giveUse, STOP is before the clip.cut stop command.
- Start 3: 230s estimate, 460s cap, 124.36s observed. `run --no-file-parallelism tests/shop.clip-borders.test.ts tests/B16348/ tests/B16985/coherent.test.ts` after the wrist check, without the trace config.
  after.log: all original 34 and 20 B16348 controls passed; the new exploratory
  probe failed (54/55 overall). Its source is archived as coherent.test.ts.raw
  (SHA256 5de4d43d4413d7d6b2c48a08ba55a7b56c9361cdb5d367a35f3c924193d265a8);
  restore that name without .raw to reproduce the rejected hypothesis.
  The probe required a grey casing with no painted tooth; this route had zero.
  Assertions below line 105 were not reached. At 1367 it instead saw a non-grey
  centre with 2 grey and 15 bare metal samples, a sides event and a cut play.

The original source moves the wrist but not the joints. At the four early
stops they differ by 1.105–1.153 m. The settled player check rejects aim,
but the older Sal-only fallback still used that pose. Its homogeneous skin
reading overrode a reachable grey centre during an already successful cut.
The action and stop followed that classification on the same tick. Apply
the same wrist coherence rule before the fallback. No-joints poses retain
their existing fallback. No reach, hair, loop, command or reply changes.

| Right | First play both | Old stop | Old measured exit | New stop = new measured exit |
|---|---:|---:|---:|---:|
| Down 30 |1359|1371|1379|1379|
| Down 90 |1662|1689|1691|1691|
| Up 30 |1249|1263|1269|1271|
| Up 90 |1343|1354|1439|1439|

Up 30 failed at line 309 (skin on grey); the other three at line 320.
The earlier up-30 skin event and temper response at 1263 are now at 1271,
and the bald event at 1314 is now at 1315. The independently measured
boundary is live, not a fixed timestamp. All four left MEASURED lines
match byte-for-byte. All eight retain the $170 to $160 change at tick 1966.
