# B16690 — replay after the focused paid deck leaves

The [unchanged test](https://github.com/BrandonChurch93/VR-Poker/blob/c9121c38cb67876fea73954efda3d0432c77162e/tests/B16690/deck.test.ts) failed on b365042efe58a2c2343f190e56eb7acac69da5d7 in the scripted case only. The [engine-only change](https://github.com/BrandonChurch93/VR-Poker/commit/b4701b247791cf9dba7925aac0f8356c904cf38c) passed all three cases and tsc --noEmit. See prep16690.log, probe16690.log and check16690.log beside this receipt.

The [script handler](https://github.com/BrandonChurch93/VR-Poker/blob/b365042efe58a2c2343f190e56eb7acac69da5d7/src/shop/system.ts#L541-L584) supplies the remaining loose order if one exists, not a physical grip requirement. A valid focus still wins. The fix only substitutes a different validated scripted boombox when the old selection is unusable. It does not change anonymous, physical or no-alternate selection.

- Two $50 deliveries, B in the left grip, A started by fingertip at tick 2666. Three $20 dart orders trigger the cap. A leaves at 4591; both tape keys stop and radio resumes at 4592 on both versions.
- Before: accepted Play 4712 emits both start and stop on A the same tick. No radio mute. Stop 4772 and Eject 4832 click A and its hinge opens.
- After: Play 4712 starts tape and hiss on B and stops radio. Stop 4772 ends both on B; radio resumes 4773. Eject 4832 opens only B.
- Physical T and lone deck (including refusal after eviction) DECK log rows together hash identically in both runs: 2bf5c0b4a2483604b9ba9d1142fa823a0675e483e653c956c48f90a300129602.

Node 20.20.2, Vitest, live byHands seed 41, no autoplay, fixed 60 Hz advanced without wall pacing, one solvent ante per case. Engine events only; no render, audio mix, full night or stock suite. Three starts including setup, estimates/hard stops 120/240, 120/240 and 150/300 seconds. Minimum free space required 5 GiB plus 1 GiB projected growth. Detached reference copy 15/15 before and after final checks. No starts remain.
