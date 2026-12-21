# B15831 · Warm cassette Play during the radio gap

First start, RED at 7efaebf1373340255014d140fe6ee6024e8f548a. The scheduled overlap is 17/60 s on both tape sources. This is a Node scheduling observation, not heard audio, a headset measurement or a claim of continuous static.

## Scope and reproduction

The case is different from the grouped and fractional next-song transitions in tests/radio-transition, a replayed gap on return (tests/livesound.return.test.ts), or radio music stop/restart in tests/sound.tapekeys.test.ts. Here a Play action lands one tick after the static stop row, while the source still has positive scheduled gain.

Sparse worktree with game source, config and data; no Vite page configuration present (its reference setup is outside this proof). No browser, page facts or build plugins used. The normal unit timeout is retained; no suite setup files were needed. Node 20.20.2, npm ci --ignore-scripts --no-audit --no-fund, Vitest 4.1.12. More than 5 GiB free before install and test. One invocation:

    node_modules/.bin/vitest run tests/B15831/static-tape.test.ts --testTimeout=30000 --maxWorkers=1 --no-color

Seed 1987, live engine stepping and drawing once per tick. Stock room, shop engine useItem Play and syncWorld, live sound system and player. No physical hand, purchase or serving simulation. FakeAudio clock and decoder descriptors use shipped manifest piece lengths, loop points and level metadata for the selected IDs; no audio samples are evaluated. The test preloads the cassette through the loader before the press. No manually inserted sound rows or edits to the queue, gain or play times.

## Evidence

The selected console values are transcribed in first.log. The preconditions including actual fade row, warmed buffers, Play rows, gain curves and active tape sources passed. Only the final zero-overlap assertion failed. Stops for both tape sources are null at observation, not a claim that they never stop.

Addendum 012 §3.3 calls for no radio static during Donnie's tape. src/sound/system.ts:180–193 starts the 18-tick fall, src/sound/log.ts:48–50 retires the key, and src/sound/player.ts:678–686 leaves the fading voice alive. The check at player.ts:740–747 protects the next radio song but not the two cassette starts. Separately, by inspection only, tools/lib/mixer.mjs:467–470,630–633 uses stop tick plus fade duration, so the same rows imply a tail until 5002 with tape starting 4985. No offline mix was rendered.

Before changing code, decide how to end the static with a click-safe fade while starting both cassette sources together and respecting stop/eject. Keep ordinary radio joins and logical queue ticks unchanged. No production files were changed here.
