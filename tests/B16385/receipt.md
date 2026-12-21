# B16385 | Live first night, partial capture

Five shipped Opus buffers started in the live desktop game. Three of those voices can also be identified independently in the saved final stereo. The last two starts are not proof of audibility: their PCM and the final browser receipt did not finish transferring.

## Listen

Play [exchange.wav](exchange.wav) with optional [exchange.vtt](exchange.vtt). Sal says “Kid, your friend doesn't say much.” The cue spans the matched source buffer, 00:04.000–00:06.435, not word timings or a retimed picture. Transcript: script/VR Poker - Script.md row D1.08. One intact turn only: Donnie's answer starts 51.952 s after Sal's line starts, and Vince's next line starts another 34.688 s later. The software-rendered visit was far below real time.

- Original interleaved float32 LE, two channels, 48 kHz, context frames [59365729, 60229729), 864000 frames, 18 seconds. No missing samples in this window. The WAV has a 56-byte header and byte-identical sample payload. No added gain, joining, resampling, synthesis, clock changes or time compression.
- Peak 0.7265954; left/right RMS 0.0382367 / 0.0394116; RMS of L minus R 0.0125473. SHA-256 WAV 3b1233cf1f2eabeacf090666e326c29cc821e6b0385b7bb9d9668b2b6d302d3d; PCM e18a9310a1ff646c0e4d16146d099b5a0cf182b709676ca88125d671e4e3f581.
- The sample rate is inferred, not read from a completed browser receipt. AudioContext progress versus generated full blocks gives 47927.48 samples/s before accounting for incomplete and discarded blocks. Full-length matches against the 48 kHz sources support that timebase. ffprobe verifies the WAV header, not the live device.

## What reached the output

The observer compared SHA-256 of bytes given to native decode with packed slices checked against public/audio/opus/voice. It recorded a start only after the native source start returned. The first progress row containing each ID and PNG tick are observations, not exact start ticks. The WebGL canvas snapshots are not synchronized video.

| Voice | First progress tick showing start | Live draw | Matched context frames, strongest channel | L / R normalized correlation |
|---|---:|---|---|---|
| D1.08 Sal | 3902 | [3806](pic-3806.png) | [59557729, 59674609) | 0.774 / 0.775 |
| D1.09 Donnie | 4202 | [3966](pic-3966.png) | [62051416, 62099416) | 0.591 / 0.867 |
| D1.10 Vince | 4202 | [4070](pic-4070.png) | [63716441, 63788441) | 0.889 / 0.799 |
| A6.23 Donnie | 4802 | [4550](pic-4550.png) | no saved samples here | not measured |
| B6.01 Sal | 5402 | [5258](pic-5258.png) | no saved samples here | not measured |

The tap branches from the final WaveShaperNode in parallel with the real destination, without replacing its connection. It is not an acoustic microphone recording. For the partial capture, audit.mjs uses PNG arrival and progress only to locate a broad search region. Initial start/end estimates in [audit.log](audit.log) are those search seeds, not measurements. The audit decodes each original reference separately for analysis, finds each channel's maximum absolute dot product in that region, then normalizes by both waveform norms at that lag. For all three recovered lines and both channels the absolute correlation at offsets of ±4 s and ±2 reference lengths was below 0.034. No claim about hearing any specific overlapping effect.

## Scope and limits

Pin a8dd5ed500cfca3a0bcc298665adf6ec59ed7639, tree d4805c80a7cc901873487f1260fa5bbea83142f9. Start 1 setup 05:49:40 MT, 4 min estimate / 8 cap, 9094991872 bytes available; isolated 15-copy checks, parts, public and config. Start 2 05:49:57, 23 min estimate / 46 cap. [Stock embedded build](build.log) completed before adding diagnostics. Only the loopback HTML response was instrumented; no bundle, stock test, product, face or audio assets changed.

One browser visit: mode=live, tier=rough, preset=night.first, seed=16363, w=640, h=360, captions=1. Browser click on Sit and one browser keypress A after the observer exposed You/ante. No scripted game actions, stepping, fake audio or forced lines. The final isTrusted flags, exact key tick, decode times, final drawn report and error array were not recovered. At tick 5402, [visit.log](visit.log) shows 1350 draw observations over 1773.859 audio seconds. The five images show live gameplay; they do not certify every animation or face curve.

The real 6344489-byte effects response was paced 1024 bytes each second; connections closed and retried, with gaps. A new response opened at 13:11:59.844 UTC, grew through the three D1 images and the A6 image, then closed at 13:17:04.988. Another opened 13:19:30.246 before the B6 image. These are server writes, not proof of client consumption or sample-exact overlap at each onset, particularly D1.08 near a retry. No uninterrupted-transfer claim.

After the intended tick-5550 cut, the tab was backgrounded to drain queued POSTs, then refocused. Last logged progress was tick 5402. Transfer stalled at frame 65979008 exclusive (4024 complete blocks across seven spans); the final receipt, sent only after the queue, never arrived. The visit ended at 06:28:23 MT without replay, before the 06:35:57 cap. The idle loopback listener had an independent 2550-second timeout. Missing data are not silence. Start 3 was offline audit only, 06:28:25 MT, 5 min estimate / 10 cap. The raw block spool stays local; the selected continuous WAV, five PNGs, listener log, observer, audit and hashes are retained here.
