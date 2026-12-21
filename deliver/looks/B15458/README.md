# B15458 | Vince: a second stroke on intact hair

AE 0d151e14f4068a1ed7418c2f42554db691d41bd9 plus frozen tests 0cf76c025760d292eb4e42213f6aba08366bb1b4 is stock. Candidate 5a30cffe6981e67aa9f62b3e05d13a0e7225a49c changes only ShopHair and shop code. Both use test blob 45a6b7128277351780109a68f2971888621a8c1c.

History checked: B11140/52 crown aim, B14868 side repair, B15108 single clip and B15438/54 Sal do not cover this Vince alternate-stroke comparison. Two starts only, estimate 40 s, stop 80 s each. External reference copy verified 15/15, 14 keys; 6.9 GiB free. Same command on each clean tip:

```sh
timeout 80s node_modules/.bin/vitest run tests/B15458/vince.test.ts --maxWorkers=1 --reporter=verbose --no-color
```

- stock.log: exit 1, 3.58 s, four failed and one passed. Both directions and tiers gave cut, skin, skin and only one cut loop. The legacy/Sal guard passed.
- candidate.log: exit 0, 3.56 s, five passed. Rough and film at yaw ±1.4: continuous sweep stays latched; out and back on fresh hair gives 2→6 or 4→6; return to used side gives skin. One motor start, two cut loops, temper three takes bought.1. Centre-first, tonic reuse, night reset and legacy/Sal isolation pass.

Rest X equals the normalized surface projection plus middleOwn.x (−0.02 mm). Compare against ±23.5 mm, midway through the paired 17–30 mm blend. Head translation is Z only. Raw projected X without the offset can differ in classification within 0.02 mm of a threshold. Comparing vertex X with projected contacts, 9/951 rough and 27/3223 film differ, all within the blend; 0/872 and 0/2974 outside. This samples eligible vertices, not every blade orientation.

This checks accepted held inputs and public state, not seat reach, rendering, audible output, controller play or joined playback. Pair with B15459 before release. No retries; third start reserved for independent integration.
