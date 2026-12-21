# B16322 — joined audio checks

**120 distinct tests passed in 13 files across two commands**, with no skipped tests. The first command returned 1 because the sparse checkout lacked one imported helper. No failed assertion, timeout or product edit. Only the uncollected file ran in the second command. These are stock unit checks, not a listening, browser or complete soundtrack verdict.

Clean `lead/join-b16320` at `046997a4676188e5d3a6ac71ede749528652ee55`, tree `501296b9643e0049bd621eb739bfb867b371495f`, sole parent `9bf95752767eeee7c333549b71748c4058ce982a`. All three starts on Dec 21, 2026 MST; free byte counts before each. External reference copy verified 15/15, never the originals. Both test logs replace the checkout path with <repo> and remove trailing whitespace.

1. 04:47:49–54, 6,553,047,040 B, estimate/limit 90/180 s: pinned sparse setup, existing dependencies, fixtures verified. Setup log SHA-256 `a4e5b0dc3b00dd9f6db13916a3e61d47942d2ff2cec80c533e9cddfbdc60b70f`.
2. 04:48:01–04:49:05, 6,506,766,336 B, 210/420 s: [serial](serial.log), 63.380 s elapsed. 113 passed, 12 files passed, one failed collection. Original SHA-256 `0605f62ac4127743760ef29f1fbc2c1421ff7c1f45194cc36400aacf380f26f9`.
3. 04:49:13–15, 6,506,729,472 B, 45/90 s: included stock pipeline/sound/mouthsound.mjs blob `140b9b8c0008698d5166cab9696c7358ae03fea7`, then [collection recovery](collection.log), 2.326 s elapsed, 7 passed, exit 0. Original SHA-256 `c11cbd78d623409771f0fc9a8f74bf72a16c1c17b26538a4fb6c922691a92bfc`.

```sh
./node_modules/.bin/vitest run tests/{B16312/mouth,B16313/mouth,B16308/flight,B16298/carry,B16298/owner,B16277/motor,sound.mouthsound,livesound.player,livesound.places,livesound.log,tools.places,tools.mix,tools.mixsilent}.test.ts --no-file-parallelism --maxWorkers=1 --reporter=verbose
./node_modules/.bin/vitest run tests/sound.mouthsound.test.ts --no-file-parallelism --maxWorkers=1 --reporter=verbose
```

## Archive check

The [B16025 archive](https://github.com/BrandonChurch93/VR-Poker/blob/6bf574cfae0da3ddb22a7b3e688c02a2b69689e6/tests/B16025/preview01.wholehand.take.json.gz) at out/work/B16313.take.gz has blob `efd7d68f7c8b8c0f04b1fc685c575e15bdedfacc`, compressed SHA-256 `0c175fbdb663613564a2b8ded3843fbcc39c88f8735015ec1b5b4480b8cf47d5` and decoded SHA-256 `e941aa3db14593a135a22e379e7d273d4bbd10a6149a41477026cff3a48c8e80`. The [B16310 coordinates](https://github.com/BrandonChurch93/VR-Poker/blob/f9dfa6149851dbe02dd7b3d7e315a904aeb05d85/tests/B16310/results/ticks.csv) at out/work/B16313.ticks.csv have SHA-256 `3716ee60920bd6243de9ca866b19d73eb814614fdb69de704dce1aba91c16758`.

The archive case ran: 113 Vince, 138 Donnie, 123 Sal positions. Maximum discrepancy to the built mouth was zero forward and reverse, and below 7.70e−10 m to the rounded CSV. The separate live E1.01 check logged zero maximum gap over 240 ticks. The rocket test's intentional late sound omissions are not skipped Vitest cases.
