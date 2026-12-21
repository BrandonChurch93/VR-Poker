# B16328 — one camera, one following ante, five new cards

Yes. On seed 23 the player spent $60 total: the first $10 ante, one $40 camera, and the next $10 ante. The short bet cost nothing. The camera price used the returned ten exactly once, not a fifth stack or the following ante. The player had $140 and the new pot was $40 at the settled second deal. No product fix was required.

## What was played

One continuous live night.later from the start, populated systems, all three men with 12-value pose arrays at the new deal. No alternate models, graphics render, browser, rig or visual-quality claim. Real mouseHands, 16:9 room.v1 projection, pointer and ordinary keyboard events only. No injected presses, manual shop orders, deck overrides, state edits, or autoplay. Each tick checks the 52 distinct physical cards and $800 balance including house purchases.

- First ante stack.You.14 at 861; Space check 2078. Facing $20, stack.You.12 was refused at 2910. The player still had $190 and the pot $80.
- The left hand held three; card.42 rested behind, only face-down card.37 crossed. Fold slot 1 at 3901; stack.You.12 started home at 3902, resting at 3932. Tab and release put down the other three. Sal took the pot at 6738, hand ended at 6858.
- During hand two's ante prompt, before the player paid, right fingertip contacts opened the house card at 7335, selected Fun and games at 7509, camera at 7683 and Buy at 7857. The pot remained $30. One order order_1, UID bought.1. One house debit $40 at 7865; Sal physically collected stack.You.12, .10, .8 and .6 at 7988, leaving zero owed. Serve began 8167, receipt visible after tick 8395 (shop receipt tick 8396).
- The first ordinary reach had not picked up the camera at 8692. Pointing, holding E, aiming again and pressing acquired it in the right hand by 9170. The camera went from (0.21, 0.7875, 0.13) to (0.1651, 0.9485, 0.3535) in hand and back to (0.2481, 0.7875, 0.2687) on the table by 9426. Owner You throughout pickup, placement and deal. No photograph was necessary.
- Dragged stack.You.13 to ante at 9721. Deal done event 10022; at 10306 five settled row slots were card.26, .42, .4, .51, .48, matching the logical deal in order. Card IDs can legitimately recur after shuffling. No referee problems. One purchase receipt, one camera, no refund, no outstanding order. All pre-purchase cash IDs partition exactly into price, ante, and remainder.

## Attempts and checks

Base 0cec9b999f0f0692eb5121ed3f165f98d9c6786a, tree 14739680f99715ab2bf9042df8fdcc2ef16fee39. All times UTC Dec 21 2026. Each start checked the 15 copied references against the pinned manifest. Logs below retain the original output except the Vitest workspace path is replaced by <workspace>.

1. [Branch setup](logs/b16328-setup.log), 11:53:35, 0.405 s, estimate/kill 120/240 s. Available bytes 17733492736, 17733484544.
2. [First run](logs/b16328-purchase.log), 11:54:18, 43.330 s, estimate/kill 240/480 s. Commit 0cea9ff2265cff170d868c978ad4939b74f5a1c4, tree 74bdb010efd8838f81048153b3ef05e486e75508. Available bytes 17733509120 and 17733488640. Reached the successful new deal, then failed the test's five-entry move-list assertion at line 341. TypeScript exit 0. The test had omitted two shop notifications; this was not a failed purchase.
3. [Exact notifications](logs/b16328-notices.log), 11:55:31, 43.895 s, estimate/kill 240/480 s. Commit 686d990e7521ff5d9340980d88bdae1926233990, tree 4a38d103139bc6c36d876ac0834c939024c0c959. Available bytes 17733398528 and 17733378048. Vitest 1/1 passed, TypeScript exit 0. Only this new test changed. It checks all seven payloads, including the shop's buy.card 7335→7336 and buy.camera 8395→8396 with man null, dispatch records, game notifications and exact physical payment IDs.

Each gameplay start ran node_modules/.bin/vitest run --project unit tests/B16328/purchase.test.ts --no-file-parallelism --maxWorkers=1 --reporter=verbose --no-color, then node_modules/.bin/tsc --noEmit under the same group limit.

SHA-256 for committed logs:

- setup: 1389c0ce4434d62ffc99fe2ad8291e7ab179f0db8abe3221b4ab0b8943b1bdc6
- purchase: 0c3295d63f761eea44d8dbfc7412b8ed651874eba047c7124fcff482e6c6b52a
- notices: bffc902ee8aa7ffb468e5e12f7b8516822f9c49229d2c592a4759b9e452a711f
