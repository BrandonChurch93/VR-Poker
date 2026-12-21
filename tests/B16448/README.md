# B16448 · pour return across pageshow

Base e1bb61812b80ca2fcd3459ef91639d00ddec0ac3, tree
dba29fed2f67721bf45fc77340b68ea4b0f9d0fc. Simulated network, page events,
grips and FakeAudio. Real stepLiquids, stepPours, stepPour, page retry,
loader and player. No captured sound or device-listening claim.

## Outcome

On base the observed-waiting control started exactly once at 1.05 s. If
the file loaded before the next draw, 5 live cases instead started zero
times (14 other checks passed). After repair both timings start once at
1.05 s. When the beer bottle starts at 660, both bottles pour and the
writer moves the same stream to whiskey at 664, the draw at 665 starts
on the whiskey at 1.0666667 s, not a new clock at 1 s. The synthetic
manifest's loop begins at 1 s. Later motion updates the panner in place.

The existing per-log owner remembers the initial play tick across SET.
The loaded-only exception requires this exact stream's owner and fresh
completed flow (world.tick − 1), not just the writer's 15-tick smoothing
tail. It leaves ordinary waiting, 50 ms fade, stop and one-shot paths alone.
The tests also cover moving an already recovered loop, a dry hold followed
by resumed flow, invalid rows and a cloned log. There are no new requests
for this file, no extra decode, and no new sound rows from drawing.

## Checks

- Red: node_modules/.bin/vitest run tests/B16448/pour-return.test.ts --reporter=verbose
  (before the additional post-repair provenance check and live SET assertion).
- Green: node_modules/.bin/vitest run tests/B16448/pour-return.test.ts
  tests/B16382/loop-return.test.ts tests/B16393/motor-return.test.ts
  tests/B16400/transfer.test.ts tests/sound.pour.test.ts
  tests/sound.pour-space-b16107.test.ts tests/sound.pourmiss.test.ts
  tests/livesound.broughtback.test.ts --maxWorkers=2
  (90/90 in eight files, including 20 new tests).
- First npm run typecheck: sparse checkout missing public/faces/G5.15.json
  imported by tests/B15304/first-toss.test.ts. See tsc.log.

No installation. Copied the locked dependency directory after comparing
lockfiles. Detached manifest and 15 copies verified. Minimum free bytes
7516192768 for a single run, 9663676416 for the parallel pair. Logs retain
timestamps, free-space and results; local working path masked. No paid
usage (0/0), deployment, simulation or persisted log changes.
