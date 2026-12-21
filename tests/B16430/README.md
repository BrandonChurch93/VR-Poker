# Sal's caught ten: RED evidence, not a fix

Measured on cece056a0cf90915b5db718778a6035ee3182cf6, tree 7ae22a67a48c0a6f40cfacb523113a6811a54023. Input ticks and screen positions from tests/B16422/gift.json at dac33f2f8cf3e18e4908b6cb68c7862002cfd121. This is an engine replay of that mouse throw with real joined bodies and instanced table GLBs, not new browser footage. No production or stock test changes.

- Start 1: exact pin, detached inputs (15/15), locked install, assessment.
- Start 2: red.log, uninstrumented replay, both tiers failed the 60 mm adjacent-tick wrist bound. The pad gap was measured before that assertion failed. No weakened expectations.
- Start 3: diagnosis.log, same replay with pass-through layer logging and two unchanged stock files. The same two failures; 14 stock tests passed. Both tiers' original ALONE and RUNNING cases reported 58.3 and 58.8 mm respectively. These use different inputs and sample puppet steps rather than every tick. No fourth start.

## What moves

The real hit occurs at 645, one spend at 646, one catch.palm cue at 647; stack.You.14 first waits in world 648, launches at 735, is still at the fixed point through 736, flies at 737 and rests by 766. The draw keeps exactly one row. The drawn centre during the wait is [0, 0.94, -0.499] m, top 3 mm above that. Sal answers hands.cash.sal from idle, with neither hand carrying anything, no cards, queue or awaits, cigar at head. Line pose returns null, cash succeeds, no pay. The table does not pose Sal in this case: its pre-body right pad equals the previous draw's pad. The actual body matrices after the drawer agree exactly with standalone draws and with out-of-order seeks. No double-draw displacement.

Both tiers agree for all 87 waiting pictures (648–734). Compare each OBS live row's cash-out to the following guard and clear-in; the clear-out result for right standing props is false. The order array alone omits the guard.

| Measurement (mm) | Tick | Value |
|---|---:|---:|
| Initial gap between fixed top and actual pad | 648 | 234.44 |
| Largest adjacent wrist / pad step immediately after cash reach, before later guard | 659 | 54.63 / 37.09 |
| Right wrist displacement from cash solve to guarded result | 671 | 118.95 |
| Actual adjacent wrist steps | 671 / 672 | 96.41 / 111.58 |
| Full-share pad error just after cash solve / after guard | 679 | 0.00 / 304.93 |
| Actual pad step as guard stops | 680 | 304.93 |
| Incoming centre step as drawn / if instantly riding the final finger | 647→648 | 133.73 / 277.93 |

In src/scenes/sal/built/man.ts:3029–3031 the cash solve wins. Between that solve and right-prop clearance, the standing-glass cleanup on the left can call the shared wrist guard (3199–3210). The observed post-cash guard runs 648–679 only. In src/scenes/sal/built/wrist.ts the guard clamps both hands and can transfer excess to the forearm to separate hands. The right wrist itself moves at 671, not just the pad. The probes bracket the guard and later clearance; they do not distinguish the two left-glass call sites or log the guard's internal iteration. At 679 the cash solve has already landed exactly, but the guard shifts the pad away; at 680 the solved contact survives. A literal follow of the final pad would reproduce the flick as well as more than double the incoming jump. Changing only the stack cannot satisfy the wrist bound. The smaller pre-guard numbers do not establish that omitting safety clearance would be safe.

## Independent reproduction

In a disposable prepared worktree on the exact pin with these evidence files, copy pad.test.ts.fixture to tests/B16430/pad.test.ts. The non-discovered suffix deliberately keeps this known failure out of the stock suite. With the disk reserve checked, the instrumented command was:

    node_modules/.bin/vitest run tests/B16430/pad.test.ts tests/B16417/catch-draw.test.ts tests/men.salcash.test.ts --no-file-parallelism

In diagnosis.log, OBS records include tier, tick, phase, actions, holdings and trace. A layer tuple gives name, result or argument, wrist xyz and index_3_R xyz in metres. The table and final fields store full column-major wrist and pad matrices, translation at indices 12–14. ALONE records are the independent body draws for the same snapshots; COMPARE records give maximum element differences. The uninstrumented command used only tests/B16430/pad.test.ts with the same serial flag.
