# The level way and the push on the thing asked for (B6333 (3)). By sum and by file; no run. 10:38 MT Dec 11

Scratch paper of the hands' builder; nothing here is offered or laid. Headset and a tracked hand: UNKNOWN.
Every number is BY SUM on my sheet (LEVEL_WAY_SUMS.py beside this paper, on GRIP_POINT_SUMS.py), none MEASURED.
The shop's numbers named here are his, MEASURED by him and carried by the lead in B6333 (3).

## By file
- On ad2d9f1e a pinched kind is reached by ONE reach from where the hand is to the grasp pose
  (scripted.ts 471, the branch with no point over the thing; 396-397 gives the from-over way to the fist alone).
- The push is the table's: src/scenes/table/index.ts 402 calls pushWith (queries.ts 787) each tick for a hand
  that holds nothing, with the grip point (the wrist + its turn times (0, -20, -80) mm, queries.ts 26).
  Its gates: flat motion (793), height within 25 mm of the thing (802), within 45 mm + the thing's radius and
  moving toward it (807). It takes no name of a thing to leave out.

## By sum: the pinch cannot come level to its hold without the gates passing
At the hold the grip point stands 30.7 mm flat from the thing's middle and 21.8 mm over it (my 9:12 sheet).
The round is 45 mm + the radius: dart 51.0, die 53.0, quarters 57.1, flare 64.0, bottle rocket 65.0. So the
grip point ends inside the round and inside the height gate for every one of these kinds, and a reach that
comes level has flat motion toward the thing on its last ticks.
From the rest pose, 17, 26 and 36 ticks, lift 0.10 and 0.18 of the way, bow -0.08, 0 and +0.08 (18 draws):

| kind, first place | hand | draws where the gates pass | ticks they pass, least to most | the grip point's flat way while they pass, mm |
|---|---|---|---|---|
| flare (250, 160) | right | 18 of 18 | 4 to 8 | 29.5 to 44.3 |
| flare | left | 18 of 18 | 3 to 7 | 33.2 to 63.5 |
| quarters (250, 120) | right | 18 of 18 | 3 to 7 | 21.7 to 34.9 |
| quarters | left | 18 of 18 | 3 to 6 | 24.9 to 40.9 |
| dart (200, 150) | right | 15 of 18 | 2 to 5 | 10.2 to 25.3 |
| dart | left | 18 of 18 | 2 to 5 | 14.3 to 36.1 |
| bottle rocket (180, 150) | right | 18 of 18 | 4 to 9 | 28.2 to 47.1 |
| bottle rocket | left | 18 of 18 | 3 to 8 | 29.9 to 59.1 |
| die (180, 90) | right | 17 of 18 | 2 to 5 | 13.4 to 29.8 |
| die | left | 18 of 18 | 2 to 5 | 15.4 to 38.6 |

The grip point's flat way while the gates pass is a mark of how far the push carries the thing (it is pushed
no slower than the hand along the hand's way, queries.ts 814-816), not a bound: a pushed thing may slide on
or leave the round. The sum's most is 63.5 mm; the shop's
MEASURED most is 62.9 mm. The sum's 177 of 180 draws fit his 777 of 848 held starts and 805 named at the
first move in kind, not in number: the draws here are the ends of the ranges, not his 900 starts.

## What follows, by sum
- No level way of the pinch leaves the thing unpushed while the table's line stands as it is: the grip point
  the table reads is 30.7 mm from the pinch, inside every one of these rounds.
- The from-over way moves nothing because its reach down has no flat motion (793). That way is in the
  hands' file alone (the stand-in's scripted.ts 326-327). It stands under B6267 (3) and is not opened.
- Leaving the thing asked for out of the push needs a line of the table's at index.ts 402 or queries.ts 787
  and a name from the hands, which no field of a hand's state gives today (state.ts 18-56). Not opened.

## Not summed
The push's speeds and easing; where the thing ends; the late holds; a hand that does not start from rest;
the solid's lag; a tracked hand.
