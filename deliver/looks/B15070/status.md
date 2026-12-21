# B15070 · Single paid pink ball

21/21 distinct cases reached the intended man in the requested phase, had one named effect and finished the hand. 19 passed first time; two Sal subtype assertions failed before the independent geometry check. Not a single green sweep of the final file. No product edits. F 47fb7b45d2ce6a8bf06e8ec5a4a7e8418abf6be0, tree f2bd0276bbd6673a73c63f9642dec609f4c72685. B14863 tested two orders simultaneously, B14927 a Donnie reply, B14935 an abandoned ball, B15029 named presses. No equivalent physical settlement matrix found.

Each cell shows effect and ticks: physical contact / matched action start / hand end. Counts: 13 catches, six body hits and two head-classified hits. No repeated throw receipt. Manifest links to full JSON traces, including both original reds.

|Impact phase|Sal|Vince|Donnie|
|---|---|---|---|
|ante|hit 1202 / 1240 / 5600|catch 1201 / 1204 / 5600|catch 1194 / 1200 / 5676|
|deal|head 1298 / 1680 / 5328|catch 1298 / 1304 / 5328|catch 1298 / 1304 / 5328|
|before_draw|head 1504 / 1680 / 5364|catch 1503 / 1508 / 5328|catch 1496 / 1500 / 5328|
|draw|hit 2610 / 2692 / 5328|catch 2609 / 2612 / 5420|catch 2602 / 2708 / 5528|
|after_draw|hit 3347 / 3352 / 5328|catch 3346 / 3352 / 5408|catch 3339 / 3344 / 5584|
|showdown|hit 4260 / 4316 / 5336|catch 4259 / 4264 / 5286|hit 4252 / 4288 / 5328|
|pot|hit 4790 / 4792 / 5328|catch 4789 / 4792 / 5280|catch 4782 / 4788 / 5168|

## Physical evidence

Live night.later seed 1060. Buy via shop, fingers-only pickup, adapted B15065 stroke, release via uncurl, recompute joints. No hold command, direct use, catch flag, writes to props or target sent to the simulation. After follow-through the open wrist returns to z = 0.66 m before impact. Sal/Vince/Donnie remain unheld for 14/13/13 samples including release, with nearest conservative gaps after the release step 0.55611/0.54434/0.54278 m. Verified solver post clearance, velocity and position through the free interval, no earlier impact and no duplicate ball. Deal hits at tick 1298 from ante/shuffle releases using ante-measured pickup-to-contact durations. Poker shortcuts carry the hand through payout.

Hit dispatch at contact and +1 target-only temper. Catch dispatch on acceptance one tick later with matching ballHeld ID and no temper. Game notification one tick after dispatch. Vince caught seven; six subsequent felt returns were measured, ante had only an air observer and did not establish the roll. Donnie caught six; five returns observed in air. His pot catch had no observed return by hand end, not proof of eventual return or loss. His showdown shot was a body hit. Donnie draw's named action starts 106 ticks after impact. Action here is a named argument or gesture, not necessarily the first visual response.

Sal deal and before_draw: identical contact [-0.03011,0.905,-0.61082] m. The game calls both use.ball.head.sal; an initial body-only expectation was wrong. Contact in the rotated head frame divided by the head half-axes plus ball radius has norm 1.11746 and 1.08956 respectively, outside. Applying the existing BALL_ON_HEAD_M 30 mm shop margin yields 0.99364 and 0.96953, inside. These are game classifications, not proof of mesh contact. The new check requires these particular cases to satisfy geometry and the exact head event. Neither input nor game changed. No other cells repeated.

All 21 paid $10 to the house once, pushed $160 to You and reconciled four balances, physical pot and cash. 113223 distinct-case ticks had 52 unique correctly indexed cards. Only one betting path. Reference tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 verified via Git metadata and out-only copies by blob, 15 hashes / 14 keys.

## Jobs (December 20 MT)

|Job|Start|Estimate/cap s|Free KiB|Result|
|---|---|---:|---:|---|
|10350|18:23:13|30/60|14138656|npm ci exit 0|
|17793|18:23:29|30/60|13780784|TS draft failed numeric union; string guard added|
|44116|18:23:36|30/60|13780784|TS exit 0|
|44116|18:23:40|60/120|13780696|ante.log 3 passed, 29.66 s, f6217967560458e04495a5dff2e51f4e208a621e|
|59250|18:24:18|30/60|13704404|TS exit 0|
|59250|18:24:23|300/600|13704320|later.log 16 passed 2 failed, 132.60 s, 092bacbe3690c1ba0c7148ec4462eefdc1151ae6|
|85534|18:26:43|30/60|13704260|TS exit 0|
|85534|18:26:47|50/100|13704180|head.log two Sal red cells only, 2 passed, 20.63 s, 0a9502ded196005b082234942cbcaadce1f9884c|

```
node_modules/.bin/tsc --ignoreConfig --strict --noEmit --skipLibCheck --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --resolveJsonModule --isolatedModules --types node,vite/client tests/B15070/*.ts
node_modules/.bin/vitest run --project unit tests/B15070 -t 'airborne ball ante ' --maxWorkers=1 --reporter=verbose --no-color
node_modules/.bin/vitest run --project unit tests/B15070 -t 'airborne ball (deal|before_draw|draw|after_draw|showdown|pot) ' --maxWorkers=1 --reporter=verbose --no-color
node_modules/.bin/vitest run --project unit tests/B15070 -t 'airborne ball (deal|before_draw) Sal' --maxWorkers=1 --reporter=verbose --no-color
```
