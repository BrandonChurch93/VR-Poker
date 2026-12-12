# After the 8:44 PM mail: the NOT DONE of that mail read by file (no run, no build)

Dec 11, 2026. The first table's builder. Read at 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5, BY FILE; nothing
run. Scratch notes. Headset: UNKNOWN.

## 1. Which files keep a tick of a top-up stack's `landed`

- The world writes `landed` for a stack that ends a way at cards.ts 368, with speed 0.
- Who reads a `landed` row, in src: src/shop/hears.ts 139 (a peanut on a glass only);
  src/scenes/table/things.ts 1091 (its own cooldown of thrown things). The sound on this line reads the
  `dealt` rows alone of `world.things.happened` (src/sound/deal.ts 197 to 198); the sound of a payment is
  set off by the game's event, `ante_paid` or `move` (src/sound/system.ts 197 to 201), on the game's tick,
  at the seat. So on this line no sound hears a stack's landing, the world's or the drawn one. (The sound
  line of its own branch: NOT READ; I do not fetch it.)
- Who reads a `landed` row, in tests: tests/table.cardrows (cards only, lines 48 and 56);
  tests/table.audio-and-events 205 (only with a speed over 0; a way's landing has 0) and 303 (that some
  `landed` exists); tests/table.struck 272; tests/men.asked 21 (made up); tests/table.peanut and
  tests/table.moneydrop (thrown things). None keeps the tick of a top-up stack's landing.
- So by file a re-timed world's end of a top-up moves no row that reads `landed`. What else keeps a
  world's tick of a stack at rest (a count of things on a way on a tick, `data.path`): NOT READ file by
  file.

## 2. Whether the game waits on the table's stacks

- src/game/system.ts reads `world.men` alone (lines 63, 82, 93: a man's `busyUntil`); it reads no thing
  of the table. So neither a re-timed top-up nor a waiting payment, nor a stamp that waits out a top-up,
  moves a tick of the game by this file. The men's `busyUntil` is the men's.
- tests/shop.nomoney.pins.json (the shop's) pins ticks of whole nights that "move whenever a night's
  length moves"; by the line above the three changes move no night's length. Not run.

## 3. What reads the world's pot stacks, against a stack drawn elsewhere

Under "the payment's stamp waits out the top-up" (B6728 (4)(b)) the world has the payment's stack on the
pot's heap while it is drawn not yet out, or in his hand. What reads the world's place of it in that time:
- money.ts 253: the count of the pot for the next heap place; and `freePotPlace` (211 on): a piece on the
  heap holds its place. Both read the world; the heap is laid as today.
- money.ts 285 (`potTo`: stacks slid back, returned, a pot pulled in): takes pot stacks by worth and id and
  stamps them from where the world has them. A stack still drawn in his hand that is taken back would
  be drawn from the pot's place on the tick of the new stamp: a jump as drawn of up to the reach.
- queries.ts 515: a lying thing that is not money is kept off the pot's money (B1972 (3)): it would be
  kept off a stack that is not drawn there.
- things.ts (thrown and falling things): a thing lands on the stack where the world has it; as drawn it
  would rest on nothing for that time.
- The player's hand reads the world's things, not the drawn ones (src/hands; not mine, read no further).
- The drawing: draw.ts 1849 and 1960 alone read `drawnOnMove`.
How long: from the game's tick to his paying action's let go; by the men's builder's numbers the paying
action begins 14 to 33 ticks after the stack is in the pot on his trial. The same kind of gap exists today
for every stamped push between the world's landing and the drawn one; its length today: NOT READ.

## NOT DONE by name

A count of things on a way kept by any row; the gap's length today; the most of ticks for the wait; the
men's and Sal's files; the whole suite; browser rows.
