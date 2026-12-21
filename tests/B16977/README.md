# B16977 — five-cut private pack and original negative

Base fec3d08 plus only the B16973 receipt delta. No media, approval or shipping manifest changes. Run the stock command below on a fresh output path; repeat with --verify. Place copies of the five verified raw cuts and their JSON under the same temporary root in audio/voice/cuts and copies of their five canonical silent faces in public/faces for offline verification.

    node pipeline/sound/gesture-batch.mjs --list tests/B16977/selection.json --out out/work/B16977-stage

The private 635 → 640 capsule SHA-256 is 3d498807de2804e46ef36fd91e0f5bd281cce008853f35d2d4565eae081d0e6f. Individual hashes agree with B16918. The two aggregate files differ because this capsule has only five additions. The breath-only restriction on F1.12 remains.

## Preserved failure

At this commit, B16977_ROOT=out/work/B16977-stage with vitest run tests/B16977/dual.test.mjs is an intentional reproducer of a failed comparison. The extracted DUAL77 and CHECK77 rows in missing-head.ndjson retain the original failure. These are measurements and checks only, not media or WorldTakes.

Live player attachments yielded ten positives across twelve bounded gameplay windows. Both verified offline codec plans agreed with each other, including 240-frame releases for E1.03, B1.09, B6.01 and A2.07. However a private replay that merely calls worldAt and changes mode cannot find the live, non-enumerable headDrawn. It lost all twenty expected starts. The zero frame counts and duck fields in these failed replay rows are NOT evidence of clean playback. The correct offline planner already derives the active speaker's head using headDrawnAt. B16983 is the separate restoration comparison.
