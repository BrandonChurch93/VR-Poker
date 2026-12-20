# VR Poker · B14813 · independent gameplay verification

December 20, 2026, Mountain Time. Detached clean B14811 e406d00b7cf4753ee3070db83e3aa5e6385fbb5a, tree 67ba04782b86dcaef2f1f4a9eb6ebab299559e86. Separate evidence branch on 802f114e207b3ee382032ad9355de4de2dd112cf. No product edits or joins, no pin or timing changes, no deployment or headset claim.

## Inputs

Verified B14811.bundle SHA-256 e44251eb103d372e2f9c82dddaf7b5aa6f9fe25aec998f15f8285c09c959ba65. Git verified prerequisites ee3ba0e0ab73ce2def8b40f6f450803cae3f4eb9 and 802f114e207b3ee382032ad9355de4de2dd112cf; locally fetched refs/heads/lead/b14811-proof. External approved copy rechecked with sha256sum -c MANIFEST.sha256 (15/15 including contact sheet) and prepareReferences() (all 14 configured). Same sparse checkout and npm ci dependencies as B14781; Node 20.20.2, npm 10.8.2. Before each command: clean git status and 17 GiB free. VRPOKER_REFERENCE_COPY set to the verified external directory, TZ=America/Boise, NO_COLOR=1. One browser test process, sequential independent tier loads.

SHA-256:

```
8d3a497fcef639116215e996905de6ac1c41d6b06126a00e573ada15528fea3a  tests/room.shaders.test.ts
c8ce282f36e307afb9e8ca24e2c15a862bb105369c20847b03aaf42635102c79  tests/pot-flight/geometry.ts
e90042a39fbb765a2f7da3b53b7c49182016ab9c574f5c06a29d0ebebb2dfc74  tests/pot-flight/payment.test.ts
51ddfcefca8ae5da231ca27638136dfe00f98eea3e64209bae4fce5894e6cfc6  tests/pot-flight/single-grip.test.ts
a992048b851c3cd8a92fb8588cfa1961e25d15b2819a06f8b71cbdd4bfb2bfab  tests/empty-approach/guide.test.ts
00c74b7a9e6317d81673759972a9758ce88024c71ebc7d7b1c330462ce50375f  src/hands/sources/mouse.ts
3827ada170d3a10823f58b60dbb0497ef938b14f92256db3f0f19eebbe4efa5c  src/scenes/table/onmove.ts
```

## Commands and scope

First four launched 14:52:36, controls 14:53:04. Timeout guards are external, not changes to the tests.

```sh
timeout 12m npm run typecheck
timeout 18m ./node_modules/.bin/vitest run --maxWorkers=1 --no-file-parallelism --reporter=verbose tests/room.shaders.test.ts
timeout 26m ./node_modules/.bin/vitest run --maxWorkers=1 --no-file-parallelism --reporter=verbose tests/pot-flight
timeout 26m ./node_modules/.bin/vitest run --maxWorkers=1 --no-file-parallelism --reporter=verbose tests/empty-approach
timeout 26m ./node_modules/.bin/vitest run --maxWorkers=1 --no-file-parallelism --reporter=verbose tests/table.{landing,startmoney,moneydrop,paid-call,paidnow,paidsametick,allin-refunds,pot-glass,heldpush,owed-reserve}.test.ts tests/paid-stamps tests/floor-cash-visible
```

- Typecheck: exit 0 in 18.864 s.
- Empty approach: 2/2 pass, exit 0 in 26.575 s. Right wrist press 967 to hold 1027, left 979 to 1029. Both remained below 0.56 m reach and reported zero drift. Peak step 35.0314 mm right, 35.4635 mm left.
- Room shaders: 2/2 pass in 355.952 s, exit 0. Rough 142 compiles, 71 links, wall RGB 117/84/60. Film 216 compiles, 108 links, wall RGB 116/83/59. Both reported zero shader, console shader or GL errors; six print slots and one fully drawn developed picture. The bundler deprecation warning is retained in shaders.log.
- Pot-flight: 6/6 in 346.285 s, exit 0. On both tiers Vince's six-stack raise released at 61080 and landed from 61093 to 61100, maximum step 59.2284 mm. Donnie's ante released at 81692, landed at 81711 and peaked at 58.2627 mm rough, 58.2547 mm film. No held, collision, sweep, bounds or prop faults reported. Seed 93 two-stack calls agreed on both tiers: release 104620, ends 104632 and 104633; release 110760, ends 110770 and 110774. See flight.log for individual IDs and speeds.
- Existing controls: 62/62 in 12 files, exit 0 in 234.220 s (controls.log), including landing, money drop, ante and payment timing, refunds, pot-glass, held pushes, reserves, stamps and floor visibility.

Total 72/72 across 16 files, plus typecheck. All five command groups completed on first attempt. Last completion 14:58:32 MT; clean detached status after all five.

The stock failures and timed-out checks at B14781 (55bc6a3e966b20872c87446f65138d084b904fa5) are not rerun or cleared here. The single-grip fixture checks two specific post-release calls, not the two earlier coincident in-hand calls flagged in its source.
