# B16748 — Rocket release after the hand geometry split

The unchanged stock file passed 5/5 on 3621e09e0629250c6bf2147fc239e8b9a985725f (tree d4ed67c608e363686626dd885d42b41a678a3171). The hand now remembers just the port geometry in seen.solids, precisely what lines 247 and 261 compare. Neither release timing nor the expected head positions changed. This is evidence for those assertions, not a green rerun of the B16646 matrix.

## Measured comparison

| +60, after launch tick 1344 | Port sum, both builds | B16646 seen.solids | B16748 seen.solids |
| --- | ---: | ---: | ---: |
| Launch, Donnie G4.18, head Y 0.5181802115319318 | 192.9578567228496 | 299.0180641294543 | 192.9578567228496 |
| Manual release, no dip, head Y 1.2647661741027683 | 220.69080862192175 | 326.75101602852635 | 220.69080862192175 |

Old evidence: [combined.log lines 788–796](https://github.com/BrandonChurch93/VR-Poker/blob/6d4ad0697bf43354da3abab9660c9e9aba0c85b4/tests/B16646/combined.log#L788-L796) compares launch with manual +1. The [failure diffs](https://github.com/BrandonChurch93/VR-Poker/blob/6d4ad0697bf43354da3abab9660c9e9aba0c85b4/tests/B16646/combined.log#L1737-L1770) show the first failure in each loop: launch at :247 and matched manual +0 at :261. Old log SHA-256 65182d8dd1535b1003849ffae1ddf2b505a89edee7a971cbb90a3e2c07161d39.

New evidence: [raw guard](guard.log). At +60 the launch and manual +1 differ only in stageSince and letGoAt (1344 vs 1345) and seen.solids. The matched manual +0/+1 comparison now reaches and passes the subsequent two-key-only assertion. The stock test samples geometry immediately before the +60 step and memory immediately after. Its partial match allows another field, but the recursive path comparisons would catch unequal dice values. The file does not print seen.dice or a +60 die pose dump.

## Independent reconstruction

The old system at B16646 (tested 2e602d67086cfc51983c3cb6ac78d2d198446e10) and B16691 red c94d0df4c470d6ca68c1d31dc900098bdf1af335 has blob 3db5da1427ecc6a6eb9e976112cfccb6fefe9abd. Its solidsSum continues accumulating the dice into the port total. B16691 product d713e6f0d656126d9af0ca8d1ff4db6628a6260b and this target share system blob b9f047222ad24ecdb79102460e419ee263a09231 and state blob 8f73c41cbfd81ae9b1c4242ef7f1f9d2330df580. In src/hands/system.ts:613–644,1412–13 the port and dice sums start separately at zero but share the advancing weight. A skip requires both to match; a full step stores the port sum and, when present, the dice sum separately.

The inputs below are the shipped resting layout, not positions inferred from the failure delta. In src/scenes/table, layout.ts:36,237–242 and setup.ts:40–50 give the two ordered house dice. Config tableHeightM is 0.74; kinds.ts:50,147–175 and things.ts:160–164,1651–1682 give 16 mm cubes on bare felt with normalized upright yaw. src/hands/table-port.ts:318,522–536 preserves list order and shape; grips.ts:983,1127 gives three half extents of 0.008 m. The normalized second quaternion differs slightly from the raw sine/cosine because its norm rounds to 0.9999999999999999.

| Die | Position (m) | Yaw | Quaternion (x,y,z,w) |
| --- | --- | ---: | --- |
| dice.0 | 0.088, 0.748, 0.158 | −10° | 0, −0.08715574274765817, 0, 0.9961946980917455 |
| dice.1 | 0.131, 0.748, 0.145 | +20° | 0, 0.17364817766693036, 0, 0.9848077530122081 |

Six balls times four scalars plus six wall bounds advance the weight 30 times (table-port.ts:881–889). Head shape terms use the running weight plus 0.5 without advancing it. Reconstruct in binary64, not with a rounded single subtraction:

~~~js
let k = 1;
for (let i = 0; i < 30; i++) k += 0.61803398875;
let totals = [0, 192.9578567228496, 220.69080862192175];
for (const [x, z, degrees] of [[0.088, 0.158, -10], [0.131, 0.145, 20]]) {
  const angle = degrees * Math.PI / 360;
  const y = Math.sin(angle), w = Math.cos(angle);
  const norm = Math.sqrt(1 + (y / w) ** 2) * w; // hyp4 for these two yaws
  for (const v of [x, 0.748, z, 0, y/norm, 0, w/norm, 0.008, 0.008, 0.008]) {
    k += 0.61803398875;
    totals = totals.map(sum => sum + k * v);
  }
}
~~~

| Through | Weight | Dice alone | Seeded launch | Seeded manual |
| --- | ---: | ---: | ---: | ---: |
| dice.0 | 25.721359549999992 | 43.10216463036844 | 236.06002135321808 | 263.7929732522902 |
| dice.1 | 31.90169943749999 | 106.06020740660465 | 299.0180641294543 | 326.75101602852635 |

Both seeded results reproduce the old observations exactly. Subtracting the logged port values afterwards instead gives 106.06020740660466 and 106.0602074066046 due to rounding in successive additions. This agreement supports the layout explanation; scalar sums alone cannot uniquely recover pose.

## Attempt history and custody

The [main journal at 186521dd](https://github.com/BrandonChurch93/VR-Poker/blob/186521dd7f4b11c13b1baf7779c6bbae774a7432/kit/PROGRESS.md#L2021-L2027) carried both failures forward; lines 2363–2367 record the earlier starts. The [B16646 receipt](https://github.com/BrandonChurch93/VR-Poker/blob/6d4ad0697bf43354da3abab9660c9e9aba0c85b4/tests/B16646/README.md) counts two setup failures and one matrix. It remains exhausted. [B16691](../B16691/README.md) checked 10 cases across contacts, skipping and settled dice, not rocket release. The separately authorized post-fix guard used all five existing stock cases with no filters or retries. Test blob 28d40913e6254852cb8fe37ed391943dfe96fea0 across all four revisions; SHA-256 37c2ac925209a4e1b25285941d293107ae62169ddab06e2b0d6ae7316add4abb.

1. 2026-12-21 09:38:43–44 MT, static setup/history fetch, 90 s estimate / 180 s cutoff, 17,508,872,192 bytes free, 1 GiB projected growth. Detached copies verified against approved tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0, 15 SHA-256 checks and target config with 14 keys.
2. 09:39:30–48 MT, 60 s estimate / 120 s cutoff, 17,244,110,848 bytes free, 512 MiB projected growth. Both starts reserved 5 GiB plus growth. Clean target on agent/rocket-geometry-B16748, existing dependencies, Node v20.20.2. Vitest 15.44 s, exit 0. No third start.

    node_modules/.bin/vitest run --project unit tests/shop.rocketrelease.test.ts --maxWorkers=1 --retry=0 --no-color --reporter verbose

Raw guard.log SHA-256 fae6fee61b8189a13bea9242fb8cddf5d8aaa81b3206792dae0b7d251542faf9. No production, pin or existing test edits.
