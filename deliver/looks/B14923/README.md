# B14923 · Two paid uses across showdown and payout

Base adaafe086ec83c30106bc2bd70d88ce3fe885ba3, tree 6a75e9804c07ddf516a4c5d865201de2bf95c5f3. Engine in live mode, seed 1060, night.later, autoplay off. These are **shipped shop command inputs and poker shortcuts**, not physical aiming. No direct useItem, fabricated purchase, world writes, gameplay edits, render or browser. Separate archived reference copy verified (15 hashes, 14 keys); 13 GiB free before install and both test/check pairs.

## Gap

Kit 13 §§5 and 7. The joined 18×4 suite covers ante, pre-draw, draw and post-draw. The short-stage matrix covers deal/showdown/pot but uses one paid item per game; its spray is the non-flame variant. The reply-coverage fire chain uses firecrackers and spray, not a subsequent paid douse at push_pot. No earlier matching paired route found in the inspected tests, git history and progress records. No prior suite rerun. This does not claim full physical coverage.

## Two clean attempts

- a3490fa9a3de8bd2e8949f6017b6a1f79a344f15 tree 83beffb37bf7d5da4f4e31f740bf09618de628de. Strict targeted TS 0. first.log: unit exit 1, 2 failed, 12.92 s. Test observation errors: flare.until 5404 compared to input 5403; frost clearing on published tick 5703 recorded as input 5702. First flare assertion stopped that case early.
- 709add65f1cae16a3e3c4f2f6739b03bcdc34433 tree 77241ecf399b530bb091e6ac0bf2fde99f5c9dd7. Strict targeted TS 0. second.log: unit exit 0, 2 passed, 14.05 s. No third attempt. Logs omit checkout root and trailing blank line; both TS outputs empty.
- Why: src/shop/engine.ts:681 increments before stepRecovery at 749; syncWorld mirrors the extinguished flare at 1944. src/shop/system.ts:1208,1250–1254 separates the input tick from publication. The second observer checks every published world tick equals shop.tick and input + 1. It checks the immediate cutoff exactly on that publication, plus the stopped burn voice and exact first recovery ticks. No changes to inputs, production, waits, deadlines or duration expectations.

## Results

Two distinct $20 items on separate nights, each paired with the $40 extinguisher. Charges at 344/936, delivery 876/1640, pin then ante. Player still had $140 before ante. Both showed at 5013, lit while name_pot pending at 5313, got a $160 two-pair win at 5402, blasted at 5403 before the push, released at 5404. Neither had any shop refusal or refused move.

| Input route | Effective recovery, published ticks | Push | Hand ended | Second deal done | You turn |
| --- | --- | ---: | ---: | ---: | ---: |
| Flare → Sal | bought.1 cutoff 6513 → 5404, Sal thaw 5703 | 6058 | 6196 | 7250 | 7805 |
| Lit lighter + hairspray → Donnie → extinguisher | soot fire and lighter cleared, Donnie thaw 5703, soot fades 5793 | 5848 | 5988 | 7698 | 8253 |

Each reports only the intended use events, given next tick, with matching game receipts and completed dialogue. The log's uses columns are event, input tick, given tick, moment, last observed line end. Recovery stamps are engine state, not a claim about rendered marks. The flare has no aimed recipient; Sal is the blast target. Both entries retain all 52 card identities each step and finish with five correct cards per seat, protected objects accounted for, no outstanding displacement, and the money on the table matching poker. $200 − $60 − $40 contributed + $160 won = $260; other seats $160 each. Next turn $250 held, $50 pot.

```
timeout 120 ./node_modules/.bin/tsc --ignoreConfig --noEmit --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --strict --skipLibCheck --resolveJsonModule --isolatedModules --types node,vite/client tests/comeback-b14923/*.ts
NO_COLOR=1 timeout 120 ./node_modules/.bin/vitest run --project unit --maxWorkers=1 --reporter=verbose tests/comeback-b14923
```
