# B15500 · Fresh call wins only against the older gesture

Start 2 of 3 passed both cases. Right-hand contact and lift timing matched [start 1](https://github.com/BrandonChurch93/VR-Poker/blob/b1514bea8d1a3de091170fee63793cfce07fe251/deliver/looks/B15500/receipt.md). The charged call occurred exactly once, and the same-turn control remained unpaid.

| Space down | Right contact → lift | A on lift | Result including the next 30 ticks |
| --- | --- | --- | --- |
| 989, Donnie step 10 | 1008 → 1010 | step 11, one stack legal | One push_stacks at 1010. One $10 call, no refusal or slide-back. Bank $190 → $180 and pot $50 → $60. Vince step 12, previous A invalid, balances stable through world 1041. |
| 1010, You step 11 | 1029 → 1031 | step 11, one stack legal | One knock at 1031, one knock_facing_a_bet refusal. No payment. You step 11, A remains legal, bank $190 and pot $50 through world 1062. |

Each A was shortcut:5:1:1:11:turn:a. Both cases validated the ledger after the lift and on each of 30 further steps, including zero stacks past the line. Live-mode desktop input simulation, not a physical cash or headset check.

## Record

Clean detached 0d3e5abb7cc4a07493139de3a1e5cc014734da29, tree 1c6825edc795a5c799227c75464a34ff5bc85655. Only src/hands/moves.ts changed from b1ee57e5842fad2336f742dd44646158acd1d244, new blob 63e07b4fcaa55c18e3c0cdb3839b4aec9230888d. [Frozen test](https://github.com/BrandonChurch93/VR-Poker/blob/b1ee57e5842fad2336f742dd44646158acd1d244/tests/B15500/call-collision.test.ts) compared byte-identical: blob 3d9b6df7cfe484a505ded9eae7951b7987c470d2, SHA-256 b6c83624b053019eab78fe7fd3c1ec9bcc002b722a8b6ab34fb45d5d28047802.

Separate worktree, dependencies copied without installation. All 123 installed versions and integrity entries matched. New external reference copy verified 15/15. Free bytes 10,929,082,368 and no active Node or TS jobs. GIT_NO_LAZY_FETCH=1, NO_COLOR=1 and VRPOKER_REFERENCE_COPY set to the verified directory. No other fixture, typecheck, build, browser or render.

    timeout 90s node_modules/.bin/vitest run --project unit tests/B15500/call-collision.test.ts --maxWorkers=1 --no-color --reporter=verbose

Job 95648 on 2026-12-21 UTC: preflight 04:31:05, command 04:31:06–11. Wall 5.609 s against 45 s estimate / 90 s cap, Vitest 3.47 s. Exit 0, clean afterward. No third start.

[Transcript](raw.log) SHA-256 98f40deeba929ed695d629a4d0dbf47394218867cbb8332660a678894bfe2412, 4,709 bytes. Only the absolute worktree path on line 36 was replaced with a placeholder. Preserved external original SHA-256 5c0683d99c76b4b17e0711d23085d58806137b20d79aba9a6a34672feed5c059, 4,732 bytes.
