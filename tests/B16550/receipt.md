# B16550 — Where the pot ten went

**The stock pickup clock passes; first exit to home does not.** The same unowned stack.Donnie.12 crossed the table boundary while held and returned home 289 ticks later. Even from the floor event it took 187 ticks against 180. No hand caught the loose stack before the simulation moved it 1.668 m in a single tick to Vince. Whether a man could reach this loss matters: [§7](../../kit/13-SHOP.md#7-coming-back) gives unreachable objects a different rule, not a new three seconds starting at pickup.

## Evidence and clock

One [observer](observe.test.ts) on 99852cea494cc8643517859340c9c6b13539765f. It retains the setup, input sequence and assertions of [the five throws](../shop.section7-joined.test.ts#L292-L405), adding post-step reads, not a replay of the six-case gate. Scripted night.later seed 1987, autoplay, silent lengths. [Raw output](vitest.log) includes 867 consecutive post-step samples 3460–4326. TARGET confirms the selected object is the same reference at the end. In all 661 samples 3666–4326, exactly one such ID, null owner, pot spot, no stackExit stamp, physical pot worth × $10 equals the game pot.

| Post-step tick | Observation | Ticks to first stable home |
|---:|---|---:|
| 3713 | Left grip; pot activity, not a paid gift | 377 |
| 3801 | First center radius > 0.600 m after grip (0.589 → 0.615), still left-held | 289 |
| 3804 | Even the full bounding sphere clears the rail | 286 |
| 3829 | First outside the dashed insideReach polygon | 261 |
| 3876 | Left releases in air; no further player hold | 214 |
| 3878 | Wall strike | 212 |
| 3903 | landed + left_table on floor | 187 |
| 3910 | came_back on Vince; where becomes man | 180 |
| 3928 | First hand proxy overlap, after relocation | 162 |
| 4061 | First return flight sample | 29 |
| 4090 | landed on felt, asleep at pot home | 0 |

The exit predicate after grip is horizontal radius > TABLE.radius **or** !insideReach, not merely outside the pot disc. The first outbound interval does not reverse before release. Subtract one from post-step ticks to compare engine input indices; durations agree. First home means free, asleep on the table within 5 mm horizontally of homeOf, not the pre-throw position. It is exactly at home (−0.03519, −0.07208) through 4326, 142.5 mm from its original place. Its pot home is outside the player's dashed polygon; continuing to time it as lost from that alone would be wrong. Even a release-only clock expires at 4056 before it flies back. If “tosses it back” means launch rather than landing, floor-to-launch is only 158 ticks, not 187.

## Reach, contact and sound

- Only Vince remains inside the generous [six-arm outer bound](../../src/scenes/table/hidden-cash.ts#L12-L39) at first exit and release. This cannot prove contact. All six arms fall short by 3897; at floor arrival the nearest, Vince, falls short by 216 mm even with lean and finger allowances. The actual beyondSeats function stays false: it also requires rear-board clearance. The unseen exception in [bringBackStrays](../../src/scenes/table/queries.ts#L1659-L1676) is scoped to the player's pile, not a pot ten. This probe did not measure visibility, so cannot certify the next unseen opportunity.
- Minimum simulated hand gap from release through 3909: 1.008 m. The 3909 center (−1.17884, 0.003, 1.20048) is the came_back event location; the 3910 center is Vince's hold point (−0.499, 0.94, 0), 1.667723 m away. No physical catch at the floor. At 3910 the handback share is zero. Vince first looks at this ID and begins reaching at 3912; his right simulated hand first overlaps the oriented stack box at 3928. At 3940 share is one, right hand center 3 mm from stack center and gaze on You. These are [simulation hand solids](../../src/scenes/sal/puppet/api.ts) and [puppet state](../../src/scenes/sal/puppet/handback.ts), not rendered finger or eye proof.
- Each TRACE men array lists name, arm-bound gap, left/right hand-sphere gaps to oriented stack box, hold-point distance, action, gaze target, handback ID/share, right/left hand-center distances (metres, negative gap means overlap). The arm test uses the same shoulder allowances as hidden-cash without its separate rear condition.
- SOUNDS includes money.handle at engine tick 3712 with null source coincident with pot.take, not a return. No object-sourced audio or money return play at pickup, flight or landing. The chair.creak at 3910 belongs to Donnie. [Sound handling](../../src/sound/things.ts#L657-L671) explicitly excludes returned money. No listening claim.

## Decision and outcome

Sal draw pending through release, Sal open_round from 3888, Donnie turn from 3978. No pending You decision during the loss. The pot remained $80 through settlement and became $100 at 4107 as play continued. The ball cost $10 at tick 31; Sal won the $120 showdown pot at 5237, pushed at 5413. Hand 1 ended at 5533 with $790 total ($800 less the purchase); hand 2 started at 6603, deal_done 6604, five cards each and the player's row settled by 6891. These match the earlier joined scenario's end and settled ticks.

## Why this is distinct

[B15027](../B15027/pot-return.test.ts) checks eventual return to the pot disc, not the exit deadline. The later [loose-ten first-exit test](../stray-stack-deadline/deadline.test.ts) (b1858282) and [carry/re-entry cases](../held-stack-return/carry.test.ts) protect player-pile money. [B15144](https://github.com/BrandonChurch93/VR-Poker/commit/77744960) protects unseen rear recovery. None establishes an unrestricted pot pickup clock. [comeBack](../../src/scenes/table/queries.ts#L1486-L1525) uses earlier stackExit only for a qualifying floor stack of You. This ordinary pot path budgets from pickup. Do not infer that every 214-tick release or 224-tick blast interval is a deadline failure: a natural return, valid wager, held re-entry or unreachable placement requires its own exit and destination evidence. The other guides' quick returns lack a named pickup. The firecracker trajectories were not measured here.

## Execution

[Setup](setup.log) Dec 21 2026 MT 08:08:59.775–08:09:00.992 exit 0, estimate/cap 60/120 s, 17,960,235,008 bytes free vs 5 GiB plus 512 MiB. Verified pin/tree and detached VRPOKER_REFERENCE_COPY by raw blob IDs and 15/15 SHA-256; no approved checkout or install. Node 20.20.2, npm 10.8.2, Vitest 4.1.12. [Single probe](launch.log) 08:09:27.542–46.004, estimate/cap 90/180 s, 17,960,210,432 bytes vs 5 GiB plus 1 GiB. No lazy fetch. Exit 0 means retained stock assertions completed, not a pass for the newly observed clock. No stock or production edits. Raw SHA-256 6c7a275aa047f12f349b978ed3458b3a5dead8a461bef6c7584601012a57f29a.
