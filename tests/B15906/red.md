# B15906 · first start, J · observer clock error and captured mismatch

Observer d252d0eeba82799524d2291a12e05689e33e7ebb, parent a01a7544ec1e98ecc4b1fbf4b2881ed5a7f587ed. Unchanged product. Clean sparse checkout, lock identical to local dependency installation, stock hooks, external reference copy verified against HEAD. No browser, controller trajectory, old gate, drawing, playback or build.

```
VRPOKER_REFERENCE_COPY=/home/user/workspace/out/AH15486-approved timeout -k 2 58 node node_modules/vitest/vitest.mjs run --project unit tests/B15906/return-speech.test.ts --maxWorkers=1 --retry=0 --reporter=verbose
```

Estimate 30 s, cap 60 s inclusive. 6,183,944,192 → 6,183,923,712 bytes free. Wall 5.917 s, Vitest 3.74 s, exit 1, 0/6 passed. [Combined raw output](red.raw.log) SHA-256 ca15622e1850e51e64187bd6f86296f687a28e84dfc7f013e20cf0d5918d9eb2. [Observer](return-speech.test.ts) SHA-256 bcf2925454f735e12a25b95a9d83c2422c161a8161e0216f18cb4d2842432e90.

All six cases stopped at line 125. The observer incorrectly assumed the opening line B12.22 started immediately at 0. Stock config/showcase.json:659 gives “right away” 0.2 seconds, i.e. 12 ticks. The measured opening is 12–42 or 12–312 with the controlled 0.5 or 5 second duration. Further, the cause counter includes internal talk.calm events while the floor is free (src/talk/engine.ts:1740,1841); it is not a simple count of shop contacts. No assertion-level speech verdict is claimed. All rows logged before this assertion. No second start.

## Trace observations

Real table pickup/release, shop, gives, Game.player and talk join; supplied loose paid stock and hit rows, controlled table refusal/removal, no simulated purchase or trajectory. Standalone reserved rows supply the prior reservation decision. The simultaneous two-hand case instead has the shop decide the second hand is blocked. Each case steps ticks 0–600; these are synthetic seam clocks, not the B15541 or B15650 controllers.

- Miss 100 dispatched G3.m04, given 101, token already true, queued 101, G3.05 set off by 100 at 145 free or 312 blocked. First actual return 190 held through 213, flight 214, board 226, no new pending reply; H2.m03 dispatched instead alongside G3.m04. Later return 400→424→436, temper 1/2/3 and dodge true.
- Three misses: same first false speech, second warning H2.04, third dodge. Isolated reserved decision 100: bounce, no removal/hold/board; queued 101, spoken 145.
- Two hands 190: palm and bounce, one G3.m04 contact, held 190–213, board 226 and G3.05 at 235. Identical stamped scripted sibling before the miss: pending on first tell, speech at 145 and an additional act. These are observations, not passing test results.
