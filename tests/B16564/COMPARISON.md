# B16564 — live room-space listener

On the patched standalone site, a new viewer pose reached the single running native listener on a drawn XR frame with no game tick. The simulation head retained its prior pose until the next callback. This is an emulator observation of listener parameters, not of panner output, PCM, perception, hardware, frame rate or physical display.

## Original and patched traces

The [original observation](https://github.com/BrandonChurch93/VR-Poker/blob/4048df7139efd96847cea3e5a17df1f34bdda88c/tests/B16564/raw.jsonl#L7-L8) used production 3b019415c5284aa799a15e670c8e1b92620ef874. The [patched observation](after.jsonl) used [aa9f20014f2d2a0b3a55342026e4b7c5f229ff35](https://github.com/BrandonChurch93/VR-Poker/commit/aa9f20014f2d2a0b3a55342026e4b7c5f229ff35), a clean direct child of df273d87f2dba0e45af5d386f001f26a59ed7003. Different builds, not a controlled same-parent A/B; the two natural zero-tick frames also turned in opposite directions.

Both observers report the final pose of each group with two native reads a and b separated by a wait without advancing another XR frame. In each trace see lines 4, 7 (last row of live-burst-2), and 8. Position x in metres, yaw in radians. For this yaw-only stimulus forward X is −sin(yaw). Rounded numbers below agree at both reads.

| Site | Frame | Tick | Viewer x / yaw | Simulation x / yaw | Listener x / forward X | Result |
|---|---:|---:|---|---|---|---|
| Original | 2 | 0→4 | +.045 / +.23 | +.045 / +.23 | +.045 / −.227978 | Aligned |
| Original | 17 | 31→31 | −.045 / −.23 | +.045 / +.23 | +.045 / −.227978 | Old pose |
| Original | 18 | 31→35 | −.045 / −.23 | −.045 / −.23 | −.045 / +.227978 | Aligned |
| Patched | 2 | 0→4 | +.045 / +.23 | +.045 / +.23 | +.045 / −.227978 | Aligned |
| Patched | 16 | 29→29 | +.045 / +.23 | −.045 / −.23 | +.045 / −.227978 | Aligned |
| Patched | 17 | 29→33 | +.045 / +.23 | +.045 / +.23 | +.045 / −.227978 | Aligned |

Patched frame 15 had the negative viewer pose. Frame 16 reported seated, presenting, 152 draw calls and stable frame/tick across 2432 samples of audio clock advance at 48 kHz. The pre-patch interval covered 2304 samples. Neither interval measures latency in continuous playback. Neither run invoked step or its diagnostic branch. Both reported zero missing assets, external requests or page errors.

## Three starts, no reruns

- Original trace and [observer](https://github.com/BrandonChurch93/VR-Poker/blob/4048df7139efd96847cea3e5a17df1f34bdda88c/tests/B16564/run.mjs) remain on their original evidence branch. Raw SHA256 6156c1b6dee75094091ab867d931d84291dab124d169fe128725774ad89fef17, blob cf47ff91688a0831b0415e52ab9195cf3b499d5e.
- [Setup](setup.log.gz) and [build](build.log.gz), Dec 21 2026 08:15–08:16 MST. Fresh sparse worktree, verified 16-object reference copy and 15 hashes, unchanged dependency manifests, reused locked dependencies. Typecheck, 52/52 focused tests including [two added cases](listener.test.ts), then stock standalone build. Vite warned about deprecated inlineDynamicImports and large chunks. No existing test changes. Free space checked against 9663676416 bytes per stage.
- [Comparison log](run.log.gz), 08:16–08:17 MST. Only the new [external observer](after.mjs) was added after stamping and before observation. Normalizing its two identity literals produces exactly the original observer blob 2d7bf7463b369ad2373dc5fa885f4e656c720c25. Same localhost-only shipped emulator setup and stock muted Chromium. Free 14849576960 bytes at launch vs 5905580032 required.

Stamp index e0883132d43e268ec263b8526655457ac2a74ac43c0347fbe04820d56c556727, no changes, lobby still present, non-embedded. Site SHA256 6be5e591dc18d65ba26fe26abb139413ea5da8867b95fc2ab9beeb4ea7f3d760 before and after, 3917 files / 285620331 bytes.

| File | SHA256 | Git blob |
|---|---|---|
| after.jsonl | d85ed95f31fc78235586c9102416107c6c16add8697e5eb173c20de89774528d | 38d6a84ad9bba748c202fe017b075d7aa6de7bf1 |
| after.mjs | e265be4fd764f939db32f2e25ca8bc126c065e2b8e138cf93efd3576bc30ad1b | f8c56ee73e476944c73b6ae1e8e9c51eff834f26 |
