# B16463 — delayed tool retries, UNVERIFIED

Candidate 6e0410155b801e474f0dfa31b002f9eb3ef696bf, parent b05ea3a0a651027557329e3254484068d68bddc0. The candidate passed its runtime comparisons. The only final typecheck exited 1 in the sibling used for the comparison. **No clean candidate typecheck is claimed.**

## What failed

In a live shop with a paid prop, the initial play encountered a failed file. After a persisted pagehide/pageshow the player observed the file waiting before it loaded. The original player subsequently treated the recovered file as ordinary demand and could bypass the seat and physical checks used by a direct failed-to-loaded recovery.

- Baseline: all five tool loops spent their first start while hidden when device suspension was refused and the context remained running. A lighter dropped and caught in the other hand between steps also started on the original play. Candidate: zero starts in those six checks. After return to visible, all five valid actions started once at the expected phase and position.
- On BOTH versions, a normal release that emitted a stop row already prevented stale starts. A dropped burning flare correctly resumed, then stopped on burn-out. All five continuous actions and a new extinguisher squeeze passed. The fresh squeeze has its own play at t842 and offset 1, not the previous t603 clock. No claim of a general failure after release.
- One Vitest invocation: 169 total, 163 passed, 6 failed, exit 1. All failures belong to stock.test.ts. Candidate 17/17, sibling 11/17, ten original files 135/135, including B16400 pressure transfers, B16446–48 and B16452. No existing test modified.

The player keeps the writer's exact row for flame identity. It records only live, failed, known physical loops entering waiting; SET carries this marker to the changed row. Loaded retries return to the existing givenUp checks before first begin. No new guard on ordinary demand or ongoing playback. The experiment models the device, clock, file service, page callbacks and settled poses. Shop, triggers, writers, table release/hold, loader and player are real. The inter-step catch is an imposed grip transition, not proof of how frequently a headset produces it. No live page, rendered frame, hearing or native browser claim.

## Reproduction and limitations

- Start 1, setup/history, estimate 4 min / hard 8. Verified detached copy manifest 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 and 15 checks. No install. Read kit and prior cases.
- Start 2, 4/8. See red-unit and red-tsc. Original player and initial fixture: 11/11 stopped at three asks and waiting, not a product failure. The fixture advanced only 32 ticks, short of the four-second backoff. The initial stock typecheck passed. The original invocation used delayed.test.ts alone with the flags below.
- Start 3, 6/12. Final fixture steps through the loader's own last ASK_AGAIN_SECONDS interval, one tick beyond the deadline, observes waiting on a draw and releases the blocked transfer. All cases verified four asks and loaded before subsequent player checks. Diagnostics include failedAt, deadline, now, ticks and source starts. Each preflight required 7 GiB available (5 GiB reserve + 2 GiB projection); logs include UTC and free bytes. No fourth run.

For the exact comparison, stock.test.ts.txt was stock.test.ts alongside delayed.test.ts. Its only difference is the source import root: a clean sibling named hold16452 on becc5b9740fdec46ef0b22b950e3336e4bc76294 with identical src tree 1ea8a8b9da9c410c4a7f59f36bb5e56f0ee7c8cf to the parent. Original player blob 8710e5d6bc5587c602a872cfbcfdf2e7b51d3d7c, candidate 296b8e4c6204a2f6a2a18f1e9e176d6758ea1926. Same assertions, no expected-failure flags. Standard checkout needs the stock test inputs, including public/faces/G5.15.json and the Opus fixtures for the original loop tests.

    NO_COLOR=1 node_modules/.bin/vitest run tests/B16463/stock.test.ts tests/B16463/delayed.test.ts tests/B16452/hold.test.ts tests/B16448/pour-return.test.ts tests/B16446/flame.test.ts tests/B16447/flare.test.ts tests/B16382/loop-return.test.ts tests/B16393/motor-return.test.ts tests/B16400/transfer.test.ts tests/livesound.broughtback.test.ts tests/livesound.demand.test.ts tests/livesound.return.test.ts --maxWorkers=1
    npm run typecheck

The final typecheck included the cross-tree probe. Three TS2339 errors in ../hold16452/src/scenes/men/gesture.ts concern heldBusiness on ManState. Its module augmentation is in src/scenes/sal/puppet/system.ts:64–66, not in the sibling's imported subset. The standalone candidate imports no sibling. A fresh independent typecheck of the standalone commit is required before integration.

## SHA-256

Raw logs are retained locally. Only the absolute checkout prefix is masked as <checkout> in the archived Vitest headers. Both typecheck logs and the comparative harness are byte-identical.

    f20bdd3e8644d441d63faa4b90788b74501ee46b6aace83ca544cdf96d2675f7  log/final-tsc.log
    a9b49ffb3dd327d38ee77b917a54f6e6f8bd2c7093640bfd9d8e78495b00d574  log/final-unit.log
    16bd598eb34284d86af7d077fd1412f81dff5f286d6ea4f6417057a578b9730b  log/red-tsc.log
    2de40a38a57799c4d03645f0dce585bbe3d0cca21f885dbd78d0d451a97aa9e6  log/red-unit.log
    9bca364f6713571d1bdb4988bcdf75af18b550652319c8ccd2e2ec1bd8e853a8  raw/final-unit.log
    bafe3b93f3d34f11f87c02df89e50816c1cd174890656cff76299841c52a1d0d  raw/red-unit.log
    3e9a6a31d766b4ee8eff479ad60dd1b25bc588a129d6bb1b21d7d6a8f9c5f794  delayed.test.ts
    7425644a386c67b20ff0680b262a28c6494304bdbfe7faa4142573662694c52a  stock.test.ts.txt
