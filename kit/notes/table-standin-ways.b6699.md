# B6699 (5): the stand-in point on his wrist's numbers, the two other stand-in places, the seam's new word, three ways

By file and by sum alone on 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5. Nothing run, nothing built, no line
changed, nothing offered or laid, no bar moved, no way opened, no mend named as mine. The men's builder's
`hold.steps.txt` and `n.sum.txt` are read by file at 5d1770ff52c23fd8f3836058234e0dac3dee6b36. Counts
marked "print" are from my 5:34 PM print (stills/table_builder_twenty, b6617/); no new run. Counts are ticks.

## (a) Do my sums of (b) and (d) change on his wrist joint

In kind, no: the three things the seam lacks for a top-up stay the same three. In number, yes:

| what | my posed hold point (5:34 PM) | his wrist joint (hold.steps.txt) |
|---|---|---|
| Vince, pocket pose to the stand-in point | 262.0 mm | 243.2 mm |
| Donnie, pocket pose to the stand-in point | 442.3 mm | 437.6 mm |
| Donnie's pocket height | 579.9 mm, 160.1 mm under the felt's top | 625.0 mm, 115.0 mm under; 142.3 mm outside the table's outer edge |
| grab pose to the stand-in point | Vince 191.4, Donnie 210.2 mm | Vince 140.6, Donnie 161.2 mm |
| nearest of any step to the stand-in | Vince 119.1 (left hold), Donnie 168.8 mm | Vince 123.3, Donnie 161.2 mm (his n.sum) |
| let go | Vince tick 64 to 76, Donnie 56 | Vince 64, Donnie 56 |
| on from the let go to the to-places | 31.8 to 87.5 mm | Vince 91.0 to 148.3, Donnie 100.2 to 133.9 mm; 4 to 6 ticks |
| landing after his action's start | Vince about 66 to 80, Donnie 58 to 60 | Vince 68 to 70, Donnie 61 to 62 |
| the hold's longest step, pocket to grab | Vince 73.0, Donnie 62.9 mm (any two steps of the clip) | Vince 49.9, Donnie 56.4 mm |
| alone from the cut step | not summed | 354.0 to 463.9 mm, 15 to 19 ticks (paper 5a3efd82) |

The two points are 73.5 mm (Vince) and 69.7 mm (Donnie) apart at the pocket pose and 73.6 and 69.6 mm at the
grab: one hand, two points on it. On the wrist no step from pocket to grab is over 60 mm; on my hold point
one was. Why my posed hold point is that far from the wrist: NOT READ (the men's `holds.ts`, theirs).

## (b) The two other stand-in places

### A broken roll's stacks

By file there are two: the player's roll, broken by the dealer on `roll_broken` (index.ts 119; the dealer is
Sal, config/showcase.json 557), and a man's own roll, broken inside his push when he has too few loose
stacks (money.ts 151). The roll goes to the breaker's point and away (money.ts 139, 140); the stacks are made
at the point with no stamp (money.ts 141). Print: 14 such stacks on 6 pushes (Donnie 10, Vince 2, Sal 2).

- The least change that would start them at a given hold, drawn only (the world keeps the stand-in, as it
  does for a man's fan): money.ts 141 gives `bringStacks` a `by` (the breaker and a kind). The kind: none of
  the 14 names of `HandMoveKind` (handsteps.ts 27) is a broken roll's; a new name is one line there. The
  stamp then writes `mvFromHand` by itself (handsteps.ts 360) and the stack is not drawn while it stands
  (onmove.ts 157, 184). And the seam's new word of (c) in the reader (handsteps.ts 284).
- The roll itself ends IN a hand; the reader has no word for that (after the let go a thing goes to `to`).
  It would need the mirror of (c). Not part of the least change.
- Which giver: the breaker's. Sal's (src/scenes/sal/built/handsteps.ts) for the player's roll and his own;
  Vince's and Donnie's (src/scenes/men/reach.ts) for theirs. The action the stamp would take is the one he
  begins on that tick or is in (`stampMen`): on the 6 pushes of the print he was in the push itself
  ("push a bet", "raise") or "idle". Whether any man plays "break a roll" on that tick: NOT READ.
- Tests of mine that would read differently: none pins a broken roll's stack (tests/table.dynamics 462 and
  tests/table.perf-and-culling 268 send `roll_broken` and read no place). The newly stamped stacks would
  come under the rows that read every stamped thing: tests/table.loosesteps (the built givers) and, with a
  made-up giver that answers every kind, tests/table.twonights and tests/table.handsteps.
- Forecast, a guess: with my side's change alone and the givers as they are, Vince's and Donnie's giver
  answers null for the new kind, the count `noSteps` rises by those stacks, and they are drawn as today but
  hidden while they stand at the point. Under a made-up giver whose hold is not at the stand-in the touch row
  would read the stand-in's distance (as seed 21's 316.8 mm does today): red by forecast, count NOT DONE.

### A thing put back

`comeBack` (queries.ts 911 to 930): the nearest man's point, then the world's way home with no stamp, started
late enough to land inside shop.returnSeconds. In src it is called by `bringBackStrays` alone (index.ts 432);
`placeBack` has no caller in src.

- The least change, drawn only: queries.ts 923 gives `startPath` a `by` (that man, a kind, 0 of 1). No kind
  fits; a new name is one line (handsteps.ts 27). `mvFromHand` is written for stacks only (handsteps.ts
  360) and a put-back thing is of any kind, so one more line there or a term in `notOutYet` (onmove.ts 157).
  And the word of (c).
- Which giver: the nearest man's, any of the three. He needs an act for it; by the table's own comment the
  reach and the look "are the men's units' acting" (queries.ts 909). Which action a man plays on
  `came_back`: NOT READ. If none, the stamp takes what he is doing and a giver has no clip to read.
- Tests of mine that would read differently: the two that pin the WORLD's place (tests/table.hands 219,
  tests/table.cards 446) and the two that pin the time (tests/table.hands 227, tests/table.cards 447) read
  the world and would read the same. tests/table.loosesteps, tests/table.twonights and tests/table.handsteps
  would take the thing in as a stamped move.
- Forecast, a guess: the world's way starts as late as the time allows; a hand's let go comes when his clip
  has it. The two are not tied: the drawn thing could land after shop.returnSeconds while the world's is
  in time. How many things are put back on a whole night: NOT DONE.

## (c) The seam's new word for where a thing not yet out begins

Its shape, three lines, in `HandSteps` (src/scenes/table/handsteps.ts 67 to 81) and the reader (284):

```ts
/** The thing is not out before this move: it begins IN the hold. From `touch` it rides at `holdAt(tick)` itself; `move.from` is not read, and it is not drawn before `touch`. */
inHand?: true;
const inHold = (move, steps) => (steps.inHand ? [0, 0, 0] : sub(move.from, steps.holdAt(steps.touch)));
```

It is the giver's to say, so the table makes the stack where it does today and asks nothing new; the 30 mm
of the touch is met by the word, not by a distance. A second place for one stack among many is the giver's
own `holdAt` by `move.nth` and `move.of`.

What it would cost reach.ts, by my reading of his file; his word rules it:
1. Two gates let `top_up` through: line 1054 (the giver) and line 1101 (the namer).
2. The clip's two steps. A push's track has `pairs` (touch and let-go steps) and `grabs` (lines 174 to 176,
   405 to 465); the top-up clips are known there by name only (`topUps`, 809 to 813). A top-up needs its
   pocket step and its grab step: 6 and 16 (Vince), 6 and 14 (Donnie), by his sum.
3. The hold. A push's `padAt` solves the arm to the stack (`wantAt`, line 1072). A top-up's hold is the clip's
   own hand, as his `sum_h.py` gives it. Where his drawn body is not the clip's on those steps (the lift over
   the rail's top after Donnie's pocket, lines 101 to 107), the hold has to be the drawn one. That is the
   larger part.
4. The word itself, and each stack's own place in the hold.
5. His own rows that count `noSteps` (tests/men.reach). His.

## (d) What each of three ways costs my side, one line each

Found beside, by file and from the print: the push takes the HIGHEST loose stacks of his, those still on
their way among them (money.ts 29, 154), and on all four top-ups read the push came on the top-up's own
tick: 11 stacks stamped "call" or "raise" left from the stand-in point (seed 4 tick 20,864: 4 call; seed 10
tick 22,429: 4 raise; seed 4 tick 23,925: 2 raise; seed 20 tick 30,736: 1 call).

1. The payment waits for the top-up: no line of mine for the wait (the table acts on each event on its own
   tick, index.ts 108 and 122), but the wait has to reach the WORLD's last landing (up to 108 ticks today) or
   the 4 ticks between stacks go (money.ts 125); the word of (c); and every kept tick of mine after a top-up moves.
2. The game asks the two on different ticks: on my side the same as 1 in kind, since the table knows only the
   events' ticks; a push asked after the world's last top-up stack has landed takes its stacks from the pile,
   where a hand is given today, with no line of mine; the top-up itself still needs (c).
3. The top-up shows a shorter act inside 24 or 28 ticks: the word of (c) and no cut to mend, but the world's
   stacks start 4 ticks apart over 61 to 73 ticks and land up to 108, so the drawn stacks would lie landed
   up to about 74 ticks before the world has them there unless money.ts 125 changes (the landing sounds' ticks
   with it); and a push on the same tick still takes stacks from the stand-in.

## Not done, by name

Why my posed hold point is 70 mm from the wrist; whether any man plays "break a roll" or an act on
`came_back`; whether an unstamped stack is drawn while it stands at the point today; the count of rows red
under a made-up giver; how many things are put back on a whole night; Sal's giver's cost (his file, not
read for this); `n.print.txt` line by line; nights but the four; the browser rows.
