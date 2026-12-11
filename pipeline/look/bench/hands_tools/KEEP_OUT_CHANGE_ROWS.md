# The keep-out read, on paper: the rows that the thumb's change could move (BY FILE)

The hands' builder, Dec 11, 2026, 11:48 AM MT. Read-only, BY FILE at the standing commit ad2d9f1e. No run, no
src line changed, nothing mended. It follows KEEP_OUT_LIFT_READ.md (change (1): the thumb gets ready no further
than keeps its own balls over the felt and the rail at the source's wrist).

## Misses first

- This is a count of lines in files, not a measure. No row was run. Which rows WOULD move is UNKNOWN.
- The count of rows is by the lines that open a test (`it(` or `test(` at a line's start); a row made in a loop
  counts once, and the six `join.oneglass.*` files count 0 because their one row is in `join.oneglass.walk.ts`
  (1 such line). So 132 is neither a floor nor a ceiling of the rows as vitest counts them.
- A file is in the list if it names a kind that a whole-hand grip takes (roll, glass, whiskey glass, whiskey
  bottle, beer bottle; grips.ts 221). A file that makes such a thing by a helper that does not name it is missed.

## When the change could move a row at all (BY FILE, system.ts 527-536 and 601)

All four must hold on some tick: the hand holds nothing; it moved on that tick; a thing a whole-hand grip can
take lies within 140 mm of its place in the grip with its axis near enough across the palm; and with the thumb
laid round as far as today's rule says, a ball of the thumb would be under the felt or in the rail at the
source's wrist. Where the fourth does not hold the change gives the same number as today. MEASURED so far for
the fourth: 1 start (darts, right hand, seed 9, a glass that lies); in the other nine seeds the thumb did not
get ready at all (around 0.000).

## The files that name such a thing: 26, with 132 test lines

| file | test lines |
|---|---|
| tests/hands.bet.test.ts | 2 |
| tests/hands.camera-tips.test.ts | 6 |
| tests/hands.gestures.test.ts | 10 |
| tests/hands.grips.test.ts | 1 |
| tests/hands.house-card.test.ts | 2 |
| tests/hands.knock-or-take.test.ts | 30 |
| tests/hands.mans-thing.test.ts | 1 |
| tests/hands.mouse-freeplace.test.ts | 4 |
| tests/hands.mouse-press.test.ts | 5 |
| tests/hands.mouse-reach-two.test.ts | 8 |
| tests/hands.mouse.test.ts | 18 |
| tests/hands.moves.test.ts | 19 |
| tests/hands.sleeve-end.test.ts | 5 |
| tests/hands.take-standing.test.ts | 1 |
| tests/hands.tier-switch.test.ts | 4 |
| tests/hands.twohand.test.ts | 5 |
| tests/hands.vr-and-perf.test.ts | 5 |
| tests/hands.web.test.ts | 1 |
| tests/hands.wrap.test.ts | 3 |
| tests/join.glass.test.ts | 2 |
| tests/join.oneglass.film.2.test.ts | 0 |
| tests/join.oneglass.film.5.test.ts | 0 |
| tests/join.oneglass.film.9.test.ts | 0 |
| tests/join.oneglass.rough.2.test.ts | 0 |
| tests/join.oneglass.rough.5.test.ts | 0 |
| tests/join.oneglass.rough.9.test.ts | 0 |

## Two standing rows that read the thumb gone round, by name

- `tests/hands.fuzz.test.ts` 483: each seed must have at least one tick "with the thumb gone on round a thing",
  and 477 asserts on every tick that no ball of the hand is in the table WITH the thumb as it is. Change (1)
  keeps 477 by its own rule; it could turn 483 red only if in a seed every such tick is one where the thumb
  would be under the felt: UNKNOWN. Change (2) (a scripted hand's thumb gets ready only for the thing its take
  names) could turn 483 red if a seed's ticks come from a scripted hand that passes a thing it does not take:
  UNKNOWN.
- `tests/join.hands.test.ts` 15-43 read `more.around` as written by the test itself, not by the system: by file
  neither change moves them.

## What I would do first, if asked

A row red first (darts, right hand, seed 9: the world's wrist 57.0 mm over the source's, never held), then
change (1), then the whole of the hands' rows and the join's read for what moved. No bar moved, no limit
loosened. Not done; not asked for; the tipped glass is another fault and is not mended by it.
