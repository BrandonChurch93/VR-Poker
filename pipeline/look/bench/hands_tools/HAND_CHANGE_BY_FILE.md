# A change of hand in a scripted take: what it would turn. By file; no build, no run. 11:16 MT Dec 11

The hands' builder, by the lead's B6358 (2). Paper only. The trial keeps the named hand (B6358 (2)).

## Limits first
- Read by word search and by reading the lines named. Which bought thing each row of
  tests/shop.by-hands.test.ts takes is read only where the line itself says it; the rest is NOT READ.
- Whether any row would turn red is UNKNOWN: nothing was run.

## Who names a hand for a take of the five kinds
- src: no script. src/hands/player-script.ts 52, 55, 124, 134, 144 take the fan, his stacks, cards that lie and
  the keys; src/hands/sources/scripted.ts 87 (cameraLines) a camera; src/shop/cardhands.ts 328, 347 are the
  card hands' own lines and name no thing. The mouse takes with the hand the mouse is on (mouse.ts 275, 1363,
  1384, 1422).
- tests/shop.by-hands.test.ts, 20 lines with a take:
  - 233 and 243: each of the eighteen bought things, the five kinds among them; take left, toss left, rest
    left in one script: 2 later lines of the script each.
  - 428: a bought thing by the row's item (the quarters among them, line 430), left, alone in its script.
  - 480, 501: the quarters, left, alone in its script.
  - 1336: firecrackers, bottle rocket or hairspray by the row (1318-1320), RIGHT, while the left holds the
    lighter (1334): here the other hand is not free, and no change of hand can be made.
  - 1488, 1536: a thing named by the caller, left and right, alone in its script (which thing: NOT READ).
  - 582, 634, 686, 777, 823, 930, 998, 1061, 1246: the clippers; 341, 357: a man's glass; 1334: the lighter.
    Not of the five kinds.
- The shop's print tools (his scratch) take with each hand by name.

## What a change of hand would turn beside the script's own later lines
- The tests name the hand again outside the script: play(n, ticks, thing, "left") reads that hand's hold
  (line 118), and leadTo("left", ...) and leadAndWork("left", ...) lead that wrist. 40 such lines in the file
  name a hand. A take the source moved to the other hand would leave each of them reading or leading the
  empty hand: by file every row that takes one of the five kinds with a named hand and reads it after.
- In scripted.ts: holding(side) (line 140) and doing() (line 142) answer by the hand the script named; a moved take
  would have them answer for the other hand, or the test's reads must be turned.

## The other hand at the first place (MEASURED on trial 1708c54c, 10 seeds; FROM_OVER_TRIAL_READ.md)
- Named RIGHT, the left clear: bottle rocket (10 of 10), darts (the dart first by id, 10 of 10), quarters (9 of 10).
- Named LEFT, the right clear: dice (10 of 10).
- Flare: neither hand. So for the rows above that take with the LEFT (233, 243, 428, 480, 501), a change of
  hand would gain the dice alone; the bottle rocket, darts and quarters already go from over with the left.
