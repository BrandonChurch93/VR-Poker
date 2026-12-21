# B16298 · Moving motor ownership

Base 456ebff3524fdad59d88a3081109f85f19966f28 (lead/join-b16297). Product-only 406f4200a24ceba5b845d398c70490549c32f4a0. Candidate including tests c2d0f6e99fae2b66bc27d59f65773648f5f2fd1a. Private branch agent/b16298-source. No release, deployment or asset changes.

The hand-started motor now follows the first accepted running order until it leaves, then the earliest still-running accepted survivor. The shop intersects physical switch hooks with its private running IDs. It does not choose by position or by which hand holds a spare. A generic script cannot start tracking. The optional shop record stores only the order ID and original absolute play tick. Nothing new enters the sound rows or the save format. The keyed live voice follows a unique valid held order and never retargets an old fade. The offline tracker checks the same identity and freezes before the stop. Missing old metadata preserves the original placement.

## Candidate observations

- carry.test.ts blob 9f423689305a79e23b26a2ea9214d50cb616f510 is an unchanged copy of the earlier regression, included only in this changed-code group. Two real in-game purchases, scripted right-hand take and put in night.later seed 1987. Second pair began at absolute tick 1704 and stopped 51 ticks later, one keyed loop, 3 tick fade. Both maximum errors were zero over 0.669 m travel. Shipped stereo PCM repeated identically but differed from the no-things control. Instrumented live panner commands with Opus lengths, not listening, hardware, manual reach or a full-night mix.
- The carry excerpt anchors startTick at motor onset, retains absolute emitted rows and saves local state indices. It does not rewrite shop ticks. Its common tail target is the last sample before local stop, not a proof that audio and simulation step boundaries always coincide. Live sees the stop after stepping T, while offline stops at T. The positions agreed in this case.
- owner.test.ts blob 5257a480bb8a04d4fc48d071e1f39e0428f1f4df: simulated settled grips with shop purchases and switch dispatch, not two-hand human play. Both initial owners, simultaneous changeover, same ID across hands, reset and survivor, stop plus immediate restart, script fallback, ambiguous and invalid records, expiry and stale anchors. Changed-only v1 JSON fixtures use nonzero absolute ticks, with and without a pre-existing motor. Event time remains absolute in worldAt; only soundLogOf rebases it. The same fixture serialized identically twice.

Carry stdout:

```json
{"startTick":1704,"stop":51,"fade":3,"side":"right","travel":0.6689999999999999,"onset":[0.3486984,0.1120885,0.8608688],"receipt":"bought.2","last":[0.3486984,0.7810885,0.8608688],"live":[0.3486984,0.7810885,0.8608688],"offline":[0.3486984,0.7810885,0.8608688],"liveError":0,"offlineError":0,"pcm":"d3aad6d0de3c35af88f609bc6d042faec9af1e9aba5571bff0416a8a79f7909d","fixed":"390da3b75de1f3645178dbef513bd329bd564db75bf7f56633bd20c7bf14103f","road":"shipped"}
```

## Three starts, December 21 2026 MST

1. 04:26:06–08 (2/4 min). Pin only, existing sparse tree, 17,634,656,256 bytes free. All 15 verified against archived manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 using out/work copy. Rechecked before each command below; 17,634,246,656 bytes free at each run.
2. 04:27:10–28 (90/180 s). Vitest 4.1.12 exit 0, 13.92 s, 11 passed in two candidate files.
3. 04:27:36–04:28:15 (150/300 s). Vitest exit 0, 16.63 s, 41 selected passed in seven stock files including all 15 dual voice, 4 flow and 3 onset tests. 27 filtered. At 04:27:56 default npm run typecheck (tsc --noEmit) started; exit 0. No fourth start.

```sh
node_modules/.bin/vitest run tests/B16298
node_modules/.bin/vitest run tests/B16270/flow.test.ts tests/B16277/motor.test.ts tests/clippers-dual/voices.test.ts tests/livesound.leastfade.test.ts tests/livesound.places.test.ts tests/shop.items.test.ts tests/shop.loops.test.ts -t "starts the motor|non-hand motor|tracking loss on|other paid pair|leaving hair|switch from|fresh switch-on|both dropped|new night ends|still-held survivor|moves on either side|exact identity|clip\.buzz|clip\.cut|handles clippers|least fade|stopFadeSeconds|a longer fade|a longer rise|no loop, with fadeTicks|makes one panner"
npm run typecheck
```
