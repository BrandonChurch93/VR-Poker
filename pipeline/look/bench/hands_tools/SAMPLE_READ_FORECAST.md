# The sums of places set against a measure by sample: tool and forecast first. 11:29 MT Dec 11

The hands' builder, by the lead's B6375 (4): "one read on the trial 1708c54c with no src line changed, on seed
1987 alone, tool and forecast pushed first: for each of the five kinds and each hand, the take played at two
listed places your sums call clear and two they call not clear, as far as the lists hold such places".

## The samples, chosen by rule before any take is played
- From the sums' own print (fromover_prints/places14.txt): for each kind and hand, the first two places in list
  order the sum calls CLEAR and the first two it calls NOT CLEAR, place 1 left out (it is MEASURED on ten seeds
  already). Lists: the first table's game list for the flare, the quarters and the darts; the tip's own list for
  the dice and the bottle rocket. The list is fromover_strips/samples.json: 36 samples, 16 CLEAR and 20 NOT CLEAR.

| kind | hand | CLEAR at | NOT CLEAR at |
|---|---|---|---|
| bottle rocket | right | 5 (the list holds one) | 2 (clear in 3 of 9 draws), 3 |
| bottle rocket | left | 2, 3 | 6, 7 |
| dice | right | 2, 5 | 3, 4 |
| dice | left | 4, 5 | 2, 3 |
| darts | right | 5, 6 | 2, 3 |
| darts | left | none (the list holds none) | 2, 3 |
| quarters | right | 2, 6 | 3, 4 |
| quarters | left | 5, 8 | 2, 3 |
| flare | right | 4 (the list holds one) | 2, 3 |
| flare | left | 2, 3 | 4, 7 |

## The tool (fromover_strips/sample.print.ts) and its limits
- The order is served as the game serves it (seed 1987, night.later), then its things are PUT at the listed place
  and turn by a write to the world (the table's own memberStep and landingQ, read only), and the world steps one
  second. The table did not serve it there: in a game an order lands at a later place because earlier places
  are taken, and what took them is not on the felt here. The sums were made the same way, so this sets the sum
  against a measure and says nothing of what a game lays.
- For each sample the tool prints where the asked thing lies after the second and how far off the listed place,
  the sum read again for the asked thing as it lies, then the take as fromover.print.ts reads it: the way, the
  hold's tick, what moved before the hold, the least clearance and against what.
- A place of darts was read in the list by its worst dart; the take asks the first dart by id. The tool's own
  sum is for that dart alone, so the two calls may differ at the darts.
- One seed, one night, from rest. Run on trial 1708c54c's tree, the tool the only thing not of that tree.

## Forecast
| what | forecast |
|---|---|
| things lie within 0.5 mm of the listed place after one second | 30 to 36 of 36 |
| the tool's sum for the asked thing agrees with the list's call | 30 to 36 of 36 (the darts may differ) |
| of the samples the tool's sum calls CLEAR, the take goes from over | all but 0 to 2 |
| of the samples the tool's sum calls NOT CLEAR in 0 of 9 draws, the take keeps today's way | all but 0 to 2 |
| of the takes that go from over: held | all |
| of the takes that go from over: the asked thing moved before the hold | 0 |
| of the takes that go from over: least clearance MEASURED | 14 mm or more in all |
| of the takes that go from over: MEASURED least under the sum's least (the worst of nine draws) by over 2 mm | 0 to 3 |
| of the takes that keep today's way: the asked thing moved before the hold | 14 to 20 of about 20 |
| a tick outside hands.checks | 0 of 36 |

- A red I would mail at once: a take that goes from over with a MEASURED least under 14 mm, or with any thing
  moved before the hold; a sample the sum calls CLEAR in 9 of 9 whose take keeps today's way (the sum then
  claims more than the trial gives).
- Nothing is named, offered or laid by this read. No bar is called MET on it.
