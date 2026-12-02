# Sal's reach to the pile and to the player's money (the lead, B108)

Written by `reach_measure.py`; do not edit by hand. Nothing is built from it and no target is moved. MEASURED unless marked.

## (a) The three limits of his reach, and whose they are

None is a number of the kit or of the config (STATED: `config/showcase.json` and `kit/` were searched for a lean, a twist of
the trunk and a shoulder's reach; the only near key is `faces.live.shoulderMaxDegrees` 20, the turn of the shoulders to a look).

| Limit | Whose | Where | Why it is that number |
| --- | --- | --- | --- |
| Lean 22 degrees | this folder's own | the largest `lean` of a pose in `actions.json`; the rule under it is `rules.railHoldsBellyDeg` (spine_1 0, spine_2 4 degrees) | his belly is 0.009 m from the rail at no lean; the two lower joints of the spine turn no further and the chest takes the rest |
| Twist 12 degrees | this folder's own | the largest `twist` of a pose | no check limits it |
| Shoulder forward 32 degrees | this folder's own | the largest `fwd` of a pose | no check limits it |

## (b) Hips off the chair, lean 22, shoulders forward 32, both hands

The hips' move forward at which both wrists reach their place. The rise costs reach at a held lean (the shoulder goes up, the
place stays on the felt), so the least move is forward with no rise. UNKNOWN: how high the hips must go for the trunk to pass
over the rail; no check was run with the hips moved (the solver has no key for it; the place was moved toward him instead).

| Place | Short now, hips on the chair (m) | Hips forward, no rise (m) | With a rise of 0.05 | 0.10 | 0.15 | 0.20 |
| --- | --- | --- | --- | --- | --- | --- |
| the pile's far edge | 0.309 | 0.32 | 0.333 | 0.355 | 0.386 | 0.426 |
| the pile's middle, from above | 0.149 | 0.16 | 0.171 | 0.194 | 0.224 | 0.264 |
| the player's money | 0.546 | 0.69 | 0.713 | 0.763 | 0.856 | out of reach |

The columns with a rise are STATED: worked out from the line from shoulder to place that fits the MEASURED readings (worst miss of the fit 0.0005 m, 0.0005 m, 0.0006 m).

## (c) The lean alone, hips on the chair

No lean brings both hands to any of the three. The table gives the least distance short and the lean where it is least.

| Place | Rail holds his belly (the rule as built): least short (m) | at lean (degrees) | Rail rule off (what-if): least short (m) | at lean | deepest point of him in the table stand-in there (m) |
| --- | --- | --- | --- | --- | --- |
| the pile's far edge | 0.270 | 52 | 0.175 | 68 | 0.0418 |
| the pile's middle, from above | 0.108 | 52 | 0.016 | 68 | 0.0418 |
| the player's money | 0.511 | 52 | 0.425 | 66 | 0.0414 |

Past these leans the reading of `short` jumps to 0 between two leans 2 degrees apart (with the rule: at 80, 86, 78; rule off: at 74, 84, 68 degrees), with layer points through and the trunk in the table. It is not counted as a reach; its cause is UNKNOWN.
