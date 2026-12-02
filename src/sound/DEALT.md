# The cards dealt: the counts of each take in one place

MADE BY A TOOL, not typed: `npm run sound:dealtable -- --preset P --seed N --keep` (src/sound/testing/dealtable.mjs) keeps a take's record in src/sound/dealt/ and makes this file again from every record there. Every number is MEASURED by that run on the tree named in its line; a tree named "with changes not committed" or a commit that is on no pushed branch is a trial, and its line says so. Nobody has heard any of it.

| take | tree it ran on | cards | sounds | equal | same piece as the one before: by rest, by the log | starts before the leaving | mark to rest, worst, ms | mark to rest, each value in ms (cards) | piece longer than the flight | tail still running at the next start of the same seat | rule 3 shut-outs | no piece left |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| hand.whole, seed 2 | ae3e0d24 (a merge of cdb171ed and 9d48835a) | 27 | 27 | yes, one a card | 0, 0 | 0 | 6.0 | -3.4 (12), +3.8 (12), +6.0 (3) | 20 | 4 | 16 | 0 |
| review.hand, seed 27 | ae3e0d24 (a merge of cdb171ed and 9d48835a) | 27 | 27 | yes, one a card | 0, 0 | 0 | 6.0 | -3.4 (11), +3.8 (11), +6.0 (5) | 22 | 3 | 15 | 0 |

Rule 3 (B174): a piece whose start would fall before the card leaves the hand is not in that card's draw; a shut-out is a card that had at least one such piece. No piece left: every piece was shut out, the card takes today's draw and starts on its leaving tick.

## The cards dealt and their sounds: preset hand.whole, seed 2, 6840 ticks from the night's tick 1865

MEASURED by `npm run sound:dealtable` (src/sound/testing/dealtable.mjs): the game run in node, the table's `dealt` rows read on every tick, the rows of cards.deal read from the game's own sound log. Ticks are the night's ticks, 60 a second. The mark is the piece's loudest sample (B174, point 2). "Off" is the mark's time less the rest's time: over 0 the mark falls after the rest. Nobody has heard any of it.

| card | when | seat | slot | leaves | rests | flight | piece | starts | start at or after leaving | off, ms | place it sounds (x, y, z in room metres) | piece longer than flight |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| card.31 | deal | Donnie | 0 | 4264 | 4294 | 30 | cards.deal.3 | 4270 | yes | -3.4 | 0.2550, 0.7401, -0.1390 | yes (31.2 ticks) |
| card.15 | deal | You | 0 | 4277 | 4315 | 38 | cards.deal.2 | 4283 | yes | +6.0 | -0.1480, 0.7401, 0.4180 | no |
| card.12 | deal | Vince | 0 | 4290 | 4320 | 30 | cards.deal.3 | 4296 | yes | -3.4 | -0.2600, 0.7401, -0.0660 | yes (31.2 ticks) |
| card.51 | deal | Sal | 0 | 4302 | 4332 | 30 | cards.deal.4 | 4306 | yes | +3.8 | 0.0140, 0.7401, -0.2550 | yes (41.4 ticks) |
| card.8 | deal | Donnie | 1 | 4315 | 4345 | 30 | cards.deal.3 | 4321 | yes | -3.4 | 0.2550, 0.7401, -0.1170 | yes (31.2 ticks) |
| card.26 | deal | You | 1 | 4328 | 4366 | 38 | cards.deal.2 | 4334 | yes | +6.0 | -0.0740, 0.7401, 0.4180 | no |
| card.22 | deal | Vince | 1 | 4340 | 4370 | 30 | cards.deal.4 | 4344 | yes | +3.8 | -0.2600, 0.7401, -0.0880 | yes (41.4 ticks) |
| card.10 | deal | Sal | 1 | 4353 | 4383 | 30 | cards.deal.3 | 4359 | yes | -3.4 | -0.0080, 0.7401, -0.2550 | yes (31.2 ticks) |
| card.32 | deal | Donnie | 2 | 4366 | 4396 | 30 | cards.deal.4 | 4370 | yes | +3.8 | 0.2550, 0.7401, -0.0950 | yes (41.4 ticks) |
| card.11 | deal | You | 2 | 4378 | 4417 | 39 | cards.deal.3 | 4393 | yes | -3.4 | 0.0000, 0.7401, 0.4180 | no |
| card.25 | deal | Vince | 2 | 4391 | 4421 | 30 | cards.deal.4 | 4395 | yes | +3.8 | -0.2600, 0.7401, -0.1100 | yes (41.4 ticks) |
| card.20 | deal | Sal | 2 | 4404 | 4434 | 30 | cards.deal.3 | 4410 | yes | -3.4 | -0.0300, 0.7401, -0.2550 | yes (31.2 ticks) |
| card.39 | deal | Donnie | 3 | 4416 | 4446 | 30 | cards.deal.4 | 4420 | yes | +3.8 | 0.2550, 0.7401, -0.0730 | yes (41.4 ticks) |
| card.45 | deal | You | 3 | 4429 | 4467 | 38 | cards.deal.3 | 4443 | yes | -3.4 | 0.0740, 0.7401, 0.4180 | no |
| card.35 | deal | Vince | 3 | 4442 | 4472 | 30 | cards.deal.4 | 4446 | yes | +3.8 | -0.2600, 0.7401, -0.1320 | yes (41.4 ticks) |
| card.37 | deal | Sal | 3 | 4454 | 4484 | 30 | cards.deal.3 | 4460 | yes | -3.4 | -0.0520, 0.7401, -0.2550 | yes (31.2 ticks) |
| card.40 | deal | Donnie | 4 | 4467 | 4497 | 30 | cards.deal.4 | 4471 | yes | +3.8 | 0.2550, 0.7401, -0.0510 | yes (41.4 ticks) |
| card.42 | deal | You | 4 | 4480 | 4518 | 38 | cards.deal.3 | 4494 | yes | -3.4 | 0.1480, 0.7401, 0.4180 | no |
| card.17 | deal | Vince | 4 | 4492 | 4522 | 30 | cards.deal.4 | 4496 | yes | +3.8 | -0.2600, 0.7401, -0.1540 | yes (41.4 ticks) |
| card.21 | deal | Sal | 4 | 4505 | 4535 | 30 | cards.deal.3 | 4511 | yes | -3.4 | -0.0740, 0.7401, -0.2550 | yes (31.2 ticks) |
| card.14 | draw | Donnie | 1 | 5936 | 5966 | 30 | cards.deal.4 | 5940 | yes | +3.8 | 0.2550, 0.7401, -0.1170 | yes (41.4 ticks) |
| card.9 | draw | You | 0 | 6755 | 6796 | 41 | cards.deal.3 | 6772 | yes | -3.4 | -0.1480, 0.7401, 0.4180 | no |
| card.36 | draw | You | 1 | 6761 | 6802 | 41 | cards.deal.4 | 6776 | yes | +3.8 | -0.0740, 0.7401, 0.4180 | yes (41.4 ticks) |
| card.24 | draw | You | 2 | 6767 | 6808 | 41 | cards.deal.2 | 6776 | yes | +6.0 | 0.0000, 0.7401, 0.4180 | no |
| card.38 | draw | Sal | 0 | 6893 | 6923 | 30 | cards.deal.4 | 6897 | yes | +3.8 | 0.0140, 0.7401, -0.2550 | yes (41.4 ticks) |
| card.34 | draw | Sal | 1 | 6899 | 6929 | 30 | cards.deal.3 | 6905 | yes | -3.4 | -0.0080, 0.7401, -0.2550 | yes (31.2 ticks) |
| card.18 | draw | Sal | 3 | 6905 | 6935 | 30 | cards.deal.4 | 6909 | yes | +3.8 | -0.0520, 0.7401, -0.2550 | yes (41.4 ticks) |

Cards: 27. Sounds of cards.deal in the log: 27. EQUAL. Cards with exactly one sound: 27. Sounds that belong to no card: 0.
A piece the same as the one before, in the order the cards come to rest: 0. In the order of the log (the order the pieces start): 0.
Sounds that start before the card leaves: 0. The mark furthest from its rest: 6.0 ms (half a tick is 8.3 ms).
Cards whose piece is longer than the card's flight: 20. The piece is placed by its mark and not by its length; it starts inside the flight and rings on after the rest.
Cards whose piece still runs when the next card of the same seat starts its own: 4.
The plan's own counts: 27 cards read, 27 sounds written, 16 cards with a piece shut out of the draw by rule 3 (it would have started before the leaving), 0 cards with no piece left to draw, 0 still in the air at the take's end.

The game's own happenings in the take: deal_started 4232; deal_done 4233; cards_swapped 5917 (Donnie); cards_swapped 6724 (You); cards_swapped 6862 (Sal).
Before the take's first tick (1865) the game had already run from the night's start: 0 cards read and 0 sounds of cards.deal still in the log there; they are not in the counts above.

Made Dec 2, 2026, 11:22 AM MT on the tree ae3e0d24 (a merge of cdb171ed and 9d48835a).

## The cards dealt and their sounds: preset review.hand, seed 27, 9600 ticks from the night's tick 8252

MEASURED by `npm run sound:dealtable` (src/sound/testing/dealtable.mjs): the game run in node, the table's `dealt` rows read on every tick, the rows of cards.deal read from the game's own sound log. Ticks are the night's ticks, 60 a second. The mark is the piece's loudest sample (B174, point 2). "Off" is the mark's time less the rest's time: over 0 the mark falls after the rest. Nobody has heard any of it.

| card | when | seat | slot | leaves | rests | flight | piece | starts | start at or after leaving | off, ms | place it sounds (x, y, z in room metres) | piece longer than flight |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| card.46 | deal | Donnie | 0 | 9680 | 9710 | 30 | cards.deal.4 | 9684 | yes | +3.8 | 0.2550, 0.7401, -0.1390 | yes (41.4 ticks) |
| card.51 | deal | You | 0 | 9693 | 9731 | 38 | cards.deal.2 | 9699 | yes | +6.0 | -0.1480, 0.7401, 0.4180 | no |
| card.36 | deal | Vince | 0 | 9706 | 9736 | 30 | cards.deal.3 | 9712 | yes | -3.4 | -0.2600, 0.7401, -0.0660 | yes (31.2 ticks) |
| card.42 | deal | Sal | 0 | 9718 | 9748 | 30 | cards.deal.4 | 9722 | yes | +3.8 | 0.0140, 0.7401, -0.2550 | yes (41.4 ticks) |
| card.28 | deal | Donnie | 1 | 9731 | 9761 | 30 | cards.deal.3 | 9737 | yes | -3.4 | 0.2550, 0.7401, -0.1170 | yes (31.2 ticks) |
| card.49 | deal | You | 1 | 9744 | 9782 | 38 | cards.deal.2 | 9750 | yes | +6.0 | -0.0740, 0.7401, 0.4180 | no |
| card.39 | deal | Vince | 1 | 9756 | 9786 | 30 | cards.deal.4 | 9760 | yes | +3.8 | -0.2600, 0.7401, -0.0880 | yes (41.4 ticks) |
| card.32 | deal | Sal | 1 | 9769 | 9799 | 30 | cards.deal.3 | 9775 | yes | -3.4 | -0.0080, 0.7401, -0.2550 | yes (31.2 ticks) |
| card.17 | deal | Donnie | 2 | 9782 | 9812 | 30 | cards.deal.4 | 9786 | yes | +3.8 | 0.2550, 0.7401, -0.0950 | yes (41.4 ticks) |
| card.44 | deal | You | 2 | 9794 | 9833 | 39 | cards.deal.2 | 9801 | yes | +6.0 | 0.0000, 0.7401, 0.4180 | no |
| card.26 | deal | Vince | 2 | 9807 | 9837 | 30 | cards.deal.3 | 9813 | yes | -3.4 | -0.2600, 0.7401, -0.1100 | yes (31.2 ticks) |
| card.23 | deal | Sal | 2 | 9820 | 9850 | 30 | cards.deal.4 | 9824 | yes | +3.8 | -0.0300, 0.7401, -0.2550 | yes (41.4 ticks) |
| card.11 | deal | Donnie | 3 | 9832 | 9862 | 30 | cards.deal.3 | 9838 | yes | -3.4 | 0.2550, 0.7401, -0.0730 | yes (31.2 ticks) |
| card.22 | deal | You | 3 | 9845 | 9883 | 38 | cards.deal.4 | 9857 | yes | +3.8 | 0.0740, 0.7401, 0.4180 | yes (41.4 ticks) |
| card.25 | deal | Vince | 3 | 9858 | 9888 | 30 | cards.deal.3 | 9864 | yes | -3.4 | -0.2600, 0.7401, -0.1320 | yes (31.2 ticks) |
| card.13 | deal | Sal | 3 | 9870 | 9900 | 30 | cards.deal.4 | 9874 | yes | +3.8 | -0.0520, 0.7401, -0.2550 | yes (41.4 ticks) |
| card.2 | deal | Donnie | 4 | 9883 | 9913 | 30 | cards.deal.3 | 9889 | yes | -3.4 | 0.2550, 0.7401, -0.0510 | yes (31.2 ticks) |
| card.5 | deal | You | 4 | 9896 | 9934 | 38 | cards.deal.2 | 9902 | yes | +6.0 | 0.1480, 0.7401, 0.4180 | no |
| card.8 | deal | Vince | 4 | 9908 | 9938 | 30 | cards.deal.3 | 9914 | yes | -3.4 | -0.2600, 0.7401, -0.1540 | yes (31.2 ticks) |
| card.3 | deal | Sal | 4 | 9921 | 9951 | 30 | cards.deal.4 | 9925 | yes | +3.8 | -0.0740, 0.7401, -0.2550 | yes (41.4 ticks) |
| card.4 | draw | Donnie | 2 | 12310 | 12340 | 30 | cards.deal.3 | 12316 | yes | -3.4 | 0.2550, 0.7401, -0.0950 | yes (31.2 ticks) |
| card.21 | draw | Donnie | 3 | 12316 | 12346 | 30 | cards.deal.4 | 12320 | yes | +3.8 | 0.2550, 0.7401, -0.0730 | yes (41.4 ticks) |
| card.37 | draw | Donnie | 4 | 12322 | 12352 | 30 | cards.deal.3 | 12328 | yes | -3.4 | 0.2550, 0.7401, -0.0510 | yes (31.2 ticks) |
| card.35 | draw | You | 3 | 14337 | 14378 | 41 | cards.deal.4 | 14352 | yes | +3.8 | 0.0740, 0.7401, 0.4180 | yes (41.4 ticks) |
| card.10 | draw | You | 4 | 14343 | 14384 | 41 | cards.deal.2 | 14352 | yes | +6.0 | 0.1480, 0.7401, 0.4180 | no |
| card.0 | draw | Vince | 4 | 14511 | 14541 | 30 | cards.deal.3 | 14517 | yes | -3.4 | -0.2600, 0.7401, -0.1540 | yes (31.2 ticks) |
| card.30 | draw | Sal | 4 | 14696 | 14726 | 30 | cards.deal.4 | 14700 | yes | +3.8 | -0.0740, 0.7401, -0.2550 | yes (41.4 ticks) |

Cards: 27. Sounds of cards.deal in the log: 27. EQUAL. Cards with exactly one sound: 27. Sounds that belong to no card: 0.
A piece the same as the one before, in the order the cards come to rest: 0. In the order of the log (the order the pieces start): 0.
Sounds that start before the card leaves: 0. The mark furthest from its rest: 6.0 ms (half a tick is 8.3 ms).
Cards whose piece is longer than the card's flight: 22. The piece is placed by its mark and not by its length; it starts inside the flight and rings on after the rest.
Cards whose piece still runs when the next card of the same seat starts its own: 3.
The plan's own counts: 27 cards read, 27 sounds written, 15 cards with a piece shut out of the draw by rule 3 (it would have started before the leaving), 0 cards with no piece left to draw, 0 still in the air at the take's end.

The game's own happenings in the take: deal_started 9650; deal_done 9651; cards_swapped 12279 (Donnie); cards_swapped 14312 (You); cards_swapped 14492 (Vince); cards_swapped 14677 (Sal).
Before the take's first tick (8252) the game had already run from the night's start: 29 cards read and 29 sounds of cards.deal still in the log there; they are not in the counts above.

Made Dec 2, 2026, 11:21 AM MT on the tree ae3e0d24 (a merge of cdb171ed and 9d48835a).
