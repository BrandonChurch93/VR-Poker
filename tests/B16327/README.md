# B16327 — Sal's response to powered skin contact during payment

Base lead/join-b16325 at 0cec9b999f0f0692eb5121ed3f165f98d9c6786a, tree 14739680f99715ab2bf9042df8fdcc2ef16fee39. Test and receipts only. No change to stock logic or historical tests. No reach search, shop suite or headset claim.

Eight simulations buy clippers and peanuts. Only fresh starts the second order with zero temper; the other cases explicitly initialize Sal at 2, not via two prior offenses. The tool switches off during the slide in powered cases to isolate one powered pass. Geometry labels use the completed tick (w.tick-1).

| Hand | Fresh geometric overlap | Skin raised / dispatched / given (both powered hits) | Threshold asked / spent / taken | Linked temper.sal.3 raised / dispatched / given |
|---|---|---|---|---|
| Right | 1711–1750 (40) | 1711 / 1711 / 1712 | 1911 / 1912 / 2380 | 2380 / 2380 / 2381 |
| Left | 1695–1730 (36) | 1695 / 1695 / 1696 | 1891 / 1892 / 2360 | 2360 / 2360 / 2361 |

Each powered hit produced one use.clippers.skin.sal and one temper increment. The work marker clippers.cut is not a haircut: no clip.cut sound or hair change. Fresh ended at 1 without a fine. Threshold ended at 3 with one stack ($10 from player to Sal), collected with zero left, no refund and no outstanding fine. The reply points back to the original skin tick. Left threshold logged 49 geometric ticks total through 2355, not 49 consecutive powered ticks: switch-off was 2096. No second use.

Both powered short passes missed (minimum payment shell values 1.1434 and 1.1289); both unpowered full passes overlapped. All four stayed at 2 without fine or use. Two additional synthetic local ear contacts produced sides masks 2 and 4, G5.m05 and looping clip.cut at 603. They test local classification only, not seated accessibility.

## Execution receipt

2026-12-21 UTC, three starts, all exit 0. Estimates / hard stops in seconds; three-second kill grace included. Free bytes, precise timestamps, tool versions and stock hashes in adjacent logs. Existing install, verified lock and 15 designated copies.

1. 11:52:35.570–11:52:37.382 (90/180): timeout -k 3 177 around preparation including git fetch --depth=2 --filter=blob:none --no-tags origin lead/join-b16325 and git switch -c agent/b16327-contact FETCH_HEAD.
2. 11:53:35.302–11:53:44.877 (120/240): timeout -k 3 237 npm run typecheck
3. 11:53:47.292–11:54:49.556 (240/480): timeout -k 3 477 npm test -- tests/B16327/contact.test.ts --no-file-parallelism --maxWorkers=1 --reporter=verbose (10/10, Vitest 59.70s).

SHA-256 before ANSI removal and local checkout path replacement:

~~~text
924a87da43c4413dd19b6e0098a66ccd2fd4a400786f6487b3d5df07e8fc5133  contact.test.ts
c1c8047f1b373435b49a8079a664041222f8a828a17faaf2cc887a2467117b6d  16327-prep.log
b785ec016429e9cdb84feed47de1f65f724a2aabdffbcf3b7be612f53a830c32  16327-type.log
cd647bfadabd828a44101dafc82a017d7541c663f4521de7c42439e183c45fa7  16327-contact.log
~~~
