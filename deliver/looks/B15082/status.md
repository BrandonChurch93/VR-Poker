# B15082 · A single quarter, not the roll

21/21 first attempts on F 47fb7b45d2ce6a8bf06e8ec5a4a7e8418abf6be0 (tree f2bd0276bbd6673a73c63f9642dec609f4c72685). No game changes. Prior tests/shop.by-hands.test.ts throws an intact roll or tests the crack separately. tests/table.quarter-scoop.test.ts covers controller scoop, transfer and deal, tests/table.quarterthrow.test.ts Donnie trajectories, tests/quarter-reuse.test.ts mouse retakes. No equivalent seven-stage single-loose-coin ledger run found.

Each live night.later seed 1060 uses shop.buy:quarters in the player's ante and desktop poker shortcuts, without autoplay. The right wrist and pinch inputs adapt the approach in table.quarter-scoop; no object writes, named hold, injected strike, use or settlement. Order bought.1 cost $10 at 344 and rested by 876. Held roll for 101 ticks. The actual rail strike and quarters.crack_roll at 1233, one break sound and the roll going away produced nine distinct coins at 1234, each carrying the order ID. Nine is the configured loose cap, not all forty individually simulated. The ROLL log line before each case records this inventory.

The most isolated reachable table coin was made.1.5. Pinched alone for 77 ticks, it flew unheld for 14 samples including release, with no intervening contact. Checked the free solver including flat-object drag. Gaps after release step to nearest body/head bound were 0.58161 / 0.64628 / 0.56910 m for Sal / Vince / Donnie trajectories. One quarters.throw_at_man and one use.quarters.hit.<man> at contact, game receipt next tick, +1 temper only for Sal or Vince and no change for Donnie. Sal and Vince shots returned to the table; Donnie shots reached the floor, excluded from gathering by src/shop/coins.ts. No claim of successful gathering or visual hand animation.

|Impact stage|Hit tick (all)|Sal action / end|Vince action / end|Donnie action / end|
|---|---:|---|---|---|
|ante|1502|1504 / 5836|1504 / 5836|1504 / 5836|
|deal|1576|1960 / 5608|1580 / 5608|1580 / 5608|
|before_draw|1804|1960 / 5608|1808 / 5608|1808 / 5608|
|draw|2910|2992 / 5608|2912 / 5608|2988 / 5732|
|after_draw|3647|3652 / 5608|3652 / 5608|3652 / 5788|
|showdown|4560|4616 / 5636|4564 / 5636|4564 / 5728|
|pot|5090|5092 / 5608|5092 / 5608|5092 / 5448|

Deal uses the measured 227-tick ante pickup-to-contact interval: released during shuffle, not classified until impact. The longest named action delay was 384 ticks on Sal's deal hit. Pot contacts preceded the push. Every case reconciled all four balances and physical cash and pot at hand end, $160 to You. Checked all 52 card IDs and faces every tick (118,793 ticks). See manifest.json for releases, stages, outcomes and raw proof lines.

Reference tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 by Git metadata and out-only blob copies, 15 hashes / 14 keys. Jobs Dec 20 MT:

|Job|Start|Estimate/cap s|Free KiB|Result|
|---|---|---:|---:|---|
|34825|18:27:53|30/60|13458456|npm ci exit 0|
|27401|18:28:14|30/60|13100588|scoped TS exit 0|
|68350|18:28:21|40/80|13100500|first.log 1/1 11.66 s f5b1982ad27bc54944440d8dbeefe522a0c0242b|
|48101|18:28:48|30/60|13024208|scoped TS exit 0|
|48101|18:28:52|45/90|13024120|ante.log 2/2 18.45 s 1daaab99dbc3ca2f865f296b8f09363c1fa93140|
|91292|18:29:16|30/60|13024116|scoped TS exit 0|
|91292|18:29:20|270/540|13024032|later.log 18/18 106.06 s b87764d38ea813b34d9112bea1ebce48bc5e0aa6|

```
node_modules/.bin/tsc --ignoreConfig --strict --noEmit --skipLibCheck --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --resolveJsonModule --isolatedModules --types node,vite/client tests/B15082/*.ts
node_modules/.bin/vitest run --project unit tests/B15082 -t 'airborne quarter ante Donnie' --maxWorkers=1 --reporter=verbose --no-color
node_modules/.bin/vitest run --project unit tests/B15082 -t 'airborne quarter ante (Sal|Vince)' --maxWorkers=1 --reporter=verbose --no-color
node_modules/.bin/vitest run --project unit tests/B15082 -t 'airborne quarter (deal|before_draw|draw|after_draw|showdown|pot) ' --maxWorkers=1 --reporter=verbose --no-color
```
