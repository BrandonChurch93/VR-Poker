# B15748 · Offline wordless voice admission

The [validator](https://github.com/BrandonChurch93/VR-Poker/blob/0bf9c5060ac8be093d4908696075d5e79af1d363/pipeline/faces/wordless-admission.ts) compares one F1 id across the script, both manifest records, codec readback reports, shipped Opus timing metadata, the face index and the actual face JSON. It returns a frozen scalar record or a refusal reason. The CLI reads from the repository root and writes only to stdout; a refusal gives exit status 1. A metadata match cannot grant approval, verify listening quality, install a gesture fallback or establish playback.

The [fixture](https://github.com/BrandonChurch93/VR-Poker/blob/ca85229224665ba4d7db6e9c4311e341750ec921/tests/B15748/admission.test.ts) uses F1.45 under its own identity, disqualifies F1.17 and missing F1.43, and exercises conflicting metadata and failed checks. Constructed public raise and free-fold events go through the real witness and wordless readers. The original F1.43 file contributes its eye squint on each edge and the unvoiced row makes no request, log entry or sound event. These are controlled event tests, not observations of an entire game.

[Raw start 1](B15748-1.log): 6 passed, numeric RC 0, 6.01 seconds elapsed including npm startup, 3.63 seconds Vitest. Estimate 30 seconds, limit 60 seconds. SHA-256: 2ddb32561a677c917fb0b3aea9d6675c30fd6c4e54a32bb6f3f7c516738dd368.

Only this fixture ran. No CLI launch, audio decode, bake, generated map, production runtime edit or service call. F1.43 remains unvoiced.
