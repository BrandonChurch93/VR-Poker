# B15319 — One settled floor quarter below the loose cap

RED on W. One launch, one failure at floor.test.ts:150:37. No other case, replay or product edit. Two starts remain. Keep this diagnostic off a green suite until the product changes.

Base lead/join-b15310 8396e3e267a1199b3ebc22afecf5b8cfd79ddcf4 tree f0aa772caeac320ad5501a59163a73725e9ea132. Frozen test commit 0ad19e627e64d6060f2afd966c880a3a93f9f136 pushed before launch; Git blob 2c00fcfa2a3588f764631f997d8d3dd3b5aee558, SHA-256 1e79636085474a7aa55dd25e449402db87b02438b3005d9571faf2dcf4f0ae60.

## Scope and result

kit/13-SHOP.md:41,67,114–118. Overflow retires the oldest unseen excess, not a floor coin at the cap. No excess was nominated. The between-hand rule covers fallen things separately. No prior under-cap gap start located: tests/shop.quarters-cap.test.ts:801–817 uses two rolls, B15247 used two starts for loss on felt without a game, B15137 captured a purchase and tests/quarter-reuse.test.ts stays at ante.

This is an isolated role test, not a gameplay win. Real ShopEngine direct order, wallet and crack action, production stepBought, scoop, release, physics, coin accounting and stepBroken. Served roll position, matching post-charge physical piles, felt spacing, grip poses, head directions, claim vetoes and stage inputs are fixtures. No gesture recognition, live poker clock, hardware, render or audio result. The two-coin scoop control is laid back on felt before a single regrip; nothing places the released single on the floor.

| Test tick | Observation |
|---|---|
| 229 | $200 → $190, bought.1 consumed, made.1 row with nine coins. |
| 230–233 | Right scoop made.1 and made.1.2, release both, re-space on felt, right single release made.1 at [0.4,1.06,1.35] on 233. |
| 260–278 | First floor state 260, lastLandTick 271 on floor, asleep 278 at [0.4,0.000875,1.35]; rest 6, leftTable true, quarterAt −1, path false, linear and angular velocity zero. |
| 279–284 | Pre-hand, pot, both see, input sees only, tracked sees only, input pose missing: retained. |
| 285–289 | Left pending, right pending, left current grip, right input grip, reservation: retained. |
| 290–291 | Both sight tests outside; first eligible and repeated gap calls left the quarter on the floor both times. |

Eye position [0.4,1.2,0.8], look-at quaternion [0,0.8416964758124749,0.539950963148377,0], hidden [0,0,0,1]. The centre is 0.55 m behind the hidden pose. Radius 0.01720495931410476 m plus 0.06 m margin leaves 0.47279504068589534 m clearance for each view. Both sight inputs are independently queried. These are supplied visibility samples, not a camera recording.

Expected [away, away, [9,8,9,9,0,0]], received [floor, floor, [9,9,9,9,0,0]]. Count order: table IDs, not-away IDs, shop looseQuartersMade, coinCount.made, gathered, inGlass. Eight siblings unchanged. No Donnie reach, request, collection, glass score or extra spend. Wallet/card $190/$190; physical Sal/Vince/Donnie/You $200/$200/$200/$190 and pot $0. Only the final cleanup assertion failed. Negative controls passing on an implementation that never cleans these coins does not yet validate a fix.

## Proposed gate, not implemented

Table owner only: src/scenes/table/acts.ts stepBroken, using unseenOnFloor and takeAway(t). Require an owned made quarter matching paid quarters history by data.from; confirmed prior handling (quarterAt === −1 after rest, not evidence of a throw), previous floor landing, stationary and asleep on floor. Exclude paths, takeSince, inGlass, quarterWith/quarterThrow, both actual and input grips, pending pickups, reservations, reach, usedUp, retireQuarters and other pending claims. Require nonterminal hand gap after a hand and two reliable outside readings. Never remove a whole made row or splice the list. Preserve shop accounting; src/shop/coins.ts:86–103,116–138,183–194 owns cumulative totals. Floor placements count as neither gathered nor in a glass.

## Invocation

17 GiB free before each command. Existing dependencies; VRPOKER_REFERENCE_COPY set to the independent out/work copy, all 15 manifest hashes verified. First strict isolated compile without Sal's module augmentation reported three heldBusiness errors in gesture.ts:117,168,247. The final compile including the declaring file passed. Vitest 4.1.12 started 03:15:24 UTC, exit 1, 2.49 s total, 66 ms tests. No second launch.

```sh
node_modules/.bin/tsc --ignoreConfig --noEmit --strict --skipLibCheck --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --types node,vite/client --resolveJsonModule --isolatedModules src/core/facts.d.ts src/scenes/sal/puppet/system.ts tests/B15319/floor.test.ts
NO_COLOR=1 node_modules/.bin/vitest run --project unit tests/B15319/floor.test.ts --maxWorkers=1 --no-color
```
