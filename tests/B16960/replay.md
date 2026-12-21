# B16960 · Why the six siren checks moved

MEASURED, Dec 21, 2026. The original pins describe 8d3dd8024aef107459ba014ec144d92a6821a6d8.
Compared that tree with 6014e28c2245da555f566378dcb454a063e066d0, not a quiet night
with a street night. No runtime, script, sound, schedule, serializer or test threshold changed here.

## Method

Two sparse checkouts, same package lock, Node 20.20.2. In a temporary Node/tsx probe,
step each tree's own startNight, night.first, capture, autoplay, one tick at a time.
Use each tree's manifest span and the same streetOff and post-step sirenDue calls as
src/capture/testing/sirens.ts. Compare serialized game and talk per step until the
first difference in each, then finish both, recording events and line starts. Report
event ticks, not the post-step world tick. For quiet and street, also chain the two
slices using the existing test projections. For injected schedules compare last ticks,
not hashes. All 12 pairs matched every non-line happening in order, omitting only
its tick: 611, 860 and 1074 per schedule for seeds 2, 3 and 1987 respectively.

## First differences

- Quiet 2: tick 66600, B12.m05 line.why ends in keys.kept, not talk.keys_hold.
  B15529 (b483f71ed2) waits for the game to resolve the keys deadline. Same 393
  line IDs, speakers and ticks. This also moves the no-span check against quiet 2.
- Street 2 and two 2: at tick 54404 Sal calls A1.01 instead of A1.02. The latter
  started at 45404. Of the 9000 elapsed ticks, 17 were extra payout holds, so only
  8983 count toward the 9000-tick lockout (0fd09e0b7e). The call ends at 54476,
  not 54480. On the street the next exchange opens with D1.124 at 54825 instead
  of D1.149 at 54829. The second pass shifts 65116/65930 to 65160/65974 (due/start);
  the first stays 26278/31236. With two injected, the second starts 54480 → 54476.
  Hard 2: B1.09 was picked at 50754 after 9033 ticks since 41721; subtracting 38
  extra payout ticks leaves 8995. Sal starts B1.07 instead at 50777.
- Seed 3: the first all-in is by ante in hand 16. Donnie now starts B5.07 twelve
  ticks later (0400f69da1). Cause/start: quiet 83856/83868, street 83812/83824,
  two 83960/83972, hard 82920/82932. The first non-line event whose time moves
  is hand 17's showdown (zero-based event 821). Both natural passes still have
  the same due/start pairs: 21782/21854 and 64821/64893. Quiet and street each
  shorten by 60 ticks against their own old reading; street remains 22 ticks
  longer than quiet. The two injected passes also end the night 60 ticks earlier.
- Two 1987: hand 20, draw turn 100384, three cards accepted 100607. The old
  A5.05 question would start at 100616. B15510 (73a6655f31) retires that
  unspoken question; A5.28 starts 100706 → 100619. No change on quiet, street
  or hard 1987. This is simulation only, not a rendering.

## Same-schedule readings

Last tick (line count), original → combined:

| Seed | Quiet | Street | Two, minutes 7/14 | Hard, every 24 s |
|---|---|---|---|---|
| 2 | 66841 (393) unchanged | 66557 (391) → 66601 (392) | 66557 (390) → 66497 (390) | 65421 (351) → 65513 (353) |
| 3 | 96371 (519) → 96311 (519) | 96393 (523) → 96333 (523) | 96541 (523) → 96481 (523) | 95543 (517) → 95503 (517) |
| 1987 | 114115 (656) unchanged | 114115 (659) unchanged | 114231 (653) → 114143 (652) | 114735 (626) unchanged |

Changed chain prefixes, original → combined:

| Seed | Quiet game | Quiet game + talk | Street game + talk |
|---|---|---|---|
| 2 | 2fe29b32ccb3d8d1 → b9b2ca9c906b6515 | d2753cde774098e7 → 1b105afcd3833da7 | 867423ec94207aa1 → f03bc9ac021ec4d7 |
| 3 | 473bf10e67bfb2cd → abe554707e24d783 | 406a05ee35220bd2 → eb5323ab6ecbad92 | 86fe12b43b10b680 → ed185cbbb7a72733 |

Quiet 3 named clock 72d188286a4d5900 → 3f0c405d0589cf5e and said
9029040b296ed1f9 → a01986d428c5b066. No named play digest changes.

## Causal controls

In separate diagnostic processes only, restore the prior behavior in memory:
time the keys independently, count payout holds in the lockout, omit the new
ante/spending translation and retain the answered draw question. Those four
changes on the combined tree reproduced the old quiet and street game and combined
chains on 2 and 3 and every moved injected last tick and line count. Only the
draw retirement fired on two 1987 among those four changes. Independently,
omitting just the new all-in translation restored all four old readings on 3,
including both quiet and street chains. None of those controls ships or runs
in the suite. The new tests use the existing live nights without substitutes.
