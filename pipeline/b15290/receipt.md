# B15290 — sampling a tracking break once

Tested clean commit 4cc21cdfec970a09f94d5e89185def77fc49789b, tree 82a922d46b2719f1ca56e5d2b5fdbfdd8ce759b3. Base merge 68862bb80f40309eb6ff20bb90cdc8c5d43bdbe6 adds only the unchanged B15288 fixture (blob 5248fd6476453aef479747f09bf14367a1d25e25) to e0281b797e029e0dbfa0667d684111b37bb50e80. Product delta is limited to src/core/headset.ts and src/capture/headset.ts.

- One `npm run typecheck`: exit 0, no diagnostics.
- One `node_modules/.bin/vitest run --project unit tests/B15290/continuity.test.ts --reporter=verbose`: exit 0, 1/1 in 5.11 seconds, Vitest 4.1.12.

About 13 GiB free before each start. Same verified local reference copy out/work/b15278. No browser or renders.

The synthetic engine bench kept both sides through overlapping joint/controller transitions. Partial joints could not stand in as a controller. A closed replacement following loss, even after an extra source read, reported only the affected side missing on tick one of three, then tracked with the open interlock set. Prior samples remained unchanged. Restart, same-event replacement and an already sampled left-side loss did not generate duplicate break ticks.

These are not hardware, full-night, or money-action results. The independent B15288 Seat and glass tests were not run here.
