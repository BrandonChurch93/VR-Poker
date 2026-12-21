# B16913 — actual game clocks, not an activation

The B16905 private capsule was checked against 0d5e9d95d95e0b080d021bce00bae96e3e07be06. There were 169 player starts over 486,454 ticks in ten runs. Only one stopped before the measured first burst began. A further 109 lost some of that burst. A burst is an encoder sidecar interval, not speech recognition or a listening verdict.

## What actually dispatched

| ID | Starts | Entire first burst | Stopped before burst | No smooth addition | File reached EOF |
|---|---:|---:|---:|---:|---:|
| F1.07 | 2 | 0 | 0 | 0 | 0 |
| F1.09 | 7 | 0 | 0 | 0 | 0 |
| F1.10 | 69 | 13 | 0 | 0 | 5 |
| F1.11 | 15 | 9 | 0 | 1 | 9 |
| F1.12 | 25 | 15 | 0 | 0 | 0 |
| F1.14 | 15 | 7 | 0 | 3 | 0 |
| F1.36 | 2 | 1 | 0 | 0 | 1 |
| F1.37 | 0 | 0 | 0 | 0 | 0 |
| F1.38 | 1 | 0 | 1 | 1 | 0 |
| F1.42 | 2 | 2 | 0 | 0 | 0 |
| F1.43 | 31 | 12 | 0 | 1 | 11 |
| F1.46 | 0 | 0 | 0 | 0 | 0 |
| Total | 169 | 59 | 1 | 6 | 26 |

Both absent IDs have existing trigger code. Donnie F1.37 had a witness on seed 1 at tick 13454, but the earlier Sal F1.09 won the single offer slot, and that offer itself did not play. At 26350 Donnie was playing with his chain. Inspect src/faces/witness.ts (showdown), src/faces/gesture-cue.ts and single-offer order in src/sound/wordless.ts. F1.46 requires late play and an eligible lull via ticksToFiller and stepWitness in src/scenes/sal/puppet/system.ts. The post-step observer saw 93,074 late ticks but no late 72-tick filler edge. A post-step sample does not exclude a transient earlier in the step. No forced dispatch, no claim these IDs can never play.

F1.07/09/43 use the bet or pot witness path, as do 36/37/38/46 for pot or lull. F1.10/11/12/42 are in src/faces/acts.ts and F1.14 in body-act.ts. Donnie's actual die and lighter collisions clocked F1.42 at raw hits 296 and 579 with starts one tick later. Both completed the first burst before C7.09 and A1.10. No thing was bought.

## Losses and advance information

Exactly six starts had no additional jaw or pucker in either smooth or stepped mode. The table uses both decoded formats after shared gain and the actual cancellation schedule, including the bounded speech release. Percentage means squared energy retained inside the first burst only. Peak means the entire fragment, including any pre-burst signal. Opus precedes MP3.

| ID | Seed / start | Stop | ms + fade | Peak dBFS | Retained % | Speech named at onset |
|---|---|---|---:|---:|---:|---|
| F1.11 | 1987 / 17232 | B1.09 | 50 + 5 | -19.728 / -20.408 | 0.102 / 0.107 | Yes |
| F1.14 | 877 / 8924 | clock:take a fold | 133.333 + 0 | -8.951 / -9.134 | 2.83 / 2.729 | No |
| F1.14 | 1 / 8272 | B6.01 | 66.667 + 5 | -28.508 / -31.572 | 0.015 / 0.013 | No |
| F1.38 | 1 / 35953 | F1.02 | 50 + 5 | -44.887 / -45.89 | 0 / 0 | No |
| F1.14 | 1 / 55556 | A3.07 | 116.667 + 5 | -15.67 / -15.201 | 1.375 / 1.345 | Yes |
| F1.43 | 7 / 21758 | clock:lean in | 33.333 + 0 | -39.076 / -39.273 | 0.001 / 0.001 | No |

The sole complete loss, F1.38 at 35953, had a 100 ms first-burst onset and stopped at 50 ms plus 5 ms. Neither talk.coming nor linesSetOff gave advance warning. F1.14 at 8924 is a stronger partial fragment and ended due to action, not speech. File peak is not proof of perceptual audibility.

For 90 of the 110 incomplete bursts, linesSetOff already named the eventual replacement when the gesture started. This is a retrospective match, not a guarantee that a particular reservation will be next. A veto on any set-off row would have suppressed 109 starts, including 18 that completed their burst, and would have missed the sole pre-burst loss. It would have caught the B1.09 and A3.07 replacements in the table. It cannot reliably prevent action cuts. No change was made to speech priority, timing or gameplay.

## Measurement boundary

The test uses startNight, the real systems, a read of the private manifest and matching alias pairs, and production liveGestures plus createPlayer. The only registry inputs are ephemeral test selections. A virtual audio clock advances once per engine tick with fully resident duration-only buffers. The trace records the resulting source schedule, not sound from a device. The separate energy measurement applies that schedule to actual decodes. The face probe compares faceAt with gestureMouth for the affected shape, not rendered pixels. Public gesture rows and F1.41 were forbidden. No production registry or public assets changed.

Each run used B16913_GROUP set to one of first, second, third, fourth (32,000 ticks each in night.first), later1, later3, later5, later7 (night.later to game end or 114,000), die or lighter (scripted physical input only). The first four used an equivalent spy wrapper before changing to a history-free observer for longer nights. After collection an unused undefined field was removed and the metadata loader index defaulted to zero for its declared optional argument. No game reruns. The final static check was scoped to this test.

```sh
B16913_GROUP=first node_modules/.bin/vitest run --project unit tests/B16913/clock.test.ts
node tests/B16913/energy.mjs
```

trace.ndjson contains CLOCK913 records grouped by run, including refusals and tallies. energy.ndjson contains all 110 incomplete first bursts. No natural event is asserted from a test-only witness fixture.
