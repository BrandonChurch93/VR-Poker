# B16012 · Dart clatter belongs at floor contact

[First red](https://github.com/BrandonChurch93/VR-Poker/blob/999d72f5042e13ba6802770350d56164dc14e515/tests/B16012/red.log#L14-L28) on P b77881f3bf6f14286ebb38533b6c5f55719c441f. [Second green](green.log) on its [product child](https://github.com/BrandonChurch93/VR-Poker/commit/42dd7a2b4e2e46f6c2491e4994bd68a4a1108308). Same [fixture](floor.test.ts) blob 965e698025765fa954df39ecd19b219b4ba3417c. No changes to the shop order or gameplay inputs. The separate 98a2b6b draft was never tested and is not for integration: it repeats a sound name in the inventory reader's scan.

One buy press at 30, two in-game stacks spent at 31. A scripted right hand took bought.1.3 and released it stationary at [1.15,1,0.9]. No object assignment. Compare the first qualifying floor landing against the emitted sound, not later motion. At tick 1297 the contact was [1.15,0.006,0.9] m, speed 4.4145 m/s.

| Start | Sound position (m) | Error | PGID | Wall / estimate / cap |
|---|---|---|---|---|
| 1 | [0,0.02,0.3] | 1.297188 m | 13525 | 10.326 / 90 / 180 s |
| 2 | [1.15,0.006,0.9] | 0 m | 15335 | 10.315 / 30 / 60 s |

Both: one darts.bounce at tick 1297, source floor, gain 0.949205, take 1, rate 1. One ante accepted at 1298, deal at 1598. Event evidence only, not a speaker or headset check. Sparse preparation PGID 13047, 0.404 / 45 / 90 s, 15/15 external archive matches, 17 GiB free before each run. Logs omit terminal formatting.

`node_modules/.bin/vitest run tests/B16012/floor.test.ts --no-file-parallelism --reporter=verbose`
