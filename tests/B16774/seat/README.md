# Seated turn — same eyes and lens, two pressure histories

Engine and renderer pin 0af3f6419aff512098280419ce3f97e7a6f5c64b, tree 2777f921b242bfb9a8565c1b3566824dddb2e587. See [the first view](../v3/README.md) for the route, physical setup and pixel method. This second whole-frame view keeps the same seat origin [0, 1.2, 0.9] m and 70° vertical field of view, looking toward [−0.40, 1.04, 0.15] m instead of the left wall. This is a supplied camera direction, not a replay of the scripted head's orientation.

## Why the return can still be missing

The [original inventory](loss.json) was added at 1942. At 2780 the excluded made.48 was asleep on the felt. On 2781 this single alone was awake. Its rest counter fell from 6 to 0; position, orientation, linear and angular velocities stayed the same across these two observations. No named event or hold was recorded on the prop then. The observations establish the wake, not what caused it.

That change ends the original reservation under [the existing rules](https://github.com/BrandonChurch93/VR-Poker/blob/0af3f6419aff512098280419ce3f97e7a6f5c64b/src/shop/vincekeeps.ts). The slot does not revive when the single sleeps again. At 5824, all 48 singles were asleep but the return message had no reservation; the ordinary list was already full. This is a missing model rather than a can behind something. See [original release](original-return-5824.png) and [the corresponding model IDs](original-return-5824.json).

## Second pressure setup

Same scripted seed, same 48 supplied made.1–made.48 singles and deterministic vacant-space search, this time before step 1898 instead of 1942. The observer exchanges the first and last supplied positions before creation, so made.48 starts at [−0.31, 0.748, −0.19] rather than near the player's cards. The timing change also changes which spaces qualify. No item is pinned after placement or teleported; all continue through the table simulation. The label “stable” refers to the reservation surviving until release, not to the whole inventory staying asleep.

[Trace](route.json) gives the second supply, wake IDs across the run, release boundary and inventories. The final row labelled original-return comes from the first setup for comparison. Both releases have the same can ID, position and velocity. The second carries the reservation until the table accepts it at 5825. At 5830 the can is in flight with all 48 singles still present, 37 asleep.

For this pass, copy next.mjs and stable.ts.txt (as stable.ts) to out/work on the clean pin and set the detached reference environment as in the V3 procedure. Command: `node out/work/next.mjs trial3 film 960 catch air original-return lift return rail`. The original case was also monitored inside this invocation to trace the dropped claim. Each on-image was exported before its off-pass. There was no off-pass on the missing-model frame. No scene edit, retouch, crop, montage or model replacement.
