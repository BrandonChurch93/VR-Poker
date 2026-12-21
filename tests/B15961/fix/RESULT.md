# C: player explicitly skipped F1.23 with the face held

One native stepped live comparison passed. C retained Vince’s reaction but stamped the keyed Play silent. At tick 4220 the actual page reported “1 skipped for a file not loaded (F1.23 piece 1 at tick 4219: its file was fetched)”. This was not inferred from the absence of a start. The same single skip remained through tick 4645.

[Preparation and seal](../C-prep.md), [inventory](../C.tsv), [timeline with image SHA-256s](timeline.jsonl), [unchanged observer](../held.mjs), [separate H baseline](../H/RESULT.md). C e5bfc791593ec88c03d1420a3e55dfc994cd6743, clean pre/post, 128 files, 143,887,141 bytes, site SHA-256 a131a93fdf55b7eb8a2e95a4b40220f57332c906297184b412ce2616823d2ace. Observer SHA-256 b775b1a6e106672304a451969fa358fed46338fb06668ee38f61ac06241e2140. Start 2 on 21 December 2026 at 01:28:30.827 MT; 240 / 480 s, 127.981 s internal, 128.127 s process, exit 0. Free bytes 14,490,869,760 before, 14,485,475,328 after.

| State | Native seated frames | Observation |
|---|---|---|
| 3 | [PNG](greeting.png) · [JPEG](greeting.jpg) | [Opening](opening.json): trusted Sit. Donnie E1.01 3.99 s, one matching running Web Audio start at zero offset. F1.23 4,930-byte Opus sliced before Sit, not decoded. |
| 4147 | [PNG](ante.png) · [JPEG](ante.jpg) | Pointer on felt at 4123. Trusted Space down 4147, up 4150. Knock refused not_now game tick 4168, visible at 4169. |
| 4220 | [PNG](held.png) · [JPEG](held.jpg) | [Before release](cold.json): one Vince.mouth Play, wordless:Vince at game tick 4219, silent true. Vince.lineId F1.23 at 4220–4259. Player reports the file fetched. |
| 4525 | [PNG](released.png) · [JPEG](released.jpg) | [Final](trace.json): one silent Play, zero matching decode attempts or starts through 4645. No second Play. |

Later-face request 9,638 ms, held 9,640, release 89,544 at frozen tick 4405 after expiry, sent 89,549, received 89,559. The browser parsed the intact JSON containing F1.23 at 4405. Same body as H, 1,272,956 bytes SHA-256 decf76b4c1e4b676018dce959c0fa707144fbe7deec01ccf338103fab2756d71. Both Opus slices matched H; F1.23 SHA-256 ee9de6d12aad53a9ed1ef24323e8b9ce5c080ad45a0b976633cea6b2ad6eefea. All 499 captured post-knock state projections matched H. Inputs match apart from wall times; line rows match apart from the silent stamp.

This comparison isolates the held response in a local software browser with public step control, not a real-time speed or hosted test. It batches ticks before drawing the reaction, with no intervening predecode draw. Fetched is not decoded. The [loader](https://github.com/BrandonChurch93/VR-Poker/blob/e5bfc791593ec88c03d1420a3e55dfc994cd6743/src/sound/loader.ts#L1253-L1259) permits fetched audio; the [player](https://github.com/BrandonChurch93/VR-Poker/blob/e5bfc791593ec88c03d1420a3e55dfc994cd6743/src/sound/player.ts#L955-L963) counts a silent row before attempting playback. Private gate calls, face store admission, later use, physical sound output and behavior beyond the last tick are not directly observed.
