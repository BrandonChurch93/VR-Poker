# B15207 · Back from the floor, through a mouse ante to the next decision

APPROVE B15195 for this scope. Independent static review and one live-engine mouse test on the combined code. Not a rendered view, browser event replay, fully natural lead-in, sole-stack endgame, headset test or whole night.

## Exact scope

- M: 78b2c2318836505ce9ea617278c4a2257b26ae4f. B15195 product 4419a94b81a8d0687e5acec98b98bc1d4aabb93d and reviewed tip 6b98b23136a065a2da46978c49de50002738ada3. Its three files are disjoint from N e16b8636691474c7525cce8f6398f505594a9e16's seven. N's grip search changes only beer bottles, not the tumbler or cash.
- O 51cc0f74089e92aee776461e6fcd7aab741c9f4b, tree cb81ed15d3b496a100dc26964aa9d713e6109cf6. N plus the B15195 test and product, without its later receipt.
- Ran 591413a26473e3e300bc06f61d40129a57611cc7, tree 0693500710e8ace352bd0ec6bb90859db0c473c1. Only delta to O: tests/B15207/returned-ten.test.ts, blob 4ba25d2b72dae5dbddc20faef794a1631526a33b. Untracked dependency link to same-lockfile install. No product changes.
- Approved tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798; external archive copy, manifest 15 OK and 14 configured picture keys verified.

## Static decision

Kit 13 §7 keeps unreachable cash recoverable out of view and glass debris until between hands. In src/scenes/table, things.ts breakOn recognizes glass, whiskey and beer. acts.ts stepBroken retains the broken vessel pose as shards only after rest and excludes held or path-driven pieces. A man's replacement is separately managed. index.ts calls this before the floor sweep. The four new lines in hidden-cash.ts skip only shards with broken true, asleep, no holder and no path. An airborne broken vessel, an intact glass and all ordinary solid supports still face the existing overlap check. No new code moves debris, modifies a balance, changes how stacks are laid or skips the source and destination sight checks. queries.ts still checks claims before restoration. A returned object is no longer on the floor for the next sweep. No integration blocker found.

## Observed ticks

Night.later, live, seed 15207, byHands, no autoplay. Shipped manifest 772 items; 635 of 657 lines timed; 597 word-time rows kept. No keypress, game move injection, forced break or forced return. Submitted desktop pose history at 1600 × 900, not drawn images.

| Tick | Observation |
| --- | --- |
| 584 | Fixture only: lay the player's 15 existing loose tens on the rear boards, leave the roll in play, release the existing glass from rest at [-0.27, 2.08, 0.344]. No hand is claimed for this setup. |
| 614, 630 | Physics produces one glass.smash, then resting shards at [-0.27, 0.7825, 0.344]. No returns in the initial 200 ticks. |
| 799 | Mouse turn clears the affected home. All 15 original tens return once during the turn, with both ends outside current and previous frusta on each landing. Seven at this pile, centres 0.743 through 0.779 m, spaced 6 mm. |
| 931, 1132 | After turning back, pointer down on stack.You.13; the left hand holds the same top ten through the drag, then pointer up. |
| 1227 | Exactly one push_stacks for one stack, one player ante_paid for $10. No refused move, key stake, roll break or shop payment. |
| 2469 | Player's next betting turn. After 45 additional steps, world tick 2515: still You/turn, five cards, $190 player, $40 pot containing the identical stack.You.13 object. |

Every fixture-through-turn step checks the same hand number, original money object set, unique IDs/count and physical and ledger totals ($800 here). The shard record stays at the pile after settling. This tests using a recovered ten, not having no other money available; B15195's component fixture is separate.

## Execution · December 20, 2026 MT

Each launch checked at least 5 GiB available. Node 20.20.2, Vitest 4.1.12. No build, shader run, renderer, deployment or paid calls.

| Job | Start MT | Free bytes | Estimate / hard s | Result |
| --- | --- | ---: | --- | --- |
| 36404 | 19:19:59 | 18179387392 | 60 / 120 | npm ci --ignore-scripts --no-audit --no-fund, exit 0 |
| inline | 19:20:37 | 17716875264 | 45 / 90 | TS7 JS API unavailable, no tests |
| 47968 | 19:20:41 | 17716875264 | 45 / 90 | focused CLI types: missing three sparse JSON imports |
| 22234 | 19:21:06 | 16633520128 | 45 / 90 | focused draft types after sparse expansion, exit 0 |
| 64423 | 19:21:36 | 15736496128 | 30 / 60 | O worktree copy included line prefixes; transform stopped, zero tests |
| 72430 | 19:21:43 | 15736401920 | 45 / 90 | corrected test on 591413a, focused types exit 0 |
| 91271 | 19:21:47–19:22:00 | 15736422400 | 30 / 60 | one test passed, 10.86 s runner, 6.95 s test, exit 0 |

Commands on the test commit, with VRPOKER_REFERENCE_COPY set to the verified external copy:

~~~sh
timeout -s KILL 90s ./node_modules/.bin/tsc --ignoreConfig --strict --target ES2022 --module ESNext --moduleResolution Bundler --resolveJsonModule --skipLibCheck --noEmit --types node,vite/client tests/B15207/returned-ten.test.ts
timeout -s KILL 60s ./node_modules/.bin/vitest run --project unit tests/B15207/returned-ten.test.ts
~~~
