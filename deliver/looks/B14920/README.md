# B14920 · Controller pour at Vince

Exact B14900 07fddeca7cceacc0bdf84c825ecbef0f880dc967 plus tests only: clean 70408837c0f765004b1918636327594722785879 tree 32a8e4b5bc3c5f897db91eadbe125d32efd71601. Verified archived reference copy (15 hashes, 14 keys); 14 GiB free before jobs. No production change. Two emulated controllers through headsetSource, no joint frames, hardware or rendered proof. No game-state injection. This proves a pending turn survives, not that the following turn completes.

## First and only run

- Strict targeted TS exit 0 (no output). Unit exit 0, 3/3 in 22.39 s. Full first.log except checkout root replaced with <checkout>. Flow tuple: tick, deliveryMan, deliveryL, wetOn, fill, rim, up axis. No retries or earlier controller attempts here.
- Relaxed right controller taps Buy it again → glass → buy, $10 spent at 367 ($200 → $190), left controller antes ($180). Left fist at Vince produces temper 2. From the live turn through the end of each case, every tick retains You/turn, step 11, pot $40, balance $180.
- Both directions hold the vessel center 250 mm out horizontally toward the left shoulder and 90 mm above the sampled head center. Over 16 ticks rotate 120° around world up crossed with the chosen horizontal direction, compensating for the measured wrist offset. Peak input wrist speed 2.134 m/s rounded up, shoulder-to-wrist .555 m, lean .393 m rounded up (limits 2.2/.56/.45). Shoulder here is shoulderOf plus head translation, not rendered IK.
- Directed: 16 × .005 L to Vince at 2443–2458. One hands.drink.vince and one liquid.poured cue at 2443. Continuous grip: one linked step-three answer, bought.1 taken at 2649 and kept away. Release at 2522, retake at 2542: dodge at 2649 instead, no take, still held. Stock glass.You stays on table. Reverse control: 16 floor outflows, no recipient, drink, cue or take.

```
./node_modules/.bin/tsc --ignoreConfig --noEmit --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --strict --skipLibCheck --resolveJsonModule --isolatedModules --types node,vite/client tests/controller-directed-b14920/*.ts
NO_COLOR=1 timeout 120 ./node_modules/.bin/vitest run --project unit --maxWorkers=1 --reporter=verbose tests/controller-directed-b14920
```

## Historical geometry, read only

No B14881 execution or edits. Extract from [B14894 trials.json](https://github.com/BrandonChurch93/VR-Poker/blob/a155fc3d0a7e899588ebb804e993a2dda70c9a33/deliver/looks/B14894/trials.json), SHA-256 ab1ace6777a5842e2e5c1f9094a139c8874b34c1ee0ac04905fbe6ed6c99f2d4, paid.trials. Those historical geometric observations report zero contacts over 108 flow ticks (10+11+11+11+22+22+21), not measured delivery flags from today's engine. The old wrist targeted a point near Vince and rotated about a grip-derived axis; it did not aim the lip at him.

In historical.json the only added field is firstOutwardProjectionM. For each first sample, dot horizontal (rim − reference center) with normalized horizontal up axis. The historical extract lacks simultaneous head poses, so use the independently measured Vince center x,z = (−.800556615340769, .03158859610300607) in tests/held-delivery-b14894/overhead.test.ts, not a fabricated live target. All seven projections are positive (minimum 0.2486 m): horizontal distance increases along the jet. This sign also holds for any center displaced less than that minimum horizontally. This check explains first-sample direction, not a new reconstruction of every historical pose. Full tick counts above come from the archive.
