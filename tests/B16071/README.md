# U reaction audio: 50 browser decodes, no duration mismatch

One sandbox Chrome diagnostic decoded 25 Opus and 25 MP3 slices from [U](../B16043/README.md). The set is **24 F1 cues plus Vince's C6.21**, not 25 F1s. The 22 silent F1 acts were excluded. The [B16065 records](../B16065/result.ndjson) identify the model tag as eleven_v4 on both archived metadata records per cue. That is metadata, not a new inference from the audio.

## Measured

All buffers had one channel at 48,000 Hz. There were no failed decodes, invalid buffers, nonfinite samples or exactly all-zero buffers. Across both codecs, the lowest absolute sample peak was 0.21633316576480865 (F1.27 MP3), the highest 0.8938994407653809 (C6.21 MP3). These are linear sample peaks, not loudness or oversampled true peaks.

- Per codec: 2,732,640 frames in total, from 28,320 for F1.26 to 426,720 for F1.03. C6.21 returned 187,680 frames, 3.91 s in each codec.
- Each decoded frame count minus round(manifest seconds × 48,000): **0 frames, 0 ms, 0%** in all 50 cases. MP3 minus Opus relative to Opus: the same zero differences for all 25 pairs. A dash on an Opus row means the pair is reported on the following MP3 row.
- [Raw visible rows](raw.psv) include the browser-reported user agent (Chrome/156.0.0.0), context state, field names and per-buffer measurements. [Accessibility tree](tree.txt) abbreviates long headings; the complete rows were read from the displayed paragraphs before closing the diagnostic tab.

## What the game does with decoded length

U requests an [interactive context](https://github.com/BrandonChurch93/VR-Poker/blob/ba78d060fb91e3c572c35cbac211088c4c00a130/src/sound/index.ts#L580-L594) at the configured rate (48 kHz), falling back to browser defaults if construction fails. The game uses [native decodeAudioData](https://github.com/BrandonChurch93/VR-Poker/blob/ba78d060fb91e3c572c35cbac211088c4c00a130/src/sound/index.ts#L176-L185). The [non-loop player](https://github.com/BrandonChurch93/VR-Poker/blob/ba78d060fb91e3c572c35cbac211088c4c00a130/src/sound/player.ts#L889-L931) uses decoded duration, rate and offset, starting without a duration argument. Its manifest-based late-seek limit is specific to street sirens, not these voices. Other gameplay cuts remain possible.

This is source inspection plus an independent native decode, not in-game playback. No net excess or deficit against metadata was measured here. Equal frame counts cannot establish encoder padding, start alignment, source WAV identity, sample equality across codecs, timing of a face, audibility, quality, or behavior in another browser or headset. No LAME or other container tags were inferred.

## Record

From clean U ba78d060fb91e3c572c35cbac211088c4c00a130, [audit.mjs](audit.mjs) checked the pinned B16065 result, the [inventory](../B16043/U.tsv), all 128 hashes and lengths, and seal 3deff4590eefc49e168e074d444aae3d688678fe6de425ae37c0cf6febd8ff87. It verified the production offsets, lengths, and 50 distinct SHA256 values against both B16065 hashes. One diagnostic on 127.0.0.1:40181 served only its UI and these 50 buffers. Each index in raw.psv maps to the non-silent B16065 records in order, Opus then MP3. Each browser digest had to match before the sole decode of that slice. Every sample was checked. No playback node, resume, render, game visit, user gesture, upload, generation, install or rebuild.

21 December 2026 UTC. Host ready 09:32:01.366, closed 09:32:09.464 after the owned tab closed. Browser interval from just before context construction through close: 400.8 ms including fetch and measurement. The context began suspended and was closed. One process group, PID/PGID 14416, 60 s estimate, hard kill by 115 s; elapsed including preflight hashing 8.638178 s, exit 0. Managed Chrome separate. Free bytes 14,726,492,160 before and 14,726,393,856 after. U remained clean.

SHA256: audit.mjs b9420168ea2c7ca8bb5217cbad0f905f30c2313494c6a6f88bd541e4befed3a1; raw.psv 50fbe4cf4194a3d905865e4d23357006191380b45b4be4d760d9507c1d277068; tree.txt 34e08a7dd020862f36b17101b3d6afc376b1b0d19ae13e68000adb19e2d88047.
