# B16356: missed draws, pending decode and a silent check

MEASURED on Dec 21, 2026 MT: both B16340 offsets match late **first observation**, not a keyed line held for decode. A separate, normally stepped first hand exposes a missing resident read for Donnie's check. Observation only; no stock change or listening claim.

## Distinguishing the two paths

The [earlier visit](https://github.com/BrandonChurch93/VR-Poker/blob/abbca047e375860a520feeaa8a64ed4f8131a62c/tests/B16340/receipt.md) was not repeated. Its [step log](https://github.com/BrandonChurch93/VR-Poker/blob/abbca047e375860a520feeaa8a64ed4f8131a62c/tests/B16340/stepped/stepped.log) and [mapping](https://github.com/BrandonChurch93/VR-Poker/blob/abbca047e375860a520feeaa8a64ed4f8131a62c/tests/B16340/stepped/event-map.tsv) distinguish sampling a world from drawing its sound. D4.02 occurred inside the 60-tick ante batches (3513, 3573, 3633). Its 79 ticks exceed one batch. E2.03 occurred **after** the 60-tick betting wait, during smaller watch steps from 4831 to contact at 4882. Neither is evidence of 1.317 or 0.750 wall seconds of decode. The logs do not timestamp decoder completion or each sync.

For a new rate-1 line with no bookmark and zero row offset, [play](../../src/sound/player.ts#L990-L1061) discounts the tick posting the row. Past the 15-tick grace its first read uses the entire excess age since posting, not age minus grace. A [held keyed line](../../src/sound/player.ts#L1483-L1490) instead requests [the first sample](../../src/sound/player.ts#L918-L922). Our isolated starts use the shipped durations, fake bytes, a running FakeAudio and the real loader/player. A separate promise holds the actual decoder call in the pending arm; sync continues every tick.

| Line | Prior event → start count | Age (ticks) | Already decoded, first read late | Read promptly, decode pending to same age |
|---|---|---:|---:|---:|
| D4.02 | 3553 → 3633 | 79 | 1.3166667 s | 0 s |
| E2.03 | 4836 → 4882 | 45 | 0.7500000 s | 0 s |

Both loaded rows started at zero on every normal 1–4 tick frame (age 0–3) and at age 15. Both began 0.2666667 s in at age 16. This compares offsets, not latency: a held line still starts late in elapsed time. No need to change the live cap, grace, seek or resume policy.

## First hand, distinct from that visit

[Test](arrival.test.ts), [raw observations and console output](arrival.log.txt). Fresh seed 16356, live night.first by hands, no autoplay; real A shortcut at 3569, first turn 4347. One draw after each repeating batch of 1, 2, 3, 4 ticks. The stock list reader timed 635/657 lines, 597 word rows kept. The stock pack reader, loader, talk selection, event writer and player ran with a modeled network and audio device, not a browser. Four-byte slice identities and duration-matched fake buffers replace encoded samples. Packs model the opening, first-night voices and effects separately; later voices and music are simplified. The effects stream advanced once per 10 modeled seconds (7 chunks before cleanup), not a failed or timed-out transfer. No claim of actual speed, hearing, face transfer, or full-hand coverage.

- D4.02, D4.05, E2.01 and E2.03 were already decoded in the [opening priority](../../src/sound/loader.ts#L369-L382). E1.23 and E2.01 started at 3141 and 3221, offset zero. This seed chose D4.05 and E2.02, not the two prior lines.
- A2.01 was local but waiting at 3630. The [existing resident lane](../../src/sound/index.ts#L241-L268) got it ready by 3648, start 3650, offset zero.
- Donnie's A6.08, “Check.”, was set off at 4346, already chosen and observed in the queue at 4350, with its complete pack local. Still waiting at 4358, it was stamped silent through 4430, with no matching source. Sal's E2.02 began at 4448 (source 4450). This is not a late seek. The [page](../../src/sound/wants.ts#L50-L65) requests fetched lines but only some waiting lines are offered a resident read. The [player](../../src/sound/player.ts#L990-L1009) correctly honors the silent stamp.

Candidate, not implemented: offer the already queued A6 move call to the existing single [resident slice](../../src/sound/loader.ts#L1221-L1235) after purchases and shuffle, before gestures, only in live play with complete local bytes. Do not guess the pick or request the whole block. This cannot help calls with no advance notice. **Timing constraint:** [talk](../../src/talk/engine.ts#L766-L782) uses 72 fallback ticks here versus 40 from the [0.67-second clip](../../public/audio/manifest.json#L5809-L5822). Restoring normal file timing is not preserving the starved transcript. No promise of unchanged subsequent cues, no bypass of the silent stamp, no production edit.

## Run ledger

- Base b6a8d28277681f9646b3fec26788ba730a659297, tree db0c045beb91607d5c3e89f8aa206fa943a7226f. Setup start 1 at 05:25:53 (300 s estimate / 600 s cutoff). Sparse checkout; 16 reference blobs copied by object ID into out/, manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0, 15/15 SHA-256 passed. Locked npm ci --no-audit --no-fund 05:26:26–05:26:33, 18,283,958,272 B free, 123 packages. Root audio/FORMAT.json blob 32db6a0b515180eb46200ead3eaf40f857f2bd29, package-lock.json 311fe9aedbe1735f976057892739a223459a5644.
- Start 2 at 05:28:07, 17,821,143,040 B free, test commit 18c3dea664b23824ac3d16bbb4e4ee1f28741673, tree 3f4bda5dab39a69dd0c62a4c484f8a75f00af659. With VRPOKER_REFERENCE_COPY pointing to the verified copy: `timeout 120 node_modules/.bin/vitest run --project unit tests/B16356/arrival.test.ts --reporter verbose`. Estimate 60 s / cutoff 120 s, exit 0 at 05:28:19, Vitest 10.39 s, 3/3 observational tests. Console saved without ANSI styling or trailing whitespace. No third start, gate, rendering, paid action or deploy.
