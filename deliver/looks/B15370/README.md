## B15370 — low right five-card slip

Attempt 2/3 PASS: one test in 4.059s, 8.217s wall (40/80s). Same frozen file and source, only the invalid selector removed, external manifest 15 OK / configured keys 14 present, 12153040 KiB free. See two.log (checkout path abbreviated). No third start.

~~~sh
export VRPOKER_REFERENCE_COPY="$(realpath ../out/lighter-copy-p)" NO_COLOR=1
timeout 80 node_modules/.bin/vitest run tests/B15370/rear-five.test.ts --maxWorkers=1 --no-color --reporter=verbose
~~~

Seed 1987, live controllers, right whole fan released at 1419, floor 1448, all five concurrently returning behind the player on the right. TRACK records each tick followed by five XYZ centers in slot order. First exit includes time held. Limit 180 ticks.

| Slot | Original | Exit | Managed | Home | Elapsed |
|---|---|---:|---:|---:|---:|
|0|card.22 7h|1387|1457|1531|144|
|1|card.10 4h|1388|1456|1529|141|
|2|card.3 2s|1389|1457|1528|139|
|3|card.6 3h|1389|1457|1526|137|
|4|card.14 5h|1388|1456|1524|136|

No identity or ledger issues. All 52 distinct, original five retaken together in the right fan at 1654. One deliberate left knock checked at 1693: step 11 You to 12 Vince, both before_draw; $190 each, $40 pot, $800 total. Peak measured arm 0.5320 m, lean 0.00831 m, speed 2.16 m/s.

Separate observation, not a new gate: at tick 1503 slots 0 and 2 share x 0.3445 and y 0.94, z 0.728457491 and 0.728244297 m. Separation 0.2132 mm is less than the 0.300 mm minimum full dimension of the card box in src/scenes/table/kinds.ts:37. The centered inscribed balls (radius 0.150 mm each) therefore overlap regardless of orientation. This proves modeled box overlap, not its full extent, rendered visibility or gameplay impact.

### Startup record

Frozen tests/B15370/rear-five.test.ts at e7dc397dffdefb43132dcda147af6acdb313df09 (tree 34bdac37bb5af57214534b5f6db5d5c971c469e3), parent 5a9c9c423abbccf161af9fd7eac26e97108ce085. Test and receipts only. Job estimate 8 min / cap 16. External reference copy checked, 15 manifest entries OK. Disk before TS / runner: 12153140 / 12153056 KiB available.

Strict TS passed 2.305s (25s estimate / 50s hard). Attempt 1/3 startup error in 0.308s (40s estimate / 80s hard): Vitest rejected the historical unit filter. No gameplay executed; no recovery, timing or retake verdict. Log below substitutes <checkout> for the local path.

~~~sh
timeout 50 node_modules/.bin/tsc --ignoreConfig --noEmit --strict --skipLibCheck --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --resolveJsonModule --isolatedModules --types node,vite/client tests/B15370/*.ts src/core/facts.d.ts
export VRPOKER_REFERENCE_COPY="$(realpath ../out/lighter-copy-p)" NO_COLOR=1
timeout 80 node_modules/.bin/vitest run --project unit tests/B15370/rear-five.test.ts --maxWorkers=1 --no-color --reporter=verbose
~~~

~~~
⎯⎯⎯⎯⎯⎯⎯ Startup Error ⎯⎯⎯⎯⎯⎯⎯⎯
Error: No projects matched the filter "unit".
    at Vitest._setServer (file://<checkout>/node_modules/vitest/dist/chunks/cli-api.B0Pz1_R7.js:13232:22)
    at async BasicMinimalPluginContext.handler (file://<checkout>/node_modules/vitest/dist/chunks/cli-api.B0Pz1_R7.js:14258:5)
    at async applyMiddlewares (file://<checkout>/node_modules/vite/dist/node/chunks/node.js:26096:84)
    at async _createServer (file://<checkout>/node_modules/vite/dist/node/chunks/node.js:26008:3)
    at async createViteServer (file://<checkout>/node_modules/vitest/dist/chunks/cli-api.B0Pz1_R7.js:8902:17)
    at async createVitest (file://<checkout>/node_modules/vitest/dist/chunks/cli-api.B0Pz1_R7.js:14288:18)
    at async prepareVitest (file://<checkout>/node_modules/vitest/dist/chunks/cli-api.B0Pz1_R7.js:14655:14)
    at async startVitest (file://<checkout>/node_modules/vitest/dist/chunks/cli-api.B0Pz1_R7.js:14598:14)
    at async start (file://<checkout>/node_modules/vitest/dist/chunks/cac.DzDtg8hz.js:2340:15)
    at async CAC.run (file://<checkout>/node_modules/vitest/dist/chunks/cac.DzDtg8hz.js:2318:2) {
  plugin: 'vitest',
  hook: 'configureServer'
}
~~~
