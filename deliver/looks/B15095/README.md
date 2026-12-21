# Sal: the accepted ball-head event during a deal

Clean product and tests 3e2884095881817c53bf84652b63a7e5959790e2 on agent/sal-head-b15095 from e159e07f0abe481aa80e42072d84d1a88c2b644c. Only src/scenes/sal/index.ts and src/scenes/sal/built/recoil.ts change the product. No change to shop classification, trigger source, play, gaze, speech or the delayed clip.

## Why move at all?

kit/13-SHOP.md:98 names ball.head; :112 requires “The man flinches at once” separately from the answer, and :123 distinguishes the flinch and duck from a look. kit/addenda/001-shop-lines.md:88,103 gives the more specific event precedence and excludes a Sal catch. Its temper rule 5 (:139) adds no separate punishment at step one. script/shop_events.json:223–234 distinguishes the head event and its G3.m08 line from the silent body event. script/lines.json:13277–13298 has no additional direction for G3.09. The later answer is not a substitute for the immediate physical start: the paired baseline at 1c28b3e581d82a0f9059bd44363f6aa59189dcb6 deliver/looks/B15085/measurements.jsonl has a scowl but no head or torso response through +20.

The ordinary game answer waits outside the recorded queue in puppet/system.ts:1381–1396. The post-puppet hook records only the accepted Sal thing_done with the same happenedTick as the paid ball impact, already released and not caught, while the action is deal. One existing replies.seen entry keyed by event (not line) lets the visible and contact poses read the same four beats, including on a seek. No sound trigger: a sound alone does not establish an accepted event. This does not replay an older take that lacks that receipt as a new hit.

## Paired measurements

Smooth face, both tiers, night.later 1060. World tick offsets refer to the table's impact tick. All four original B15085 case summaries for thrown and missed shots match baseline exactly. Every delta field except head angle and center displacement also matches baseline at every tick (-3 to +20), including Sal's action, gaze, blink, temper, brow, chest, both holds, cards, cash objects, balances, pot and bet comparisons. Recoil peaks at 8.32645° and 30.010 mm of head center movement. No second human hit measured.

| Input | Event | Impact | First motion | Back to control | Answer |
|---|---|---|---|---|---|
| Original deal | head | 1298 | 1300 | 1316 | 1680 |
| Original before_draw | head | 1504 | 1508 | 1524 | 1680 |
| Later pickup 1303 | head | 1508 | 1512 | 1528 | 1680 |
| Ante pickup 997 | body | 1202 | none added | unchanged | 1240 |

The first action becomes deal at 1300; the other two head cases are already dealing. The original paired controls release on the same ticks but miss, with no dispatch or answer. The later pickup and ante use same-frame stale-cue controls; empty, stale and wrong-subtype game receipts never arm the head cue. The added sample checks face shapes, gaze, breath, line ID/start, chest and both hand matrices. On the later hit the measured local rotation error rounds to zero, with center, mouth and cigar displacement errors below 0.001, 0.001 and 0.220 mm. The shop's 30 mm allowance remains a rule, not a claim of skin contact. These brief windows do not verify an entire hand's settlement or audio playback.

## Verification

12/12 on clean 49d724d70370dc47f97a6568725cdbb2c66f65db, node_modules/.bin/vitest run tests/B15095 tests/B15085 tests/shop.ballhead.test.ts, 34.89 s. measurements.jsonl contains its JSON output rows; full log SHA256 531f7889bb4caa219724e58a8202f6c09c31a42881ac0323bd23cc72ad64b53f. B15085 test files byte-identical to b55ef170b2a3de63693e3cfdaeac0120746046a5. TypeScript initially reported TS2345 in the new test's control object. The only later change is the explicit type annotation in tests/B15095/receipt.test.ts:48. On 3e28840 node_modules/.bin/tsc --noEmit exited 0. Vite transformWithOxc with sourcemap disabled produced identical JavaScript on both commits, SHA256 0eea34e04f24c5ae92fa63c09600816705eb33e5edcb84b3dea7cb326620fdab. No repeat simulation or render.
