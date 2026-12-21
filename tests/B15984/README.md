# B15984 · Phase 6 shop tests on K

One launch on [K 099d9cb764aa6362d695fb55b127674687781539](https://github.com/BrandonChurch93/VR-Poker/commit/099d9cb764aa6362d695fb55b127674687781539), tree 3ab7d8f6e4fad7a44c0e6c12a6622334b716ad6f. Clean detached checkout before and after. On Dec 21, 2026, 01:44:31–01:48:42 MST (08:44:31–08:48:42 UTC), the six [stock Phase 6 shop files](https://github.com/BrandonChurch93/VR-Poker/blob/099d9cb764aa6362d695fb55b127674687781539/tools/lib/gate3.mjs#L673-L689) passed 163/163, exit 0. This was not the entire phase gate.

## Record

[Raw combined output](phase6.log), SHA-256 5ef2f6c0390480b878d41f85c661c06c2e9111c22046cfea972ddede4247a180. Estimate 420 s, group KILL at 840 s, PGID 8093, PID 8094. Elapsed 251.010 s, Vitest 248.40 s. Free bytes 17,397,362,688 before and 17,397,325,824 after. No retry or other test invocation.

Node 20.20.2, npm 10.8.2, Vitest 4.1.12, clean sparse checkout, npm ci --no-audit --no-fund. The external copy passed 15/15 checks with MANIFEST.sha256 digest 862a7e155ab49a70c169ed2262f1b7c2d59941185bee83d1379d0be18fe95f83. The timeout wrapper recorded PID and PGID immediately before exec. Invocation, omitting logging:

```sh
export VRPOKER_REFERENCE_COPY=/home/user/workspace/out/B15984 GIT_NO_LAZY_FETCH=1 NO_COLOR=1
timeout --signal=KILL 840 ./node_modules/.bin/vitest run tests/shop.items.test.ts tests/shop.comeback.test.ts tests/shop.gags.test.ts tests/shop.disposal.test.ts tests/shop.flow3d.test.ts tests/shop.buying.test.ts --maxWorkers=1 --reporter=verbose
```

## What passed

| File under tests/ | Passed | Evidence |
|---|---:|---|
| shop.disposal.test.ts | 7/7 | All 18 orders, $390 against a supplied $400 wallet, $120 pot untouched, delivery, placement and persistence |
| shop.flow3d.test.ts | 3/3 | All 18, sufficient and insufficient funds, event hooks, models and teardown |
| shop.items.test.ts | 8/8 | Item effects and parity with 125 shop events |
| shop.gags.test.ts | 135/135 | One gag per event, 125 scripted runs checking delivery history, matching dispatch and a completed line for events with a moment |
| shop.buying.test.ts | 6/6 | First orders and repeats across 18, payment timing, roll breaking, pot protection and service queue |
| shop.comeback.test.ts | 4/4 | All five protected kinds on the configured clock, hidden-home recovery, temporary effects and section 7 disturbances |

Named gate predicates: purchases 2/2, event coverage 1/1, gag coverage 1/1, section 7 gauntlet 1/1 and five-kind return 1/1. See [purchase and coverage rows](phase6.log#L18-L30) and [rebuy and recovery rows](phase6.log#L165-L174).

## Limits

The [return gauntlet](https://github.com/BrandonChurch93/VR-Poker/blob/099d9cb764aa6362d695fb55b127674687781539/tests/shop.comeback.test.ts#L89-L121) uses separate game and shop instances, direct actions and supplied displacement IDs. The five kinds are cards, money, ranking card, car keys and house card. This does not prove physical recovery from every position. The model checks use simulated drawing surfaces. Scripted acts are not 18 visitor purchases, visible reactions, real input, an occupied Vince catch test or physical Quest coverage.

Static only: the [catalog](https://github.com/BrandonChurch93/VR-Poker/blob/099d9cb764aa6362d695fb55b127674687781539/src/shop/catalog.ts#L68-L72) takes its 18 IDs from [configuration](https://github.com/BrandonChurch93/VR-Poker/blob/099d9cb764aa6362d695fb55b127674687781539/config/showcase.json#L1170-L1291), excluding cards, money and car keys. The [direct buy and tile handlers](https://github.com/BrandonChurch93/VR-Poker/blob/099d9cb764aa6362d695fb55b127674687781539/src/shop/system.ts#L601-L618) check item membership. No invalid-sale or separate free dealt-card test was added to this command. The [older B14316 record](https://github.com/BrandonChurch93/VR-Poker/blob/24da899df4d3d683395ab5f35d40b019768b41ef/kit/PROGRESS.md#L1588) concerns a different revision. No parts, grip, judged view, full suite or deployment claim.
