# B16037 · Sal and the extinguisher

[Phone listening excerpt](VR-Poker-Sal-The-Extinguisher-1280x720.mp4) · 8.5 seconds · 465,915 bytes · H.264 1280×720 at 30 fps, AAC stereo 48 kHz. This is a listening card, not a gameplay recording or a Review Stop 3 preview. Can you hear the end of “insurance” as the extinguisher goes off, then the quiet reply? Physical phone playback and human listening are unverified.

Music: [“Nile's Blues”](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100610) by Kevin MacLeod (incompetech.com), [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/). Excerpted, level-adjusted, radio-filtered, spatialized and mixed in game. The only overlapping track, identified in the retained [R mix record](../B16025/preview01.wholehand.mix.wav.record.json.gz), is credited on every frame and in the MP4 metadata.

## Exact cut

The sole audio input is the [unaltered full-hand R WAV](../B16025/VR-Poker-R-One-Whole-Hand-167s.wav), SHA-256 `9baf894ee670bf7f201a804976269855b69c7e49400f9265c318bb0e04f80fb5`. The PCM window is [2388800,2796800) at 48000 Hz, or [49.766666…,58.266666…) seconds. Its 408000 stereo frames were compared byte for byte with the WAV slice. No new take, mix, fades, gain or alignment changes. AAC is lossy.

The boundary is the end of A1.11 and the start of G4.21. Both full voice files, the exhale before G4.22 and the direct effects are inside the interval. G4.22 ends at 57.840 s, with its [last word](https://github.com/BrandonChurch93/VR-Poker/blob/3aac0ae8f17139aab6d6deba5c8840052cbc8451/public/audio/opus/voice/G4.22.json#L101-L128) ending at 57.560 s and its measured sound ending at 57.720 s. The last fan tick runs to 57.980 s; the next leather movement starts at 58.4167 s. This is not a silent edit. Beds, radio and shared room returns continue across boundaries, and their tails are not isolated. PCM16 first pair −592/−429 and last +50/+58. No claim of an inaudible transition.

Captions use [the approved script text](https://github.com/BrandonChurch93/VR-Poker/blob/3aac0ae8f17139aab6d6deba5c8840052cbc8451/script/lines.json#L14117-L14162) with the shipped [G4.21 word timings](https://github.com/BrandonChurch93/VR-Poker/blob/3aac0ae8f17139aab6d6deba5c8840052cbc8451/public/audio/opus/voice/G4.21.json#L294-L378) and G4.22 word timings. Both speakers are Sal. Frame ranges are zero-based and end-exclusive, rounded to nearest frame from the mixer event tick plus first/last word offsets.

| Cue | Words in excerpt (s) | Frames | Caption |
|---|---|---|---|
| G4.21 | 0.060–3.519 | [2,106) | The extinguisher I sell at cost. I call it insurance. |
| G4.22 | 6.593333…–7.793333… | [198,234) | That was lit. |

“Insurance” runs 2.976–3.519 s into this excerpt; blast onset is at 3.283333… s. The retained take passes its [recorded checks](https://github.com/BrandonChurch93/VR-Poker/blob/3aac0ae8f17139aab6d6deba5c8840052cbc8451/audio/records/talk.G4.21.md#L22-L39), not a hearing test. The [reply's exhale](https://github.com/BrandonChurch93/VR-Poker/blob/3aac0ae8f17139aab6d6deba5c8840052cbc8451/audio/records/talk.G4.22.md#L32-L39) remains intact and uncaptioned. No E2.05.

## Verification

[Receipt with all input hashes and timings](receipt.json) · [evidence recipe](listening.py). R's Sal portrait was used only after matching both Tripo model source hashes to the [portrait manifest](https://github.com/BrandonChurch93/VR-Poker/blob/3aac0ae8f17139aab6d6deba5c8840052cbc8451/public/assets/ui/portraits.json). The [project fonts](https://github.com/BrandonChurch93/VR-Poker/blob/3aac0ae8f17139aab6d6deba5c8840052cbc8451/src/shop/type/README.md) are Permanent Marker and Lekton Bold. No reference images were read.

Both streams start at zero and declare 8.500 s. All 255 frame timestamps and decoded card classifications matched. Worst 320×180 mean absolute RGB error 1.004 of 255. Decoded samples of both captions and the intervening card were visually inspected; all text fits. The audio track declares 408000 frames; the raw AAC decoder returned 408576 including 576 trailing padding frames beyond the presentation interval. Within the 408000-frame interval, L/R peak correlation lags were both zero, correlations 0.998897 / 0.999045. L−R RMS was 0.02505 before and 0.02469 after coding.

Excerpt PCM −16.8 LUFS, −3.1 dBTP; decoded presentation interval −16.8 LUFS, −3.3 dBTP. The short selection is not normalized to the full program target. The full WAV is −18.80 LUFS, peak-held. No second master was made.

One encode Dec 21 2026 02:14:00 MT (1.405 s, 45/90 s estimate/limit), one read-only media verification at 02:14:03 (2.610 s, 20/40 s), both exit 0 with process-group KILL limits and more than 5 GiB free. No retries, paid calls, GPU or live changes. Earlier [Table Test 40](https://github.com/BrandonChurch93/VR-Poker/blob/3aac0ae8f17139aab6d6deba5c8840052cbc8451/kit/PROGRESS.md#L353) showed G4.21 alone, 113 frames of earlier gameplay (raw and attachment); no rerender. The [B15976 listening excerpt](https://github.com/BrandonChurch93/VR-Poker/blob/f1d420d79da0987732dfdfdee0bb57382488ba72/tests/B15976/README.md) used its three starts on a different hand and passage. This is the only R two-line card encode. Do not repeat it.

MP4 Git blob `ed14085f80a831508ffc3dc932633a0674edb6a6`, SHA-256 `e22b9f892cb463e85f7459c96206c61907cab9efa1d33dc13f5f49daae1d28b7`. Receipt SHA-256 `02e1e14cd1e4e5734276720d7ab0a1793b55dcb3c133cbccdb60d268a196f6c1`.
