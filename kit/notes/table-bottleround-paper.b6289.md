# Paper, B6289 (4): the quarters and the flare against the bottle

By file on scratch 632f8526 (src as 1e869541); no build, no run of the game; sums on the list's numbers only.
MEASURED = reckoned by me from the files. STATED = carried by the lead. Headset: UNKNOWN.
Line numbers are my tree's; his (queries.ts 802 to 807, things.ts 1954) are his tree's and differ.

## Where the two are laid, and by which lines

- The places are the TABLE's files, not the shop's. src/shop/engine.ts 288 only asks `orderChoice`.
- `orderChoice` (src/scenes/table/bought.ts 276 to 279) asks `firstClear` (landing.ts) for the first clear
  place of the order's list in src/scenes/table/serve-places.json: quarters line 12, first (250, 120) turn 0;
  flare line 16, first (250, 160) turn 90. The bottle: layout.ts 202 to 204, (328, 199).
- Middles to the bottle's middle: 111.0 mm and 87.2 mm, MEASURED. The flare's is 3.8 mm inside 91.0.
- The list is made by serve-list.ts. The flare's first place is there by rule E, `LEAVES` (serve-list.ts
  105 to 121, the lead's B4071 (2)): (250, 160) lengthwise is the place that leaves the bottle rocket a felt
  place; the roomiest place, (200, 160) aslant, sent the rocket by the floor in 9 nights of 9 (STATED in the
  file's own words; the row it names, tests/table.rocketflare.test.ts, is not on my tree).

## Whether the sums of (1) hold by my reading

- Grip point = the wrist and its turn of (0, -20, -80) mm: holds (queries.ts 24 to 26, 33 to 36).
- Pushes a free thing within 45 mm + its radius, flat: holds (queries.ts 847; things.ts 1990; 45 + 46 = 91.0).
- Only while moving toward it: holds (queries.ts 849, `dx * mx + dz * mz <= 0` is passed over). Also only an
  empty hand, on this tick and the one before (queries.ts 830; index.ts 409).
- "No height spares a bottle 280 mm high": holds for every grip point up to 305 mm over the felt. By the
  letter of queries.ts 844 a grip point more than 25 mm over the bottle's top (over 305 mm) is passed over.
  Whether a hand of his is ever that high at a hold: NOT READ.
- "A way that ends under 91.0 mm must enter the round while nearing": holds for the flare (56.9 mm; from the
  edge to the way's nearest point is 71.0 mm or more, and no wrist step is over 36.67 mm, so a tick lands
  inside while nearing). For the quarters (84.7 mm) there is one narrow case by the letter: a way that comes
  in sideways and ends at its own nearest point with a last step of 33.3 mm or more is on no tick inside and
  nearing. Not a mend and not offered as one; whether his hand can make such a step at a hold: NOT READ.
- 6.3 mm and 34.1 mm more: hold (91.0 - 84.7; 91.0 - 56.9).

## What a place 91 mm or more from the bottle's middle for both would cost

- Quarters: nothing. Its first place is 111.0 mm already. Its 6.3 mm is the grip point's, 26.3 mm from the
  roll's middle toward the bottle; that side is the hands'. If the place is to pay it instead: 117.3 mm, the
  first listed place that has it is the second, (180, 100), 178.1 mm.
- Flare: the first place moves, and it is the one ruled by B4071 (2). On the list's own centimetres the
  nearest places 91 mm or more off are (240, 160), 96.3 mm, and (250, 150), 92.1 mm, lengthwise. Whether the
  search takes either, and whether the rocket then still has a felt place: UNKNOWN; it needs the maker run,
  which is a run and was not made. If neither holds, the flare's next listed place is (200, 160) aslant,
  133.8 mm, and by the file's words the rocket then goes by the floor.
- As an ask in the maker for every order (middle 91 mm or more from a standing bottle's middle): of 223
  listed places 19 are under 91 mm; one is a first place, the flare's. Most of the 19 are places for a bare
  table, where no bottle stands; they would stay if the ask reads the bottle only where it stands.

## Rows it would touch, and a forecast for each (none run)

- tests/table.serve.places (the file against its maker): green once the list is remade with the maker.
- tests/table.serve.promises: the row to watch; red if the flare's new first place leaves the rocket no
  felt place. UNKNOWN before the maker run.
- tests/table.serve.arcs, tests/table.rideover, tests/table.floor-places, tests/table.bought.spread: read
  the list; forecast green if only the flare's first place moves by a centimetre; UNKNOWN if more moves.
- tests/table.landing, tests/table.bought: forecast unchanged unless `firstClear` itself gets the ask.
- Not mine: tests/shop.flareglow.browser, shop.nomoney, shop.tablewait, shop.waitcomes read the list.
- The hands' rows on the quarters and the flare: his.

No mend before the lead's word.
