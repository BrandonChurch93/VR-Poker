# B6708 (3): way one (the top-up given to its let go, 64 and 56 ticks) against the table's side

By file and by sum alone on 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5. Nothing run, nothing built, no line
changed, nothing offered or laid, no bar moved, no way opened, no mend named as mine. Read by file beside it:
the men's builder's READ.B6692.md at 620919b5d4b64a6bea4c6ebf31e853b84cd83865 and his hold.steps.txt at
5d1770ff. Counts are ticks. "Print" is my 5:34 PM print; no new run. Every forecast is a guess.

## 0. What his trial would draw with nothing built on my side

The reader takes his answer as it is (handsteps.ts 225 checks the ticks and that the hold is a place, not
the 30 mm). The stack was made at the stand-in, so it rides as far off his wrist as it lay at the touch
(handsteps.ts 284): 243.2 mm (Vince), 437.6 mm (Donnie). By sum, touch on tick 24:

| | off the wrist all the ride | where the stack is at the let go | then on to its place | lands after his action's start |
|---|---|---|---|---|
| Vince | 243.2 mm | (-250.2, 863.9, 120.6) mm, 123.9 mm over the felt | 122.6 to 213.9 mm, 5 to 9 ticks | 69 to 73 |
| Donnie | 437.6 mm | (221.6, 1111.5, 177.6) mm, 371.5 mm over the felt | 376.7 to 424.5 mm, 16 to 17 ticks | 72 to 73 |

So his trial alone cannot put a stack in the hand: the one line that does is mine (the word, below).

## 1. The seam's word for way one

In `HandSteps` (src/scenes/table/handsteps.ts 67 to 81) and the reader (284), as in paper 71d018de:

```ts
/** The thing is not out before this move: it begins IN the hold. From `touch` it rides at `holdAt(tick)` itself; `move.from` is not read, and it is not drawn before `touch`. */
inHand?: true;
const inHold = (move, steps) => (steps.inHand ? [0, 0, 0] : sub(move.from, steps.holdAt(steps.touch)));
```

For way one his giver says: `touch` his action's start + 24 (the pocket step 6), `letGo` + 64 (Vince) or
+ 56 (Donnie), `holdAt` the wrist joint (or his own place for the n-th stack), `inHand: true`. With the
payment begun on the let-go tick there is no cut before the let go (handsteps.ts 297), so the reader needs
no other line for it.

## 2. Against the seven lacks of paper 5a3efd82

1. Where the stack begins: met by the word. The world still makes it at the stand-in; it is not drawn
   there (onmove.ts 157, 184).
2. An answer for `top_up`: his trial.
3. Each stack's own place in the hold, or one roll that rides and breaks at the pile.
   - By file a top-up is 20 stacks (config/showcase.json 604 `menTopUp` 200, 542 `stackValue` 10), each
     134 by 6 by 63 mm (kinds.ts 39): 120 mm high as one pile. A roll is 5 stacks (543 `rollValue` 50;
     money.ts 23), 66 mm long and 54 mm across (kinds.ts 43): a top-up is FOUR rolls' worth, not one.
   - Cheaper in my world: each stack's own place. No line of the world changes: the 20 are made as today
     and the n-th's place in the hold is his giver's (`move.nth`, `move.of`).
   - A roll that rides and breaks at the pile is new in the world on four counts: a roll made in the air
     that is not yet his money (else the payment of the same tick breaks it at once, money.ts 151); a way
     that ends in a break (the path knows one ending, `then: "away"`, cards.ts 106); the stacks made at
     the pile on that tick; and the count kept right against the payment (item 8). `breakRoll` (money.ts
     134 to 142) is the same act the other way round: the roll to the hand, the stacks from the hand.
   - Truer by file: the files do not say what he takes from his pocket. The game says dollars alone
     (game.ts 1208); the table's own comment says "a man pulls out more money; Sal breaks a roll" (money.ts
     115). One roll for 200 dollars is not a roll by money.ts 23; four rolls would be. Which looks right
     is not mine to say.
4. The world's own way and its landing ticks. Today the world starts the stacks 4 ticks apart from the
   stand-in and lands them 36 to 108 ticks after the start; under way one the drawn ones land at 68 to 70
   (Vince) and 61 to 62 (Donnie). For the world to land where and when the drawing does, each stack's way
   would have to END on the drawn landing tick. Two things stand against that by file: the world asks no
   giver (only draw.ts 1849 and 1960 do), and on the tick it makes the ways his action's start is not
   written yet (`stampMen` writes it up to `waitTicks` later). So either the world's way is re-timed after
   the stamp is written (the put-back does that with `pathT0`, queries.ts 927) from a let go the world is
   told, or the two stay apart as today: up to 47 ticks on the last stacks, and the world first on the early ones.
5. The ride under the felt, Donnie's steps 6 to 11 (his wrist, the table by layout.ts):
   steps 6 to 9 (ticks 24 to 39): outside the outer edge, 115.0 to 60.4 mm under the felt's top;
   steps 10 and 11 (ticks 40 to 47): INSIDE the outer edge, 38.5 and 16.6 mm under the felt's top, 50.5 and
   28.6 mm under the rail's top: by the numbers inside the table's rim;
   step 12 (tick 48): over the felt, +5.2 mm (a stack's underside 2.2 mm over it).
   The word carries it if Donnie's `touch` is step 12 (tick 48): the stack is first drawn there, 8 ticks
   before his let go, and nothing of mine is drawn under the top. With the touch at the pocket the stack is
   drawn at his wrist on all six steps, two of them inside the rim, unless his drawn wrist is lifted (his
   lines 101 to 107 lift it for the push after) or the drawing hides a riding thing under the top (a line
   of mine at onmove.ts 184). Vince's wrist is 71.7 mm or more over the felt on every step.
6. The 60 mm row: the wrist's steps are 49.9 and 56.4 mm at the most; the go after the let go starts at 50.
7. A row that pins it: none of mine; a new one would be needed.
8. NEW, found beside (mail of 8:01 PM): the payment's stacks. By file the game emits the top-up INSIDE the
   payment (game.ts 1202 to 1208), so the push is always on the top-up's own tick, and it takes the highest
   of his loose stacks, the ones just made at the stand-in (money.ts 154). Print: 11 stacks on the four
   top-ups, in the pot 28 to 40 ticks after his action's start. Under way one that is 16 to 36 ticks BEFORE
   the top-up's let go and before his payment's act begins. For the payment to come out of the pile after the
   top-up, the push's stacks would have to wait in the world for his act, as the deal waits for the
   dealer's hands (`things.waitingDeal`, index.ts 129 to 135). Found, not mended.

## 3. Forecast: which of my tests would read differently

- His trial alone, nothing of mine built: no row of mine reads a built man's top-up by name. The count
  `noSteps` for "Vince top_up" and "Donnie top_up" goes to 0 (printed by tests/men.reach; no test of mine
  holds it). tests/table.loosesteps (the built givers): the stacks' drawn steps become the wrist's, 56.4 mm
  at the most, and a go of 50: no step over 60 by forecast; whether its nights hold a top-up: NOT DONE.
  tests/table.twonights, tests/table.handsteps, tests/table.touchtick, tests/table.touchlate use a made-up
  giver and read the same.
- With the word built: the reader's own rows (tests/table.handsteps 69 to 135) give no `inHand` and read
  the same. One new row, red once on the old code.
- With the world's ways re-timed (item 4): no test of mine pins a top-up stack's landing tick.
  tests/table.dynamics 460 to 476 and tests/table.perf-and-culling 271 send the event and read no place.
- With the payment waiting (item 8): tests/table.twonights 82 counts the stacks pulled out for a push
  (`mvFromHand`); that count would fall. Every kept tick of mine after a top-up in a whole night would
  move (the FOUND FAULT ticks are on nights of hand.whole; whether those hold a top-up: NOT DONE).

## Not done, by name

Whether hand.whole nights and the nights of tests/table.loosesteps hold a top-up; which landing makes the
sound for a stamped stack (the drawn or the world's); what reads the world's place of a top-up stack
between the two landings; the rim as built against layout.ts's numbers; his `n.print.txt` and `s.sum.txt`
line by line; Sal's top-up under the same rule; the browser rows.
