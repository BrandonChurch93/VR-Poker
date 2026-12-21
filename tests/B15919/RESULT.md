# B15919 · One live stereo observation (partial, exit 1)

Product 4959850eb5c56dc243263f7a83db66bfd35fcc1b, harness f830e3f4cd1800acdd48e4e432d2e3f77bf645fe. Only [listen.mjs](listen.mjs) and [seat.mjs](seat.mjs) added at start. No tracked changes. Existing dependencies with identical package and lock files, separate reference copy checked against its 15-entry digest list; 8,361,656,320 free bytes before start. One invocation, no retries, estimate 120 s, hard bound 180 s, elapsed 128.443 s.

With VRPOKER_REFERENCE_COPY set to the separate verified copy:

    timeout -k 2 178 node tests/B15919/listen.mjs

Chromium 159.0.8154.6, first codec set, night.later 1987 live, 60 ticks/s. The input pattern comes from [the existing recut scenario](../shop.tonic-recut.test.ts). Purchase and poker presses are scripted, hands pick up and use the delivered items. No injected sound rows, forced choices, source recombination, product edits, external service, or headset. No picture was rendered. Actual browser sound system with full world, head movement inputs, room, limiter and final guard. Read-only stereo branch from the final shaper in parallel with the existing destination; no level change, resampling, fades or normalization.

## What actually started

Log ticks are the game's cause clock. Native starts are the observed Web Audio schedule (later of requested start and current clock, rounded to frames at 48 kHz), before 240 frames of limiter lookahead, not measured acoustic onsets. Each listed source started with offset 0. Suffixes are one-based; the logged take is one less.

| Tick | File row | Event gain | Schedule frame |
|---:|---|---:|---:|
| 561 | shop.under.2 | 0.876474 | 467584 |
| 762 | shop.slide.2 | 1 | 628736 |
| 853 | G5.10 | 1 | 701312 |
| 1148 | tonic.open.1 | 1 | 937472 |
| 1203 | tonic.splash.1 | 1 | 981248 |
| 1203 | tonic.grow.2 | 1 | 981248 |
| 1295 | G5.13 | 1 | 1054848 |
| 6531 | shop.under.1 | 1 | 5243904 |
| 6760 | shop.slide.3 | 0.94852 | 5427712 |
| 7146 | clip.on.1 | 1 | 5735552 |

The two orders settled at post-step ticks 843 and 6841; hands held them at 1113 and 7111. Both under rows placed Sal at [0, 0.74, −0.4] with listener [0, 1.2, 0.9]. Background, item, slide, pose and gain were not matched. The growth event use.tonic.grow.sal (G5.m11) was raised at 1203; Sal was no longer bald at 1353. Splash and growth started together 0.912 s after opening; G5.13 began 1.533 s after that pair. The 7200-tick bound stopped the sequence with clippers on, before recut and restoration. No second splash, growth or opening was observed.

## Capture limits and integrity

The player counted 267 starts, limiter on, no late rows, one file wait skip (G1.01, tick 130), no unheard holds. The guard watcher reported 9 holds, 84.396 ms total, deepest −1.552 dB, 0 unseen seconds. This is not a claim about an individual effect. Maximum step lateness was 86.7 ms.

The worklet returned 5,778,304 stereo float32 frames, first frame 0, final exclusive clock 5,778,304. It counted **13 block clock discontinuities**. For each stereo block after the first, [the observer](seat.mjs#L49-L54) tested `at !== end` where at is AudioWorklet currentFrame and end is the previous at plus the previous interleaved float count divided by two. Only that count of mismatches survives. Their signed differences sum to zero, so they cannot all be forward gaps. Neither location, magnitude, cause nor whether any selected window was unaffected can be isolated from these counters. They do not show that the shipped graph dropped samples. The captures preserve received samples in arrival order without filling or dropping blocks. No conclusion about listener preference, masking, isolated loudness, true peaks or voice margin follows from these full-mix sample peaks. No media in this branch.

The [actual receipt](receipt.json) records the start of pacing at AudioContext.currentTime 0.373333 s. The G1.01 skip was piece 0 waiting, recorded by [the player](../../src/sound/player.ts#L638-L644) at the row's game tick 130 (2.167 s on the game clock), not an AudioContext timestamp. Talk scheduled that line for ticks 130–498. No native skip frame was measured. The terminal error was `Error: night bound` with 7200 ticks, after held bought.2 and clip.on/clip.buzz but without a cut. At the final read 8 voices were playing, 0 waiting for a file or line, 0 unknown, 0 late. Both the terminal status and adjacency count independently fail [the exit check](listen.mjs#L87). Capture stopped, not restarted.

| Private WAV | Received frame interval, end exclusive | L / R sample peak dBFS | SHA-256 |
|---|---:|---:|---|
| 1-shop.under.2 | 419584–707584 | −5.634 / −5.384 | c4b233f5536bf24c9ba8eab96e206009a75c923222f6617321a4f6eb8fcf6553 |
| 2-tonic.open.1 | 889472–1177472 | −2.221 / −4.511 | 0259feaf97041b65a82f7c4b767f38dfd25e0fa6a6a48ffcaee69fb962cdd0db |
| 3-tonic.splash.1 | 933248–1221248 | −2.221 / −5.162 | baadad3fde5d9af1287f8fed8816471fdb59d7a1ca1e4ad579dff817db71a503 |
| 4-shop.under.1 | 5195904–5483904 | −5.975 / −1.350 | f12569f609785cb75579499c92863dd90d633fba41e77b5fd27bd5c66c19a91a |
| full-1 | 0–2160000 | −1.649 / −1.350 | 2d3575cc7b3644fe9e38a548558f55051fcf1c78459c8dec9540ae58f490c532 |
| full-2 | 2160000–4320000 | −1.350 / −1.350 | ab811bd668c51dbf7f1e015e80ed35e984fd81bab84f5a1201cf201c60cdc126 |
| full-3 | 4320000–5778304 | −1.350 / −1.350 | 44e6dfcd0ecb3aae3fdad9982dc9a920d8a1ba6fb20d7910cf8f389faff47ed9 |

Each short excerpt is six seconds, 2,304,056 bytes. Excerpts 2 and 3 overlap. The full signal's headerless interleaved SHA-256 is ea28e463b7ae5defe0aa8f0a18fe8519bd3e43997948df993194dae2d6096213.
