# B15767 · Two raises in one opening betting round

One [offline observer](../../tests/B15767/raise-window.test.ts) added to BF 570624497894a5f88d80ea0c329435096ed11d2f, yielding 0f1fb321142c02f4bc383b14ea4102ca6f5b3da1, tree 6b39f45080ea141769dd31f9d44f38ad391b99df, fixture blob 6974ab3ad739b761ea5cdbc91cfbcf1642038158. No product or asset edits. [Original output](start-1.log), including terminal formatting, SHA-256 014da396e4e9acd6a22ce22bb416a4c5a63d3edf11fc854aa7de00e97f2dd1a8.

Start 1 only, 2026-12-21 06:30 UTC: `timeout -s KILL 45 npm test -- --maxWorkers=1 --retry=0 tests/B15767/raise-window.test.ts`. Free 17,901,129,728 bytes, external copies 15/15, BF dependency lock unchanged. Estimate 25 s, cap 45 s, RC 0, 12.02 s monotonic wall (9.66 s Vitest), 1/1 passed.

## Observation

Production systems, seed 1987, first night, named scripted moves, controlled legal deck, no manual dialogue picks. The shipped list supplied lengths for 635/657 rows. On this one deal the player anted at tick 3640 and called Donnie at 4586. Vince called. Sal raised against Donnie, then Donnie reraised against Sal. Observation stopped at 5299, 180 ticks after the second marker. No drawing, hardware, playback, full-night run or repeat.

| Cue | Move | Visible since | Read next | Projected starts inclusive | Already booked speech, end exclusive | Eligible ticks |
|---|---:|---:|---:|---|---|---:|
| F1.43 | 4928 | 4929 | 4930 | 4981–5000 | Sal A6.45 4940–5001 | 0 |
| F1.07 | 5118 | 5119 | 5120 | 5171–5190 | Donnie A6.63 5130–5390 | 0 |

The observers sample commitments immediately before the actor steps. The actual [visual witnesses](../../src/faces/witness.ts) ran uncut through their 72-tick span. Sal's turn toward the player did not block his frown. No other live or pending wordless row, spacing, siren or body conflict accounts for the lost opportunity. Both spoken rows were booked before the visual marker could be read on the following tick. The second line's scheduled end is beyond this slice, not a measured completion.

The hypothetical start calculation honors the [51-tick settle and quiet constraints](../../src/faces/wordless.ts#L410-L455) and requires the cue still to be valid. The one-tick delay follows the [actor's decision](../../src/scenes/sal/puppet/system.ts#L1126) preceding [witness creation](../../src/scenes/sal/puppet/system.ts#L2029). The resulting 20 possible start positions per marker were all occupied. Maximum observed free ticks from a permitted start: zero in both cases. No voice length was assumed. Observation eligibility is not voice admission; none of the three targeted files was present and no target request, start or log resulted.

F1.12 did not occur, so its window is unknown. This result does not measure free folds, other raisers, different deals or later rounds. It neither authorizes purchases nor establishes that any trigger is universally blocked.
