# B15081 · Paid tonic and the actual answer

21 distinct completed hands, 21 paid applications and 21 matching spoken starts. Sal: 7/7 growth actions and 7/7 first-shuffle lines. Side targets: 14/14 uncut-hair replies; 5/14 additional measured arm gestures (Donnie ante, Vince ante, Vince draw, Vince showdown, Vince pot). Longest application-to-target-line wait: 445 ticks at 60 Hz. No missing required reply observed. Two original side attempts stopped in the new probe itself and are retained below.

F 47fb7b45d2ce6a8bf06e8ec5a4a7e8418abf6be0. Additive test d75922bd7350e40235a16a05ad1c5d5524a0e1aa, tests/B15081/tonic.test.ts blob d754c44256dd23ec41b75a70dea18e465bf3b3ab. No production, script, stock test, gate, config or asset edits.

## Method

One fresh night.later live seed 1060 hand per cell, byHands true, autoplay false. As in B15061, scripted fingers tap the actual house card, buy, wait for the settled thing, take it by paid uid, and ordinary pokerKeys play the hand. This is not a nozzle test. The wrist follows the drawn crown with the measured bottle grip offset. The finger opens it during ante. On entering the requested first-hand stage, with the held bottle inside HEAD_REACH_M of that man, the finger closes again and the wrist dips. See src/shop/hears.ts, tonic branch: a second close in range works the opened bottle. The test does not place objects, change hair or insert a named use action. This is scripted hand input accepted by the game, not evidence of headset ergonomics or real-world seated reach.

The established recut test buys by press and regrows previously cut hair, while the short-stage matrix injects a use with a named man. This test instead uses a bald Sal and uncut side hair every time. It does not repeat cuts, late-action fixtures or seam probes.

## How to read cells.json

- reaches requires the real paid grip, the head-range check, open and application inputs and a target-specific splash. paid is the ledger tick, settled and taken are post-action checkpoints, and range is in metres immediately before the trigger.
- responds requires the game-delivered event, correct hair outcome, and that man's own line starting with the matching moment and trigger tick in world.talk.started. It is not inferred from a queued cue or sound asset. waitTicks counts from application to that line, not from menu selection. The G5 starts are in the raw log, not a complete transcript of all competing table dialogue.
- Sal grows hair, keeps it through redeal, starts a distinct answer action for use.tonic.grow.sal, and speaks G5.13. His first following shuffle must dispatch once and start G5.15 at its own cause, not necessarily the application tick. For the ante cell that shuffle is still in hand one. The answer action start is measured, not the pose quality or a separate hair-toss measurement for the shuffle.
- Donnie and Vince keep their uncut hair. No growth sound or tonic shuffle is allowed. Their own G5.16 and G5.17 lines must start. A physical receipt (alreadyAnswered) is not a stroke. actorStart and posePeak are separate observations: a matching gesture must acquire a since tick, and the pose share is sampled from linePoseAt. Null actorStart means the extra gesture start was not observed, not that speech failed. For Sal posePeak is not applicable.
- finishes requires a later showdown hand end, matching pot push, a single correct charge, all seat balances, physical stacks, a 52-card deck with matching seat cards and a settled next playable turn. No audio, visual score or controller hardware is assessed.

## Investigation of absent side strokes

script/moments.json has empty act and detail fields for G5.16 and G5.17, unlike G5.13. The required reply on already-whole hair under kit/13-SHOP §5 is checked as a line start. The extra arm movement is conditional: src/scenes/men/physicals.ts records a receipt before a stroke; src/scenes/men/gesture.ts:100–171 checks whether a hand is free and a whole stroke fits before the next scheduled move. It can expire without starting. tests/men.late-physical.test.ts explicitly covers speech with and without room for Vince's stroke. This does not establish which individual blocking move applied to each absent gesture. Do not credit all spoken answers as observed motions or force a stroke across a wager.

## Receipts and reproduction

Checked lockfile dependencies, external VRPOKER_REFERENCE_COPY verified against 16 Git ids, 15 SHA256 entries and 14 picture keys. Over 5 GiB free before each job. Run npm run typecheck, then the commands below from the repository root with the output directory prepared. No changes to Vitest limits.

The initial new reader (blob hash 6fa37348c89f733fde778dfd25c46a8a35a38d37) used pose.L.share at line 83 instead of pose.L?.share ?? 0. T.log records TS18048. A.log and A.json record Sal passing and the reader crashing on both one-handed side strokes at 1468. Those failures are retained, not counted as successful hands or product failures. T2.log is the corrected typecheck (exit 0); A2 selects only the interrupted two side rows. Sal did not execute the changed side branch and was not replayed. Later groups use the corrected reader. Tests outside each job's selector are unselected, not additional trials.

```sh
timeout 120 node_modules/.bin/vitest run --project unit tests/B15081 --reporter=verbose --reporter=json --outputFile.json=../f81out/A.json -t "during 'ante'"
timeout 120 node_modules/.bin/vitest run --project unit tests/B15081 --reporter=verbose --reporter=json --outputFile.json=../f81out/A2.json -t "on '(Donnie|Vince)' during 'ante'"
timeout 220 node_modules/.bin/vitest run --project unit tests/B15081 --reporter=verbose --reporter=json --outputFile.json=../f81out/B.json -t "during '(deal|before_draw)'"
timeout 220 node_modules/.bin/vitest run --project unit tests/B15081 --reporter=verbose --reporter=json --outputFile.json=../f81out/C.json -t "during '(draw|after_draw)'"
timeout 220 node_modules/.bin/vitest run --project unit tests/B15081 --reporter=verbose --reporter=json --outputFile.json=../f81out/D.json -t "during '(showdown|pot)'"
```
