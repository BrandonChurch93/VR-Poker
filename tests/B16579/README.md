# B16579 — wet-glass and touch sound integration

Clean lead/join-b16573 dcb81c0d77aa27b7426a99e9dc070f79a8344e42, tree 7c0125dbf2f02f3c0d853bc799359d2a7c61cb1a. Only src/sound/shop.ts and tests/B16553/wet.test.ts changed from 3b257458. All seven selected files matched HEAD. Stock typecheck passed. One joined pass: 31/31 (2 wet, 3 touch-sound, 5 wetglass, 4 touch-again, 8 touch-controls, 7 noises, 2 browser). Not the full suite or headset validation. Warning: inlineDynamicImports deprecated.

| M178 software WebGL | Compile / link | Shader / console shader / GL errors | Wall RGB | Slots / developed | Elapsed / limit |
|---|---|---|---|---|---|
| Rough | 142 / 71 | 0 / 0 / 0 | 117,84,60 | 6 / 1 | 30.193 / 180 s |
| Film | 216 / 108 | 0 / 0 / 0 | 116,83,59 | 6 / 1 | 177.055 / 360 s |

## Starts, 21 December 2026 MT

Sparse dependency reuse, lock 311fe9aedbe1735f976057892739a223459a5644. Checked backed22.ts, lips_gap.ts, card_fit.ts and hold_fit.ts. VRPOKER_REFERENCE_COPY pointed to the independent out/work copy for tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, manifest 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0, 15/15 verified. Free floor 5 GiB plus growth. Process-group watchdogs; clean before both npm starts and after completion.

| Start | MT | Free bytes before | Growth budget | Estimate / cap | Exit |
|---|---|---:|---|---|---|
| Pin and verify | 08:18:13–14 | 8052690944 | 1 GiB | 1 / 2 min | 0 |
| [Typecheck](typecheck.log) | 08:18:19–28 | 8052609024 | 1 GiB | 2 / 4 min | 0 |
| [Integration](integration.log) | 08:18:28–08:22:37 | 8052654080 | 2 GiB | 7 / 14 min | 0 |

```sh
npm run typecheck
npm test -- tests/B16553/wet.test.ts tests/B16539/touch-sound.test.ts tests/shop.wetglass.test.ts tests/shop.touch-again.test.ts tests/shop.touch-controls.test.ts tests/shop.noises.test.ts tests/room.shaders.test.ts --reporter verbose
```

SHA-256: typecheck 898ed995a22fbf0d3179f4c1c73c769925cf6b4e6c10a32da5ee7cbcd567e6e1; integration c85c2266d34fef56642a6c7ffb3566ce6e735b323d5d96f18c8974e2f87a12b6.
