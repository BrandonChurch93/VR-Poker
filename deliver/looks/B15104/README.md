# Occupied seat impacts on J

Clean 838a3ca04d0202fe9c2c33f2beed99a8b69bc0de, tree 03f06b9683a903a83240a68d7078e1c93dba0838. External live night.later seed 1060, byHands, no autoplay. Rough game scene, no stand-ins, 1280×720, seat origin aimed toward table (camera parameters in frames). One earlier camera trial produced only an unthrown Vince control due to premature action detection; not counted. The paired run below used a fresh engine for each trajectory.

Both buy the ball at ante. Control leaves it alone and stops at wager start +40. Live adds a tracked take, wait and B15080 stroke starting the take 204 ticks before Vince contact (left) or 197 before Donnie (right). No pose writes. Inspect control vs recoil at the same tick; incoming is the last state before processing contact and recovered is +20. The thrower's hand can obscure the bet; L/R in the traces are the seated actor's world hand bones.

| Player | Wager interval | First hit | Control vs recoil | Later bounce starts |
|---|---|---:|---|---:|
| Vince | call 2128–2232 | 2148 | [control](Vince-control.jpg) / [hit](Vince-recoil.jpg) at 2156 | 2232 |
| Donnie | push a bet 1888–1980 | 1908 | [control](Donnie-control.jpg) / [hit](Donnie-recoil.jpg) at 1916 | 1980 |

Pair frames by t in each JSON. The angle between normalized rendered head boneQ values (twice acos of the clamped absolute dot) was 0, 0, 0.104640, 0.145324, 0.026162, 0 radians at offsets −4, 0, 4, 8, 16, 20 for both. Projected head centers at +8 moved 8.12 px for Vince and 2.54 px for Donnie. The head turns are brief, not the later queued bounce. Cards stayed held and both hand positions matched the control exactly at each sample, while the right hand moved 31.6 mm for Vince and 27.2 mm for Donnie between first and last samples.

Both first contacts were airborne and uncaught, before the table contact five ticks later. Both live hands completed 5329 deck checks, no rejected moves, matched physical stacks and ledger, showdown $160 to You, hand end tick 5328. No claim about control payout or a second hand.
