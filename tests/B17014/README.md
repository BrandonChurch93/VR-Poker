# B17014 — two paid hands, motor interruption

Five controls pass on each build. No production edit. The question here is
motor ownership and sound commands, not sound playback, headset hardware,
or a cut through hair. The failed B17011 cut setup remains separate.

In night.later, seed 1987, the normal shop card presses deliver bought.1
(clippers at 827) and bought.2 (tonic at 1724). The scripted hands take
them right and left. Both wrists supply rebuilt joints during the lap
switch and interruption. The only shop presses are the two purchases.

- At 2030 the right switch produces one clip.on and one keyed clip.buzz
  play. At 2095 a right drop or right tracking loss releases bought.1
  and stops the same key exactly once, without a clip.off click. The left
  hand still opens tonic on that very tick.
- Deliberately switching off gives the click and one stop while retaining
  both holds. Losing the left hand instead leaves the right motor running
  with its 2030 start and no tonic use. Holding both and opening the tonic
  also leaves the motor alone.
- Loss lasts 12 ticks. The lost hand returns at 2107 closed, without a
  scripted hold request; the open gate remains set through 2134 and clears
  at 2135. No automatic re-grab, restart, additional purchase or stray cut
  through 2294. The test checks holds every tick after interruption and
  motor ownership, orders, serving and bought rows throughout the lap and
  200-tick interruption window.

## Reproduction

1. Setup from fec3d08d4b55ddc8fb1b095ec72073ad2c838ea3, 180s estimate,
   360s cap. Existing sparse checkout, 17 GiB free.
2. NO_COLOR=1 node_modules/.bin/vitest run tests/B17014/motor.test.ts
   (base.log; 65s estimate, 130s cap, 26.75s observed).
3. NO_COLOR=1 node_modules/.bin/vitest run --config tests/B17014/candidate.config.mjs
   (candidate.log; 60s estimate, 120s cap, 28.67s observed). The config
   reads only src/shop/hears.ts from local Git commit
   6a1096d58dc2d6919235ed905652f27f28518278, blob
   a64b36cd546c0993e7d669714ec0382580e572b3. The ordinary test requires
   no other commit and exercises the checked-out production code.

The five MOTOR lines compare byte-for-byte equal with cmp; each log's
filtered lines (rg '^MOTOR ' followed by sha256sum) hash to
ff5641240fd2c57b85ae66ca8c3379ffda2301d2f7767f4d84045f1d1ef6d8d5.
