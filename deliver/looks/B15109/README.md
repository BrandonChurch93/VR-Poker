# B15109 · Purchased dart launches across a live hand

MEASURED on F 47fb7b45d2ce6a8bf06e8ec5a4a7e8418abf6be0. Added only tests/B15109/paid.test.ts and this evidence. All 21 independent trials reached the intended man by free flight, got a matching shop event, game receipt and line start, finished the hand and reached the next player betting turn. Sal and Vince caught seven each. Seven bounced off Donnie.

The stage refers to release, sampled before the input step. Deal lasts one tick, so all three deal flights hit in before_draw. Every other flight hit in the launch stage. Columns give contact / talk.started tick for that target. These are engine line starts and sound event IDs, not proof of audible playback or visual alignment.

| Stage | Release | Sal G3.04 | Vince G3.05 | Donnie G3.06 |
|---|---:|---:|---:|---:|
| ante | 1178 | 1195 / 1254 | 1195 / 1254 | 1196 / 1254 |
| deal | 1650 | 1667 / 1669 | 1667 / 1713 | 1668 / 1669 |
| before_draw | 1654 | 1671 / 1673 | 1671 / 1717 | 1672 / 1673 |
| draw | 2760 | 2777 / 2858 | 2777 / 2858 | 2778 / 2858 |
| after_draw | 3497 | 3514 / 3604 | 3515 / 3604 | 3515 / 3604 |
| showdown | 4410 | 4428 / 4546 | 4427 / 4546 | 4428 / 4546 |
| pot | 4940 | 4959 / 5382 | 4958 / 5382 | 4956 / 5382 |

Each live night.later seed 1060 uses two synthetic tracked controllers, no autoplay. Right fingertip taps the house card, with one two-stack $20 debit and three owned, settled darts at 1048. Left trigger grips bought.1.2 at 1113. The wrist accelerates in a straight line for four ticks toward a ballistic aim computed from the drawn head; it opens on the last. No direct command to buy, grip, launch, hit or answer. Ordinary poker shortcuts advance play. The first positive-speed collision of that dart after release names the intended man in all 21. Catch proof includes shop.dartHeld for the matching dart and man plus catch.palm. Bounce proof includes collision, no catch and darts.bounce naming the man, not just the subsequent floor sound.

Active wrist peak distance to its leaned shoulder: right purchase 0.467 m, left pickup 0.490 m, left stroke at most 0.337 m. Arm bound 0.56 m. Lean up to 0.318 m. Maximum stroke step 0.0625 m at 60 Hz. Does not measure inactive wrist comfort, controller hardware, or a human's accuracy. No headset or camera evidence.

Settlement checks: showdown, matching pot push ($160 to You), every seat's balance including purchase, physical stacks at end and next turn, fresh deal, 52 unique IDs and matching seat cards. In cells.json reaches means contact from a tracked release, responds means the shop and game receipts, finishes means settlement plus redeal. Fields phase and releaseStage are launch stages; hitStage is separate.

Not the desktop floor/board/rail routes in shop.darts-live-gap, B14857 Sal superseding-release control at 1052 or the injected-flight unit fixtures. No repeated trials. The smoke and first five established the schedule; the three before_draw trials entered deal at 1650, so the still-unrun deal selector was set to wind up at 1647. Only that unrun timing and removal of a redundant catch-ID collector differ from the first six. The final harness is f2fe9c225c5bdf28f1114016e675f0c9b14327ad.

Run NO_COLOR=1 npm test -- --maxWorkers=1 tests/B15109/ -t with each selector in order. Durations 18.22, 62.28, 65.17, 72.83, 76.03 s. Raw logs preserve each selector and output.

```sh
"Sal.*ante"
"'before_draw'|'(Donnie|Vince)' 'ante'"
"'deal'|'(Sal|Donnie)' 'draw'"
"'Vince' 'draw'|'after_draw'|'Donnie' 'showdown'"
"'(Sal|Vince)' 'showdown'|'pot'"
```
