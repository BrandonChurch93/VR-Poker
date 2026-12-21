# B15076 — an idle hand meets the returning fan

Product 3b9b2bfc2baa9c2b05758f0d367a2da44ec666fb on F 47fb7b45d2ce6a8bf06e8ec5a4a7e8418abf6be0. Baseline B15069: tests and both earlier logs at 7932d44b6efcc85351d48edd51f1904e63affaba, not replayed independently. The physical test in this proof branch retains those input and game checks and adds the two seated skeleton measurements. The third and last run of this controller route is recorded in physical.log.

## What happened

Live night.later, seed 1987, voice list loaded, no autoplay. Input comes from controller grip poses, squeeze, trigger and tracked head. The player reached the draw at tick 2061, pulled slot 4 with the right hand and opened the left on a lateral swing. The four free cards exited on tick 2193 and reversed at 2214–2215, as on F. The right hand remained pinched on card.14. No hit, landing or came_back event was invented.

| Card | Published world tick under Vince's right index | Home (input tick) | Ticks from first exit |
| --- | ---: | ---: | ---: |
| card.6 | 2260 | 2331 | 138 |
| card.10 | 2268 | 2331 | 138 |
| card.3 | 2276 | 2331 | 138 |
| card.22 | 2284 | 2331 | 138 |

Both seated rigs, rough and film: worst measured index_3_R to card-centre gap under 0.001 mm, handR and lookPoint at that centre, lookAt and handback.id equal to that card, handback share 1. Largest measured right wrist step 20.902 mm (limit 60 mm). The table publishes input tick + 1; the contact ticks above are the poses read by drawAt. No images rendered. This measures finger bones and a look target, not rendered eye direction, visible skin intersection, occlusion or headset comfort.

All four cards were down face-first at their exact original places in 138 of 180 ticks. The unmodified direct return needed 53–58 ticks; the added reach is not instantaneous. Since the input plan waits for all four to land before deliberately exchanging the fifth, the next playable prompt moved from 3004 to 3084. No game clock or wait was changed. Fifty-two unique cards throughout, no forced fold or charge, only slot 4 exchanged, only Donnie's subsequent $20 bet altered the ledger ($800 total, $60 pot, You $190).

## Scope and fallback

The table alone marks a high fan miss on the ordinary home way. The eligibility check requires the unheld cards to share that release and approach one side seat's right-hand sector from beyond the rim during a player turn or draw. A held card is excluded. An eligible packet continues from each current position, visits the pad in flight order and finishes on its own row. The actor system reads those ways, writes its own idle overlay and yields to higher-priority work. Neither side fabricates a sale, hit or return receipt. The cards never belong to the man, and catching one again removes its path.

No eligible hand, mixed trajectories, imminent business or an insufficient release budget leave the ordinary automatic recovery in place. Losing an overlay does not stop the reserved ways. This is **not** evidence that every no-reach recovery happens out of sight or meets a hand. No change was attempted to accepted plays, floor pickups, guides, tracking loss or the high-impact joke.

## Guard and command record

- Strict 84487 stopped on the test helper's inferred array type. Strict 74080 passed after explicit inference and final edits.
- Synthetic 78730: ordinary-path and fresh-grip checks passed, body loading failed in the sparse tree. Added only tracked public/assets/men files to the checkout. Synthetic 20710 passed but initially used one anchor ID throughout the packet. Synthetic 17749 passed with the stronger per-contact ID check.
- Final synthetic guards: three-card Vince and five-card Donnie fixtures, no controller replay. Both tiers reached every centre within 0.001 mm; largest wrist steps respectively 24.925 and 35.773 mm. A single remaining fan card could be re-gripped. Busy, wrong side, short budget, fresh grip, separate pinch, another player's turn and spoken line did not schedule a pass.
- Controller 84099: one run, passed. No old or protected routes run as controls. Check the original logs here, including the failed attempts. No other renderer, full suite or broad gameplay regression claimed.

Commands used (record only; same-route attempts exhausted):

~~~sh
node_modules/.bin/tsc --ignoreConfig --strict --noEmit --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --skipLibCheck --resolveJsonModule --isolatedModules --types node,vite/client tests/B15076/*.ts
node_modules/.bin/vitest run --project unit tests/B15076/guards.test.ts
node_modules/.bin/vitest run --project unit tests/B15076/physical.test.ts
~~~
