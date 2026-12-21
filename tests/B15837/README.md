# B15837 · Native cassette interruption witness — pre-run contract

This is one new Chromium run, not the FakeAudio assertion or a repeat of an earlier audio case. Use only after explicit release on the approved fix commit. One worker; 45 seconds estimated, 90 seconds hard kill. Record free space before each render (at least 5 GiB) and after. No audio or browser traffic off the machine. No audio artifact is exported.

    timeout -s KILL 90s node tests/B15837/run.mjs APPROVED_FULL_COMMIT_SHA

The runner rejects any tracked delta from that ancestor outside this directory and a dirty tree. It reads original Git blobs and builds in memory. The local page uses production createLoader (native decodeAudioData) and createPlayer. Only the first probe is withheld for the MP3 selection, not a fabricated decoder failure. The observer runs once per set in sequence, three seconds each, 48 kHz. No downloads, test sounds, input file edits, reference artwork, gameplay page or render workers.

## Which boundary

Generate the [B15831 boundary](https://github.com/BrandonChurch93/VR-Poker/blob/acadea0135d8df799b2835faff868772c31a1de8/tests/B15831/static-tape.test.ts) from the live engine's room, shop and sound steps with the real Play action. Seed 1987. Static starts at 4885, its 18-tick stop arrives at 4984, next radio deadline is 5002. Loaded Play is at 4985. Select only the original static, hiss and tape events. No other music, buttons, beds or voices in this projection. No hand movement or physical deck claim. No assertion on the distinct 17-tick grouped late draw.

Advance the native offline graph at the static start, stop and Play. The player receives the same event array as it grows and the post-step world tick. The audio interface reports running to open the master without a real-time output device; actual currentTime, source clocks, suspension, PCM and automation use Chromium. Channel 0/1 receives the stereo production destination. Parallel channels capture stereo room return, a diagnostic copy of the same impulse fed by the static low-pass alone, the three stereo HRTF outputs, three mono post-gain signals before the bands, and stereo master. They never feed back into the game graph.

## Locked checks

- Require warm matching buffers, exactly three starts, no unknown, late, not-loaded or waiting rows, joined limiter and finite samples. Each requested suspend can quantize by at most 128 frames. Judge the shortened fade against actual Play frame plus 2400 frames, not an assumed tick or offline mixer edge. Scheduled starts, final static stop and offsets within one sample. Tape offset zero; both loop offsets 0.5 s.
- Compare the pre-band samples to the actual decoded channels folded to mono at production gain. Preserve the original linear rise and fall until Play; from its standing value fall linearly to zero in 50 ms. Hiss rises over 50 ms. Tape starts from sample zero without discarding any lead silence. Maximum absolute error ≤ 0.00002 and relative RMS error ≤ 0.001 for each. Log adjacent-sample steps at Play and release and report head energy; a ramp check is not a listening verdict.
- Static post-gain from release and both incoming signals before release: absolute peak ≤ 1e-8. Require active peak > 1e-6 for static during the interrupted fall and each incoming signal in the next second. No HRTF delay assumed: first and last samples above 1e-8 and L/R peaks, RMS and jumps reported per window. Each cassette direct side must be quiet before release (≤ 1e-8) and active afterward (> 1e-7).
- Require both ears active before and through the switch on the original static path, room, static-only room, master and output (> 1e-7 peak). Static-only room must match real return up to release (error < 1e-5) and show a residual (> 1e-8) during the following half-second. Filter, spatial and room tails are not new source excitation. Require later master, return and output peaks > 1e-6 on each ear. Guarded output must correlate with the master above 0.95 on each ear with a measured lag in [240,768) frames across the handoff, including limiter lookahead and oversampled curve.

No audible-quality, device, complete night, packaged delivery or offline tools mixer claims. Preserve failures and stop after this single invocation.
