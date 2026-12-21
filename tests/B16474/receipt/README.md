# B16474 · What reaches the native graph after a spray retry?

Measured: the still-held stream resumed at its elapsed phase and produced stereo PCM. The released stream reached the same native decode but did not start, and its observed output was zero. No product defect demonstrated on this path. This is the isolated stream, not a claim that the entire room or the initial burst was silent.

Base fc1164091fe81c60d171cccecaf7be814e37b436, tree ed27f115904c118d0cd3e9efc32c6a6f084fde55. Test-only commit ebacd82963734baa773832b8915f25e15a55ac51. Native Chromium 159.0.8154.6, AudioContext, default production limiter on, no clock or device replacement.

## Measured

Each independent case delivered order bought.1 for 20 in-game dollars at tick 229. The shop wrote spray.stream at tick 613. All three cases decoded the shipped Opus piece to 240,000 frames, 48 kHz, stereo. The observation started 250 ms after the player's first loaded observation and ended 1.75 s after it. Each window contained 71,936 contiguous whole stereo frames; partial blocks at the edges are excluded. Peak is maximum absolute channel sample; RMS is per channel, both in linear sample units.

| Case | HTTP | Loop source draw / offset | Peak | Left RMS | Right RMS |
|---|---|---|---:|---:|---:|
| Healthy control, required first | 200 | 614 / 0.50 s | 0.206421 | 0.045979 | 0.028333 |
| Still held | 503 × 3 then 200 | 719 / 2.25 s | 0.197943 | 0.044648 | 0.026460 |
| Released | 503 × 3 then 200 | No start | 0 | 0 | 0 |

In both outage cases the production player skipped the failed file first. After the stock cooldown, the loader's broughtBack API returned it to waiting. The player observed one pending file at tick 645. At tick 661 the held one was still pending; release had written a stop at tick 660, clearing the other wait. Successful HTTP responses arrived after 1.209 s each, rounded, and both files were observed loaded on tick 719. Pre-recovery windows had zero peak; the runner also checked source counts over two seconds of subsequent draws. Only the continuous action started. Its offset was 0.5 + (719 − 613 − 1) / 60 = 2.25 s within the 0.5–4.5 s loop.

## How to interpret the proof

- The harness uses the shipping createLoader, createPlayer, stock manifest, probe, direct shop purchase, settled hand fixture and original shop event objects. Real elapsed time paces the 60 Hz steps. The server binds to loopback, faults only the requested Ogg and returns unmodified bytes after the delay. No clock override or generated audio. The fixture calls demand for preloading without the background queue and invokes broughtBack directly; it does not prove browser navigation or BFCache behavior.
- The browser hashes the manifest and the exact input of native decodeAudioData. It checks the resulting AudioBuffer against the one held by the loader, including in the no-start case. A transparent start observer forwards the original receiver and arguments and records exact source identity, time and loop bounds. The independent zero-output worklet reads both channels from the final WaveShaperNode after master and limiter, in parallel with the untouched destination connection. No PCM is written or saved.
- The first control attempt correctly rejected mixed output: nine extra one-shot starts from menu.tap, shop.under, shop.slide and spray.burst. Its source and log are retained. The final input passes **all** original stream rows including stops on a stable array, logs excluded non-stream rows and checks original object identity. It still rejects any extra source and does not subtract or filter output samples. The mixed attempt's PCM is not stream evidence.
- Unknown: physical speaker output, perceptual loudness, headset behavior, other codecs, packed delivery, other tools and a full game's combined mix. The test uses headless native Web Audio; it does not establish what a person heard.

## Reproduction and provenance

From the repository root with the pinned dependencies, local Chromium and a verified absolute VRPOKER_REFERENCE_COPY, run `npm run typecheck` and `node tests/B16474/run.mjs`. The runner bundles to memory and runs control first. All launches checked at least 5 GiB plus 2 GiB projected free before typecheck, bundle and native tests. Minimum measured 16,366,243,840 bytes. No install, image renders or external service needed for the test.

December 21, 2026, America/Boise. Logs use UTC. Three starts with no overrun:

- 07:39:53 setup and review, estimate 5 min / stop 10. Clean checkout, unchanged package and lock, detached reference manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0, 15/15 hashes and stock reference check.
- 07:41:11–07:41:35 estimate 3 min / stop 6. Typecheck passed; control exit 1 before retry cases. start2.ts.gz preserves the initial driver; runner and worklet identical.
- 07:41:55–07:42:47 estimate 3 min / stop 6. Typecheck and all three native cases passed.

SHA-256 values (logs and initial driver after decompression):

- public/audio/manifest.json: 82f6f9575137270e0d1c84360208fa6b4160b336a1e2653987e8949b7107866f
- public/audio/opus/sfx/spray.stream.ogg: f89c2441bb48676191890f43c53e48e4d4a00dfbf2407097c057fc32baaf2f78
- 74setup.log: 50705d1b6207927dff42c08879f1b9bbbd9e0302e296ab4f675b0b4fc38fcb7b
- 74native.log: 08bc44d512e52452621ef369d5f782463a2157fd7415c12e643139e48c755927
- start2.ts: 4dfc637570aa75ed4c88bdc72924ef58a27f8020fb4b6a5541c567599eacdea0
- 74final.log: ed50c3c65782b75a8cfb68b5cdfb84fea693d9ff747e6e9736f3ce48b3751320
