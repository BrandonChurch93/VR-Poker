# B16045 · Rail strike and Vince contact on U

The [stock offline mixer](https://github.com/BrandonChurch93/VR-Poker/blob/ba78d060fb91e3c572c35cbac211088c4c00a130/tools/mix.mjs#L530-L560) passed all five printed checks on both genuine live-mode simulation logs. All 35 whole lines stood at least 10 dB above the rest. These were scripted wrist/finger inputs into live physics, not gameplay by a human, browser playback, HRTF, a listening test, or a WorldTake. No changed levels, replacement sounds, synthetic events, retiming or gameplay replays here.

## What was heard by the meter

| Measurement | [Rail log](rail.log) | [Slap log](slap.log) |
|---|---:|---:|
| Preset / seed | night.later / 1060 | night.first / 2 |
| Ticks at 60 Hz | 1,594 | 5,398 |
| Events played / shipped inputs | 52 of 52 / 30 | 144 of 144 / 60 |
| Skipped / missing / notes / terminal cuts | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 |
| Before program (LUFS / dBTP) | −18.03 / +0.18 | −18.00 / +0.08 |
| One constant gain (dB) | −1.19 | −1.09 |
| After program (LUFS / dBTP) | −19.22 / −1.01 | −19.09 / −1.01 |
| Aggregate voice over rest | 14.04 dB | 15.45 dB |
| Whole lines ≥10 dB; lowest | 6/6; A1.01 12.71 dB | 29/29; D1.05 12.45 dB |
| Highest sample, not interpolated true peak | E3.07, L at 1.5399 s | D4.05, R at 59.6523 s |

Both programs were held by peak, not normalized to −18 LUFS at the expense of headroom. Remaining margin to −1 dBTP was 0.01 dB at reported precision. The loudest samples were voice-led and preceded the impacts. The program figures above are the stock float meter's, not independent measurements of a lossy encode.

### Rail

Tick 1233 (20.550 s), source table, struck rail [0.181992, 0.752, 0.548175] m. Both coins.break (3 s) and coins.scatter (4 s) played at 0.598 m from the recorded listener. [Sal A1.11](https://github.com/BrandonChurch93/VR-Poker/blob/ba78d060fb91e3c572c35cbac211088c4c00a130/script/lines.json#L99-L106) ran from tick 1191 through the boundary at 1329 (19.850–22.150 s), overlapping both for 1.600 s. The line stood 16.69 dB over rest and 21.02 over plain effects. All 19 internal 400 ms blocks met 10 dB; the lowest was 13.71 at 21.3–21.7 s, inside both effects.

### Slap

Tick 4815 (80.250 s), source Vince, accepted right wrist [−0.639368, 1.292141, −0.015721] m. Hit.slap (0.12 s) played at 1.121 m. [Donnie A6.11](https://github.com/BrandonChurch93/VR-Poker/blob/ba78d060fb91e3c572c35cbac211088c4c00a130/script/lines.json#L1059-L1066) began four ticks later, leaving only about 53 ms of dry overlap. The line stood 18.28 dB over rest and 35.28 over plain effects. 23/27 internal blocks met 10 dB; the lowest (3.91 dB at 83.0–83.4 s) was after the slap and room tail. These blocks are informational and cannot establish first-syllable audibility. Sal E2.02 followed at tick 5006. [Vince H1.02, “Feel better?”](https://github.com/BrandonChurch93/VR-Poker/blob/ba78d060fb91e3c572c35cbac211088c4c00a130/script/lines.json#L14679-L14686) was triggered by contact but started at tick 5307, 8.2 s later, and stood 17.64 dB over rest. Do not attribute Donnie's earlier check to the slap.

All three effects used take index 0 at unity speed and gain, file gain 0 dB, placement +1.55 dB, eligible for the effects duck. That eligibility does not imply full attenuation at every sample. The listener was at [0, 1.2, 0.9] m at both contacts. The offline mixer uses position facing −z, not live headset rotation. Both legs include [“Apero Hour” by Kevin MacLeod](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1700070), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), excerpted, level-adjusted, radio-filtered, spatialized and mixed in game.

## Provenance and execution

- [U](https://github.com/BrandonChurch93/VR-Poker/commit/ba78d060fb91e3c572c35cbac211088c4c00a130), tree d691ff40f42997b7ea0a4a73f28d36c6c28e7aac, sole parent 65f61fb564e9ef5ac2f9708626cf687d43efdffd. Detached sparse clean checkout. Lock SHA-256 9260c6f90768ab532428805e1bfdfefacb61b853d93cb9db1e84300716930098; package and lock identical to the installed R environment. No install.
- Setup #1 PGID 25215 failed fetching missing Git blobs before checkout or mixing. Authorized recovery #2 PGID 25419, 10 s (45/90 s estimate/kill): external copies via GitHub raw blob IDs, 16/16 identities including manifest and 15/15 picture SHA-256 checks, no original paths checked out. Before each stage more than 5 GiB free.
- Sender's final live run, fixture blob 9f45251716b2add22cefbd09354f5eb70dc09367; fixture SHA-256 027d5f982b014c1d5218156cb25d3e35a2008368013930b93d72509b2ac207ae. The list was read first (635/657 timed). The sender certified untouched chronological sound rows plus contemporaneous head tracks. Labeled audio-only projection following the [radio sampler precedent](https://github.com/BrandonChurch93/VR-Poker/blob/ba78d060fb91e3c572c35cbac211088c4c00a130/tools/radiosampler.mjs#L345-L348), no invented scene. At destination both bytes (43,099 / 229,112) and SHA-256 matched before use. Both start at 0, head width 7 through ticks inclusive, 360 / 582 ticks after reading the contacts.
- One sequential launch per leg: `node tools/mix.mjs --take out/work/B16045/B16036-U-LEG.json --shipped --out out/work/B16045/LEG.wav`, LEG = rail then slap. Group KILL 80 s on 40 s estimates. Elapsed 7 and 12 s. No retry, no browser, no optional outputs, no API or ElevenLabs spend.
- [Verification](verified.log), 1 s (15/30 s): checked event digest, order and bounds, head length, source and output SHA-256 against receipts, stereo frame sizes, and every used file against its shipped digest. The compact log includes both stock receipt seals, cue measurements and check flags. No projection, full receipt or media committed. All original outputs remain in ignored work storage.
