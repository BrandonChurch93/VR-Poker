# Seated can sightline: down aim measured, raised aim unresolved

At the original T burst the desktop pointer had not moved from the second pickup. The hand is aiming down at the felt, not presenting an upright can. The unaltered [spray view](../B16828/spray.png) shows the sleeve, not the nozzle. This does not establish that the sleeve hides an intentionally raised can.

## Saved down aim

Read the three archived nine-state B16828 excerpts, taking the right wrist and seven preceding wrists for armEnd, nozzleOf for the working end, eyesFovDegrees and the recorded head for perspective projection. Coordinates in pixels from the top left at 1280×720 (rounded). The initial diagnostic used xrArmPose for the wrist lean flag; the observer in this folder uses built.ts's desktop headLean policy instead. Do not treat the leaned elbow estimate as an exact mesh outline.

| Input | Wrist → elbow estimate | Can center | Working end | Nozzle axis in room |
|---|---|---|---|---|
| 5353 | (862,406) → (1307,791) | (854,562) | (858,481) | (0.276,−0.699,−0.659) |
| 5953 | (858,508) → (871,1005) | (850,650) | (849,555) | (0.251,−0.622,−0.742) |
| 6839 | (858,508) → (871,1005) | (850,650) | (849,555) | (0.251,−0.622,−0.742) |

At 5953 the wrist is 402 mm along the view axis, the nozzle 481 mm. The nozzle projects only about 48 pixels from the wrist itself. Changing elbow position alone would not move that wrist. See [mouse aiming](../../src/hands/sources/mouse.ts#L1841), [held orientation](../../src/hands/sources/mouse.ts#L1951) and [B16828 record](../B16828/record.log). No product change.

## Attempt record

- Setup: detached copies 15/15, local saved views inspected. No B16828 replay.
- [sight.log](sight.log): sparse branch switch left out manifest; stopped before gameplay. Repository type check also missing imports. Restored already cached public resources and body JSONs for final attempt.
- [raised.log](raised.log): observer failed at first grip comparing archived zero against live negative zero. No raised gesture, second pickup, spray, poker or render completed in this attempt. Afterward only the comparison was corrected to use JSON representation on both sides. Not rerun.

The proposed input delta is three wheel notches then a move to NDC (−0.42,0.50) during the original 90 ticks after the second E release. The opt-in test requires the original local out/B16828 grip, spray and poker JSON excerpts, the sound timing manifest, and B16831_RECORD=1. No excerpt contains an injected position. The renderer is unexecuted. The prior grip, release, T and poker evidence remains [B16828](../B16828/README.md) alone.
