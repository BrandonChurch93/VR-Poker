# B16031 · F1.20 after transport recovery

One isolated [test](idle-retry.test.ts) on [R](https://github.com/BrandonChurch93/VR-Poker/commit/3aac0ae8f17139aab6d6deba5c8840052cbc8451), tree d3a34ff4f60c0de48e1e2493ddf4e00e2af204e2. [Raw output](red.txt): eight controls passed; only live failed. No production changes. A transport model, not evidence of a packet loss in an observed game or of what a listener hears.

The in-memory site serves a reduced compact index of original Opus and MP3 clips and the shipped face row. FFmpeg decodes actual bytes; the device graph, transport and time are controlled. The radio is loaded before the check. Its next piece is not due. Both voice packs return 503 for their initial transfer and immediate built-in repeat, one failed file ask altogether. With background work idle, a drink poured for Vince at tick 30 creates the F1.20 want. First eligible retry: 1000 ms. Event: tick 81, not a shifted start.

| Case | Observed |
|---|---|
| Live | No new request, file waiting, silent, no start |
| Direct stock demand | One Opus request at 1000 ms, one decode and start |
| No want, capture, stood up, night over, pack generation reset | No new requests or starts |
| Another retry held | G3.07 at 1000 ms; F1.20 at 1100 ms after release; one at a time |
| Exhausted before want | Three failed file asks at 0, 1000, 5000 ms; no more, even after cooldown |

The control with explicit demand is not the proposed page behavior. [B12440](https://github.com/BrandonChurch93/VR-Poker/blob/3aac0ae8f17139aab6d6deba5c8840052cbc8451/tests/talk.reask.test.ts#L8-L15) needs another want to engage the retry path. [B11507](https://github.com/BrandonChurch93/VR-Poker/blob/3aac0ae8f17139aab6d6deba5c8840052cbc8451/src/sound/wants.ts#L60-L67) does not put a waiting gesture in that list. The [resident reader](https://github.com/BrandonChurch93/VR-Poker/blob/3aac0ae8f17139aab6d6deba5c8840052cbc8451/src/sound/loader.ts#L1221-L1235) does not take failed jobs from the retry queue.

Prep 1.307 s (15/30 s), previously verified external archive copy rechecked 15/15. Start 2026-12-21 09:09:24 UTC, 6.336 s wall (25/50 s), PGID 13226 gone, status 1. No real external audio fetch, browser, purchase, generator or other unit invocation.

    export VRPOKER_REFERENCE_COPY="$PWD/out/work/B16013/approved" NO_COLOR=1 NODE_OPTIONS=--max-old-space-size=1536
    node_modules/.bin/vitest run --project unit tests/B16031/idle-retry.test.ts --maxWorkers=1 --retry=0 --no-cache --reporter=verbose
