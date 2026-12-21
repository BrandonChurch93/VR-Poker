# B15641 — Sal's grey before tonic

AU e7c9f3947963f0a6cded297b02a1b16b975ea96f. The fixture draft dadbab614fe6f23adef5b5e6ba10ead713fc5de8 was corrected before any run. Both starts used tests/B15641/grey.test.ts blob 78f017a499084a083f191340bf24e3136aa887a3 with no change.

```
NO_COLOR=1 timeout 120s node_modules/.bin/vitest run tests/B15641/grey.test.ts --maxWorkers=1 --retry=0
```

- RED 2945a893d539d61bafb7fcc2bfd67f7ab213745d: 5 failed. First contact removed all grey. The other ear after withdrawal yielded skin instead of a second cut.
- GREEN 8e773cd52f9c4b3f5464be3c90cafee28a102633: 5 passed. The two first-side masks 2 and 4 combine to 6. Each revisit yields skin. No third start.

Settled purchased grips and supplied turned head poses exercise shop steps, events and sound hooks, not physical reach or playback. Separate same-night restore, legacy and fresh-night checks. For each tier compare all XYZ and RGB components to rest or the legacy full cut according to original painted points and rest X. No rendering or headset claim. Below are the run transcripts with working directory removed and whitespace normalized.

## Start 1

Raw SHA-256: 76b977e329eb84ca95dde20ee3eebb76531a83999865f62cbc59e4aa9f4647ee

```text
RUN  v4.1.12

stdout | tests/B15641/grey.test.ts > accepted contacts only, first ear sign -1
{
  sign: -1,
  first: {
    salBald: true,
    salSidesCut: true,
    salNewHairCut: false,
    donnieMulletCut: false,
    donnieMustacheWhole: true,
    vinceHairCut: false
  },
  both: {
    salBald: true,
    salSidesCut: true,
    salNewHairCut: false,
    donnieMulletCut: false,
    donnieMustacheWhole: true,
    vinceHairCut: false
  },
  events: [
    'use.clippers.sides.sal',
    'use.clippers.skin.sal',
    'use.clippers.skin.sal',
    'use.clippers.skin.sal'
  ],
  loop: [ 'play', 'stop' ],
  grown: {
    salBald: false,
    salSidesCut: false,
    salNewHairCut: false,
    donnieMulletCut: false,
    donnieMustacheWhole: true,
    vinceHairCut: false
  }
}

stdout | tests/B15641/grey.test.ts > accepted contacts only, first ear sign 1
{
  sign: 1,
  first: {
    salBald: true,
    salSidesCut: true,
    salNewHairCut: false,
    donnieMulletCut: false,
    donnieMustacheWhole: true,
    vinceHairCut: false
  },
  both: {
    salBald: true,
    salSidesCut: true,
    salNewHairCut: false,
    donnieMulletCut: false,
    donnieMustacheWhole: true,
    vinceHairCut: false
  },
  events: [
    'use.clippers.sides.sal',
    'use.clippers.skin.sal',
    'use.clippers.skin.sal',
    'use.clippers.skin.sal'
  ],
  loop: [ 'play', 'stop' ],
  grown: {
    salBald: false,
    salSidesCut: false,
    salNewHairCut: false,
    donnieMulletCut: false,
    donnieMustacheWhole: true,
    vinceHairCut: false
  }
}

stdout | tests/B15641/grey.test.ts > rough: both orders match original grey paint, tint and displacement
{
  tier: 'rough',
  points: 6525,
  results: [
    {
      sign: -1,
      side: -1,
      wrote: true,
      eligible: 326,
      moved: 649,
      wrong: 1938
    },
    {
      sign: -1,
      side: 1,
      wrote: false,
      eligible: 649,
      moved: 649,
      wrong: 0
    },
    {
      sign: 1,
      side: 1,
      wrote: true,
      eligible: 323,
      moved: 649,
      wrong: 1956
    },
    {
      sign: 1,
      side: -1,
      wrote: false,
      eligible: 649,
      moved: 649,
      wrong: 0
    }
  ]
}

stdout | tests/B15641/grey.test.ts > film: both orders match original grey paint, tint and displacement
{
  tier: 'film',
  points: 26221,
  results: [
    {
      sign: -1,
      side: -1,
      wrote: true,
      eligible: 4740,
      moved: 9344,
      wrong: 27622
    },
    {
      sign: -1,
      side: 1,
      wrote: false,
      eligible: 9344,
      moved: 9344,
      wrong: 0
    },
    {
      sign: 1,
      side: 1,
      wrote: true,
      eligible: 4604,
      moved: 9344,
      wrong: 28439
    },
    {
      sign: 1,
      side: -1,
      wrote: false,
      eligible: 9344,
      moved: 9344,
      wrong: 0
    }
  ]
}

 ❯ |unit| tests/B15641/grey.test.ts (5 tests | 5 failed) 1389ms
   × accepted contacts only, first ear sign -1 78ms
   × accepted contacts only, first ear sign 1 40ms
   × partial cut survives same-night restore only; legacy true covers both 13ms
   × rough: both orders match original grey paint, tint and displacement 359ms
   × film: both orders match original grey paint, tint and displacement 899ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 5 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  |unit| tests/B15641/grey.test.ts > accepted contacts only, first ear sign -1
 FAIL  |unit| tests/B15641/grey.test.ts > accepted contacts only, first ear sign 1
AssertionError: expected [ 'use.clippers.sides.sal', …(3) ] to deeply equal [ 'use.clippers.sides.sal', …(3) ]

- Expected
+ Received

  [
    "use.clippers.sides.sal",
    "use.clippers.skin.sal",
-   "use.clippers.sides.sal",
+   "use.clippers.skin.sal",
    "use.clippers.skin.sal",
  ]

 ❯ tests/B15641/grey.test.ts:82:25
     80|     const grown = w.shop.hair;
     81|     console.log({ sign, first, both, events, loop, grown });
     82|     expect.soft(events).toEqual([cut,skin,cut,skin]);
       |                         ^
     83|     expect.soft(loop).toEqual(["play","stop","play","stop"]);
     84|     expect.soft(audio("clip.buzz")).toEqual(["play"]);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/13]⎯

 FAIL  |unit| tests/B15641/grey.test.ts > accepted contacts only, first ear sign -1
 FAIL  |unit| tests/B15641/grey.test.ts > accepted contacts only, first ear sign 1
AssertionError: expected [ 'play', 'stop' ] to deeply equal [ 'play', 'stop', 'play', 'stop' ]

- Expected
+ Received

  [
    "play",
    "stop",
-   "play",
-   "stop",
  ]

 ❯ tests/B15641/grey.test.ts:83:23
     81|     console.log({ sign, first, both, events, loop, grown });
     82|     expect.soft(events).toEqual([cut,skin,cut,skin]);
     83|     expect.soft(loop).toEqual(["play","stop","play","stop"]);
       |                       ^
     84|     expect.soft(audio("clip.buzz")).toEqual(["play"]);
     85|     expect.soft(first).toStrictEqual({ ...whole, salSidesCut: true, sa…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/13]⎯

 FAIL  |unit| tests/B15641/grey.test.ts > accepted contacts only, first ear sign -1
AssertionError: expected { salBald: true, …(5) } to strictly equal { salBald: true, …(6) }

- Expected
+ Received

@@ -2,8 +2,7 @@
    "donnieMulletCut": false,
    "donnieMustacheWhole": true,
    "salBald": true,
    "salNewHairCut": false,
    "salSidesCut": true,
-   "salSidesMask": 2,
    "vinceHairCut": false,
  }

 ❯ tests/B15641/grey.test.ts:85:24
     83|     expect.soft(loop).toEqual(["play","stop","play","stop"]);
     84|     expect.soft(audio("clip.buzz")).toEqual(["play"]);
     85|     expect.soft(first).toStrictEqual({ ...whole, salSidesCut: true, sa…
       |                        ^
     86|     expect.soft(both).toStrictEqual({ ...whole, salSidesCut: true, sal…
     87|     expect(heard().at(-1)).toBe("use.tonic.grow.sal");

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/13]⎯

 FAIL  |unit| tests/B15641/grey.test.ts > accepted contacts only, first ear sign -1
 FAIL  |unit| tests/B15641/grey.test.ts > accepted contacts only, first ear sign 1
AssertionError: expected { salBald: true, …(5) } to strictly equal { salBald: true, …(6) }

- Expected
+ Received

@@ -2,8 +2,7 @@
    "donnieMulletCut": false,
    "donnieMustacheWhole": true,
    "salBald": true,
    "salNewHairCut": false,
    "salSidesCut": true,
-   "salSidesMask": 6,
    "vinceHairCut": false,
  }

 ❯ tests/B15641/grey.test.ts:86:23
     84|     expect.soft(audio("clip.buzz")).toEqual(["play"]);
     85|     expect.soft(first).toStrictEqual({ ...whole, salSidesCut: true, sa…
     86|     expect.soft(both).toStrictEqual({ ...whole, salSidesCut: true, sal…
       |                       ^
     87|     expect(heard().at(-1)).toBe("use.tonic.grow.sal");
     88|     expect(grown).toStrictEqual({ ...whole, salBald: false });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/13]⎯

 FAIL  |unit| tests/B15641/grey.test.ts > accepted contacts only, first ear sign 1
AssertionError: expected { salBald: true, …(5) } to strictly equal { salBald: true, …(6) }

- Expected
+ Received

@@ -2,8 +2,7 @@
    "donnieMulletCut": false,
    "donnieMustacheWhole": true,
    "salBald": true,
    "salNewHairCut": false,
    "salSidesCut": true,
-   "salSidesMask": 4,
    "vinceHairCut": false,
  }

 ❯ tests/B15641/grey.test.ts:85:24
     83|     expect.soft(loop).toEqual(["play","stop","play","stop"]);
     84|     expect.soft(audio("clip.buzz")).toEqual(["play"]);
     85|     expect.soft(first).toStrictEqual({ ...whole, salSidesCut: true, sa…
       |                        ^
     86|     expect.soft(both).toStrictEqual({ ...whole, salSidesCut: true, sal…
     87|     expect(heard().at(-1)).toBe("use.tonic.grow.sal");

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/13]⎯

 FAIL  |unit| tests/B15641/grey.test.ts > partial cut survives same-night restore only; legacy true covers both
AssertionError: expected { salBald: true, …(5) } to strictly equal { salBald: true, …(6) }

- Expected
+ Received

  {
    "donnieMulletCut": false,
    "donnieMustacheWhole": true,
    "salBald": true,
    "salNewHairCut": false,
-   "salSidesCut": true,
-   "salSidesMask": 2,
+   "salSidesCut": false,
    "vinceHairCut": false,
  }

 ❯ tests/B15641/grey.test.ts:105:28
    103|     return w.shop.hair;
    104|   };
    105|   expect.soft(read(saved)).toStrictEqual({ ...whole, salSidesCut: true…
       |                            ^
    106|   expect(read(before)).toStrictEqual(whole);
    107|   for (const bad of [0,1,3,5,7,2.5,"2",null]) {

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/13]⎯

 FAIL  |unit| tests/B15641/grey.test.ts > partial cut survives same-night restore only; legacy true covers both
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/B15641/grey.test.ts:111:41
    109|   }
    110|   const legacy = { ...before, hair: { ...before.hair, salSidesCut: tru…
    111|   expect.soft(read(legacy).salSidesCut).toBe(true);
       |                                         ^
    112|   const direct = () => fresh.useItem({ item: "clippers", kind: "cut", …
    113|   expect.soft(direct()).toBe(skin);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/13]⎯

 FAIL  |unit| tests/B15641/grey.test.ts > partial cut survives same-night restore only; legacy true covers both
AssertionError: expected 'use.clippers.sides.sal' to be 'use.clippers.skin.sal' // Object.is equality

Expected: "use.clippers.skin.sal"
Received: "use.clippers.sides.sal"

 ❯ tests/B15641/grey.test.ts:113:25
    111|   expect.soft(read(legacy).salSidesCut).toBe(true);
    112|   const direct = () => fresh.useItem({ item: "clippers", kind: "cut", …
    113|   expect.soft(direct()).toBe(skin);
       |                         ^
    114|   read(before);
    115|   expect(direct()).toBe(cut);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/13]⎯

 FAIL  |unit| tests/B15641/grey.test.ts > rough: both orders match original grey paint, tint and displacement
 FAIL  |unit| tests/B15641/grey.test.ts > film: both orders match original grey paint, tint and displacement
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/B15641/grey.test.ts:170:97
    168|     }
    169|     console.log({ tier, points: pos.count, results });
    170|     expect(results.every(r => r.wrote && r.eligible > 0 && r.eligible …
       |                                                                                                 ^
    171|   }, 30000);
    172| }

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[9/13]⎯


 Test Files  1 failed (1)
      Tests  5 failed (5)
   Start at  05:32:47
   Duration  4.89s (transform 2.64s, setup 0ms, import 3.34s, tests 1.39s, environment 0ms)
```

## Start 2

Raw SHA-256: 0d07c0b77fe21dc9e8bb726b1ec2a1474277717906664d6763f660eec92bbe1b

```text
RUN  v4.1.12

stdout | tests/B15641/grey.test.ts > accepted contacts only, first ear sign -1
{
  sign: -1,
  first: {
    salBald: true,
    salSidesCut: true,
    salNewHairCut: false,
    donnieMulletCut: false,
    donnieMustacheWhole: true,
    vinceHairCut: false,
    salSidesMask: 2
  },
  both: {
    salBald: true,
    salSidesCut: true,
    salNewHairCut: false,
    donnieMulletCut: false,
    donnieMustacheWhole: true,
    vinceHairCut: false,
    salSidesMask: 6
  },
  events: [
    'use.clippers.sides.sal',
    'use.clippers.skin.sal',
    'use.clippers.sides.sal',
    'use.clippers.skin.sal'
  ],
  loop: [ 'play', 'stop', 'play', 'stop' ],
  grown: {
    salBald: false,
    salSidesCut: false,
    salNewHairCut: false,
    donnieMulletCut: false,
    donnieMustacheWhole: true,
    vinceHairCut: false
  }
}

stdout | tests/B15641/grey.test.ts > accepted contacts only, first ear sign 1
{
  sign: 1,
  first: {
    salBald: true,
    salSidesCut: true,
    salNewHairCut: false,
    donnieMulletCut: false,
    donnieMustacheWhole: true,
    vinceHairCut: false,
    salSidesMask: 4
  },
  both: {
    salBald: true,
    salSidesCut: true,
    salNewHairCut: false,
    donnieMulletCut: false,
    donnieMustacheWhole: true,
    vinceHairCut: false,
    salSidesMask: 6
  },
  events: [
    'use.clippers.sides.sal',
    'use.clippers.skin.sal',
    'use.clippers.sides.sal',
    'use.clippers.skin.sal'
  ],
  loop: [ 'play', 'stop', 'play', 'stop' ],
  grown: {
    salBald: false,
    salSidesCut: false,
    salNewHairCut: false,
    donnieMulletCut: false,
    donnieMustacheWhole: true,
    vinceHairCut: false
  }
}

stdout | tests/B15641/grey.test.ts > rough: both orders match original grey paint, tint and displacement
{
  tier: 'rough',
  points: 6525,
  results: [
    {
      sign: -1,
      side: -1,
      wrote: true,
      eligible: 326,
      moved: 326,
      wrong: 0
    },
    {
      sign: -1,
      side: 1,
      wrote: true,
      eligible: 649,
      moved: 649,
      wrong: 0
    },
    {
      sign: 1,
      side: 1,
      wrote: true,
      eligible: 323,
      moved: 323,
      wrong: 0
    },
    {
      sign: 1,
      side: -1,
      wrote: true,
      eligible: 649,
      moved: 649,
      wrong: 0
    }
  ]
}

stdout | tests/B15641/grey.test.ts > film: both orders match original grey paint, tint and displacement
{
  tier: 'film',
  points: 26221,
  results: [
    {
      sign: -1,
      side: -1,
      wrote: true,
      eligible: 4740,
      moved: 4740,
      wrong: 0
    },
    {
      sign: -1,
      side: 1,
      wrote: true,
      eligible: 9344,
      moved: 9344,
      wrong: 0
    },
    {
      sign: 1,
      side: 1,
      wrote: true,
      eligible: 4604,
      moved: 4604,
      wrong: 0
    },
    {
      sign: 1,
      side: -1,
      wrote: true,
      eligible: 9344,
      moved: 9344,
      wrong: 0
    }
  ]
}

 ✓ |unit| tests/B15641/grey.test.ts (5 tests) 1409ms
   ✓ rough: both orders match original grey paint, tint and displacement  332ms
   ✓ film: both orders match original grey paint, tint and displacement  961ms

 Test Files  1 passed (1)
      Tests  5 passed (5)
   Start at  05:33:14
   Duration  4.90s (transform 2.57s, setup 0ms, import 3.25s, tests 1.41s, environment 0ms)
```
