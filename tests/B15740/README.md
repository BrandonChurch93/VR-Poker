# B15740 · Offline own-cash stereo differential

This is a narrowly scoped check of the GAME output at the B15736 base, not a replacement player or a gameplay run. From a clean checkout containing only this proof's changes over that base, with the project's esbuild, playwright-core, three and local Chromium installed, run from the root:

```sh
test "$(df -B1 --output=avail . | tail -1)" -ge 5368709120 &&
  timeout -k 1 120 node tests/B15740/run.mjs /tmp/B15740-first.json
```

The path must not already exist. The estimate is 60 s for one batch, capped at 120 s. The harness measures 3.2 s per case sequentially and rechecks disk before each offline render. It uses the project's headless launcher and a blank intercepted localhost origin, not a server, app, live audio context, headset, microphone, service or media export.

## What to inspect

- The real loader gets the complete shipped manifest, native decode and on-demand copies of the room tone and all three handling pieces. In the second pass only the first probe's decoder answer is forced to reject. The loader must pick MP3 and request the actual MP3 assets; this is not evidence that Opus normally fails.
- The table lays two stacks and one roll with makeMoney. At tick 47 the table's hold takes one thing; carry raises it through tick 190. stepTaken runs continuously. The hand poses are inputs at the table boundary, not measured controller trajectories. No cash row is supplied by the harness. The catalog in sound/sounds.json reserves money.handle for a picked-up stack and money.roll for set-down or toss-in; src/sound/things.ts excludes a roll pickup. Both native piles are on the seated listener's left. The mirror is a separate controlled position, not another natural pile.
- Every arm includes the same nonzero bed.room_tone row (room trim and fade). The no-lift arm is the shared reference, not a silent buffer. The player runs with room, master fade, HRTF, native worklet limiter and curve. The final stereo samples, the stereo master before the guard and the mono effect feed are captured together on separate channels. The final mix is checked by the project's true-peak and sample-peak verdict. No level normalization or replacement samples.
- Frame indices are zero-based at 48 kHz. A row on tick 47 is read at 48/60 s (38,400 frames), within one native render quantum. Delaying consumption by 15 ticks tests the last permissible read; 16 ticks must skip, without retrigger during continued hold. This models sync lag, not a live context recovery. The expected source is the decoded piece at the observed read frame, scaled by the independently computed seeded gain. The feed must match across the entire render to less than 1e-5 absolute sample error.
- In each channel delta is guarded output minus reference. Onset and last use an absolute 1e-4 threshold (−80 dBFS); peak is absolute and RMS covers all 3.2 s. The left/right ratio is the full-window RMS difference in dB. The expected onset is after limiter look-ahead and within another 60 ms including asset lead-in, HRTF and browser oversampling. Peak must precede the file end plus 60 ms, with room decay allowed thereafter. The stronger ear's pre/post differential is aligned by maximum normalized correlation sampled every fourth frame over integer lags from limiter delay through 256 extra frames. Correlation must exceed 0.95 with less than 0.5 dB level change. These are fixture checks, not limits on a loud or crowded night.
- Negative controls require zero effect feed and less than 1e-5 peak deviation from the bed. Extra rows, starts and any mismatch over the full feed fail, even well past the half-second deduplication interval. Audio quality, perceived direction, all-device support and real input behavior are UNKNOWN. No paid calls.
