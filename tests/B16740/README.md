# B16740 · Which paid dart does a controller take?

The selector did not take the first dart by array order. It took the nearest eligible dart to the stopped wrist’s projected pinch in all 20 dart branches and in the full-engine check. That choice also minimized the distance to the drawn dart triangles in both tiers and the oriented box in these observations. The other two closes selected the closer die. No product fix is indicated by this rack.

## What explains the sibling?

The full night aimed a standard left grasp at the leftmost dart, bought.1. Its carry point was (200.000,746.000,150.000) mm. Its actual pre-close pinch was (212.225,763.940,146.532) mm, across the 210 mm midpoint. At tick 1143 the trigger closed, the hand took bought.1.2, and the table confirmed that very id (grabbedAt and takenTick both 1143). These are independent measurements on a new seed, not a replay of B16737.

| Eligible id | Centre distance (mm) | Port score (mm) | Pinch to rough / film (mm) | Post-close thumb / index centres to pre-close film mesh (mm) |
|---|---:|---:|---:|---:|
| bought.1 | 21.985 | 15.985 | 14.946 / 14.946 | 22.382 / 21.902 |
| bought.1.2 | 19.858 | 13.858 | 12.633 / 12.633 | 21.200 / 8.016 |
| bought.1.3 | 33.246 | 27.246 | 27.142 / 27.142 | 32.851 / 16.163 |

The measured fingertip centres are secondary evidence, not a skin-contact or penetration test. The standard [graspPose](../../src/hands/poses.ts#L157-L161) puts [carriedAt](../../src/hands/grips.ts#L1647) over the intended centre. The unnamed controller instead uses [pinchPointLocal](../../src/hands/skeleton.ts#L288-L297) on the previous solid wrist outside recovery. [The table port](../../src/hands/table-port.ts#L487-L494) sorts by distance to centre less radius, then greater height, then lexicographic id on exact ties. [Exposed-first](../../src/hands/table-port.ts#L260-L280) is for photographs and stacks. [Hands](../../src/hands/system.ts#L751-L886) applies ownership, grip-specific reach (42 mm beyond the dart’s 6 mm radius), sheet and reservation rules before acquiring. [Table](../../src/scenes/table/index.ts#L1226-L1241) confirms and carries. The score is not a triangle query; a parallel rack of identical darts need not predict performance in another orientation.

## One paid frame, independent closes

[Code](selection.test.ts) and [final raw output](B16740-j3.log), pin 3b73a5f5f94600da188219f47a254b84106fb6a7 on edca8df729a99e8aea8b23bd44518634c69ebfeb. Sound list read. One new live night.later, seed 16740, scripted buy press 52, game spend 53 ($20, two stacks), order delivered 1022. At frame 1065 all three player-owned darts slept at x=200,220,240 mm, y=746, z=150. No controlled changes to objects, eligibility, clocks or pointer targets by id. Each branch takes a structured copy of this same world and steps production hands and table only, with fresh controller inputs; these are not 22 separate nights. The last check continues the original complete engine. No throw or release. CPU shop meshes before acquisition, not browser pixels, hardware or a claim about the user’s intent.

| Input (mm) | Left selection by x | Right selection by x |
|---|---|---|
| Standard grasp, x 200 / 220 / 240 | 220 / 240 / 240 | 200 / 220 / 240 |
| Pinch 18 above, x 200 / 220 / 240 | 200 / 220 / 240 | 200 / 220 / 240 |
| Pinch 18 above, seams x 210 / 230 | 220 / 240 | 200 / 240 |
| Pinch 18 above, x 220 and z 120 / 180 | 220 / 220 | 220 / 220 |
| Pinch 18 above, x 160 | dice.1 | dice.1 |

All closes acquired on the first trigger tick. Near seams, wrist rounding moved x by less than 0.0001 mm, so nominal midpoint targets were not exact ties. At x=160 the die scored 25.496 mm vs 37.863 for the closest dart, itself inside reach. The nearest player cash at the original rack centre was roll.You.0, 410.889 mm centre distance; Donnie’s nearby stacks appear in the aim list but are not player-owned. No cash was relocated to manufacture a conflict. Mesh distances are unsigned point-to-triangle minima, rounded to 0.00001 mm. For resting rough models the reader uses the exact part feeding the [still batch](../../src/shop/draw3d.ts#L2586-L2619); it does not expose hidden alternatives to the selector.

## Run record

- Setup 09:31 MT, budget 45 / 90 s, +100 MiB. New sparse branch from edca8df7, reused unchanged dependencies. Detached tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, manifest 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 and 15/15 hashes verified. Free space 13 GiB.
- [First measurement](B16740-j2.log) 09:32:10–21 MT, budget 65 / 130 s, +300 MiB. 9999c2d499971f9bd1d478db2faae34f247b592d. Sparse tsc passed; test stopped at the first mesh read because a resting rough mesh contributes to a batch instead of drawing individually. SHA-256 a85645e4a4707a0e81a926670a00ea2a670f84d7274045cc6136e92b5241952f.
- [Final measurement](B16740-j3.log) 09:32:38–50 MT, budget 65 / 130 s, +300 MiB. Read that exact batch part and included adjacent die closes. Sparse node_modules/.bin/tsc --noEmit and node_modules/.bin/vitest run tests/B16740/selection.test.ts exited 0, 1/1. SHA-256 0f4b70aad24c41009df4bffef5fde5dd6687e65c6f9545f8e28ea2ca8e299a55. No other tests, retries, test setting changes or production edits.
