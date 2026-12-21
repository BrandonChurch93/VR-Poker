# B15292 — a natural night and a new seat on U

One live desktop visitor completed four hands, ran out of money, kept the car keys and returned to the lobby. The next Sit opened night two. This was not a voluntary exit, timeout or scripted end. Hand number five was a keys offer, not a fifth deal.

## What happened

The same private loopback page ran rough, seed 1987, natural animation frames and normal storage. Only ordinary mouse and keyboard inputs were sent. No game-state writes, clock advances, autoplay, reload, camera permissions, camera use or second Buy. The 88 recorded events were trusted: six down/up/click groups (two Sit and four shop clicks) and 35 matched key pairs. Browser trust records the input path, not unaided human play.

- With the first ante pending, the visitor tapped the print, [Fun and games](category.jpg), the lower-left [camera tile](tile.jpg) and Buy. Down→up world ticks were 3686→3691, 3928→3931, 4170→4173 and 4410→4413. No misses. The [order](order.jpg) reserved 40 dollars before the actual game debit: at world tick 4530 the shop displayed 160 while the game still had 200. Order bought.1 was created at 4437; money_spent at game tick 4608 paid the house four stacks. The [camera](delivery.jpg) arrived at 5140 and was on the table by 5167. The price comes from config and the ledger, not a claim about small print.
- The first hand used A, Space, 2, 4, D, A and S. Subsequent hands used B to bet or raise, A to ante or call, 2 and 4 then D to exchange and S to show. All four exchanges retained three unique cards and changed positions two and four. See draws in [result.json](result.json); ranks there are numeric. The 141 sampled state changes each contained 52 distinct card IDs. All 52 were back in the deck at each player's ante prompt, the keys offer and the fresh seat. They were not necessarily gathered the instant a pot was paid.
- Between hands one and two, W and H raised [Help](guide.jpg), visibly above the watch. H and W closed it and lowered the wrist. This desktop view does not verify XR dial visibility.

## Payouts in dollars

| Hand | Pot before push | Winner | You | Donnie | Vince | Sal | House | Total |
|---|---:|---|---:|---:|---:|---:|---:|---:|
| 1 | 100 | You | 230 | 170 | 190 | 170 | 40 | 800 |
| 2 | 280 | Sal | 140 | 80 | 180 | 360 | 40 | 800 |
| 3 | 340 | Vince | 40 | 180 | 420 | 320 | 40 | 1000 |
| 4 | 160 | Sal | 0 | 140 | 380 | 440 | 40 | 1000 |

Each row is a showdown with a zero pot after payment. Donnie topped up 200 at game tick 18697. Across all sampled transitions, seats plus pot plus the single camera held or delivered charge matched the game total, independently 800 plus 200 per top-up. The fourth hand was all-in. There were no outstanding charges at the end.

The [keys](keys.jpg) were offered at game tick 24111 and kept at 25311, exactly 1200 ticks or 20 game seconds. Neither Y nor L was pressed. The night_ended event at 25551 reports kept_keys, four hands played and zero player dollars. World observations of these events land one tick later; the observer samples frames, not every tick, so the events array may omit or repeat entries. The [lobby](lobby.jpg) was visibly back at world tick 25587 with seated false and lamp level zero. A trusted Sit started [night two](fresh.jpg), tick 27: four balances of 200, pot zero, no orders, camera or held items; memory retained one prior night and the bust flag.

## Reproducibility

Single managed private T4 app ap-jtaHEMfhi4TrkvWCi5vSHM, call fc-01MAB98R488QAHD4GJW9JFBM60, worker 459.311 s. Volume vr-poker-b15292, directory /B15292/, result.json SHA-256 06a86921808c177c454f6b1e82ccc54a9b14a5d7272652e6cf491aa268514906. Launcher final-log timeout and blocking commit warnings did not interrupt the worker. Existing-call retrieval verified all 24 returned payloads by byte length and SHA-256. This branch keeps only selected frames, compact result, [log](run.log) and [checksums](SHA256SUMS); the Volume also has the early checkpoint, raw frame intervals and remaining stills.

U e6b26b725ec65f1f303e1af50750f91687817a7a, B15301 receipt 25814f1110f8123e035d000cc6246ed9884d82ae, harness out/work/B15292 at d06257a456e23267dad3e4d6a56854f1d66d5b5b. Strict stock hostcheck 14/14 and both shader tiers cleared before submission. The local and worker site hashes matched bc579257f2c3f8049f0764dbc8810e1cf316fe4623f5be956f16abc86d10cc81 and manifest SHA-256 2c5056631965c76a572beb1ad33ce9dd388775b679af65996c7cf97e58902f5e, 127 files, 143847279 bytes.

Chromium 156.0.8078.159, Tesla T4 driver 620.70.10, ANGLE NVIDIA Tesla T4/PCIe/SSE2 OpenGL ES 3.2. First seated frame 85 calls, red range 0–255, 21.7 ms readback and 33.3 ms JPEG capture, not gameplay timing. All 19 game canvas captures reported built actors and passed image and GL checks. Lobby was a separate browser screenshot. 103 HTTP 200 and one 304; no recorded HTTP failures, page or console errors or context loss. This is not a deployment check, headset test, listening assessment or visual sign-off.
