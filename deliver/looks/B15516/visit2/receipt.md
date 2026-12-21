# Two separate calls, one interrupted hand

Visit 2 passed. Ending the emulated XR session with a closed right controller over the betting line did not pay the call. The first desktop A paid Donnie's bet once; only after Sal raised and Donnie called did the visitor press A again. The player reached the draw on the same hand. [Visit 1](../receipt.md) remains a failed run, not reclassified.

## Run record

- Dec 20 2026, 21:47:54.371–21:51:24.631 MT. Command 11878, exit 0, 210.26 s elapsed, 250 s estimate and 500 s cap. Second start, first with the additive flag. No rebuild.
- `timeout 500 node tests/B15516/visit.mjs /home/user/workspace/out/visit2 --through-raise` on clean driver ed3147943842202727be09e28a9ef797923af426. Clean AK player ba3be675201f7ba9cd3cd32427ebede5fd1aac0c, no product changes. External approved copy 15/15, 7,261,589,504 bytes free before the visit. Site SHA-256 cf301e43cb1e5d1e555a803ad2ae8e2467dfd91d6ec19ebae6f404c11c7510db.
- One local CPU Chromium 159.0.8154.6 renderer, live mode, seed 5, rough, 896×504. IWER Meta Quest 3 emulation, calibrated controller grips, deterministic public step clock and frame pump. Not physical hardware or real-time testing. One page, one immersive request, zero missing files or recorded faults.
- [Raw log](visit2.log) SHA-256 b3a9c1df24fe5b23075ea3f67378e65ff8d3065bfde4bfdfab53957017ff7023. Each PNG's byte count and SHA-256 are recorded there.

## What happened

| Tick | Input or event | Player cash / pot |
| --- | --- | --- |
| 0, 3795, 3888 | Trusted Sit; left controller carried stack.You.14; ante booked after release. | $190 / $40 after ante |
| 4686 | Donnie bet $10. You:turn, step 11, one stack owed, no payment this round. | $190 / $50 |
| 4888 | [Stereo](01-before-loss-stereo.png): both tracked, right holding stack.You.13 across line, trigger 1, squeeze 0.923. Session ended without releasing. Runtime changed to inline only, then trusted Sit on the same page. | $190 / $50 |
| 4889–5129 | First desktop tick: hands empty, stack still across. After 240 more ticks without input, [desktop](02-desktop-unpaid.png): same stack asleep in player's pile outside line, same unpaid decision. | $190 / $50 |
| 5129 → 5130 | Trusted A down/up and one call event at 5129. First following sample: Vince to act, one stack paid this round. | $180 / $60 |
| 5310, 5429, 5618 | Vince folded; Sal raised over Donnie, putting in $20; Donnie called $10. New You:turn, step 15, one additional stack owed. | $180 / $90 |
| 5619–5859 | [Second decision](03-new-price-unpaid.png) remained unpaid through 240 more ticks without input. | $180 / $90 |
| 5859 → 5860 | Separate trusted A down/up and one call event at 5859. Betting ended that tick. First following sample: two stacks paid this round, three including ante. | $170 / $100 |
| 6243 → 6244 | [You:draw](04-desktop-draw.png), 1,114 ticks after first payment sample, within the original 6,000-tick limit. No additional player moves or inputs. | $170 / $100 |

The stereo instruction says one stack to call. The first desktop caption offers folding; the second says “Whatever happened to Lou?” and the draw frame has no caption. The arm still extends across the table. The amounts, returned stack and fresh decision come from the logged game state, not a visible dollar readout or inferred hand posture.

The driver checked $800 across seats and pot on each stepped tick with a view, all 52 distinct physical card IDs and faces at snapshots, and unchanged player card IDs and faces from the first decision through draw: 10c, 4d, 7d, Ac, Ad. The run stops at the draw, not the end of the hand.
