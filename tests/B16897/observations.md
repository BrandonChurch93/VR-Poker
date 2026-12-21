# B16897 — held private audition, not for delivery

The unattenuated export failed the decoded peak gate. FFmpeg's `ebur128=peak=true` read **−0.6 dBTP** against the −1.0 limit in `config/showcase.json` (`mix.truePeakMaxDb`). The recipe stopped before the decoded card match and per-cut correlation checks. No passing verification JSON exists. Performance is unknown.

The diff from 19c3d8a to ed4f587 contains twelve new WAV cuts. Subtracting the previously covered F1.43, F1.36, F1.37 and the six Sal rows in B16884 leaves these three. F1.45 predates the batch. The F1.41 proposal already has a separate B16884 comparison and is not a new candidate here.

| Cut in audio/voice/cuts | Script direction | Card (s) | Intended audio (s) | WAV SHA-256 |
|---|---|---|---|---|
| F1.38.wav | a low whistle, impressed | 0–4 | 1–2 | d1e589c1167d1797fe06aa78aab68f30e5740c092823a0bf1ee28bd449aaab33 |
| F1.42.wav | a gasp | 4–8 | 5–5.64 | 31efaec715e9c6b0e0cd822d6a582b50486fd0928ac1097b3390ad338a01f095 |
| F1.46.wav | a yawn he tries to hide | 8–12 | 9–10.42 | 67e17a949cbe157ea525754df2a9c9578be25dde7d5f673ec412abefef685f11 |

The recipe inserts complete 48 kHz mono PCM16 cuts into silence at unity gain. The card layout check reported no shortening. FFprobe read 12.000 seconds on both streams, 288 H.264 frames and mono AAC. The failed private file stayed outside Git: `out/work/B16897/Donnie-38-42-46-Private.mp4`, 175165 bytes, SHA-256 `2c8f33f1bfd18ef6666142785c7e890851ac39d03e3b9d7dc5299e41c752e6e7`.

Three starts only: setup, sparse receipt lookup failure before encoding, then pinned receipt lookup and one encode with the failed peak check. No fourth start, no new recording, no change to production levels or ledger, and no approval.
