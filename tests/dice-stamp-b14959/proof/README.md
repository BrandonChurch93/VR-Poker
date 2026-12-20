# B14959 — separate the two releases

A paid pair thrown from one hand and two dice thrown from separate hands can have identical throw and rest ticks. The fallen companion also retains its own history when the player lifts only the primary. The table now records the launch on the second die, not on the order.

## Revisions

- Product base 6a6c18e8c28c2eb0e558f158b54729cff65832c7 (not the B14946 proof), tree 09bbbb54bedf6b4169bb76721c7db06281d74736.
- Red 4814e0dad006e4983e8726fdf13fe219ed9f58e9, tree 2b515451e3ffb35279490a4ef19f1061e34b3614. Added tests/dice-stamp-b14959/launch.test.ts. Four behavior failures; two regrip controls passed. Type check passed.
- Product 1204d8773acaaebd5cbe4dba4b9580a2e1a6c776, tree f76ce5cf394d9cee6308875437d6b634f7b28af4. Changed src/scenes/table/dice.ts and acts.ts; appended four serialization and stale-witness checks in the new test. The first six cases and previous suites are unchanged.

## Launch and scope

In dieLetGo, launching the ordered pair together records pairLaunchTick on its .2 member, whichever member led the grip. Throwing .2 independently records false. A fresh grip clears the picked-up piece's launch, throw and rest markers, whether it leads or rides beside the other die. Reusing only the primary cannot change the abandoned companion's receipt. The new field is a number or boolean on the existing data object. The tests check a JSON round trip of that object, not an entire save or replay.

An absent witness on a previously thrown row preserves the old joint-tick rule for legacy data. Separate simultaneous releases in an old unmarked snapshot cannot be distinguished retrospectively. New actual launches do not rely on that inference; malformed or stale markers fail closed. Explicit solo throws cannot qualify. The rest, actual landing, claims, input and hands head samples with a stereo allowance, stage and order protections remain. A primary must still be settled on felt, unclaimed and no longer in flight. No reversal of order roles, removal of the primary, new charge or return is introduced.

## What the checks establish

The new tests stage the order, grip poses and post-impact drop poses and velocities. They exercise hold, takeMateAlong, release, dieLetGo, stepFreeThings, stepDice and stepBroken, not a new whole-game trip. Each initial launch is at tick 20; the table computes contacts and rest. A quiet placement uses layAt. For the regrip-as-mate guard the test brings the primary next to the floor die before picking them up.

- With either piece leading the pair, the old code kept the fallen die after the primary was put back alone. The fix keeps it during the grip (39) and pending reach (40), then removes it at 41.
- Two independent releases with matching ticks incorrectly removed the second piece. It now remains on the floor at 39 with an explicit false launch marker.
- An independent throw of the primary used to block cleanup after settling. The new code keeps the fallen die while the primary flies and removes it at 51, after its partner's new rest at 50.
- The companion's own regrip, direct or alongside, cancels cleanup. A stale stamp does not qualify.

The unchanged B14946 mouse-source test separately buys on the printed card, takes both, throws at Sal, supplies an upward input orientation after the rests, and plays poker by shortcuts. It still reports the first hidden gap and cleanup at 9393 and the second decision at 10554. It does not enact the new regrip scenarios. No browser walkthrough, headset measurement, full gauntlet, standalone build, parked dart, timing, bottle or pot-flight runs.

## Reproduction

Node 20.20.2 with the existing locked dependencies, TZ=America/Boise, NO_COLOR=1. VRPOKER_REFERENCE_COPY points to the same whole-directory scratch used for B14946; refs.log is its prior verification, not an additional run. Use the game root. Each raw command log includes the revision, tree, disk gate, timeout and exit.

~~~sh
# Red: baseline.log (exit 1), type0.log (exit 0)
timeout 80 node_modules/.bin/vitest run --maxWorkers=1 --reporter=verbose tests/dice-stamp-b14959
timeout 120 npm run typecheck
# Product: focused.log, type.log, controls.log, shaders.log
timeout 180 node_modules/.bin/vitest run --maxWorkers=1 --reporter=verbose tests/dice-stamp-b14959 tests/dice-tidy-b14946
timeout 120 npm run typecheck
timeout 240 node_modules/.bin/vitest run --maxWorkers=1 --reporter=verbose tests/table.dice.test.ts tests/dice-hearing/provenance.test.ts tests/dice-twin/throw.test.ts tests/ball-tidy-b14935/guards.test.ts
timeout 600 node_modules/.bin/vitest run --maxWorkers=1 --reporter=verbose tests/room.shaders.test.ts
~~~

Product results: 10 new and 36 previous focused tests passed, as did all 57 adjacent controls and type checking.

Both shader cases passed: rough 142 compiled / 71 linked, film 216 / 108. No shader, console shader or GL errors. The helper emitted an inlineDynamicImports deprecation warning. Total 105 passing cases. The B14935 live ball test was not included in this run.
