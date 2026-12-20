# B14887 — stopped after three failed harness runs; do not merge

Dec 20, 2026. Exact base fb08a312a129f62582215b04d46df89723c2fa95. All three commits have the same src tree 36235f00e2d8ad11839705fa45f29d115e7ffbb4 as the base. Only a new isolated test and evidence. No product finding established. No edits to gameplay, existing tests, thresholds, script or configuration. No fourth run.

## Scope

Kit 13 §§6–7 and addendum 001 §5.6–9. Existing men.counter tests bare-hand replies; table.peanutreplies prepares a release and separately a queued response. The new test aimed to link a true spill, his answer after its own line, a single throw and matched felt landing/cue to a legal one-card draw, showdown and payout. Setup: night.later, seed 1987, live, byHands, no autoplay. The test uses the planner in fingers-only mode and hand-authored joint poses. No presses, named holds, world edits or injected temper, shop action, poker move or payout. This was not physical headset testing.

## Stopping points

1. b871c9d8cf7d789e9a3dbf7676041b47be1585b0, live1.log, exit 1. Failed a test assumption: 12 instead of 36 post-line ticks looking at You. The 36-tick hold in tests/own-warning/eyes.test.ts belongs to player-directed pat/slap lines. That file explicitly expects H1.06 to address Sal, You and Vince. Typecheck exited 0 on this revision only (types1.log).
2. c98439879e0de7035d1c8786fc184f66da1cb28f, live2.log, exit 1. Block and fist warning at 1304, H1.06 from 1488 to 1700, all three listeners seen. A single spill row at 1317 before intentional pickup, no recorded flow or Donnie drink hit. At 1716, on starting the planned pickup, a combined stake/grip/view invariant failed. Still before_draw, You pending, hands both empty. The planner supplies changing gaze during a reach; the guard wrongly required the view to stay fixed even across voluntary movements. The composite failure did not isolate which field changed. No measured involuntary motion follows from this.
3. be2dd10df371fa3c795e727630c9640ae3a9128c, live3.log, exit 1. Raised swing to clear the glass and compared the world view each tick to the supplied head input after the same normalization as the hands reader. That comparison held through the swing; this run stopped earlier, on the assertion of exact warning/block equality. The shop stamped hands.fist.donnie at 1303; the first right face/fist block was 1304. These are different witnesses. src/shop/hears.ts:1563–1573,1792–1805 considers wrist proximity to the expanded drawn head before falling back to blockedBy. This does not prove a player-visible timing defect.

## Unknowns

None of the runs reached the intended pour. No measured liquid landing surface, true source hit, counter, landing sound, counter-time face clearance, hand or view independence, draw or end of hand. A spill row is not a wet-surface measurement. src/scenes/table/pour.ts:35–37,224–225,306–327 distinguishes outflow and wet ground from the shop's proximity-based reading of a spill; there is no direct fluid-on-face collision measurement. Adjacent tests not run. Each live test had a 90 s estimate and 180 s cap, with disk and clean-tree checks in the external logs. Separate whole approved-directory copy verified against its manifest and configured keys; VRPOKER_REFERENCE_COPY pointed to that copy.
