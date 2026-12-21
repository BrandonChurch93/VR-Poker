# B16843 — Separate private release from the silent expression

On a02177fb9794dc73be0d29957ffd238e23211dbf, both actual F1.36 codecs lost the positional source at age 72, before measured sound ended. On both actual F1.43 codec tests the jaw still added 8/255 at age 12, the first draw of Sal's reply. A synthetic sustained jaw also disappeared at age 72. The regression reproduced these failures before the fix.

The silent witness still expires at age 72 (1.2 s at 60 Hz). A separate optional marker records the first private interruption or the measured remainder, never another action. It uses the installed approved pulse file's seconds, not a decoder, callback, wall clock or speaker state. No approval, asset, input, world event, dialogue choice, mix or game clock changes. A same-speaker line still cuts the original witness; a different speaker ends only the private contribution unless the original rule also cuts the witness. These reactions are not authored “under the line” exceptions (kit/11-TALK.md, lines 51 and 213; kit/14-FACES.md, lines 70, 84 and 88).

## Checked 2026-12-21

- F1.43: B16837 scratch extraction from a75965be0bdac2010a1c2194817b9430bbaf3ed5, candidate archive SHA-256 70247f9fea5a3a9c44cd3e6bac63b51cce2fc661ca61d2b2414863a23e141eaa. WAV a1a72476aacf0821550421b02c8e50790b9b0011847bf09961dbb5f39513cf74, face f2b8c24906b51ffc60e6cd6328444424ee9da0ea46760fb6f5cf2b2ab4ebae41. Both codec decodes supplied 30,240 samples, 39 face frames. Natural audio release at age 38; a reply arriving at 12 stops the mouth and audio at 12 instead.
- F1.36: audio/voice/cuts/F1.36.wav and adjacent JSON from 256eff78bdbf3d1d77c8bf12f41b2d4e7bb10629, staged only in scratch using the B16837 gesture-ship CLI and base index/manifest. WAV 351596ebc6eda64f077bd13a2e125a6452b6a1a625a1f4323ab9cbdb1a36f46d, face 99765958cc45d6147e89983a6e353326c2ba9f0d91f3c12cbae22cacf4167bce. Both codec decodes supplied 66,240 samples, 84 face frames. Sound range 0.03–1.26 s, file 1.38 s. Source connected through age 82 and absent at 83. The real baked jaw has no late movement; the separate synthetic sustained curve proves the late-frame path. Sal's reply at 32 cut the private performance.
- Each scratch case uses real WAV digest, staged manifest, parsed silent act and alias, FFmpeg-decoded mono PCM in the fake audio context, real player sync and smooth face samples compared to capture without a player. Test-only acceptance. No hardware, listening, GPU, real night, offline soundtrack or publication claim.
- Synthetic cases cover missing pair, snapshot seek, both speakers, dismissal, game over and player_left before and after silent expiry, including a reply introduced after the men step. A public pot fixture triggers F1.36 and Donnie's puppet init clears the remainder. A 77-step parallel poker trace using the same seeded generator as the puppet matches event list, table, sound log, reset man and all used stream states with or without a pair. This is not a claim that the seed itself produces the pot fixture.

## Repeat

Without an environment variable the 12 synthetic and reset cases run alone. For the four additional codec cases, use an empty ignored scratch root: extract the verified B16837 candidate under `short/`, place the unchanged silent files in `stage/public/faces/`, and place the F1.36 staged output under `stage/out/work/long/`. Never unpack over the application.

```sh
npm run typecheck
B16843_ROOT=out/work/B16843 NO_COLOR=1 node_modules/.bin/vitest run tests/B16843 tests/B16830 tests/B16825 tests/B16401 tests/faces.body-act.test.ts tests/livesound.player.test.ts tests/faces.store.test.ts tests/faces.witness.test.ts -t '^(?!.*(?:list-read night|a played night|a delayed ante|a live announcement|both builds))' --maxWorkers=2
```

Strict TypeScript passed in the sparse checkout. Nine files, 193 passed, five deliberately excluded night/model checks. The scratch recordings, generated files and acceptance register are not part of this change.
