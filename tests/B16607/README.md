# B16607 — post-refresh integration

Clean agent/b16628-played 7da1690c6924185076da799e62b076b0aafde764, tree 9c5f9583ed5d72572c0bbb9a7063149d4551bcf7. All seven files matched HEAD and were unchanged from 64bcf7c1. Full stock typecheck passed. The combined run passed 32/32: line recovery 7, street 2, flare pair 4, tonic 2, ball spatial 6, loose singles 9 and M178 2. B16597 checked flare and tonic before the four additional changes; B16618 focused on quarters. No inventory tests, report scan or full-suite run. Warning: inlineDynamicImports deprecated.

| M178 software WebGL | Compile / link | Shader / console shader / GL errors | Wall RGB | Slots / developed | Elapsed / limit |
|---|---|---|---|---|---|
| Rough | 142 / 71 | 0 / 0 / 0 | 117,84,60 | 6 / 1 | 29.270 / 180 s |
| Film | 216 / 108 | 0 / 0 / 0 | 116,83,59 | 6 / 1 | 180.134 / 360 s |

## Starts, 21 December 2026 MT

Sparse dependency reuse, lock 311fe9aedbe1735f976057892739a223459a5644. Verified backed22.ts, lips_gap.ts, card_fit.ts and hold_fit.ts. VRPOKER_REFERENCE_COPY pointed to the independent out/work copy for tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, manifest 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0, 15/15 verified. Floor 5 GiB plus growth. Process-group watchdogs; clean before both npm starts and after completion.

| Start | MT | Free bytes before | Growth budget | Estimate / cap | Exit |
|---|---|---:|---|---|---|
| Pin and verify | 08:37:07–08 | 8050929664 | 1 GiB | 1 / 2 min | 0 |
| [Typecheck](typecheck.log) | 08:37:12–21 | 8050757632 | 1 GiB | 2 / 4 min | 0 |
| [Integration](integration.log) | 08:37:21–08:41:15 | 8050757632 | 2 GiB | 8 / 16 min | 0 |

```sh
npm run typecheck
npm test -- tests/B16598/line-recovery.test.ts tests/B16581/street.test.ts tests/B16571/flare-pair.test.ts tests/B16570/tonic.test.ts tests/B16590/ball-spatial.test.ts tests/B16589/singles.test.ts tests/room.shaders.test.ts --reporter verbose
```

SHA-256: typecheck 898ed995a22fbf0d3179f4c1c73c769925cf6b4e6c10a32da5ee7cbcd567e6e1; integration 5ffa8004cbdd101e8383188bcbe240ca81182ccd68fa84a65e087b445930d043.
