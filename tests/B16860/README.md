# B16860 — private-gesture handoff

Base: 6d664ebb50b5aa32eb42c97444b26cc209c44d2a. Run `node tests/B16860/check.mjs out/work/B16845-pair` from the repository root with the extracted B16845 capsule. This independent B16856-derived probe pins the paired output hashes. It opts in via a test-only visual alias transform and explicit audio arguments. The real approval register remains empty.

Measured in Chromium 159.0.8154.6, offline at 48 kHz with the native limiter, guard, panners and room. The adapter reports running at deliberate offline suspension boundaries. Repeated a synthetic witness snapshot with actual Opus/MP3 decodes. Donnie A5.13 and Sal A1.01 each interrupted at age 32 for F1.36 and 12 for F1.43. No claim of a hardware test or hearing.

The key retires on the interrupting draw. A scheduled linear gain release reaches zero in 240 frames or at EOF, whichever comes first. The new line does not wait. Subtracting a separately rendered line-only pre-room feed from each combined feed left the expected natural gesture samples multiplied by the ramp, with maximum absolute error 1.10e-7 and exactly zero after the deadline. Additional Sal cuts with only 64 and 32 frames left used only those remaining frames. HRTF and room history are separate from the source envelope: the dry difference above −100 dBFS persisted up to 256 frames on the main cuts, and the wet return continued beyond it. No attempt was made to erase the shared room.

|Cue|Codec|Feed step before → after|Final window step before → after|
|---|---|---|---|
|F1.36|Opus|.28033 → .01733|.44004 → .07574|
|F1.36|MP3|.27493 → .02421|.38970 → .06039|
|F1.43|Opus|.11933 → .00193|.17216 → .21237|
|F1.43|MP3|.17676 → .00339|.20806 → .20717|

The feed step is adjacent samples at the exact interrupt. The final window is the greatest absolute adjacent-sample difference across both actual stereo channels at offsets 384–511 after the interruption. Results agree for both speakers at displayed precision. F1.43 Opus increased in that delayed window but stayed below its prior 50 ms maximum (.32774). This is not a universal reduction in waveform slope. No nonfinite or full-scale final samples; maximum magnitude .856052 rounded. Both stereo channel SHA-256s matched the pre-change run for all 16 natural or dialogue-only controls. No approval, duplicate acceptance and late readiness produced zero starts and zero PCM.

Before the change, the native envelope check and 11 new or tightened unit cases failed. After it, native checks and TypeScript passed. B16825, B16843, B16857, B16830 and B16401 wordless checks passed. The wider run had 116 passes and two failures in B16798/follow.test.ts: the logged lookalike and explicit set cases expect behavior blocked by the base's private-key isolation. Those tests were not changed here.

The fake-clock cases include an interruption wholly between draws with no loaded reply, pause and stand-up during the ramp, detachment, leaving, scheduled expiry and onended cleanup. B16843 still compares live and capture face traces. The deterministic mixer reads logged dialogue; these private gestures never write to that log, so there is no equivalent private audio path in capture.
