# Thursday · Test Talk timing comparison

Play **Thursday.mp4** on a phone in portrait, preferably with stereo headphones. Listen for Vince’s “Handled.” and Sal’s “And the other thing?” before comparing the unchanged timing of “Also handled.” These are two complete 14-second captures, not voices isolated to different ears.

- 00:00 A: D1.m07 direct. 00:14 B: same six-line shuffle with Sal’s first voice held 1.2 s. No lead-in or tail removed. End 00:28.
- Both traces show the same 14-second local axis; the amber one is playing. Each bin represents 50 ms of actual stereo peak magnitude, compressed visually with exponent 0.55. Neither level nor panning is changed in the PCM. No new performance, music, game picture or lip animation.
- Native stereo source: sibling B16786 at 57e6941338c1004eed3d94ae011c2bf4e9a55c00, D1.m07-opus-{direct,held}.wav and measure.log. These are existing game-player listener captures from Opus, not another run. Source SHA-256s and the byte-joined stereo PCM digest are in phone.log. AAC delivery is lossy.
- Fixed transcript D1.42–47 checked against script text and spoken fields. Test Talk faces and colors come from tools/lib/cards.py. The highlighted word uses the mean of the left and right listener word boundaries from B16786 (not the audio scheduling tick), nearest 60 Hz frame. marks.json gives both sample offsets and the highlighted frame interval, inclusive in and exclusive out, relative to start of movie. Largest rounding distance: 383 samples (7.98 ms). Very short gaps may lie within a single display frame. These are recorded marks, not a claim that acoustic tails cannot overlap.

## Receipt

1080 × 1920 AVC, 60 fps, BT.709, stereo AAC at 48 kHz. The MP4 presents 1,680 frames and 1,344,000 stereo samples from time zero through exactly 28 s. The 1,314 AAC packets cover 1,345,536 samples (28.032 s) including 1,024 skipped priming samples and 512 end padding. Raw FFmpeg decode after initial skip produced 1,344,512 samples (28.010667 s); the final packet presents only 512 of its 1,024 samples. The extra decoder padding is not part of the exchange.

All 1,680 decoded PTS checked. Speaker bars and underline positions checked in every decoded frame against the timing plan; decoded.png shows eight samples. Four peak cross-correlations against corresponding PCM ears and passes at zero lag, minimum zero-lag Pearson correlation 0.9999785. Decoded peak −1.344 dBFS; 4× oversampled estimate −1.324 dB, zero clipped samples including decoder padding. This is a technical diagnostic, not a subjective listening verdict or a production change.

phone.py records the assembly and checks. It requires local Pillow, NumPy, SciPy, FFmpeg, ffprobe and this git tree with its sibling B16786 files. No generation or network service is involved in composing the diagnostic. SHA256SUMS covers the receipt, code, output and checks.
