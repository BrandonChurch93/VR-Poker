# B16455 — protected returns with the sound player running

MEASURED: 34/34 stock tests passed, then 1/1 new behavioral test passed. Typecheck exited 1 on the new test's assumption that the manifest always contains the first set. An explicit missing-set error was added afterward. Neither typecheck nor the behavioral test was run again on that correction: the three starts were spent. No failing product path was observed.

Exact development input: lead/join-b16452, b05ea3a0a651027557329e3254484068d68bddc0, tree 018d36113aa03717be992810f018bb3d658f8ad5, parent 73c70c6ebcc2dae692231c3ae5e8ab1a2860ba16. No changes to product, existing tests, dependencies or settings.

## What the new test adds

The stock Section 7 test observes the game and physical pieces but not live player sources. The stock tossed-back tests check event rows for different objects. The added test uses night.later, seed 1987, live mode, autoplay for poker, the shipped list and word timing, and the same scripted purchase on step 30, placement and 420-step wait as Section 7. It advances the real player against the world's own sound log every tick. No sound rows, game events, handbacks, money or poses are inserted into the world.

The instrument loads six IDs (room tone, fuse, string, deal, money handle and push) from the shipped list. It uses real Opus file granule lengths, a simulated decoder, local transport and FakeAudio nodes. It checks selected takes and connectivity at start for room tone, fuse, string and deal. Money starts are logged, not individually asserted. No microphone, native audio output, audibility, frame-rate or headset claim.

- A single paid string jolted the pieces at tick 1948. Fuse and string each started once that step. The four cards were card.3, card.6, card.10 and card.22; the money was stack.You.0 through stack.You.11 and roll.You.0. All 17 moved over 50 mm and returned with the same identities and owner. The cards retained rank and suit, face down, within 1 mm; money returned within 5 mm.
- Each had exactly one named return and was home 180 ticks after its own came_back, the configured three-second limit. The last was home at 2172, **224 ticks after the bang**, not 180 from the bang. No play naming a returned piece as its source occurred on its home step, and no card-deal source started between lighting and the last return. This is not a claim of total silence.
- In Donnie / You / Vince / Sal order, real piles plus pot were 19/17/19/19 + 4 at 1527, 19/16/19/19 + 5 at 2367 and 15/15/17/27 + 4 at 7227. Each matched the game and summed to 78 stacks after the $20 purchase. Sal won the 12-stack pot at 5246, pushed at 5825. Hand 1 ended at 5945 with $160/$160/$180/$280.
- Deal 2 began at 6939 and was reported done at 6940. At 7227 the player's row lay at rest and all 20 real dealt IDs matched the 20 held, five per seat, with 20 distinct cards. There were 48 routed deal starts across both hands including draws, 20 after payout. The room bed remained keyed.

## Stock scope

| File | Passed | Evidence and boundary |
| --- | ---: | --- |
| shop.section7-joined | 6 | Capture fixture: 17 jumped pieces back by 224 ticks after the bang at 1848; hand ended 5299, next settled 6491. Also Donnie's ball catch, keys, ranking and house cards, pile and pot stacks, quick throws, shove and far-felt rules. |
| shop.comeback | 4 | Shop displacement, five protected kinds, recovery states and mid-hand gauntlet; not a substitute for checking real pieces. |
| shop.resilience | 8 | Both tiers, invalid inputs, bankroll, prototype keys and 1,000-tick spam. |
| shop.items | 8 | ShopEngine raised the exact set of 125 script events across fixtures. |
| shop.wiring | 5 | Bought all 18 and invoked all 18 use actions in the same wired capture-mode fixture. First new shop answer H1.12 to hands.drink.donnie, set off 24072, started 24330. This verifies response priority, not 18 distinct spoken answers or 18 physical controller interactions. |
| sound.tossedback | 3 | Return event rules, broken bottle, keys and ranking card. |

The stock and new timing traces are distinct runs. Neither substitutes for the other. No full suite, full night, seated-18, controller hair reach, shots or unrelated probes ran.

## Reproduction and limits

December 21, 2026, America/Boise; original logs UTC. Reused the clean non-cone sparse clone, installation and previously verified independent out/work copy from B16450. Rechecked the lock, package, reference tree, manifest blob and 15 checksums. No original reference checkout. The exported absolute VRPOKER_REFERENCE_COPY is in the logs.

| Start | MT interval | Estimate / hard ceiling | Available bytes before command |
| --- | --- | --- | --- |
| Setup and inspection | 07:12:49–07:13:12 | 300 / 600 s | 17,274,683,392 |
| Stock six files | 07:13:12–07:16:20 | 480 / 960 s | 17,274,732,544 |
| Typecheck and new regression | 07:16:54–07:17:23 | 180 / 360 s | 17,274,683,392 and 17,274,687,488 |

All gates exceeded 5 GiB plus 2 GiB projected use. Outer KILL guards 550/950/350 s. No overrun. Stock Vitest 185.80 s; TypeScript 9.029 s; new Vitest 17.34 s (case 12.864 s).

    npm test -- tests/shop.section7-joined.test.ts tests/shop.comeback.test.ts tests/shop.resilience.test.ts tests/shop.items.test.ts tests/shop.wiring.test.ts tests/sound.tossedback.test.ts --no-file-parallelism --maxWorkers=1 --reporter=verbose
    npm run typecheck
    npm test -- tests/B16455/return-player.test.ts --no-file-parallelism --maxWorkers=1 --reporter=verbose

The combined third start exited 1 because TS18048 flagged manifest.sets.first at line 31. The executed source is retained compressed; the checked-in test adds only a guard throwing when that set is absent, without changing assertions. SHA-256 after decompression:

    cba367f927d52b298591e2b0b9dbfbab66353b9d42485cab3734eda47f52a9aa  55setup.log
    96c31171a6f1d11d4c48a95be1d3d5982923a08b2ec59de0a51e119e1681a93b  55stock.log
    835ce80efb52bff4c6a1018d0d22c4dc077d098fdd2546dcedc33f53f66d2de0  55player.log
    7c7e5d180eff966d33853e4aa4f5ef3fd1635eb27222b8a0913d96d3e9169d10  executed.ts.txt
    0a52966aab7bf037578939dd6572af1fb27f7e2c3b94d6e9cdba94bce63f9116  return-player.test.ts
