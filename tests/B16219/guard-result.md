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

## Why the reuse result is not a reversed palm impulse

The [extra sequence](palm.test.ts#L185-L202) really does include one +10 mm **hand** retreat, from index 1 to 0, after the first visible tick. During this retreat the test still required the target asleep at its landing with the same annotation, account and prompt. This passed. The actual reuse sweep then moves from 0 to 14 along −z. The target wakes on that sweep, not during the retreat. The [push rule](../../src/scenes/table/queries.ts#L1361-L1431) requires forward contact and uses the hand direction for a flat stack. The guard only skips a candidate. Neither can launch this stationary stack along +z from the advancing palm.

Matching the stack's initial center does not match the whole scene. The extra approach, retreat and waiting frames can move nearby non-money objects even under blur; the retreat occurs on an ordinary visible sample. The [flat-object solver](../../src/scenes/table/things.ts#L2837-L2896) can divert a forward step sideways around a standing object. The final +48.96375 mm x displacement is exactly six times the earlier trace's 8.160625 mm advancement. This is consistent with a sideways diversion, not proof of a particular obstruction. Once direct pushing ends, [card clearance](../../src/scenes/table/things.ts#L2666-L2806) can choose a backward or alternate free destination on the predicted side of the line. The standing-hand exclusion does not apply to flat stacks. This is a plausible way to get a +z **net displacement** without reversing the input. The log has no per-substep contact, blocker or clearance target history, so no specific collision or solver branch is established.

Separate review risk: the guard covers direct palm-to-own-pile pushes only. An obscured palm can still change the position of a non-money obstacle, which could affect a subsequent legal push or a stake already coasting. These two failures do not establish an indirect wager. Neither the solver nor the regression was changed after the run.
