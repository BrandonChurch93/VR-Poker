# B15009 · Donnie and the ten-second look

MEASURED on L `f61b14f98e931ae7ce7a3dabcb382cad50e67450` with the tests in `983a4df0262180da64c1346ed5c22b550d2c77a2`. No product change. The test uses the live engine, stock night.later deals, real finger actions to pay and bet, and either desktop mouse events or a scripted head turn with free hands. No named move, injected stare, dialogue override, browser, headset, audio decoding or rendering.

## Live turn results

The list was read: 635/657 timed lines, 597 caption timings kept. In the raw JSON, selectedStarted tuples are [line ID, setOffTick, startTick]. The engine plans Sal's follower with Donnie's reply, not when Sal cuts in. Every start below matched one non-silent line play at that tick. This is event evidence, not proof of speaker output.

| Seed and input | Stare start | C11.10 selected/start | Donnie selected/start | C11.15 selected/start |
| --- | ---: | ---: | --- | --- |
| 3 strong, mouse | 1330 | 1630/1630 | C11.14 1930/1930 | 1930/2152 |
| 3 strong, fingers | 1335 | 1635/1635 | C11.14 1935/1935 | 1935/2157 |
| 19 bluff, mouse | 2136 | 2436/2436 | C11.13 2736/2736 | 2736/2945 |
| 19 bluff, fingers | 2141 | 2441/2441 | C11.13 2741/2741 | 2741/2950 |
| 17 folded at 2756, mouse | 2974 | 3274/3274 | None | None |
| 17 folded at 2756, fingers | 2979 | 3279/3279 | None | None |
| 3 interrupted at 1851, mouse | 1330 | 1630/1630 | None | None |
| 3 interrupted at 1890, fingers | 1335 | 1635/1635 | None | None |

Zero player gameplay moves during gaze. The player's pending action, game step, pot and seats stayed fixed. No early C11.m04 line in any of the eight. Raw run: `B15009-green.log`.

## Separate red boundary probes

STATED interpretation: script/moments.json C11.m04 says ten seconds during a hand. The adapter opens a regular talk hand on ante_called (hand.start), not deal_done. At 60 Hz, use 600 ticks from the later of uninterrupted stare onset and hand.start. The five-second ordinary reply is independent.

MEASURED: both unmet checks concern the timing of an empty attempt, not an incorrect spoken line. The probe reads the actual C11.m04 note emitted by raise() when no entry is available. Donnie was in but had no cards at the tested new-hand deadlines.

- Seed 3: stare 24, first call 120. C11.10 set 324, started and played 347. C11.m04 empty at 624 rather than 720: 96 pre-hand ticks counted.
- Seed 1987: player folded 2063. Earlier stare 2088, C11.10 set 2388 and started/played 2726, empty C11.m04 at 2688. The stare ended at 4787 and restarted at 4797. That last look held through the next call at 5416 and beyond 6016. Its deadline 5397 passed before the call; no fresh attempt at 6016, no C11 sound carried over.

STATED mechanism: src/core/activity.ts emits stare changes. src/talk/engine.ts arms both timers on stare.start and cancels on stare.end. Its hand.start and pot.pushed cases do not reset the long timer. src/talk/triggers.ts checks inHand and stillIn("Donnie") only at expiry. src/talk/conditions.ts requires bluffing for .13 or strong and not bluffing for .14. Script .15 follows either. UNKNOWN whether any legal deal yields an audible difference at these boundaries. No locks, timing constants or engine files were changed.

To reproduce on a disposable checkout of the test commit with dependencies installed, first run the green command. Apply the evidence patch only for the diagnostic run; it adds the two red probes outside the committed suite's normal run. The filter selects only those probes. Raw diagnostic output: `B15009-edges.log`.

```sh
node_modules/.bin/vitest run --project unit tests/B15009 tests/hands.qa5-scripted-gaze.test.ts tests/hands.qa5-gaze.test.ts tests/talk.next.test.ts --reporter=verbose --no-color
git apply deliver/looks/B15009/B15009-boundary.patch
node_modules/.bin/vitest run --project unit tests/B15009 -t 'held into|watching before' --reporter=verbose --no-color
```
