# B16382 — a room bed recovered between draws

An unrelated background completion can finish retrying a failed loop before the player next reads the log. On unmodified 105960253c2370ef2321e3d5135998655f46bf13 the bed was loaded but never started on that draw. The candidate started it once at the same phase as when the player saw the retry first. This is a separate recovery case, not a voice-selection fix or an additional first-hand result.

## Evidence

The [test](loop-return.test.ts) uses createSound, the normal loader, player, pagehide/pageshow callbacks and visibility suspension. The fetch transport, event target, clock and FakeAudio are modeled. An empty live world holds injected rows; no seeded game, browser, mixer, render, listening claim or release gate.

1. An active keyed bed.room_tone failed three times. The player kept its row after giving up. An unrelated cards.deal piece was still in flight. A persisted pagehide and two persisted pageshows restored eligibility without another request.
2. After cooldown, completing that card request triggered the ordinary loader pump. The fourth bed ask finished before the returned draw, without a player request. In the control a draw saw waiting first. Both orders used one recovery decode and four total bed asks.
3. The room row was posted at tick 10, with 15 ticks of initial offset. At draw 901, the expected offset was 1 + (((901 − 10 − 1 + 15) / 60) mod 6) = 4.083333333333334 seconds in the fixture's [1, 7) loop. The test checks buffer identity, start time, phase to 12 decimal places, connection to destination, one active key and no second start on later draws.

| Order | Original starts | Candidate starts | Candidate phase |
|---|---:|---:|---:|
| Retry completes before visible draw | 0 | 1 | 4.083333333333334 s |
| Retry completes hidden, visible draw after resume | 0 | 1 | 4.083333333333334 s |
| Player sees waiting first | 1 | 1 | 4.083333333333334 s |

No start on the hidden draw or resume itself. After retry completion there were no additional want, demand, transport or decoder calls. Stop, replacement, stand, new log, permanent shutdown and pack reset prevented revival. A skipped fan.tick and a skipped A2.01 did not replay. The candidate added a night-over control to the original eleven checks.

## Why and scope

The [loader](../../src/sound/loader.ts#L1397-L1406) puts failed loops back into ordinary retry eligibility on a persisted return. A background job freeing a slot can [pump](../../src/sound/loader.ts#L728-L739) the retry and [finish decoding](../../src/sound/loader.ts#L1115-L1128) before sync. The original player revisited only waiting or fetched files; a loaded one was no longer either. This differs from the same-pack wake that [shelves loops](../../src/sound/loader.ts#L1018-L1023).

- [Player](../../src/sound/player.ts#L1452-L1469) +13/−2: accept a kept, already loaded looping bed with its own key, excluding radio static, only in live play with running audio and an active night. Read cancellations first, honor occupied keys, reuse ordinary waiting-loop phase and fade, skip want and demand. No change to the original waiting/fetched recovery, music, speech or one-shots.
- [Page](../../src/sound/index.ts#L176-L224) +4/−2: reuse the existing loader lifetime predicate and the seat visibility state. The new admission is unavailable after stand, shutdown or a pack generation change. No new listeners, timers, retry budget, reads, assets or game changes.

## Accounting

Branch agent/b16382-loop-return. Times December 21, 2026 MST; logs UTC with exact commands and byte preflights. Three starts used, no overrun. Existing sparse installation with audio/FORMAT.json and lock. Approved files excluded; verified copies only, manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0, 15/15.

| Start | Estimate / cutoff | Time | Free bytes | Result |
|---|---|---|---:|---|
| [Setup](setup.log.txt) | 30 / 60 s | 05:46:00–02 | 17,580,064,768 | exit 0 |
| [Original](red.log.txt) | 60 / 120 s | 05:46:38–43 | 17,579,941,888 | 9/11, exit 1 |
| [Candidate](candidate.log.txt) | 90 / 180 s | 05:47:10–16 | 17,579,704,320 | 34/34, exit 0 |

Original tests-only 88e82c417cbef3682e6249e8723f102a8ae4462c tree 286643ad7a182af07d0e52ad0af682f7c4634a8e. Red preserved in 29097fd716272878bc7d65c66ca42f9d056b3de1 before the fix. Candidate 422c0ea0717595c7977ece14ab27a03f416688ef tree 7fbe6158e96ea0d1d08c6478b780e93d81332d40. Unit selection: tests/B16382/loop-return.test.ts alone initially, then all 12 new cases plus tests/livesound.broughtback.test.ts (13) and tests/talk.bed-wake.test.ts (9). No stock test changes or standalone night replays.
