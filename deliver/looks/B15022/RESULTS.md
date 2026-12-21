# B15022 · Empty hover and seated bottle control

MEASURED on 0400f69da12acf40f970f99134dcc52422129481, seed 2, engine at the player's unpaid ante, 60 Hz, no manifest (silent line lengths). No render, live site, headset or audio playback claim. All values below are simulation measurements in mm. Kept the empty regression only; no bottle changes ship.

## Measurement

The sleeve length is the sum of the two bones in src/hands/sleeve.ts. Compare **both** world wrists and both source wrists against shoulderOf(side) plus the same tick's head movement. The seat origin in src/core/world.ts stillInputs is the origin of headLean in sleeve.ts. The mouse updates the head before moving both wrists; core/engine.ts applies source.at to the systems, sets lastInputs, then advances the tick. hands/system.ts writes the rounded head before stepping both hands. The matched cases explicitly check input tick, head and displacement on every tick. The hand's palm collider and held item are naturally farther out than the wrist; neither belongs in the arm-length measurement.

Read-only cross-check, NOT a rerun: B15013 report blob 25f8c57ed2e10b12c449fc56d65dac462f9e16cb, lines 27 and 33, test blob de3590d36c126036dc34622a496257db1d4c28c9 lines 76–92 and 179–183. Tick 787 is not an empty hand. With the button down, the right hand was holding stack.Vince.14. Its zero-lean shoulder [200,1040,900] and wrist [181.4195,799.7522,328.7769] give 619.96779784 mm. Neither an off-by-one nor a palm offset explains it. B15027 tests a different paid-pot interaction.

## Logs

Empty test blob e205220e7c41d15583eaee14a559802158cf1f40: on-screen far felt [±120,740,-270], one second each pointing, E held, E released. Both source and world peaks on return, largest solved step, minimum wrist separation during return:

| Starting hand | Tab at E up | peak | step | separation |
|---|---|---:|---:|---:|
| right | no | 559.999036 | 13.99631 | 353.2661 |
| right | yes | 559.999048 | 36.66651 | 231.6440 |
| left | no | 559.999065 | 12.34651 | 348.5645 |
| left | yes | 559.999056 | 36.66650 | 233.3854 |

Both camera and world head returned to their original values. The standalone sparse run 33704 used Vitest's unconfigured 5 s default: all numerical traces passed but one default timeout. Runs 32415 and 96745 used the repository unit setting of 30000 ms (vite.config.ts:359), 4/4 empty green on each. No game ticks or assertions relaxed.

Matched bottle test blob 448434394ef6c43788f0344b142d4992717792d8 is preserved verbatim as bottle-lean.test.ts.txt, originally tests/B15022/bottle-lean.test.ts. Same projected bottle aim in room.v1 16:9, once seated and once leaned, with and without pressing. No pointer movement after alignment. The candidate only is a rejected experiment, not a fix.

| 32415 base → 96745 candidate | retreat peak | return step | subsequent button-up peak |
|---|---:|---:|---:|
| right empty, base | 559.999049 | 12.91266 | 558.437192 |
| left empty, base | 559.999049 | 35.50791 | 494.076892 |
| right holding | 815.411682 → 559.999060 | 36.80097 → 23.24809 | 814.680561 → 559.955047 |
| left holding | 764.032199 → 559.999057 | 36.66652 → 17.15520 | 772.572239 → 559.852586 |

Source and world peaks agreed. Both hands kept the bottle through all 60 return ticks. Base retreat non-active peaks R active 440.710, L active 423.234. Base outer palm collider radii from shoulder were 874.971 and 823.315, respectively. Maximum cached attachment length 127.079; the bottle centre followed the transformed attachment within 0.00007. The excess is real, not a measurement error.

## Rejected experiment

The candidate routed the whiskey bottle through the existing speed-aware arm projection throughout carry and used the in-reach served-item planner on button-up. It passed the matched cases but failed an unchanged adjacent action. Run 69767 passed the three hover tests, two bottle lean controls and six mouse-pour tests. However tests/hands.qa5-pour.test.ts yielded 0 mL, two clinks with the player's own glass and no Donnie pour instead of the base 32.57193 mL and C2.12 (55818). The bottle candidate was fully backed out before B15027. The red bottle case stays evidence, not a weakened suite test. Resolving it while preserving access to the far glass is OPEN.
