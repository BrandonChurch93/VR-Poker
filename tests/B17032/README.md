# B17032 — the two seated firecracker fuses

Base f2a4b7e511f9a6fac202882deaf2dd416659ed10 (fec3d08d with prior hand work). Only production delta: the held firecrackers case and helper in src/shop/hears.ts. No scenario, guide text, hand controls, item assets, audio assets, felt-fuse rule, or global reach change.

Before: the right hand had bought.1, the left had the lit bought.2. Neither reached the centre check (150 mm); minimum distances 151.544 mm over 901 samples and 154.945 over 442. Using just the tip would be premature: on the earlier guide step “Point at the fuse.” both distances already qualify (143.80 and 133.95 mm) but the wick projects 22.40 mm beyond the end.

The additional test presents the same +Z point as the felt string. The lighter body AND its working wick must each be in the existing reach of this point. Signed projection onto the string axis must lie in [0, half the drawn outer flame width] = [0,10] mm: on the exposed side, within a flame half-width of the end plane, not beside the bundle or past it. This changes the set of successful poses for the held string only. It does not turn 150 mm into a larger radius for all items. It is hand interaction reach, not literal flame intersection or the 40 mm felt interaction. Both grips must be confirmed, tracked, settled, open at the index and resting by REST_HAND_MPS; the original centre case retains its rules.

After: both historical checks passed, including original no-early-catch and exact guide text assertions. Distances at dispatch, in mm:

| Stock route | Tick | Centres | Tip to lighter | Tip to wick | Axial | Right grip speed m/s |
|---|---:|---:|---:|---:|---:|---:|
| Two hands, pointer to left wrist | 2457 | 152.22 | 143.64 | 133.94 | 9.67 | 0.0233 |
| Guide “Point at your left hand until the string catches.”, 8 ticks in | 2176 | 156.12 | 147.78 | 137.83 | 9.58 | 0.0390 |

Each RESULT records one dispatch, one crackers.string play at the same tick and place as the bought.1 burn (14), no single and one first-pop light evaluated by usePieces at the scheduled tick. Guide ends before next-tick event delivery; unassisted run records delivery at 2458. These are engine sound rows and draw calls, not listening or screenshot evidence. The fitted rough and film mesh cap centres were 0.3803 mm from the logical tip. The stock test's later minimum includes motion after the catch; use the FUSE rows at dispatch for causality.

Three starts including setup (240 s estimate / 480 cap), before (65 / 130; 20.64 s), after with parallel typecheck (115 / 230; 44.66 s Vitest; both exits 0, empty typecheck.log). Observer plugin logs the decision poses and final state without changing fixture inputs or assertions. Before used the observer at 674024c; after added input and outcome logging. No full seated run.

~~~sh
node_modules/.bin/vitest run --config tests/B17032/trace.config.mjs tests/shop.seated-18.test.ts -t "firecrackers (in the right hand and the lighter|by the guide's Light a fuse)"
node_modules/.bin/tsc --noEmit
node_modules/.bin/vitest run --config tests/B17032/trace.config.mjs tests/shop.seated-18.test.ts tests/B17032/fuse.test.ts tests/shop.crackers.test.ts tests/shop.flame-spare.test.ts -t "B17032 presented|in the right hand and the lighter|by the guide.s Light a fuse|the string in the hand|a cracker thrown|a cracker the hand threw|through the game: the shop names|only a confirmed grip|the cigar is lit by|the hairspray is in"
~~~
