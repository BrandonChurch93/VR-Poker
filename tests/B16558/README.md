# B16558 — joined touch sound

Clean lead/join-b16557 3b257458e3fafa1b0c8d85255aaf470ec4b51d70, tree eb7c350bb2b5e02e01e3fb2452fdfeb6551edc6f. Stock typecheck passed. One joined pass: 24/24 in five files (3 touch-sound, 4 touch-again, 8 touch-controls, 7 noises, 2 browser). All five disk blobs matched HEAD; the four stock files were unchanged from de0928ed. Not the full suite or headset validation. Warning: inlineDynamicImports deprecated.

| M178 software WebGL | Compile / link | Shader / console shader / GL errors | Wall RGB | Slots / developed | Elapsed / limit |
|---|---|---|---|---|---|
| Rough | 142 / 71 | 0 / 0 / 0 | 117,84,60 | 6 / 1 | 30.259 / 180 s |
| Film | 216 / 108 | 0 / 0 / 0 | 116,83,59 | 6 / 1 | 181.304 / 360 s |

## Starts, 21 December 2026 MT

Reused sparse dependencies, lock 311fe9aedbe1735f976057892739a223459a5644. Checked backed22.ts, lips_gap.ts, card_fit.ts and hold_fit.ts. VRPOKER_REFERENCE_COPY pointed to the independent out/work copy for tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, manifest 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0, 15/15 verified. Free floor 5 GiB plus growth. Process-group watchdogs; clean before both npm starts and after completion.

| Start | MT | Free bytes before | Growth budget | Estimate / cap | Exit |
|---|---|---:|---|---|---|
| Pin and verify | 08:13:26 | 8052805632 | 1 GiB | 1 / 2 min | 0 |
| [Typecheck](typecheck.log) | 08:13:30–40 | 8052826112 | 1 GiB | 2 / 4 min | 0 |
| [Integration](integration.log) | 08:13:40–08:17:53 | 8052826112 | 2 GiB | 6 / 12 min | 0 |

```sh
npm run typecheck
npm test -- tests/B16539/touch-sound.test.ts tests/shop.touch-again.test.ts tests/shop.touch-controls.test.ts tests/shop.noises.test.ts tests/room.shaders.test.ts --reporter verbose
```

SHA-256: typecheck 898ed995a22fbf0d3179f4c1c73c769925cf6b4e6c10a32da5ee7cbcd567e6e1; integration 40b84828887f5ec320903ddf35a0fd34f64f775b63ba469b3305475f8e451844.
