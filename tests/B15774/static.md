# B15774 — one money push on a same-night return

Static review of BH `c69f231d063abafb53430f3dfd9cfc36d78a1c8b`. A live wager reaches the protected path. No duplicate start or premature suppression found there.

- A paid ante or call becomes `money.push` at the actor’s seat (src/sound/system.ts:236–241,498–518). It is nonlooping (sound/sounds.json:462–475). The writer assigns a null key and appends the event itself (src/sound/log.ts:144–175; src/core/world.ts:1475–1497).
- XR draws the engine world (src/capture/api.ts:548,709; src/capture/gamescene.ts:85). Session end stops the ticks and stands sound up. Sit resumes the same player without resetting an unfinished night (src/capture/api.ts:1128–1140,1192–1204; src/main.ts:109–112,137–141,478,496,520; src/sound/index.ts:219,262,295–312).
- Stand-up clears waiting and rewinds the cursor. Sync reads those same row objects again. Only a successful immediate start on a running clock records this loose row; the per-player WeakSet rejects that object, not another event with equal fields (src/sound/player.ts:559–560,737–744,852–865,891,1139–1145,1183–1185,1232–1238).
- An unread or still-decoding event has no such mark. It remains eligible on return subject to ordinary loading and the existing 0.25 s game-time grace, not elapsed time away (src/sound/player.ts:899–907,993–998,1197–1202,1277–1289; src/sound/tuning.ts:148).

B15762 used a synthetic fingertap (tests/B15762/return.test.ts:38–44,66–106). B15516 visit 3 ended XR at tick 4888, before the call at 5464 (tests/B15516/visit3.log). Neither measured an actual wager sound over return. This review concerns source starts, not speaker output. No new run.
