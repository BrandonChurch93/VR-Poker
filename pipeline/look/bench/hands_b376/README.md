# The knock move goes out on the lift (ruling B376)

Three runs of `pipeline/look/bench/hands_tools/knock_grid.ts`, each from a clean commit named in its `.record.json`:
`join_before.json` (the whole-game join `f936b8f0` with the tool only, so the rule of B360), `join_after.json` (the same
join with the rule of B376) and `branch_after.json` (this branch's own table). Every number here was MEASURED by that
tool. The hand is the script's. A player's own timing, and how long a player's own tap stays on the felt, are UNKNOWN.

The grid: his two resting boxes, a spot every 2 cm, 128 a box, 256 in all: 166 on the felt, 68 on the rail, 22 past the
table. 234 can be struck. The script's tap comes down at 0.84 m/s, goes 1 cm into the felt and comes up again at once.

## On the join

| What the hand does | Struck | Sends one knock MOVE, before | after |
| --- | --- | --- | --- |
| Open hand tapped and lifted | 234 | 82 (26 of the 166 on the felt) | 168 (100 of the 166 on the felt, 68 of the 68 on the rail) |
| Open hand struck and left down | 234 | 82 | 0 |
| Open hand struck, lifted later than `tapLiftSeconds` | 234 | 82 | 0 |
| Fist rapped and lifted | 226 | 226, on the strike | 177 (117 on the felt), on the lift |
| Fist struck and left down | 226 | 226 | 0 |
| Fist struck, lifted later than `tapLiftSeconds` | 226 | 226 | 0 |
| Open hand strikes, slides along the felt to the nearest thing, closes 0.6 s after the strike | 234 | 82 | 0 |
| Touches one of his five cards, the hand landing on the card (fast, slow) | 20 | 0 | 0 |
| Slides one of his five cards, the hand landing on the card (fast, slow) | 20 | 0 | 0 |
| Touches one of his five cards, the palm landing on the felt beside it (fast, slow) | 20 | 3 | 0 |
| Slides one of his five cards, the palm landing on the felt beside it (fast, slow) | 20 | 3 | 0 |
| Takes the nearest thing: comes down eased, stops, closes | 171 | 0 | 0 |
| Takes it: comes down open at the knock's speed, stops 2 ticks, closes | 189 | 0 | 0 |
| Takes it: closes while arriving | 0 | 0 | 0 |
| Takes it: closes in one tick as it lands | 0 | 0 | 0 |
| Picks up the top stack of a pile to bet (6 runs a way, 4 ways) | 0 | 0 | 0 |
| Fist rap, fist made long before the carry | 226 | 226 | 173 |
| Fist rap, fist made as the hand sets off | 226 | 226 | 173 |
| Fist rap, fist made over the spot | 223 | 223 | 173 |
| Fist rap, fist made on the way down | 234 | 234 | 165 |

No run sent two moves. The strikes, the table's event and the sound are the same before and after in every row.

The delay from the strike to the move, for the script's taps that sent one: median 7 ticks, worst 8, least 7 (open, 168
taps; fist, 177 taps). Before: 15 ticks for the open hand, 0 for the fist.

## Each spot that struck and sent none, with its reason (join, after)

Open hand tapped and lifted, 66 spots. L and R are his left and right box; the numbers are x (to that side) and z in metres.

- Landed on his card `card.46`, 10: L 0.07 and 0.09, z 0.38 to 0.46.
- Landed on his card `card.50`, 15: L 0.13, 0.15 and 0.17, z 0.38 to 0.46.
- Landed on his card `card.38`, 10: R 0.07 and 0.09, z 0.38 to 0.46.
- Landed on his card `card.34`, 15: R 0.13, 0.15 and 0.17, z 0.38 to 0.46.
- Landed on the house card, 7: R 0.07 z 0.30, 0.32, 0.34; R 0.09 z 0.30, 0.32, 0.34; R 0.11 z 0.30.
- Landed on his glass, 1: R 0.21 z 0.36.
- Struck bare felt in the gap between two of his cards with a fingertip lying on a card, 8: L 0.11 z 0.38 to 0.44
  (`card.50`), R 0.11 z 0.38 to 0.44 (`card.34`).

Fist rapped and lifted, 49 spots, every one a strike that landed on a thing: `card.46` 8, `card.50` 12, `card.38` 8,
`card.34` 12, the house card 6, his roll 3. The spots are in `join_after.json` under
`moveSummary.taps["fist, lift"].spotsThatSentNone`.

The four fist rows at the foot of the table: every strike that sent none landed on a thing (his cards, the house card,
his roll, his glass); the counts by thing are under `moveSummary.fistKnocks.<way>.reasons`. With the fist made over the
spot, 3 runs took the glass in place of striking (the same 3 before).

## On this branch's own table (`branch_after.json`)

Open tapped and lifted: 168 of 234 send one (100 of 166 on the felt), the same 66 spots send none for the same reasons.
Fist rapped and lifted: 178 of 226 (118 on the felt); the 48 that send none all landed on a thing (cards 40, house card
6, roll 2). Left down and lifted late, open and fist: 0. Slide and close: 0 of 234 struck. Cards, on and beside: 0 of 80.
Takes on purpose: 0. Stacks: 0. Delay: median 7, worst 8, least 7 ticks.

## The rule as built, and what in it is this unit's own reading

`src/hands/system.ts`. At a strike on bare felt or rail the hand waits. While it waits, in this order: it holds a thing,
none; it closed from open after the strike tick, none; a fingertip is on a lying card of his, none; a card of his moved
more than `tapSlidM` (0.002 m), none; more than `tapLiftSeconds` (0.5 s, 30 ticks) have gone, none; the tracked hand's
own lowest knuckle or fingertip is `tapLiftM` (0.02 m) or more above the surface it struck, the move goes out on that
tick. A lift on tick 30 sends; on tick 31 it does not. Open hand and fist alike. `tapClearM` and the 15 tick wait are gone.

Not in the ruling's words, chosen here, and open to a ruling:

1. "Lands on a thing": a thing standing up from the felt counts with the knuckle's radius (9.5 mm) round it; a card lying
   flat counts only when the struck point is over the card itself.
2. "Touched a card": a fingertip's middle over the card and no more than `tapTouchM` (0.004 m) above the felt (above the
   hand's lowest point when the tracked hand has sunk into the felt).
3. A fist's folded fingers are not counted as fingertips on a card: what a fist touches is what it struck.
4. The desktop knock key and a script knock that names no spot now go to the bare felt nearest their spot
   (`src/hands/bare.ts`), because the key's knock with the pointer across the table landed on his own middle card and by
   (b) sent none. A script line that names a spot is left where it is.

## The tests on the rule before

`tests_on_the_rule_before.txt`: `tests/hands.knock-or-take.test.ts` (38 tests) run on the rule of B360. 28 fail, 10 pass.
The 10 that pass are the ones the rule before already met: the table set once, the controller's grip knock, the takes, the
spent fist, the four reach grids, the reach for five kinds of thing, and the open hand that closes where it struck and
then lifts.
