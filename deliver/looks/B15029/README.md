# B15029 · Shop actions and return to play

MEASURED Dec 20, 2026 MT, 0400f69da12acf40f970f99134dcc52422129481. **520/520 selected tests passed in 15 distinct files.** All five processes exited 0, no red rows, pending tests or todos. The checkout was clean before and after. This is not the full Phase 6 gate, a physical headset test, or a result for a different candidate.

| Records | Stock selection | Passed | Seconds |
| --- | --- | ---: | ---: |
| official | Exact six files of tools/lib/gate3.mjs:678: items 8, comeback 4, gags 135, disposal 7, flow3d 3, buying 6 | 163 | 140.77 |
| joined | shop.joined-comeback: catalog count plus 72 paid scenarios | 73 | 333.10 |
| matrix | shop-reaction-matrix: others 52, boundaries 5 | 57 | 245.88 |
| by-hands | shop.by-hands | 166 | 338.17 |
| acts | uses 13, hands-combinations 18, action-trace 10, section7-joined 6, shop-use-owner/physical 14 | 61 | 88.66 |

The .log and .json pairs are captured Vitest output. Commands are at the top of the logs. No filtering of individual tests, test edits, timeout changes inside Vitest or product edits. Each group had 15 GiB available before launch. External verified reference copy, 16 Git blobs, 15 manifest digests, 14 keys. No deployment.

## What the matrix establishes

129 integrated runs reach hand end and the next deal. The extra catalog assertion is not a hand. The seven in-hand stages are ante, deal, before_draw, draw, after_draw, showdown and pot. The other HandStage values none, keys_offer and over are not in this cross-product. This is not coverage of every betting branch, pending action, seat order, gesture variant or seed.

- joined.log: 72 JOINED rows, one per item at each of four longer stages, seed 1987, scripted uses with autoplay. The test checks every planned press against its actual input stage. The 15 aimed items address all three men; flare, bottle rocket and boombox are room-wide.
- matrix.log: 52 short rows, seed 1060. Fourteen aimed items × three rotations across deal, showdown and pot; six flare/rocket runs and four tape play/stop pairs. These use production action presses with named targets, not measured aim.
- Five section7 rows: the extinguisher uses scripted fingers. Three different first targets at the one-tick deal and one run each for showdown and pot. Each contacts all three men. The two later contacts in each deal run occur in before_draw during the physical deal, not in the one-tick deal state.

coverage.tsv deduplicates 351 named actions/contacts from JOINED.done (196), short.sent (140) and section7.contacts (15) by item, actual stage and target suffix, using room for non-targeted items. It contains 315 aimed cells (15 × 7 × 3) plus 21 room cells (3 × 7), none missing under that definition. These are **not** 336 independent physical targeting trials. Extra contacts and both tape keys do not add distinct cells.

## What stays unproved under kit/13-SHOP §7

- The named official gauntlet in tests/shop.comeback.test.ts:89–181 runs a separate Game and shop engine. It uses seven item types plus three hand acts, checks at least two stages, and has a guard but no final assertion that end_hand was reached. The joined evidence above is stronger, not proof from that one test.
- Event dispatch is not proof of a visible act. In the 72 joined scenarios only 72 of 180 aimed events have an exact matching gesture cue logged. The test explicitly allows a wager to preempt a stroke; other responses can use different mechanisms. The remaining 108 are not proven missing acts. Across 129 REPLIES records 525 rows say started, 98 say no moment. Neither is an assertion of audible or visible quality.
- Return time is three seconds (180 ticks). In acts.log the pushed house card is out of reach at 235, home at 296 via Donnie, 61 ticks. Separate throws: keys, ranking card and house card return in 39, 51 and 49 ticks after release; own stack 116, pot stack 214 (180 from Vince taking it). The firecracker displaces 17 pieces; the last settles 224 ticks after the bang. The stock assertions in tests/shop.section7-joined.test.ts:253–279,381–389 time from came_back when available. Neither release nor bang establishes the first loss-of-reach tick. These durations do not prove a violation or universal compliance. Record first loss, returner's look and home tick for each object before claiming the full rule.
- Unreachable return is checked with a synthetic home visibility switch for the keys. The engine clears four mess flags on hand end (src/shop/system.ts:964, engine.ts:1286, comeback.ts:316–320). Flag reset does not verify off-camera cleanup, soot or all fallen objects in the scene. The selected tests do not establish that every reset happens outside the player's view.

No exhausted custom cases were rerun. These results do not supersede earlier queue, service, grip or separate visual checks.
