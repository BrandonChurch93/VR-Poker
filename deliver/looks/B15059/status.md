# B15059 · A paid pair thrown at three men across seven poker stages

Measured on F 47fb7b45d2ce6a8bf06e8ec5a4a7e8418abf6be0, tree f2bd0276bbd6673a73c63f9642dec609f4c72685, December 20 MT. Only tests/B15059 and deliver/looks/B15059 added. Verified approved tree ID 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 by metadata; 15 manifest matches and 14 configured filenames in out/work/check from blob IDs. No master checkout.

**21/21 independent first hands** had the intended physical hit in the requested input stage, one heard dice throw, one corresponding shop dispatch, a matching game event on the following tick, a named action or gesture and a settled hand. No misses or wrong-stage trials. Every first contact was on the release tick. This is a close-range scripted toss with actual collisions, not proof of a long airborne trajectory, controller reach, rendered performance or an immediate flinch.

## Evidence

The JSON array in manifest.json gives a row per case with a file and line in ante.log or later.log. The raw rows also preserve secondary impacts, prompts and key presses, action cues, purchase, opening balances, contributions, pot shares and closing balances. Times below are first contact / first recorded action start / hand end, in simulation ticks.

| Input stage | Sal | Vince | Donnie |
|---|---:|---:|---:|
| ante | 1137 / 1140 / 5552 | 1140 / 1144 / 5600 | 1124 / 1128 / 5524 |
| deal | 1332 / 1716 / 5364 | 1332 / 1336 / 5364 | 1332 / 1336 / 5364 |
| before_draw | 1474 / 1716 / 5364 | 1477 / 1480 / 5364 | 1461 / 1464 / 5364 |
| draw | 2580 / 2584 / 5432 | 2583 / 2588 / 5516 | 2567 / 2572 / 5500 |
| after_draw | 3317 / 3320 / 5452 | 3320 / 3324 / 5516 | 3304 / 3308 / 5516 |
| showdown | 4230 / 4284 / 5404 | 4233 / 4236 / 5204 | 4217 / 4220 / 5204 |
| pot | 4760 / 4764 / 5364 | 4763 / 4768 / 5364 | 4747 / 4752 / 5364 |

Sal's named answer begins 384 ticks after the deal hit, 242 after before_draw and 54 after showdown. This delay warrants review; an earlier look or flinch was not measured. No other first named action starts more than five ticks after the hit. Response here means a matching action argument or gesture cue with a start tick, not speech, animation completion or a visual judgment.

## Method and limits

The earlier B15029 record at 3cdf724f852633cf9e170d3fcb55b2529de742dc covers the seven stages with named dice uses, not physical aim. The dice-twin tests check Donnie contacts, not the matrix with payout. This test follows the existing seven-state definition; none, keys_offer and over are outside it. Pot means settlement from pot_ended through push and hand_ended. Hits here occurred before the push. No second deal is claimed.

The reusable play(man, phase) helper in tests/B15059/physical.ts uses the existing live night.later scenario and seed 1060, a shop.buy:dice press at the player's ante, the normal scripted left-hand take of the served primary, a toss at a planar coordinate under the intended man's eyes, then rest. No man name or use is sent to the shop; no fixture writes to money, bodies, dice, releases or events. The game's desktop poker shortcuts answer the prompts. Both dice had to share the purchase and be at rest, move in the same hold and carry the same physical throw stamp on release. The observed total was 1,925 paired hold ticks.

The one-tick deal needs advance preparation. The test starts its reach during shuffle using the normal shuffle duration and the measured ante take-to-contact intervals of 141, 144 and 128 ticks. Only the observed pre-step game stage of the first stamped hit counts. The Vince and Donnie companion hits at 1332 qualify; the other die's contact at 1333 belongs to before_draw, not deal. The ante manifest release stage comes from the logged prompt interval containing release; the other 18 directly record it. All 21 cross-check with those intervals.

Each trial spent $10 once on dice, ended by showdown and pushed the $160 pot to You. The test checks all four balances from opening value including antes already in, minus purchase and contributions plus pot shares. Physical cash and pot are reconciled to the view at hand end. All 113,717 stepped ticks had 52 distinct card IDs with their correct index, rank and suit. This is one betting path, not exhaustive coverage of all seat orders or outcomes.

## Run log

All times December 20 MT. Estimates / hard timeouts in seconds. Worktree clean before each test; logs collected outside tracked paths until completion.

| Job | Start | Estimate / cap | Free KiB | Result |
|---|---|---:|---:|---|
| 90045 | 18:11:49 | 60 / 120 | 16,178,444 | npm ci --ignore-scripts --no-audit --no-fund, exit 0 |
| 76465 | 18:12:26 | 120 / 240 | 15,820,504 | ante.log, 3/3 in 29.27 s, 2bdbceca66d9df5a266baf1a9e57734b37707e70 |
| 72120 | 18:13:17 | 270 / 540 | 15,744,044 | later.log, 18/18 in 134.04 s, ante excluded, 1b63b59886110946123704fa5f2f6ecffd670bfc |
| 34914 | 18:13:25 | 60 / 120 | 15,721,356 | strict scoped tsc CLI, exit 0, no diagnostics |

The initial type-only probe at 18:13:21 found the installed TypeScript 7 module lacked the old parsing API. No tests were launched by it. The CLI substitute checked the two new files and imports, not the entire repository. No simulation retries, builds, asset generation or deployment.

```
node_modules/.bin/vitest run --project unit tests/B15059 -t 'paid dice ante' --maxWorkers=1 --reporter=verbose --no-color
node_modules/.bin/vitest run --project unit tests/B15059 -t 'paid dice (deal|before_draw|draw|after_draw|showdown|pot) ' --maxWorkers=1 --reporter=verbose --no-color
node_modules/.bin/tsc --ignoreConfig --strict --noEmit --skipLibCheck --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --resolveJsonModule --isolatedModules --types node,vite/client tests/B15059/*.ts
```
