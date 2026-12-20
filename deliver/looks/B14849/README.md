# B14849: the opener's false slide at felt contact

Base 3945ac780970a5a8082a4b05b853f97428f1dbdf. Regression 49956de89b74980a90cc52243bf7bf00c4dab6ab. Product 4ea8fb03a759efb347d27a660e211483316901d6. One product attempt. The five B14827 mouse failures are **still red**. The independent table defect was movement after the release, before sleep, not the original choice of a different landing spot.

## MEASURED: unchanged original mouse input

The fan row in src/scenes/table/queries.ts is a reserved outline even without a visible card there. Both goals are inside that keep-out by the laid shapes. The strict test checks the requested goal at mouse up and again against the release, not against the alternative returned. Its drift check starts at sleep, too late to catch this slide.

| Post-step tick | Observation |
| --- | --- |
| 905 | Bottle at requested (−0.15, 0.38) would overlap the fan reservation by 37.088 mm. Legal alternative 70 mm away. |
| 933, 938 | Released and slept at (−0.2155864, 0.4044625); no slide. |
| 1640 | Opener at requested (−0.025, 0.405) would overlap it by 77.701 mm. Legal alternative (0.141480718, 0.322053134), 186 mm away. Initial yaw 2.121041 rad; fan gap 5.246 mm, house gap 5.164 mm. |
| 1650 | Left wrist first exceeds 560 mm while still holding the opener: raw and solved 562.112 mm. Peak 617.947 mm. This is the mouse put-down path before release, not a table impulse. |
| 1667–68 | Final yaw 1.927195 rad. Laid fan gap now 4.041 mm, below the placement margin, house gap 11.723 mm. True tilted house gap 22.443 mm. Release error 186.000 mm, no lateral speed or spin. No named place. |
| 1671 | Same felt landing before and after, 0.57225 m/s at (0.1414807, 0.742, 0.3220531). Before: low-card lift by 0.966 mm despite both outlines being clear. After: no such lift. |
| 1672–74 | Before: offCardM begins at 2.5 mm, speed +0.3 m/s in X, final displacement 8.996582 mm. After: 0 mm, 0 m/s. |
| 1677–79 | Sleep at 1677 instead of 1679 because there is no slide. Same sleep rule. Final cursor error 186.000 instead of 194.094 mm. Neither moved after sleep. |

The opener is a non-flat box in kinds.ts. Without spin, stepOne kept the held tilt until sleep. outlineAt then used a bounding circle for a non-upright box, so overCard and slipOffCard read contact where neither the held nor resting box touched. The fix applies the existing settleTurn at felt contact only for a tilted opener with zero lateral velocity and zero spin. No new position, clearance, input, clock, sleep or impact rule. The overlap control still moves clear of the house card. The simulated right-hand regression reuses the measured left-hand release pose; it is not a right-hand mouse or headset run.

## Reproduction and limits

Use a verified external reference snapshot via VRPOKER_REFERENCE_COPY. Tests on the clean product: npm run typecheck passed; gameplay.log 46/46 including stock hands/beer, low-card, far and both added suites; shaders.log 2/2 rough and film with zero shader or GL errors. Commands appear at the top of the logs. At the regression commit red.log shows two failures (both hands) and the real overlap control passing. No prior dedicated fix identified in the reviewed table/queries, things, kinds and mouse histories; prior served-object support and beer withdrawal are different paths.

For each strict run overlay the unchanged B14827 tests/grip-life/night.test.ts from 1899f0318f5162302c89d4a077d82b320b75eb8c (blob 106e717100f67a1e00ea6708802fba5981e61cf7) on the base or product in a separate checkout. Run `npm test -- tests/grip-life/ --reporter=verbose -t 'physical ante: original'`. strict-before.log and strict-after.log both exit 1. Only tool and events differ at the LIFE top level. Identical faults, take 684, pop 1489, pay 2081, end tick 2348. No free route substitution. The overlay src trees match the base and product respectively (5c462e9a8154bbe503996dcdc529e0ef38a37d47 and 6a7f7171688dc9023f94ae889536e39fe6b05955).

For diagnostic replays only, put the two .ts.txt files under tests/case-placement with the final .txt omitted beside that same overlay. Run `npm test -- tests/case-placement/observed.test.ts --reporter=verbose -t 'physical ante: original'`. The observer forwards production calls. before.log and after.log retain selected OBSERVE lines and each full LIFE line; the latter matched the corresponding standalone strict run byte-for-byte. Observer here/atAnswer measure laid outlines at current yaw, not tilted geometry. The separate regression measures both. Terminal formatting stripped. No hands or shop edits, no combined branch claim.
