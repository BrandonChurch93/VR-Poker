PAPER.B7813.7 (men_builder, 11:12 AM MT, Dec 14): B7813 (6), whose change the look's cards are. On paper, BY FILE on de06a74e, NOT TYPED. No start. Nothing chosen: the lead rules. A read by file calls nothing MET.

GUARD: nothing in B7813 differs from my papers.

## Misses first
- Y2 FELL: a way lies on the men's side alone (3 lines, below); I forecast none could.
- Y3 FELL in its name: tests/table.dealjoin.test.ts stays; I forecast it among the red.
- Reads beyond FORECAST.B7813.5 and .6: src/scenes/table/index.ts 88-100 and 344-352 (pointed at by the rg, outside R1's lines); rg for inbox.push and deal_done (.6 named seatsDealt and respond, not these two words). Said here.
- NOT READ: the kit, on whether a men's unit may write the table's things; FAN_WAY_TICKS' number; src/game/night.ts for this.

## What is so now (BY FILE; the print of PAPER.B7813.4 beside)
- The men's step asks the look on deal_done for every man dealt in: src/scenes/sal/puppet/respond.ts 50-52, { action "look at his cards", must, cards "held", when "cards" }; it waits for his cards (src/scenes/sal/puppet/system.ts 676-677) and the step writes s.cards (697, 753-793). The step is called for "me" (627); the print shows Donnie's look from tick 4292 and Vince's from 4316, so it runs for them. Their s.cards on those ticks: NOT PRINTED.
- The table takes Sal's row up from his state on every tick: src/scenes/table/index.ts 243-259 (syncSalFan, sal.cards === "held"), called at 350.
- The table takes Vince's and Donnie's row up only on turn_started: index.ts 144-146, "A snap for now: his reach is the men's units' acting". In the print the round opened on tick 4416, 124 counts after Donnie's look began and 20 after Vince's ended: both looked at an empty hand, five cards "row" on the felt on all 12 lines.
- takeRowUp (src/scenes/table/cards.ts 760-771) is exported; each card starts its way from where it lies.

## WAY T, the least on the table's side: ONE file, 9 lines added, none removed
src/scenes/table/index.ts:
- after 259, a function of 8 lines beside syncSalFan: for "Vince" and "Donnie": the man's state; if none or its cards are not "held", next; his row by cardsAt(things, "row", seat); if it has cards and every one has no path and is not face up, takeRowUp(things, seat). The same guard as 254-256.
- after 350, 1 line calling it.
- 144-146 stay as they are: with the row already up they find no row and do nothing; they still serve a man whose look did not run.
- No happening is added; the game's files and the men's files are not touched. Y1 STOOD (9 lines against 12).
- Hangs on: s.cards reading "held" for Vince and Donnie from the look's first count (NOT PRINTED). If it does not, the same 8 lines can read s.action === "look at his cards" in its place.

## WAY M, the least on the men's side: ONE file, 3 lines added
src/scenes/sal/puppet/system.ts:
- 1 line of import: takeRowUp from the table's cards.
- 2 lines where the awaited look starts and s.cards is written (753-793): if me is not "Sal" and the cards are "held", takeRowUp(world.things, me).
- The table's files are not touched. But the men's step then writes the table's things; whether the kit lets it is NOT READ. The things step before the men (system.ts 630), so the row comes up on the same tick.
- The file is in src/scenes/sal: by B6419 changed only by the builder the lead names.

## WAY G, the game's side: none found
The game sends deal_done before the cards fly (index.ts 129-136) and does not know when a man's fifth card lies still; the look begins on a puppet step after it (tests/table.dealjoin.test.ts 151-160). A happening for the look would have to come from the men's step, not from src/game.

## Tests of record, by reading only
Under WAY T and under WAY M alike:
- STAY: tests/table.dealjoin.test.ts 151-172 and 176-200 (they hold when a look begins and ends against the deal and the round; no card's spot). tests/scene.sal.sync-fan.test.ts 18-64 (pots, bets, moves and final seats with and without syncSalFan; the new lines run in both). tests/table.carryfan.test.ts 78-156 and tests/table.heldcards.test.ts 156-196 (they set spot "fan" by hand and play each action; no night). tests/men.test.ts 474 (seconds only). tests/scene.vince.actions.test.ts and tests/scene.donnie.actions.test.ts: STAY as PAPER.B7808.7 read them (STATED by that paper, not read again).
- RED by reading: none found in the lines read. Y4 STOOD: no line read holds that the row lies on the felt while the man looks.
- NOT READ: every test that pins a sum or a place of the things over a night. A card of Vince's or Donnie's would lie elsewhere from his look's start to his turn (124 counts for Donnie in the print's first hand): such a pin moves under both ways alike. Whether 47016648 reads the cards' places is NOT READ.
- Y5 STOOD: Sal's fan is untouched by both (WAY M names "not Sal"). Y6 STOOD by file but for s.cards, NOT PRINTED.

## What only a start can say (not granted, not asked here)
Whether with WAY T or M the five cards are in the hand, within 0.15 m of the left hold (tests/table.carryfan.test.ts 156), while the hold is up; how many counts the cards are on their way; whether any pinned sum moves.
