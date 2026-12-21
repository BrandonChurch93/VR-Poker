# B16439 · Exact join verification

Tested lead/join-b16438 at 72260aa3c8b92227dbc9514806fcb7747ade8ad6, tree ad9f7c1e8bae17fbc610e5e888334438f797883e, parent 941db2eecb50848333d17fab2bb0849961b076eb. No tracked changes during checks. This receipt is a separate child, not the tested revision.

**RED: 64 passed, 1 failed.** In scene.sal.idle-sipcut.test.ts:254, B5498 row 1, the left hold moved 73.2 mm vs plain 0.5 mm (bar 60 mm) on step 2 of the returning idle. One of 4,620 cuts: "deal the draw" variant 0, idle 1 step, sip variant 1 cut on step 3. Not on the cut tick. No base comparison; the result does not establish which change caused it.

Pass counts: B16432 4, B16433 6, B16435 16, B16436 7, limiter 7, men.salcash 12, scene.sal.sip-glass 5, scene.sal.b1197-cut-sip 2, scene.sal.idle-sipcut 5 of 6. Full unmodified typecheck passed. Focused Node checks only, not a browser, rendered frames, hearing, or the full suite.

## Receipts

Dec 21 2026 MST. Budget 12/24 minutes, additional 5 GiB free floor throughout. No overrun. No install.

- #1 setup/history (5/10 min, 3 GiB): 06:46:19–32, 16566808576 B free, then 16488038400 B. Fetched and verified branch/tree/parent, detached 15/15 hashes from out/b16439, manifest 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0. Optional sparse extension failed with Git exit 129: unknown option no-cone for sparse-checkout add. Counted.
- #2 [setup completion and typecheck](typecheck.log.gz) (4/8 min, 3 GiB): 06:46:37–48, 16488038400 B free. Already non-cone; added public, parts and scripts with references excluded. 7,583 tracked entries present across src, tools, tests, config, public, parts, script and scripts. Rechecked detached hashes. At 06:46:39, 16304001024 B, npm run typecheck (tsc --noEmit) exit 0. Raw SHA-256 30b33b7b03ba67232f45d478300231168b3894c2b834fa9cba3da486de8e1ac5.
- #3 [focused Vitest](focused.log.gz) (3/6 min, 2 GiB): 06:46:51–48:07, 16303996928 B free. One invocation, exit 1. Raw SHA-256 770709468b133b2a4aaa0ae5171bd1e4274ddb0a8a84a6a838486bed90dbc6a5.

`NO_COLOR=1 node_modules/.bin/vitest run tests/B16432/frozen-seat.test.ts tests/B16433/guard.test.ts tests/B16435/fan.test.ts tests/B16436/frozen-graph.test.ts tests/livesound.limiter.test.ts tests/men.salcash.test.ts tests/scene.sal.sip-glass.test.ts tests/scene.sal.b1197-cut-sip.test.ts tests/scene.sal.idle-sipcut.test.ts --reporter=verbose`
