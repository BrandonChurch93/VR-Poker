# AA static PLAYER — one tracked-hand visit

One natural-time live visit at seed 2, no preset, on private loopback. The one trusted browser click was Sit. The helper then moved only the emulated Quest 3 head and hands. No controller input, game moves, state injection, clock overrides, second payment or Leave. Evidence of the browser's tracked-input path, not a real headset or a user study.

## Observed sequence

- At world tick 3619 the visitor had $200 and the pot held $30. At 3764 the left hand held stack.You.14. At 4006 both hands were empty, $190 remained and the pot held $40.
- At 5119 the visitor had five landed cards; at 5325 the right hand held fan.You. Five cards remained held at 5523 with playByJoints true; none in the fan at 5534. Event 44, game tick 5610, was the visitor's deliberate pre-draw fold **with a free check available**. The first observed folded state was tick 5611. The fold did not resolve the pot by itself.
- At 8400 the $160 pot held contributions of $10 each from Donnie and the visitor and $70 each from Vince and Sal. Vince showed an eight-high straight against Sal's jacks and sevens. Event 97, game tick 8464, pushed the pot to Vince. At 8465 the pot was empty and Donnie, visitor, Vince and Sal had $190/$190/$290/$130.
- Hand two requested the visitor's ante at 8979. The same seats then held $180/$190/$280/$120 plus $30 in the pot. No second ante was paid by the visitor. No deck or aggregate cash discrepancy at sampled frames.

## Scope and verification

The nine pairs of 640×720 JPEG eye images show seated, ante request, stack held, paid, dealt, fan held, folded, pot before push, and the second request. These are consecutive observations and still requests, not exact replay frames. The payout is recorded in the event and before/after snapshots, not a separate post-push photo. No movie was made.

The 8377 browser observations include two initial lost/lost samples and 8375 tracked/tracked. Both tracked at tick 1 with no subsequent sampled loss. The two hands each had 25 valid local-floor poses at all nine captures. Maximum measured wrist offset from the device command was below 0.000001 m. The observed tip gap changed from about 122.31 mm open to 2.07 mm closed on the picking and fanning hands; the recomputed clamped pinch agreed with seenPinch on both hands at every capture. There were 805 skipped world ticks and eight gaps in the event ordinal stream. No missing events were reconstructed. See result.json observer for 96 observed events, durable snapshots and timestamps.

Chromium 156.0.8078.159, Tesla T4 620.70.10, ANGLE OpenGL ES 3.2. First seated stereo check at 33.080 seconds before gestures: 150 calls, 131 programs, 3 built rough men, distinct nonblank eyes. First frame plus PNG 134.1 ms, separate one-pixel read 1.5 ms and encode probe 26.9 ms. No page/transport or recorded GL errors. Worker 183.616 s. Not a frame-rate benchmark.

## Receipt

- AA 07f220cea07dc2136fb13d8bb90f7c05d52e7718. One clean build:play. See out/work/B15371 at harness commit 158863eca5484fffc1f7eb0c066a6c4d73e050d5 for verified pins, build report, job.py and wait.py. The companion probe/device.js at 4941c0aeeb63c5a5c104626df9439c922212dec7 matched SHA-256 ed2ef785e79ca9104719ae0828cc4ee5a7ba2d03e9d59dc15c75c9879ee22c78. Both site and manifest digests matched on the worker.
- Submitted Dec 20 2026 20:39:07 MT. One T4, 2 CPU, 8 GiB, retries 0. App ap-AsS7vLeScIdyqSEGztlKs5, call fc-01MABAX1PC2V4G18KNJ1KGZTHB. Device, timing and gate log in run.log.
- Private Volume vr-poker-b15371, /B15371/checkpoint.json and /B15371/result.json (SHA-256 96ba8d105a0671a77135d594d6a3bba142a189e56a88afac332487ba079233e2). Same-call retrieval verified lengths and SHA-256 of all 21 files under 2 MiB each. Independently checked all 18 image digests against result.json and inspected stereo thumbnails.
