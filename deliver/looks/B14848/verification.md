# B14848 — case entry on the beer attribution join

30/30 passed, with no retries or skipped cases in the selected files. Typecheck and strict local hostcheck passed. This is targeted coverage, not the full game suite.

Clean private commit 48ea4a95ad19caf1baacacb18dd1ef4c7dc4767b, tree 9361a51e565bfea0eae1d12b62a5473e8684f7e2. Automatic git merge-tree --write-tree of ed3a21be4c22fa5bfab5ac8fd839e61fb5c3da5e then 3945ac780970a5a8082a4b05b853f97428f1dbdf. Only src/scenes/table/beer.ts and the unchanged regression tests/case-entry-b14839/closure.test.ts differ from the first parent. The regression originated at 70ac44304ea51c82ce2387ef696057ed37962952. See receipt.log, join.commit and reconstruct.md. The proof-only branch starts at 802f114e207b3ee382032ad9355de4de2dd112cf.

Fresh external reference archive before sparse checkout; 15/15 manifest and 14 configured PNG names checked, no approved originals present. At least 7 GiB free before every check. Install 5.251 s, typecheck 8.410 s. Unit targets ran serially alongside one shader job. Each target has a JSON result and verbose text log; durations are wall times.

| Target | Passed | Seconds |
|---|---:|---:|
| case-entry-b14839 | 4/4 | 7.012 |
| beer-source | 10/10 | 51.815 |
| pour-hearing | 5/5 | 12.226 |
| deferred-grip | 3/3 | 29.796 |
| dice-twin | 2/2 | 16.243 |
| table.beer.test.ts | 4/4 | 6.117 |
| room.shaders.test.ts | 2/2 | 243.225 |

Tracked joints and controller input, left and right: one bottle made at tick 88 and taken at 89, one beer.take cue. All seven blend samples in each case had negative skin depth, maximum −0.02330 mm against the 4 mm limit. Thumb gap was 3.23636 mm against 8 mm. These measurements cover the fixture's upright case closures.

Rough compiled/linked 142/71 with wall RGB [117,84,60]; film 216/108 with [116,83,59]. No shader, console-shader or GL errors. Both drew the developed print. The stamped play package had no uncommitted changes, 128 files and 143,807,720 bytes (23.064 s). Hostcheck passed 14/14 in 17.432 s against that existing package. No deployment or live visit.

```sh
o=/home/user/workspace/case14848-out/out
export VRPOKER_REFERENCE_COPY=$o/fresh
npm ci --ignore-scripts --no-audit --no-fund
npm run typecheck
for spec in case-entry-b14839 beer-source pour-hearing deferred-grip dice-twin table.beer.test.ts room.shaders.test.ts; do
  node_modules/.bin/vitest run tests/$spec --retry=0 --reporter=verbose --reporter=json --outputFile.json="$o/$spec.json" --maxWorkers=1
done
npm run build:play
node tools/hostcheck.mjs --strict --skip-build --dist out/work/play/site --record "$o/host.json"
```
