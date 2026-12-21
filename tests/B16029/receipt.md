# B16029 • Lost stack support • RED

One isolated invocation on [R](https://github.com/BrandonChurch93/VR-Poker/commit/3aac0ae8f17139aab6d6deba5c8840052cbc8451), tree d3a34ff4f60c0de48e1e2493ddf4e00e2af204e2, with only the new transfer.test.ts fixture (blob 696dd3c328a755487a17b5f15b34484df34ccf65). External B16026 archive of the same references tree 95ec20ea7b61b47760a44a7d79d0bdea3d640728 rechecked 15/15. Free bytes 5,545,922,560 before prep and 5,545,930,752 before run.

Dec 21 2026 02:07:14–02:07:17 MT. One worker, no retries, estimate 15s / hard 30s; subreaper 29s cutoff. Exit 1, all children reaped at 2.672s. Command, positions by case (gaps in mm) and failure stack in transfer.log.

Two player stacks on the far side of the line by radius. Their outlines overlap; neither middle rests on the other. Prime valid cached support, then displace the pair 5 mm horizontally; for lost support only, also raise the pair 1 mm. Neither wake pass changes position. Both free and afterReturns give the same results:

| Setup | Lower first | Upper first |
| --- | --- | --- |
| Supported | Both asleep, zero gaps | Both asleep, zero gaps |
| Lost support | Both awake | Lower awake, upper still asleep with 7 mm gap (line 42 fails) |

Six of eight passed. [Outline support for two offers](https://github.com/BrandonChurch93/VR-Poker/blob/3aac0ae8f17139aab6d6deba5c8840052cbc8451/src/scenes/table/things.ts#L644-L649) requires a sleeping lower stack. [The wake scan](https://github.com/BrandonChurch93/VR-Poker/blob/3aac0ae8f17139aab6d6deba5c8840052cbc8451/src/scenes/table/things.ts#L3275-L3304) can wake that stack after already checking the upper. This isolated state is not a replay or proof of the cause of B15987 tick 5696.

SHA256:

    7055ca62e1e5ef113f9ee6ec129db6c6ef95ef70736d3b357ea9bba48c5ad751  transfer.json
    2d62e1bc8922ac1aed32136f5fad405b17c15d8e6e877f7ddc90151b745e2ceb  transfer.log
