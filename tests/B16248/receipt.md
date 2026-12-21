# B16248 — Integrated sound inventories

The stock typecheck, both inventory checks and 45/45 tests in six files passed on agent/b16248-catalog at e5b447214671f653c967c3dfcb7269e829b6b5ab, tree 0c45e60ab24ac467a8c02ebdfb7d2e32353a5eb4. Only the two generated inventories changed from lead/stage-b16248 at 039fb4a8c0dd2a8eb7a02b35fe7e2ee12e2f8386, tree dc947e30a1f07d6a89018332153cbc9da8ca6f0e.

The stage was a direct child of B16243 7b08cf0143d63c1616388ca70a2c566a25a15517. The seven changed paths matched the requested source blobs from B16242, B16246 and B16247 (individual pins in prep.log). Package and lock inputs matched the existing installation. External reference manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 matched and all 15 hashes passed.

| Start | Estimate / cap, seconds | Wall, seconds | Exit | Subcommands, seconds (all exit 0) |
|---|---:|---:|---:|---|
| [Setup and equivalence](prep.log) | 75 / 150 | 5.414 | 0 | Stage, source blobs, dependency inputs, external references |
| [Stock generation](generate.log) | 30 / 60 | 4.107 | 0 | Game 1.625; shop/music 2.325 |
| [Clean committed checks](verify.log) | 195 / 390 | 40.939 | 0 | Typecheck 8.577; game 1.565; shop/music 2.376; serial Vitest 28.153 |

Three starts, no retries. Free space was at least 14,800,838,656 bytes across the logged guards. Both inventories retained their generated hashes after verification.

The refund test logged one money.handle at the first visible contact (4373), not at the grab (4360) or release (4387). The paid slide logged zero position mismatches. File counts: cut 1, refund 3, flare 3, slide 10, game inventory 17, shop/music inventory 11.

These are code and unit checks, not a listening session. The game inventory names 89 played rows. The shop/music inventory names 48 played rows and one existing code-only row without a file (tape.load), also present on the stage.

## Raw bytes and SHA-256

| File | Bytes | SHA-256 |
|---|---:|---|
| prep.log | 2952 | 4569a3af3eec0a4fb5af8a144c82cf5ac39f770723b122553485727de62cdbd4 |
| generate.log | 1819 | 986ecc55477f8d4ac328fcad3abf599698ea5087197c1d4fbc4ec92dbe142df4 |
| verify.log | 8860 | 4e2c579e50cc2124c814ec8760c8a32b5f142d688dfc2973e97eb4680c1db862 |
| src/sound/PLAYED.md | 42491 | 6ee7fa107c2a5490bd1cb9d46f2ab55ecf7c377d15cf1d5162d31d68c5c2a66d |
| src/sound/PLAYED-SHOP-MUSIC.md | 25077 | cc3c7e1ce677094134ad4f2b0c96915cb3b90ebdd335fcdeb88c1b96737048c2 |
