# B16319 · Two singles across, three held, none parked

The [test](two-across.test.ts) fails on [9df52d5](https://github.com/BrandonChurch93/VR-Poker/commit/9df52d5eea710162a6613f668d11c4c5095acc09) at line 303: the camera's price needs all four original tens but Sal takes only three. The shop refunds $40 at night end; the failure is non-delivery, not permanent loss. The [raw log](red.log) is unchanged, including terminal escapes.

Reused B16309's live engine and headsetSource with two emulated tracked controllers, not a hardware run. Wrist and finger trajectories only; no injected holds, presses, named destinations or autoplay. After the refused stack, the free hand puts the first loose card across at [.125,.075] and immediately reaches back for a second, putting it at [.035,.065] before withdrawing. No card is parked behind the line.

| Processed tick | Evidence in red.log |
|---|---|
| 5886 | Line 43: $10 offered against $20, refused too_few. Only stack.You.18 crosses. |
| 5934–6029, 6113–6209 | Lines 44–49: left takes and releases card.22 then card.10. |
| 6309 | Lines 50–53: count from 6237, slots [0,1], both loose and settled. Accepted after_draw fold, no shortcut, credit zero; $60 pot, $40 bank. |
| 6310 | Lines 54–55: both discards; fan still held, ten still across. |
| 6387, 6512 | Lines 58–59: $40 camera debit; Sal takes .17/.16/.15, left 1. |
| 7896, 9097, 9336 | Lines 60–61: price still owed at next prompt, full refund in taking_payment, kept_keys. No camera, no referee problems. |

The engine increments w.tick after processing: step 6309 is the snapshot before the fold, 6310 just after the fold, 6311 after confirmation. The confirmation log's nested tick is the same post-step value because stats overwrites it. At all three snapshots right holds fan.You with grabbedAt 1329 and pinch 1; left holds nothing, pinch 0, grabbedAt 6113, lastHeld card.10, letGoAt 6209. This differs from the [constructed no-remainder negative](../B16309/mixed-guards.test.ts), which assigns the pose without the grab and release history. This observation is not proof that timestamps alone establish a valid offer.

Setup plus one test start, no retries. Reused installed dependencies with unchanged package and lock. External manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 and all 15 hashes checked; 14,718,267,392 bytes free before test. Command: `timeout 180s npm test -- --no-file-parallelism --maxWorkers=1 tests/B16319/two-across.test.ts`. Wall 35.159 s, exit 1. Log SHA-256: `72bb14bb74200fe0bed02a686c86bbbe789f7c7f73554a1daf73002a9d0df2a8`.
