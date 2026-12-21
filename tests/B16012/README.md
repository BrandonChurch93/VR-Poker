# B16012 · Final floor contact

Product only: [46d8ff8](https://github.com/BrandonChurch93/VR-Poker/commit/46d8ff8115d17c4e8ed3846c0fa2668520efee70), tree 593b71b608a5aa4fbfc105ed6ecced8ce1d1aa96, direct P child. The same [fixture](floor.test.ts) blob 965e698025765fa954df39ecd19b219b4ba3417c on all three starts. No further starts.

| Start | Product | First floor error | Wall / estimate / cap, PGID |
|---|---|---|---|
| [1 red](https://github.com/BrandonChurch93/VR-Poker/blob/999d72f5042e13ba6802770350d56164dc14e515/tests/B16012/red.log#L14-L28) | P b77881f3 | 1.297188 m | 10.326 / 90 / 180 s, 13525 |
| [2 green](https://github.com/BrandonChurch93/VR-Poker/blob/10426a81bf50b28a1bfb7acbe6b1aa078640301e/tests/B16012/green.log#L14-L28) | 42dd7a2, held for inventory drift | 0 m | 10.315 / 30 / 60 s, 15335 |
| [3 green](final.log) | 46d8ff8, indexed lines preserved | 0 m | 10.578 / 30 / 60 s, 17428 |

One buy press, two game stacks spent, scripted right grip on bought.1.3, stationary release at [1.15,1,0.9]. No object assignment. At tick 1297 the floor contact [1.15,0.006,0.9] m replaces [0,0.02,0.3] for the clatter. Still one play at 1297, source floor, gain 0.949205, take 1, rate 1. One ante accepted at 1298 and deal at 1598. Engine events, not speaker or headset measurements.

Static comparison before #3 (PGID 16871, 0.304 / 10 / 20 s): P vs final, 64 TypeScript files in src/shop plus systems.ts counted together. Applied shophooks.mjs noComments, STRING, lineAt and shopRoad to 138 sound/music IDs. Identical 164 literal locations, 54 play keys, 7 stop keys, 13 relay entries, road end 2076, page 51, no broken path. Not a full gate run. Only [the dart floor row](https://github.com/BrandonChurch93/VR-Poker/blob/46d8ff8115d17c4e8ed3846c0fa2668520efee70/src/shop/hears.ts#L2190-L2198) emits source floor here and supplies a copied impact. [Isolated fallback check](https://github.com/BrandonChurch93/VR-Poker/blob/ef18f4faf9a409da88bed3160567202c32f41eb9/tests/B16016/README.md) ran on 42dd7a2, not final. Do not integrate 98a2b6b or 42dd7a2.

`node_modules/.bin/vitest run tests/B16012/floor.test.ts --no-file-parallelism --reporter=verbose`. 17 GiB free before each. Logs omit terminal formatting.
