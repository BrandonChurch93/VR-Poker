# B16176 — AG sound index verification

Both stock checks exited 0 on clean detached [AG](https://github.com/BrandonChurch93/VR-Poker/commit/05715a6692cdd1bdd87539dad0bbc3156bfc9887), tree `50ffd7563bc808ea76a05ad76a4a5c136582f5a8`, parent `fffec78379fea5477cce471036f6b5d3d8c29512`. Both indexes retained their original SHA-256 digests. These checks verify generated source indexes, not gameplay or audible output.

The main index counted 89 of 89 played by code. The shop and music index counted 48 of 49 played; the exception remains `tape.load`, called by code with no file. It also reported 13 hooks with no ID read. Both tools read 549 files.

| Dec 21, 2026 MT | Command or preparation | Free bytes | Estimate / SIGKILL (s) | Wall seconds | Exit |
|---|---|---:|---:|---:|---:|
| 03:25:38 | [Sparse checkout and locked install](prep.log) | 17,452,027,904 | 300 / 600 | 25.572 | 0 |
| 03:26:08 | [npm run sound:played -- --check](played.log) | 16,344,338,432 | 120 / 240 | 1.606 | 0 |
| 03:26:15 | [npm run sound:played -- --shop-music --check](shop-music.log) | 16,344,330,240 | 120 / 240 | 2.405 | 0 |

The separate working copy under out/ came from Git tree ID `4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798`, manifest blob `2711c8ef8df9cac46f3d4573daa3ab9b33e768d0`. Its 15 SHA-256 entries passed and the stock reference verifier used that copy. No original checkout. The disk guard was 5 GiB before each start and again before npm ci. The raw logs record the materialized sparse patterns, package versions, group IDs, and unchanged index digests. No other checks ran.
