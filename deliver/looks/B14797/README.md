# B14797 — seated mouse, stock cutter and cigar

The first left cut is still RED. The scoped patch addresses overextension, not the blocked meeting or the table's landing decisions. The right live route passed including a real ante. The original strict right zero-motion diagnostic did not pass.

## Trees and commands

Product only: b249f17eb475b60dd7a348b3a7bd0ffba7874361, child of 180303f023ba049c1bcb9482c1a018793a11a617. This is the same mouse.ts as the one production trial 13966225eaf593b1db04b6a131243000817e6b00, blob 5744cda0f8b07cebdb8a9bdac1ffdec4c54ac892 in all three final trees. No changes to cut distance, timing constants, the game, table, or original tests. The normal arm projection now also applies to carrying the stock cutter and own cigar down, and to laying them on felt. This changes the places where the table receives them, not just their rendered appearance.

In separate clean worktrees with the configured external reference copy, run the following on each listed commit. No skips, inversion of failures, or filtering by hand:

    npm run typecheck
    NO_COLOR=1 node_modules/.bin/vitest run tests/mouse-crowding --maxWorkers=1

- agent/mouse-crowding-b14797 004291c4b490f8baa95c3ee427a6f2b4b36318ca: strict.log, 2 failures. Original diagnostic file identical to 779b5ee4d (blob f33299b2722583802a84d21ea98b5810876cde64). Left at 256.269 mm from mouth versus 50 mm maximum. Right completed the cut and handled a stack but failed zero-motion (3.436 mm cigar movement). This guide route uses the original preset defaults, not the subsequent explicit live options.
- agent/mouse-crowding-stack-b14797 a98bb1862fca7dc8fcbb9664b9202c37d8072285: reposition.log, left RED, right passed. Left retry aimed at (−.1,.37) put the cigar over chips; 12 mm movement failed the 5 mm guard. Idle right arm also reached 582.618 mm at tick 3251 while looking with Tab. Cut and ante do not override this failure.
- agent/mouse-crowding-positive-b14797 ed7f9ddead74989af2b3cc8c48efc6c633a9c7dc: felt.log, left RED, right passed. Branch name denotes the intended alternate route, not an all-green result. Left retry aimed at (.075,.37). The stack and central tests are siblings, not replacements for the first diagnostic. Do not merge these alternative versions of the same test path together.

## Observations

The original route is the mouse cigar guide, including projecting onto room.v1, looking by empty-space drag, holding E, releasing E and moving, and operating the stock items. Explicit live cases use night.later, seed 1987, byHands true, autoplay false. Normal input events only, no purchase, fixture placement, inventory edits, or injected poker moves. The right hand supplies the stock cutter and retrieves the new cigar from the box in both runs. Both hands then individually take and lay each from the felt. This does not show left-hand access to the far stand itself.

Baseline trace.log (779b5ee4d), detail.log (89239ee28 with longer observations) and trial1.log (13966225e) identify the difference. Original peak arm lengths 617.111 mm right on release t619, 622.210 mm left t2280. After projection the original detailed paths peaked at 559.999 mm. Left mouth gap was 240.893 mm before; after the patch 256.269 mm, still far too large. Cutter pickup from felt changed by 15 ticks on these routes (1804 to 1789 left, 1782 to 1767 right), with different landing locations; no repinning. live.log at a5ac2ed45 retains the initial unsuccessful camera retry: the look released the cutter. It is not credited as a successful meeting.

In felt.log the first left attempt was still too far, and T did not cut. The same cigar made.1 was moved and the same cutter taken again. This time the gap was 25.110 mm before T. At the re-lay, left opens at t2804, adjacent cutter shifts 2.747 mm at t2805, cigar is first recorded on table t2806 and shifts 47.894 mm from there by t2816. No byX/byZ push marker was seen on these watched objects. This is movement on landing, not proof of a palm shove. The test fails on displacement even though the cut and ante succeeded. Right reached 25.111 mm on its first aimed cut, with 3.436 mm initial cigar settling, no watched neighbour displacement and no observed push markers. The live test checks up to 5 mm while settling and no further movement once asleep. The original stricter test remains red.

Both central runs recorded one push_stacks of one stack and one $10 ante (stack.You.14), ending at $190 and a $40 pot. Left finished t4317 and right t3115. Minimum hand sphere gaps were +9.847 and +10.279 mm. The glass and box remained in place. Negative hand-point-to-reachOf readings include the glass, box and stacks: proximity proxies, not triangle contacts or proof of harmful movement. The per-tick minimums are in metres, with @ denoting the phase and tick; arm is remaining length, shift and settle are negative distances. The later live logs also include holder transitions and release positions.

## Original controls

Run on ed7f9ddea, unchanged tests:

    NO_COLOR=1 node_modules/.bin/vitest run tests/hands.mouse-cigar.test.ts tests/hands.mouse-two-lighters.test.ts tests/hands.mouse-two-lighters-release.test.ts tests/hands.cigar.test.ts tests/hands.cigar-reentry.test.ts tests/shop.cutter-held.test.ts tests/shop.cigar.test.ts tests/hands.mouse-drag-ante.test.ts --maxWorkers=2

See felt-controls.log, felt-tsc.log and empty-tsc.log. The two-lighter controls have their own existing fixture setup, which is not part of the live seated proof. No browser, rendering, whiskey replay or other fault changes in this task.
