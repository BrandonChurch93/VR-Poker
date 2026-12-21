# B16408 — jacket top-up with a simultaneous ante

Start 2 passed stock TypeScript checking and the single targeted unit test on December 21, 2026. The checked commit is 137e627901584e26a8f3e762faf5f06f5e8b8280, tree e40c8d6839e635bf353bda4ee72b06c77604ba4d, direct parent 5c327cdfdd59428c6cf23eae729c89abb648b800. This evidence commit adds only this note and the original [start2.log](start2.log) (12,932 bytes including ANSI formatting; SHA-256 ecd0b1203114dbe2b26e128c3a4362a422b943a07e2175bf1fe55e5d6ed51e2d).

## Starts and inputs

Start 1 — STATED by the engineer, 06:13 MT: “B16408 setup #1 estimate 180s limit 360s available=4909453312”. The timeout 360 bash -euc preflight found 4,909,453,312 bytes available against the 5,368,709,120-byte minimum, short 459,255,808 bytes. It exited 1 before setup, install, build or test. This consumed the first start. Elapsed time was not measured; no raw file was reconstructed.

Start 2 used a separate sparse worktree pinned to the commit above, with no skipped tracked TypeScript files. The blob IDs below matched both the parent diff and files on disk. The worktree contained public/audio/manifest.json and src/sound/testing/listread.ts. The existing pinned npm ci installation was copied intact after matching package.json and package-lock.json (lock blob 311fe9aedbe1735f976057892739a223459a5644). No reinstall, version change or source modification was made. The reference directory was an already-detached copy under out/, with manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 and 15/15 SHA-256 matches.

| File | Git blob |
|---|---|
| src/sound/index.ts | 12dc8471904b61d88185479db9bbe5a518560ed3 |
| src/sound/jacket.ts | 4f8be7ccc42d503362788e84f9ca30867692ef38 |
| src/sound/player.ts | 90ffadf21198b88f8e06266e06bbc655411bc37f |
| tests/B16408/jacket.test.ts | 8cb480e069a43e6ad049dd7bd094621c893bc470 |

Start 2 had a 420-second estimate and 840-second cumulative cutoff. The verification sequence below ran under the remaining timeout, with combined output retained by tee. Available bytes immediately before the commands were 17,464,274,944 and 17,464,270,848 respectively. Both exited 0. Vitest 4.1.12 reported 1 file, 1 test passed in 5.91 seconds. No third start.

```bash
export VRPOKER_REFERENCE_COPY="$PWD/out/proof"
set -e
guard() {
  df -B1 .
  test "$(df -B1 --output=avail . | tail -1)" -ge 5368709120
}
guard
node_modules/.bin/tsc --noEmit
echo "tsc exit=0"
guard
node_modules/.bin/vitest run tests/B16408/jacket.test.ts --project unit
echo "vitest exit=0"
```

## Result and limits

With seed 16408, Donnie's $200 top-up and $10 ante occurred together at tick 58. Of the 20 top-up stacks, one was reserved for the pot, leaving 19. The one money.jacket log row retained the seat origin [0.4, 0.74, 0] at tick 81. At grouped draw tick 88 the connected test panner used the recorded grab [0.6794646922441346, 0.6716747228199356, −0.18388489895622723]. Immediate and delayed loading agreed, with unchanged start, offset, rate and duration. Five lifecycle controls and 15 negative controls retained the seat origin.

The paired complete world-history hashes matched within each mode through tick 88. The full sound logs matched both within and across modes.

| SHA-256 comparison | Value |
|---|---|
| Capture history | 064056d0730bccc708a36df2ae2393ab6a9e31dcb34b02e1b9fe617a18ed559b |
| Live history | eab8fc5585249eea6711dce03601358a208e61a291fc2f5fd3453da5fbb61c4f |
| Full sound log | 52c67545a8a53b692934e84466e9e5435472a353adeda4ecbd3d5851cf9f12cc |

This is an isolated engine fixture, not a full played night. It sets starting stacks to zero, clears Donnie's pre-existing stacks and roll, delays his business, and replaces the game step to isolate one real Game.advance. The two debit events are game-generated. The expected origin comes from the ordinary grab resolver on a copy with the accounting reservation undone. Playback uses FakeAudio, a test site and test buffers, not physical speakers, live browser decoding or an auditory review. No render, deployment, broad gate or other test was run here.
