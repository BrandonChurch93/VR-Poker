# B15500 · A legal call and an older Space lift

Start 1 of 3, pre-fix: **one failed, one passed**. Both right-hand contact and lift pairs matched the frozen timing. At tick 1010 the reader chose a stale knock instead of the new call. A knock begun on the same turn still correctly took priority at 1031.

| Space down | Right contact → lift | A on lift | Reader and ledger |
| --- | --- | --- | --- |
| 989, Donnie step 10 | 1008 → 1010 | step 11, one stack legal | Failed at 119:24. Knock refused once, no payment. Still You step 11 owing one, bank $190 and pot $50 at world 1011 and 1041. |
| 1010, You step 11 | 1029 → 1031 | step 11, one stack legal | Passed. Knock refused once, no payment. You step 11 owing one, bank $190 and pot $50 through world 1062. |

Both read shortcut:5:1:1:11:turn:a as push_stacks 1 before the lift and still legal after it. The refusal was knock_facing_a_bet. The early case stopped at the reader assertion, so later assertions in that case did not execute. The balance endpoints and absence of payments in that trace come from the recorded events, not a passing ledger assertion.

## Record

[Frozen input](https://github.com/BrandonChurch93/VR-Poker/blob/b1ee57e5842fad2336f742dd44646158acd1d244/tests/B15500/call-collision.test.ts#L117-L121) was the sole addition to c495de762fdb48f45dee100ea7e75cb3a0f6b0a6. Detached b1ee57e5842fad2336f742dd44646158acd1d244, tree bfe52159120ce25dfe7d0b9a85be55a3b964a05f. Blob 3d9b6df7cfe484a505ded9eae7951b7987c470d2, SHA-256 b6c83624b053019eab78fe7fd3c1ec9bcc002b722a8b6ab34fb45d5d28047802.

Independent clean worktree. Existing dependencies copied without installation; 123 installed versions and integrity entries matched. Whole external reference copy verified 15/15. Free bytes 11,661,455,360, no active Node or TS jobs. GIT_NO_LAZY_FETCH=1, NO_COLOR=1 and VRPOKER_REFERENCE_COPY set to the verified directory. No other fixture, typecheck, build, browser or render.

    timeout 90s node_modules/.bin/vitest run --project unit tests/B15500/call-collision.test.ts --maxWorkers=1 --no-color --reporter=verbose

Job 76140, 2026-12-21 04:29:39–45 UTC. Wall 5.832 s vs estimate 45 s / cap 90 s, Vitest 3.68 s. Exit 1. Clean after command. Live-mode desktop input simulation, game ledger only; no physical cash claim.

[Transcript](raw.log) SHA-256 c4efffea5ece99320d6ce746539c048db6a73b24882a161f1c783be2e61e5e6f, 5,715 bytes. Only the runner's absolute directory on line 34 was replaced with the worktree placeholder. Preserved external original SHA-256 7df5757f81292030120634121175e9ee765f725305e861708a6213c78f2007ab, 5,738 bytes.
