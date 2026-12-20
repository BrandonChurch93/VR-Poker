# B14835 — Vince loses the paid beer's identity

Base 802f114e207b3ee382032ad9355de4de2dd112cf. Test only. First attempt, 2026-12-20 22:08 UTC. No render, runtime changes or changes to existing tests.

Run from the checkout with the verified external reference copy configured:

    ./node_modules/.bin/tsc --noEmit --pretty false
    ./node_modules/.bin/vitest run --maxWorkers=1 tests/beer-source

TypeScript passed. Vitest exited 1: 5 failed, 5 passed in 47.72 seconds. Soft assertions report both the source at spill and the subsequent answer without masking either. The three still-held paid bottles got the wrong answer. The two paid releases got the right answer but lost attribution before release.

| Source | Spare | Drop after hit | Hit | Response | Observed | Expected answer | Result |
|---|---|---|---:|---:|---|---|---|
| Case | None | No | 2100 | 2306 | Dodge | Dodge | Pass |
| Case | Felt | No | 2100 | 2306 | Dodge | Dodge | Pass |
| Case | Right | No | 2250 | 2456 | Dodge | Dodge | Pass |
| Case | Right | Yes | 2250 | 2456 | Dodge | Dodge | Pass |
| bought.1 | None | No | 1160 | 1374 | Dodge | Take bought.1 | Fail |
| bought.1 | None | Yes | 1160 | 1374 | Dodge | Dodge | Fail at spill only |
| bought.2 | Felt | No | 1754 | 2029 | Dodge | Take bought.2 | Fail |
| bought.2 | Right | No | 1904 | 2110 | Dodge | Take bought.2 | Fail |
| bought.2 | Right | Yes | 1904 | 2110 | Dodge | Dodge | Fail at spill only |
| Script comparison | Felt | No | 1060 | 1374 | Take bought.1 | Take bought.1 | Pass |

Night.later, seed 1987. All nine physical pours tip an actual bottle with the left wrist at temper 2. The case controls use an empty hand to draw the sealed bottle and a held opener to remove the cap. The paid controls use game shop deliveries. No separate paid order exists in the first case control. A spare, where present, is bought.1. Drops are requested 90 ticks after the hit; the grip is checked again when Vince responds. Only the last row presses a scripted use.

All physical spills named the correct bottle, wet Vince through hit + 480 and produced a single liquid.poured sound and hands.drink.vince event on the hit. On a second read of that tick using independent work memory, poursHeard returned Vince with null order even for bought.1 and bought.2. For still-held paid pours the confiscation list and kept list stayed empty, the paid bottle remained in hand rather than away, and no temper.vince.3 answer pointed back at the hit. No spare was taken. The test follows the whiskey suite's 1050-tick observation window, not a hand-boundary replay.

At this base src/shop/hears.ts:1416–1419 restricts order attribution and item use to whiskey. Beer takes the anonymous splash branch at src/shop/system.ts:1136–1139. This drops the UID before the physical grip recheck in src/shop/laststep.ts:128 and 148. The scripted comparison cannot establish physical attribution.
