# B16016 · Floor-only contact isolation

[One isolated unit](fallback.test.ts), [one start](fallback.log) over 42dd7a2b4e2e46f6c2491e4994bd68a4a1108308. No mechanical drop. PGID 16068, 4.912 s wall, 15 s estimate, 30 s group cap, 17 GiB free. 1/1 passed. Log omits terminal formatting.

Synthetic table contact [0.8,0.006,0.45] survived edits to the input vector, the first copy and the dart's position. Invalid and absent coordinates kept [0,0.02,0.3]. No noise on an empty tick, no stray origin or moving-dart row, Sal's jacket bounce stayed on Sal.

This does not check the generated inventory. Static caution: [the inventory reader](https://github.com/BrandonChurch93/VR-Poker/blob/b77881f3bf6f14286ebb38533b6c5f55719c441f/src/sound/testing/playedshop.mjs#L76-L83) also records lines that name a sound without playing it. The 42dd7a2 candidate changes those names at engine.ts:992–993. Hold that candidate.

`node_modules/.bin/vitest run tests/B16016/fallback.test.ts --no-file-parallelism --reporter=verbose`
