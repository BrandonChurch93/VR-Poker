# Silent successor: no stale start

The [production revision](https://github.com/BrandonChurch93/VR-Poker/commit/d03af516c817241c0a8fc043a68a1200168a066b), tree `d92ebae99d0a141d8983a39eb5497e92b85db0bc`, passed all seven cases of the [unchanged regression](https://github.com/BrandonChurch93/VR-Poker/blob/ea598367cb0607ce9dbac0a3a2cf512ad12d1ca0/tests/B15965/silent-successor.test.ts). The production branch `agent/b15965-silent-dialogue` was verified at that SHA. It is a direct child of [C](https://github.com/BrandonChurch93/VR-Poker/commit/e5bfc791593ec88c03d1420a3e55dfc994cd6743), not a descendant of this evidence branch.

The [player change](https://github.com/BrandonChurch93/VR-Poker/blob/d03af516c817241c0a8fc043a68a1200168a066b/src/sound/player.ts#L955-L973) affects only a silent, nonlooping dialogue play with a strictly older nonlooping line waiting on the same dialogue key. It counts the old wait as unheard once, removes the wait and its delay, then counts the new silent line as skipped. It does not stop an active voice or change the file-end check.

## Observations

On [start 2](./RED.md) the player started A7.05 from zero as silent A8.01 took Sal's turn. Start 3 instead recorded the following:

```json
{"which":"silent","from":263,"to":391,"pending":1,"started":0,"notLoaded":1,"late":0,"heldUnheard":1,"waitingForFile":0,"waitingForLine":0,"lateRows":[],"unheardRows":[{"id":"A7.05","key":"line:Sal","tick":263,"why":"another row took its key","waitedTicks":128}],"starts":[]}
```

The other six cases retained their [start 2 counters and source calls](./RED.md#measured-counters). The audible successor alone started at 391. Another key and no successor each allowed A7.05 to start at 391; a start at 390 remained unstopped. An explicit stop counted once. Without a successor, arrival one tick later was still late at 2.15 seconds. This measured scheduler output and player commands with a staged loader boundary, not audible playback or the prevalence of the stall.

## Execution

Start 3, 2026-12-21 08:28:29 UTC. Clean sparse product worktree with only the frozen test supplied separately and the shared dependency installation. External reference copy set, 16 GiB free, 30-second process group cap. SHA-256 checked before and after: `b355f68347250f9eedc1889c973c9f80a246f4e1ea406dc90809fb599bd55cb0`.

```sh
timeout --signal=KILL 30s node_modules/.bin/vitest run --project unit tests/B15965/silent-successor.test.ts
```

Vitest 4.1.12, exit 0, 7 passed, 162 ms tests, 2.90 s Vitest, 5.011 s wall. No stock suite, inventory, browser, typecheck or retry was launched for this start. [Start 1](./START1.md) was a fixture failure and did not reach the player.
