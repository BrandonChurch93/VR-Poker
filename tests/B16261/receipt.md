# B16261 — Every-tick grip gate on B16262

All 17 configured core grips passed on clean lead/join-b16262 bb8d190d1fb9e75cdea02b4c8dfb7ad86001c1fd, tree 1904ed23c3fde09c46b6f860d1833220b23519f3, sole parent d74a3f10bc02ed780de90fa1eb8cd9e8fa3f7580. The joined table changed. The two grip tools and showcase configuration matched AF. Package and lock inputs matched the existing installation.

| Dec 21, 2026 MT | Operation | Estimate / kill (s) | Wall (s) | Free bytes | Exit |
|---|---|---|---:|---:|---:|
| 04:12:46–48 | [Setup and equivalence](prep.log) | 75 / 150 | 1.805 | 14,785,196,032 | 0 |
| 04:12:51–04:13:01 | [Stock hands](hands.log) | 60 / 120 | 10.955 | 14,784,724,992 | 0 |

Two starts, no retry. Both used the external copy via VRPOKER_REFERENCE_COPY, manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 and 15/15 hashes. The single gate command was `npm run hands -- --out /home/user/workspace/out/b16261-hands.json`. The [unchanged record](hands.json) matches config.hands.coreGrips in order, all measured and passing, empty reasons, heldIn equal to each grip.

The 17 lines beginning PASS compared byte for byte equal to [B16165](https://github.com/BrandonChurch93/VR-Poker/blob/a6ebbc5e40e17c1fd2425c8487b20d93c174e144/tests/B16165/hands.log) on e81f0da73b5a07b8015e124b4c3e63c38ba238c3. The filtered lines including newlines have SHA-256 0ad8679c4e8155964a9cb9626859c0b0396295621aeea2ec27636de2b0aa9394. Across 3,886 ticks (2,436 held), maximum depth was 3.89 mm for the cigar cutter against 4 mm, maximum thumb gap 7.333 mm for the fan against 8 mm, and maximum return error 0 mm against 2 mm.

The 15 bench routes use seed 11. The right-hand dealt fan (seed 4) measured 805 card-ticks and returned all five. The mouse lamp route (internal seed 2) pulled once by 55 mm and left the pending choice unchanged. The two real-table routes do not exercise the specific settled-short fold. No standalone night, XR session, left-hand coverage, render or full gate is claimed.

| Raw file | Bytes | SHA-256 |
|---|---:|---|
| prep.log | 2174 | 40dfe82023a02d8c992769d03c70d5b91eae3e682db2083d293aa03dd22d7109 |
| hands.log | 4984 | 646150b40bc2cca13a8d422d443bed9abe3f9ba9e4e3b04b8dad6419710252b2 |
| hands.json | 7841 | 56da294706bf96b7ef3cbc2cc2ed7ec0c5b0c184fc194e661229c2bd77f39bf4 |
