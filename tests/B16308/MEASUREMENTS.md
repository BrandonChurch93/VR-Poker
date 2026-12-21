# B16308 · Captured output excerpts

JSON stdout lines, assertions and timing summary. Terminal colors omitted. The red command retained lines matching the measurement and failure filter, not a full stack trace.

## Baseline db8410f

```text
{"anchor":0,"flight":{"thing":"bought.1","since":940,"until":1120,"from":{"p":[0.18,0.76,0.15],"q":[0,0.7071067811865474,0,0.7071067811865476]}},"rows":[{"tick":940,"action":"play","id":"rocket.launch","kind":"sound","at":[0.18,0.76,0.15],"source":"bottle_rocket","gain":1,"take":0,"rate":1,"loop":false,"key":null,"offsetTicks":0,"fadeTicks":0},{"tick":940,"action":"play","id":"rocket.skitter","kind":"sound","at":[0.18,0.76,0.15],"source":"bottle_rocket","gain":1,"take":0,"rate":1,"loop":false,"key":null,"offsetTicks":0,"fadeTicks":0}]}
{"t":1,"drawn":[0.18023947698713494,0.76,0.14944154159338147],"live":[[0.18,0.76,0.15],[0.18,0.76,0.15]]}
{"t":24,"drawn":[0.31793874458972904,0.76,-0.17167204221226542],"live":[[0.18,0.76,0.15],[0.18,0.76,0.15]]}
{"t":107,"drawn":[0.642953753590986,1.6680404185380424,-0.929604427388235],"live":[[0.18,0.76,0.15],[0.18,0.76,0.15]]}
{"t":179,"drawn":[0.9248944842908717,0.06461310496205819,-1.5870879422396789],"live":[[0.18,0.76,0.15],[0.18,0.76,0.15]]}
{"t":180,"drawn":[0.9288103277728146,0.020000000000000018,-1.5962196577237269],"live":[[0.18,0.76,0.15],[0.18,0.76,0.15]]}
{"moving":"a4770d0ecb2ed6a648dc1eb5e78dd1b8e7733c3b821598574f58ec488d52c782","still":"a4770d0ecb2ed6a648dc1eb5e78dd1b8e7733c3b821598574f58ec488d52c782","errors":[2.0390193721492693,2.0390193721492693,2.0390193721492693,2.0390193721492693]}
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯
 FAIL   unit  tests/B16308/flight.test.ts > follows both one-shots from first visible flight to landing, also on a late first read
AssertionError: expected [] to have a length of 1 but got +0
 FAIL   unit  tests/B16308/flight.test.ts > renders moving shipped PCM, preserving the onset, pre-roll, skip and spent endpoint
AssertionError: expected [ 2.0390193721492693, …(3) ] to deeply equal [ +0, +0, +0, +0 ]
 FAIL   unit  tests/B16308/flight.test.ts > renders moving shipped PCM, preserving the onset, pre-roll, skip and spent endpoint
AssertionError: expected 'a4770d0ecb2ed6a648dc1eb5e78dd1b8e7733…' not to be 'a4770d0ecb2ed6a648dc1eb5e78dd1b8e7733…' // Object.is equality
 FAIL   unit  tests/B16308/flight.test.ts > never retargets a replacement or borrows a later flight after an absent edge
AssertionError: expected [ 0.18, 0.76, 0.15 ] to deeply equal [ 0.26645119235571557, 0.76, …(1) ]
 FAIL   unit  tests/B16308/flight.test.ts > never retargets a replacement or borrows a later flight after an absent edge
 FAIL   unit  tests/B16308/flight.test.ts > never retargets a replacement or borrows a later flight after an absent edge
AssertionError: expected [ 0.18, 0.76, 0.15 ] to deeply equal [ 0.26645119235571557, 0.76, …(1) ]
 Test Files  1 failed (1)
      Tests  3 failed (3)
   Duration  19.56s (transform 4.66s, setup 0ms, import 5.60s, tests 13.66s, environment 0ms)
Mon Dec 21 11:35:29 UTC 2026
```

## Candidate 8d32f39

```text
{"anchor":0,"flight":{"thing":"bought.1","since":940,"until":1120,"from":{"p":[0.18,0.76,0.15],"q":[0,0.7071067811865474,0,0.7071067811865476]}},"rows":[{"tick":940,"action":"play","id":"rocket.launch","kind":"sound","at":[0.18,0.76,0.15],"source":"bottle_rocket","gain":1,"take":0,"rate":1,"loop":false,"key":null,"offsetTicks":0,"fadeTicks":0},{"tick":940,"action":"play","id":"rocket.skitter","kind":"sound","at":[0.18,0.76,0.15],"source":"bottle_rocket","gain":1,"take":0,"rate":1,"loop":false,"key":null,"offsetTicks":0,"fadeTicks":0}]}
{"t":1,"drawn":[0.18023947698713494,0.76,0.14944154159338147],"live":[[0.18023947698713494,0.76,0.14944154159338147],[0.18023947698713494,0.76,0.14944154159338147]]}
{"t":24,"drawn":[0.31793874458972904,0.76,-0.17167204221226542],"live":[[0.31793874458972904,0.76,-0.17167204221226542],[0.31793874458972904,0.76,-0.17167204221226542]]}
{"t":107,"drawn":[0.642953753590986,1.6680404185380424,-0.929604427388235],"live":[[0.642953753590986,1.6680404185380424,-0.929604427388235],[0.642953753590986,1.6680404185380424,-0.929604427388235]]}
{"t":179,"drawn":[0.9248944842908717,0.06461310496205819,-1.5870879422396789],"live":[[0.9248944842908717,0.06461310496205819,-1.5870879422396789],[0.9248944842908717,0.06461310496205819,-1.5870879422396789]]}
{"t":180,"drawn":[0.9288103277728146,0.020000000000000018,-1.5962196577237269],"live":[[0.9288103277728146,0.020000000000000018,-1.5962196577237269],[0.9288103277728146,0.020000000000000018,-1.5962196577237269]]}
{"errors":[0,0],"skipped":[["rocket.launch","came too late"],["rocket.skitter","came too late"]]}
{"moving":"5c37649238405da70f83f987b6243620790b294ba856f9f338af899d60ab6ef9","still":"a4770d0ecb2ed6a648dc1eb5e78dd1b8e7733c3b821598574f58ec488d52c782","errors":[0,0,0,0]}
 Test Files  4 passed (4)
      Tests  12 passed | 41 skipped (53)
   Start at  11:36:35
   Duration  19.43s (transform 11.82s, setup 0ms, import 17.01s, tests 13.40s, environment 0ms)
vitest=0
Mon Dec 21 11:36:55 UTC 2026
15-pins-ok
/dev/root      26412470272 8495476736 17632325632  33% /
> vr-poker@0.0.0 typecheck
> tsc --noEmit
tsc=0
Mon Dec 21 11:37:12 UTC 2026
```
