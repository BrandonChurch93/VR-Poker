# B16431 · guided desktop cash throw

The hand reaches the real stack, but not on the catch frame. The $10 is visibly
unsupported at state 648 (01-catch.png). This is not a contact-at-catch pass.
One desktop session on 941db2eecb50848333d17fab2bb0849961b076eb, tree
4d9a2d1bd14d0a5c7d7c450e2491ef3970bfdbf6. No production edits or deployment.

## What moved

State ticks below are the page's next tick after stepping; an event at 647
can first be seen in state 648. Seed 16422, night.later, 1280×720. Native
WebGL2; Three's existing devtools observe event supplied the actual scene.
After GL draws, read sal.built bones from matrixWorld and match the closest
visible every stack instance translation to the tracked world center. The
distance is from index_3_R to the top center (world center +3 mm in Y,
per kinds.ts and cashplay.ts), not skin clearance. The target applies while
held; air positions before and after are for tracking, not pose scoring.

| State | Index to top center, mm | Observation |
| ---: | ---: | --- |
| 647 | 283.931 | In air; approach-647.png |
| 648 | 234.302 | Center moves 133.731 mm vs right wrist 3.405 mm in one tick |
| 655 | 179.838 | Same held position |
| 660 | 127.138 | Arm coming in |
| 672 | 26.310 | Still approaching |
| 676 | 9.947 | Last sample before alignment |
| 680 | <0.001 | First sampled alignment; no claim for 677–679 |
| 691 | <0.001 | See 02-palm.png |
| 734 | <0.001 | Still aligned |
| 735 | 2.485 | Release anchor |
| 736 | 1.702 | Last held state |
| 737 | 22.166 | In flight |

Single-step draws cover every state 634–655 and 732–738 inclusive, plus
656 and 739. No absent draw or missing stack match in the 29 requested
states. Instance 29 stayed visible and within 0.000040 mm of the tracked
center across pose samples from 634. This checks scene presence, not
per-pixel occlusion on frames without PNGs. All 16 guided PNGs had matching
hashes and identical ticks before and after screenshot. No claim for headsets.

## Input and outcomes

- Trusted mouse pickup of stack.You.14 and Shift+T at 594; hit Sal 645,
  one money_spent at 646. You 200→190, Sal 190→200; pot 30 unchanged.
  One stack at rest on Sal's pile at 766. Autoplay off throughout.
- One catch.palm cue 647, matching shipped Opus take 0, native running
  source at 648, offset zero, nonlooping HRTF at [0, .94, −.499].
  Postmix signal is not an isolated listening test.
- Separate physical pickup of stack.You.12 and pointer release at 1114,
  ante_paid You $10 at 1218, player's before_draw turn at 2112. The
  guided run passed all 12 original checks. Start/end site seals match.
- Stock client screenshot shows the table; not a clean stock interaction
  pass. Its five-second Sit click timed out while disabled; console 404
  recorded despite exit 0. Shared host misses only lobby-still.json and
  lobby-still.png twice each. Guided wait-for-ready then Sit succeeded.

## Receipts

Stock npm run typecheck exit 0 with all 2117 test TS files. The initial
sparse checkout lacked one test; restored before typecheck. Same lockfile
dependencies, detached manifest 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0,
15/15 detached copies verified. Free threshold 7516192768 bytes. Single
browser invocation 06:46:46–06:57:50 MST, Dec 21 2026. Browser log has
local paths masked. Raw input, poses, GL counts and audio in raw/gift.json.
From this evidence directory, node runner/measure.mjs raw reproduces
raw/measure.json offline. No browser needed for that readout.

runner/gift.mjs records the exact time-limited run derived from
dac33f2f8cf3e18e4908b6cb68c7862002cfd121:tests/B16422/gift.mjs.
The stock website-building client was copied unchanged alongside it at
runtime (hash in setup.log), not vendored. In addition to the pose and
still windows, after rest up to 36 consecutive single game ticks were
batched between GL waits. No event injection, world edits or automated
play. No paid usage (0/0).
