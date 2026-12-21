# B16618 — quarter flight, pickup and sound

Clean lead/join-b16616 64bcf7c103cbdcbdee651bc2f995cb88c736fc29, tree 55e25e96d5bc76cbc19c1e26f371f73f78238614. All eight selected files matched HEAD and the seven stock files were unchanged from 91d8b24f. Full stock typecheck passed. Joined run 85/85: B16606 quarter 6, quarter-flight 7, quarter-scoop 12, shop.made 7, hands.mouse-drop 9, sound.things 35, livesound.visibility 7, M178 2. Only M178 ran in the browser project. Warning: inlineDynamicImports deprecated. No inventory or full-suite run.

| M178 software WebGL | Compile / link | Shader / console shader / GL errors | Wall RGB | Slots / developed | Elapsed / limit |
|---|---|---|---|---|---|
| Rough | 142 / 71 | 0 / 0 / 0 | 117,84,60 | 6 / 1 | 29.167 / 180 s |
| Film | 216 / 108 | 0 / 0 / 0 | 116,83,59 | 6 / 1 | 176.482 / 360 s |

## Starts, 21 December 2026 MT

Sparse dependency reuse, lock 311fe9aedbe1735f976057892739a223459a5644. Verified backed22.ts, lips_gap.ts, card_fit.ts and hold_fit.ts. VRPOKER_REFERENCE_COPY pointed to the independent out/work copy for tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, manifest 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0, 15/15 verified. Floor 5 GiB plus growth. Process-group watchdogs; clean before both npm starts and after completion.

| Start | MT | Free bytes before | Growth budget | Estimate / cap | Exit |
|---|---|---:|---|---|---|
| Pin and verify | 08:30:15–17 | 8051761152 | 1 GiB | 1 / 2 min | 0 |
| [Typecheck](typecheck.log) | 08:30:20–29 | 8051150848 | 1 GiB | 2 / 4 min | 0 |
| [Integration](integration.log) | 08:30:29–08:35:32 | 8051150848 | 2 GiB | 8 / 16 min | 0 |

```sh
npm run typecheck
npm test -- tests/B16606/quarter.test.ts tests/table.quarter-flight.test.ts tests/table.quarter-scoop.test.ts tests/shop.made.test.ts tests/hands.mouse-drop.test.ts tests/sound.things.test.ts tests/livesound.visibility.test.ts tests/room.shaders.test.ts --reporter verbose
```

SHA-256: typecheck 898ed995a22fbf0d3179f4c1c73c769925cf6b4e6c10a32da5ee7cbcd567e6e1; integration f5a81c5174aa4040d0d002ee3e20e4cbfdbd95c19b752d905231ef55eab7bba3.
