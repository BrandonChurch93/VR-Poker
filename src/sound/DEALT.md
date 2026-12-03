# The cards dealt: the counts of each take in one place

MADE BY A TOOL, not typed: `npm run sound:dealtable -- --preset P --seed N --keep` (src/sound/testing/dealtable.mjs) keeps a take's record in src/sound/dealt/ and makes this file again from every record there. Each line says how the take's lines were timed: the list read (the page's take; the tool's way from Dec 2, 2026, 8 PM MT on) or silent lengths (Node's old take, which the page never plays; `--silent-lengths`). Every number is MEASURED by that run on the tree named in its line; a tree named "with changes not committed" or a commit that is on no pushed branch is a trial, and its line says so. Nobody has heard any of it.

| take | how its lines were timed | tree it ran on | cards | sounds | equal | same piece as the one before: by rest, by the log | starts before the leaving | mark to rest, worst, ms | mark to rest, each value in ms (cards) | piece longer than the flight | tail still running at the next start of the same seat | rule 3 shut-outs | no piece left |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| hand.whole, seed 2 | the list read (76 of 657 lines timed from the list) | f1e57da3 | 27 | 27 | yes, one a card | 0, 5 | 0 | 4.4 | -3.4 (7), +3.8 (8), +4.4 (12) | 14 | 4 | 0 | 0 |
| review.hand, seed 27 | the list read (76 of 657 lines timed from the list) | f1e57da3 | 27 | 27 | yes, one a card | 0, 4 | 0 | 4.4 | -3.4 (8), +3.8 (8), +4.4 (11) | 12 | 3 | 0 | 0 |

Rule 3 (B174): a piece whose start would fall before the card leaves the hand is not in that card's draw; a shut-out is a card that had at least one such piece. No piece left: every piece was shut out, the card takes today's draw and starts on its leaving tick.

## The cards dealt and their sounds: preset hand.whole, seed 2, 6840 ticks from the night's tick 1865, the list read (76 of 657 lines timed from the list)

MEASURED by `npm run sound:dealtable` (src/sound/testing/dealtable.mjs): the game run in node, the table's `dealt` rows read on every tick, the rows of cards.deal read from the game's own sound log. Ticks are the night's ticks, 60 a second. The mark is the piece's loudest sample (B174, point 2). "Off" is the mark's time less the rest's time: over 0 the mark falls after the rest. Nobody has heard any of it.

| card | when | seat | slot | leaves | rests | flight | piece | starts | start at or after leaving | off, ms | place it sounds (x, y, z in room metres) | piece longer than flight |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| card.31 | deal | Donnie | 0 | 4264 | 4294 | 30 | cards.deal.5 | 4283 | yes | +4.4 | 0.2550, 0.7401, -0.1390 | no |
| card.15 | deal | You | 0 | 4277 | 4315 | 38 | cards.deal.4 | 4289 | yes | +3.8 | -0.1480, 0.7401, 0.4180 | yes (41.4 ticks) |
| card.12 | deal | Vince | 0 | 4290 | 4320 | 30 | cards.deal.5 | 4309 | yes | +4.4 | -0.2600, 0.7401, -0.0660 | no |
| card.51 | deal | Sal | 0 | 4302 | 4332 | 30 | cards.deal.4 | 4306 | yes | +3.8 | 0.0140, 0.7401, -0.2550 | yes (41.4 ticks) |
| card.8 | deal | Donnie | 1 | 4315 | 4345 | 30 | cards.deal.5 | 4334 | yes | +4.4 | 0.2550, 0.7401, -0.1170 | no |
| card.26 | deal | You | 1 | 4328 | 4366 | 38 | cards.deal.4 | 4340 | yes | +3.8 | -0.0740, 0.7401, 0.4180 | yes (41.4 ticks) |
| card.22 | deal | Vince | 1 | 4340 | 4370 | 30 | cards.deal.3 | 4346 | yes | -3.4 | -0.2600, 0.7401, -0.0880 | yes (31.2 ticks) |
| card.10 | deal | Sal | 1 | 4353 | 4383 | 30 | cards.deal.5 | 4372 | yes | +4.4 | -0.0080, 0.7401, -0.2550 | no |
| card.32 | deal | Donnie | 2 | 4366 | 4396 | 30 | cards.deal.4 | 4370 | yes | +3.8 | 0.2550, 0.7401, -0.0950 | yes (41.4 ticks) |
| card.11 | deal | You | 2 | 4378 | 4417 | 39 | cards.deal.5 | 4406 | yes | +4.4 | 0.0000, 0.7401, 0.4180 | no |
| card.25 | deal | Vince | 2 | 4391 | 4421 | 30 | cards.deal.4 | 4395 | yes | +3.8 | -0.2600, 0.7401, -0.1100 | yes (41.4 ticks) |
| card.20 | deal | Sal | 2 | 4404 | 4434 | 30 | cards.deal.5 | 4423 | yes | +4.4 | -0.0300, 0.7401, -0.2550 | no |
| card.39 | deal | Donnie | 3 | 4416 | 4446 | 30 | cards.deal.3 | 4422 | yes | -3.4 | 0.2550, 0.7401, -0.0730 | yes (31.2 ticks) |
| card.45 | deal | You | 3 | 4429 | 4467 | 38 | cards.deal.5 | 4456 | yes | +4.4 | 0.0740, 0.7401, 0.4180 | no |
| card.35 | deal | Vince | 3 | 4442 | 4472 | 30 | cards.deal.3 | 4448 | yes | -3.4 | -0.2600, 0.7401, -0.1320 | yes (31.2 ticks) |
| card.37 | deal | Sal | 3 | 4454 | 4484 | 30 | cards.deal.5 | 4473 | yes | +4.4 | -0.0520, 0.7401, -0.2550 | no |
| card.40 | deal | Donnie | 4 | 4467 | 4497 | 30 | cards.deal.3 | 4473 | yes | -3.4 | 0.2550, 0.7401, -0.0510 | yes (31.2 ticks) |
| card.42 | deal | You | 4 | 4480 | 4518 | 38 | cards.deal.5 | 4507 | yes | +4.4 | 0.1480, 0.7401, 0.4180 | no |
| card.17 | deal | Vince | 4 | 4492 | 4522 | 30 | cards.deal.4 | 4496 | yes | +3.8 | -0.2600, 0.7401, -0.1540 | yes (41.4 ticks) |
| card.21 | deal | Sal | 4 | 4505 | 4535 | 30 | cards.deal.5 | 4524 | yes | +4.4 | -0.0740, 0.7401, -0.2550 | no |
| card.14 | draw | Donnie | 1 | 5982 | 6012 | 30 | cards.deal.4 | 5986 | yes | +3.8 | 0.2550, 0.7401, -0.1170 | yes (41.4 ticks) |
| card.9 | draw | You | 0 | 6801 | 6842 | 41 | cards.deal.5 | 6831 | yes | +4.4 | -0.1480, 0.7401, 0.4180 | no |
| card.36 | draw | You | 1 | 6807 | 6848 | 41 | cards.deal.3 | 6824 | yes | -3.4 | -0.0740, 0.7401, 0.4180 | no |
| card.24 | draw | You | 2 | 6813 | 6854 | 41 | cards.deal.4 | 6828 | yes | +3.8 | 0.0000, 0.7401, 0.4180 | yes (41.4 ticks) |
| card.38 | draw | Sal | 0 | 6939 | 6969 | 30 | cards.deal.3 | 6945 | yes | -3.4 | 0.0140, 0.7401, -0.2550 | yes (31.2 ticks) |
| card.34 | draw | Sal | 1 | 6945 | 6975 | 30 | cards.deal.5 | 6964 | yes | +4.4 | -0.0080, 0.7401, -0.2550 | no |
| card.18 | draw | Sal | 3 | 6951 | 6981 | 30 | cards.deal.3 | 6957 | yes | -3.4 | -0.0520, 0.7401, -0.2550 | yes (31.2 ticks) |

Cards: 27. Sounds of cards.deal in the log: 27. EQUAL. Cards with exactly one sound: 27. Sounds that belong to no card: 0.
A piece the same as the one before, in the order the cards come to rest: 0. In the order of the log (the order the pieces start): 5.
Sounds that start before the card leaves: 0. The mark furthest from its rest: 4.4 ms (half a tick is 8.3 ms).
Cards whose piece is longer than the card's flight: 14. The piece is placed by its mark and not by its length; it starts inside the flight and rings on after the rest.
Cards whose piece still runs when the next card of the same seat starts its own: 4.
The plan's own counts: 27 cards read, 27 sounds written, 0 cards with a piece shut out of the draw by rule 3 (it would have started before the leaving), 0 cards with no piece left to draw, 0 still in the air at the take's end.
The force by the flight (the manager's call M52, step 2; config mix.dealForce, starting numbers): force 0.45 for a flight of 0.5 s (30 ticks) or under, 0.55 for 0.7 s (42 ticks) or over, even between; plain force is 0.5. The flights of this take: 30 ticks: force 0.45 (-0.90 dB against plain force), 19 cards; 38 ticks: force 0.516667 (+0.30 dB against plain force), 4 cards; 39 ticks: force 0.525 (+0.45 dB against plain force), 1 cards; 41 ticks: force 0.541667 (+0.75 dB against plain force), 3 cards. Cards whose level in the log lies further from the level of their force than the seeded spread (1.5 dB): 0.

The game's own happenings in the take: deal_started 4232; deal_done 4233; cards_swapped 5963 (Donnie); cards_swapped 6770 (You); cards_swapped 6908 (Sal).
Before the take's first tick (1865) the game had already run from the night's start: 0 cards read and 0 sounds of cards.deal still in the log there; they are not in the counts above.

Made Dec 2, 2026, 8:21 PM MT on the tree f1e57da3.

## The cards dealt and their sounds: preset review.hand, seed 27, 9600 ticks from the night's tick 8252, the list read (76 of 657 lines timed from the list)

MEASURED by `npm run sound:dealtable` (src/sound/testing/dealtable.mjs): the game run in node, the table's `dealt` rows read on every tick, the rows of cards.deal read from the game's own sound log. Ticks are the night's ticks, 60 a second. The mark is the piece's loudest sample (B174, point 2). "Off" is the mark's time less the rest's time: over 0 the mark falls after the rest. Nobody has heard any of it.

| card | when | seat | slot | leaves | rests | flight | piece | starts | start at or after leaving | off, ms | place it sounds (x, y, z in room metres) | piece longer than flight |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| card.46 | deal | Donnie | 0 | 9688 | 9718 | 30 | cards.deal.4 | 9692 | yes | +3.8 | 0.2550, 0.7401, -0.1390 | yes (41.4 ticks) |
| card.51 | deal | You | 0 | 9701 | 9739 | 38 | cards.deal.3 | 9715 | yes | -3.4 | -0.1480, 0.7401, 0.4180 | no |
| card.36 | deal | Vince | 0 | 9714 | 9744 | 30 | cards.deal.5 | 9733 | yes | +4.4 | -0.2600, 0.7401, -0.0660 | no |
| card.42 | deal | Sal | 0 | 9726 | 9756 | 30 | cards.deal.4 | 9730 | yes | +3.8 | 0.0140, 0.7401, -0.2550 | yes (41.4 ticks) |
| card.28 | deal | Donnie | 1 | 9739 | 9769 | 30 | cards.deal.5 | 9758 | yes | +4.4 | 0.2550, 0.7401, -0.1170 | no |
| card.49 | deal | You | 1 | 9752 | 9790 | 38 | cards.deal.4 | 9764 | yes | +3.8 | -0.0740, 0.7401, 0.4180 | yes (41.4 ticks) |
| card.39 | deal | Vince | 1 | 9764 | 9794 | 30 | cards.deal.3 | 9770 | yes | -3.4 | -0.2600, 0.7401, -0.0880 | yes (31.2 ticks) |
| card.32 | deal | Sal | 1 | 9777 | 9807 | 30 | cards.deal.5 | 9796 | yes | +4.4 | -0.0080, 0.7401, -0.2550 | no |
| card.17 | deal | Donnie | 2 | 9790 | 9820 | 30 | cards.deal.4 | 9794 | yes | +3.8 | 0.2550, 0.7401, -0.0950 | yes (41.4 ticks) |
| card.44 | deal | You | 2 | 9802 | 9841 | 39 | cards.deal.3 | 9817 | yes | -3.4 | 0.0000, 0.7401, 0.4180 | no |
| card.26 | deal | Vince | 2 | 9815 | 9845 | 30 | cards.deal.5 | 9834 | yes | +4.4 | -0.2600, 0.7401, -0.1100 | no |
| card.23 | deal | Sal | 2 | 9828 | 9858 | 30 | cards.deal.3 | 9834 | yes | -3.4 | -0.0300, 0.7401, -0.2550 | yes (31.2 ticks) |
| card.11 | deal | Donnie | 3 | 9840 | 9870 | 30 | cards.deal.5 | 9859 | yes | +4.4 | 0.2550, 0.7401, -0.0730 | no |
| card.22 | deal | You | 3 | 9853 | 9891 | 38 | cards.deal.3 | 9867 | yes | -3.4 | 0.0740, 0.7401, 0.4180 | no |
| card.25 | deal | Vince | 3 | 9866 | 9896 | 30 | cards.deal.4 | 9870 | yes | +3.8 | -0.2600, 0.7401, -0.1320 | yes (41.4 ticks) |
| card.13 | deal | Sal | 3 | 9878 | 9908 | 30 | cards.deal.5 | 9897 | yes | +4.4 | -0.0520, 0.7401, -0.2550 | no |
| card.2 | deal | Donnie | 4 | 9891 | 9921 | 30 | cards.deal.4 | 9895 | yes | +3.8 | 0.2550, 0.7401, -0.0510 | yes (41.4 ticks) |
| card.5 | deal | You | 4 | 9904 | 9942 | 38 | cards.deal.5 | 9931 | yes | +4.4 | 0.1480, 0.7401, 0.4180 | no |
| card.8 | deal | Vince | 4 | 9916 | 9946 | 30 | cards.deal.4 | 9920 | yes | +3.8 | -0.2600, 0.7401, -0.1540 | yes (41.4 ticks) |
| card.3 | deal | Sal | 4 | 9929 | 9959 | 30 | cards.deal.5 | 9948 | yes | +4.4 | -0.0740, 0.7401, -0.2550 | no |
| card.4 | draw | Donnie | 2 | 12354 | 12384 | 30 | cards.deal.4 | 12358 | yes | +3.8 | 0.2550, 0.7401, -0.0950 | yes (41.4 ticks) |
| card.21 | draw | Donnie | 3 | 12360 | 12390 | 30 | cards.deal.5 | 12379 | yes | +4.4 | 0.2550, 0.7401, -0.0730 | no |
| card.37 | draw | Donnie | 4 | 12366 | 12396 | 30 | cards.deal.3 | 12372 | yes | -3.4 | 0.2550, 0.7401, -0.0510 | yes (31.2 ticks) |
| card.35 | draw | You | 3 | 14381 | 14422 | 41 | cards.deal.5 | 14411 | yes | +4.4 | 0.0740, 0.7401, 0.4180 | no |
| card.10 | draw | You | 4 | 14387 | 14428 | 41 | cards.deal.3 | 14404 | yes | -3.4 | 0.1480, 0.7401, 0.4180 | no |
| card.0 | draw | Vince | 4 | 14555 | 14585 | 30 | cards.deal.5 | 14574 | yes | +4.4 | -0.2600, 0.7401, -0.1540 | no |
| card.30 | draw | Sal | 4 | 14740 | 14770 | 30 | cards.deal.3 | 14746 | yes | -3.4 | -0.0740, 0.7401, -0.2550 | yes (31.2 ticks) |

Cards: 27. Sounds of cards.deal in the log: 27. EQUAL. Cards with exactly one sound: 27. Sounds that belong to no card: 0.
A piece the same as the one before, in the order the cards come to rest: 0. In the order of the log (the order the pieces start): 4.
Sounds that start before the card leaves: 0. The mark furthest from its rest: 4.4 ms (half a tick is 8.3 ms).
Cards whose piece is longer than the card's flight: 12. The piece is placed by its mark and not by its length; it starts inside the flight and rings on after the rest.
Cards whose piece still runs when the next card of the same seat starts its own: 3.
The plan's own counts: 27 cards read, 27 sounds written, 0 cards with a piece shut out of the draw by rule 3 (it would have started before the leaving), 0 cards with no piece left to draw, 0 still in the air at the take's end.
The force by the flight (the manager's call M52, step 2; config mix.dealForce, starting numbers): force 0.45 for a flight of 0.5 s (30 ticks) or under, 0.55 for 0.7 s (42 ticks) or over, even between; plain force is 0.5. The flights of this take: 30 ticks: force 0.45 (-0.90 dB against plain force), 20 cards; 38 ticks: force 0.516667 (+0.30 dB against plain force), 4 cards; 39 ticks: force 0.525 (+0.45 dB against plain force), 1 cards; 41 ticks: force 0.541667 (+0.75 dB against plain force), 2 cards. Cards whose level in the log lies further from the level of their force than the seeded spread (1.5 dB): 0.

The game's own happenings in the take: deal_started 9656; deal_done 9657; cards_swapped 12323 (Donnie); cards_swapped 14356 (You); cards_swapped 14536 (Vince); cards_swapped 14721 (Sal).
Before the take's first tick (8252) the game had already run from the night's start: 29 cards read and 29 sounds of cards.deal still in the log there; they are not in the counts above.

Made Dec 2, 2026, 8:20 PM MT on the tree f1e57da3.
