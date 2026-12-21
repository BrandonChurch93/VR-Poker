# B15740 · Cash at the guarded stereo output

PASS on the first and only batch. The [machine record](first.json) is from clean commit `9202e823ee7f404f832d110bcca1de09d5164eed`, tree `1bf3951c19bfca74af2fe511744a52c6140d5620`. The only change from `bfe51591be151904b6526eb98017260fc525c88d` (B15736) at measurement was [the new offline probe](../../tests/B15740/README.md). All 18 cases passed, with no page errors. No product, config, test fixture, audio or dialogue was modified.

## What changed in the samples

The game wrote one money.handle row at tick 47, consumed at frame 38,400 (zero-based, 48 kHz). For the same first piece and seed 1, gain was 0.301233. Below, each stereo pair is the guarded result minus the corresponding no-lift rendering of the shipped room tone. Onset is the first absolute sample at or above −80 dBFS. Bias is full-window left RMS minus right RMS in dB.

| Decoder and grip | Onset L / R | Peak frame L / R | Peak dBFS L / R | Bias |
|---|---:|---:|---:|---:|
| Opus, left pile | 39,287 / 39,402 | 71,083 / 71,082 | −20.24 / −26.88 | +5.13 |
| Opus, right pile | 39,287 / 39,401 | 70,730 / 71,082 | −20.70 / −26.56 | +4.76 |
| Opus, mirrored left | 39,385 / 39,287 | 71,084 / 70,730 | −27.01 / −19.60 | −4.69 |
| MP3, left pile | 39,286 / 39,390 | 70,730 / 71,082 | −20.76 / −27.00 | +5.09 |
| MP3, right pile | 39,183 / 39,357 | 70,730 / 71,082 | −20.77 / −26.71 | +4.73 |
| MP3, mirrored left | 39,387 / 39,288 | 71,084 / 70,730 | −27.61 / −20.16 | −4.65 |

Both natural grip points are left of the listener (x = −0.330 and −0.269 m). With the same hand, seed and piece, mirroring x reversed the bias. Each lift lasted 144 ticks, well past the 30-tick duplicate interval. No accepted case had a second cash row or extra source start. The same loader selected the MP3 files after an injected rejection of the first probe only. All three pieces were independently drawn and decoded on each route.

Across all 12 accepted lifts, the effect feed matched the entire scaled decoded piece at its expected sample position within 1.49e−8 absolute error. The output differential tracked the master differential after 432 samples (9 ms, including the 240-frame limiter look-ahead) with correlation above 0.99999999 and gain difference below 0.000006 dB. The highest true peak of any complete stereo mix was −16.84 dBTP. This checks that the guard passed ordinary pickups; it does not exercise overload.

The no-lift beds measured −39.14 and −39.13 dBTP (Opus and MP3). Roll pickup made no row and each channel differed from its bed by exactly zero. That is intentional: [the catalog](../../sound/sounds.json) says a roll is “set down or tossed in,” not lifted, and [the pickup code](../../src/sound/things.ts) targets stacks. Delaying sync by 15 ticks read the original row at frame 50,432 (32 frames after nominal) and played it from its start. At 16 ticks the player reported “came too late” once, and stereo again matched the bed exactly.

## Run limits

Chrome 159.0.8154.6, 18 serial offline renders of 3.2 seconds each. No prior starts found for this effort. One batch, 5.920 s elapsed, RC 0, 60 s estimate / 120 s cap; zero failures or timeouts. Dependency installs took 8.114 s and 1.004 s outside the repo, both RC 0. Minimum recorded free space before a case was 18,124,562,432 bytes. Zero paid calls.

This is an isolated table hold/carry → stepTaken → player check over a real bed. It does not test controller acquisition, live clock resumption, gameplay, a whole night, asset packs, device playback, perceived quality or headset behavior. Listening and headset status remain UNKNOWN.
