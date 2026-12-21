# B16020 · Open and close wrist Help with the mouse

**14/15 checks passed; exit 2 retained.** Holding the pointer down did not toggle Help. Releasing it led to a fingertip press, Sal's reaction and the rules on the wrist. A second pointer click closed Help. The one failing predicate counted all hand activity as a change to poker; the balances and pending ante did not change.

[Sealed P](../B16010/PACKAGE.md) b77881f3bf6f14286ebb38533b6c5f55719c441f. One stepped local live visit; count as attempt 2 including the [prior S observation](https://github.com/BrandonChurch93/VR-Poker/blob/b77881f3bf6f14286ebb38533b6c5f55719c441f/kit/PROGRESS.md#L4939). See [Help rules](https://github.com/BrandonChurch93/VR-Poker/blob/b77881f3bf6f14286ebb38533b6c5f55719c441f/kit/02-SUBJECT.md#L129-L138), [pointer control fixture](https://github.com/BrandonChurch93/VR-Poker/blob/b77881f3bf6f14286ebb38533b6c5f55719c441f/tests/hands.mouse-watch-glass.test.ts#L49-L76). No repeat, game edits, touch injection, H or L, autoplay or deployment.

## Four original stills

| State tick | Observed result |
|---|---|
| [3702 · raised](observed/01-raised.png) | After trusted Sit, W at the first You ante. Empty hands, no Help. Both clicks were aimed from the live wrist, via watchButton and mouseAt, at canvas page coordinates (564.43, 272.03). |
| [3792 · held](observed/02-pointer-held.png) | After 90 ticks down, still no press, sound row for the button, or Help. Released at 3792. |
| [3948 · open](observed/03-help.png) | State 3843 registered watch.help with touching=watch. Sal's B11.05 Play at 3854, speaking at 3948: “You got somewhere to be, new guy?” |
| [4234 · closed](observed/04-reclosed.png) | Second pointer down/up at 4028. State 4079 registered watch.help again, Help closed, wrist still raised. No repeat B11.05. |

All 1024 × 576, full desktop with stats, not a headset. [Press 1](observed/trace.jsonl#L55-L61) and [press 2](observed/trace.jsonl#L76-L81) each logged the engine watch contact and post-step right hand. Recomputed index tip to glass center distance 17.17 mm, not zero; this is not a claim of mesh contact. See [touch recognition](https://github.com/BrandonChurch93/VR-Poker/blob/b77881f3bf6f14286ebb38533b6c5f55719c441f/src/hands/system.ts#L1455-L1464).

## Raw failure and sound limits

[Unchanged failed](observed/trace.jsonl#L90) because the observer demanded no moves whatsoever. One action of type thing at 3843, no poker action. The observer did not log its name. [Activity code](https://github.com/BrandonChurch93/VR-Poker/blob/b77881f3bf6f14286ebb38533b6c5f55719c441f/src/core/activity.ts#L111-L121) explicitly writes a thing named watch.help on opening. The trigger [selects B11.m02](https://github.com/BrandonChurch93/VR-Poker/blob/b77881f3bf6f14286ebb38533b6c5f55719c441f/src/talk/triggers.ts#L367). Separately, recorded before and after: hand 1, You ante, You $200, Sal, Vince and Donnie $190 each, pot $30. No wager or exit.

Two watch.button Play rows exactly at left wrist position, tick 3842 (zero-based take 1, listed 68 ms) and 4078 (take 2, 51 ms). CDP WebAudio buffer-source creation counts advanced 29→31 and 34→35 across release windows. Neither later census retained an identifiable non-loop buffer. Creation is not a start; no specific native buffer association, audibility, latency or continuous cadence claim. No audio overrides.

## Receipt

[Observer](dial.mjs), [96-line trace](observed/trace.jsonl), [raw output](run.txt), [hashes](SHA256SUMS). Seed 1987, night.first, single navigation. 103 same-origin requests, all other counts zero. 2026-12-21 02:03:44.013 MT, estimate / stop 120 / 240 s, PGID 8692, browser PID 8783, inner guard 213 s. 113.028 s incl. both matching seals, observer through close 110.259 s. Free bytes 8429133824 at wrapper start, 8429137920 before observer, 8427372544 after. No surviving process in either group.
