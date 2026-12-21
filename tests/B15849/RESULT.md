# B15849 · Donnie cassette file head

The 33⅓ ms seek skips program, not padding. Both files cross −30 dBFS in both channels by 24.042 ms. Both right channels peak within the first 100 ms at frame 1579, before the seek; both left channels peak in that window at 1697, inside the rise.

Inherited [B15837 pins](../B15837/only.jsonl): BM 8590d04653651f32c63ef0359f52a2b0138fc359, tree 77b6aa7e27c017620201032858ef426ba4b30f59, player e04457b699de8d17addc158227184264f4f00d06. Verified public/audio/{set}/music/tape.donnie files, Git blob then SHA-256:

- Opus .ogg 680230e4b0f5df3a1cb543e9a9a8d6411d5225ad · 33e4924cd0af2a5be571a271cc2ae8079a120c52a10362a627f805d4e3e6bb61
- MP3 .mp3 8521e3f44dcb1bd6b284d96775727cb2e1593398 · f4ecf92031c2129f0dbb264c255f08432590112b5b0b52fafb2892322ae79bc2

Dec 21 2026 MST, sole command 1.507 s wall (30/60 s estimate/limit), exit 0, free 17508405248 → 17508409344 bytes. Local git cat-file blob → SHA check → seekable memory descriptor → ffprobe and ffmpeg -nostdin -v error -i INPUT -f f32le pipe:1. Each decoded to 9,218,508 stereo frames at 48 kHz. NumPy float64 per channel, 20 log10 of RMS or maximum absolute sample, full scale 1. Zero-based half-open intervals. No gain, fade, mixer, browser or listening; the reported grouped tick 4987→4988 policy is context, not retested.

| ms | Frames | Opus RMS L/R | Opus peak L/R | MP3 RMS L/R | MP3 peak L/R |
|---|---|---|---|---|---|
| 0–33⅓ (seek skips) | 0:1600 | -20.52/-22.16 | -8.65/-8.44 | -20.88/-22.28 | -8.91/-8.55 |
| 0–50 | 0:2400 | -17.60/-18.42 | -8.41/-8.44 | -17.89/-18.67 | -8.50/-8.55 |
| 0–83⅓ | 0:4000 | -17.88/-17.30 | -8.41/-8.44 | -18.18/-17.55 | -8.50/-8.55 |
| 0–100 | 0:4800 | -17.91/-17.21 | -8.41/-8.44 | -18.20/-17.47 | -8.50/-8.55 |
| 0–1000 | 0:48000 | -19.42/-18.73 | -8.09/-7.69 | -19.67/-18.98 | -8.50/-8.13 |
| 33⅓–83⅓ (rise span, raw) | 1600:4000 | -16.73/-15.69 | -8.41/-8.92 | -17.02/-15.95 | -8.50/-9.04 |

First absolute sample strictly above −60, −45, −30 dBFS respectively (L/R frames; divide by 48 for ms): Opus 360/388, 1052/853, 1153/1154; MP3 360/418, 737/999, 1153/1153.
