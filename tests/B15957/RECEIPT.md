# Donnie F1.43: keep the existing gesture silent

Do not activate or buy against the [B15727 proposal](https://github.com/BrandonChurch93/VR-Poker/blob/5533471b7f706cc6604c90f23486e1ffbaa88b34/out/B15727/QUEUE.md#L47-L55). It leaves twenty possible start ticks inside the marker but **none inside the expression**. There is no current F1.43 voice to resynchronize.

## Measured on the shipped face

On [H](https://github.com/BrandonChurch93/VR-Poker/commit/a9fbcc94274ea34879e24688003976a44f2c963a), tree `ab8169f0eedb6b5b2bf0349e249262af6977f91a`, the [test](./witness-clock.test.ts) supplies only public game fields. The player raises Donnie's bet or folds a free check. It uses the real [silent file](https://github.com/BrandonChurch93/VR-Poker/blob/a9fbcc94274ea34879e24688003976a44f2c963a/public/faces/F1.43.json), manifest lookup, wordless reader, witness and stepped face evaluator. For each tick the control is the same state with just the witness removed. No night, recording, audio playback, image, visual inspection or headset test.

Offsets are inclusive, relative to the marker's first tick, at 60 Hz. The public move was at −1. Both moves produced identical results. Raw witness frames +1…41 contributed upper-face shapes; the left squint ran +1…32 and peaked at 0.301961 on +12…15. The face steps at 15 Hz, so all four alignments were checked:

| Marker tick mod 4 | Stepped left squint | Peak at 0.301961 | Any stepped shape difference | Differences at +52…71 |
| --- | --- | --- | --- | --- |
| 0 | 4…35 | 12…15 | 4…43 | 0/20 |
| 1 | 3…34 | 15…18 | 3…42 | 0/20 |
| 2 | 2…33 | 14…17 | 2…41 | 0/20 |
| 3 | 1…32 | 13…16 | 1…44 | 0/20 |

The [mouth reader](https://github.com/BrandonChurch93/VR-Poker/blob/a9fbcc94274ea34879e24688003976a44f2c963a/src/scenes/sal/puppet/system.ts#L1125-L1138) precedes the [marker update](https://github.com/BrandonChurch93/VR-Poker/blob/a9fbcc94274ea34879e24688003976a44f2c963a/src/scenes/sal/puppet/system.ts#L2025-L2031). A fresh marker is first available at +1. The [settle](https://github.com/BrandonChurch93/VR-Poker/blob/a9fbcc94274ea34879e24688003976a44f2c963a/src/faces/wordless.ts#L149-L157) adds 51 ticks. A +52 start therefore trails even the latest stepped difference by eight ticks. Across both events and four phases: 0/160 candidate ticks with any stepped shape difference, no jaw-open change, no F1.43 want, returned line, start, sound event or caption. This is a timing bound, not a play-rate estimate or a measured audio duration.

Three independent interruptions on the proposed first tick (a hit already registered by the man, busy body, quiet tell) each left the prior marker uncut but set its cut on +52 and left that cut readable on +53. Without an interruption the marker still existed before the +72 update but was then deleted. A future rule cannot infer eligibility by testing only for an uncut marker: require age strictly below 72, unchanged hand, same-step [interruption checks](https://github.com/BrandonChurch93/VR-Poker/blob/a9fbcc94274ea34879e24688003976a44f2c963a/src/faces/witness.ts#L75-L98) before committing, plus all existing speech, quiet, body, spacing and frequency gates. These are necessary checks, not an authorization.

## Preserve the face independently

The [gesture registry](https://github.com/BrandonChurch93/VR-Poker/blob/a9fbcc94274ea34879e24688003976a44f2c963a/src/faces/acts.ts#L201-L232) only accepts silent files. Merely replacing the current file with a voiced rebake would remove the reaction on a fresh load, including when the voice is vetoed. The [opening pack](https://github.com/BrandonChurch93/VR-Poker/blob/a9fbcc94274ea34879e24688003976a44f2c963a/tools/pack-assets.mjs#L208-L220) and [face reader](https://github.com/BrandonChurch93/VR-Poker/blob/a9fbcc94274ea34879e24688003976a44f2c963a/src/faces/store.ts#L224-L250) also prioritize silent acts independently of late voices.

For a separately authorized migration, retain the original silent performance byte-for-byte as an opening-pack gesture in its own namespace, keyed by the same script ID and speaker. Feed only that gesture to the existing silent registry. Keep the regular line store, index and pulse performance for an actual approved voice separate. Require gesture-only equivalence on all vetoes and failed loads. Do not relax the silent check, sample the mouth from the silent file, delay the existing expression, or shorten the settle. A later sound would need its own approved performance and timing review rather than a claim that it coincides with this expression. No such migration is included here.

## Receipt

Dec 21, 2026, 01:20:54 MT. External copy from `git archive HEAD:references`, 15/15 SHA-256 checks passed from the copy. One clean root `npm ci --no-audit --no-fund` (123 packages, six seconds), then one invocation with `VRPOKER_REFERENCE_COPY` set to that verified copy: `node_modules/.bin/vitest run --project unit tests/B15957/witness-clock.test.ts`. Vitest 4.1.12: one file, five passed, zero failed, 3.11 s total, 151 ms tests. No stock suites, retries, production changes or audio generation.
