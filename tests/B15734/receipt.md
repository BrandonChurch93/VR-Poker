# BB · Typecheck and B15724 final unit result

Both commands exited 0 on verified `lead/join-b15734` commit `7b05617449fe932ad87214e0bcdebcb0828ade9a`, tree `3821b4578bdf4c157f5f5d2850159462d50e7d50`. The detached checkout differed from BA in exactly five paths and remained clean throughout.

| Check | Dec 20, 2026 MT | Elapsed through RC capture | Numeric RC | Result |
|---|---|---|---|---|
| [Stock typecheck](typecheck.log) | 23:11:48.128225620–23:11:57.654818425 | 9.526592805 s | [0](typecheck.rc) | No diagnostics |
| [B15724 start 3 of 3](late-voice.log) | 23:11:59.531691735–23:12:05.951749673 | 6.420057938 s | [0](late-voice.rc) | All five cases passed; Vitest 4.18 s |

The [typecheck gate](typecheck.gate) and [unit gate](late-voice.gate) record exact commands, estimates, limits, free bytes and reference verification. Dependencies matched the pinned installation and lazy fetching was disabled. The fixture matched Git blob `2fdf166a9a7512fb8f105e2388832c2c0cabd641`.

Each command wrote its full output directly to a separate local log and its numeric status to a separate file before review. Shared logs omit screen formatting, surrounding whitespace and the checkout path. Neither command reached its timeout. No other tests ran.

On a modeled audio clock, both delayed success and refusal followed by retry excluded the expired line and applied the normal 15- and 30-tick rules to the next voice. The control preserved an existing source during a later external suspension. These unit checks do not establish physical audibility or browser permission behavior.
