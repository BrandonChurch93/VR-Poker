# B16691 — A moved head must invalidate a resting wrist

A rising head and a distant die moving in the opposite direction cancelled exactly in the hand's old combined sum. The shortcut skipped a real collision. With separate sums the fast and full steps leave identical hand state and a vertical wrist-to-head-centre gap of 190.3 mm instead of 100 mm.

## Scope and evidence

The controlled fixture uses the real table port, house dice, hand system and a fixed open wrist. Sal's spherical head rises 160 mm; the first settled die shifts −17.74740435 mm along x, chosen analytically so the old accumulated value remains 246.29900555008888. This stages input geometry, not a controller session or a frequency estimate for ordinary play. It does not exercise poker, table physics, audio or rockets.

- [Before](red.log): 3 failures, including the displaced wrist, not just cache-field checks. The full step gives 190.3 mm; the skipped step leaves 100 mm.
- [After](green.log): 10/10 passed, 3 files. The formerly skipped hand takes the full step. The new tests cover port movement alone, die movement alone, waking both dice, settling again, no dice, a numeric zero versus absence, a JSON-restored hand and one miss when the prior dice field is absent. The zero is an injected prior cache value. Stock skip-on/off and ordered settled-dice controls are unchanged. Full TypeScript check returned 0, no diagnostics.
- The change retains the original weight sequence and ordering, but sums each group independently. The optional numeric field lives in the hands' own working memory and is omitted without settled dice. No external state, extra query, buffer or new per-step collection. New hand snapshots differ in bytes from older builds. These scalar sums do not eliminate collisions within one group. No runtime benchmark or claim of old-take byte identity.

## Pins

- Base lead/join-b16673 b365042efe58a2c2343f190e56eb7acac69da5d7, tree a6e24f8faf4d70fca36cd0fe8ae2300e53c2b855.
- Test only c94d0df4c470d6ca68c1d31dc900098bdf1af335, tree 0b7a1db90acad8e5a6c8e8264a9868be95c6e69a. Test blob 8c4c770c46e872cad2f7b321b46b7ecdd23fde5f unchanged for green.
- Product d713e6f0d656126d9af0ca8d1ff4db6628a6260b, tree 2c179f24d8f3c34354c33fdebf6dce8e74fddf84. Only src/hands/state.ts and src/hands/system.ts changed from red. This receipt follows the tested commit.

## Three starts, no retries

Dec 21, 2026 UTC. Free space gate: 5 GiB plus projected growth. Node v20.20.2; copied installed dependencies after matching package.json and package-lock.json byte for byte. Detached archive tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0, external working copy verified 15/15 after setup and before and after checks.

| Start | UTC | Estimate / hard stop (s) | Growth GiB | Free bytes | Exit |
| --- | --- | ---: | ---: | ---: | --- |
| Setup | 16:01:09–16:01:20 | 90 / 180 | 2 | 9465053184 | 0 |
| Red | 16:01:49–16:01:55 | 40 / 80 | 0.5 | 8478642176 | 1 |
| Green, then tsc | 16:02:14–16:02:39 | 180 / 360 | 0.5 | 8478564352, 8478560256 | 0, 0 |

Commands in order after setup:

    node_modules/.bin/vitest run --project unit tests/B16691/contacts.test.ts --maxWorkers=1 --retry=0 --no-color
    node_modules/.bin/vitest run --project unit tests/B16691/contacts.test.ts tests/hands.skip.test.ts tests/B16518/settled.test.ts --maxWorkers=1 --retry=0 --no-color --reporter verbose
    node_modules/.bin/tsc --noEmit

Published logs omit terminal colours, surrounding blank lines and local checkout prefix. Raw log SHA-256 before sanitization: red 63e2f4858462077bd72688b4bdbcfcfffc03bf50f801743f5f834a68e1ed63b1; green 4b4637e8f6a83fa3c2648df6af72813ac48f100768bc4b59e8894c50e3099bf0; empty typecheck stream e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855.
