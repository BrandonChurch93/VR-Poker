# VR Poker · B15016 · QA5 repeated folds

MEASURED Dec 20, 2026 MT. B15006 row 148 (kit 02), seed 2, live night.first, autoplay off. At clean commit `22248275fb8e25d08de77d1e2e5c7bd2373d5be5`, tree `10c98dad691caf77adf8b194cbd6eabbc8a32da3`, the new tracked test passed 1/1 and TypeScript exited 0. Only the new test differs from base `f61b14f98e931ae7ce7a3dabcb382cad50e67450` at that proof commit. Approved subtree `4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798`: checked via archive copies, 15 SHA-256 rows, 14 configured keys, 16 object IDs. No render.

| Hand and cause | Sal | Mouse fold → start/play | Tracked fold → start/play |
|---|---|---:|---:|
| 1, free check available | B4.m03 / B4.07 | 5617 → 5693 | 5245 → 5497 |
| 5, facing a bet | B4.m01 / B4.01 | 26634 → 26710 | 25027 → 25103 |
| 8, facing a bet | B4.m02 / B4.04 | 41943 → 42019 | 39223 → 39299 |

MEASURED Free on 1, 2, 4 and 7 for both. The same three lines start in order, with no other B4 starts. The first response has a different delay (+76 versus +252 ticks); the two streak responses are +76 on both. Mouse records the free flag, not exact cost. Tracked records each pre-draw cost in stacks, including one on five and eight. Its sound log is cumulative: the test checks every appended B4 play against starts, positive gain, same tick, not silent, not marked unloaded. This proves scheduled events, not decoded or heard audio.

MEASURED The tracked test poses wrists and curls from table geometry, sending both sets of 25 synthetic joints into trackedHands every tick. No named input holds, destination hints, presses, direct moves, forced deals, counter edits or world writes. The holds read back from the simulation, released stack and five face-down cards resting beyond the line, then push/ante and crossing/fold pairs on identical ticks are checked separately. Grip log ticks are observations while held and after release, not transition timestamps. Eight hands ended, hand 9 waiting on You for ante, player $120. Seats plus pot minus reported top-ups stayed $800 over 41,686 ticks; gross was **not** constant. Donnie topped up $200 on hand 7 at tick 36060; final gross $1,000. Mouse also ends at $1,000 with its top-up-aware total, but does not print the recipient.

UNKNOWN Real tracking, comfort, headset performance, audio output, other seeds, exact mouse cost and a full comparator suite verdict. The desktop source can author grip hints internally; its test is not a bare-fingers proof. No claims about other QA rows, full gauntlet, visuals or deployment.

## Run record

Clean sparse checkout, Node 20.20.2, locked npm ci, ≥16 GiB free on checked runs. Logs outside the checkout, reproduced below. The original comparator on clean base had two collection failures (missing sparse Sal preset, then audio FORMAT). Restored required tracked dependencies from Git, no code edits. Attempt 3 emitted the complete mouse observation including hand eight and the next ante. The process reached the 120-second bound before a scripted result or final verdict (exit 124); no fourth attempt. The mouse observation comes from a finally block, not a green suite. The tracked probe's first run at 6b70cd5 reread an older play at 5498; corrected the probe cursor, not the application or any existing test. Attempt 2 passed. No retries pending.

- Test SHA-256: `6a3a54145a0c85dcf19cb10d82c54fa4c7034c154a55d96d7e7ac4ba4ba9569e`.
- Mouse comparator (76678, 60 s estimate): `TZ=America/Boise NO_COLOR=1 timeout 120 node_modules/.bin/vitest run tests/hands.qa5-fold-reply.test.ts --maxWorkers=1`. Raw SHA-256 `bf740240a3c7c907e3b7cda3f559f400b28b21c7d3cd2d07721af5fb658264c4`.
- Tracked (44421, 105 s estimate): `TZ=America/Boise NO_COLOR=1 timeout 210 node_modules/.bin/vitest run tests/B15016 --maxWorkers=1`. Raw SHA-256 `a380901c34e569017b30f8af5a99e83a7b6f8ac40ed4fce5caf9931feefba629`.
- TypeScript (93032, 45 s estimate): `TZ=America/Boise NO_COLOR=1 timeout 90 npm run typecheck`. Raw SHA-256 `898ed995a22fbf0d3179f4c1c73c769925cf6b4e6c10a32da5ee7cbcd567e6e1`.

### Mouse comparator (partial suite)

```text

 RUN  v4.1.12 /home/user/workspace/folds

stdout | tests/hands.qa5-fold-reply.test.ts
THE LIST READ (772 items, from public/audio/manifest.json on disk): 635 of 657 lines last their voice files' lengths, as on the page in a capture; word times of 635 lines handed to the captions, 597 kept.

stdout | tests/hands.qa5-fold-reply.test.ts > mouse: Sal answers consecutive physical folds on five and eight
{"source":"mouse","checked":44450,"total":1000,"paid":[4071,9485,15529,20822,25360,30362,35341,40609],"folds":[5617,10833,16894,22199,26634,31720,36639,41943],"free":[5617,10833,22199,36639],"crossed":[5617,10833,16894,22199,26634,31720,36639,41943],"ended":[8608,14764,20080,24452,29620,34576,39867,43969],"cards":[],"pending":{"actor":"You","what":"ante"},"held":[null,null],"skipped":[],"lines":[["B4.m03","B4.07","Sal",5617,5693],["B4.m01","B4.01","Sal",26634,26710],["B4.m02","B4.04","Sal",41943,42019]],"plays":[["B4.07",5693],["B4.01",26710],["B4.04",42019]]}

```

### Tracked

```text

 RUN  v4.1.12 /home/user/workspace/folds

stdout | tests/B15016/fold-streak.test.ts > 25-joint hands: Sal distinguishes the free fold from folds five and eight
THE LIST READ (772 items, from public/audio/manifest.json on disk): 635 of 657 lines last their voice files' lengths, as on the page in a capture; word times of 635 lines handed to the captions, 597 kept.
{"samples":41686,"checked":41686,"grips":[["stack.You.14",3713,3813],["fan.You",5078,5178],["stack.You.12",8931,9031],["fan.You",10098,10198],["stack.You.13",14579,14679],["fan.You",15763,15863],["stack.You.10",19668,19768],["fan.You",20864,20964],["stack.You.11",23767,23867],["fan.You",24860,24960],["stack.You.8",28396,28496],["fan.You",29509,29609],["stack.You.9",32983,33083],["fan.You",34100,34200],["stack.You.6",37903,38003],["fan.You",39056,39156]],"paid":[3885,9103,14751,19840,23939,28568,33155,38075],"pushed":[3885,9103,14751,19840,23939,28568,33155,38075],"costs":[0,0,1,0,1,1,0,1],"folds":[5245,10265,15930,21031,25027,29676,34267,39223],"crossed":[5245,10265,15930,21031,25027,29676,34267,39223],"freeHands":[1,2,4,7],"ended":[8412,14172,19284,23308,28012,32576,37519,41363],"topUps":[["Donnie",7,36060,200]],"hand":9,"pending":{"actor":"You","what":"ante"},"you":120,"gross":1000,"lines":[{"lineId":"B4.07","speaker":"Sal","what":"line","startTick":5497,"setOffTick":5245,"endTick":5787,"cutTick":null,"momentId":"B4.m03"},{"lineId":"B4.01","speaker":"Sal","what":"line","startTick":25103,"setOffTick":25027,"endTick":25322,"cutTick":null,"momentId":"B4.m01"},{"lineId":"B4.04","speaker":"Sal","what":"line","startTick":39299,"setOffTick":39223,"endTick":39451,"cutTick":null,"momentId":"B4.m02"}],"plays":[["B4.07",5497,1],["B4.01",25103,1],["B4.04",39299,1]],"past":{"money":[],"cards":[],"keys":false}}

 ✓ |unit| tests/B15016/fold-streak.test.ts (1 test) 33733ms
   ✓ 25-joint hands: Sal distinguishes the free fold from folds five and eight  33732ms

 Test Files  1 passed (1)
      Tests  1 passed (1)
   Start at  17:41:32
   Duration  37.76s (transform 3.07s, setup 0ms, import 3.86s, tests 33.73s, environment 0ms)

```

### TypeScript

```text

> vr-poker@0.0.0 typecheck
> tsc --noEmit

```
