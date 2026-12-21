# VR Poker · B15505 AJ visit, second attempt

**Partial result: paid hand and voluntary Leave observed. Return to the lobby and fresh seating not confirmed.** The visitor hit the 225-second limit during shutdown. No replay. The [earlier failed run](https://github.com/BrandonChurch93/VR-Poker/tree/eb76153b7573f144252357a829a9777480d535e9/tests/B15505) is preserved separately.

This visit used the [AJ player](https://github.com/BrandonChurch93/VR-Poker/tree/370a35f153bb2b9c1a9441a56c741c2e24061f64/tests/B15502) at a0e05049d3875d7ef76815bf2a9776dc3b6946d4 in one private Chromium tab on loopback, seed 1987. The local preflight and remote digest matched the pinned build. The original managed log is in cancel.log. No game state writes, clock forcing, reloads or deployed site were used.

## Observations from cancel.log

- One Tesla T4, 2 CPU, 8192 MiB, no retries, one container. ANGLE identified NVIDIA Tesla T4. Sit was visible but disabled at 19.674s, actionable by 19.876s. The seated frame passed the hardware pixel, actor, context and browser checks at 27.495s.
- A ante, Space check, 2 and 4 marked, D exchanged two, A called, S showed. At 161.374s the pot went from 100 to zero. You held 270, Donnie 170, Vince 190, Sal 170. Hand two reached the player's next ante at 170.235s.
- W raised the watch, H opened help, L held Leave from contact tick 9706. At release tick 9920, the game reported reason left. Farewell recorded at tick 9921 with 14,130 balance checks and no recorded failure.
- The inner watchdog fired at 205.002s awaiting the lobby. Last reported tick 10576: game over, reason left, still seated, Sit unavailable, pot 30, stacks 770, no reported errors or lost context. Error checkpoints committed at 207.674s and 218.733s. The call was canceled at 225s and its same-ID timeout-zero read confirmed FunctionTimeoutError.

The remote checkpoints are recorded under vr-poker-b15505b:/B15505b/. The managed file read of payout.jpg was denied (404) and cancellation prevented direct return. No downloaded JPEG or independently verified image digest is claimed. No hosted, headset or audio judgment follows from this check.
