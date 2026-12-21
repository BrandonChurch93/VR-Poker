# B16830 — Private gesture determinism

On B16825 (`2add4d629a146a05ed3ea63a948c6f12ad8c90df`), the same synthetic F1.43 at tick 404 gave jawOpen 0.4 after an immediate positional start but 0 with a cold or missing buffer and 0 in capture. The live attachment, focus and audio clock were controlling face values. That contradicts AGENTS.md (Conventions and Sound), kit/12-SOUND.md §8 and kit/14-FACES.md (same seed and input, same faces).

The original silent file remains the gesture clock. Only an approved full-digest alias with matching actor, file ID, baked cut prefix and timing path can supply the additional mouth curves. The normal visual load makes no request for an audio manifest or codec sidecar. Explicit offline codec inspection is separate. A private positional voice gets one chance at onset, only with the matching face pair already installed. The production approval list is unchanged.

## Checks on December 21, 2026

The synthetic checks use the real packer, face reader, face sampler and player with fake audio. They do not compare rendered images, decode recordings, approve assets or exercise a whole night.

- `gesture-determinism.test.ts`: 75 ticks (one before onset through one after the 1.2-second act), four playback modes (capture, immediate decode, two-tick-late decode, no player), stepped and smooth, compact and standalone packs. All 1,200 complete Face values matched the oracle: the original response except the two programmed jaw pulses. The four modes matched each other at each tick. The backward seek reproduced the same face.
- Both pack layouts put the alias with the first face rows, not in the later pack. There were no audio packs in these fixtures, no audio requests during preload and no requests during draws. Missing optional alias, wrong hash, interrupted act, invalid and duplicate approvals, stale generation and a late-loaded pair have negative cases. The three men's distinct curves were also checked simultaneously.
- `unapproved.test.ts`: all 73 frames with a staged but unapproved alias returned the original face object in both live and capture modes. B16825 additionally checks morph-target values, positional audio, raw impact timing, codec inspection, speech priority, visibility and stop/drop behavior.

Strict TypeScript checking in the sparse checkout passed. The focused run passed 143 tests in seven files, with only the full-night face-store check deliberately excluded:

```sh
npm run typecheck
NO_COLOR=1 node_modules/.bin/vitest run tests/B16830 tests/B16825 tests/B16401 tests/faces.body-act.test.ts tests/livesound.player.test.ts tests/faces.store.test.ts -t '^(?!.*list-read night)' --maxWorkers=2
```
