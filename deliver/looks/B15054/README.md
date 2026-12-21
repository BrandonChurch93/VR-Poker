# B15054 · Paid camera through payout

21 distinct completed passes (10 + 11), zero setup or response assertion failures. Job 2 exited 0 in 181.60 s. Each was a fresh right-handed purchase for 40 in-game dollars. Largest measured angular error 0.1161 degrees. No claim that the timed-out first command passed as a whole.

Base F 47fb7b45d2ce6a8bf06e8ec5a4a7e8418abf6be0 (tree f2bd0276bbd6673a73c63f9642dec609f4c72685). Additive test c8f9ccd75180e509c965701a54c203886885c541; tests/B15054/paid-camera.test.ts blob 6e29ade0b058d3af4a7b61680f8a4ca542e4c53a. No production, stock test, gate, config, script or asset edits.

## What this joins

The camera rows of shop.joined-comeback and shop-reaction-matrix/others name the desired subject in a use action. shop.snapnames and shop.snaplens test physical aim; lean-camera tests pickup; shop-use-owner/physical checks ownership with fixture grips. This is a new cross-product of paid, aimed exposures and complete hands, not extra item names for the old matrix.

Each cell starts a fresh night.later live night, seed 1060, byHands true, autoplay false. Use the input and step functions in tests/B15054/paid-camera.test.ts and the stock tests/shop.spray-aim.ts aimedTurn helper. The card, take and keys follow the input pattern of tests/shop-reaction-matrix/boundaries.test.ts. During the player's ante, fingersOnly scripted hands tap open, Fun and games, camera, buy, back. Require one paid order, take its settled thing by uid, raise the wrist over 48 ticks and aim continuously at the drawn head. Recompute finger joints; close pinch for one tick on entry to the requested stage of hand 1. No injected use, named subject, or world edits. Play by ordinary pokerKeys, withholding poker input on the trigger tick.

Read cells.json with these definitions:

- reaches: payment, pickup, tracked full held grip and physical aim. The stored exposure lens points within 5 degrees of the pre-step drawn head, at a forward distance between 0.05 and 2 metres.
- responds: same-tick flash and matching print subject, paid camera uid and capturing hand, matching dispatched shot and a physical print with the ejection row's id after its slide interval. Not evidence of an NPC voice, gesture, rendered picture or visual quality.
- finishes: showdown, matching pot push, hand end after the flash, per-seat ledger including the camera cost, physical stacks at end and redeal, 52 unique cards and matching seat cards on the next playable turn. Tick fields are engine ticks: trigger equals flash and dispatch, out is the recorded slide deadline, end is hand_ended, next is the settled second-hand turn.

No claim about other seeds, phase offsets, both hands, all betting branches, automatic cleanup or the non-hand states none, keys_offer and over. The stage is read immediately before engine.step, not inferred from an event after a transition.

## Reproduction and receipts

Use the checked lockfile dependencies and externally verified VRPOKER_REFERENCE_COPY. At least 5 GiB free before each job. From the repo root, npm run typecheck exited 0 (types1.log). Run node_modules/.bin/vitest run --project unit tests/B15054 --reporter=verbose for all cells with sufficient wall time. Stock per-test limits are unchanged.

The captured invocations are below. The first 90-second estimate was too low. Its external 180-second cap returned 124, leaving ten complete passes in 1.log and no completed JSON report. Do not count the interrupted next hand. The second selection covers exactly the remaining eleven cells, including that unfinished hand, with a revised 180-second estimate and 360-second external cap. The ten filtered cases in 2.json are the completed 1.log cases, not new trials. Test source identical in both jobs.

```sh
timeout 180 node_modules/.bin/vitest run --project unit tests/B15054 --reporter=verbose --reporter=json --outputFile.json=../f54out/1.json
timeout 360 node_modules/.bin/vitest run --project unit tests/B15054 --reporter=verbose --reporter=json --outputFile.json=../f54out/2.json -t "on '(Donnie|Vince)' during 'draw'|during '(after_draw|showdown|pot)'"
```
