# B15041 · Free fingers at settled dice

December 20, 2026 MT. Gameplay only. Production fd414a93ca302cc8f99b1834779f2453b385c598 on cc1e2b0b564904b8edb1723c3cfc4e5f0bc4aa17. Only src/hands/system.ts (+43/−8), blob 356f309c0fd16f8a905069204c640900d987448e → bf881b64b167f44f133bca7aac36088ee555b2ba. B15041 test unchanged, 8618e64c65bb368f2e4e612d85cc0bde96506e1d. Tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 verified by metadata; blob copies into out/ only, 15/15 SHA256 and 14/14 config keys.

## Change and bounds

One port query per tick selects confirmed settled table dice. The still-hand checksum includes their poses and dimensions. For a free or lost hand, the wrist offset carries a lazy check of the displayed finger skin with the current thumb wrap. A face-flat die can have any face up. Project onto its horizontal midplane in die coordinates, subtract squared distances outside the footprint from the skin radius squared, then lift by the remaining vertical extent above its top. Use the existing rounding allowance. Each keepOut pass, including shortened retries, rechecks this at the new wrist position. No new collision rule on a held grip or on moving dice.

No writes to a die or change to measured input, velocity, reach, eligibility, pinch priority or timing. Next-tick pickup uses the prior clay wrist as before, so another grip immediately beside a resting die could be affected by the corrected wrist. Cost of the extra table scan, all possible adjacent arrangements, visual occlusion, wrist step maxima and real XR are unmeasured. This tests finger samples, not a swept mesh.

## Measurements

C diagnostic blob 13bf772e51967dac4167a03eb848ea25bbfff920: eight free contact rows, right index 8.140863 mm inside the companion at world 950. D attempt 1 was a transform error, not a measured red. No baseline relaunch.

On attempt 2 the unchanged B15041 checks passed on both hands, film and rough, both served dice. Zero FREE_CONTACT rows. Nearest free clearance in mm (positive outside):

| Hand | Before primary | Before companion | After primary | After companion | Grab → release | Held / fully closed |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| Left | 0.619020 | 0.000980 | 9.955131 | 17.274478 | 959 → 1135 | 176 / 170 |
| Right | 3.582298 | 0.001037 | 9.955098 | 2.213158 | 951 → 1118 | 167 / 161 |

Same pickup, release, turn, rest error and held counts as C. Worst held penetration 0.767362 mm. Both pairs returned asleep to the table; no throw. B15011 passes both primaries for both hands and 24 cube turns per hand. B15028: on either hand an active index on money is not displaced by a closer pinky brushing a bottle; the read leaves things and game unchanged. An eligible whole grip takes the bottle; an intervening bottle and another closer eligible candidate retain the veto. An open brush can still shove a bottle, not grab it. Keepoff: zero unrelated standing-object contacts on each of four 9,300-tick runs. These are specific interaction checks, not proof against every possible shove or occlusion.

## Run

Install 30294, 17:57:37 MT, 60/120 s, passed. Job 16376, 17:58:19 MT, 120/240 s, 17,398,532 KiB free before launch. Only D launch here, second overall. No renders or builds.

The combined job stopped at the 240 s cap (exit 124, 18:02:19 MT); no suite-wide pass. Raw attempt2.log shows 87 individual passes and no reported failures, including reach, generic stack/dice/roll/glass, tracking recovery and the at-rest skip check. The second skip test (whole scripted hand parity) has no result. No retries here.

```
node_modules/.bin/vitest run --project unit tests/B15041 tests/B15028 tests/B15011 tests/hands.grips.test.ts tests/hands.keepoff.test.ts tests/hands.reach.test.ts tests/hands.skip.test.ts tests/hands.mouse-dice.test.ts tests/hands.qa5-dice-lighter.test.ts tests/table.dice.test.ts tests/dice-twin tests/hands.recovery-close.test.ts --maxWorkers=1 --reporter=verbose --no-color
```
