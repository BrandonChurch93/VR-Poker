## B15370 — low right five-card slip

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
