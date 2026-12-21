# B16929 / Donnie controlled listening preview

This private phone comparison is not ordinary gameplay, a release or a listening decision. Listen for the end of “Ugh.” on the two complete playback paths, then compare the onset to the A6.54 “Raise!” handoff. No timing, gain, channel or speed edits. The 12 s video is a lossy AAC listening copy, not a substitute for the lossless evidence.

The frozen B16918 tests store measurements, not samples. Using the same tree aa6ef8b14179bf262d1ea52e980f6f8c4a02719f (8527da032ad912b87b9dccc2558c32fa98f994ec) and private stage, capture.mjs taps the completed native OfflineAudioContext output, channels 0 and 1. This is a new render of the pinned losing showdown snapshot, not PCM recovered from the earlier run. All selected serialized rows equal their B16918 counterparts exactly. Feed and effect probes are not mixed into the copy.

| Timeline | Path | Native stereo peak dBFS | Decoded AAC peak dBFS |
|---|---|---:|---:|
| 0–4 s | Opus whole, start 0.256 | −3.345 | −3.382 |
| 4–8 s | MP3 whole, start 4.256 | −3.854 | −3.878 |
| 8–12 s | Opus, start 8.256, +3 speech | −7.212 | −7.282 |

Start times are source scheduling times, not acoustic onset. F1.41 is 44,640 frames at 48 kHz (930 ms), +5.9 dB in the player. +3 ticks is 50 ms nominal; the player observed the draw at sample 14,592 versus 12,288 (48 ms). A6.54 starts at 8.304 s; the private dry feed ends at 8.309 s after 240 fade samples. The stereo master retains its room tail. Each 4 s block is included in full.

## Exact inputs and output

- Private B16918-stage, public/audio/opus/voice/F1.41.6fb845fbb90b5514b9015db7360780641742ef8565f13763ac561dc93ab0f31c.ogg — 358e9a1b436cf0cac702bdc270833fe62b0b9c9505b6fedae3a4723d345549e2
- Private B16918-stage, public/audio/mp3/voice/F1.41.6fb845fbb90b5514b9015db7360780641742ef8565f13763ac561dc93ab0f31c.mp3 — fe29a18d235a29122fce257581f3104c594d7e18a1d305f7fb8f2af572316d0b
- Existing public/audio/opus/voice/A6.54.ogg — c304129eb89f8940d7f1f2c731fa3af81923a6fcdafd4d3d6f60e74e4b5a9cf4
- out/work/B16929-three/Donnie-F1.41-controlled.mp4 — e8c6019663c33a9a9368f502f5132affd7ca728ec90194811d37b366627d5de1

## Verification

Setup, capture and final comparison used three starts. First capture failed before saving PCM: the whole JS object contained an undefined stop absent from JSON, and the Opus +12 output peak differed (0.6818757653236389 versus 0.6817581057548523). This difference persisted and remains unexplained. The +12 case is excluded from the video, not treated as an exact match. See first-capture.log and reel.log. The final job retains native fixture checks for every case and compares each included row as JSON. No additional attempts.

From the repository root with the preserved private stage and a fresh output path, the recorded final command was:

```sh
timeout 450s bash -ec 'node tests/B16929/capture.mjs; python tests/B16929/reel.py'
```

One 720 × 1280, 30 fps, 360-frame phone preview. Decoded frames at 1, 5 and 9 s checked against the three generated cards and inspected visually. Both streams start at zero and last 12 seconds. Each decoded stereo block correlated above 0.99985 with its uncompressed original. The 339,537-byte preview remains local for private review; this branch includes only test code and text evidence.
