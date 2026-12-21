# B16470 — Every-tick grip verification

MEASURED: 17 of 17 configured core grips passed on the first stock run. The clean sparse checkout of agent/reports-B16467 was pinned to fc1164091fe81c60d171cccecaf7be814e37b436, tree ed27f115904c118d0cd3e9efc32c6a6f084fde55, sole parent 6e0410155b801e474f0dfa31b002f9eb3ef696bf. No tracked changes before or after the run.

| Dec 21, 2026 MT | Operation | Estimate / cap | Preflight available | Projected + reserve | Exit |
|---|---|---|---:|---|---:|
| 07:36:05–07:36:54 | [Setup](prep.log), including npm ci (6.213 s) | 180 / 360 s overall; install capped at 290 s | 18,483,265,536 B | 2 + 5 GiB | 0 |
| 07:37:00–07:37:11 | [Stock hands](hands.log), 10.917 s | 60 / 120 s | 18,022,985,728 B | 256 MiB + 5 GiB | 0 |

Two starts, no retry. Before provisioning, raw Git blobs were streamed by ID to a detached flat copy under out/. Manifest 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 verified 15/15, covering all 14 configured pictures plus the contact sheet. VRPOKER_REFERENCE_COPY pointed at the verified set. Node 20.20.2, npm 10.8.2, lockfile v3, tsx 4.23.15. With lazy Git fetch disabled, the single command was `npm run hands -- --out /home/user/workspace/out/b16470-hands.json`.

The [raw JSON](hands.json) and all 17 PASS lines independently matched the [B16261 baseline](https://github.com/BrandonChurch93/VR-Poker/blob/ac91acdaa94d91235f4e4e33c82834e8c38588ce/tests/B16261/receipt.md) byte for byte. PASS lines including line feeds: SHA-256 0ad8679c4e8155964a9cb9626859c0b0396295621aeea2ec27636de2b0aa9394. Of the ten inputs hashed in that setup log, nine matched, including both grip tools, package and lock, showcase and four hand modules. Only src/scenes/table/index.ts differed among those ten.

Each row matched config.hands.coreGrips in order, with its expected kind, measured and pass true, empty reasons and heldIn equal to the grip. Each PASS payload matched its JSON numbers. At 60 Hz, 3,886 ticks included 2,436 held. Independently checked extrema: depth 3.89 mm (cigar cutter, limit 4), thumb gap 7.333 mm (fan, limit 8), return error 0 mm (limit 2), blend 7 ticks (rounded limit 7). Minimum hand and head clearances were 36.707 and 249.1 mm; no positive felt penetration.

Fifteen bench routes used seed 11. The right-hand fan (seed 4) measured 805 card-ticks and returned five cards. The right mouse chain route (seed 2) pulled once by 55 mm, released and preserved the pending choice. This checks grip behavior only, not audio recovery, full-night play, XR or visual quality.

| Raw file | Bytes | SHA-256 |
|---|---:|---|
| prep.log | 2228 | 28213e4f13e680775b207a3be01f31c07b6d97bd990754a5aa6ee0a50ac9e627 |
| hands.log | 5149 | f49ae53c186e108d546a407b2788b0befd8de3578a6ad9873c2630e59a207c3d |
| hands.json | 7841 | 56da294706bf96b7ef3cbc2cc2ed7ec0c5b0c184fc194e661229c2bd77f39bf4 |
