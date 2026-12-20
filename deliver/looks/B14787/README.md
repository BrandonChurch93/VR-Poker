# B14787 — Donnie, right rail over his upright glass

Product d717e8e3bafaf75a3ee1612d5c8441c3a76034f2 on agent/donnie-rail-clear-b14787, off 802f114e207b3ee382032ad9355de4de2dd112cf. Red test 75051c3d4600ad8eb25d895955056ad2133c503d. This branch is evidence only, not product ancestry. No generated renders or edits to old tests. External references archive verified; more than 10 GiB free throughout these runs.

## Verdict and limits

Two attempts. First: rise over the tumbler, compensate horizontal release by rotating the nominal throw about the receiving pile. Cleared both glass checks, including the independent drawer (meshes.json), but two rough ticks of hand vertices inside departing stack boxes, one worse than baseline. Kept as attempt1.diff and attempt1-replay.json. Second: one more stack thickness of exit height, quadratic wrist descent. Same glass checks pass; zero held or post-release hand vertex intrusions against the departing stack boxes in either tier, zero hand vertex/chord against the upright glass cylinder. Same pre-touch cash contacts as baseline, outside the change. These are vertex and segment tests, not a continuous triangle certificate for the hand, wristwatch or all table objects. They do not claim arbitrary seed coverage.

Seed 3 night.first capture, autoplay with seatThree plus Sal ordinary giver, list read. Hand 11 after_draw call two from rail 2, stamp 62147, action 62148, touch 62172, release 62196, last landing 62213. Original geometry crosses glass. See before.json, first-rough.json (before, first attempt), event-after.json (final rough and film). Observer-after records in observer-after.json: both tiers 16 groups, 24 stacks, exact same rows including each landing as before.json. Per tier 1,092 endpoints and 1,068 intervals against glass; no held, release, later, interior or unresolved hits. Wrist ≤59.111 mm, stack ≤58.299 mm, pad ≤12.300 mm, hold ≤11.591 mm. Actual table instance mesh witness on each stack for all 25 held ticks plus the next: no strict crossings or proxy penetration. Includes both stack.You.13 and stack.You.14.

## Reproduce

Run below from a clean product checkout with installed dependencies and the approved verified external reference copy configured. Observer checks use a detached copy of b85d7496bbf2205462a6e93a0b35fb8dfe7a6ee9 (includes a48c92cca) with the identical product reach.ts only, never merged. SHA-256 of tested reach.ts: 77a078c4d7904348a77ed439bb10863cfd51c9d717d50d6f41341a0538bc94e4.

    ./node_modules/.bin/tsc --noEmit
    ./node_modules/.bin/vitest run --maxWorkers=1 tests/donnie-rail-clear
    ./node_modules/.bin/vitest run --maxWorkers=1 tests/reserve-events/full.test.ts tests/reserve-events/held-glass.test.ts -t 'Donnie.*rough|hand 11:.*rough'
    ./node_modules/.bin/vitest run --maxWorkers=1 tests/reserve-events/full.test.ts tests/reserve-events/held-glass.test.ts -t 'Donnie.*film|hand 11:.*film'
    node --import tsx "$P/replay.mjs" rough 3
    node --import tsx "$P/replay.mjs" film 3

P points to this proof directory. Replay uses tests/donnie-rail-clear/geometry.ts, including on the baseline. baseline-replay.json vs rough-after.json, film-before.json vs film-after.json: all game views/happenings for all 101237 ticks, first seen stamp clocks including 623 calculated landing records, 6608 ordinary and 1096 left payment draws SHA-256 identical per tier. Each of eight right payment releases compared with a fresh reach at the same world pose: maximum hand vertex deviation 0. Steps are [tick, glass gap, cash box margin, wrist XYZ, first stack XYZ] in metres. Contacts are [tick, margin, vertical correction] for negative cash vertex margins. Controls.json (lowercase controls.json) contains matching baseline/product pairs on rough seeds 2, 9 and 1987. Private e3d4a7570ba19a99133d120d137a8199e99e67ba without and with reach.ts matched corresponding rough replays: identical pre-patch stepped outputs (SHA-256 e6a998f5849bce3c0db9ae9cab804b8e17236ce2c6106e7feb09a6b61917d356), identical final every-tick outputs (395172bc85fa5aa441d2c646d9f9bfcd54516f9ba5fc91c2e0241508c9aaa3db). No private ancestry included.

The original tests/men.reach.test.ts run launched on the first attempt passed 10/10. On final product tests/men.reserve-payment.test.ts -t 'Donnie: both' remains red in both tiers at 62317: zero of two stacks at the old pinned time, also reported in B14778. No repinning. The event-based observations above are separate checks, not substitutions in that test.
