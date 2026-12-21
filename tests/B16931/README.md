# B16931 — why both readings of a night can fail

Evidence only, B16919 at 6014e28c2245da555f566378dcb454a063e066d0 vs the pin-making revision d2b7a20da9b4e20d0e23cdb27e35713d281a2c9f. No game, stock test or pin changes. The stock player, test, pins and stand helper match across those revisions. The first two groups in question (shop.nomoney.test.ts:309,767) share the cached play at :283. Both compare exact departure ticks; neither is an independent reproduction of the other.

## Matched partial seed 41

One seed, head still, untouched autoplay player and rotating menu through tick 5,887 on each revision. This is the stock observation horizon, not a whole night. Both processes loaded the list (635 timed lines, 597 word rows retained). The probe wraps ShopEngine.step, calling the original once with the same arguments and returning the same result. STATE contains [item, phase, paid, betLeftShort] plus available dollars, served and full counts. GATE prints only true boolean flags, not numeric/object fields. RESULT contains the stock Left records and Tally.

| Observation | pin.log | current.log |
| --- | ---: | ---: |
| First ante | 910 | 910 |
| Darts request / debit | 914 / 915 | 1200 / 1201 |
| First three deliveries | 850, 2201, 3043 | 850, 2201, 3043 |
| Quarters request / debit | 3115 / 3116 | 3320 / 3321 |
| Quarters reach / delivery | 3620 / 4023 | 3624 / 4027 |
| Camera delivery | 5693 | 5697 |
| Boombox press / short | 1531 / 5705 | 1531 / 5709 |
| Last G1.02 | 2632 | 2632 |
| NO MONEY ticks seen / next word | 180 / BUY | 179 / not observed |

At 914 and 3115 the earlier gate allowed a new price, while B16919 had holdNewPrice true. At 1200 and 3320 respectively it cleared and payment began. The first change did not itself move the first three deliveries; the second was followed by four ticks of delivery drift. The busy-action gate is intentional (ecf278cad9a62f89134b78d7f771ca547618a9c3, src/shop/system.ts:321, src/shop/buying.ts:778, tests/shop.new-price.test.ts:31). This is a comparison across revisions, not an isolated single-commit bisect. The separate wager-short change 384b8b1c3a98237d35e40d5417e249b5c97f4710 also permits a queued order to leave before room is made; no betLeftShort flag was observed persisting in the seed 41 trace.

Both runs show one boombox buy.short at departure, $40 against $50, no boombox debit/delivery, no guard removal, zero world/engine plate disagreements and no new or pending G1.m02 in the observed window. At tick 5887 inclusive, 5887 − 5709 + 1 = 179. The current plate is still NO MONEY when sampling stops; its 180th tick and BUY transition are **not measured**. This is a stale timestamp for this case, not proof of a shorter plate or of full compliance after cutoff. Do not undo the busy-action gate to match these ticks.

## Reproduction

Start 1: sparse setup and prior records. Start 2: git archive failed before loading a player on an unrelated missing .vercelignore in the partial clone. Start 3: selected local source and metadata objects only, no archive, no other seed. Both processes exited 0. Use a fresh output directory; extraction refuses overwrite. No media payloads are needed.

~~~sh
node tests/B16931/metadata.mjs
node --import tsx tests/B16931/partial.mjs out/B16931/pin
node --import tsx tests/B16931/partial.mjs .
~~~

The scope does not permit regenerating the pins. Preserve order identity, debit/receipt parity, guard vs short classification, the 180-tick plate and following BUY, and the complete lockout and reply checks. Seed 30 and 166 have dedicated hardcoded controls, not just generated pin data. A changed farewell at :793 can prevent the later clippers and reply assertions from even executing.
