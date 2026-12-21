# Two held flares on one tick

Controller samples, not headset footage. Base df273d87f2dba0e45af5d386f001f26a59ed7003; test 29225b92640939138e37804cf7e2dadf9046bef9; fix d4176e7261044aeafa0bb2cd67b6aa70880ba203. Both runs used the same fixture (SHA-256 a3eb21cd53399551d691b6b2058c56b59358ed7d5384ff634ef2e7bf8d63bf41).

The base already dispatched one event. The fault was two strike sounds, both positioned at the last UID, with that UID also owning the loop. Two hand requests remain visible after the change, but the first valid physical order owns one strike and one burn. The stop follows the same UID. Both purchases remain held and a new right trigger edge works after clearance.

## Before: exit 1

`vitest run --project unit --maxWorkers=1 tests/B16571/flare-pair.test.ts --reporter verbose`

Selected output, without paths to the working directory:

```text
simultaneous {"tick":2300,"costs":[20,20],"left":"bought.1","right":"bought.2","leftAt":[-0.2167273,1.0755917,0.4765165],"rightAt":[0.2579287,1.1555917,0.4785096],"lit":{"since":2300,"until":3500,"thing":"bought.2"},"sounds":[{"tick":2300,"action":"play","id":"flare.strike","kind":"sound","at":[0.2579287,1.1555917,0.4785096],"source":"flare","gain":1,"take":0,"rate":1,"loop":false,"key":null,"offsetTicks":0,"fadeTicks":0},{"tick":2300,"action":"play","id":"flare.burn","kind":"sound","at":[0.2579287,1.1555917,0.4785096],"source":"thing:bought.2","gain":1,"take":0,"rate":1,"loop":true,"key":"flare.burn","offsetTicks":0,"fadeTicks":0},{"tick":2300,"action":"play","id":"flare.strike","kind":"sound","at":[0.2579287,1.1555917,0.4785096],"source":"flare","gain":1,"take":0,"rate":1,"loop":false,"key":null,"offsetTicks":0,"fadeTicks":0}],"events":[{"event":"use.flare.strike","man":null,"moment":"G4.m08","raisedTick":2300,"dispatchedTick":2300,"givenTick":null}],"work":[{"tick":2300,"by":"work","what":"flare.strike"},{"tick":2300,"by":"work","what":"flare.strike"}]}
stop and reuse {"stops":[{"tick":3499,"action":"stop","id":"flare.burn","kind":"sound","at":[0.2579287,1.1555917,0.4785096],"source":"thing:bought.2","gain":1,"take":0,"rate":1,"loop":false,"key":"flare.burn","offsetTicks":0,"fadeTicks":3}],"again":4111,"flare":{"since":4111,"until":5311,"thing":"bought.2"},"held":["bought.1","bought.2"],"costs":[20,20]}
tie {"tick":1201,"expected":"bought.2","flare":{"since":1201,"until":2401,"thing":"bought.1"},"rows":[{"tick":1201,"action":"play","id":"flare.strike","kind":"sound","at":[0.31,0.92,0.3],"source":"flare","gain":1,"take":0,"rate":1,"loop":false,"key":null,"offsetTicks":0,"fadeTicks":0},{"tick":1201,"action":"play","id":"flare.burn","kind":"sound","at":[0.31,0.92,0.3],"source":"thing:bought.1","gain":1,"take":0,"rate":1,"loop":true,"key":"flare.burn","offsetTicks":0,"fadeTicks":0},{"tick":1201,"action":"play","id":"flare.strike","kind":"sound","at":[0.31,0.92,0.3],"source":"flare","gain":1,"take":0,"rate":1,"loop":false,"key":null,"offsetTicks":0,"fadeTicks":0}]}
right first {"tick":1201,"expected":"bought.1","flare":{"since":1201,"until":2401,"thing":"bought.1"},"rows":[{"tick":1201,"action":"play","id":"flare.strike","kind":"sound","at":[0.31,0.92,0.3],"source":"flare","gain":1,"take":0,"rate":1,"loop":false,"key":null,"offsetTicks":0,"fadeTicks":0},{"tick":1201,"action":"play","id":"flare.burn","kind":"sound","at":[0.31,0.92,0.3],"source":"thing:bought.1","gain":1,"take":0,"rate":1,"loop":true,"key":"flare.burn","offsetTicks":0,"fadeTicks":0}]}
stale left {"tick":1201,"expected":"bought.1","flare":{"since":1201,"until":2401,"thing":"bought.1"},"rows":[{"tick":1201,"action":"play","id":"flare.strike","kind":"sound","at":[0.31,0.92,0.3],"source":"flare","gain":1,"take":0,"rate":1,"loop":false,"key":null,"offsetTicks":0,"fadeTicks":0},{"tick":1201,"action":"play","id":"flare.burn","kind":"sound","at":[0.31,0.92,0.3],"source":"thing:bought.1","gain":1,"take":0,"rate":1,"loop":true,"key":"flare.burn","offsetTicks":0,"fadeTicks":0}]}
 × |unit| tests/B16571/flare-pair.test.ts > two controller triggers on one tick: first hand owns the strike and burn, second needs a fresh pull 7701ms
 × |unit| tests/B16571/flare-pair.test.ts > tie: first eligible order wins, independently of list order 11ms
 ✓ |unit| tests/B16571/flare-pair.test.ts > right first: first eligible order wins, independently of list order 8ms
 ✓ |unit| tests/B16571/flare-pair.test.ts > stale left: first eligible order wins, independently of list order 6ms
 Test Files  1 failed (1)
      Tests  2 failed | 2 passed (4)
   Duration  12.38s (transform 3.53s, setup 0ms, import 4.44s, tests 7.73s, environment 0ms)
```

## After: both commands exited 0

`vitest run --project unit --maxWorkers=1 tests/B16571/flare-pair.test.ts tests/shop.flare-order.test.ts tests/shop.flare.test.ts tests/shop.loops.test.ts tests/flare-during-blast/controller.test.ts --reporter verbose`

`tsc --noEmit`

Selected output (stock results included in totals):

```text
simultaneous {"tick":2300,"costs":[20,20],"left":"bought.1","right":"bought.2","leftAt":[-0.2167273,1.0755917,0.4765165],"rightAt":[0.2579287,1.1555917,0.4785096],"lit":{"since":2300,"until":3500,"thing":"bought.1"},"sounds":[{"tick":2300,"action":"play","id":"flare.strike","kind":"sound","at":[-0.2167273,1.0755917,0.4765165],"source":"flare","gain":1,"take":0,"rate":1,"loop":false,"key":null,"offsetTicks":0,"fadeTicks":0},{"tick":2300,"action":"play","id":"flare.burn","kind":"sound","at":[-0.2167273,1.0755917,0.4765165],"source":"thing:bought.1","gain":1,"take":0,"rate":1,"loop":true,"key":"flare.burn","offsetTicks":0,"fadeTicks":0}],"events":[{"event":"use.flare.strike","man":null,"moment":"G4.m08","raisedTick":2300,"dispatchedTick":2300,"givenTick":null}],"work":[{"tick":2300,"by":"work","what":"flare.strike"},{"tick":2300,"by":"work","what":"flare.strike"}]}
stop and reuse {"stops":[{"tick":3499,"action":"stop","id":"flare.burn","kind":"sound","at":[-0.2167273,1.0755917,0.4765165],"source":"thing:bought.1","gain":1,"take":0,"rate":1,"loop":false,"key":"flare.burn","offsetTicks":0,"fadeTicks":3}],"again":4111,"flare":{"since":4111,"until":5311,"thing":"bought.2"},"held":["bought.1","bought.2"],"costs":[20,20]}
 ✓ |unit| tests/B16571/flare-pair.test.ts > two controller triggers on one tick: first hand owns the strike and burn, second needs a fresh pull 7693ms
tie {"tick":1201,"expected":"bought.2","flare":{"since":1201,"until":2401,"thing":"bought.2"},"rows":[{"tick":1201,"action":"play","id":"flare.strike","kind":"sound","at":[-0.31,0.92,0.3],"source":"flare","gain":1,"take":0,"rate":1,"loop":false,"key":null,"offsetTicks":0,"fadeTicks":0},{"tick":1201,"action":"play","id":"flare.burn","kind":"sound","at":[-0.31,0.92,0.3],"source":"thing:bought.2","gain":1,"take":0,"rate":1,"loop":true,"key":"flare.burn","offsetTicks":0,"fadeTicks":0}]}
right first {"tick":1201,"expected":"bought.1","flare":{"since":1201,"until":2401,"thing":"bought.1"},"rows":[{"tick":1201,"action":"play","id":"flare.strike","kind":"sound","at":[0.31,0.92,0.3],"source":"flare","gain":1,"take":0,"rate":1,"loop":false,"key":null,"offsetTicks":0,"fadeTicks":0},{"tick":1201,"action":"play","id":"flare.burn","kind":"sound","at":[0.31,0.92,0.3],"source":"thing:bought.1","gain":1,"take":0,"rate":1,"loop":true,"key":"flare.burn","offsetTicks":0,"fadeTicks":0}]}
stale left {"tick":1201,"expected":"bought.1","flare":{"since":1201,"until":2401,"thing":"bought.1"},"rows":[{"tick":1201,"action":"play","id":"flare.strike","kind":"sound","at":[0.31,0.92,0.3],"source":"flare","gain":1,"take":0,"rate":1,"loop":false,"key":null,"offsetTicks":0,"fadeTicks":0},{"tick":1201,"action":"play","id":"flare.burn","kind":"sound","at":[0.31,0.92,0.3],"source":"thing:bought.1","gain":1,"take":0,"rate":1,"loop":true,"key":"flare.burn","offsetTicks":0,"fadeTicks":0}]}
 ✓ |unit| tests/B16571/flare-pair.test.ts > tie: first eligible order wins, independently of list order 10ms
 ✓ |unit| tests/B16571/flare-pair.test.ts > right first: first eligible order wins, independently of list order 6ms
 ✓ |unit| tests/B16571/flare-pair.test.ts > stale left: first eligible order wins, independently of list order 7ms
 Test Files  5 passed (5)
      Tests  44 passed (44)
   Duration  44.63s (transform 3.83s, setup 0ms, import 7.63s, tests 36.14s, environment 0ms)
vitest status 0
tsc status 0
```
