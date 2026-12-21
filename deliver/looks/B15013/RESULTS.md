# B15013 · A hand over the money

MEASURED on clean 9c9dc369ee8580b0997442c350922966aaed5e73, test blob de3590d36c126036dc34622a496257db1d4c28c9. Base L f61b14f98e931ae7ce7a3dabcb382cad50e67450. This is a red evidence branch, not a green join. No game, asset, script, config or existing test edits. The B15006 map (1a8723a3188628ebfc80f7595f81f139d9a33268, e09f9a04013caf82a324a00d94fefc91451b730d) left tracked B9 open at kit/02 row 153. The seed, unpaid ante and object selection match tests/hands.qa5-missing-money.test.ts. That historical suite was not run.

## Result

MEASURED 7/11 passed. There is a seated tracked route to every B9 response, including Donnie's if the hand comes around the whiskey. This does not mean every pinch works. Ten cases reached the next player betting turn; the other case stopped at an offscreen mouse destination. The four reds below remain assertions, not exceptions or skips.

Live night.later, seed 2, autoplay off, no poker presses, 60 Hz. Each row starts a new night. At the player's unpaid ante plus 120 ticks, the test takes the highest settled stack with the nearer one breaking a tie. Both tracked hands supply 25 joints each through trackedHands, from interpolated wrist, pinch and curl poses, with a moving head and no named grip. Mouse uses room.v1, 16:9, pointer motion, Tab, E and left button. Each completed route then picks up stack.You.14 by that same input mode, pays exactly one stack and reaches You/turn. This is continued play to the next turn, not a completed hand.

The list read from public/audio/manifest.json contained 772 items, 635/657 timed lines and 597 kept word timings. The four B9 lines had manifest lengths: Sal B9.01 2.24 s, Vince B9.07 2.30 s, Sal B9.09 4.09 s, Donnie B9.11 3.96 s. An answer in the table means an observed talk start with that cause and one same-tick non-silent line play event, not a queued line. No audio decode, speaker output, rendering, hardware or human comfort claim.

| Mode and target | Contact → start | Line | Peak lean / arm, mm | Ante tick → You/turn tick | Result |
| --- | --- | --- | ---: | --- | --- |
| tracked pot | 613 → 613 | B9.01 | 237.04 / 559.00 | 1545 → 2361 | pass |
| tracked Vince | 613 → 614 | B9.07 | 211.79 / 559.00 | 1463 → 2279 | pass |
| tracked Donnie | no contact row | none | 229.62 / 559.00 | 1463 → 2279 | red |
| tracked Sal | 613 → 614 | B9.09 | 450.00 / 559.00 | 1463 → 2279 | pass, proximity only |
| tracked Donnie-offset | no contact row | none | 207.95 / 559.00 | 1463 → 2279 | red |
| tracked Donnie-clear | 695 → 696 | B9.11 | 268.46 / 559.00 | 1595 → 2411 | pass |
| mouse pot | 678 → 678 | B9.01 | 406.95 / 619.97 | 1530 → 2346 | red, arm |
| mouse Vince | 707 → 708 | B9.07 | 360.45 / 560.00 | 1431 → 2247 | pass |
| mouse Donnie | 695 → 696 | B9.11 | 378.14 / 560.00 | 1431 → 2247 | pass |
| mouse Sal | 698 → 699 | B9.09 | 450.00 / 560.00 | 1431 → 2247 | pass, proximity only |
| mouse pot-carry | 678 → 678 | B9.01 | incomplete | stopped at 753 | red, input outside view |

MEASURED in all ten completed cases: the paper and ledger each totaled $800 each measured tick, [You,Vince,Sal,Donnie,pot] in tens from [20,19,19,19,3] to [19,19,19,19,4]. No player ownership of the protected stack. Each man's stack stayed with its owner, on the table, no hold or measurable motion during the attempt. The pot's stack.Vince.14 remained owner null and marked pot; tracked took it outside the 125 mm disc at 693 and it was back inside unheld at 790. Mouse did so at 767 and 909. Peak tracked wrist and head speeds were below the test bounds of 1.5 and 0.75 m/s. Arm distance uses both wrists against shoulderOf plus measured head shift, not just the selected wrist. This is the project's seated model, not a measurement of a headset wearer.

## Limits and reproductions

- **Donnie, lines 185–218 and 250.** The direct path and the standard graspPose path move whiskey_bottle over 1 mm at ticks 546 and 545 respectively. From [328,880,199] mm its centre reaches [398.99,922,68.32] or [410.97,922,74.91] mm at close 613. Peak displacement 154.53/155.06 mm. In both, nearest input tip to the stack box is 0 mm, but the bottle ranks closer to the grip proxy: 21.722 vs 22.000 mm and 15.276 vs 15.932 mm. The latter grip point [356.440,797.932,102.874] mm matches the mouse's, but the mouse never moves the bottle. This is consistent with the nearer non-man veto in src/scenes/table/queries.ts sayGrabbed, not proof of a missing line. Taking a waypoint [152,980,170] mm, turning across the pile and aiming 22 mm farther from the seat leaves the bottle still and gives the same cause/start pair as the mouse. The direct misses are not scored as successful denials with dialogue.
- **Sal.** Reaching toward stack.Sal.13's near corner takes the entire 450 mm lean. At close, tracked grip proxy gap 56.75 mm, nearest sampled fingertip centre gap 34.82 mm; mouse proxy 65.80 mm, tip 9.50 mm. Both are inside the table's 70 mm grip radius. This proves a response to reaching, not physical finger contact, taking his stack, or reaching its centre from the seat. Vince's stack.Vince.13 has a tracked proxy gap of 22 mm and nearest tip gap 0.38 mm.
- **Mouse pot, lines 179–183 and 241.** After 90 ticks down release E while still holding, wait 65 ticks, then move toward [0.1,0.74,0.3] m. The 560 mm arm bound is exceeded on 64 hand samples. Run 2 recorded the worst right wrist at 787, [181.4195,799.7522,328.7769] mm, lean zero, still holding stack.Vince.14, 619.9678 mm in the source as well as the world. B9.01, return and payment still occur. On this red the reach assertion precedes the final dialogue assertions; the rows and plays were observed in the logged trace.
- **Mouse alternate, lines 169 and 182.** Keeping E down and trying to move to the same point at 753 projects to [0.50605,-1.45926], outside the pointer range. The test refuses to invent an offscreen input. Not proof that every possible mouse destination is blocked. No observation after that point.

## Run log

Dec 20, 2026 MT. Node 20.20.2, Vitest 4.1.12. Verified approved tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, archived by tree ID into separate out/B15013, 16/16 blob IDs including manifest, 15/15 SHA-256 and 14/14 config names. Reviewed copies only. No assigned renders. Free space 18 GiB before install, 17 GiB before checks. Jobs below estimate 60 s, cap 120 s each.

- npm ci --ignore-scripts 60763: 5.310 s, 123 packages. TypeScript no diagnostics 26778 9.017 s, 12332 10.214 s, 61075 9.093 s. The first typecheck piped to head; the other two exited 0 directly.
- 5:37:47 PM, 33954, 83d9c607757ec0b2821fa5eb8e8cfff20c7e2bf4: 32.104 s, 5/8. Direct Donnie, mouse pot arm, tracked pot displayed pinch. Held flat stacks change the displayed grip (src/hands/system.ts:992), so the next run measures the source pinch against the same threshold, separately logging the displayed one. Tracked pot source 1 vs displayed 0.5683908.
- 5:38:44 PM, 13702, e57810589d72cf08a73c36d482c2912ab62ce55e: 39.861 s, 6/10. Added the offset and still-leaning controls; four reds.
- 5:39:56 PM, 11225, 9c9dc369ee8580b0997442c350922966aaed5e73: 38.171 s, 7/11. Added bottle trajectory and the clear route. Same four reds. Third and last run; no retries.

Command record, not a request to repeat a capped job: `VRPOKER_REFERENCE_COPY="$PWD/out/B15013" timeout 120 node_modules/.bin/vitest run --project unit tests/B15013 --reporter verbose`. Type check: `timeout 120 node_modules/.bin/tsc --noEmit --pretty false`. Nothing here clears any historical failures or assesses the whole suite.
