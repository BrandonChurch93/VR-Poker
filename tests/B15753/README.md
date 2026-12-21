# B15753 · Refused visibility wake: a stereo differential

This measures the candidate player and an expected-fault control in an isolated browser audio graph. It does not launch a game, operate a tab, acquire audio input, play to a device, or simulate sound samples. It uses the project's headless launcher and a blank intercepted origin. The decoder receives the complete manifest and exact Git bytes for the requested assets. No export, server or paid service.

## Frozen protocol

From a clean tree based on `8033ffb77129cea58923c46891f30b8a0ec42382` with this probe, local Chromium, esbuild and playwright-core available:

```sh
test "$(df -B1 --output=avail . | tail -1)" -gt 5368709120 &&
  timeout -k 1 120 node tests/B15753/run.mjs /tmp/B15753-first.json
```

The result path must not exist and must be outside the checkout. Estimate 60 s; hard cap 120 s. One worker, one batch, no retry without review. Each 6.4-second case checks disk again. Both codec routes run serially. On the MP3 pass only the Opus probe answer is forced to reject. This is a controlled fallback, not a codec compatibility finding.

The candidate imports createPlayer unchanged. The BE sensitivity control loads the exact player from `06b8e579de9aa29a9217eb6d246003b9b6d757f2` in memory; the runner requires no other production differences. Both use the same soundVisibility ownership callback. The log is a controlled input at the player boundary with shipped line IDs and normal keys, room trim, system mouth lookup and fixed seated head. The test does not establish that a particular poker night would produce this dialogue sequence.

- Each arm includes bed.room_tone. The seven arms are uninterrupted bed, recovering bed, recovering bed with street.siren_pass alone, expired Sal alone, fresh Vince alone, both lines in sequence, and expired Sal alone on BE. Siren never competes with dialogue here. The controls share the same native clock cadence.
- At 60 ticks/s, Sal A5.31 starts on read tick 48. At tick 96, frame 76,800, the real OfflineAudioContext is suspended. An adapter exposes this suspension to the visibility owner and explicitly rejects the first resume request. The probe requires ownership, refusal and gesture-needed. While the audio frame remains fixed, the log advances 264 ticks (4.4 s). There is no stop row: Sal expires naturally. Vince B7.02 is written on tick 323. At tick 360 the owner retries, the player syncs and the offline driver releases rendering. The expected seek is 36 ticks, or 28,800 samples. This is an injected permission failure, not a browser policy or trusted-input test.
- Tracks 0/1 are the native guarded stereo result. Track 2 is a simultaneous mono tap of the voice bus feeding the room. Tracks 3/4 tap the pre-guard stereo master. The player uses its normal room, HRTF, limiter worklet and curve. The production true-peak/sample-peak verdict applies to each complete mix.
- Donor checks compare the voice feed at the expected frame, with no lag search or rescaling, against the actual decoded samples times the game's class gain. Omit the first 100 ms to clear the production seek fade. Require normalized dot product above 0.999 and level error below 0.1 dB. The candidate direct-feed difference between both and fresh-only includes the very first return frame. No extra starts or stale replay.
- Subtract the expired-only arm from both, and the bed from fresh-only. Each guarded ear must have signal (peak above 0.001) and the differences must correlate above 0.99 within 0.1 dB, excluding 0.65 s at return to allow room and guard decay. After the same exclusion require peak residual below −75 dBFS both for expired-only vs bed and both vs fresh-only. BE must instead retain a detectable old donor. A separate siren arm must differ from the bed, and the recovered bed must match the continuous bed. Frames are zero-based at 48 kHz; null dB denotes silence.

The probe measures electrical samples, not perceived audibility. It cannot establish device output, tab scheduling, headset playback, interruption quality or listener judgment. Those remain UNKNOWN.
