# B15786 | A visible mid-night wake that stays pending

The automatic return can remain unresolved while game time advances. In this model BI never sends a fresh gesture to the context in that state. The candidate permits a single additional resume during a trusted press, without replacing the original promise. A refused or thrown nudge re-arms only that same outstanding request. The original completion retains ownership of the pause.

This is a conditional software fault, not evidence of how often a browser exhibits the policy. [Test](restore.ts) exercises the seat watcher, sound system, loader, player and visibility code with modeled events and FakeAudio. A permitted resume releases the original pending resume. The made-up night has a room loop and an active four-second line; all visits first succeed at Sit. No live browser, native policy, actual trusted input, recorded audio, PCM, listening, headset or full playthrough was tested.

## Comparison

Counts include Sit and any automatic show. All nine visits used one context, one master opening and one start each for the room bed and line. The test checks that original sources remain connected and unstopped on continuing visits. The pending-suspend control labels its eventual automatic call “after press” because the deferred suspend finishes after the ignored press.

| Case | BI calls → candidate | Result |
|---|---|---|
| Ordinary | 2 → 2 | Both resume automatically |
| External | 1 → 1 | Both leave the outside suspension alone |
| Pending suspend | 2 → 2 | No nudge while the pause is pending |
| Automatic late | 2 → 2 | A later press does not duplicate a completed wake |
| Gesture | 2 → 3 | Fresh pointer recovers the clock; burst adds no call |
| Reversal | 2 → 3 | Hidden and WebGL holds block recovery until clear; fresh key works |
| Refusal | 2 → 4 | A rejected nudge waits for another valid press |
| Throw | 2 → 4 | Same recovery after synchronous denial |
| Leave | 2 → 3 | Late native completion leaves player stopped and master shut |

The four continuing failed visits stayed at 1.125 s before the change and reached 1.250 s after it. BI never issued the first nudge, so its refusal and throw arms never reached the injected denial. In the leave arm the fixture also releases the original call if needed; the underlying clock running after leave is not a reopened master. Synthetic, repeated and non-desktop presses did not add calls.

## Receipts

- [Baseline](first.json): 635034ee2427743a73cbb6518bad3b15a995ac12 on BI 09a7d21af6803e885878c3ddf790945e28658a61. Start 1: exit 1, 4/9 passed. Real/user/sys 1.108/0.879/0.236 s. Preflight 18,120,380,416 bytes. SHA-256 58eb800e028e0d2bbf7df5202f5995f2c5b65d8bbaca90b694e1f932414eae34.
- [Candidate](second.json): dac1d61d3d53c156c631739cccd1b9f093e987fc combines the unchanged baseline instrument with runtime 4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487 (sole parent BI). Start 2: exit 0, 9/9 passed. Real/user/sys 1.004/0.779/0.187 s. Preflight 18,120,339,456 bytes. SHA-256 d44d743e8e64bb1518275e2cbc7fd558d58429779997e447ac7f810163af360f.
- Only [visibility.ts](../../src/sound/visibility.ts) changed between runs: SHA-256 4121a0160b939f6e96844801c80d8db338c03e776790198d1190cdfad14235c6 → 8196290466de0dcc04ca1367f2774ab4fbc8b499e5bfeb65fca2ae9813fdf89a. Unchanged test SHA-256 b7e76ae06b3764ff72c355c8411b7cb38a617f33206b36de2c27f98b040e219e; [runner](run.mjs) cade85f071a54d28405cecba4c9a5d2fe453ed446c5011beae0c6d226ab4055e.

One worker per start, 45 s estimate / 90 s cap. Both runs used the standalone in-memory bundle and produced the same four CJS import.meta warnings for unused base URLs (core/packs and Sal, Donnie, Vince scene entry points). No prior exact start found: B15726 addresses pending initial Sit and stale refused undo, B15716 a pending suspend, B15746 a settled refusal. None of those tests ran. No third start.
