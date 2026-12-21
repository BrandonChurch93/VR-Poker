# B16491 — Cut ownership during Donnie's peanut return

At 7ffccaf3506d03df5f585ab493321ac4d345b7cc the same-tick case alone failed. Regression d7b03488a9eef97f77a331f92eeefd55e0572cc5 uses a stock handsPress throw_peanut at Donnie, not a cut press or sound injection. Candidate 73470eceb7a297ec169e87ccfbc0f178bc150ab7 retains the physical play hook object and order UID, not its moving array index. Only src/shop/system.ts changes production behavior.

## Why the earlier slot disappears

The unique press passes system.ts handlePress before physical works. On the first nonterminal hands.peanut.donnie, temper.ts C6.m04 asks for a seat:You landing; engine.ts handOnMan and resolveEffectEvents append this promise and the incoming Donnie impact. No prior occurrence or duplicate press suppresses the reply. After hand work, system.ts exchanges the promise for a peanutReplies row and splices it before syncWorld. The incoming hook stays. The physical cut has moved one slot, but its hook identity has not changed.

## Observations

The fixture asserts the reply at the press tick and only the incoming Donnie landing in the retained hooks. Two served pairs cut Sal at 1201 and Vince at 1203. Sal switches off at 1205; Vince at 1207. One play and one stop per keyed loop. Before the fix, a reply at 1201 left no cut owner and the connected panner at Sal [0, 0.74, −0.4] after transfer, 0.566 m from Vince [−0.4, 0.74, 0]. A reply at 1200 or none passed. Afterward all three retained bought.1 → bought.2 with since 1201 and reached Vince. The 26 logged clip.* and peanut.land hooks matched before and after by JSON serialization.

Existing sparse checkout; only the new test ran before (1 failed, 2 passed) and after (3 passed), then stock npm run typecheck (exit 0). Logs include hashes, estimates, timeout limits, disk, times and exits. After and typecheck ran with the production change in the working tree at regression HEAD. No other starts. Staged grips and drawn heads, real shop and hands steps, connected FakeAudio panner; not a physical peanut flight, headset or listening test.
