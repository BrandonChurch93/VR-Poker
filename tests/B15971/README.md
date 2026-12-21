# B15971 · Donnie takes the far side of an occupied glass guard

Start 2: **2 files, 2 tests passed** in one serial invocation. The [first witness](https://github.com/BrandonChurch93/VR-Poker/blob/cd62d9fa5621f9c3b283abf59186fd8633c6b5f0/tests/B15971/README.md) found 10.242 mm of passive penetration at tick 3568 in both bodies. Its unchanged input now leaves 54.349 mm rough / 53.157 mm film at that tick. Minimum measured clearance over the companion's full sequence is 1.194 mm on the return, tick 3632.

## Change and scope

[Production](https://github.com/BrandonChurch93/VR-Poker/commit/4d4d51f4b5b156f8422b3a2d69253f739fdffcd7) is a direct child of J 0df5bb02224f0ceb82410a564d7eed6f2e5b9648, tree 91109518f9cf1e8527c0e66b30d94cf90e3d7932 for production. Only src/scenes/donnie/built/man.ts and glasslane.ts. No gameplay input, command, timing, shared solver, rig or asset changes.

The drawn arm offers one outside stroke only during Donnie's applied glass.donnie line. Its envelope uses both tracked hands, including the left watch and articulated fingers. The wrist swings about the posed index at full share. It uses the original two-bone solve and checks reach, cover and actual posed skin samples against the hands, tabletop and existing glass intrusion. If the offer is invalid the original pose returns, with the reason available on the draw result. No motion is written to the world or carried between draws.

The swept corridor and finite sphere/vertex samples are approximations, not triangle or continuous collision detection. This result covers one live controller simulation in two body tiers. A different approach, a fully covered rim or a moving obstruction can still defeat the single offer; restoration is not a guarantee of clearance. No headset, live frame budget, rendered imagery, unrelated guards or stock suites were tested.

## Measurements

[Proof child](https://github.com/BrandonChurch93/VR-Poker/commit/9b6e2425a45a5b28eb71f32eb56ba81c8aecd95a), tree 0f7120b582ba40ff6515f879147e49d2f6b7c10f. [Original witness](./passive.test.ts) SHA256 24b24fa2f70b25a58de41c09c008489d936d149e4fa5475e5c9dc918d0d87860, byte-identical to start 1. [Companion](./continuity.test.ts) SHA256 32da32578b579e7195836d7545d0ed4684ae42f94e064f15eaacd35c3496b58b.

The live hand.ante replay (seed 1987) had just one attempt on Donnie's glass and hands.grab.glass.donnie at 3544. Trigger up 3548, stationary by 3560, zero passive travel, lag or blockedBy; no holds, commands, extra event or turn/balance change. Donnie temper 0 → 1 as before. Arm 541.470 mm ≤ 560, head displacement 447.925 mm ≤ 450.

The companion checks every simulation tick 3544–3680 (137 per tier, not just the body steps). Both apply 120/120 offers from 3552 through 3671, zero refused, full share 3596–3627 (32 ticks), released 3672. The live inputs finish before the test-only bone reads. The following values are measured on each body:

| Measure | Rough | Film |
|---|---:|---:|
| Max full-share index error, mm (limit <3) | 0.000517 | 0.000517 |
| Max wrist step, mm (limit 60) | 43.655 | 43.655 |
| Max elbow step, mm | 39.624 | 39.624 |
| Max distal finger step, mm (thumb) | 46.431 | 46.431 |
| Max index step, mm | 44.149 | 44.149 |
| Backwards seek error across seven bones, mm | 0 | 0 |
| Clear vs disabled mismatches / controls | 0 / 35 | 0 / 35 |
| Non-guard pose mismatches | 0 | 0 |
| Deliberately blocked rim (left wrist at target) | occupied, exact restore | occupied, exact restore |
| Active drawAt mean / peak, ms | 2.415 / 6.835 | 3.510 / 17.652 |
| Peak across all 137 forward draws, ms | 7.107 | 17.652 |

Times measure full Node drawAt pose calls, not incremental cost or GPU time. After lazy index selection, at most one extra IK solve and two skin passes per occupied draw: 1,012 rough / 1,749 film vertices per pass. The companion tests skin against the right player hand including inter-joint points. Its separate controls compare the distant rotated hands with tracking disabled, then check restoration when the rotated left wrist occupies the target.

## Run

NO_COLOR=1 npm test -- tests/B15971/passive.test.ts tests/B15971/continuity.test.ts --maxWorkers=1 --retry=0 --no-cache --reporter=verbose

Dec 21 2026 01:41:31.777–01:41:54.839 MT, 23.062 s, exit 0. Estimate 60 s, dedicated PGID 22992 verified, 120 s hard group SIGKILL not reached, group gone. Disk free 12,861,341,696 → 12,861,292,544 bytes. Clean before and after. Independent module copy preserving modes, root .vite caches omitted; checksum comparison clean. Node 20.20.2, npm 10.8.2, Vitest 4.1.12. [Console](./green.txt) with worktree redacted and trailing whitespace removed. Raw SHA256 d9a74756d2cb6b84024ea510b77a0b80a01c2d867e34d597b74700ae5a5215a8. No third start.
