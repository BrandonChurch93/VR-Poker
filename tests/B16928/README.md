# B16928 — Witness the gap, not the end of the night

Base: B16922 at 504e60e32d7de74c81a08a602fac3cd7b5d2a650. Tests only; no production change.

## Two stale assumptions

The suite operator reported ten failures in the original faces.wordless file: 282 and nine by hand (850, 906, 936, 977, 1059, 1083, 1130, 1164, 1266). Original suite assertion payloads were unavailable. The following evidence is from a separate seed-2 capture, not fabricated suite output.

- At 282, the assertion that all six rows had undefined `under` contradicts the actual F1.27 row. Donnie's D2.m02 opening line D2.29 ran [23530,23806) uncut. The talk publishes it after the men: observed at 23531, read by Vince at 23532. After 90 ticks his breath occupied [23622,23674), all 52 ticks with exactly that opening line alone. The fixture now requires the exact live speaker/line object, valid opener and full duration, not just any live voice. No other row may use this exception. A story alone cannot pass the real-gap test.
- At 850 and following, the cached end world at 71057 was still inside a siren started at 70593. Clearing visible arrays and jumping the integer T does not step the joined talk. Even with coming empty, nextLineTick null, dueBefore null, and F1.45 present, the pour at 89057 yielded an open want [89108,89498] but undefined at 89108. This is correct: the siren veto precedes both ordinary and story starts. Resetting per-night counts does not clear it. All nine tests require a positive start somewhere; a negative-only missing-list control can still pass in silence.

Each by-hand case now gets its own joined seed-2 capture with the player waiting at the ante. No visible schedules are erased. A bounded search (120 simulated seconds) requires a continuous settle without speech, queue, happenings, step, nudge, siren or pending want. Each run found 51 quiet ticks ending at 4703. No prior wordless rows and all listed files are separately asserted, not search criteria. Only the original by-hand body isolation remains. No change to wait, expiry, spacing, per-night limits, booking edges, body, speaker, cut, fade, mode, review, story, hand or file controls.

## Natural seed-2 capture

The walk saw 399 talk lines over 71057 ticks. These are observations, not hard-coded expected output. Games step before men; Sal's own reach and a published opener are read one tick later.

| Row | Trigger seen after step | Sound [start,end) |
|---|---:|---|
| Vince F1.23 | 10672 | [10723,10760) |
| Vince F1.27 | 23531 | [23622,23674) |
| Vince F1.18 | 35584 | [35723,35769) |
| Sal F1.16 | 39696 | [39748,39812) |
| Vince F1.23 | 45564 | [45615,45652) |
| Sal F1.16 | 48816 | [48868,48932) |

Five ordinary settled gaps, no new line started inside any of the six sounds. Each requires its own trigger in the authored window. The original face, play tick, mouth, gain, position, no talk publication, spacing and count checks apply to all six. With and without the wordless rows, the same talk, game happenings, actions and other sound log rows were required and observed.

## Runs — 2026-12-21, America/Boise

- Setup/diagnosis 12:03:32–12:04:48, estimate 6 min / cap 12. Reproduced the frozen end-state and found the quiet ante.
- Test edit and targeted check 12:04:54–12:07:02, estimate 5 min / cap 10. Ten by-hand passed; new trigger witness incorrectly added one tick to game events (F1.23 at 10723). Corrected by actual system order, not by widening the window.
- Final edit and verification 12:07:08–12:08:57, estimate 5 min / cap 10. Scoped strict TypeScript and diff checks clean. Vitest 102.12 s, 26 passed including all ten original failures; 22 outside target, not a full-file claim. Three starts, no overrun, no paid or provider calls.

```sh
node_modules/.bin/vitest run tests/faces.wordless.test.ts -t 'has the same lines, happenings and actions|makes each sound in a real gap|one sound by hand|the happening each row is keyed to' --no-color
node_modules/.bin/tsc --ignoreConfig --noEmit --skipLibCheck --module ESNext --target ES2022 --moduleResolution Bundler --strict --resolveJsonModule --types node,vite/client src/scenes/sal/puppet/system.ts tests/faces.wordless.test.ts
```
