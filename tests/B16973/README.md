# B16973 — exact private trigger receipts

Run `B16922_ROOT=out/work/B16881 node_modules/.bin/vitest run tests/B16973/receipt.test.mjs` using the existing pinned F1.43 stage. The controlled markers are not natural gameplay evidence. The test uses the production reader and player on a fake graph and the normal offline verifier and planner, without rendering.

## Private join

1. In a separate Node diagnostic session create `recordTriggers({list,cfg,loaded,accepted,windows})`. Use the returned reader at the existing step and player.sync boundaries. No approvals means no reader. After each simulation step, including skipped draws, call observe(world) on the published state before any sync. Include the initial state. A seek or world/log swap requires a new recorder.
2. If a decode actually completes after a readiness miss, call decoded(world,id) on that observed state. A null decode tick means not observed, not necessarily never decoded. Skipped intervals describe states with no reader draw at all. Neither diagnostic supplies starts.
3. Call finish(take) once at the matching last tick. Store text separately from the unmodified WorldTake, and retain pin in an independently trusted record. Hashes detect mismatched bytes, not authorship. Treat both the recording session and the association with its corresponding take as trusted inputs. Matching seed, preset and bounds alone cannot prove two executions identical.
4. For a fresh live reader use `receiptReader({take,list,cfg,loaded,accepted,windows},text,pin)`. For offline use `receiptPlan({...ordinaryPlanOptions,windows},text,pin)`. Do not pass a reconstructed draw schedule. The sidecar supplies contemporaneous firstSpeech snapshots to a private view only; native queue evidence, if present, must agree. No production caller, WorldTake property or permission is added.

The receipt records absolute published tick, id and immutable voice stem only after a successful player attachment. It is never a SoundEvent or a playback grant. Replay intersects those keys with fresh permission, readiness, reservation and identity checks. The offline route filters a verified full plan; it can conservatively lose a hit if a competing dense-plan voice occupied that interval. A changed environment can also refuse a previously eligible hit. There is no retry or forced start. This is trigger matching, not a recording of device time, release schedules, focus events or audible output.

## Controlled comparison

| Tick | Original | Warm replay without missed draws |
|---|---|---|
| 103 | Not ready, decoded at 104 | No late start |
| 109 | No draw | No invented start |
| 115 | Player requested buffer, no attachment | No replay from claim |
| 121 | Attached once | Once on both paths |

The ordinary dense plan produced 103, 109, 115 and 121. The receipt routes both produced only 121. The take text remained byte-identical without a speechReservations field. Checks include a duplicate start, altered receipt, missing pin, different take, unavailable input, cold replay, absent timing windows and empty approval registry.
