# B15758 · First showdown wait · offline receipt

[Only the fixture](../../tests/B15758/showdown-edge.test.ts) was added to BF 570624497894a5f88d80ea0c329435096ed11d2f, producing 6f40031af5880cf8ac81134185f09859331e7d1a (tree e9db8bc1245c7fae38bb3ad683ce5775b546931a, fixture blob 1c7a57df8757a86d3c953b932bc6066ca0ff231f). No product or asset change. The [unaltered log](start-1.log) includes terminal sequences and has SHA-256 58741d75ce447f92225266f08e2209f9fd346ac908dcabcb088e03b5218e6a91.

Start 1 only, 2026-12-21 06:26 UTC: `timeout -s KILL 60 npm test -- --maxWorkers=1 --retry=0 tests/B15758/showdown-edge.test.ts`. Free 17,874,612,224 bytes, working copies 15/15, unchanged BF lock and dependency versions in log. Estimate 30 s, cap 60 s, 5.51 s monotonic wall (3.11 s Vitest), RC 0, 3/3 passed.

## Controls

Each case runs one bounded [game slice](../../src/game/night.ts) with the test deck interface, seed 2, weak-hand loose calls and bluffs disabled, a one-second legal call/check, stand-pat and show player, and the [real talk join](../../src/talk/system.ts) with manifest lengths. No winner, event, speech or wait is injected. The [public result](../../src/game/game.ts#L894-L923) selects the first push wait, not a predicted tick. This is not a full puppet or sound engine run.

The fixture calls [hisRow](../../src/faces/wordless.ts#L336-L455) before [stepWitness](../../src/faces/witness.ts#L64-L102), plus [faceActsAt](../../src/faces/acts.ts#L149-L191), with idle actors. A second idle control shares the game's real waits and events but has no live speech. Both see the same fresh IDs here. The control asserts the exact pair only on the first tick, with no repeated target cue through the push and following tick. The live slice logs the first pair and asserts no later repeat. Both reject target wants, wordless log entries and sound events. Live talk starts are also checked. Sal's existing, shipped F1.06 is wanted only on the shown Sal loss at that edge and persists in the clear control through settle minus one. This proves a request, not playback.

## What the three hands show

| Case | Fresh F1 IDs | First tick | Sal speaking within gesture, inclusive | Push tick |
|---|---|---:|---|---:|
| Bad beat | 09 + 37 | 7343 | A7.10 · 7388–7414 | 7625 |
| Strong win | 09 + 38 | 7081 | A7.08 · 7126–7152 | 7627 |
| Shown losses | 21 + 41 | 8343 | A7.10 · 8388–8414 | 8791 |

These ranges are sampled world ticks, clipped to the gesture, not the full lengths of Sal's lines. Each announcement overlaps ticks +45 through +71 of the 72-tick gesture. Even allowing immediate admission, the 51-tick settle cannot finish before speech; reading a fresh witness one tick later only narrows the window. The logged potential start count is zero for all three before body, booking, spacing, file or duration constraints. The observed counts are measurements, not new pins.

Do not generalize three hands to every night. No recording is supplied or inferred. No playback, browser, timing exception or release approval follows. Keep F1.43 then F1.07 ahead of these for future quiet-window review, and keep F1.21 held.
