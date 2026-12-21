# B15062 — paid dice in free flight

3/3 first launch on F 47fb7b45d2ce6a8bf06e8ec5a4a7e8418abf6be0 (tree f2bd0276bbd6673a73c63f9642dec609f4c72685). Ante only, not another phase sweep. No product changes. The earlier B15059 close throws did not demonstrate delayed impact.

Each live night.later run uses seed 1060 and ordinary shop and poker inputs. Buy at 292, $10 to house at 344, both ready 876. A fingers-only scripted pickup (no holds override) leads into wrist translation and uncurl with recomputed joints, not a scripted toss, sentTo, direct use or direct throw. The input aims at a point; no man is sent to the shop. Both held 112 ticks. Last held primary at (±0.16, 1.05, 0.46) m, actual release wrist z 0.452–0.520 m on player side. Peak requested stroke speed 4.558 m/s, maximum open-stroke shoulder distance 0.567 m.

|Man|Release|Min gap last held / after release step (m)|Free samples before first hit|First die / tick|Displacement (m)|Response since|End|
|---|---:|---|---:|---|---:|---|---:|
|Sal|1157|0.58817 / 0.55328|13|mate 1170|1.101|answer 1172|5708|
|Vince|1157|0.58817 / 0.54271|13|mate 1170|0.606|lean in 1172|5700|
|Donnie|1151|0.60125 / 0.55892|14|primary 1165|0.624|lean in 1168|5616|

Free samples include the release step; 12/12/13 more follow before impact. Both dice retain identity and throw stamps, unheld and airborne. First hit/landed row is on the intended man. The other die also hits that man; Donnie has repeat physical contacts, not repeat responses. Exactly one heard throw, dispatch, matching next-tick thing_done and one target-only temper increment per run. No refusal. All $160 pots pushed to You; final dollars You 310, each opponent 160. Checked all four balances and physical money at hand end, 52 distinct correctly faced cards on all 17,027 ticks.

flight.log contains full JSON per run. Initial gaps minimize over both dice against each man's infinite body post and enclosing head sphere, subtracting the cube half-diagonal. trace.minGapM also minimizes over men. This conservative bound reaches −0.03 mm for Vince at 1169: not proof of mesh separation there. Actual solver post radius 0.22 m plus die radius 0.008 m (kinds.plainRadius); minimum pre-hit horizontal clearance across both dice and all posts from logged coordinates is 51.30/5.82/15.78 mm respectively. No early bounce: offline check of each logged axis against two 1/120 s substeps (vertical velocity −9.81/120 per step, horizontal ×(1−0.02/120), position advanced with updated velocity) gives max position residual below 0.000009 m and successive velocity residual below 0.000010 m/s including log rounding.

|Job (MT Dec 20)|Estimate / cap s|Free KiB before|Result|
|---|---|---:|---|
|71712 18:16:32 install|60 / 120|15498424|exit 0|
|73298 ~18:17:16 scoped TS draft|60 / 120|15140568|exit 0|
|40902 18:17:31 Vitest|110 / 220|15140568|3 passed in 39.21 s|
|22497 18:17:39 scoped TS final|60 / 120|15041584|exit 0|

Reference tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 verified via Git metadata and out-only blob copies, 15 hashes and 14 keys. Reproduction commands:

```
node_modules/.bin/vitest run --project unit tests/B15062 --maxWorkers=1 --reporter=verbose --no-color
node_modules/.bin/tsc --ignoreConfig --strict --noEmit --skipLibCheck --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --resolveJsonModule --isolatedModules --types node,vite/client tests/B15062/*.ts
```
