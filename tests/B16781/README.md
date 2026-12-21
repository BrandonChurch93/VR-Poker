# B16781 — VR Poker spray can listening diagnostic

[Phone MP4](VR%20Poker%20-%20Spray%20can.mp4) · 632,675 bytes · 1280×720 H.264
60 fps · 48 kHz stereo AAC. **Diagnostic only; decoded audio QA did not pass.**
The single still is explicitly identified as a separate run. Neither synced
game footage nor a player change. No new recording, normalization, remix,
paid call or game build. The J3 residual failure remains open.

## Inputs

- [B16777 stereo PCM16 capture of Opus playback](https://github.com/BrandonChurch93/VR-Poker/blob/88caf4ca7ffaa292046a39b0ac4146f5bd3e2933/tests/B16777/opus.wav):
  Git 0ad134971c09b0ebc235d870ed352de5d44ee618, SHA-256
  9bb92e5fa5fe3cd3cc974aa9442282b5d47c825ebeaf3e3312dd7a8dc7134dc8.
- [B16774 rail still](https://github.com/BrandonChurch93/VR-Poker/blob/935106357ecda6d61b78e53fe821b2e805a953ae/tests/B16774/v3/rail-2070.png):
  Git 78f4d5f17deb94c7e55d631a56a731597217ac63, SHA-256
  07d1a25f5e7cfb9e1d49e663aed4c94335fae1f5217be11a3884f19e5238d0a4.
- Output Git 8f79adf43d948c119bdd249678fec20d138d7cf3, SHA-256
  6ae8f73e085ed87edfbc45a3c87bddb03f786e88b3ea0404e3eb7ff4f0cc63fd.

## Caption check

[Event times](https://github.com/BrandonChurch93/VR-Poker/blob/88caf4ca7ffaa292046a39b0ac4146f5bd3e2933/tests/B16777/README.md)
rounded to the nearest 60 fps frame. All five linked frames were decoded
from the resulting MP4 at the specified zero-based frame and inspected.
Offsets compare scheduled frame times with the event table, not AAC onsets.

| Cue | Event (s) | Frame | Frame time (s) | Offset (ms) |
| --- | ---: | ---: | ---: | ---: |
| [First press](frame-01.png) | 0.200 | 12 | 0.200000 | 0 |
| [Vince takes it](frame-02.png) | 1.051 | 63 | 1.050000 | −1 |
| [Back. No spray.](frame-03.png) | 3.701 | 222 | 3.700000 | −1 |
| [Second press](frame-04.png) | 4.117 | 247 | 4.116667 | −0.333 |
| [Released](frame-05.png) | 4.885 | 293 | 4.883333 | −1.667 |

The third cue follows the return request rather than regrip at 3.733 s.
The 89 px Lato Heavy cue is approximately 25 px at 360 px display width.
The fixed backdrop is Lanczos scaled and darkened, with no moving scene.

## Encoding and limits

One FFmpeg 8.0.1 encode: RGB24 slate frames at 60 fps, explicit video map
from the slate and audio map directly from the unedited WAV; libx264 CRF 17,
yuv420p, BT.709, AAC -b:a 320k -ar 48000, movie timescale 48000, faststart.
ffprobe: video 374 frames (6.233333 s), audio track 299,264 samples
(6.234667 s), matching the WAV presentation duration. Reported AAC stream
average 159,413 bit/s, below 256 kbit/s despite the higher requested setting.

Dec 21, 2026 MT, 5 GiB reserve plus 1 GiB projected checked at each start.
Setup 10:14:50–54 (90/180 s); encode and extraction 10:15:12–15 (100/200 s);
QA 10:15:33 (90/180 s), exit 1. The exact shape assertion for WAV and raw
FFmpeg float AAC decode versus (299264, 2) failed before the requested
correlation, silence and tail comparisons. The assertion did not print the
raw length. Codec padding is possible, not verified. No retry or second
encode. The source's reported silent return and later burst tail therefore
must not be presented as measured properties of the MP4.
