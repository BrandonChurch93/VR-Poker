# B16812 · Natural speech expiry during a seated interruption

MEASURED with stepNight, the production sound system and player, synthetic speech buffers and a controlled FakeAudio clock. This checks scheduling and connectivity, not heard output or native interruption frequency. No seat change, visibility ownership or rejected resume.

The step at tick 100 starts a 90-tick line. At tick 115 the audio clock freezes at 1.25 s while game steps continue. The line has no natural stop row. It must remain connected through completed step 189 and retire after completed step 190 (draw tick 191). Before the change, the old voice remained routed through recovery and both effects gains stayed at 0.3162. With a same-key replacement at 190 the old voice instead got a stop at 1.30.

The interrupted branch now checks the previous keyed voice before reading new rows on the same log. It only retires a line that has already advanced, is not held, has no pending or matching unread cut, and has exhausted its decoded duration at the logged offset and rate. It neither advances the cursor nor owns a wake. The expired voice stops and disconnects at 1.25. Without a replacement, dry and wet duck release both target 1 at 1.33. A same-key replacement starts once from sample zero and keeps the duck. Running, suspended, held, one-step-early recovery and explicit fade controls pass.

## Three starts · 2026-12-21 UTC

1. 17:42:29–41 ENDED, estimate/limit 90/180 s. Base a94b78ca5f2338219cdf5aaf88adc2f910fc6c39 tree 6a9d0645c21ef875002883d2153ab12fbd486879. Sparse checkout and existing install, detached copy 15/15 hashes and 14/14 configured names. Over 16 GiB free at recorded checkpoints.
2. 17:42:58–17:43:05 ENDED, 45/90 s. Clean local 446593f14d8df97d9bf2cc9c03a7cddefedeb1bc tree 3c174a907ab8eee9786983c1d2020b2c53a7e612. Exit 1: natural expiry and simultaneous replacement failed; four controls passed.
3. 17:43:23–44 ENDED, 100/200 s. Clean local dc5e125c27727cb52cf0d4917c8aebeeaaa87b8e tree 060895a16d4b766518e607570f110d847ce3c439. Added one explicit-cut control. Strict TypeScript exit 0, Vitest exit 0, 109/109 across 11 files.

```bash
node_modules/.bin/vitest run tests/B16812/expiry.test.ts --reporter=verbose --no-color
node --max-old-space-size=4096 node_modules/typescript/bin/tsc --noEmit
node_modules/.bin/vitest run tests/B16812/expiry.test.ts tests/B16808 tests/B16432 tests/B16436 tests/B16784 tests/B16788 tests/livesound.{player,visibility,return}.test.ts tests/talk.{heldolder,wordend-player}.test.ts --maxWorkers=2 --reporter=verbose --no-color
```

## SHA-256

Logs replace local root and remote URL and omit terminal colors and trailing spaces.

```
580b36a3df2dd537c6a03ffaef8ee31fc2e58b5ca324bdf5958b26c0eb8f43db  setup.log
c9490e17e0b264cbfd486d609fc3c0155e843c11bf27b23a05cf96868cee8e55  red.log
00783436707f29b636bcbe197f4c2c8b476819ca18eff4b7664324709fd23909  green.log
1663db097a2dfa667cea898536cc681b0de0dc0f41c12c07f661cbf9de84a333  expiry.test.ts
55b88bd59647289cb08940aa43f057098d6da00438c8fadaf2eec5fdf62c92b9  ../../src/sound/player.ts
```
