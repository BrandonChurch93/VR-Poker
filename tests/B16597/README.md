# B16597 — joined controller and sound checks

Stock typecheck passed. The [unaltered joined output, including both assertion diffs](integration.log) records exit 1: 42 passed, 2 failed across 8 files. No retries, report regeneration or test edits. This is not a full-suite or headset result.

- livesound.played.test.ts:200: B206 inventory equality failed. All 13 changed line pairs in the diff match after normalizing TypeScript line numbers.
- livesound.playedshop.test.ts:220: the faults check passed but the file comparison failed. Of 51 changed line pairs, 50 match after the same normalization. The exception is tonic.open: the generated row includes src/shop/engine.ts:979 where the checked-in row says none. The hook citation also moves from 2083 to 2084. The two inventory files had 16 and 10 passing tests respectively.
- Wet 2/2, activity pieces 4/4, listener 2/2, tonic 2/2 and flare 4/4 passed together. No harness collision observed. Each paid tonic opened once at its own position, plus the anonymous fallback passed. Simultaneous triggers at tick 2300 gave bought.1 the sole strike and burn until 3500; the other needed a fresh pull. Reversed ordering and stale-hand controls passed.

| M178 software WebGL | Compile / link | Shader / console shader / GL errors | Wall RGB | Slots / developed | Elapsed / limit |
|---|---|---|---|---|---|
| Rough | 142 / 71 | 0 / 0 / 0 | 117,84,60 | 6 / 1 | 30.864 / 180 s |
| Film | 216 / 108 | 0 / 0 / 0 | 116,83,59 | 6 / 1 | 177.361 / 360 s |

## Pin and starts, 21 December 2026 MT

Clean lead/join-b16596 91d8b24f72eed9b176b11c4fe47ce223533e78d7, tree 1991412719e97cd4e56778bbc1326393aa68ca38. Verified parents 45d47e5dd8e935c75fd58a1670d7d54c7b5291ba and a86c5629f82ba1be2e8d7c65b271e6ccc01269cd and src/shop/engine.ts blob 7063a6c1be871c94305d6ec187d44241794103c9. All eight test files matched HEAD. Both inventory tests and M178 unchanged from dcb81c0d.

Sparse dependency reuse, lock 311fe9aedbe1735f976057892739a223459a5644. Verified backed22.ts, lips_gap.ts, card_fit.ts and hold_fit.ts. VRPOKER_REFERENCE_COPY pointed to the independent out/work copy for tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, manifest 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0, 15/15 verified. Floor 5 GiB plus growth. Process-group watchdogs; clean before both npm starts and after completion.

| Start | MT | Free bytes before | Growth budget | Estimate / cap | Exit |
|---|---|---:|---|---|---|
| Pin and verify | 08:23:05–07 | 8052510720 | 1 GiB | 1 / 2 min | 0 |
| [Typecheck](typecheck.log) | 08:23:10–20 | 8052072448 | 1 GiB | 2 / 4 min | 0 |
| [Integration](integration.log) | 08:23:20–08:27:10 | 8052072448 | 2 GiB | 8 / 16 min | 1 |

```sh
npm run typecheck
npm test -- tests/B16553/wet.test.ts tests/B16563/activity-pieces.test.ts tests/B16564/listener.test.ts tests/B16570/tonic.test.ts tests/B16571/flare-pair.test.ts tests/livesound.played.test.ts tests/livesound.playedshop.test.ts tests/room.shaders.test.ts --reporter verbose
```

SHA-256: typecheck 898ed995a22fbf0d3179f4c1c73c769925cf6b4e6c10a32da5ee7cbcd567e6e1; integration 264bc3812cca77d5efc9688d032a4e11fd4538c7e492e44dae0bee11bbd2ca9f.
