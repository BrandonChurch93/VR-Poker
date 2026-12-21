# B15195 · The sole ante ten can return over inert debris

Isolated red-to-green component result, not a whole-hand, natural-input, rendering or physical headset claim. No old test was invoked. No previous trial of the joint settled-shard/sole-rear-home case identified in M's tests or journal. Prior controls are different: tests/table.breaks.test.ts:375 compares a dropped bill/die to clear felt, and tests/B15121/rear.test.ts:72 places a real glass on a support. Neither asks if a shattered glass alone prevents a concealed return.

## Scope

| State | Commit | Tree |
| --- | --- | --- |
| M | 78b2c2318836505ce9ea617278c4a2257b26ae4f | 54b317ad36c331c96553812a0a12f30cd8b50e47 |
| New test only | b49cff264b2e8e9f94c8fa8603a806149db75975 | 4e919323538897303edfc4042371ffd7c948b6a7 |
| Product only, atop test | 4419a94b81a8d0687e5acec98b98bc1d4aabb93d | f286fa3cdc143c15c33eaa6aac593648150f7561 |

Test tests/B15195/shard-ante.test.ts identical before and after, Git blob 065a62cfb379f5510a7c061bfaafbcf79b928ca0. Product src/scenes/table/hidden-cash.ts 9d454b11106c88a3b147e6c0058be1867fd6c30d → e268edaaa5f7534f04c8a75f900c844d8ce24ecd, four added lines. The overlap loop at 156–159 skips only records in shards state, broken, asleep, not held and not on a path. No cleanup, animation, payment, ownership, layout, time, view predicate or line changes.

Kit 13 §7 requires out-of-reach cash back when concealed, with debris tidied between hands. acts.ts:200–216 already removes a settled broken vessel from solid play, but retains its last pose to draw shards until stage none. things.ts:174–176 excludes it from support and free motion. Its retained vessel outline at the empty pile still overlapped the ten by 6 mm vertically. Ignoring that inert record here agrees with the solver; the debris itself is not moved or removed. Ante cannot be folded or checked (game/game.ts:1032–34). A blocked ten is not a zero-dollar ledger or an invitation to take the player's keys.

## Method and limits

The fixture uses Game.startNight, advance and a rules-level 19-stack spend to leave a real pending player ante, $10, no roll. It models only that ten and glass spatially. Rear floor placement, pile assignment, glass position, downward velocity 6 m/s, and stereo eye projections are supplied. The break is real component physics: letFly, stepFreeThings and stepBroken for 240 ticks, one glass.smash. It then calls bringBackStrays with different observations and asks tablePort.keyPaymentAway; no keypress, direct payment or replay. Controls place an intact glass, then an airborne glass, then explicitly mark it broken in transit; each must still block. Neither a natural sequence of gestures nor end-to-end payment was exercised.

The same assertions check each end in the current and previous pair, restoration only when both places clear in both pairs, one receipt, same object and ID, unchanged debris, ledger and physical worth, blocked on landing and payable next tick. The source and target were [0.347,0.003,1.837] and [-0.27,0.743,0.344]. The sleeping glass record remained at [-0.27,0.7825,0.344].

## Jobs · Dec 20, 2026 MT

Node 20.20.2, Vitest 4.1.12, existing dependencies via untracked link to L (same lockfile). No install, build, render or deployment. Each command required at least 5368709120 free bytes at launch.

| Job | Start–end | Available B | Estimate / hard s | Result |
| --- | --- | ---: | --- | --- |
| 48017 test before | 19:16:37–42 | 14112092160 | 15 / 30 | exit 1, 1 passed, 1 failed at :110:10; Vitest 2.67 s |
| 41471 test after | 19:16:56–19:17:04 | 14112059392 | 15 / 30 | exit 0, 2 passed; Vitest 4.92 s |
| 77228 types after | 19:16:56–19:17:07 | 14112059392 | 45 / 90 | exit 0, tsc --noEmit |

Commands, one invocation per row, no timeout changes inside Vitest:

~~~sh
timeout -s KILL 30s ./node_modules/.bin/vitest run --project unit tests/B15195/shard-ante.test.ts
timeout -s KILL 90s npm run typecheck
~~~

Observed lines transcribed, color removed and whitespace condensed:

~~~text
Both: after impact 1 shards [ -0.27, 0.7825, 0.344 ] [ 0.347, 0.003, 1.837 ] [ -0.27, 0.743, 0.344 ] { actor: 'You', what: 'ante' } true
Before: concealed [] [ 0.347, 0.003, 1.837 ] [] true
Before: AssertionError: Expected values to be strictly deep-equal: actual [] expected ['stack.0']
After: concealed [ 'stack.0' ] [ -0.27, 0.743, 0.344 ] [ { what: 'landed', id: 'stack.0', at: [ -0.27, 0.743, 0.344 ], speed: 0, on: 'felt' } ] true
After: next tick stack.0 false 10 shards
~~~
