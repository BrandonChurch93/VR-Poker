# B15063 — Sal, thrown dice during poker business

Tested clean **5831fc5a19f9e6603ef7ca5facb8b7877c4907f4**, tree `05b77afbe961712e3e590e496c8c65562ac161ae`, private branch off F `47fb7b45d2ce6a8bf06e8ec5a4a7e8418abf6be0`. Gameplay evidence only. Not a release or a claim about other projectiles.

## Why a separate movement

Kit/13-SHOP.md §6 requires a flinch at once without changing cards or bets. Kit/11-TALK.md §4 governs interruptions. A die plays hit.body and raises hands.throw.sal (src/shop/items.ts:322; script/shop_events.json:720 has moment null and temper 1). The puppet records startledAt on impact and can wait to answer until free (src/scenes/sal/puppet/system.ts:1095 and 1381). The old comment about a blink does not match the observed eyelids.

On F with a diagnostic test only, the paid hit and natural miss had the same head/chest pose through +8 for both deals, no changed blink or gaze, and no new motion in showdown. The small apparent showdown angle in that early raw check was already present before contact; the committed test normalizes both quaternions. At +2 Sal's scowl changed by 0.26 on the brow (0.78 / three temper steps, src/faces/live.ts:1081 and 1142). That is persistent temper, not recoil. A first trial before eye convergence altered the eye calculation and was rejected.

The retained change is in src/scenes/sal/built/man.ts only. A matching physical die hit on Sal, a purchase and throw stamp, no hand or man holding that die, and a current game action are required. The head alone tips back and rolls after gaze placement. It takes four whole puppet steps (weights 0.72, 1, 0.55, 0.18), then returns to the action's pose. No new action, queued event, script, sound, expression, asset or poker state. A named answer is not a game action.

## Measured replay

Both tiers, night.later / 1060 / live / byHands. Same paid pair, same take tick, different aim: Sal's seat vs empty felt. Natural misses release 12 ticks earlier due to the shorter swing. Matched comparisons use the same poker tick, not rescaled throw time. The additional control draws the exact same hit state with only Sal.startledAt cleared, never mutating the engine. Test input adapted from B15059 at b76f067de4b651ad5b805cf2f886c3228cf91ee2.

| Input phase | Hit | First extra head motion | Peak | Named answer |
| --- | ---: | ---: | ---: | ---: |
| deal | 1332 | 1336 (+4), now dealing | 1340 | 1716 (+384) |
| before_draw | 1474 | 1476 (+2), actively dealing | 1480 | 1716 (+242) |
| draw | 2580 | none, already free to answer | none | 2584 (+4) |
| showdown | 4230 | 4232 (+2), reading a hand | 4236 | 4284 (+54) |

Onset about 6°, peak 8.33°, zero by +20 ticks. Through +8 on the delayed routes the natural controls match on action/start, both hand hold matrices, cards and money transforms, bets, seat cards, pot, eyelids and eye settings. The isolated comparison holds both hand matrices, chest, eye settings, breath and all face morphs unchanged through the measured window. The natural showdown actions diverge later; only the fixed-state control isolates the added movement then. The draw case already answers on its first step and has no extra rotation. These are single-target, single-contact pairs, not a sweep of later bounces or repeated hits.

## Proof and checks

![Left: natural miss. Right: hit, six ticks after contact.](miss-hit.jpg)

Two rough bench renders on the measured SHA, tick 1480, same sal.action.deal.2 step 36 and fixed player eye (0, 1.2, 0.898), 29° vertical field. Left miss, right hit. Actual shipped Sal rough GLBs (head SHA-256 b59581fc60e6c303bd4b9fd8b76795bac9d6bf40f496bfe723a383b9d8a00a54), loadBuiltSal, game wear and bench lights, ACES bench exposure, pinned software browser. It is an isolated crop, not a full-table render: the cards, table and other men are not drawn. Browser console noted one unidentified 404 and a duplicate Three import warning. Both draws completed. No headset or final render.

The eight JSON lines in measurements.jsonl are the test's selected offsets, not interpolated frames. Angles are in degrees: head/chest compare against the natural miss, recoil against the isolated control. Scowl and temper pairs are hit then miss.

With VRPOKER_REFERENCE_COPY set to the verified detached folder:

    B15063_SNAPSHOT=1 node_modules/.bin/vitest run --project unit tests/B15063/hit.test.ts tests/men.salanswercut.test.ts tests/men.salanswerwaits.test.ts --maxWorkers=2
    node_modules/.bin/tsc --noEmit

Use B15063_SNAPSHOT only with out/work/b15063 already present; omit for normal verification. Results: 19/19 in 84.57 s (8 new, 2 answer-cut, 9 answer-wait), TypeScript exit 0. No production file changed after these measurements.
