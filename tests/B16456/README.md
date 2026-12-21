# B16456 — Visible gaps in Sal's dialogue

Evidence only, parent b05ea3a0a651027557329e3254484068d68bddc0. No product change. A visible stall can leave speech ahead of its own face. The completed voice did not play twice. The natural-tail question below remains open.

## Measured

Seed 11, night.first, live engine, talkJoin.sayLine, stock sound writer, UI captions, shipped line lengths, stepped faceAt reading public/faces/G5.15.json. Real loader and player with FakeAudio, in-memory site and manual audio advance. No rendering, device, audio samples, listening, or browser timing claims. This is distinct from the marked word-cut and frozen-context tests: the predecessor here finishes naturally.

- G5.15 (4.76 s) started once from offset zero at audio time 0.016667. Before and after engine.follow(6000), t13 → t17, audio 0.216667 → 6.216667, Sal's line frame 14 → 18, mouth still owned by the line and caption still "Whose deal is it... / mine, it's always mine." Playback age 6.2 s exceeded duration by 1.44 s. No new start on sync or after standUp/resume/sync. Replaying or retiming here would be a new behavior, not a correction of a second start.
- E2.02 held past its listed end was counted late and not started; G5.15 still started. The four stock files passed 24/24. The diagnostic passed 2/4; combined 26/28. Stock npm run typecheck exited 0.

## Two failed diagnostic assertions, not established product failures

The intended one-second decode hold was only one tick: the gate opened before step(hz), which syncs every tick. E2.02 started at 0.033333, ending naturally at 5.053333. E1.02 arrived at t301 and was stopped at t302. G5.15 therefore started at 5.066667 in the three-second-gap case, before the intended stall, and the later request began at 8.4. In the half-second case the prior tail was also already over at the first return. Neither establishes a missed successor. The explicitly logged unheard row is E1.02, not G5.15.

Open check: in src/sound/player.ts:1109,1559,1589 the successor's wait is a game tick; the audio expiration check comes later. Isolate by keeping the first decode gated through 59 further single steps, releasing and settling, stepping once, then requesting G5.15 at E2.02's end tick (301, not 302). Verify no intervening play or stop and a positive remaining natural tail at the gap. Check whether a ready successor still waits after that tail has expired and is then lost to a subsequent request. Do not infer this from the failed controls, or generalize a natural-tail result to the marked atWord path.

## Receipts

Setup/history 5 min estimate / 10 hard, detached copy manifest 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 and 15 checks passed. Initial restore stopped on extra audio records; sparse index populated with read-tree. One interrupted audio record left unstaged and outside this commit. Second start 4/8: Vitest rejected --minWorkers before collection (log/red.log). Third 6/12: 14:14:29–14:14:49 UTC, 21 Dec 2026, gates and outcomes in log/unit.log and log/tsc.log. No fourth start. Local path masked. ElevenLabs 0/0.

Exact probe retained as visible.test.ts.txt outside automatic collection since its two failed assumptions are unresolved. The run used it as tests/B16456/visible.test.ts, with node_modules/.bin/vitest run tests/B16456/visible.test.ts tests/livesound.demand.test.ts tests/talk.heldolder.test.ts tests/talk.heldunheard.test.ts tests/livesound.return.test.ts --maxWorkers=2 and then npm run typecheck.
