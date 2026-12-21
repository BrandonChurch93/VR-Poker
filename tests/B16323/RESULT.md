# B16323 — Joined stereo listening check

The [10-second exchange](exchange.wav) contains three voices in context. Its 480,000 stereo frames are identical to frames [192000, 672000) of the [167-second joined mix](joined.wav). No separate mix, normalization, fades, or time change were applied to the excerpt. Both WAVs are PCM, 48 kHz, two channels, signed 16-bit. This is a listening check of the joined code, not a replacement for Preview 01, a deployment, a video, or a judgment of perceived quality. Listening quality: UNKNOWN.

| Speaker | Line | Seconds in the excerpt | Whole-line level above rest |
|---|---|---:|---:|
| Vince | E1.19 | 1.317–3.197 | 16.98 dB |
| Donnie | E1.20 | 3.400–5.700 | 16.28 dB |
| Sal | E1.21 | 5.900–7.940 | 12.33 dB |

## Stock output

All five [stock checks](measurements.json) passed. Of 466 events, 346 played, with no skips or notes. The input included 383 non-silent play rows, including prior history. All 126 distinct referenced Opus files matched their Git blobs, and all 116 sources the mixer used were shipped files whose recorded SHA-256 values were rechecked. The recorded listener, reverb, tape rules and ducking were on. No source media were changed. No paid calls or credits used.

The program reached −19.21 LUFS, held below the −18 target by the peak limit, at −1.01 dBTP. Voices measured 13.82 dB above the rest. All 44 measured whole lines cleared 10 dB; the lowest, G4.22, reached 11.48 dB. This does not mean every moment clears 10 dB: 74.4% of 1,261 voice blocks of 0.4 seconds did. The stock record treats that proportion as information, not a pass gate.

Against the [earlier complete WAV](https://github.com/BrandonChurch93/VR-Poker/blob/6bf574cfae0da3ddb22a7b3e688c02a2b69689e6/tests/B16025/VR-Poker-R-One-Whole-Hand-167s.wav), 8,013,746 of 8,016,000 frames differed in at least one channel. The left and right RMS differences were −38.53 and −36.75 dBFS (sample differences divided by 32768). The [comparison output](check.txt) also gives differences within the excerpt and line windows, using the stock record's millisecond-rounded bounds. This is an aggregate comparison between builds. It cannot isolate a single change or establish that playback sounds better.

## Inputs and hashes

The joined commit was 046997a4676188e5d3a6ac71ede749528652ee55, tree 501296b9643e0049bd621eb739bfb867b371495f, parent 9bf95752767eeee7c333549b71748c4058ce982a. The [existing capture](https://github.com/BrandonChurch93/VR-Poker/blob/6bf574cfae0da3ddb22a7b3e688c02a2b69689e6/tests/B16025/preview01.wholehand.take.json.gz) starts at 2078 and runs 10,020 ticks at 60 Hz. Its gzip blob was efd7d68f7c8b8c0f04b1fc685c575e15bdedfacc. The earlier WAV blob was b07597a199f8273c17e632909cab52b081af09f1.

SHA-256:

- Uncompressed take: e941aa3db14593a135a22e379e7d273d4bbd10a6149a41477026cff3a48c8e80
- Earlier WAV: 9baf894ee670bf7f201a804976269855b69c7e49400f9265c318bb0e04f80fb5
- Joined WAV: f7cc74dbffdddfaaec13a4a93ccbbe7363f45e716ee109006c50c39890289045
- Exchange WAV: 03361eb810a1205818e5ae3a0b61b08b8a6bd66c691102ef7154e42fd6a89157
- config/showcase.json: 3d02c4f1ecc29e5f5b276bf289e4aaa58d3cf542f89f97a8852d39cd8080f591
- public/audio/manifest.json: 82f6f9575137270e0d1c84360208fa6b4160b336a1e2653987e8949b7107866f
- tools/mix.mjs: 67fa314bc507dc5910dc67c29e0b88343fba744c565f43ae57afbc65d2132913

## Execution receipt, December 21, 2026 MST

Each start and media/check component first verified 15 SHA-256 pins against the separate out/work copy and manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0. No approved originals were opened.

1. 04:47:49–50, 120/240 s, 17,597,440,000 bytes free. Stopped at the visibility check before setup: the repo is public. Project-only work branch and listening copies confirmed before continuing; no visibility change.
2. 04:48:09–49:10, 300/600 s, exact setup plus one stock mix. Free bytes: 17,597,435,904 initially, 17,261,080,576 before coverage and 17,195,937,792 before the mixer. The missing sparse-checkout radio file was read from its exact blob 47f692feac51990bc1e9ae86904b7ae25fb9a76f. Mixer ran 47.772 s, exit 0. Command: `node tools/mix.mjs --take out/work/B16323/preview01.wholehand.take.json --shipped --out out/work/B16323/joined.wav`.
3. 04:49:24–26, 60/120 s, 17,318,690,816 bytes free before extracting the WAV, 17,316,765,696 before checks. FFmpeg atrim start_sample=192000:end_sample=672000, pcm_s16le. Byte comparisons and stock record checks passed. Measurements are selected project fields from the record; no raw media sources or machine information included.
