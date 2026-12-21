# B16770 — Vince and the dart

[Listen to the two cases](Vince-dart-AB.mp4). This is technical listening evidence with held game stills, not motion footage, a finished loudness-normalized sampler, or a new shipping-build proof.

Only six blobs from clean 1841d91cc0d1eb01dcb197c038c31f259f23a8c5 were used: the four rough pictures and the two unnormalized guarded stereo outputs under tests/B16765. That diagnostic used the controlled J3 flight, not a full poker hand. No assertion of a clean original game render under addendum 015; this separate assembly used a clean input commit, outside-tree output and no shader join. Kit 12 §8 finished-program normalization intentionally does not apply to this level comparison.

At 48 kHz both WAV payloads are copied byte-for-byte to a zero-filled stereo float buffer before AAC encoding. Busy begins at frame 48000, free at 188800, both 90400 frames. Added silence: 1 s, 1.05 s, 1.1167 s. No new sounds, gain, crossfade, dubbing, looping of audio or retiming. The two stills per arm are held for readability; switch to T3236 is 14 video frames after the respective audio starts. The first card of each pair shows T3224 early as a label, not a timed motion sample.

FFmpeg 8.0.1, 1280×720 at 30 fps, H.264 High 3.1 yuv420p, fast start, stereo AAC-LC requested 320 kb/s (actual file-wide audio average 102253 b/s including quiet). MP4 SHA-256: 928f0b65951d3997117d18a694885cd95514b0a4505319ab3fc8d662fa2ba410. AAC is lossy. The original WAVs remain the reference.

Independent decode: 332800 stereo frames. Zero lag and unchanged first absolute −45 dBFS crossing in all four comparisons, correlations 0.999913–0.999970, peak difference below 0.011 dB. All 208 decoded frames compared to the four originals: 44 / 60 / 28 / 76 in order. Viewed decoded frames 0, 44, 104 and 132. No physical-phone test. See [probe](probe.json), [checks](check.log) and [input IDs and encoder arguments](encode.log).

## Starts, Dec 21 2026 MST

- 09:59:59 setup, 90/180 s, 17233551360 free bytes, 0.75 GiB allowance. Detached tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, 14 keys and all 15 detached manifest hashes verified. Branch switch excluded binary files under sparse checkout, so the working-path check stopped. Used the exact immutable blobs at assembly instead.
- 10:00:27–29 single encode, 90/180 s, 17162084352 free bytes, 0.5 GiB allowance. External encode.mjs invoked with Node from the clean input repo and an external output directory.
- 10:00:36–40 independent decode, 90/180 s, 17151422464 free bytes, 0.5 GiB allowance. External check.py invoked in that output directory. No additional starts or encodes.
