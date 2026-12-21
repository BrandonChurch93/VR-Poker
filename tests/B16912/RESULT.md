# B16912 — stock types pass, extended diagnostic red, Vitest partial

Combined commit 36d0cbae36edd8fb28d4f4864fea8d74443884a8. No game or stock test edits. Three starts: setup (60 s estimate, 120 s cap), initial types (150/300), final types and stock tests (240/480). No renders. The stock tsconfig includes src, tools, tests and vite.config.ts, plus imported modules. All 571 source, 20 tools, 2,203 tests and 75 pipeline TS files plus the Vite config were present. The initial sparse checkout missed the imported kit/notes/third_reader/backed22.ts. That tracked file was restored without alteration before the final checks.

- npm run typecheck: **PASS** (stock-final.log), no diagnostics.
- node_modules/.bin/tsc --noEmit -p tests/B16912/tsconfig.pipeline.json: **FAIL** (pipeline-final.log), 40 errors in 8 pipeline scripts. This superset is not the stock gate. Initial logs stock.log and pipeline.log preserve the sparse omission.
- node_modules/.bin/vitest run --no-file-parallelism with the exact 28 paths in test-files.log: **partial**, outer timeout 480 seconds, status 124. NODE_OPTIONS=--max-old-space-size=4950. No custom assertion thresholds or per-case timeout changes.

Completed results in grips.log: hands.gestures 10/10, hands.twohand 5/5 and hands.mouse-reach-two 14/16. The latter alone took 322.334 s. Both failures were the bound-off waiting empty hand group, house card / ranking card / glass, left and right. Vitest did not reach its final failure stack report. The visible carry-across measurements were ten rows, minimum 200 mm wrist spacing and zero glass displacement. These cannot establish a causal regression in the new desktop tool code.

**No result** for the other 25 requested files, including hands.grips, hands.b12367-grips and the specific tool controls. The list is not a pass record. No repeat after the cap.
