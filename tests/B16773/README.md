# B16773 — hand pressure through a visible take

Base 0af3f6419aff512098280419ce3f97e7a6f5c64b, tree 2777f921b242bfb9a8565c1b3566824dddb2e587. No product changes. The world writes one named stop on table acceptance, not on the preceding request while the can is still in the player's grip. The player closes the loop then, with a 3-tick (50 ms) fade at its last panner position. This is not a claim of instantaneous acoustic silence.

| World tick at 60 Hz | Talk callback | Immediate shop |
|---|---:|---:|
| Two quick aimed presses | 101, 281 | 101, 281 |
| Sustained press away / loop play | 461 / 473 | 461 / 473 |
| Turn into Vince / take requested | 510 / 511 | 510 / 510 |
| Away, no mist, loop stop | 512 | 511 |
| Catch / rest | 559 / 627 | 558 / 626 |
| Give-back row / air / regrip still pinched | 671 / 672 / 673 | 670 / 671 / 672 |
| Low then fresh high / new loop play | 695→696 / 708 | 694→695 / 707 |
| Release stop | 742 | 741 |

Each column compares the full spray sound rows at 47 and 48 stationary fillers. Only 48 reserves made.48. The internal engine stop hook is stamped one later than the world row because the engine increments its clock before stopping; the sound player reads the world. The old row never regains activePressure. Even with a stale holds id on the first away tick and a moving wrist, no extra voice starts. Both active loops follow the can center; translating just the can 80 mm in a same-tick fork moves the working end and every sampled mist puff 80 mm.

This is a controlled integration bench, not a rendered preset, hardware listening test or full game. It supplies inventory, tracked grip/poses, a hand-end event and regrip. It runs the real hand reader, shop, stepBought, game/talk event bridge, effect pieces and player with fake loaded audio buffers. The separate capture-mode shop.use control rejects empty targets and accepts Sal (81 play, 82 stop, anonymous hairspray, no pressure receipt). No B16769 rerun.

J2 passed both physical comparisons; the script fixture incorrectly expected empty targets to work. J3 retained that rejection, added a valid target and explicit catch, grip and fade checks. Sparse tsc --noEmit and vitest run tests/B16773/taken-spray.test.ts --maxWorkers=1 --retry=0 --reporter=verbose passed J3 (3/3). Logs include both hook and world rows.
