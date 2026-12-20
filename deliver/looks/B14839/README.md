# B14839: case entry only

Base 802f114e207b3ee382032ad9355de4de2dd112cf. Regression 70ac44304ea51c82ce2387ef696057ed37962952. Product 3945ac780970a5a8082a4b05b853f97428f1dbdf on agent/case-entry-b14839. No prior dedicated product attempts found by B14838; one product attempt here. B14827 measured rather than edited this issue.

## What changed

Only the creation point of a new case beer changes. The trigger remains the original grip point inside the open case, after all existing stock, ownership, close-edge and tracking checks. At that point an upright cylinder intersects the fingers. Simply spawning at the final wrap seat also intersects the thumb as it swings round. Instead, an upright, thumb-up wrist starts the new bottle one diameter farther along the fingers than the trigger point, at the authored wrap's palm clearance and the same room height. The existing seven-tick close brings it home. If the upright axis does not already align across the palm, the thumb points down, or the new footprint would cross a wall, the generic spawn remains. No relocated thing, wrist change, new hold, input edit, seed, timing or tolerance change.

## MEASURED: strict original mouse trace

The unchanged B14827 original route stays RED overall. Only the initial bottle depth fault goes away. Before and after use the same test blob 106e717100f67a1e00ea6708802fba5981e61cf7, live night.later seed 1987, native mouse actions, no state writes. Both checkouts clean. Run `npm test -- tests/grip-life/ --reporter=verbose -t 'physical ante: original'`:

- strict-before.log: B14827 1899f0318f5162302c89d4a077d82b320b75eb8c, exit 1. Two preliminary sparse-checkout runs never imported the tests (missing pipeline JSON); restored repository JSON dependencies before this replay.
- strict-after.log: local detached bc37d052ed63b7a4f9dc8cba4ea0ca3a443cfc32, tree 02e198757570e97ebbe3f3a37df738cfc761f4f7, exit 1. Reproduce by overlaying only tests/grip-life/night.test.ts and deliver/looks/B14827 from 1899f0318 on product 3945ac78. Matching src tree 5c462e9a8154bbe503996dcdc529e0ef38a37d47. The distant free-place route was not selected.

| Post-step tick | Before depth, mm | After depth, mm |
| --- | ---: | ---: |
| 685 | 31.332 | -0.066 |
| 686 | 27.624 | -0.085 |
| 687 | 18.579 | -0.072 |
| 688 | 8.889 | -0.038 |
| 689 | 1.590 | -0.023 |
| 690 | -0.008 | -0.052 |
| 691 | -0.026 | -0.026 |

Negative depth means clearance. Maximum penetration over 248 held samples fell from 31.332 to 0 mm (limit 4). Thumb 3.236 mm (limit 8). Take cue 684, observed grab 685, full 691, bottle release 933 and sleep 938. Opener grab 1257, pop 1489, ante up 1988 and payment 2081, exactly $10 once; player $200 to $190, pot $30 to $40. The LIFE records compare exactly apart from the initial take position and six partial closure samples, the depth maximum and removed depth fault. All 22 subsequent event rows from 691 onward match. Head, hands, speed, reach, cost, proxies and remaining faults match.

Out of scope: both blocked-target and both resulting target misses remain (70 mm bottle and 186 mm opener at release); the left reach violation starts at 1650 in opener lay, peak 617.947 mm against 560. Proxy negatives are retained. This is not a whole-grip gate pass.

## Regression and stock checks

The dedicated test uses real hands/table systems, tracked joints and controller input readers, both sides, no named holds. Seal, provenance, volume, orientation, next-tick ownership, no impact involving the bottle during closure, exactly one take and all seven blend samples checked. This exercises right-hand closure geometry, not a claim that the seated right arm reaches the left crate. Hardware headset behavior and off-axis contact remain UNKNOWN.

- closure-before.log: exploratory run with the new test before the product edit, `npm test -- tests/case-entry-b14839/ --reporter=verbose`, exit 1. All four fail at 31.332 mm.
- beer.log: clean product, `npm test -- tests/case-entry-b14839/ tests/hands.mouse-beer.test.ts tests/hands.qa5-beer-case.test.ts tests/hands.qa5-scripted-beer.test.ts tests/table.beer.test.ts tests/table.beercap.test.ts --maxWorkers=1 --reporter=verbose`, exit 0, 16/16. Four closures taken at 89 after creation at 88, all seven depths negative, thumb 3.236 mm. Includes scripted sealed sip, cap and real drink.
- typecheck.log: clean product, `npm run typecheck`, exit 0.
- shaders.log: clean product, `npm test -- tests/room.shaders.test.ts --maxWorkers=1 --reporter=verbose`, exit 0, 2/2. Rough 142 compiled, 71 linked; film 216 compiled, 108 linked. No shader, console shader or GL errors.

Set VRPOKER_REFERENCE_COPY to the external directory snapshot; 15/15 manifest entries including 14/14 configured keys verified. Disk free above 5 GiB before install and checks. Logs collected outside checkout, ANSI formatting stripped. No shader edit or visual grade.
