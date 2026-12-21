# B16148 — retained console transcript

From the two original starts at `3017636557c92e194be9dac3f177bbd28a5f49bb`. ANSI removed and absolute working directory replaced with `<workspace>`. Exit statuses are from the original pipefail invocations, not added to stdout. See [execution record](README.md) for raw hashes and limits.

## Type — exit 0

`npm run typecheck`

```text
      Avail
14673883136

> vr-poker@0.0.0 typecheck
> tsc --noEmit


real	0m9.217s
user	0m28.052s
sys	0m5.613s
```

## Unit — exit 0

`node_modules/.bin/vitest run --project unit tests/B16148/full-fan.test.ts --maxWorkers=1`

The final `again` pairs are card ID and height in metres at the second right-hand lift.

```text
      Avail
14673887232

 RUN  v4.1.12 <workspace>

stdout | tests/B16148/full-fan.test.ts > controller: all five thrown right during the draw return free and lift again
{"mode":"controller","phase":"back","five":[{"id":"card.22","slot":0,"flight":2085,"out":2086,"path":2106,"home":2144,"errorMm":0,"farM":1.2025804791523662,"pass":""},{"id":"card.10","slot":1,"flight":2085,"out":2085,"path":2106,"home":2145,"errorMm":0,"farM":1.2672638530387859,"pass":""},{"id":"card.3","slot":2,"flight":2085,"out":2085,"path":2107,"home":2142,"errorMm":0,"farM":1.2232853644861956,"pass":""},{"id":"card.6","slot":3,"flight":2085,"out":2085,"path":2107,"home":2144,"errorMm":0,"farM":1.346433230154054,"pass":""},{"id":"card.14","slot":4,"flight":2085,"out":2085,"path":2106,"home":2136,"errorMm":0,"farM":1.1984599269977458,"pass":""}],"encounters":[]}
{"mode":"controller","seed":1987,"marks":{"draw":1962,"lift":2054,"liftAgain":2263},"hand":1,"number":16,"antes":[10],"ledger":[800,40,4,190,19,190,19,190,19,190,19],"finalLedger":[800,40,4,190,19,190,19,190,19,190,19],"limit":180,"peakStep":0.04543195461346567,"maxArm":0.45099889135118726,"maxLean":1.1738279402381875e-46,"five":[{"id":"card.22","slot":0,"flight":2085,"out":2086,"path":2106,"home":2144,"errorMm":0,"farM":1.2025804791523662,"pass":""},{"id":"card.10","slot":1,"flight":2085,"out":2085,"path":2106,"home":2145,"errorMm":0,"farM":1.2672638530387859,"pass":""},{"id":"card.3","slot":2,"flight":2085,"out":2085,"path":2107,"home":2142,"errorMm":0,"farM":1.2232853644861956,"pass":""},{"id":"card.6","slot":3,"flight":2085,"out":2085,"path":2107,"home":2144,"errorMm":0,"farM":1.346433230154054,"pass":""},{"id":"card.14","slot":4,"flight":2085,"out":2085,"path":2106,"home":2136,"errorMm":0,"farM":1.1984599269977458,"pass":""}],"encounters":[],"again":[["card.22",0.9939691258416425],["card.10",1.0049240102842893],["card.3",1.0115852936139391],["card.6",1.0132843064660124],["card.14",1.0098878844474262]]}

stdout | tests/B16148/full-fan.test.ts > tracked: all five thrown right during the draw return free and lift again
{"mode":"tracked","phase":"back","five":[{"id":"card.22","slot":0,"flight":2085,"out":2086,"path":2106,"home":2144,"errorMm":0,"farM":1.2025803869322405,"pass":""},{"id":"card.10","slot":1,"flight":2085,"out":2085,"path":2106,"home":2145,"errorMm":0,"farM":1.2672637576560961,"pass":""},{"id":"card.3","slot":2,"flight":2085,"out":2085,"path":2107,"home":2142,"errorMm":0,"farM":1.2232852698913645,"pass":""},{"id":"card.6","slot":3,"flight":2085,"out":2085,"path":2107,"home":2144,"errorMm":0,"farM":1.3464331343727414,"pass":""},{"id":"card.14","slot":4,"flight":2085,"out":2085,"path":2106,"home":2136,"errorMm":0,"farM":1.1984598328866067,"pass":""}],"encounters":[]}
{"mode":"tracked","seed":1987,"marks":{"draw":1962,"lift":2054,"liftAgain":2263},"hand":1,"number":16,"antes":[10],"ledger":[800,40,4,190,19,190,19,190,19,190,19],"finalLedger":[800,40,4,190,19,190,19,190,19,190,19],"limit":180,"peakStep":0.04543195461346567,"maxArm":0.45099889135118726,"maxLean":1.1738279402381875e-46,"five":[{"id":"card.22","slot":0,"flight":2085,"out":2086,"path":2106,"home":2144,"errorMm":0,"farM":1.2025803869322405,"pass":""},{"id":"card.10","slot":1,"flight":2085,"out":2085,"path":2106,"home":2145,"errorMm":0,"farM":1.2672637576560961,"pass":""},{"id":"card.3","slot":2,"flight":2085,"out":2085,"path":2107,"home":2142,"errorMm":0,"farM":1.2232852698913645,"pass":""},{"id":"card.6","slot":3,"flight":2085,"out":2085,"path":2107,"home":2144,"errorMm":0,"farM":1.3464331343727414,"pass":""},{"id":"card.14","slot":4,"flight":2085,"out":2085,"path":2106,"home":2136,"errorMm":0,"farM":1.1984598328866067,"pass":""}],"encounters":[],"again":[["card.22",0.9939692113286102],["card.10",1.0049240941497888],["card.3",1.011585374855665],["card.6",1.0132843843617874],["card.14",1.0098879586331369]]}

 ✓  unit  tests/B16148/full-fan.test.ts (2 tests) 9121ms
   ✓ controller: all five thrown right during the draw return free and lift again  4995ms
   ✓ tracked: all five thrown right during the draw return free and lift again  4085ms

 Test Files  1 passed (1)
      Tests  2 passed (2)
   Start at  10:07:46
   Duration  13.10s (transform 3.03s, setup 0ms, import 3.81s, tests 9.12s, environment 0ms)


real	0m15.318s
user	0m21.788s
sys	0m1.486s
```
