# B14854 — put the opener down in the grip the table checked

The two release regressions pass. The original grip-life gate remains red for two blocked requests and both resulting cursor misses. This candidate changes the mouse path, not the table's choice of place or the slip after release.

## Scope and history

Public 3945ac780970a5a8082a4b05b853f97428f1dbdf → [additive regression 2923f78db](https://github.com/BrandonChurch93/VR-Poker/commit/2923f78db383ff7588622d5b9379e4a47b585257) → [mouse trial b40c79d6a](https://github.com/BrandonChurch93/VR-Poker/commit/b40c79d6a5ae70c5801ce084ef57c6ad5bd780c9) on agent/opener-release-b14854. Tree 57a088f2b6f963af841c37a06739c695b64d68c2, mouse blob e022fa3d8aba262df5a90b1bc328390f3f21d233. Evidence only on agent/opener-release-proof-b14854.

One red baseline and one dedicated product attempt. Public history and kit/PROGRESS.md: B1275 measured reach, 04262c1ed added native mouse beer, 88944b3d3 protected a placed beer during withdrawal, B11472/75/88 and 997ee3e7c excluded an overbroad drink picker that lost the opener, and 5e75d32b2 handled served grips. None was a dedicated correction for this opener descent. No table, shop, input, timing, limit or prior test edit.

The table selects a gap for the opener at its held angle. Aiming the wrist at the new spot turned the tool after this check. For a displaced ordinary settled grip the hand now translates the same grip instead. When a free answer is beyond the seated arm, with the other hand free and no competing lean, the existing lean moves the shoulder toward that down pose. The head and supported phase endpoints are checked; the lean lasts through the opening and rise. No wrist shortening, changed target, moved neighbour, extra placement search or named release.

## Native gestures and measurements

Both clean checkouts: npm test -- tests/opener-release-reach/ --maxWorkers=1 --reporter=verbose. red.log exit 1 (0/2); first.log exit 0 (2/2). Test blob 867379069b5ae75d10d647b5a058bc58b8522162. Same live night, no-lean miss, left case bottle, first opener use and original pointer through first lay. Then take the same opener from its sleeping position with left or right, release again at the same request and ante using the left hand. These tests check ownership continuity, tracking, speed, reach, grip depth, thumb, unintended motion of sleeping neighbours during release, actions and accounting. Blocked-target errors and proxy observations are recorded, not a substitute for the unchanged strict test below.

| Release window, up through +120 | Up / free / asleep | Peak wrist distance before → after, mm | Over-limit ticks before → after |
| --- | --- | ---: | ---: |
| First left, common to both | 1640 / 1668 / 1679 | 617.947 → 500.000 | 41 → 0 |
| Left after retake at 1900 | 2199 / 2227 / 2238 | 617.947 → 500.000 | 43 → 0 |
| Right after retake at 1912 | 2211 / 2239 / 2251 | 537.756 → 540.948 | 0 → 0 |

First trace divergence 1641. All 480 left-route and 492 right-route rows preserve tick, phase, side and held ID. Every held opener quaternion from up through last held equals that release's up quaternion on the candidate. The left lean reaches 121.708 mm, peak 0.699998 m/s, seated again at 1701. No right lean during the second lay. Whole-route max reach 559.9991 mm; speed 2.199990 m/s. Minimum hands/head gaps across runs 25.348/177.208 mm. No sleeping bystander movement detected at 0.001 mm resolution. One take cue, one pop and exactly one $10 ante on each candidate route (2640 left, 2664 right), $200 → $190, pot $30 → $40.

The original right retake produced an extra buy.card, not a purchase. [B14855 contact trace](https://github.com/BrandonChurch93/VR-Poker/tree/2362a4488710d5f53503f6ccfa31c628c039dc68/deliver/looks/B14855): on engine tick 2239 (world 2240), the opening index had 2.674 mm gap inside the edge, descending at 0.149 m/s. The same gap is now outside the face. Over the face a tick later, it is 29.671 mm clear and withdrawing. No card action; deliberate tap still works.

Each RELEASE JSON trace row is [post-step tick, phase, side, held ID, wrist-to-shoulder m, wrist m/s, wrist XYZ, head XYZ, opener XYZ, asleep, opener quaternion, wrist quaternion]. Rows cover lay and relay only. Motion is in metres; depth, thumb, error and drift in mm. Input up uses current world tick; paid and pop are engine event ticks. Logs omit terminal formatting.

## Original strict result and limits

[Before](https://github.com/BrandonChurch93/VR-Poker/blob/aca4d8a593a4912966e04049505b1ee02d3f5ae9/deliver/looks/B14839/strict-after.log) versus strict.log (exit 1). Local detached 3d07c3d77573f10b2c51dc68d2a00999d900f396 overlays only tests/grip-life/night.test.ts from 1899f0318f5162302c89d4a077d82b320b75eb8c, unchanged blob 106e717100f67a1e00ea6708802fba5981e61cf7, on b40c79d6a. npm test -- tests/grip-life/ --maxWorkers=1 --reporter=verbose -t 'physical ante: original'. LIFE differs only in felt, arm, arms, faults and proxy. All event rows match, including take 685, pop 1489, opener release 1668, sleep 1679 and single ante 2081. The t1650 reach failure and t1671 glass proxy disappear. Stack and released-bottle proxy negatives remain. Extra retake routes also retain glass proxies at 1889 left and 2037 right; these bounds are not mesh clearance proofs.

Both original requests remain blocked. The original beer release misses by 70 mm, opener by 186 mm. The opener request (−25, 405) mm gets (141.481, 322.053) mm. All tested opener releases match their own free answers within 0.00011 mm XZ. On this unmodified table, after release the opener still slides +8.997 mm X on the left and +13.862 mm on the right before sleeping. No claim about the separate table candidate, distant free-route control, hardware or arbitrary interrupted gestures.

All builds/checks used the external reference copy, 15/15 manifest entries verified, over 5 GiB free before each install or run. npm run typecheck exited 0 on the product commit.

## Targeted stock checks

63 distinct checks passed across three invocations, not a single green run. See the command at the top of each log. stock.log (12 files) exited 1: 57 passed and six failed loading models absent from the sparse checkout. Four opener/lighter geometry checks lacked table_props rough and film GLBs. The two browser checks lacked table rough and film GLBs. Restored unmodified public assets from the same commit. models.log runs only those four geometry checks, 4 passed (26 unselected). shaders.log runs only the two room shader checks, both passed: 142 compiled/71 linked rough, 216/108 film with zero shader, console shader or GL errors. No change to source, tests or thresholds for these invocations.
