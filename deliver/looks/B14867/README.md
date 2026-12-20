# B14867 · Paid actions at the keys offer

MEASURED on clean a0943491760b377fcfe3565e1bd5b7cb27b4c6c0, gameplay base 802f114e207b3ee382032ad9355de4de2dd112cf. Vitest **red: 71 passed, 1 failed**, exit 1, 122.49 seconds. TypeScript exit 0. No replay, production change, threshold change, or split of the red test.

## What worked

- The 18 seed-1 nights completed 220,024 simulated ticks. There were 121 ordinary shop payments, 200 in game dollars each night, no refunds and no refused moves. The first purchased item was served at 1125 in each run. The player waited for all initial orders to arrive before spending his last stack. Paying that final stack at the first ante triggered the real offer, with the men's three ante stacks in the pot. No preceding regular hand or scripted deck.
- Each player had zero stacks throughout the waiting decision. All 18 runs accepted Y to stake, D to stand pat and S to show. Each man added four stacks to his ante. Sal won 15 stacks at showdown, took the same key ring, and ended with 300; Vince and Donnie each had 150, You zero, the pot empty. All nights ended through lost_keys_hand. The every-tick checks include seat/pot/house conservation, deck cardinality and ring identity. Final physical money matched the game for every seat. No proof here of a win, tie, declined offer, or restart.
- The complete test includes four separate checks per night. All 18 payment/receipt checks, 18 settlement checks and 18 recovery checks passed. Wet, soot and frost appeared on the intended three men in the applicable cases and cleared by the end. Sal retained tonic hair. The camera retained the three subjects in order. No checked protected piece was stranded and no targeted gesture remained waiting or unfinished at the end. A direction receipt was checked in 21 cases; a dash in check.tsv means no such check, not an assumed act.
- **Input boundary:** startNight in live mode, autoplay off. Production shop.buy and usePress inputs are semantic; the scripts explicitly name the men. The card UI, held-object identity, physical contact, flying object, visible act and headset are not proved. The poker controls are the real pokerKeys.press path invoked by the scripted input source, not browser key events or tracked fingers. See tests/keys-response-b14867/plan.ts and offer.test.ts:27–116.

## Cross-check against B14798

MEASURED offline from the strict log using check.mjs at 1fa2d6091146a1c51320c212114e816787ae907b. B14798's 48 distinct pairs are 15 directed items × 3 men plus 3 room-only items. Play and Stop are different events in one boombox/ROOM pair. Its five previously marked pairs were camera/Vince and extinguisher/Sal (K) plus three clipper targets (NEW-red). No clipper was used here; some baskets include a clipper purchase.

The log has 49 independently matched primary receipts: 42 targeted events across 14 items, four room events and three extra through-flame targets. The 42 include the two K controls. All **43 previously unknown pairs** have matching shop and following-tick game receipts through settlement, not necessarily spoken answers. The 3 extra fire targets are not new item pairs or plain wet spray. This log's 49 rows do not constitute the old 49 rows: it excludes the three clipper rows. The 13 nonverbal rows have no moment to start. See check.tsv for the exact join and ticks. A record's offer field is the first input tick after the offer event; the TSV uses the event itself.

## Strict negative and delayed responses

MEASURED: offer.test.ts:200 expected a first line for every named moment. 35 of 36 had a matching start. Boombox Play at 6021 dispatched and reached the game at 6022, with tape playing and radio ducked, but **no G3.m17 start**. Stop at 6501 reached the game at 6502. G3.22 and G3.23 started at 6658 and 6855. The original strict assertion and log remain red. STATED by source: Stop cancels an unstarted Play exchange, including behind another voice (src/talk/system.ts:219 and src/talk/engine.ts:1066–1080,1547–1549). This is consistent with cancellation, not evidence of a lost press. The queue's internal cancellation note was not captured.

MEASURED offline: 16 first starts preceded Y, 19 came after it. Three followed deal_done: G5.16 at 5989 after 5931, G4.08 at 7514 and G4.09 at 7686 after 7356. The longest waits from input to first line were Sal's flame 5869→7514 (1645 ticks, 27.42 s) and Vince's 6109→7686 (1577 ticks, 26.28 s). Donnie's G4.10/11 got ahead of both at 6350/6566; G4.08 ended at 7686 as G4.09 started. The logs do not enumerate other intervening voices. Eleven first starts exceeded nominal effect durations (config/showcase.json:642,1292,1304–1305; src/shop/comeback.ts:228–250,303–305): Sal and Vince for each of three drinks, Donnie for wet spray, Sal and Vince for frost and again for soot. These are comparisons with configured intervals, not measured disappearance frames. Addendum 001 §9 explicitly allows a level-2 answer to wait. No additional game fault, speech cutoff or missed visible reaction established. Secondary events not in the receipt plan, such as tonic shuffle, were not independently logged.

## Evidence and reproduction

The first clean commit 76d0c5d5276ed498f4e418d2c5233bc41c0a07d4 had missing sparse imports at collection (zero tests executed) and two new TS2345 messages for the final purchase ID along with missing dependencies. Both exit-1 logs are retained as 76-*.log. The next commit supplied literal typing; sparse checkout included the missing source imports. a094-tsc.log is intentionally zero bytes. The manifest timed 635 of 657 lines; 597 word rows kept. All runs used an external VRPOKER_REFERENCE_COPY verified against the git subtree (15 digests and 14 configured pictures); no originals checked out.

Commands from the clean a094 commit with that variable set, imports available and dependencies installed:

```sh
timeout 300 node_modules/.bin/tsc --noEmit --pretty false
timeout 300 node_modules/.bin/vitest run --maxWorkers=1 --reporter=verbose tests/keys-response-b14867/offer.test.ts
```

Offline check from the evidence commit (no game replay; requires the named B14798 object):

```sh
git show 70df351b57d6e0af8e38a32b490b76ea2582a8cc:deliver/looks/B14798/coverage.tsv | node deliver/looks/B14867/check.mjs
```

Input hashes are enforced by check.mjs. The strict log SHA-256 is 331cff84e48fd5a85ff8e952d9644578710a47c815daa215b6f81dcf1e7e9f15. The offline TSV SHA-256 is d8a12fbf6e3411bcbf96d6e35ae2414641b9a915cdaf17930a9246890d579c29.
