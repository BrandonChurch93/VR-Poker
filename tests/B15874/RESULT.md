# B15874 · Clipper switch positions

Base 81f8677a6590b65d61e04c06223c3d262316c5bc. The shop served two pairs and debited 60 in-game dollars. At settled grips with both pairs held away from heads, the first pair ran from tick 1201 to 1207. The other switched on at 1202, remained pressed for one tick, moved and switched off at 1205. Reverse the list and hands for the opposite case.

Two clean-tree starts, 21 Dec 2026 UTC. Per start 15 s estimate / 30 s hard. Same Vitest 4.1.12 invocation: `NO_COLOR=1 timeout -k 1 30 npm test -- --config tests/B15874/isolated.config.ts tests/B15874/switch.test.ts --maxWorkers=1 --retry=0 --no-cache --reporter=verbose`. Prior B14347/60 shared-loop evidence concerns counts and timing, not these switch coordinates; no earlier spatial start found.

- 07:31:50.207 · 402fd345bcb3dddbf47c71494de1a93def01c862 · exit 1, 3.508 s wall, free 17493684224 → 17493696512 bytes. Two failures: both on and off of the second pair stayed at the first pair's position for either hand. Two fallback controls passed.
- 07:31:59.631 · e1fbde80c1c7c8b737b26539a909a0b66accbb63 · exit 0, 3.508 s wall, free 17493643264 → 17493786624 bytes. Four passed. Second pair on → off: left [-0.29,0.96,0.31] → [-0.17,1.04,0.38]; right [0.25,0.91,0.34] → [0.19,1.04,0.38]. Exactly four unkeyed clicks across both pairs, single keyed buzz start and stop, no cut. Anonymous and scripted switches kept first-of-kind placement.

Unchanged SHA-256: switch.test.ts cd71323ef6210ae7c9a7b77b4fd852467f19f403a42447ee60c894c45af3024e; isolated.config.ts 1277c1c55e9d2a4d4155dbe08948449b879218f29035ec5c57d5739b0426be86. Shop world events only; no seated reach, hair contact, PCM or listening claim. The switch change does not alter shared loop routing or levels.
