# B6735 (5), on paper, no build: a payment's stacks started from his own paying action, no tick of the game moved

Dec 11, 2026. The first table's builder. Read at 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5, BY FILE; nothing
run. The six payments' ticks are the men's builder's, as carried in B6735 (2) and (3): STATED to me; the
sums on them are mine. Unit: ticks from the game's tick of the top-up and the payment (0). Scratch notes.
Headset: UNKNOWN.

## 1. May the table's side do it, by file

- No tick of the game moves: src/game/system.ts reads `world.men` alone (lines 63, 82, 93); it reads no
  thing of the table. When the table starts a stack's way is not read by the game.
- What the table can read of him: `world.men[seat]` (src/core/world.ts, ManState 268 to 310): his action,
  variant, actionSince, busyUntil, actionUntil, cut. index.ts 225 to 232 already reads a man this way for
  the deal that waits (`sal.action === "deal" && sal.actionSince >= w.since`).
- What the table cannot read: his queue (not on ManState; the table's index.ts opens no import of the
  men's slice) and the clip's touch step. The touch comes to the table only through his giver
  (`handStepsOf`), and the giver is asked with the move whole: action, variant and actionSince
  (handsteps.ts 30 to 64). So the table cannot know the touch before his paying action has begun; his
  missing variant (B6735 (4)) is the same gap seen from his side.
- On tick 0 itself his busyUntil is not yet the top-up's: his action begins on his next puppet step, 0 to
  3 ticks later (handsteps.ts 399 to 402). So the table would not read busyUntil as a number on tick 0; it
  would wait for his paying action by its name, as the deal does.

So: yes by file, in the form "the payment waits for his paying action", not in the form "the table reads
the touch step ahead". Two ways, both on paper:

## 2. Way W1: the world waits (paper B of the 8:44 PM mail, with its end named)

Lines: index.ts 108 and 113 keep the payment (seat, stacks, kind, tick) and do not call `pushToPot`
while a top-up of his is under way; a function beside `dealWaiting` (called at index.ts 349) calls
`pushToPot` on the first tick on which (i) his action is the payment's own (its name is the kind's name:
ante, call, raise, bet, as the prints of tests/table.twonights name them) and began at or after the kept
tick, and (ii) his top-up's stacks are at rest in the world; or after a most of ticks. Then the stacks are
stamped on that tick, `stampMen` writes his action (handsteps.ts 432: an action begun before the stamp is
taken after `waitTicks`, 4), his giver is asked, and the payment goes as every payment not beside a
top-up goes today: the drawn stack stands on his pile until his touch, rides, is let go.
- Why (ii): money.ts 153 takes the highest loose stacks by height. A top-up's stack still on its way is
  higher than the pile and would be taken in the air (today 11 are taken so, on tick 0). He tops up
  because his pile is short, so the payment needs those stacks.
- (ii) needs the top-up's stacks to be at rest when he reaches: with the world's ways as they are the
  last of 20 lands 108 ticks in (my 8:01 PM print); with paper A (the world's end on the drawn landing)
  70 to 73 (his numbers). So W1 leans on paper A, or on a payment kept until 108.
- By sum on his six, trial column, with paper A: the paying action begins on 57, 65, 66, 57, 67, 57; its
  touch (begin plus today's touch less today's begin) falls on 77, 77, 78, 81, 103, 77; the top-up's
  stacks land as drawn by 73. The stamp's first tick would be the tick after they rest, about 74. The
  reader refuses a touch before the stamp's first tick (handsteps.ts 225): the margin is 3 or 4 ticks at
  the least (77 against 73 or 74), on four of the six. A miss there is a payment with no steps, which
  goes alone. A second road for these six numbers: none; they are sums on carried numbers.
- What my reader would read: stands from the stamp to the touch (3 to 30 ticks), rides from 77, 77, 78,
  81, 103, 77 to his let go 101, 125, 106, 105, 131, 101: 25, 49, 29, 25, 29 and 25 ticks; then goes and
  lands. The distance to the hold while it rides is what his touch leaves on a pile stack (his rows hold
  it under 30 mm). No stack of it is made at his hand, so `mvFromHand` is not set and none is hidden.
- Cost: the table's pot is behind the game's count from tick 0 to the let go and the slide, 101 to 131
  ticks and the slide, where today it is 32 to 43. A later event that reads the pot's stacks in that
  time (index.ts 115 `stacks_returned`, 168 `pot_pushed`, 125 `hand_ended`; money.ts 285) would find
  fewer than the game's count unless the kept payment is pushed at once there. Each such case is a line
  in index.ts. The kept field's type is in src/core/world.ts (not mine) or a module store (not carried by
  a kept world). Tests: as paper B.

## 3. Way W2: only the drawing waits (B6728 (4)(b), "the payment's stamp waits out the top-up")

Lines: handsteps.ts `stampMen`, the one condition at 432. The world is as today (in the pot by 43). The
stamp is written on tick 0 and its action when his paying action begins (57 to 67); his giver's touch is
then 77 to 103 as above, after the stamp's first tick by far: no margin to miss.
- What my reader would read: not drawn from tick 0 to the touch (these are stacks made at the stand-in
  point: `mvFromHand`), rides from the touch to his let go (the same 25 to 49 ticks), then goes and lands.
  The distance to the hold while it rides is the stand-in point's distance from his hold at that touch
  unless his giver says `inHand` for a stack that `HandMove` shows was made at the hand. `HandMove` has no
  such field today (30 to 64): one more word on the seam, or the giver reads it from `move.from`.
- Of the 20 stacks of the top-up 1 to 4 are never drawn landing on his pile: they are first drawn in
  his hand at the payment's touch.
- Cost: the world's pot stack is in the pot from 32 to 43 while it is drawn not out until 77 to 103 and
  in his hand until 101 to 131 (paper of 8:47 PM, section 3: the heap, `potTo`, a lying thing kept off
  it, a thrown thing, the player's hand).

## 4. What else reads the stamp, by file

- The table: handsteps.ts and onmove.ts (the drawing; draw.ts 1849 and 1960 alone ask it); writers at
  index.ts 71, money.ts 313, cards.ts 1171.
- The men's scene: src/scenes/men/reach.ts 114 and 718 to 731, and latestep.ts 123 to 124, read the
  stamps of his push's stacks (seat, kind, since, first, nth, of, where it lay, the top). Line 724 gives
  a stamp with no action written yet to the action he begins on that tick. Under W2 a payment's stamp
  would stand with no action written all through his top-up: on the top-up's first tick that line would
  read the payment's stacks as the top-up's, if the stamp's kind passes line 718 (it does: a push kind).
  Their lines, their part: by file only, nothing sent.
- Sal's scene reads no stamp. It reads the world's way of money to and from his place:
  src/scenes/sal/built/moneyway.ts 52 to 90 reads `pathT0` and `pathEnd` of each stack on a way (his hand
  gives way over the way's ticks). So paper A's re-timing, if it were Sal's top-up too, moves what his
  two hand rules read; rows: tests/scene.sal.money-top-landing, tests/scene.sal.body-wholestep. For Vince
  and Donnie it reads nothing (not his place). src/scenes/sal/built/serve.ts 296 to 306 reads the way of
  a bought thing, not money.
- The men's row tests/men.moneyhand.test.ts 201 to 203 reads the tick the world's way of a stack ends
  (`worldDone`): it moves under paper A and W1; theirs.

## NOT DONE by name

Any run; the six numbers by a road of mine; the slide's length after his let go; whether "top up" has a
track at reach.ts 1055; the most of ticks for either wait; Sal's top-up under either way; the bet (none
among the six).

## 5. Added 8:52 PM: the slide after his let go, by the reader's own form (a sum, no run)

handsteps.ts 244 (`goTicks`): a thing that goes on from a hand takes ceil(2 x the way / 50 mm) ticks, that
is ceil(40 x the way in metres): 4 ticks for 100 mm, 8 for 200, 12 for 300, 16 for 400, 20 for 500. A second
road for the form: the row of 943759bc, a way of 111 mm, MEASURED 5 ticks; ceil(40 x 0.111) = 5.
The way is from his hold at the let go to the stack's place on the heap. The heap is inside the pot's
disc (radius 125 mm at the middle, layout.ts 54) and his piles are inside the felt (radius 517 mm), so
the way is under 517 mm and the slide 21 ticks at the most; less by what his hand has carried the stack.
So under W1 or W2 the payment is at rest in the pot, as drawn, by his let go plus 21 at the most: 122,
146, 127, 126, 152 and 122 ticks for the six, against 32 to 43 in the world today. His hold's place at
the let go: not before me; so the slide of each of the six is bounded, not known.

Corrected here: section 2 says the drawn stack "stands from the stamp to the touch (3 to 30 ticks)"; by
sum it is 3 to 29 against a stamp at 74.
