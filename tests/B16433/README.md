# Sal's guarded cash reach

Base cece056a0cf90915b5db718778a6035ee3182cf6. The isolated change is in src/scenes/sal/built/cashreach.ts and man.ts. The cash pose runs once at the same priority, behind line play. Aim the two links shoulder–elbow and elbow–index pad rather than forcing a backwards turn at the wrist. The idle hand's inward flourish in the cash answer is reduced only when that hand is free. The bilateral wrist guard runs on the solved pose; the subsequent standing-glass and money guards remain in place. No changes to table draws, simulation, sound, clips, kit, or stock tests.

## Scope and limits

This is a body repair, **not** a fix for the waiting ten. The original B16430 evidence at d904942467076dbde193ad8b4f25c5f54a91fcb2 remains RED. Its mouse-input block and event checks are used here unchanged. At 648 the drawn ten still waits at the fixed point while the pad approaches. An immediate move to that pad would still inflate the incoming jump. No such override is made here.

The adjacent-tick checks use the actual joined body, live smooth face for the mouse, stepped face for the two scripted cases. They measure both wrists, local YXZ angles, both hand joint clouds and 35 mm fingertip extensions, the two hands' skinned vertices above 50% hand influence against the standing glass, and right hand skin against standing Sal money. Money clearance uses the maximum signed component against the oriented box or upright cylinder, not Euclidean corner distance. The stock sip-glass test also checks arm/prop clearance across both tiers. These are sampled poses, not a proof for every interaction.

| Replay, both tiers | Peak left/right adjacent wrist (mm) | Minimum hand separation (mm) | Minimum glass / money clearance (mm) | Full-share ticks per tier |
|---|---:|---:|---:|---:|
| Mouse before | 97.72 / 111.58 | 11.64 | 2.27 / 69.89 | 56 |
| Mouse after | 25.33 / 39.59 | 108.94 | 2.27 / 70.65 | 56 |
| ALONE after | 57.73 / 39.61 | 109.33 | 26.26 / 63.19 | 56 |
| RUNNING after | 57.73 / 40.11 | 107.99 | 26.26 / 62.53 | 40 |

Across the six after runs, peak flex/radial/ulnar were 21.72/9.62/32.50 degrees (radial rounded upwards), full-share gap below 0.00016 mm, repeat matrix error zero. The mouse's pre-fix peak ulnar deviation was 145.29 degrees and peak full-share error 304.93 mm. Its after approach has a peak pad step of 37.6 mm, but the authored withdrawal at 764 still steps the pad 102.65 mm, and maximum joint/tip movement is 113.83 mm. Those are not wrist measurements. No transition or handoff to the bill is claimed. The unchanged stock cash test measures right wrists every fourth tick, not every tick: 38.5 mm ALONE and 56.0 mm RUNNING.

## Receipts

1. Setup and red: 92047ce93b5717aa7a873c46b9f136323e7134e6, red.log, both tiers failed as measured. Free bytes 9,716,228,096.
2. Scoped trial: trial.log, 14/14 in guard and men.salcash. Free bytes 9,715,998,720. Final production commit 23570c7d09e6157ed780a647d8b1eaed0cc4172b (redundant vector self-copy removed, stale comment updated before verification).
3. Verification: extended tests 8d1718bfa7ef442f60850d65420faa7f31cdd729. Free bytes 9,715,761,152 before typecheck and 9,715,752,960 before Vitest. No further starts.

The full typecheck (`npm run typecheck`) **failed** on the sparse tree. Raw typecheck.log: 32 TS2307 diagnostics on missing imports from the pipeline, kit/notes and tests JSON files. Nine TS7006 and two TS7053 in five unchanged tests that also have missing imports (faces.narrow-vowel-glide-lips-gap, hands.fan-hold, hands.fan-thumb, hands.lamp-chain and hands.size). Their resolution in a complete checkout is unverified. No diagnostic references a modified file.

Final serial run (verify.log, exit 0): 30/30 in six files, no skips or relaxed assertions.

| File under tests/ | Passed |
|---|---:|
| B16433/guard.test.ts | 6 |
| men.salcash.test.ts | 12 |
| scene.sal.wrist.test.ts | 3 |
| scene.sal.sip-glass.test.ts | 5 |
| scene.sal.money-top-landing.test.ts | 2 |
| B16417/catch-draw.test.ts | 2 |

    node_modules/.bin/vitest run tests/B16433/guard.test.ts tests/men.salcash.test.ts tests/scene.sal.wrist.test.ts tests/scene.sal.sip-glass.test.ts tests/scene.sal.money-top-landing.test.ts tests/B16417/catch-draw.test.ts --no-file-parallelism
