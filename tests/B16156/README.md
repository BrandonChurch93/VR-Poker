# B16156 — radio return during Donnie’s “made”

AC `c4b370caa9c103e5b2dc5157e2d24d41e975150e` plus only [the test](radio-back.test.ts) at `2dc7c25e14cca63169b93033fb1f2d3fff3dd624`. Both Stop and Eject return once to the next queued song during G3.19. No static rows from Play through line end, no cut or repeated line. The cassette and hiss have deliberate 3-tick stop fades; the scheduled return intersects their envelopes for 2 ticks (33⅓ ms at 60 Hz). [M57](../../kit/addenda/012-his-answer-at-review-stop-2.md#33-the-radios-static-m57) concerns radio static, not cassette hiss.

This is a partial capture-mode engine run with stock purchase/use presses and the shipped list. Targets are from liveLevelOf, not measured speech margins. No real-time decoder, rendered PCM, listening, full night, gap-interruption test or claim of inaudible tails. Only the summaries below were retained, not a replayable take.

## Starts on 2026-12-21 UTC

| Start | Start evidence | Free bytes | Estimate / kill (s) | Wall (s) | Exit |
| --- | --- | ---: | ---: | ---: | ---: |
| 1 Sparse AC setup, existing dependency link, external copy SHA-256 check | 10:14:35 worktree reflog (exact launch not recorded) | 14673625088 | 60 / 120 | 1.805 | 0 |
| 2 Unit, one worker | 10:15:01.519511871 log creation; Vitest 10:15:03 | 14589345792 | 120 / 240 | 18.749 | 0 |
| 3 Type only | 10:15:38.115511871 log creation | 14589337600 | 60 / 120 | 9.212 | 0 |

External copy tree `4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798`. Minimum 5 GiB before each; group KILL at twice estimate. No repeats. ANSI stripped, absolute cwd redacted.

## Unit

`node_modules/.bin/vitest run --project unit tests/B16156/radio-back.test.ts --maxWorkers=1` · raw SHA-256 `7c0729c79644f60d381b797952f9194f69eb61be5fd1b6357b6d482e849c1fa4`

```text
      Avail
14589345792

 RUN  v4.1.12 <workspace>

stdout | tests/B16156/radio-back.test.ts > stop during a word: one normal radio return, no static or speech restart
{"seed":1987,"key":"stop","buy":4027,"play":5010,"prior":"radio.niles_blues","speech":"G3.19","from":5468,"to":5670,"word":{"w":"made","start":1.302,"end":1.502},"stop":5552,"tails":[{"id":"tape.donnie","fade":3,"end":5555,"intersectionTicks":2},{"id":"tape.hiss","fade":3,"end":5555,"intersectionTicks":2}],"next":"radio.last_kiss_goodnight","back":5553,"radioGain":1,"targets":[-19,-37],"radioPlays":1,"staticRows":0,"voiceRows":1}

stdout | tests/B16156/radio-back.test.ts > eject during a word: one normal radio return, no static or speech restart
{"seed":1987,"key":"eject","buy":4027,"play":5010,"prior":"radio.niles_blues","speech":"G3.19","from":5468,"to":5670,"word":{"w":"made","start":1.302,"end":1.502},"stop":5552,"tails":[{"id":"tape.donnie","fade":3,"end":5555,"intersectionTicks":2},{"id":"tape.hiss","fade":3,"end":5555,"intersectionTicks":2}],"next":"radio.last_kiss_goodnight","back":5553,"radioGain":1,"targets":[-19,-37],"radioPlays":1,"staticRows":0,"voiceRows":1}

 ✓  unit  tests/B16156/radio-back.test.ts (2 tests) 12527ms
   ✓ stop during a word: one normal radio return, no static or speech restart  6801ms
   ✓ eject during a word: one normal radio return, no static or speech restart  5687ms

 Test Files  1 passed (1)
      Tests  2 passed (2)
   Start at  10:15:03
   Duration  16.56s (transform 3.08s, setup 0ms, import 3.87s, tests 12.53s, environment 0ms)


real	0m18.749s
user	0m24.181s
sys	0m1.872s
```

## Type

`npm run typecheck` · raw SHA-256 `a020465d5e93c07733c9f2d848be15183c597e25d29e0b720088de866a22b0a4`

```text
      Avail
14589337600
2026-12-21T10:15:38Z

> vr-poker@0.0.0 typecheck
> tsc --noEmit


real	0m9.212s
user	0m29.204s
sys	0m4.284s
```
