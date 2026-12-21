# B16436 · Suspended departure, downstream history

Base 601b673252b930cd7270eaf6aab0f75dcf7bd336 → product 4ea8ec276c2d4f29e460da96642b9f9b6853851f. See [independent native failure](https://github.com/BrandonChurch93/VR-Poker/tree/a8ce8987cee1e81d3cd41977bb1255137611fbfc/tests/B16434) on B16432, not repeated here. Disconnecting sources didn't clear previous input already inside the room and guard.

Only on suspended stand: renew mono convolver with the same stereo response, 4x oversampling curve if present and connected limiter if present. Single module registration; disconnected old processor receives retire, closes its port and returns false. A late node has not carried input and still joins on Sit. Ignore stale errors, retain normal fallback on active error. Measure through the new player.guard after a swap, not a saved reference. Room feeds, back, master, split and analysers stay in place. No change to start or fade policy.

[Focused tests](frozen-graph.test.ts) exercise three cycles per guard mode, ordinary stand and pause, single output, meter, delayed load, construction failure and stale vs active processor errors. A simulated port runs the actual processor text: old process ends, fresh .125 impulse at sample 0 emerges at 240 (48 kHz), no other nonzero sample in two blocks. Not a measurement of native output, asynchronous message delivery, GC, hardware or hearing.

2026-12-21 MST, 15/30 min total estimate/cutoff, no overrun:

- #1 setup + history 06:42:23–34, 4/8 min, 16645685248 bytes free, 1 GiB allowance above 5 GiB floor. Detached approved blob checks 15/15. Manifest 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0, lock 311fe9aedbe1735f976057892739a223459a5644, FORMAT 32db6a0b515180eb46200ead3eaf40f857f2bd29.
- #2 code and tests 06:42:37–43:03, 5/10 min, 16567050240 bytes free, 1 GiB allowance. No execution.
- #3 [raw receipt](green.log.gz) 06:43:05–20, 6/12 min, 2 GiB allowance. Free bytes before Vitest 16566910976 and before npm run typecheck 16566906880. Exit 0, 18/18 and full tsc --noEmit. Raw SHA-256 1ed8615597f0d0954a081a056f66c6df5d18b31ab9597d630d0d39ec86e1a9ae.

Command: `NO_COLOR=1 node_modules/.bin/vitest run tests/B16436/frozen-graph.test.ts tests/B16432/frozen-seat.test.ts tests/livesound.limiter.test.ts --reporter=verbose` then `npm run typecheck`.
