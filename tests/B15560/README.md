# B15560 · Held-fan desktop visit

Test child only. No execution or gameplay claim. The supplied [AN seal](pin.json) is for clean a8a913b2f693fa6457d2bd72a0e411378548e47a, not this test branch. The [B15556 build inventory](https://github.com/BrandonChurch93/VR-Poker/tree/1296700d16e20162f627b879948b66e6833714e1/deliver/looks/B15556) is sorted by relative path. Its 128 rows total 143,860,373 bytes. The visitor checks all file bytes, index, count and TSV digest against the independently mounted pin before opening the browser. A later build requires a separate reviewed pin and explicit authorization. Do not build or serve the test branch.

## What differs

The [three-attempt AJ route](https://github.com/BrandonChurch93/VR-Poker/tree/dee8e543f12af4332860a47cf49bf8207f72ae21/tests/B15534) used Space without cards, two digit marks and D, with Help only for Leave. This is not another Leave trial. The [older swap visit](https://github.com/BrandonChurch93/VR-Poker/blob/a8a913b2f693fa6457d2bd72a0e411378548e47a/tools/lib/gate-runs/0fb961bf5/visitor-swap-two/run.txt) picked up after the check. The [guide test](https://github.com/BrandonChurch93/VR-Poker/blob/a8a913b2f693fa6457d2bd72a0e411378548e47a/tests/hands.mouse-guide-draw.test.ts) starts from a preset, steps the engine and opens Help during the draw. Here the right hand holds all five while the watch is lowered and the left hand checks, before the draw.

## One natural sequence

1. Sit once on the local live page, seed 1987. Require a hardware frame and the first player's ante prompt. Press A. Require the unraised first turn and a $40 pot.
2. With both hands empty, W then H; wait for withdrawal. Hold the middle card, F once, inspect the named hand, W down, K once with the mouse button still held. Require the actual check and unchanged personal cash. If raised before the draw, call only a new debt on a fresh turn.
3. At the draw, Tab then mouse up; use the left hand to take just slot two. Slide past the line, release, move clear. Require exactly one replacement in that slot, the other four unchanged, the fan retained, the new name withheld and the next betting prompt. Tab back and set down on the near felt. Answer this prompt once with A if owed, otherwise K. End before collection. No payout, Leave, headset or public-site verdict.

Use trusted keyboard and pointer actions, no reload, input retry, state write or simulated clock. Existing page state, mouseAt projection, renderer and DOM observations only. Observe focus, absence of autoplay/context loss, $800 conservation and draw-question starts on sampled live frames. A question already underway may finish. Frame sampling cannot establish every simulation tick or prove audio played.

## Execution boundary

Adapted from [B15534 visitor.py](https://github.com/BrandonChurch93/VR-Poker/blob/97063b688caebd0671078ae994e87003f4f454dd/tests/B15534/visitor.py). Requires separately reviewed supervisor and receipt reader, child scratch /tmp/b15560, /game, /gate/pin.json and monotonic VISIT_STARTED. The supervisor must verify the externally approved pin file digest. Estimate 165 seconds; reserve at 273 seconds, supervisor 275, hard ceiling 295, one T4 and no retries. Require more than 5 GiB free, result with done true, no errors, and four original priority images read, checked, pulled, exchanged. Review visibility by eye separately. A partial output is not a pass.
