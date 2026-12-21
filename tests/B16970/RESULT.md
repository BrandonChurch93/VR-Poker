# B16970 — deck pickup, both arms and the stationary deck

The 24.2792 mm in B16948's new all-tagged probe is the **approach to a
stationary deck**, not drift during the carry. No change to production or
card timing is needed. The first observation over 0.01 mm is card.0 at
26424, all 20 cards still. Exactly the same thing happens before and
after the right-arm patch.

## Matched comparison

One unmodified `night.first` seed 1987 autoplay game per commit. Engine
steps one tick at a time. Draw only Sal's rough body, face smooth, hand
steps registered, from the tick before the deal through the tick after
the last release. Each run used the same deck.test.ts and strict scoped
TypeScript (both exited 0):

    node_modules/.bin/vitest run tests/B16970/deck.test.ts
    node_modules/.bin/tsc -p tests/B16970/tsconfig.json

- base.log: aa942a6b5b8a4ae959069f3e715854a410f33414, start 1, estimate
  3 min / cap 6; Vitest 21.82 s.
- now.log: b83d208bff6c3603310ff1afa2391755fc2ae3e6, identical production
  tree to 813ffe8d46514eff4c07de0af21e248074b1af68, start 2, estimate
  1 min / cap 2; Vitest 21.63 s.

Each ROW is [tick, clip, tagged card count, max card step mm, max card
offset drift mm, left hold, right hold, left wrist, right wrist, left
elbow, right elbow]. Positions are XYZ in metres. Matching by tick and
comparing XYZ by Euclidean distance gives:

| Columns, 154 matching rows each | Changed ticks | Largest difference (mm) |
| --- | --- | ---: |
| Clip, count, card step, card offset drift | None | 0 |
| Left hold, wrist and elbow | None | 0 |
| Right hold | 26492–26495 | 0.00004708 |
| Right wrist | 26492–26495 | 0.00004281 |
| Right elbow | 26492–26495 | 11.770781 |

That is the exact step on which the cuff used to enter stack.Donnie.4
by 2.540 mm. The correction holds through the next three off-steps.
Right hold motion between body steps is 0 mm. The elbow correction is
not a hand move or a change to the left deck.

## What the labels mean on this deal

The clip is sal.action.deal.1 starting 26400. All 20 cards register
rides at 26420. As in men.dealride, lift is the first displacement
over 0.5 mm from a card's first tagged point; the carrying interval
includes the step from rest into that lift. No tag is discarded or
unsupported. All numbers below match across commits.

- All 1,516 consecutive tagged pairs through 26504 reproduced B16948.
  The only 60 over 0.01 mm were 20 on each of 26424, 26428, 26432:
  24.279226, 24.241345 and 24.191771 mm. Every card step was zero
  over all 240 pre-lift pairs. Those three changes of offset were
  whole steps of the empty hand.
- From first lift at 26433 through last release at 26552: 1,560
  consecutive pairs, 20 releases. Maximum drift 0.00010671 mm
  (card.4, 26492). Left hold 38.26043 mm and wrist 36.91765 mm
  maximum step, each inside the 60 mm limit.
- All 1,350 off-step pairs, before and after lift: maximum drift
  0.00007449 mm, below 0.01 mm. The 0.01 mm limit is also applied
  separately to every lifted pair, including whole steps.

## Joined verification

Start 3, estimate 3 min / cap 6. With the lead's approval the only
previous file edited is the new B16948/arm.test.ts. Its original
all-labelled observation is preserved (1,516 pairs, 60 over, original
peak to six decimal places). It now checks zero displacement from
the pick over the 240 waiting pairs, and keeps the 0.01 mm drift
limit on all 1,276 lifted pairs in that window and all off-steps.
The separate B16970 test continues through the last release. No
change to the original failed run in B16948/final.log, historical
tests, runtime, assets or action timing.

    node_modules/.bin/vitest run tests/B16948/arm.test.ts tests/B16970/deck.test.ts --maxWorkers=2
    node_modules/.bin/tsc -p tests/B16948/tsconfig.json
    node_modules/.bin/tsc -p tests/B16970/tsconfig.json

See join.log: 4/4 passed in 130.16 s. Both TypeScript checks exited 0.
This closes the added deck diagnostic only, not the separate whole-night
sample and key classification questions in B16948/RESULT.md.
