# B15008 · Stereo cash handoff on candidate L

MEASURED on clean commit `f61b14f98e931ae7ce7a3dabcb382cad50e67450` in the local WebXR emulator. The unchanged B14995 headset, entry and seat-reset tests passed **22/22** on the complete second invocation. The two skipped checks in the earlier setup failure do not count. See [preflight](preflight.md), [raw complete log](headset-complete.log) and [stock entry picture](headset-emulator.png).

## Tracked hand to controller

In the live hand.after-draw preset, seed 1987, Donnie opened for $20. The player made **one $20 call**, not an opening bet or raise. The money hand was open and empty at the switch. One ten alone stayed short, and changing inputs did not pay the second ten.

| Browser world state | Observed result |
|---|---|
| 6817 | Player turn, $20 due, $190 left, $60 pot. Donnie's bet was event 6816. |
| 6848–6907 | Tracked left hand held stack.You.12. [Tick 6880](active/hand-1-held.jpg) |
| 6985 | One stack read. The game refused too_few at event 6984, with one past the line and no debit. [Short](active/hand-2-short.jpg) |
| 6986–6987 | Both readers reported controller. Left grip empty with requested pinch 0. Still $190 and $60, one past the line. |
| 7024–7086 | A new controller grip held stack.You.13. [Tick 7054](active/hand-3-held.jpg) |
| 7164 | Event 7163: two stacks, $20 call, zero slid back. Both IDs in the pot, $170 held, $80 pot, nothing left past the line, Vince next. [After](active/hand-4-end.jpg) |

The [tick log](active/hand.jsonl) contains 347 consecutive post-turn states, 6818–7164, all with $800 total. The reader reported one stack twice. The game accepted just the second attempt and counted both tens. The wallet's physical money also came to $170. The [browser error list](active/hand-browser.json) is empty. The first direction ended December 20 at 5:50:39 PM MT.

## Controller to tracked hand

The reverse session gave the same single refusal at event 6984 and the same one $20 call at event 7163. The controller gripped stack.You.12 from state 6849 through 6907. The left hand was empty with requested pinch 0 on either side of 6985→6986, when the reader changed from controller to tracked. The new tracked grip held stack.You.13 from 7023 through 7086. Both original tens ended in the pot. The closing physical wallet was $170, the pot $80, the next turn Vince's.

The [reverse tick log](active/controller.jsonl) also has 347 consecutive states after the turn. Both readers agreed about the input type at every recorded payment tick. In each run, all 346 states before 7164 showed $190 and $60; all 347 showed $800 total. The [reverse browser error list](active/controller-browser.json) is empty. The [combined capture log](active/trace.log) ends at 6:00:05 PM MT, exit 0. All eight JPEGs were viewed and matched their recorded SHA-256.

Reverse stereo views: [first ten held at 6880](active/controller-1-held.jpg), [short at 6985](active/controller-2-short.jpg), [second ten held at 7054](active/controller-3-held.jpg), [after at 7164](active/controller-4-end.jpg). The pictures look similar because the trajectories target the same places. Use the recorded input kinds and tick events to distinguish the sessions.

## How to read the evidence

The [CLI recipe](method.md) uses a local Vite server, the stock iwer Meta Quest 3 profile, a click on Sit down, the stock controller calibration and ACTIVE=1. It sends head and wrist poses, finger curls and pinch, or controller poses, trigger and squeeze. No game action or hold ID is submitted to the game. The built-in preset plays to the opening of the last round. Each active motion tick uses a new XR pose. The public test clock steps through waiting intervals holding the last sampled pose. This is not wall-clock performance or a new stereo picture for every waiting tick.

Each JPEG is the two eyes from headset.still(), with an adjacent record. The page requested a 480×270 canvas in a 1280×720 browser viewport. The delivered JPEGs are 1280×720. The hands obscure parts of the money, and the third view has a stippled sleeve edge. Amounts and identities come from the reader, events and ledger, not inference from the images. The right hand was not holding the fan at the recorded turn; this is not proof that a fan survives a switch.

The initial off-target reaches are separate diagnostic files at the top level. The active captures are in active/. No physical headset, public host, closed-money-hand transfer, simultaneous stakes, hardware timing or whole-hand QA row 14 pass is established.
