# B15332 — Far guide returns

Direct table regression only. No J throws (prior J1–3 spent), headset session, mouse game, render, physical retrieval or timing proof. B15043's far house location supplies the rear coordinates; ranking and stack at that spot are fixtures, not observed drops. No earlier suite run. Two of three starts used; keep the third for independent integration.

Base X lead/join-b15322 39a6153eb82cbdbd89e0dfbcfd0e8b23f7c702eb tree b43211cc19dd5d9dfa30b6544a0f7c2d03e57933. Test f5b26b6b850eddfb32f1c97f346413845d6d6bf9, eyes.test.ts blob be6247d266aaddd23b1f1ac2a351aab12fd0aa70 on both launches. Product 6809e6457af972fbe693fc01ab3eb0ff3a90ce90 tree 79761a99e1d10781c0c5edd0e6a4c14b76e9b38c, frozen and pushed before start 2.

kit/13-SHOP.md:116 requires the unreachable item back when its place is next out of view. src/core/CONTRACT.md:35–41 defines live eye evidence; src/capture/api.ts:299–309 supplies it. Two copies of the same tick's head are not two pictures. Keep the source hidden too. In queries.ts farGuide, explicit modern frames now use the existing hidden-cash.ts sphere test with the corresponding guide's half-diagonal. Handover and viewer gaps veto the guide return. Absent modern fields retain legacy sight. Cash uses the same stack radius and guards as before; no timing, reach, ownership, grip or layout change.

| Start | UTC Dec 21 | Vitest 4.1.12 unit | Result |
|---|---|---|---|
| 1 | 03:22:19 | 61 ms tests, 2.47 s total | exit 1, 32 failed / 38 passed |
| 2 | 03:22:36 | 40 ms tests, 2.35 s total | exit 0, 70 passed |

Each guide failed 16 checks on X: four previous single-eye sightings (either endpoint × either eye), two previous desktop sightings, seven missing/invalid/transition samples plus the viewer-gap veto with otherwise complete planes, and two missed returns with both endpoints fully clear but in front. Current-eye sightings, holds, occupied home, duplicate ID, legacy and all 20 same-input restoreUnseen stack controls passed before and after. Controls cover placement, object identity, cardinality and landing event, not spending or the whole cash pipeline.

16 GiB reported free before each invocation. Independent out/work/B15332 reference copy verified against all 15 hashes. First preflight tsc lacked three sparse JSON dependencies (Sal, Vince and audio); included the X files, no source change. Focused strict tsc then exited 0 on both revisions.

```sh
node_modules/.bin/tsc --ignoreConfig --noEmit --strict --skipLibCheck --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --types node,vite/client --resolveJsonModule --isolatedModules src/core/facts.d.ts src/scenes/sal/puppet/system.ts tests/B15332/eyes.test.ts
VRPOKER_REFERENCE_COPY=$PWD/out/work/B15332 NO_COLOR=1 node_modules/.bin/vitest run --project unit tests/B15332/eyes.test.ts --maxWorkers=1 --no-color
```

## Retained terminal excerpts

Red stdout and stderr were truncated in transit. Excerpts below are from the original output, not a regenerated log. No additional starts.

```text
 ❯ |unit| tests/B15332/eyes.test.ts (70 tests | 32 failed) 61ms
   × house_card waits for previous left seeing home 12ms
   ✓ house_card waits for current left seeing home 2ms
   × house_card waits for previous right seeing home 2ms
   ✓ house_card waits for current right seeing home 1ms
   × house_card desktop waits for submitted home 1ms
   × house_card waits for previous left seeing floor 1ms
   ✓ house_card waits for current left seeing floor 1ms
   × house_card waits for previous right seeing floor 1ms
   ✓ house_card waits for current right seeing floor 1ms
   × house_card desktop waits for submitted floor 1ms
   × house_card xr: both spheres in front but entirely outside both frames 1ms
   × house_card desktop: both spheres in front but entirely outside both frames 1ms
   × house_card waits on xr-null 1ms
   × house_card waits on desktop-null 1ms
   × house_card waits on plane 1ms
   × house_card waits on stale 1ms
   × house_card waits on desktop-angle 1ms
   × house_card waits on handover 1ms
   × house_card waits on gap 1ms
   ✓ house_card legacy missing projection keeps depth rule 1ms
   ✓ house_card preserves held veto 0ms
   ✓ house_card preserves input veto 0ms
   ✓ house_card preserves support veto 1ms
   ✓ house_card preserves duplicate veto 1ms
   × house_card preserves viewer-gap veto 1ms
```

```text
AssertionError: expected [ 'house_card' ] to deeply equal []

- Expected
+ Received

- []
+ [
+   "house_card",
+ ]

 ❯ Object.check tests/B15332/eyes.test.ts:55:22
```

```text
 Test Files  1 failed (1)
      Tests  32 failed | 38 passed (70)
   Start at  03:22:19
   Duration  2.47s (transform 1.69s, setup 0ms, import 2.16s, tests 61ms, environment 0ms)
```

```text
 ✓ |unit| tests/B15332/eyes.test.ts (70 tests) 40ms

 Test Files  1 passed (1)
      Tests  70 passed (70)
   Start at  03:22:36
   Duration  2.35s (transform 1.69s, setup 0ms, import 2.16s, tests 40ms, environment 0ms)
```

## Control boundaries

The same inputs for each kind cover current and preceding XR left/right seeing source or destination, previous desktop seeing each, valid side gaze, explicit null XR and desktop, invalid last right-eye plane [0,0,0,-10], stale tick, previous desktop NaN vertical FOV, handover at zero, viewer gap with null stereo and the legacy depth test. Only guides additionally exercise a gap despite valid planes, the two holds, blocked home and duplicate. No isolated malformed head, missing previous property on an otherwise present frame, invalid current plane or positive hardware claim. The actual position equals the asserted target in the unblocked positive cases; the blocked case places a stack intersecting the guide at felt height, not on a raised bridge.

Read-only counterexample, not run: the ranking home's near-z edge is .1085. A stack at [0,.743,.071] yaw 0 ends at .1025, 6 mm clear. Another at [0,.749,.101] yaw 90° has its centre supported by the first and reaches .168 over home. Its underside .746 clears the nominal guide top .7408. Both pass the nominal overlap veto, but layAt starts at the placement sentinel and reads the top .752 under the guide centre, so y becomes .7524 rather than .7404. See layout.ts:382–384, queries.ts:1544–1550 and things.ts:706–719,737,983–1022,1669–1682. Neither canonical home reaches the rail. This does not establish a live occurrence.
