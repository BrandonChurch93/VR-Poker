# B16774 — The same can under two pressure histories

In the second setup the purchased can is visible at [lift](seat/lift-1914.png), [catch](seat/catch-2002.png), [release](seat/return-5824.png) and [in flight](seat/air-5830.png). The first setup loses the can at [the same release tick](seat/original-return-5824.png): the single omitted at take woke briefly at 2781 and the original claim was canceled. This is a real limit, not an off-camera return. The catch also shows fingers intersecting denim. These are visibility checks, not a physical grip pass.

See the [two inventories and camera procedure](seat/README.md), [original named V3 view](v3/README.md), [clean source and asset manifest](source-manifest.json), [image blob IDs](images.blobs) and [checksums](SHA256SUMS). Each file is a whole unmodified canvas PNG. The alternate seat direction below uses film 16 at 960×540. Counts show absolute changes in at least one RGB channel inside the projected can bounds, not a segmented area. Times are completed ticks; world state and renderer frame tick are one later.

| Tick | Label | ≥12 | ≥40 |
| ---: | --- | ---: | ---: |
| 1914 | Lift | 2771 | 2465 |
| 2002 | Catch | 2053 | 1499 |
| 2070 | [Rail](seat/rail-2070.png), partly behind fingers and glass | 289 | 190 |
| 5824 | Original, no model | — | — |
| 5824 | Alternate release | 1655 | 1305 |
| 5830 | Alternate in air | 2616 | 2028 |

Dec 21, 2026, America/Boise. Setup 10:06:35, 240 s estimate/480 s cap. [Named seat](v3/start2.log) 10:07:53–10:11:23, 300/600 s. [Monitored loss and alternate seat](seat/start3.log) 10:11:29–10:18:30, 360/720 s. One browser at a time. Each start projected 1 GiB with 5 GiB reserve and more than 14 billion bytes free. The clean render worktree stayed on 0af3f6419aff512098280419ce3f97e7a6f5c64b; the receipt uses a separate worktree. Detached tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0, 15/15 verified.
