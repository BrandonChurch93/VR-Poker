# B15065 · Airborne paid dice after ante

18/18 first attempts passed on F 47fb7b45d2ce6a8bf06e8ec5a4a7e8418abf6be0, tree f2bd0276bbd6673a73c63f9642dec609f4c72685. Test commit 8293ce3b098270e37721413da05a1896252dc7d9. No product change. Ante was already proved on F at 6381ea875c20fb513e4d4ae08099a091489807af and was not rerun. B15059 close contacts were not counted as flight.

Each cell below is first hit / first matching named action start / hand end. The input stage was sampled before the impact step. The one-tick deal began at 1332: releases at 1319 (Sal, Vince) and 1318 (Donnie) during shuffle, still labeled ante, first contacted in deal, not before_draw. The other releases and impacts were in the same stage. The named action can lag the event, particularly Sal in deal (+384), before_draw (+210), showdown (+54) and Donnie in showdown (+67). Not an immediate reaction or rendered-motion claim.

|Impact stage|Sal|Vince|Donnie|
|---|---|---|---|
|deal|1332 / 1716 / 5364|1332 / 1336 / 5364|1332 / 1336 / 5364|
|before_draw|1506 / 1716 / 5460|1506 / 1508 / 5364|1501 / 1504 / 5364|
|draw|2612 / 2616 / 5564|2612 / 2616 / 5520|2607 / 2612 / 5464|
|after_draw|3349 / 3352 / 5608|3349 / 3352 / 5452|3344 / 3348 / 5516|
|showdown|4262 / 4316 / 5204|4262 / 4264 / 5304|4257 / 4324 / 5204|
|pot|4792 / 4796 / 5364|4792 / 4796 / 5364|4787 / 4792 / 5364|

Live night.later, seed 1060. Shop buy, fingers-only grip, wrist stroke and uncurl with recomputed joints. No named hold, aim command, injected throw, contact, event or settlement. Start pickup during shuffle using measured B15062 take-to-hit intervals; otherwise start on entering the phase. Desktop shortcuts advance poker. All 18 had $10 paid once, $160 to You, physical cash/pot matched and all balances reconciled. Pot hits precede push. 97,226 stepped ticks verified 52 distinct correctly indexed cards.

The JSON manifest links to exact log lines with both positions and velocities through all free samples. Sal/Vince/Donnie: 13/13/14 free ticks including release step; nearest man after release step at least 0.55328/0.54271/0.55892 m away using full die, post and head bounds. The last Vince sample has an oversized sphere gap −0.03 mm but remains outside the actual solver post plus die radius. All pre-impact positions and successive velocities match two substeps of free flight within 0.000011 per axis (rounded logs). First collision is the intended man. Multiple physical hits are not duplicate reactions: one heard throw, dispatch, +1 temper for target only, game event next tick and named action per trial.

Reference tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 verified by Git metadata, out-only blob copies 15 hashes / 14 keys. Jobs Dec 20 MT:

|Job|Start|Estimate/cap s|Free KiB|Result|
|---|---|---:|---:|---|
|86162|18:19:14|30/60|14818728|npm ci exit 0|
|86293|18:19:42|30/60|14460784|scoped TS exit 0|
|75164|18:19:48|60/120|14460704|deal.log 3/3, 37.81 s|
|59433|18:20:30|270/540|14384412|later.log 15/15, 138.79 s|

```
node_modules/.bin/tsc --ignoreConfig --strict --noEmit --skipLibCheck --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --resolveJsonModule --isolatedModules --types node,vite/client tests/B15065/*.ts
node_modules/.bin/vitest run --project unit tests/B15065 -t 'airborne dice deal ' --maxWorkers=1 --reporter=verbose --no-color
node_modules/.bin/vitest run --project unit tests/B15065 -t 'airborne dice (before_draw|draw|after_draw|showdown|pot) ' --maxWorkers=1 --reporter=verbose --no-color
```
