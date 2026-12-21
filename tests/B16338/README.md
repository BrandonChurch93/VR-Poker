# B16338 — Donnie's first rail taps

The six “drum the rail” knocks in a fresh night.first autoplay opening (seed 16339) reached Chromium's real HRTF panners at six rail contacts. Listen around **4.02–4.75 seconds** in the private eight-second stereo copy. This is a natural gap in dialogue: no line starts here. The radio, fan motor, neon, room tone and street are active at the first tap. The fan ticks and Sal draws on his cigar. The latter is context only, not evidence of cigar-tip tracking: the audio pass does not draw the man each tick.

Product 1330216283c50b7c6efd57b80ef3bdbb9f83e79b, tree 640e13cbab3838948b95487c05840b09d01fc572. [Audio record](receipt/audio.json) includes all 74 loaded piece digests, 202 tagged starts, player statistics, excerpt rows, first-seen world states and matching panner writes. The six commands agree exactly with the six emitted event positions in order; the recording observer keeps complete XYZ writes matching the tap positions on those steps. This is a command measurement, not a claim about perceived placement. Each contact is at Y 0.752 m and within the leather annulus (0.517, 0.600] m. One action, T7764–7832.

|Logged tick|First seen|Radius (m)|Source start, sample in copy|Seconds|
|---:|---:|---:|---:|---:|
|7772|7773|0.549136|192896|4.018667|
|7781|7782|0.526446|200064|4.168000|
|7790|7791|0.548975|207232|4.317333|
|7799|7800|0.526206|214400|4.466667|
|7808|7809|0.548132|221696|4.618667|
|7816|7817|0.525667|228096|4.752000|

## Signal path and limits

Chromium 159.0.8154.6, project launch flags. Fresh stock world from T0 through T8012, word timings from the shipped list. No input injection or row selection. A native stereo OfflineAudioContext suspends at each 60 Hz boundary (Web Audio quantum rounding applies), so each newly needed shipped Opus file can be decoded before the real createPlayer.sync sees that complete world. The adapter reports a running clock as in src/sound/testing/offline.ts. The player's normal master rise, room, HRTF, listener motion, ducking, worklet limiter and final guard remain in circuit. No level override. There were no skipped or late rows. Stats are for the pass, not the excerpt: the offline allocation has a fixed upper bound and the unused tail after stepping stops is discarded, not monitored tick by tick. The starts above are source clock times, not estimates of audible onset after processing.

Native destination Float32 left/right arrays → samples [6025600,6409600) of each (T7532–8012) → interleaved unchanged into IEEE float WAV, 48 kHz, 384000 stereo frames. No normalization, fade, replacement, resampling or added sound. The saved payload after the 58-byte header was compared byte for byte. Sample peak −15.90 dBFS, RMS left/right −33.20/−34.59 dBFS, L−R RMS −34.09 dBFS. No listening judgment. WAV SHA-256 fa9ee3cdcc8465646e4802df1cf0972f7c169282c81d0135f9d02c1121d4dc43; payload 0a1d91c5ff1c41f675e03e593997135ed770cad17574e742ba1a6e29619eb985. No recorded audio in this branch.

Two subsequent stock 1280×720 rough eyes stills use recorded states of this same run: [first contact vicinity](receipt/eyes-f3887.png), T7774; [last contact vicinity](receipt/eyes-f3909.png), T7818. The bottle partly occludes the fingers. The [stage receipt](receipt/eyes.json) identifies built actors, frame hashes and zero missing requests or logged errors. The stills are for context, not independent fingertip measurements.

## Independent receipts

[Git objects](receipt/objects.txt) pin the unchanged engine, draw, table, audio, shipped tap and observer. The private B16338-Donnie-rail.wav is 3,072,058 bytes. The [external ffprobe and sha256sum output](B16338-3.log) reports pcm_f32le, 48000 Hz, two channels, time base 1/48000, duration 384000 and the same file digest as the observer. Native captions enabled, zero plates on both frames; all three built mesh jaws at rest in both.

## Accounting

Three starts, closed. [Setup](B16338-1.log), 90/180 s, 4.42 s actual, including tracked audio/FORMAT.json. [First opening](B16338-2.log), 240/480 s, seed 16338, no drumming by 7200 ticks; no sample saved or stills drawn. [Second opening](B16338-3.log), 240/480 s, seed 16339, ceiling 18000 ticks, first tap at T7772, 49.24 s actual. Both observations bounded at first hit plus 240 ticks. The checked-in observer is the latter version: after the disk and separate reference-copy gates its command was `node tests/B16338/observe.mjs out/work/second-opening tests/B16338/receipt` on the pinned product with project dependencies, shipped assets and fresh output paths. The native browser graph need not yield byte-identical audio across separate renders.
