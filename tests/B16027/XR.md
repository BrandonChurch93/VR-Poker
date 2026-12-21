# B16027 · Visible immersive WebGL loss and native audio on R

**12/12 checks passed, exit 0.** One trusted Sit, one simulated Quest 3 session, one real WebGL loss and restoration via WEBGL_lose_context. The observed native audio clock stayed at 15.202667 s from the browser's delivered loss event through the delivered restoration event. The same four native loop sources and the same audio context persisted. The clock and stereo presentation advanced after restore without a second Sit.

This is not physical headset, user-permission, hearing, sound-quality or uninterrupted sentence evidence. The software browser was muted. The observed interval between the pre-request sample and delivered loss was **5346.9 ms**. The audio clock advanced by 5.3413 s across that gap. The hold starts at the delivered event, not the earlier sample. E1.01 was in the game state and a 3.99 s buffer was present, but it could have finished before delivery. An ended listener installed after a source has ended cannot report its earlier end.

## One session

[Package](PACKAGE.md) · [R inventory](R.tsv) · [observer](xr.mjs) · [37-line trace](xr/trace.jsonl) · [full run and seals](xr-run.txt) · [checksums](SHA256SUMS). Conservative start 3 after the [two B16015 simulated unit starts](https://github.com/BrandonChurch93/VR-Poker/blob/77a7d94d199d95f789f7a1bf8e8c77e65bc79677/tests/B16015/README.md). No retry.

- Exact clean [R](https://github.com/BrandonChurch93/VR-Poker/commit/3aac0ae8f17139aab6d6deba5c8840052cbc8451) tree d3a34ff4f60c0de48e1e2493ddf4e00e2af204e2. Same sealed play package before and after. No product or site edits. No publication.
- The [embedded build excludes the test emulator](https://github.com/BrandonChurch93/VR-Poker/blob/3aac0ae8f17139aab6d6deba5c8840052cbc8451/tools/build.mjs#L22-L24). Only in the isolated test browser, an in-memory esbuild 0.28.2 bundle of the repository's [emulator](https://github.com/BrandonChurch93/VR-Poker/blob/3aac0ae8f17139aab6d6deba5c8840052cbc8451/tools/emulator/xr-emulator.ts#L298-L331) provided IWER 2.9.2 stereo, controllers and the expected-loss frame pump. No permission grant or policy modification. Top-level loopback, secure, tracking policy allowed. 102 same-origin requests, all other counters zero.
- Seed 1987, 640 × 360 requested, 960 × 540 viewport. No gameplay step/reset, session-end command, fabricated graphics event, Web Audio override, separate audio branch or sample capture. Passive CDP census and native state/ended listeners. The emulator controls frame delivery; tick stability alone would not prove sound suspension.
- Same active session by object identity, presenting, document and session visible, no session end during observation. Engine hold tracked one loss, one restore, zero ends. The two attempted pumps during loss delivered no frames. The [XR-specific watcher](https://github.com/BrandonChurch93/VR-Poker/blob/3aac0ae8f17139aab6d6deba5c8840052cbc8451/src/ui/page/seat-visibility.ts#L33-L44) uses the graphics hold rather than document visibility.

## Recorded clocks

| Observation | Page ms | Native clock s | Native state | XR frame / game tick |
|---|---:|---:|---|---|
| Immediately before request | 20775.4 | 9.861333 | running | 2 / 4 |
| Trusted loss | 26122.3 | 15.202667 | suspended | 2 / 4 |
| Held pump 1 | 26263.5 | 15.202667 | suspended | 2 / 4 |
| Held pump 2 | 26654.0 | 15.202667 | suspended | 2 / 4 |
| Trusted restore | 26673.2 | 15.202667 | suspended | 2 / 4 |
| First post sample | 26843.6 | 15.384000 | running | 2 / 4 |
| Second post sample | 27024.1 | 15.562667 | running | 2 / 4 |
| Recovered census | 33154.5 | 21.685333 | running | 3 / 8 |

Delivered event interval 550.9 ms; held observations 390.5 ms apart. The pump's separate 806.4 ms measure starts at its first blocked step and stops when pumping resumes, not at the DOM event boundaries. The final census found precisely four loops, the four original objects, no observed loop ended events and no duplicates. Both original stereo stills were taken after those checks: [restored, frame 4 / tick 12](xr/restored.png) and [continued, frame 5 / tick 16](xr/continued.png).

## Process record

December 21 2026 02:08:18.516 MT. Estimate 150 s, hard kill 300 s, PGID 10873, Chrome PID 10973, inner guard 272 s. 46.115 s process incl. seals, 43.840 s through browser close. Free bytes 7405903872 before wrapper, 7405907968 before observer, 7403995136 afterward. No remaining processes in either group. Wrapper JSON lines matched the trace byte for byte.

- Observer Git blob 7344e8cefda7cd5803aa2e01978b44a8dcb0edc6
- Emulator source Git blob 29639b607261cf905accb09d5306263aa3ceb4e7
- In-memory harness bundle SHA-256 9257968edc6ce7665683d246076c2f5b81b661bbbcdf11ec249fed8ae86512e5
