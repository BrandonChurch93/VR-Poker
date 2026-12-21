# B16399 — expired stop on refused desktop wake

Red on 19324d016417b3c21ef600dbca1775afddd15cf4 (tree 7025e964f8dbaf3ea18d919b54485eef7946e472). Test-only child 67c6c7b74d37a242041ce26ea4dc29c723828dd3, tree cbc0c6455798a71a141bb4c4db6dcbecee0cb9ab, motor-wake.test.ts blob fd2bfbf8945ec6ad4ac9adcc22547d522fae679c. No production change.

## Starts, December 21 2026 UTC

- Setup 12:59:30–32, estimate/cutoff 4/8 min, 17,495,912,448 bytes free. Existing install; lock 311fe9aedbe1735f976057892739a223459a5644 and audio/FORMAT.json 32db6a0b515180eb46200ead3eaf40f857f2bd29. Sparse exclusion; 15/15 copies verified in out from approved blobs against manifest 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0. Raw b16399-setup.log 9030e7157ee90a1e432a774b4d6fc36622e001b3.
- Red 13:00:55–13:01:03, estimate/cutoff 7/14 min, 17,417,699,328 bytes free. `timeout 840 node_modules/.bin/vitest run tests/B16399/motor-wake.test.ts --reporter=verbose` exit 1, 2 failed / 5 passed. Raw b16399-red.log de5c24062320b9772674a50ba4e19ce95aa7499f.
- Third start approved and consumed, 8/16 min, no overrun. Closed without verification; see below.

## What failed

One $30 purchase, isolated felt and initial tool placement, live mouse/hands/table/shop steps, fresh 16399 world. Right grip fully settled, T on 950, button up 1051, queued putDownEnd still holding at hide 1052. This is a multi-tick put-down, not the stack/card/keys STROKE. Cancel did not retract it. No hidden draw. First visible draw advances zero ticks. No post-show trusted press until after release stop 1078 and seven more ticks (fade three). Sit and show were the first two resume calls; the next trusted keydown at world tick 1086 was the third.

Immediate refusal and refusal between frames after pending both returned [true,true,true,false] instead of all false at line 233. The same original loop had no scheduled stop, source gain and master both 1 and a complete panner/master/destination path at retry entry (7.533333 s), on running and 20 ms later. Only the next draw scheduled stop at 7.603333 s. FakeParam reports the ramp target immediately; handled=false does not mean instantaneous silence. No second motor start or additional fetch/decode. Warm, ordinary show, external suspension, age two within fade and pending success retained ordinary fade.

Proposal only: retire the matching already-playing motor when a proved refused owned pause has an unread expired matching stop. Include between-frame refusal; do not consume the event cursor, retire on mere pending, or change ordinary stop timing.

Scope: isolated unit graph, modeled event trust, fake context and transport, three selected stock sounds with Opus header/granule lengths, no actual decode, listening, browser, typecheck, full game, stock suite or deployment. The 20 ms interval is a modeled sample, not measured device latency.

## Candidate and closed third start

The authorized correction 87a42f439b394c6781d140b0e68f4990027f62b9 (tree 6aa00607b1821b3d3b21d5e66da52ea1718a6ba4) changes only retireSuspended in src/sound/player.ts, +23/-2 including relocation of two comment lines. The first unread non-set boundary for the active motor key must be its matching expired stop, and the prior read boundary the exact play object. No cursor movement or loader change.

At 13:02:05 UTC, 17,417,527,296 bytes free, local and remote pins matched. My setup command incorrectly supplied --no-cone to git sparse-checkout add; Git rejected the option and the strict batch exited 129 before either project tsc or Vitest. Raw b16399-verification.log blob a57aaeeb7bfce2be487d2312b1435f47a282da7b. No fourth start. Candidate typecheck and all seven candidate outcomes are unknown.

These observations are **red only**. Every case had the same mouse pickup, powered grip and pointer-up before hide or control continuation.

| Case | Input after show | Before returning draw / result |
|---|---|---|
| Refused | Trusted keydown 1086 | Connected, gain 1, unstopped after 20 ms; failed |
| Pending then refused | Rejection then trusted keydown 1086 without draw | Same; failed |
| Within fade | Trusted keydown 1081 | Connected and unstopped after 20 ms, ordinary fade; passed |
| Pending success | Original resume settles, no keydown | Connected and unstopped after 20 ms, ordinary fade; passed |
| Warm | No hide or new input | No retry interval, stop scheduled 8.033333 s; passed |
| Normal resume | Automatic, no keydown | No retry interval, stop scheduled 8.033333 s; passed |
| External | No owned retry | Clock still suspended, stop scheduled 7.583333 s; passed |
