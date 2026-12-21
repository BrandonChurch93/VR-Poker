# B16808 · Externally interrupted seat departure

MEASURED with the live sound owner and player on FakeAudio. A line starts at 1.00 s; the context reports interrupted at 1.25 s. No visibility event, app-owned suspension or refused wake is involved. The player stands and immediately sits with no clock advance. The observations below are graph connections and automation, not native samples, browser incidence or hardware behavior.

Before, both the same-night and new-night returns left the old voice connected and scheduled to stop at 1.30 s. The new opening ramp started at gain 1, not 0. The prior convolver, curve and limiter retained paths to the destination: a risk of old wet or buffered sound, not evidence of a new decode.

The stand-up predicate now includes interrupted alongside suspended. The existing frozen-exit path stops and disconnects at 1.25 s, sets the master to 0 immediately, replaces the history nodes and opens from 0. A new night starts no voice. The same log restarts one source at offset 0.25 s. A running exit keeps the ordinary fade; a closed context is not rebuilt or resumed by stand-up.

## Three starts · 2026-12-21 UTC

1. 17:36:36–41 ENDED, estimate/limit 120/240 s. Base bceb46ab6108e6d2749722aef43e67c761866c65, tree 855c4d16af1c29fcf38db3e9f2f9cd28f32657ea. Existing sparse install, package inputs unchanged. Stock detached copy verification 15/15 hashes, 14/14 configured names. More than 16 GiB free at recorded checkpoints.
2. 17:37:05–11 ENDED, 45/90 s. Clean local 95890e9fbab77a60b0e58ebd28f81a9c50f2c49a, tree f137e0c1e455a5c87e799f48f8a77d1b0aac14ef. Vitest exit 1: both interruption tests red; running and closed controls passed.
3. 17:37:23–43 ENDED, 100/200 s. Clean local cb66eb923314dc0a9fc66b8d7d64a6560cc4f85c, tree 86a8168498ed7d2f5537942588c3a6724b182422. TypeScript exit 0; Vitest exit 0, 93/93 tests in eight files, including the unchanged regression. Room shader check belongs to the join.

```bash
node_modules/.bin/vitest run tests/B16808/interrupted.test.ts --reporter=verbose --no-color
node --max-old-space-size=4096 node_modules/typescript/bin/tsc --noEmit
node_modules/.bin/vitest run tests/B16808/interrupted.test.ts tests/B16432 tests/B16436 tests/B16784 tests/B16788 tests/livesound.{player,visibility,return}.test.ts --maxWorkers=2 --reporter=verbose --no-color
```

## SHA-256

Logs omit terminal escapes and trailing spaces and replace local root and remote URL.

```
30d681fd1f3a32a08a8a2240a6441d56c898d8a97e945f2de088f51856c8d5d3  setup.log
099ce9c54dd9bc3c8daaeb4cea4eaa81d9b85a0f6f691cdb604c8e04e8ab01b3  red.log
6a35f90ef210fe044a56c1277dc51176591e053a773001534b703a7e64cd7e42  green.log
a93141c36d3f43b7897d33b380667ae8fb1ea0fdc9a8f32db01bbdfc22a4e65c  interrupted.test.ts
68cf852ffa9b494fa7fa0d464683946bfbb2d1c2a0e49a25bdc9fbf22466cb7e  ../../src/sound/player.ts
```
