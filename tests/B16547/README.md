# B16547 — joined lamp, radio and inventory

Clean lead/join-b16542 de0928ed39682f3075419fa84bd65907eb8c6e36, tree 9a2e52e9cfdea595e42a3ea31491bc76ed88ac6e. Stock typecheck passed. One joined run: 110 unit + 2 browser tests passed in 8 files, no skips or failures. No report regeneration or production edits. Not a full suite, hardware or headset result.

The prior B206 discrepancy at tests/livesound.played.test.ts:200 did not recur. PLAYED.md lines 38, 46, 92 and 101 match player.ts:1636, index.ts:304, room.ts:305 and player.ts:1630 respectively. No new discrepancy in these checks. Build warning only: inlineDynamicImports deprecated.

| M178, stock local software WebGL | Compile / link | Shader / console / GL errors | Wall RGB | Printed slots / developed | Elapsed / limit |
|---|---|---|---|---|---|
| Rough | 142 / 71 | 0 / 0 / 0 | 117,84,60 | 6 / 1 | 29.848 / 180 s |
| Film | 216 / 108 | 0 / 0 / 0 | 116,83,59 | 6 / 1 | 177.523 / 360 s |

## Three starts, 21 December 2026 MT

Sparse dependency reuse, lock 311fe9aedbe1735f976057892739a223459a5644, no omitted tsconfig roots. Verified HEAD bytes of backed22.ts, lips_gap.ts, card_fit.ts and hold_fit.ts. VRPOKER_REFERENCE_COPY set to the independent out/work copy of tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798; manifest 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0, 15/15 verified. 5 GiB floor plus projections below. Direct logs with npm process-group watchdogs.

| Start | MT | Free bytes before | Projected | Estimate / cap | Exit |
|---|---|---:|---|---|---|
| Pin and verify | 08:08:39 | 8062492672 | 1 GiB | 1 / 2 min | 0 |
| [Typecheck](typecheck.log) | 08:08:46–55 | 8061648896 | 1 GiB | 2 / 4 min | 0 |
| [Integration](integration.log) | 08:08:55–08:12:40 | 8061657088 | 2 GiB | 6 / 12 min | 0 |

```sh
npm run typecheck
npm test -- tests/livesound.played.test.ts tests/livesound.player.test.ts tests/livesound.visibility.test.ts tests/room.test.ts tests/room.events.test.ts tests/B16531/lamp.test.ts tests/B16535/gap.test.ts tests/room.shaders.test.ts --reporter verbose
```

SHA-256: typecheck 898ed995a22fbf0d3179f4c1c73c769925cf6b4e6c10a32da5ee7cbcd567e6e1; integration 116c4b6b339316a77649266d700aca21a714cb90f2dcf73e2199c1babc7b4bff.
