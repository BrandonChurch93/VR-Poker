# B16856 — joined gesture / speech boundary

On 9ffb52bc7e4709700c66e5db3bb9bac4b0b6320e, run `node tests/B16856/check.mjs out/work/B16845-pair` with the extracted B16845 pair (capsule SHA-256 pinned in check.mjs). It requires a fresh private output path `out/work/B16856-private.wav`. The two 2-second excerpts are the unscaled Opus final stereo mix, F1.36 → Donnie then F1.43 → Sal, each with 100 ms before onset. Keep this file outside Git.

Chromium 159.0.8154.6, 48 kHz native OfflineAudioContext, one render at a time. The real joined player used its worklet limiter, guard, panners and room. A stereo tap routed final output, pre-room voice feed, dry voice bus and room return to separate channel pairs. The test reports running state at native offline suspension boundaries. It injects witness snapshots and fixed mouth positions, not gameplay or hardware. Visual aliases are explicitly supplied in memory; audio acceptance is passed only by argument. Input cuts are the real B16845 dual encodings, not the B16847 listening compilation.

For each codec and ID: no approval, duplicated approvals, and readiness missed on first draw produced zero starts and all-zero samples, even with a repeated draw. Natural playback started once; F1.36 decoded 66,240 frames and still owned its key at tick 76 beyond the 72-tick expression. F1.43 decoded 30,240 and had released it. Each interruption started exactly two voices in total; another man's line also stopped the gesture. No samples clipped or became nonfinite. Maximum final absolute sample 0.856052. No hearing or intersample-peak claim.

F1.36 was interrupted at 32 ticks (25,600 frames); F1.43 at 12 (9,600). D = Donnie A5.13; S = Sal A1.01; N = natural end. Each speech-only control was rendered separately with the identical timing. Feed/room and output residuals subtract that control (for N, silence); the nonlinear output difference is not an isolated stem. Feed delta was zero after every boundary. Dry delta above 0.00001 ended immediately on interruption; natural dry residual lasted 64–461 frames.

|Codec|ID|Case|Feed jump|Output jump|Peak|Room frames|Final frames|
|---|---|---|---:|---:|---:|---:|---:|
|Opus|36|N|.00005|.00094|.63769|11905|12337|
|Opus|36|D|.28033|.44004|.85605|32243|32676|
|Opus|36|S|.28033|.44004|.66780|32243|32675|
|Opus|43|N|.00006|.00022|.48217|10715|11147|
|Opus|43|D|.11933|.17216|.85605|29017|29449|
|Opus|43|S|.11933|.17216|.67378|29017|29449|
|MP3|36|N|.00002|.00087|.61475|11517|11949|
|MP3|36|D|.27493|.38970|.85605|32000|32432|
|MP3|36|S|.27493|.38970|.61471|32000|32432|
|MP3|43|N|.00001|.00019|.44144|10584|11016|
|MP3|43|D|.17676|.20806|.85605|27250|27682|
|MP3|43|S|.17676|.20806|.62166|27250|28399|

Feed jump is the absolute adjacent-sample difference across the boundary. Output jump is the largest such step in either actual final channel 384–511 frames later, spanning the delayed transition. Peak is the final mix maximum. Tail frames count to one past the last sample above 0.00001 (−100 dBFS) after the boundary, not continuous audibility.

The gesture cancellation in player.ts calls `end(v, 0)`. On F1.36, the delayed step exceeded the prior 50 ms maximum (.11595 Opus, .13167 MP3) in both interruptions. This immediate cut poses a click risk despite the absence of clipping. On F1.43 the corresponding steps were below their preceding 50 ms maxima. The disappearing dry signal does not erase room history: after 50 ms the largest final residual on interrupted F1.36 was .03762. No runtime change was made.
