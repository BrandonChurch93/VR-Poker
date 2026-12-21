# BH · First betting check accepted

One ordinary desktop visit on the [sealed BH package](https://github.com/BrandonChurch93/VR-Poker/tree/3cd94fa3fecc78fefccda1d3de825d28cdc195a9/tests/B15770) reached the first betting decision and accepted one Space check. The next actor was Vince. The $40 pot, $190 player stack and five cards stayed unchanged across that action.

## Visible sequence

Times below are observer seconds, not game time or render benchmarks. [Original receipt](result.json) · [file hashes](SHA256SUMS).

| Seconds | Observation |
| --- | --- |
| 77.799 | [You: ante](ante.jpg), pot $30, you $200. One A at 77.943. |
| 78.100 | Sal: shuffle, pot $40, you $190. |
| 89.548 | Donnie: turn, pot $40. Cards Qd Jd Qh 7c Js. |
| 91.910 | [You: turn](decision.jpg), same cards and balances. One Space at 92.012. |
| 92.516 | [Vince: turn](response.jpg), same cards and balances. The visible “Check.” caption belongs to Donnie. |
| 93.630 | The table note shows “Sal: New guy checks.” This is later than the response JPEG. |
| 94.879–100.909 | Without further input, the pot advanced to $50 then $60 and the turn returned to the player, still at $190. |

This proves the check branch, not the alternative call, a whole hand, physical input devices or sound. Captions are text samples, not recordings. The receipt's first entry under captions, “Sal: start hand”, is a pending action caught by the text filter, not dialogue. No audio was monitored or returned.

## Custody and shutdown

The [reviewed observer](https://github.com/BrandonChurch93/VR-Poker/tree/219e1f635f4058cc9c88a0f6f0fc9c1af86c769b/tests/B15766) ran once, retries zero. The operator digest was 4f4e98b46c4984e50a61e8b509c00d9d3e214309b74ee3b2cc816b9bfe52a660. The reconstructed root contained 97 matching BF files plus 31 verified BH members. Its 128 paths and 143,874,468 bytes matched the dossier and the remote check, site 7ea88bcc653f10d743b35d3933ea320d42a301ac78b68868575e50a544a938ff. Local preflight: 12,280,124 KiB free, 15 external file checks. Tesla T4 and ANGLE WebGL2 readback verified. Zero page, HTTP, transport or external request errors.

December 20, 2026 MST: submitted 23:34:30, terminal observed at 23:36:33, explicit stop acknowledged at 23:36:38 with `{"stopped":true}`. Total 128 seconds including same-call retrieval and teardown, worker receipt 108.652 seconds. Receipt and three original game-only JPEGs total 620,860 bytes.
