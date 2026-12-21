# B15064 · One paid extinguisher, one target, one squeeze

21/21 unique passes. A 6 in 106.19 s, B 6 in 103.80 s, C 9 in 154.01 s. Each $40 in-game purchase used a right-hand grip. Maximum horn error 0.2623 degrees. All 21 thawed in 300 ticks; the projected mark persisted an additional 171 to 690 ticks. No setup, contact, effect or continuation failures.

Base product F 47fb7b45d2ce6a8bf06e8ec5a4a7e8418abf6be0. Shared helper commit a44f8f4174424688ba2975737e29e00d3d43db7e adds only tests/B15061. New test 89d9e8ab15ea5c0f8b6f90a290143230f4cfe44c, tests/B15064/foam.test.ts, blob b9882d2c3134fd96ee6a5a84464b444f2e7b8c1a. No changes to product, configuration, existing tests, scripts, gates or assets.

## Distinct coverage

tests/frost-in-play/paid-sweep.test.ts sweeps a held blast during an open turn. tests/shop-reaction-matrix/boundaries.test.ts rotates first contacts during deal, then sweeps, and also tries two late sweeps. tests/comeback-b14923/douse.test.ts uses named shop actions to douse fires. tests/shop-use-owner/physical.test.ts supplies fixture grips. None is a separate paid single-pulse trial for every target in every active stage. This suite does not rerun those tests or count later contacts of one sweep as independent hands.

Each row is a new night.later seed 1060, live byHands, no autoplay. tests/B15061/paid-aim.ts taps the shop card with scripted fingers, waits for the bought thing, takes and raises it, recomputes wrist aim using tests/shop.spray-aim.ts, and plays poker with normal desktop keys. It never positions a prop or supplies a use action. The pin is pulled during ante for every row. The second close of the finger is the discharge at the requested stage, including the one-tick deal. A finger opens between them and again on the next tick after the discharge.

## What cells.json measures

- reaches: paid uid, full tracked grip and first target in the live horn cone, with measured forward distance and error from the drawn head. paid is the ledger tick; settled and taken are checkpoints after menu and grip actions, not first contact.
- responds: the first pulse produces pin feedback without blasting. The next one activates the extinguisher, routes the blast loop to that uid, publishes that uid as the only active source and generates a first foam puff exactly at its horn. The named target alone must acquire mechanical frost and positive scene frost share; all other men remain clear. Exactly one matching dispatch, next-tick delivery, a single release and no sweep are required. No assertion of NPC acting, audible quality or rendered pixels.
- finishes: exact mechanical expiry, projected mark cleared by redeal, no reinstatement, hand end after the shot, one correct house spend, showdown and matching push, all seat ledger differences, physical stacks and pot at end and redeal, 52 distinct cards and matching seat cards at the next playable turn.

All times are engine ticks. trigger and dispatch refer to the input tick. since is the first published blast (trigger + 1); released is the first published stopped state (trigger + 2). thaw is the first mechanically unfrozen tick. clear is the first tick with no projected frost mark; this may be later while the mark is held for an answer. The published data does not establish visual quality. No other seed, timing within a phase, continuous sweep, dousing combination or controller hardware is claimed.

## Reproduction

Checked lockfile dependencies, external VRPOKER_REFERENCE_COPY verified against 16 Git ids, 15 SHA256 entries and 14 picture keys. Over 5 GiB free at every job start. T.log records npm run typecheck, exit 0. Each job selects a disjoint group; unselected tests in its JSON are not additional trials. No timeout change inside Vitest.

```sh
timeout 220 node_modules/.bin/vitest run --project unit tests/B15064 --reporter=verbose --reporter=json --outputFile.json=../f64out/A.json -t "during '(ante|deal)'"
timeout 220 node_modules/.bin/vitest run --project unit tests/B15064 --reporter=verbose --reporter=json --outputFile.json=../f64out/B.json -t "during '(before_draw|draw)'"
timeout 330 node_modules/.bin/vitest run --project unit tests/B15064 --reporter=verbose --reporter=json --outputFile.json=../f64out/C.json -t "during '(after_draw|showdown|pot)'"
```
