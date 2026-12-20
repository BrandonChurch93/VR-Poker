# B14933 — an old catch is not a current gift

This is a table-transfer and quiet-puppet subsystem comparison. It does not play a full hand in which the player gifts, wins, then loses track of the same ten. It does not establish a new reach, drawing, timing or payment rule.

## Revisions

- G: 802f114e207b3ee382032ad9355de4de2dd112cf, tree b8b7c1f291d4efbf9c901b0ff5a01db9542f629b.
- Red: a4baebf7fad6780c217ba8f70d76bdb2fd37546b, only tests/handback-b14933/receipt.test.ts added to G.
- Candidate: db143bb2c66b113a705e828a7da95ec4fadb00a3, tree e408087d48293a6751418c0949fa04adef2f8af5. Only matches() in src/scenes/sal/puppet/handback.ts changed after red. A catch receipt still vetoes a gesture unless the object is a stack, currently owned by You, in spot pile. The existing path, role, hold point, ownership of the hands, action, breakage and timing checks still apply.

## Two paths in words

Ordinary game: a physical thrown stack hits Vince → the shop can request a spend (src/shop/system.ts:1029) → on an accepted money_spent the table calls keepThrownCash (src/scenes/table/index.ts:318) → later a real wager can take that piece from Vince's pile via pushToPot → if the player wins it, pot_pushed distributes the winning share by potTo (index.ts:301–305) → the stack is the player's again. If subsequently lost and settled on the floor, the table's floor sweep (index.ts:978) can return it. The collector may gesture if free. This sequence depends on the wager, which pieces the game selects, the winner and the later loss.

Test: night.later, seed 1987, autoplay with an empty scripted hand source. The test clones the opening table at tick 30. On this separate table clock it directly supplies the accepted-spend arguments to keepThrownCash for stack.You.0 and Vince, not a throw or game debit. It steps stepPotWaits and stepPaths to tick 300, pushes Vince's entire loose stack count to ensure this ID is among them, settles to tick 600, then designates You as sole recipient by directly calling potTo for the whole pot. It does not play the wagering or determine a winner. No roll break or extra stack is needed. It checks that the stack cannot be swept on the catch, push and payout paths.

At tick 1184 the test joins that settled table to a copy of the independently advanced quiet puppet context from tests/men.handback.test.ts:149. It uses layAt at x = -1.05, z = 0.16 to stage a settled near-floor loss, not a second throw, grip or flight. bringBackStrays chooses Vince; the test checks one came_back, no repeated pickup, then steps paths and the Vince system. It reads the gaze and linePoseAt after one puppet interval. A separate copy takes the same stack through the floor sweep without ever gifting it. A third copy gives the stack to Vince at the observation tick: an active catch must not become a handback.

## Measurements and limits

Both red and green: physical release tick 1334, landed by world tick 1365, same stack ID, no duplication. The old receipt [Vince, 30, 118] survives. Totals before and after the floor return in order You / Vince / Sal / Donnie / pot: plain 20 / 20 / 20 / 20 / 0; won 35 / 5 / 20 / 20 / 0. The pot is empty after the award and remains empty. Game and shop snapshots do not change during the return; those systems do not run in this isolated phase, so this is not end-to-end payment evidence.

Red: the won stack physically came back, but Vince looked at You without a handback pose. Green: both plain and won copies look at stack.You.0 with pose handback and share 1/12. The receipt remains unmodified. The live throw, spend and active-catch controls in men.storycash are separate evidence, not the full combined sequence.

## Check commands and logs

Node v20.20.2, npm 10.8.2. Same installed dependencies on the two revisions; package and lock unchanged. Use the repo root with TZ=America/Boise, NO_COLOR=1 and VRPOKER_REFERENCE_COPY pointing to the verified whole-directory scratch copy. refs.log records the 15 copied manifest entries; all 14 distinct config/showcase.json unit keys had files there. The following is a record, not a request to retry parked tests.

```sh
# Red revision: baseline.log (expected exit 1), type0.log (exit 0)
timeout 180 node_modules/.bin/vitest run --maxWorkers=1 --reporter=verbose tests/handback-b14933
timeout 120 npm run typecheck
# Candidate: guard.log, type.log, controls.log, shaders.log, bridge.log (exit 0)
timeout 180 node_modules/.bin/vitest run --maxWorkers=1 --reporter=verbose tests/handback-b14933
timeout 120 npm run typecheck
timeout 360 node_modules/.bin/vitest run --maxWorkers=1 --reporter=verbose tests/men.storycash.test.ts tests/men.handback.test.ts -t 'C10\.05|shares one reach for two strays|lets the dealer finish his turn'
timeout 1080 node_modules/.bin/vitest run --maxWorkers=1 --reporter=verbose tests/room.shaders.test.ts
timeout 120 node_modules/.bin/vitest run --maxWorkers=1 --reporter=verbose tests/men.storycash.test.ts -t 'the bridge'
```

Candidate: 1 focused + 15 distinct stock + 2 shader cases passed. Controls selected 11, bridge selected 6, with two overlapping green rough/film touch cases counted once. Excluded the known timing case at men.handback.test.ts:132. No clock, hidden-return, bottle or pot-flight reruns. The logs include revision, tree, disk gate, clean status, estimate and cutoff.
