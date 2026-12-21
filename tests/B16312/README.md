# B16312 · Active keyed speech follows the live drawn mouth

Donnie's E1.01, seeded live night 1987, post-step world ticks 1–240: maximum panner-to-landmark gap **140.023657821 mm before, 0 mm after**. Maximum landmark displacement from the first point stayed 99.402537967 mm. This measures the connected Web Audio test graph, not perceived location, a hardware recording or a rendered mix.

## What changed

- [Shared selector](../../src/sound/line-mouth.ts): an exact speaker key and source pair, placed audible non-loop line play, three own finite numeric coordinates. No runtime scene dependencies.
- [Player](../../src/sound/player.ts): read the speaker's existing lazy headDrawn.mouth immediately before starting the source and while it owns its key, including decode waits that start later. Use the row at first sight if missing; skip bad updates until recovery. Preserve a gain-only update; a position set overrides spatial following on the private copy. A loose tail never follows the new owner. No world retained, per-tick mesh draw, log rewrite, tick, file, gain, cut, game or mix change.
- The drawn mouth is the rig's rigid lip landmark, not a sample of moving lip vertices. A completed draw reads this state, not the prediction for the next step. The active audio key governs lifetime, not caption state. This code does not reconstruct a serialized take's missing lazy getters.

## Proof and reproducibility

The [test](mouth.test.ts) steps the actual live engine and isolates one original play row in a stable event array. It checks the non-enumerable getter, serialized night sound/men/talk around sync, a single start, key and counts through expiry, and the connected panner against the rig at every file tick. It reads shipped Opus granules for duration, not a generated performance. Separate controlled graph cases cover placement before source.start, waiting for decode, cut and replacement tails, missing and invalid landmarks, reacquisition, gain and position sets, mismatches, wordless and unplaced rows. Stock test files, timeouts and fixtures unchanged.

| Revision | Git commit |
|---|---|
| B16308 product; tree e89401b055e719fadf018a4d736d81928dc92a1d | 8d32f390946c8b83c6447d2af9c5935742284c3e |
| Shared helper only | 58f2bd8144cbf9614d5bf2d896efc4d16ba685aa |
| Red tests only | 2064019ba476f7c2af3b537cf10b60272ef6cc83 |
| Player only; tree 910df91edc7edf963faad11e607224b3095eabf0 | 8f1eacda71861398140102dc6f6dd8193ca699f8 |

All starts used the approved separate reference copy (manifest Git hash 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0, 15/15) and >5 GiB disk gates. Node 20.20.2, exact matching package and lock files with pinned local dependencies. UTC times in logs, estimate/hard stop in seconds.

1. [Setup](setup.log) 90/180, 11.20 s. Sparse checkout of exact signed base. Post-setup transport note: interrupted the first helper push's excessive object packing after its parent ceased to be an advertised tip; anchored the new branch at the same signed parent before pushing the helper. No extra setup, test, force push or product change.
2. [Red](red.log) 45/90, 8.13 s wall, 5.51 s Vitest. Run `node_modules/.bin/vitest run tests/B16312/mouth.test.ts` at the red revision. Four motion failures and two control passes.
3. [Green](green.log) 120/240, 127.97 s wall. At the player revision `npm run typecheck` passed in 9.41 s. Run the exact Vitest command logged there, 9 files, 101/101 passed in 115.96 s, including 95 stock tests. No retry. No browser, build or audio mix.

Test blob in both runs: `ab4dc8a02eea6571764f1dc66d97f391f5e20b18`. SHA-256 below covers original logs including terminal escapes.

    981d33a962bc509076cc95b9236430d878056e3dffb0eff91123527688f07042  setup.log
    342e852685479e83ced849c102ad5ed80f527f4c36c225372408b3c6b6036236  red.log
    385ec93ee302f33a80ca27bb431d456ccca12abefc73882b599a204a20eaf035  green.log
    56d96cd89462d219de7234e11a74d02a7ff53d1da9de3c5b33040790c89afb4d  src/sound/line-mouth.ts
    9843d68a66a814031d5f3d23d361b114f9cdebf82db302c1979ca2cfc98910ca  src/sound/player.ts
    e2e1e4beafd23a1e55a1f3c663600e6bb26d6d7a6202f7ef8e5254a8b0b7bb97  tests/B16312/mouth.test.ts
