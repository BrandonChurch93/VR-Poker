# The head's largest step after a stopped laugh (the lead's B4406 (b), B4469 (3), B4560 (1))

A print. No change to the game's code, no bar, no row. Written Dec 8, 2026, 9:03 PM MT by the men's builder.

## How (all MEASURED)

- Tree: a local merge, never pushed, of agent/men-breath-act cf314303 with agent/whole-game-upper bacbade6 (tree of
  98101802). Rough tier. Node, vitest, one probe file (`zz_stophead.test.ts.txt` beside this file; never a test of
  the repository).
- The head is `body.mount`'s turn in the room between two drawn puppet steps (15 a second), in radians. The window is
  the stop's own step through 20 ticks after it. A stop is a laugh action that ends before its run's end.
- `rows.tsv` (ROWS): the harness of Sal's scene's second's row tests/scene.sal.laugh-stop-headstep.test.ts (73be8a00e):
  a night at rest, the row said by its own speaker, the puppet itself begins and stops the laugh. The 18 rows of
  src/scenes/men/laughbeats.json with beats and not silent, seeds 1987, 3, 2, 5, 9, drawn on every tick, once with the
  overlay and once without (`laughOver: false`; columns `alone_*`). 202 s. 82 stops: Sal 45, Donnie 37, Vince 0.
- `nights5.tsv` (NIGHTS): five whole nights (seeds 1987, 3, 2, 5, 9), list read, drawn on puppet steps. 461 s.
  38 stops: Sal 21, Donnie 17, Vince 0. Vince has no overlay and no laugh of his was stopped early.
- `steps_laid`: the overlay's size as laid on each drawn step of the window; its first number is the size laid on the
  stop's step. `drawn_step`: the clip step drawn last before the stop; `next_step_pose_rad`: the head's turn from that
  step to the next BY THE POSE ALONE (no face, no look), `rank_of_next` its rank among that clip's steps, `top3` the
  clip's three largest. This is not a drawn run that is not stopped; that reading is not made.

## Not known

- Why G5.r01 and D2.38 turn over 0.20 rad with and without the overlay (their pose step is under 0.08).
- Vince and Donnie under the film tier.
- The nights ended on ticks 122,309 / 102,170 / 71,632 / 97,740 / 143,852 as this probe read them; these are not the
  last ticks of tests/men.rowswhole's pins (113,921 / 96,413 / 67,059). Why is not read.

## Counts (MEASURED, by script from the two files)

- ROWS: 82 stops. Over 0.30 rad: 3; over 0.20: 11; over 0.10: 27 (all Sal: True). Laid 1.000 on the stop's step: 63; 0.000: 10; between: 9. Laid step in the clip's top 3: 6; of the stops over 0.10: 1. The largest step is the stop's own step: 32.
- ROWS, with against without the overlay: larger with on 60, smaller on 6, same on 16.
- NIGHTS: 38 stops. Over 0.30 rad: 5; over 0.20: 8; over 0.10: 13 (all Sal: True). Laid 1.000 on the stop's step: 28; 0.000: 4; between: 6. Laid step in the clip's top 3: 6; of the stops over 0.10: 3. The largest step is the stop's own step: 21.

## Worst first (stops that read the same clip step on several seeds are one line; the largest of them is shown)

### ROWS

| man | row | seeds | stop ticks | row tick | cause | largest step, rad | at | laid on the stop's step | the stop's step, rad | without the overlay, largest | clip, step laid | pose alone, rad | rank | top 3 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Sal | B2.r01 | 5 | 4252 | 65 | the row's beats | 0.3927 | +0 | 1.000 | 0.3927 | 0.1670 | sal.action.laugh.2 11 to 12 | 0.2360 | 2 of 49 | yes |
| Sal | F1.04 | 1987, 3 | 4372, 4372 | 185 | the row's beats | 0.3030 | +0 | 1.000 | 0.3030 | 0.1160 | sal.action.laugh.2 18 to 19 | 0.1885 | 7 of 49 | no |
| Sal | D2.106 | 5 | 4220 | - | his line ended or was cut (last D2.106) | 0.2487 | +8 | 0.000 | 0.1987 | 0.2487 | sal.action.laugh.2 6 to 7 | 0.0175 | 18 of 49 | no |
| Sal | G5.r01 | 1987, 3 | 4352, 4352 | 165 | the row's beats | 0.2468 | +0 | 1.000 | 0.2468 | 0.2414 | sal.action.laugh.2 13 to 14 | 0.0000 | 42 of 49 | no |
| Sal | F1.03 | 1987 | 4708 | 521 | the row's beats | 0.2089 | +0 | 1.000 | 0.2089 | 0.0290 | sal.action.laugh.3 10 to 11 | 0.2073 | 4 of 39 | no |
| Sal | D2.38 | 1987, 3, 2, 5, 9 | 4252, 4252, 4252, 4252, 4252 | 65 | the row's beats | 0.2043 | +0 | 1.000 | 0.2043 | 0.2683 | sal.act.D2.38.1 14 to 15 | 0.0754 | 7 of 40 | no |
| Sal | G5.r01 | 5 | 4352 | 165 | the row's beats | 0.1914 | +4 | 1.000 | 0.0226 | 0.0297 | sal.action.laugh.3 13 to 14 | 0.0000 | 22 of 39 | no |
| Sal | F1.03 | 3 | 4668 | 481 | a new run of the laugh | 0.1877 | +0 | 0.000 | 0.1877 | 0.1877 | sal.action.laugh.2 20 to 21 | 0.0000 | 27 of 49 | no |
| Sal | F1.03 | 2, 9 | 4708, 4708 | 521 | the row's beats | 0.1681 | +0 | 1.000 | 0.1681 | 0.1670 | sal.action.laugh.2 10 to 11 | 0.0000 | 42 of 49 | no |
| Sal | D1.r03 | 5 | 4260 | 73 | the row's beats | 0.1582 | +12 | 1.000 | 0.0487 | 0.1489 | sal.action.laugh.2 15 to 16 | 0.1051 | 10 of 49 | no |
| Sal | D1.r01 | 3, 2, 9 | 4236, 4236, 4236 | 49 | the row's beats | 0.1560 | +8 | 1.000 | 0.0220 | 0.0289 | sal.action.laugh.3 8 to 9 | 0.0000 | 18 of 39 | no |
| Sal | F1.04 | 2, 9 | 4372, 4372 | 185 | the row's beats | 0.1541 | +8 | 1.000 | 0.0113 | 0.0227 | sal.action.laugh.1 18 to 19 | 0.0042 | 20 of 43 | no |
| Sal | D1.r01 | 5 | 4236 | 49 | the row's beats | 0.1484 | +12 | 1.000 | 0.1218 | 0.2417 | sal.action.laugh.2 8 to 9 | 0.2360 | 5 of 49 | no |
| Sal | F1.03 | 3 | 4708 | 521 | the row's beats | 0.1468 | +4 | 1.000 | 0.0219 | 0.0290 | sal.action.laugh.3 9 to 10 | 0.0000 | 18 of 39 | no |
| Sal | D1.r03 | 1987 | 4260 | 73 | the row's beats | 0.1154 | +20 | 1.000 | 0.0011 | 0.0220 | sal.action.laugh.1 15 to 16 | 0.0042 | 18 of 43 | no |
| Sal | F1.04 | 5 | 4372 | 185 | the row's beats | 0.1087 | +0 | 1.000 | 0.1087 | 0.0290 | sal.action.laugh.3 18 to 19 | 0.1207 | 6 of 39 | no |
| Sal | D1.r03 | 3, 2, 9 | 4260, 4260, 4260 | 73 | the row's beats | 0.1082 | +12 | 1.000 | 0.0275 | 0.0295 | sal.action.laugh.3 15 to 16 | 0.0154 | 13 of 39 | no |
| Sal | D2.106 | 1987 | 4220 | - | his line ended or was cut (last D2.106) | 0.1053 | +8 | 0.000 | 0.0888 | 0.1053 | sal.action.laugh.1 6 to 7 | 0.0042 | 20 of 43 | no |
| Donnie | F1.34 | 5 | 4316 | 129 | the row's beats | 0.0960 | +20 | 0.048 | 0.0056 | 0.0960 | donnie.action.laugh.1 7 to 8 | 0.0641 | 1 of 27 | yes |
| Donnie | D1.r02 | 5, 9 | 4236, 4236 | 49 | the row's beats | 0.0827 | +0 | 1.000 | 0.0827 | 0.0667 | donnie.action.laugh.2 10 to 11 | 0.0403 | 8 of 23 | no |
| Sal | B2.r01 | 3, 2, 9 | 4252, 4252, 4252 | 65 | the row's beats | 0.0759 | +12 | 1.000 | 0.0282 | 0.0304 | sal.action.laugh.3 11 to 12 | 0.0154 | 15 of 39 | no |
| Donnie | B6.r01 | 5, 9 | 4244, 4244 | 57 | the row's beats | 0.0739 | +0 | 1.000 | 0.0739 | 0.0400 | donnie.action.laugh.2 11 to 12 | 0.0522 | 4 of 23 | no |
| Donnie | F1.34 | 3 | 4316 | 129 | the row's beats | 0.0732 | +20 | 0.048 | 0.0071 | 0.0732 | donnie.action.laugh.2 3 to 4 | 0.0191 | 16 of 23 | no |
| Donnie | F1.34 | 9 | 4316 | 129 | the row's beats | 0.0732 | +20 | 0.048 | 0.0088 | 0.0732 | donnie.action.laugh.3 7 to 8 | 0.0400 | 7 of 25 | no |
| Sal | D2.106 | 3, 9 | 4220, 4220 | - | his line ended or was cut (last D2.106) | 0.0689 | +0 | 0.000 | 0.0689 | 0.0689 | sal.action.laugh.3 6 to 7 | 0.2073 | 2 of 39 | yes |
| Sal | F1.03 | 5 | 4472 | 285 | a new run of the laugh | 0.0673 | +16 | 0.000 | 0.0212 | 0.0673 | sal.action.laugh.1 19 to 20 | 0.0000 | 38 of 43 | no |
| Donnie | D1.r02 | 2 | 4236 | 49 | the row's beats | 0.0666 | +4 | 1.000 | 0.0460 | 0.0278 | donnie.action.laugh.3 10 to 11 | 0.0403 | 5 of 25 | no |
| Donnie | B6.r01 | 1987, 3 | 4244, 4244 | 57 | the row's beats | 0.0656 | +4 | 1.000 | 0.0593 | 0.0274 | donnie.action.laugh.1 11 to 12 | 0.0539 | 4 of 27 | no |
| Donnie | F1.32 | 9 | 4532 | 345 | the row's beats | 0.0568 | +0 | 1.000 | 0.0568 | 0.0015 | donnie.action.laugh.2 7 to 8 | 0.0539 | 2 of 23 | yes |
| Sal | F1.03 | 5 | 4708 | 521 | the row's beats | 0.0562 | +4 | 1.000 | 0.0052 | 0.0217 | sal.action.laugh.1 10 to 11 | 0.0000 | 38 of 43 | no |
| Sal | D1.r01 | 1987 | 4236 | 49 | the row's beats | 0.0561 | +12 | 1.000 | 0.0427 | 0.0212 | sal.action.laugh.1 8 to 9 | 0.0565 | 7 of 43 | no |
| Sal | F1.03 | 1987, 2, 9 | 4472, 4472, 4472 | 285 | a new run of the laugh | 0.0537 | +16 | 0.000 | 0.0034 | 0.0537 | sal.action.laugh.3 19 to 20 | 0.0089 | 16 of 39 | no |
| Sal | G5.r01 | 2, 9 | 4352, 4352 | 165 | the row's beats | 0.0532 | +16 | 1.000 | 0.0138 | 0.0212 | sal.action.laugh.1 13 to 14 | 0.0000 | 38 of 43 | no |
| Sal | B2.r01 | 1987 | 4252 | 65 | the row's beats | 0.0513 | +0 | 1.000 | 0.0513 | 0.0217 | sal.action.laugh.1 11 to 12 | 0.0565 | 9 of 43 | no |
| Donnie | F1.32 | 5 | 4532 | 345 | the row's beats | 0.0499 | +0 | 1.000 | 0.0499 | 0.0011 | donnie.action.laugh.3 9 to 10 | 0.0522 | 1 of 25 | yes |
| Donnie | F1.33 | 9 | 4644 | 457 | the row's beats | 0.0465 | +0 | 1.000 | 0.0465 | 0.0031 | donnie.action.laugh.3 10 to 11 | 0.0403 | 5 of 25 | no |
| Donnie | F1.33 | 3 | 4644 | 457 | the row's beats | 0.0445 | +4 | 1.000 | 0.0380 | 0.0077 | donnie.action.laugh.1 6 to 7 | 0.0536 | 7 of 27 | no |
| Donnie | F1.33 | 2 | 4644 | 457 | the row's beats | 0.0440 | +4 | 1.000 | 0.0088 | 0.0094 | donnie.action.laugh.2 4 to 5 | 0.0224 | 14 of 23 | no |
| Sal | D2.106 | 2 | 4220 | - | his line ended or was cut (last D2.106) | 0.0437 | +4 | 0.000 | 0.0430 | 0.0437 | sal.action.sip.1 14 to 15 | 0.0343 | 11 of 63 | no |
| Donnie | F1.33 | 5 | 4644 | 457 | the row's beats | 0.0428 | +4 | 1.000 | 0.0097 | 0.0081 | donnie.action.laugh.1 10 to 11 | 0.0226 | 15 of 27 | no |
| Donnie | D2.78 | 1987, 3, 2, 5, 9 | 4232, 4232, 4232, 4232, 4232 | 45 | the row's beats | 0.0428 | +8 | 1.000 | 0.0324 | 0.0374 | donnie.act.D2.78.1 9 to 10 | 0.0226 | 16 of 28 | no |
| Donnie | F1.34 | 1987 | 4316 | 129 | the row's beats | 0.0401 | +20 | 0.048 | 0.0040 | 0.0401 | donnie.action.laugh.3 3 to 4 | 0.0295 | 11 of 25 | no |
| Donnie | F1.34 | 2 | 4316 | 129 | the row's beats | 0.0396 | +20 | 0.048 | 0.0093 | 0.0396 | donnie.action.laugh.1 5 to 6 | 0.0224 | 18 of 27 | no |
| Donnie | F1.35 | 9 | 4516 | 329 | the row's beats | 0.0393 | +4 | 1.000 | 0.0368 | 0.0079 | donnie.action.laugh.2 3 to 4 | 0.0191 | 16 of 23 | no |
| Donnie | F1.32 | 2 | 4532 | 345 | the row's beats | 0.0386 | +4 | 1.000 | 0.0087 | 0.0094 | donnie.action.laugh.1 5 to 6 | 0.0224 | 18 of 27 | no |
| Donnie | F1.32 | 1987 | 4532 | 345 | the row's beats | 0.0368 | +0 | 1.000 | 0.0368 | 0.0079 | donnie.action.laugh.2 3 to 4 | 0.0191 | 16 of 23 | no |
| Donnie | F1.33 | 1987 | 4644 | 457 | the row's beats | 0.0348 | +4 | 1.000 | 0.0092 | 0.0094 | donnie.action.laugh.3 6 to 7 | 0.0160 | 19 of 25 | no |
| Donnie | B6.r01 | 2 | 4244 | 57 | the row's beats | 0.0344 | +8 | 1.000 | 0.0241 | 0.0212 | donnie.action.laugh.3 11 to 12 | 0.0161 | 17 of 25 | no |
| Donnie | F1.35 | 5 | 4516 | 329 | the row's beats | 0.0336 | +4 | 1.000 | 0.0286 | 0.0087 | donnie.action.laugh.3 5 to 6 | 0.0091 | 23 of 25 | no |
| Donnie | F1.32 | 3 | 4532 | 345 | the row's beats | 0.0286 | +0 | 1.000 | 0.0286 | 0.0087 | donnie.action.laugh.3 5 to 6 | 0.0091 | 23 of 25 | no |
| Donnie | D1.r02 | 1987, 3 | 4236, 4236 | 49 | the row's beats | 0.0267 | +12 | 1.000 | 0.0099 | 0.0267 | donnie.action.laugh.1 10 to 11 | 0.0226 | 15 of 27 | no |
| Donnie | F1.31 | 1987, 3 | 4296, 4296 | 109 | the row's beats | 0.0155 | +0 | 1.000 | 0.0155 | 0.0039 | donnie.action.laugh.1 23 to 24 | 0.0227 | 14 of 27 | no |
| Donnie | F1.31 | 2 | 4296 | 109 | the row's beats | 0.0077 | +0 | 1.000 | 0.0077 | 0.0007 | donnie.action.laugh.3 23 to 24 | 0.0091 | 21 of 25 | no |
| Donnie | C10.r01 | 1987, 3 | 4304, 4304 | 117 | the row's beats | 0.0058 | +0 | 1.000 | 0.0058 | 0.0006 | donnie.action.laugh.1 25 to 26 | 0.0070 | 26 of 27 | no |

### NIGHTS

| man | row | seeds | stop ticks | row tick | cause | largest step, rad | at | laid on the stop's step | the stop's step, rad | without the overlay, largest | clip, step laid | pose alone, rad | rank | top 3 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Sal | B2.r01 | 1987 | 40956 | 64 | the row's beats | 0.4256 | +0 | 1.000 | 0.4256 | - | sal.action.laugh.2 11 to 12 | 0.2360 | 2 of 49 | yes |
| Sal | B2.r01 | 3 | 47764 | 67 | the row's beats | 0.4255 | +0 | 1.000 | 0.4255 | - | sal.action.laugh.2 11 to 12 | 0.2360 | 2 of 49 | yes |
| Sal | F1.04 | 3, 2 | 58784, 57712 | 185 | the row's beats | 0.3030 | +0 | 1.000 | 0.3030 | - | sal.action.laugh.2 18 to 19 | 0.1885 | 7 of 49 | no |
| Sal | D2.106 | 5 | 56204 | - | his line ended or was cut (last D2.106) | 0.3030 | +0 | 0.000 | 0.3030 | - | sal.action.laugh.2 6 to 7 | 0.0175 | 18 of 49 | no |
| Sal | D2.38 | 1987 | 117508 | 67 | the row's beats | 0.2277 | +0 | 1.000 | 0.2277 | - | sal.act.D2.38.1 15 to 16 | 0.0056 | 19 of 40 | no |
| Sal | D2.38 | 5 | 86548 | 64 | the row's beats | 0.2031 | +0 | 1.000 | 0.2031 | - | sal.act.D2.38.1 14 to 15 | 0.0754 | 7 of 40 | no |
| Sal | D2.38 | 9 | 113352 | 65 | the row's beats | 0.2030 | +0 | 1.000 | 0.2030 | - | sal.act.D2.38.1 14 to 15 | 0.0754 | 7 of 40 | no |
| Sal | F1.03 | 1987 | 104112 | 521 | the row's beats | 0.1874 | +0 | 1.000 | 0.1874 | - | sal.action.laugh.3 6 to 7 | 0.2073 | 2 of 39 | yes |
| Sal | D2.106 | 2 | 50400 | - | his line ended or was cut (last D2.106) | 0.1653 | +0 | 0.000 | 0.1653 | - | sal.action.laugh.1 6 to 7 | 0.0042 | 20 of 43 | no |
| Sal | D1.r03 | 1987 | 14612 | 72 | the row's beats | 0.1160 | +20 | 1.000 | 0.0011 | - | sal.action.laugh.1 15 to 16 | 0.0042 | 18 of 43 | no |
| Sal | F1.04 | 5 | 16444 | 185 | the row's beats | 0.1087 | +0 | 1.000 | 0.1087 | - | sal.action.laugh.3 18 to 19 | 0.1207 | 6 of 39 | no |
| Sal | D1.r03 | 3 | 69024 | 73 | the row's beats | 0.1082 | +12 | 1.000 | 0.0275 | - | sal.action.laugh.3 15 to 16 | 0.0154 | 13 of 39 | no |
| Sal | D1.r03 | 2 | 9668 | 75 | the row's beats | 0.0958 | +8 | 1.000 | 0.0034 | - | sal.action.laugh.3 16 to 17 | 0.0000 | 18 of 39 | no |
| Sal | B2.r01 | 9 | 22940 | 64 | the row's beats | 0.0841 | +12 | 1.000 | 0.0282 | - | sal.action.laugh.3 11 to 12 | 0.0154 | 15 of 39 | no |
| Sal | D2.106 | 1987, 3 | 46932, 19828 | - | his line ended or was cut (last D2.106) | 0.0619 | +20 | 0.000 | 0.0471 | - | sal.action.laugh.3 7 to 8 | 0.0154 | 13 of 39 | no |
| Donnie | F1.33 | 5 | 58928 | 457 | the row's beats | 0.0568 | +0 | 1.000 | 0.0568 | - | donnie.action.laugh.1 8 to 9 | 0.0539 | 4 of 27 | no |
| Donnie | F1.33 | 3 | 27864 | 457 | the row's beats | 0.0555 | +0 | 1.000 | 0.0555 | - | donnie.action.laugh.2 6 to 7 | 0.0641 | 1 of 23 | yes |
| Donnie | F1.31 | 3 | 16576 | 109 | the row's beats | 0.0548 | +0 | 1.000 | 0.0548 | - | donnie.action.laugh.1 21 to 22 | 0.0175 | 21 of 27 | no |
| Donnie | F1.34 | 1987, 3 | 32536, 7216 | 129 | the row's beats | 0.0515 | +20 | 0.048 | 0.0090 | - | donnie.action.laugh.2 4 to 5 | 0.0224 | 14 of 23 | no |
| Sal | D1.r01 | 5 | 18196 | 46 | the row's beats | 0.0464 | +16 | 1.000 | 0.0045 | - | sal.action.laugh.1 7 to 8 | 0.0000 | 38 of 43 | no |
| Donnie | F1.33 | 9 | 87996 | 457 | the row's beats | 0.0459 | +0 | 1.000 | 0.0459 | - | donnie.action.laugh.3 10 to 11 | 0.0403 | 5 of 25 | no |
| Donnie | F1.35 | 1987 | 50596 | 329 | the row's beats | 0.0415 | +0 | 1.000 | 0.0415 | - | donnie.action.laugh.3 3 to 4 | 0.0295 | 11 of 25 | no |
| Donnie | D2.78 | 1987 | 33668 | 42 | the row's beats | 0.0400 | +8 | 1.000 | 0.0321 | - | donnie.act.D2.78.1 9 to 10 | 0.0226 | 16 of 28 | no |
| Sal | F1.03 | 1987, 3, 9 | 25044, 82180, 78048 | 521 | the row's beats | 0.0367 | +12 | 1.000 | 0.0118 | - | sal.action.laugh.1 6 to 7 | 0.0042 | 20 of 43 | no |
| Donnie | F1.32 | 2 | 21828 | 345 | the row's beats | 0.0363 | +4 | 1.000 | 0.0106 | - | donnie.action.laugh.1 5 to 6 | 0.0224 | 18 of 27 | no |
| Donnie | F1.32 | 5 | 38804 | 345 | the row's beats | 0.0346 | +4 | 1.000 | 0.0220 | - | donnie.action.laugh.3 7 to 8 | 0.0400 | 7 of 25 | no |
| Donnie | F1.33 | 1987 | 12320 | 457 | the row's beats | 0.0326 | +4 | 1.000 | 0.0127 | - | donnie.action.laugh.3 6 to 7 | 0.0160 | 19 of 25 | no |
| Donnie | F1.31 | 1987, 9 | 43848, 55168 | 109 | the row's beats | 0.0177 | +0 | 1.000 | 0.0177 | - | donnie.action.laugh.1 23 to 24 | 0.0227 | 14 of 27 | no |
| Donnie | F1.34 | 2, 5 | 69720, 26408 | 129 | the row's beats | 0.0091 | +0 | 0.048 | 0.0091 | - | donnie.action.laugh.1 6 to 7 | 0.0536 | 7 of 27 | no |
| Donnie | F1.34 | 9 | 41608 | 129 | the row's beats | 0.0066 | +20 | 0.048 | 0.0048 | - | donnie.action.laugh.1 17 to 18 | 0.0641 | 1 of 27 | yes |
| Donnie | F1.34 | 2 | 48108 | 129 | the row's beats | 0.0064 | +0 | 0.048 | 0.0064 | - | donnie.action.laugh.3 8 to 9 | 0.0521 | 3 of 25 | yes |

