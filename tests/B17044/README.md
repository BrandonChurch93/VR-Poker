# B17044 — stock mechanical controls, 2026-12-21 MT

Exact fec3d08d4b55ddc8fb1b095ec72073ad2c838ea3, src e66b90fd7142974b654afbbd64acb76cbe480f78. Verification only. No product, fixture, timeout, test or expectation changes. B16996's separate unresolved fan-carry control was not rerun.

The supplied B16889 summary did not include potstep or mouse-reach-two. It did include seven aim-served failures. The focused pass below ran the unmodified stock trio, not the whole suite. Setup 30/60 s estimate/cap, including the original tests/hands.mouse-reach.bench.ts and tests/helpers/aim-at-head.ts. Second start estimate/cap 660/1320 s, 661.61 s elapsed, exit 1. No third start. One worker, same detached reference copy as B16996; no media or separate capture. potstep internally uses hand.whole via startNight (:170 and :421).

```sh
timeout 1320 node node_modules/vitest/vitest.mjs run --project unit tests/table.potstep.test.ts tests/hands.mouse-reach-two.test.ts tests/hands.aim-served.test.ts --maxWorkers=1 --no-color
```

Raw stock.log SHA-256 f710db42d12ba2554e4328391461bf1108ebd369200e67b4a7ea83d385f3b956. Lines 136, 173, 280 and 315–423: 65/74 passed.

- table.potstep: 31/31 passed. No repair indicated by this file.
- hands.mouse-reach-two: 14/16 passed. Both failures at :823, HOVER.onArm true and BOUND.on false, ranking_card, null hold on the large step. Active left wrist 611.613 mm and right 535.800 mm vs 36.677 mm maximum. The bench measures consecutive world wrist positions (:159–180); it does not establish the precise mouse state transition in this log. These are not timeouts.
- hands.aim-served: 20/27 passed. Same seven clipper cases as the supplied summary. Donnie: :476 no mullet event; :515 68.783 mm vs required <60 mm (fails before :519); :519 two other targets no skin event. Sal: :600 and :662 both hands no qualifying use. The body-centre and motor measurements alone do not establish contact. src/shop/hears.ts:1283–1295 and :1763–1804 include a settled grip gate and a 13×3 cutting-face sample for certain Donnie/Sal zones. A miss in that path returns null rather than skin. No per-tick face or grip trace was taken, so no attribution to that gate or prescription to loosen it.
