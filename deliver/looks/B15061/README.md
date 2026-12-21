# B15061 · Paid hairspray through drying, payout and redeal

21/21 unique passes. A 6 in 101.58 s, B 6 in 98.83 s, C 9 in 144.24 s. Each $20 in-game purchase used a right-hand grip. Maximum nozzle error 0.1338 degrees. All 21 dried in 480 ticks, with no setup, contact, response, balance or continuation failure.

F 47fb7b45d2ce6a8bf06e8ec5a4a7e8418abf6be0, tree f2bd0276bbd6673a73c63f9642dec609f4c72685. Additive test and exported harness a44f8f4174424688ba2975737e29e00d3d43db7e. No production, script, stock test, config, gate or asset edits. No browser or visual assessment.

## What is new

The joined and short reaction matrices pass target names to use actions. The twin-spray fixture supplies can poses and head positions. This suite instead starts an independent night per man and active phase, buys and picks up the real can, aims from its grip and checks the consequence through an actual hand. It exercises one ordinary short burst rather than held sweeps, flame crossings or two-can ownership. No claim about every seed, timing within a phase, rendered appearance or acted replies.

## Reuse

tests/B15061/paid-aim.ts exports paidAim, cells, men and phases. This extracts the B15054 start and finish oracles without depending on that branch. In a Vitest file initialize readTheList() in beforeAll, then call paidAim(item, cell) for one fresh night. See tests/B15061/spray.test.ts for the full caller. Stock aimedTurn in tests/shop.spray-aim.ts supports camera, hairspray and extinguisher. Device-specific preparation and effect assertions belong in the caller; this run exercises only hairspray.

- paidAim uses live night.later, seed 1060, byHands true, autoplay false. Scripted fingers tap open, category, item, buy and back while the player's ante is pending. Require no injected presses, no skipped steps, exactly one order and a settled served thing. Take its uid with the hand on that side, wait half a second and raise the wrist over 48 ticks. Recompute wrist aim and finger joints using the man's live drawn head and the tool's grip. No object, head, grip state, game state or target event is injected.
- advance() runs ordinary pokerKeys to the requested hand-1 stage and returns the pre-step tick with that same paid thing held and fully tracked. trigger(true) closes the finger for one step, trigger(false) opens it for one step. A closed finger suppresses a simultaneous poker key. monitor(fn) samples after each engine step; step and wait are available for device-specific checks.
- finish(triggerTick) checks a single catalog-priced house payment before the action, no refused moves or shop presses, showdown, pot push to winners, a later hand end and the full per-seat ledger. It checks physical stacks against the game at hand end and after redeal, 52 unique cards, each seat's hand against the game, and a settled five-card player row at the next decision. It returns the ledger and timing for one trial.

## Read the evidence

cells.json merges only completed passing records from the disjoint jobs. Times are simulation ticks. paid is the money event, settled is the observed sleeping object after the menu sequence, and taken is the grip checkpoint after the take and wait, not first contact.

- reaches: order, identity, grip and measured nozzle axis against the drawn target before the press. The first man in the cone must be that target, with positive axial distance below 1.6 m and angular error below 6 degrees.
- responds: on the trigger tick the paid uid sources the burst and the selected man alone becomes wet. The named dispatch must agree, and delivery to the moves channel must be the following tick. Every step through redeal also compares internal recovery, projected marks and the scene wet-share function against the configured linear dry-off, including exact expiry. This does not test a character's voice or gesture.
- finishes: the payout, end and redeal checks above. Any error is rethrown after logging the setup, stage/grip, nozzle, effect or recovery checkpoint. No expected failures or ignored failures.

## Reproduce

Use lockfile dependencies and VRPOKER_REFERENCE_COPY pointing at the verified external archive copy (15 SHA256s, 16 Git ids, 14 picture keys). Each job checked at least 5 GiB free. T.log is npm run typecheck, exit 0. A, B and C logs and JSON files use these separate selectors; other cells are unselected, not additional trials. No test-timeout override.

```sh
timeout 220 node_modules/.bin/vitest run --project unit tests/B15061 --reporter=verbose --reporter=json --outputFile.json=../f61out/A.json -t "during '(ante|deal)'"
timeout 220 node_modules/.bin/vitest run --project unit tests/B15061 --reporter=verbose --reporter=json --outputFile.json=../f61out/B.json -t "during '(before_draw|draw)'"
timeout 330 node_modules/.bin/vitest run --project unit tests/B15061 --reporter=verbose --reporter=json --outputFile.json=../f61out/C.json -t "during '(after_draw|showdown|pot)'"
```
