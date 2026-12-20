# B14832 — B14826 house withdrawal baseline

Two of nine controls passed (tap, abort). Eight ran here once; the ninth, Back, was already measured independently. No new run on either B14825 house candidate. This is a baseline, not a passing release check.

## Inputs and execution

Only tests/house-withdraw/night.test.ts from 9da67cde57bb40765ff2d960dc5f6b54adf6801a, blob 26f6fabf8840e1263643008960aae6f4d242d1ed, added on detached B14826 52296c6269e4399e2a4c3c7991b70fd5dc9e57b7. The local child was 014f63bad1ed56bd4f68047b59b9c05f631d55f6, tree 1b5bb2b07a199379d85db6baf2bc50f7059f5fbc. No production or existing test changes. Proof ancestry is separate on 802f114e2.

Fresh external archive of B14826 references/approved before checkout, 15/15 manifest and 14/14 configured file checks, originals absent. Set VRPOKER_REFERENCE_COPY to that external out/fresh directory. Clean install, 11 GiB free at test launch. Back alone was excluded to avoid a second run, not to omit the red. Runtime 18.327 s, exit 1. See run.log and eight.json (SHA-256 32c3a7d34a0d5bc0d00841910aca87ba34c82ed9911fb3115136a35cdf13d50d).

```sh
npm ci --ignore-scripts --no-audit --no-fund
o=/home/user/workspace/control14832-out/out
timeout 360s node_modules/.bin/vitest run --retry=0 --maxWorkers=1 --reporter=json --outputFile="$o/eight.json" tests/house-withdraw/night.test.ts -t 'withdraw (tap|abort|switch|E-before|E-after|far|house|rank)$'
```

| Control | Observed on B14826 plus fixture |
|---|---|
| tap, abort | Both passed. |
| switch | Right reach at 432, missed withdrawal at 510. The baseline does not have the later houseReach state tested by the switch assertion. |
| E-before, E-after | Both missed the house card by 606; no grips or expected pick/put. |
| far | Right reach at 432, before any drag; travel 305.715 mm. |
| house, rank | Right reach at 432. Subsequent regrips at 735 and 741 respectively. |
| Back (existing evidence) | Right reach at 432, hands at 702. Right arm over 560.001 mm at 432–494 and 1229–1361. Peak 1032.510 mm at 1286. |

In far, grip occurred at 430, the measured right arm was 564.177 mm at 432 in reach mode, and the first drag input was at 494. Peak 785.187 mm at 562 occurred at the end of the first leg toward z = 0.05. A long carry and a legal reach are different tests.

## Back comparison using existing evidence only

The other worker's B14826 fixture child was d31b5491834ebf6a8aaf76fc8d1515432a43e7a6. Read the saved JSON from proof 2b05509f06efc16b6478e8aeaca0a4dea381cec1 under deliver/looks/B14825. The three files are baseline/house31base.json, first/house31a.json, second/back31b.json. For each, select the assertion titled "withdraw back" and inspect meta.trace.rows. Each row has tick at 0, phase at 1, head at 5, houseReach flag at 6, right hand at 11, house position at 12 and hand clearance at 15. Within the right hand, mode is 1, arm distance 3 and speed 5. Units are m and m/s.

All three rows at tick 702 have hand gap −0.656498 mm. The two house trials have identical serialized rows through 1286. Their first difference is **1287**, on the first move toward home after the wheel turn, not during the Back tap. In trial 2 the head moves from approximately (0.001, 1.147, 0.829) to (0.033, 1.074, 0.685) by 1310; trial 1 stays at the former pose.

| Tick | First trial | Second trial |
|---|---|---|
| 1330, before up | Horizontal card offset 0.952 mm | Offset 57.539 mm |
| 1331 | Right enters reach | Right enters reach |
| 1343 | Arm 504.6 mm | Arm 579.5 mm, first over-limit step |
| 1346 | Released | Still held |
| 1372 | At home | Released, horizontal offset 543.517 mm |
| 1380 | At home | Peak arm 801.487 mm, card x 0.16358, z −0.23387 |
| 1390 → 1391 | Free, arm stays on limit | Free, houseReach clears; arm 766.6 → 560.0 mm, wrist speed 13.034 m/s |

## Source-level boundary

In the public 598fa6ff17988a9a1889120b06880b9fdd8060a9 version of src/hands/sources/mouse.ts, lines 7813–7831 add ray-based support on a moving, face-down carry. This matches the first differing row. Lines 4473 and 4522 bypass the free-place call within 50 mm of the take position. The observed card centers at 1330 lie on opposite sides of that radius. The exact projected release center (`lets`) and table answer are not in these traces, so crossing that branch is a hypothesis, not a measured fact.

Lines 4556–4569 ask for a free place and reconstruct a carry there. Lines 5492, 5605 and 5826–5837 can select a separate across-then-down path. The second trace moves horizontally at held height during the opening reach before descending far from home. This distinguishes the late reach from the earlier contact and from a release-only wrist jump. Lines 7803–7808 clear support when the hand is empty and its line has ended. The large speed sample coincides with support clearing, not with the grip opening 19 ticks earlier. No new source, resolution or trial was used to test causality.
