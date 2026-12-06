# The hands: ruling B390, point 3 (taps and raps on a lying card)

Every number here is MEASURED by `pipeline/look/bench/hands_tools/knock_grid.ts` on the join's table
(`origin/agent/whole-game` `f936b8f0`, the draw's frame, seed 14), on scratch merges that were never pushed.
Each JSON has a `.record.json` beside it naming the commit it ran from, with 0 changes.

## 3 (i): a fist's rap on a card lying flat counts as on the felt

Code: `11724e88eb679517022517ed3e2c42b3bf8bfb56` (`src/hands/system.ts`, the contract's row, `tests/hands.knock-or-take.test.ts`).

`join_fist_on_cards.json`:

| row | struck | sent one move | sent none |
|---|---|---|---|
| fist, rapped and lifted | 226 | 223 | 3, all on the roll of notes |
| fist, stayed down | 226 | 0 | 226 |
| fist, lifted late | 226 | 0 | 226 |
| open hand, tapped and lifted | 234 | 168 (as before) | 66 (as before) |

No run sent two moves. Strike to move: 7 ticks median, 8 worst.
Every row that must send none still sends none: slide then close 0 of 234, the cards rows 0 of 80, the reach rows 0.

`tests_on_the_rule_before.txt`: the test file run on the rule before this commit, 5 of 44 fail.
`test_broken_on_purpose.txt`: the rule's "no card moved more than 2 mm" switched off once; the test
"a card that moves more than 2 mm under the fist" fails, as it should. The switch was put back before the commit.

A reading, said so it can be overruled: "a card lying flat" is any flat thing no higher than 2 mm. On this table
that is his lying cards, the house card and the ranking card.

## 3 (ii): an open hand's tap on his own lying cards, measured only

`scratch_open_hand_on_his_cards.patch` is the whole change (two lines), on a scratch commit that is not pushed and
is not offered for merging. With it, his own lying cards count as felt for the open hand too (no close, no card
moved more than 2 mm, lifted in time).

`scratch_open_hand_on_his_cards.json`:

| row | runs | sent a move |
|---|---|---|
| the 50 taps on his cards (tapped and lifted) | 50 | 50 |
| open hand, tapped and lifted, all spots | 234 | 218 (16 none: 8 a fingertip on a card in the gap, 7 the house card, 1 the glass) |
| touch a card, the hand lands on the card | 20 | 20, by mistake |
| slide a card, the hand lands on the card | 20 | 0 |
| touch or slide, the palm lands beside the fan | 40 | 0 |
| slide then close | 234 | 0 |
| takes on purpose, stacks to bet | all | 0 |
| open hand, stayed down or lifted late | 234 each | 0 |

The 20 mistakes are every touch run: the tool's touch is the hand set down on the card for 6 ticks and lifted,
which is the same movement as a tap, so the rule cannot tell them apart.
