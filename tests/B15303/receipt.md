# B15303 — immediate XR resume viewer validity

Base U e6b26b725ec65f1f303e1af50750f91687817a7a. RED 515237f23e1dce88986335c714fecc5dd384c85d (exit 1); GREEN c57b06a0d90bf624d414ab95cf8ed142e4fae9f1 (exit 0), tree c8b064212dba579e02a4ce21e92a4230f675ba3d. The same test blob 46766f1d69a7845f89306cd524d71285e71cd619 ran once on each commit. Preflight at least 12 GiB free, verified copy in out/work/b15278.

The interrupted tick previously omitted xrViewerGap in five cases. Keep the healthy head, last-head fallback, missing hands, empty presses and desktop marker unchanged. A pending serial marks the interrupted tick without being consumed: the ordinary sample marks it once, then clears on an unchanged healthy frame. These synthetic frame reads exercise the actual sessionInputs path, not a headset, full game, build or typecheck.

Historical command and output excerpts:

~~~sh
VRPOKER_REFERENCE_COPY="$PWD/out/work/b15278" NO_COLOR=1 TZ=America/Boise timeout 90s node_modules/.bin/vitest run --project unit tests/B15303/resumed-viewer.test.ts --no-cache --reporter=verbose
~~~

~~~text

 RUN  v4.1.12 /home/user/workspace/viewer

 ✓ |unit| tests/B15303/resumed-viewer.test.ts > immediate session break: healthy, no stereo 4ms
 × |unit| tests/B15303/resumed-viewer.test.ts > immediate session break: null viewer 5ms
   → expected undefined to be true // Object.is equality
 × |unit| tests/B15303/resumed-viewer.test.ts > immediate session break: missing head without browser metadata 1ms
   → expected undefined to be true // Object.is equality
 × |unit| tests/B15303/resumed-viewer.test.ts > immediate session break: repaired zero rotation 1ms
   → expected undefined to be true // Object.is equality
 × |unit| tests/B15303/resumed-viewer.test.ts > immediate session break: repaired nonunit rotation 1ms
   → expected undefined to be true // Object.is equality
 × |unit| tests/B15303/resumed-viewer.test.ts > immediate session break: valid viewer after a missed callback 1ms
   → expected undefined to be true // Object.is equality

 Test Files  1 failed (1)
      Tests  5 failed | 2 passed (7)
   Start at  20:02:49
   Duration  917ms (transform 565ms, setup 0ms, import 721ms, tests 16ms, environment 0ms)


 RUN  v4.1.12 /home/user/workspace/viewer

 ✓ |unit| tests/B15303/resumed-viewer.test.ts > immediate session break: healthy, no stereo 4ms
 ✓ |unit| tests/B15303/resumed-viewer.test.ts > immediate session break: null viewer 1ms
 ✓ |unit| tests/B15303/resumed-viewer.test.ts > immediate session break: missing head without browser metadata 1ms
 ✓ |unit| tests/B15303/resumed-viewer.test.ts > immediate session break: repaired zero rotation 1ms
 ✓ |unit| tests/B15303/resumed-viewer.test.ts > immediate session break: repaired nonunit rotation 1ms
 ✓ |unit| tests/B15303/resumed-viewer.test.ts > immediate session break: valid viewer after a missed callback 1ms
 ✓ |unit| tests/B15303/resumed-viewer.test.ts > immediate session break: desktop handover, no XR frame 1ms

 Test Files  1 passed (1)
      Tests  7 passed (7)
   Start at  20:02:59
   Duration  862ms (transform 537ms, setup 0ms, import 687ms, tests 10ms, environment 0ms)
~~~
