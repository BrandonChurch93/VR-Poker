# Paper, B6273 (4): where a bought thing is laid, and the hand that comes for it

By file, no build, no src line changed. Tree read: scratch 1e869541 (against e6404835, 0 lines differ in landing.ts,
bought.ts, serve-list.ts, serve-places.json, layout.ts, kinds.ts and src/hands; not compared against 1c6baf8b
or the joined line by me: NOT READ).
MEASURED = reckoned by me from the files; STATED = the shop's mail as the lead carried it. Headset: UNKNOWN.

## What the files ask today

- `src/scenes/table/landing.ts`, `LANDING`: `clearM` 10 mm (the gap wanted between outlines), `clearLeastM`
  2 mm (the least a place may have), `handBox` x 0.07 to 0.21, z 0.30 to 0.62 either side (the player's two
  hands AT REST, from the rest pose).
- The search (`landingFor`) is not run while the game plays. `serve-list.ts` runs it and writes
  `serve-places.json`: for each order its places, first choice first (18 orders; quarters 17 places, flare 11).
- At play `orderChoice` (bought.ts) asks `firstClear` (landing.ts): the first listed place whose outline, swept
  from its come-down to its rest, is 2 mm or more from every thing's outline on that tick.
- No line asks where a hand will be when it comes for the thing. The table does not know the grip point
  (src/scenes/table opens no import from src/hands or src/shop).

## The two orders against the bottle, by a second road

The whiskey bottle stands at (328, 199) mm (layout.ts 202), radius 46.0 mm (kinds.ts: 92 mm across, 280 high).

| order | first listed place, mm | its middle to the bottle's axis | outline to outline | his number |
|---|---|---|---|---|
| quarters (70 by 24.3 mm, turn 0) | (250, 120) | 111.0 mm MEASURED | 30.0 mm as the landing draws it, a round of 35 mm (landing.ts 632); 33.5 mm as the roll's box. MEASURED | 111.0 mm STATED |
| flare (200 by 38 mm, turn 90) | (250, 160) | 87.2 mm MEASURED | 13.0 mm MEASURED | 87.2 mm STATED |

So his two distances are the list's first places, and both places are over the 10 mm WANTED, not only over
the 2 mm least: the fault he found does not come from the 2 mm. The landing's gap is asked of the thing's
outline; the push is made by the hand.

## What the landing would have to ask

The push (src/hands/sources/mouse.ts, `PUSH`): a flat reach of `radiusM` 45 mm about the grip point; with the
bottle's 46.0 mm that is 91.0 mm from its axis (his number, the same by this road).

1. For a place tried, and for every STANDING thing a hand pushes: the flat distance from the hand's grip point
   at the hold to that thing's axis is its radius + 45 mm or more, with room.
2. The table cannot reckon the grip point. It would have to be handed, per kind and turn, one number from the
   hands: how far the grip point at the hold lies from the thing's middle toward a standing thing at the
   worst (`d`). Then the ask is on the thing's middle: middle to axis >= radius + 45 mm + d + room.
3. By his numbers (STATED): d is at least 111.0 - 84.7 = 26.3 mm for the quarters and 87.2 - 56.9 = 30.3 mm
   for the flare, toward the bottle, from the right hand. So with no room: 117.3 mm for the quarters (6.3 mm
   short today) and 121.3 mm for the flare (34.1 mm short today).
4. That is the HOLD alone. He measures the bottle moved BEFORE the hold (177 of 180, 180 of 180): the hand's
   way in sweeps wider than its point at the hold. What the way in needs is the hands' number, not mine:
   UNKNOWN. An ask on the place alone may not be enough; the grasp's side may have to come in over or
   around a standing thing whatever the place is.
5. Where it would be written: one ask in `firstClear` (at play, so that a thing standing where the list did
   not foresee it is answered) and the same in the search that makes the list (so that the first choices are
   places that pass). Both in landing.ts; the number per kind in a table beside `LANDING`.

## What the list has, by the same reckoning (MEASURED, with no room, the bottle alone)

- quarters: 12 of 17 listed places are 117.3 mm or more from the bottle's axis; the first such is the second
  place, (180, 100), 178.1 mm.
- flare: 8 of 11 are 121.3 mm or more; the first such is the second place, (200, 160) turn 105, 133.8 mm.
- So for these two against the bottle alone `firstClear` would go one place down the list. Whether the
  second places clear his other hand, the glass and the hand's way in: NOT READ.

## Rows it would touch

- Mine, changed by a new ask or a remade list: tests/table.landing, tests/table.serve.places (holds the list
  to its maker), tests/table.serve.arcs, tests/table.serve.promises, tests/table.bought,
  tests/table.bought.spread, tests/table.floor-places, tests/table.rideover.
- `serve-places.json` remade: every order's list may change, not the two alone (17 of 18 orders have a place
  under 150 mm from the bottle's axis among their listed ones; the boombox alone has no place listed).
- Not mine: tests/shop.draw3d, shop.nomoney, shop.tablewait, shop.waitcomes, shop.flareglow.browser,
  tests/ui.view-edges (they read where a bought thing lies).

## Forecast

- With the ask as in 3 and no room: the quarters and the flare lie one place down; the grip point at the hold
  is then outside 91.0 mm of the bottle. Whether the bottle is still moved on the way in: UNKNOWN, likely yes
  for some starts until the hands' side is asked too.
- Fewer felt places near standing things, so more orders by the floor on a full table. How many: NOT READ.
- No bar of mine is known to forbid it; the list's "room" numbers and the first-choice rows would be rewritten
  by the maker, which is a change of standing rows and needs the lead's word.

## NOT READ for this paper

Which kinds the push moves and between which heights; the grip point per kind and turn; the left hand; the
glass and the other standing things; the hand's way in; 1c6baf8b and his scratch; any copy asked whether the
push moves the bottle (STATED by him, not asked).

No mend before the lead's word.
