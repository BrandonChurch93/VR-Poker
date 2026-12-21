# B16219 — guarded palm, final run

**Red: 29 passed, 2 failed, 0 skipped.** No retry. The [guard](https://github.com/BrandonChurch93/VR-Poker/commit/d632ecf137697778e1583b570dec5be86b6a7da1) and [exact regression](https://github.com/BrandonChurch93/VR-Poker/commit/61d8492903098fcd1908b5b4c9913524cc6317ad) are separate commits on the [combined base](https://github.com/BrandonChurch93/VR-Poker/commit/e2d883495c900965f25faa0f6b50a43aad9b485e). The [pre-guard diagnostic](https://github.com/BrandonChurch93/VR-Poker/tree/02c5e2b09bc7d640050682b0b3ee46df4ba45ed8/tests/B16219) remains unchanged on its own branch.

The [run log](guard-run.log) records seed 2, live night.first, same source throughout, simulated WebXR input through session visibility events, player ante and placement by hand. No physical headset, audio playback or rendering. C/J below means controller/joints. The event log and ledger are read from the game, not inferred from stack motion.

| Route | C/J ticks | Observation |
| --- | --- | --- |
| Visible | Push 5344/5343, cross 5356/5355, settle 5365/5364, bet 5437/5436 | $190 → $180, pot $40 → $50, next Vince, one money.push. |
| Blurred | Obscured 5342/5341, sweep 5344/5343 | No displacement, wake, annotation change, wager or money.push. $190 and $40, still You. Controller felt.brush at 5349 retained. |
| Elevated blurred | Same ticks | No wager, unchanged pile and prompt. |
| Coast | Obscured 5358/5357 after the visible sweep, with an extra blocked forward step | Same landing, settlement, ledger, bet and cue ticks as visible. |
| First entry then reuse | Obscured 5342/5341, first visible 5346/5345, deliberate sweep 5353/5352 | Protected through first visible, then actual contact on the new sweep. No crossing; both failed at line 215. |

Visible and coast first readings occur on the first settled tick. The bet follows 72 ticks later, not 72 ticks after the preceding busy tick. The two reuse cases began 90 mm away instead of 70 mm. Their final position was (-.0979401393, .7433, .395656244), last busy 5408/5407, still $190, no bet. The assertion expected crossings at 5365/5364. The log does not establish why this different path ended short; it does not prove a normal resumed wager.

The unchanged table.physics (5), table.roll-glance (5) and B15028/protected-pinch (11) controls passed. Single serial invocation, 10,866,479,104 bytes free before Vitest, 200 s estimate / 400 s limit, wall 75.268 s, Vitest 72.90 s, exit 1. The chained typecheck was not reached. Log SHA-256 cb745e51da05976ba0204a0ec457c4cd6a0ec9c0adb0b11e06a09a1e581103f6.
