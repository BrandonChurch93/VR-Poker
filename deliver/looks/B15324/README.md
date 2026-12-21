# B15324 · Standing bottle and unseen quarter on X

One combined invocation on clean detached lead/join-b15322 at 39a6153eb82cbdbd89e0dfbcfd0e8b23f7c702eb, tree b43211cc19dd5d9dfa30b6544a0f7c2d03e57933. Both files passed, 5/5 cases, exit 0. This was start 3/3 for both; no further starts. B15317 was not selected. No product changes, renderer, physical headset, public visit, audio check or general release verdict.

## Observations

- B15318 4/4. With the palm 104 mm beyond the standing bottle wall and the nearest fingertip centre 107.299 mm away from it, the empty squeeze held nothing for 24 samples and the bottle had zero drift and lift. The near-wall, neck and tilted controls each held the bottle for 24/24, carried and released it. Lift 196, 303 and 184.093 mm respectively. Simulated live controller input, not mesh contact measurement. [Earlier red and green](https://github.com/BrandonChurch93/VR-Poker/blob/ffb9d50a3961f2e1dcbf708b937c365a89caa332/tests/B15318/receipt.md).
- B15319 1/1. Cracked at 229, two scooped at 230, single released at 233. Floor 260, last landing 271, rest 278. Stayed through all eleven vetoes 279–289, away on the first safe hand gap 290 and still away at 291. 9 issued, 8 remaining, no gathered or in-glass credit. Wallet/card $190, opponents $200 each, You $190, pot $0. Table role with actual shop debit, staged piles, supplied stage and views; not a complete live hand. [Earlier red and green](https://github.com/BrandonChurch93/VR-Poker/blob/461bd2b044b3eda0f25245162337da656f70e90c/tests/B15319/green.md).

## Provenance

Dec 20 2026 MST, job 64205, 20:20:35–20:20:46. Estimate 6 min, hard cap 12 min. Node 20.20.2, Vitest 4.1.12, duration 8.69 s. Fresh sparse worktree, existing dependencies copied from the unchanged lockfile installation. Free bytes before 16102653952, after 16102645760. External reference copy verified against tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 (16 Git hashes, 15 manifest rows and 14 configured keys). Git clean before and after. Product blobs matched isolated greens: src/hands/system.ts 861ac13411368206a1071d34649c19d10ab8e1e1 and src/scenes/table/acts.ts b63e3e2dbbd9b1cc4928b0e0a0dc56918bb7c790.

| Frozen test | Git blob before and after | SHA256 |
|---|---|---|
| tests/B15318/whiskey.test.ts | 201ed0ed794ad3cee38c00650eb5328ac432a047 | 5892ea07ec28f58d5630982cbfb42d16493cffa1d6fbf398204056568b7afa04 |
| tests/B15319/floor.test.ts | 2c00fcfa2a3588f764631f997d8d3dd3b5aee558 | 1e79636085474a7aa55dd25e449402db87b02438b3005d9571faf2dcf4f0ae60 |

[Raw merged output](X.log) 4145 bytes, SHA256 2e8f8b31a9afc65a1416886fdd40532213add30091dafe2bb69e1ae8d6611603. Historical invocation only:

~~~sh
export TZ=America/Boise VRPOKER_AGENT=night-integration-b15324 VRPOKER_REFERENCE_COPY="$(realpath ../out/verified)" NO_COLOR=1
timeout -s KILL 720 node_modules/.bin/vitest run --project unit tests/B15318/whiskey.test.ts tests/B15319/floor.test.ts --maxWorkers=1 --no-cache --reporter=verbose --no-color 2>&1 | tee ../out/B15324-X.log
~~~
